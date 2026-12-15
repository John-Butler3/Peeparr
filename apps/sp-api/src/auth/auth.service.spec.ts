/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/require-await, @typescript-eslint/unbound-method */

import * as argon2 from 'argon2';
import {
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';
import { LoginAttemptService } from './login-attempt.service';
import { PasswordResetService } from './password-reset.service';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SessionCookieService } from './session-cookie.service';

interface AdminUserRecord {
  id: string;
  singletonKey: number;
  username: string;
  normalizedUsername: string;
  passwordHash: string;
  sessionVersion: number;
  lockOnClose?: boolean;
  tourSeenAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface AdminSessionRecord {
  id: string;
  userId: string;
  sessionVersion: number;
  expiresAt: Date;
  lockAt?: Date | null;
  lastSeenAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

describe('AuthService', () => {
  let adminUsers: AdminUserRecord[];
  let adminSessions: AdminSessionRecord[];
  let prisma: PrismaService;
  let sessionCookieService: jest.Mocked<SessionCookieService>;
  let loginAttemptService: jest.Mocked<LoginAttemptService>;
  let passwordResetService: PasswordResetService;
  let resetDir: string;
  let service: AuthService;

  beforeEach(() => {
    adminUsers = [];
    adminSessions = [];

    prisma = createPrismaMock();
    sessionCookieService = {
      cookieName: 'peeparr_session',
      sessionTtlMs: 30 * 24 * 60 * 60 * 1000,
      readSessionId: jest.fn().mockReturnValue(null),
      setSessionCookie: jest.fn(),
      clearSessionCookie: jest.fn(),
    } as unknown as jest.Mocked<SessionCookieService>;
    loginAttemptService = {
      assertAllowed: jest.fn(),
      recordFailure: jest.fn(),
      clear: jest.fn(),
    } as unknown as jest.Mocked<LoginAttemptService>;

    resetDir = mkdtempSync(join(tmpdir(), 'peeparr-reset-'));
    passwordResetService = new PasswordResetService();
    passwordResetService.filePath = join(resetDir, 'password-reset.txt');

    service = new AuthService(
      prisma,
      sessionCookieService,
      loginAttemptService,
      passwordResetService,
    );
  });

  afterEach(() => {
    rmSync(resetDir, { recursive: true, force: true });
  });

  it('writes a temporary password to a private file without changing the current one', async () => {
    adminUsers.push(
      await createAdminUser('local-admin', 'correct-password-123'),
    );

    await service.requestPasswordReset();

    const file = readFileSync(passwordResetService.filePath, 'utf8');
    expect(file).toContain('Username: local-admin');
    expect(file).toMatch(/Password: [A-Z2-9]{4}(-[A-Z2-9]{4}){3}\n/);
    expect(statSync(passwordResetService.filePath).mode & 0o777).toBe(0o600);

    // The existing password keeps working.
    await expect(
      service.login(
        { username: 'local-admin', password: 'correct-password-123' },
        createRequest(),
        createResponse(),
      ),
    ).resolves.toEqual({
      bootstrapRequired: false,
      authenticated: true,
      username: 'local-admin',
    });
  });

  it('rejects password reset requests before an admin exists', async () => {
    await expect(service.requestPasswordReset()).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('signs in once with the temporary password, adopts it, and signs out other sessions', async () => {
    const adminUser = await createAdminUser('local-admin', 'forgotten-123');
    adminUsers.push(adminUser);
    adminSessions.push(
      createAdminSession(adminUser.id, adminUser.sessionVersion, 'old'),
    );

    await service.requestPasswordReset();
    const temporaryPassword = /Password: (\S+)/.exec(
      readFileSync(passwordResetService.filePath, 'utf8'),
    )?.[1] as string;

    const status = await service.login(
      { username: 'local-admin', password: temporaryPassword },
      createRequest(),
      createResponse(),
    );

    expect(status).toEqual({
      bootstrapRequired: false,
      authenticated: true,
      username: 'local-admin',
      passwordChangeRequired: true,
    });
    expect(adminUsers[0]?.sessionVersion).toBe(2);
    await expect(
      argon2.verify(adminUsers[0].passwordHash, temporaryPassword),
    ).resolves.toBe(true);
    expect(adminSessions.map((session) => session.id)).not.toContain('old');
    expect(adminSessions).toHaveLength(1);
    expect(() => statSync(passwordResetService.filePath)).toThrow();

    // Single use: the reset is gone, so a second reset-style login no longer
    // takes the temporary-password path.
    await expect(passwordResetService.verify(temporaryPassword)).resolves.toBe(
      null,
    );
  });

  it('ignores an expired temporary password', async () => {
    adminUsers.push(await createAdminUser('local-admin', 'forgotten-123'));

    await passwordResetService.issue(
      'local-admin',
      Date.now() - 16 * 60 * 1000,
    );
    const temporaryPassword = /Password: (\S+)/.exec(
      readFileSync(passwordResetService.filePath, 'utf8'),
    )?.[1] as string;

    await expect(
      service.login(
        { username: 'local-admin', password: temporaryPassword },
        createRequest(),
        createResponse(),
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(() => statSync(passwordResetService.filePath)).toThrow();
  });

  it('allows bootstrap only when no admin exists and stores a password hash', async () => {
    const request = createRequest();
    const response = createResponse();

    const status = await service.bootstrapAdmin(
      {
        username: 'LocalAdmin',
        password: 'this-is-a-strong-password',
      },
      request,
      response,
    );

    expect(status).toEqual({
      bootstrapRequired: false,
      authenticated: true,
      username: 'LocalAdmin',
    });
    expect(adminUsers).toHaveLength(1);
    expect(adminUsers[0]?.passwordHash).not.toBe('this-is-a-strong-password');
    await expect(
      argon2.verify(adminUsers[0].passwordHash, 'this-is-a-strong-password'),
    ).resolves.toBe(true);
    expect(sessionCookieService.setSessionCookie).toHaveBeenCalledTimes(1);
  });

  it('only allows creating the admin from your own network', async () => {
    const outside = createRequest({
      remoteAddress: '203.0.113.9',
      ip: '203.0.113.9',
    });
    // Through a proxy that isn't trusted: the proxy's LAN address proves nothing.
    const proxied = createRequest({
      remoteAddress: '172.18.0.3',
      forwardedFor: '203.0.113.9',
    });
    const dto = {
      username: 'LocalAdmin',
      password: 'this-is-a-strong-password',
    };

    await expect(
      service.bootstrapAdmin(dto, outside, createResponse()),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      service.bootstrapAdmin(dto, proxied, createResponse()),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(adminUsers).toHaveLength(0);

    process.env.PEEPARR_ALLOW_REMOTE_SETUP = 'true';
    try {
      await service.bootstrapAdmin(dto, outside, createResponse());
    } finally {
      delete process.env.PEEPARR_ALLOW_REMOTE_SETUP;
    }
    expect(adminUsers).toHaveLength(1);
  });

  it('blocks bootstrap once an admin account already exists', async () => {
    adminUsers.push(
      await createAdminUser('existing-admin', 'already-present-password'),
    );

    await expect(
      service.bootstrapAdmin(
        {
          username: 'AnotherAdmin',
          password: 'another-strong-password',
        },
        createRequest(),
        createResponse(),
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('treats create-time bootstrap conflicts as setup already completed', async () => {
    (prisma.adminUser.create as jest.Mock).mockRejectedValueOnce(
      createUniqueConstraintError(),
    );

    await expect(
      service.bootstrapAdmin(
        {
          username: 'LocalAdmin',
          password: 'this-is-a-strong-password',
        },
        createRequest(),
        createResponse(),
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('logs in successfully with the correct password and creates a session', async () => {
    adminUsers.push(
      await createAdminUser('local-admin', 'correct-password-123'),
    );

    const status = await service.login(
      {
        username: 'Local-Admin',
        password: 'correct-password-123',
      },
      createRequest(),
      createResponse(),
    );

    expect(status).toEqual({
      bootstrapRequired: false,
      authenticated: true,
      username: 'local-admin',
    });
    expect(loginAttemptService.clear).toHaveBeenCalledTimes(2);
    expect(adminSessions).toHaveLength(1);
    expect(sessionCookieService.setSessionCookie).toHaveBeenCalledTimes(1);
  });

  it('uses the observed client ip for login throttling instead of forwarded headers', async () => {
    adminUsers.push(
      await createAdminUser('local-admin', 'correct-password-123'),
    );

    await service.login(
      {
        username: 'Local-Admin',
        password: 'correct-password-123',
      },
      createRequest({
        forwardedFor: '203.0.113.55',
        ip: '10.0.0.42',
        remoteAddress: '10.0.0.42',
      }),
      createResponse(),
    );

    expect(loginAttemptService.assertAllowed).toHaveBeenNthCalledWith(
      1,
      'ip:10.0.0.42',
    );
    expect(loginAttemptService.assertAllowed).toHaveBeenNthCalledWith(
      2,
      'login:10.0.0.42:local-admin',
    );
  });

  it('fails login with a generic error when the password is incorrect', async () => {
    adminUsers.push(
      await createAdminUser('local-admin', 'correct-password-123'),
    );

    await expect(
      service.login(
        {
          username: 'local-admin',
          password: 'wrong-password',
        },
        createRequest(),
        createResponse(),
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(loginAttemptService.recordFailure).toHaveBeenCalledTimes(2);
    expect(loginAttemptService.clear).not.toHaveBeenCalled();
    expect(adminSessions).toHaveLength(0);
  });

  it('changes the password, removes other sessions, and invalidates the old password', async () => {
    const adminUser = await createAdminUser('local-admin', 'old-password-123');
    adminUsers.push(adminUser);

    const currentSession = createAdminSession(
      adminUser.id,
      adminUser.sessionVersion,
      'session-1',
    );
    const oldSession = createAdminSession(
      adminUser.id,
      adminUser.sessionVersion,
      'session-2',
    );
    adminSessions.push(currentSession, oldSession);

    sessionCookieService.readSessionId.mockReturnValue(currentSession.id);

    await service.changePassword(
      createRequest({ cookie: 'peeparr_session=signed' }),
      createResponse(),
      {
        currentPassword: 'old-password-123',
        newPassword: 'new-password-456',
      },
    );

    expect(adminUsers[0]?.sessionVersion).toBe(2);
    await expect(
      argon2.verify(adminUsers[0].passwordHash, 'new-password-456'),
    ).resolves.toBe(true);
    await expect(
      argon2.verify(adminUsers[0].passwordHash, 'old-password-123'),
    ).resolves.toBe(false);
    expect(adminSessions).toHaveLength(1);
    expect(adminSessions[0]?.id).toBe(currentSession.id);
    expect(adminSessions[0]?.sessionVersion).toBe(2);

    sessionCookieService.readSessionId.mockReturnValue(oldSession.id);
    await expect(
      service.getStatus(
        createRequest({ cookie: 'peeparr_session=signed' }),
        createResponse(),
      ),
    ).resolves.toEqual({
      bootstrapRequired: false,
      authenticated: false,
      username: null,
      passkeys: false,
    });

    // Signed out with a passkey on the account: the login page can offer Face ID.
    passkeyCount = 1;
    await expect(
      service.getStatus(createRequest({}), createResponse()),
    ).resolves.toEqual(
      expect.objectContaining({ authenticated: false, passkeys: true }),
    );
  });

  it('locks on close: ends the session after the grace time unless the app comes back', async () => {
    adminUsers.push(
      await createAdminUser('local-admin', 'correct-password-123'),
    );
    await service.login(
      { username: 'local-admin', password: 'correct-password-123' },
      createRequest(),
      createResponse(),
    );
    const sessionId = adminSessions[0].id;
    sessionCookieService.readSessionId.mockReturnValue(sessionId);
    const signedIn = () => createRequest({ cookie: 'peeparr_session=signed' });

    // Off: leaving the app changes nothing.
    await service.lock(signedIn(), createResponse());
    expect(adminSessions[0].lockAt ?? null).toBeNull();

    await service.setLockOnClose(signedIn(), createResponse(), true);
    await service.lock(signedIn(), createResponse());
    expect(adminSessions[0].lockAt?.getTime()).toBeGreaterThan(Date.now());
    await expect(
      service.getStatus(signedIn(), createResponse()),
    ).resolves.toEqual(
      expect.objectContaining({
        authenticated: true,
        lockOnClose: true,
        lockPending: true,
      }),
    );

    // Back in time: no lock.
    await service.resume(signedIn(), createResponse());
    expect(adminSessions[0].lockAt).toBeNull();

    // Left past the grace time: signed out.
    await service.lock(signedIn(), createResponse());
    adminSessions[0].lockAt = new Date(Date.now() - 1000);
    await expect(
      service.getStatus(signedIn(), createResponse()),
    ).resolves.toEqual(expect.objectContaining({ authenticated: false }));
    expect(adminSessions).toHaveLength(0);
  });

  it('remembers the walkthrough was shown, for every device', async () => {
    adminUsers.push(
      await createAdminUser('local-admin', 'correct-password-123'),
    );
    await service.login(
      { username: 'local-admin', password: 'correct-password-123' },
      createRequest(),
      createResponse(),
    );
    sessionCookieService.readSessionId.mockReturnValue(adminSessions[0].id);
    const signedIn = () => createRequest({ cookie: 'peeparr_session=signed' });

    await expect(
      service.getStatus(signedIn(), createResponse()),
    ).resolves.toEqual(expect.objectContaining({ tourSeen: false }));

    await service.markTourSeen(signedIn(), createResponse());
    const first = adminUsers[0].tourSeenAt;
    expect(first).toBeInstanceOf(Date);
    await service.markTourSeen(signedIn(), createResponse());
    expect(adminUsers[0].tourSeenAt).toBe(first);

    await expect(
      service.getStatus(signedIn(), createResponse()),
    ).resolves.toEqual(expect.objectContaining({ tourSeen: true }));
  });

  it('locks at once when the app turns out to have been closed', async () => {
    adminUsers.push({
      ...(await createAdminUser('local-admin', 'correct-password-123')),
      lockOnClose: true,
    });
    await service.login(
      { username: 'local-admin', password: 'correct-password-123' },
      createRequest(),
      createResponse(),
    );
    sessionCookieService.readSessionId.mockReturnValue(adminSessions[0].id);

    await service.lock(
      createRequest({ cookie: 'peeparr_session=signed' }),
      createResponse(),
      true,
    );

    expect(adminSessions).toHaveLength(0);
    expect(sessionCookieService.clearSessionCookie).toHaveBeenCalled();
  });

  let passkeyCount = 0;

  function createPrismaMock(): PrismaService {
    passkeyCount = 0;
    return {
      adminPasskey: {
        count: jest.fn(async () => passkeyCount),
      },
      adminUser: {
        count: jest.fn(async () => adminUsers.length),
        create: jest.fn(async ({ data }) => {
          if (
            adminUsers.some(
              (candidate) =>
                candidate.singletonKey === (data.singletonKey ?? 1),
            )
          ) {
            throw createUniqueConstraintError();
          }

          if (
            adminUsers.some(
              (candidate) =>
                candidate.normalizedUsername === data.normalizedUsername,
            )
          ) {
            throw createUniqueConstraintError();
          }

          const record: AdminUserRecord = {
            id: `user-${adminUsers.length + 1}`,
            singletonKey: data.singletonKey ?? 1,
            username: data.username,
            normalizedUsername: data.normalizedUsername,
            passwordHash: data.passwordHash,
            sessionVersion: data.sessionVersion ?? 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          adminUsers.push(record);
          return record;
        }),
        findUnique: jest.fn(async ({ where }) => {
          if (where.id) {
            return adminUsers.find((user) => user.id === where.id) ?? null;
          }

          if (where.normalizedUsername) {
            return (
              adminUsers.find(
                (user) => user.normalizedUsername === where.normalizedUsername,
              ) ?? null
            );
          }

          return null;
        }),
        findFirst: jest.fn(async () => adminUsers[0] ?? null),
        update: jest.fn(async ({ where, data }) => {
          const user = adminUsers.find(
            (candidate) => candidate.id === where.id,
          );
          if (!user) {
            throw new Error(`Unknown admin user ${where.id}`);
          }

          user.passwordHash = data.passwordHash ?? user.passwordHash;
          user.sessionVersion = data.sessionVersion ?? user.sessionVersion;
          user.lockOnClose = data.lockOnClose ?? user.lockOnClose;
          user.updatedAt = new Date();
          return user;
        }),
        updateMany: jest.fn(async ({ where, data }) => {
          const users = adminUsers.filter(
            (candidate) =>
              candidate.id === where.id &&
              (!('tourSeenAt' in where) ||
                (candidate.tourSeenAt ?? null) === where.tourSeenAt),
          );
          users.forEach((user) => (user.tourSeenAt = data.tourSeenAt));
          return { count: users.length };
        }),
      },
      adminSession: {
        create: jest.fn(async ({ data }) => {
          const record: AdminSessionRecord = createAdminSession(
            data.userId,
            data.sessionVersion,
            `session-${adminSessions.length + 1}`,
          );
          record.expiresAt = data.expiresAt;
          adminSessions.push(record);
          return record;
        }),
        findUnique: jest.fn(async ({ where }) => {
          const session = adminSessions.find(
            (candidate) => candidate.id === where.id,
          );
          if (!session) {
            return null;
          }

          const user = adminUsers.find(
            (candidate) => candidate.id === session.userId,
          );
          return {
            ...session,
            user: user && {
              id: user.id,
              username: user.username,
              normalizedUsername: user.normalizedUsername,
              sessionVersion: user.sessionVersion,
              lockOnClose: user.lockOnClose ?? false,
              tourSeenAt: user.tourSeenAt ?? null,
            },
          };
        }),
        deleteMany: jest.fn(async ({ where }) => {
          adminSessions = adminSessions.filter(
            (session) => !matchesSessionDelete(session, where),
          );

          return { count: 1 };
        }),
        update: jest.fn(async ({ where, data }) => {
          const session = adminSessions.find(
            (candidate) => candidate.id === where.id,
          );
          if (!session) {
            throw new Error(`Unknown admin session ${where.id}`);
          }

          session.sessionVersion =
            data.sessionVersion ?? session.sessionVersion;
          session.expiresAt = data.expiresAt ?? session.expiresAt;
          session.lastSeenAt = data.lastSeenAt ?? session.lastSeenAt;
          if ('lockAt' in data) {
            session.lockAt = data.lockAt;
          }
          session.updatedAt = new Date();
          return session;
        }),
      },
      $transaction: jest.fn(async (operations: Promise<unknown>[]) =>
        Promise.all(operations),
      ),
    } as unknown as PrismaService;
  }
});

function createRequest(
  options: {
    cookie?: string;
    forwardedFor?: string;
    ip?: string;
    remoteAddress?: string;
  } = {},
): Request {
  const headers: Record<string, string> = {};
  if (options.cookie) {
    headers.cookie = options.cookie;
  }
  if (options.forwardedFor) {
    headers['x-forwarded-for'] = options.forwardedFor;
  }

  return {
    headers,
    ip: options.ip ?? '127.0.0.1',
    socket: {
      remoteAddress: options.remoteAddress ?? '127.0.0.1',
    },
  } as unknown as Request;
}

function createResponse(): Response {
  return {
    cookie: jest.fn(),
    clearCookie: jest.fn(),
  } as unknown as Response;
}

async function createAdminUser(
  username: string,
  password: string,
): Promise<AdminUserRecord> {
  return {
    id: `user-${username}`,
    singletonKey: 1,
    username,
    normalizedUsername: username.toLowerCase(),
    passwordHash: await argon2.hash(password, {
      type: argon2.argon2id,
    }),
    sessionVersion: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

function createAdminSession(
  userId: string,
  sessionVersion: number,
  id: string,
): AdminSessionRecord {
  return {
    id,
    userId,
    sessionVersion,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    lastSeenAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

function matchesSessionDelete(
  session: AdminSessionRecord,
  where: Record<string, unknown>,
): boolean {
  if (typeof where.id === 'string') {
    return session.id === where.id;
  }

  if (where.id && typeof where.id === 'object' && 'not' in where.id) {
    return session.userId === where.userId && session.id !== where.id.not;
  }

  if (typeof where.userId === 'string') {
    return session.userId === where.userId;
  }

  return false;
}

function createUniqueConstraintError(): { code: string } {
  return {
    code: 'P2002',
  };
}
