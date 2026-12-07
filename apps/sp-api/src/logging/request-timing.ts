import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const logger = new Logger('Timing');

/** API requests slower than this are logged (PEEPARR_SLOW_REQUEST_MS). */
export function slowRequestMs(): number {
  const configured = Number(process.env.PEEPARR_SLOW_REQUEST_MS);
  return Number.isFinite(configured) && configured > 0 ? configured : 500;
}

/**
 * Logs every API request that took longer than slowRequestMs(), with how
 * long, so slow pages can be found from the logs. Video and pictures are
 * left out: they're long by nature.
 */
export function requestTiming(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const path = request.path;
  if (!path.startsWith('/api/') || path.startsWith('/api/media/')) {
    next();
    return;
  }
  const started = performance.now();
  response.on('finish', () => {
    const ms = Math.round(performance.now() - started);
    if (ms >= slowRequestMs()) {
      logger.warn(
        `Slow request: ${request.method} ${path} ${response.statusCode} ${ms}ms`,
      );
    }
  });
  next();
}

/** Outgoing calls (TPDB, Stash, Whisparr...) slower than this are logged. */
const SLOW_UPSTREAM_MS = 1500;

export function noteUpstreamTiming(url: RequestInfo | URL, ms: number): void {
  if (ms < SLOW_UPSTREAM_MS) {
    return;
  }
  logger.warn(`Slow upstream: ${describeUrl(url)} ${Math.round(ms)}ms`);
}

// Host and path only: query strings can carry API keys.
function describeUrl(url: RequestInfo | URL): string {
  try {
    const raw =
      typeof url === 'string' ? url : url instanceof URL ? url.href : url.url;
    const parsed = new URL(raw);
    return `${parsed.host}${parsed.pathname}`;
  } catch {
    return 'unknown url';
  }
}
