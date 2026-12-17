import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FavoriteScenesService } from './favorite-scenes.service';
import { LibrarySceneQueryService } from './library-scene-query.service';

interface Row {
  stashSceneId: string;
  linkedStashId: string | null;
  performerIds: string[];
  performerNames: string[];
  tagIds: string[];
  tagNames: string[];
}

function row(
  id: string,
  performers: string[],
  tags: string[],
  linked: string | null = null,
): Row {
  return {
    stashSceneId: id,
    linkedStashId: linked,
    performerIds: performers,
    performerNames: performers.map((p) => p.toUpperCase()),
    tagIds: tags,
    tagNames: tags,
  };
}

function setup(rows: Row[], favorites: string[]) {
  let favs = favorites.map((sceneId, i) => ({
    sceneId,
    createdAt: new Date(1000 - i),
  }));
  const queryRaw = jest.fn(
    async (strings: TemplateStringsArray, ...values: unknown[]) => {
      const sql = strings.join('?');
      const has = (list: string[], wanted: unknown) =>
        list.some((v) => (wanted as string[]).includes(v));
      if (
        sql.includes('unnest("performerIds")') ||
        sql.includes('unnest("tagIds")')
      ) {
        const column = sql.includes('unnest("performerIds")')
          ? 'performerIds'
          : 'tagIds';
        const counts = new Map<string, number>();
        rows.forEach((r) =>
          r[column].forEach((id) => {
            if ((values[0] as string[]).includes(id))
              counts.set(id, (counts.get(id) ?? 0) + 1);
          }),
        );
        return [...counts].map(([id, n]) => ({ id, n: BigInt(n) }));
      }
      // Candidates.
      const [performers, tags, exclude, linked] = values as string[][];
      return rows
        .filter((r) => has(r.performerIds, performers) || has(r.tagIds, tags))
        .filter((r) => !exclude.includes(r.stashSceneId))
        .filter((r) => !r.linkedStashId || !linked.includes(r.linkedStashId));
    },
  );
  const prisma = {
    $queryRaw: queryRaw,
    favoriteScene: {
      findMany: jest.fn(async () =>
        [...favs].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
      ),
      upsert: jest.fn(async ({ create }: { create: { sceneId: string } }) => {
        if (!favs.some((f) => f.sceneId === create.sceneId)) {
          favs.push({
            sceneId: create.sceneId,
            createdAt: new Date(5000 + favs.length),
          });
        }
      }),
      deleteMany: jest.fn(
        async ({ where }: { where: { sceneId: { in: string[] } } }) => {
          favs = favs.filter((f) => !where.sceneId.in.includes(f.sceneId));
        },
      ),
    },
    librarySceneIndex: {
      count: jest.fn(async () => rows.length),
      findMany: jest.fn(
        async ({ where }: { where: { stashSceneId: { in: string[] } } }) =>
          rows.filter((r) => where.stashSceneId.in.includes(r.stashSceneId)),
      ),
      findUnique: jest.fn(
        async ({ where }: { where: { stashSceneId: string } }) =>
          rows.find((r) => r.stashSceneId === where.stashSceneId) ?? null,
      ),
      findFirst: jest.fn(
        async ({ where }: { where: { linkedStashId: string } }) =>
          rows.find((r) => r.linkedStashId === where.linkedStashId) ?? null,
      ),
    },
  };
  const query = {
    getScenesByIds: jest.fn(async (ids: string[]) => ids.map((id) => ({ id }))),
  };
  const service = new FavoriteScenesService(
    prisma as unknown as PrismaService,
    query as unknown as LibrarySceneQueryService,
  );
  return { service, prisma, favorites: () => favs.map((f) => f.sceneId) };
}

describe('FavoriteScenesService', () => {
  it('favourites a scene by its Stash id or its catalog id, and unfavourites it', async () => {
    const { service, favorites } = setup([row('1', [], [], 'cat-1')], []);

    await expect(service.add('cat-1')).resolves.toEqual({
      id: '1',
      activeCatalogSceneId: 'cat-1',
    });
    await service.add('1');
    expect(favorites()).toEqual(['1']);
    await expect(service.list()).resolves.toEqual({
      items: [{ id: '1', activeCatalogSceneId: 'cat-1' }],
    });

    await service.remove('cat-1');
    expect(favorites()).toEqual([]);
  });

  it('refuses a scene that is not in the library', async () => {
    const { service } = setup([], []);
    await expect(service.add('nope')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('suggests scenes sharing performers first, then tags, leaving out the favourites', async () => {
    const rows = [
      row('fav-a', ['anna'], ['outdoor', 'hd']),
      row('fav-b', ['anna', 'bella'], ['outdoor', 'hd']),
      row('same-performer', ['anna'], ['hd']),
      row('other-performer', ['bella'], []),
      row('same-tag', ['zoe'], ['outdoor']),
      row('common-tag-only', ['zoe'], ['hd']),
      row('nothing', ['yan'], ['indoor']),
      row('fav-copy', ['anna'], ['outdoor'], 'cat-a'),
      ...Array.from({ length: 20 }, (_, i) =>
        row(`filler-${i}`, [`x${i}`], ['hd']),
      ),
    ];
    rows[0].linkedStashId = 'cat-a';
    const { service } = setup(rows, ['fav-a', 'fav-b']);

    const suggested = await service.getSuggested(10);

    expect(suggested.items.map((item) => item.id)).toEqual([
      'same-performer',
      'other-performer',
      'same-tag',
    ]);
    expect(suggested.items[0].reason).toBe('ANNA');
    expect(suggested.items[2].reason).toBe('#outdoor');
    // "hd" is on most of the library, so it counts for nothing.
    expect(suggested.basis).toEqual({
      favorites: 2,
      performers: ['ANNA', 'BELLA'],
      tags: ['outdoor'],
    });
  });

  it('goes by favourite performers too, and by watched scenes for less', async () => {
    const rows = [
      row('fav-a', ['anna'], ['outdoor']),
      row('w1', ['cara'], ['pov']),
      row('anna-new', ['anna'], []),
      row('anna-seen', ['anna'], []),
      row('bella-scene', ['bella'], []),
      row('cara-scene', ['cara'], []),
      row('nothing', ['zed'], []),
    ];
    const { service } = setup(rows, ['fav-a']);

    const suggested = await service.getSuggested(10, {
      favoritePerformers: [{ id: 'bella', name: 'Bella' }],
      watchedIds: ['w1', 'anna-seen'],
    });

    // A favourite performer counts most; a scene watched already comes
    // after an unwatched one like it; watching alone (cara) counts least.
    expect(suggested.items.map((item) => item.id)).toEqual([
      'bella-scene',
      'anna-new',
      'anna-seen',
      'cara-scene',
      'w1',
    ]);
    expect(suggested.items[0].reason).toBe('Bella');
  });

  it('suggests from favourite performers even without favourite scenes', async () => {
    const { service } = setup([row('1', ['bella'], [])], []);
    const suggested = await service.getSuggested(10, {
      favoritePerformers: [{ id: 'bella', name: 'Bella' }],
    });
    expect(suggested.items.map((item) => item.id)).toEqual(['1']);
  });

  it('suggests nothing without favourites', async () => {
    const { service } = setup([row('1', ['anna'], [])], []);
    await expect(service.getSuggested()).resolves.toEqual({
      items: [],
      basis: { favorites: 0, performers: [], tags: [] },
    });
  });
});
