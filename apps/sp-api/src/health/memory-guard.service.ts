import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { getHeapStatistics } from 'node:v8';
import { ProviderResponseCache } from '../providers/provider-response-cache';

export interface MemoryReading {
  heapUsed: number;
  heapLimit: number;
  rss: number;
}

/**
 * Keeps an eye on the app's memory. Past WARN_RATIO of the heap ceiling
 * (set at start, see start-app.sh), the provider answer caches -- the one
 * large thing kept on purpose -- are emptied and it's logged, so memory
 * comes back without a restart. The ceiling itself still ends a true leak
 * in a clean restart rather than a host that stops responding.
 */
@Injectable()
export class MemoryGuardService {
  static readonly WARN_RATIO = 0.75;
  /** Not every 30 seconds while it stays high: once per this long. */
  static readonly QUIET_MS = 10 * 60_000;

  private readonly logger = new Logger('Memory');
  private lastActedAt = 0;

  /** Swappable in tests. */
  read: () => MemoryReading = readMemory;
  now: () => number = Date.now;

  @Interval(30_000)
  check(): void {
    const { heapUsed, heapLimit, rss } = this.read();
    if (heapUsed < heapLimit * MemoryGuardService.WARN_RATIO) {
      return;
    }
    if (this.now() - this.lastActedAt < MemoryGuardService.QUIET_MS) {
      return;
    }
    this.lastActedAt = this.now();
    const freed = ProviderResponseCache.clearAll();
    this.logger.warn(
      `Memory high: heap ${mb(heapUsed)} of ${mb(heapLimit)} (process ${mb(rss)}); ` +
        `catalog answer cache emptied (${mb(freed)}).`,
    );
  }
}

function readMemory(): MemoryReading {
  const usage = process.memoryUsage();
  return {
    heapUsed: usage.heapUsed,
    heapLimit: getHeapStatistics().heap_size_limit,
    rss: usage.rss,
  };
}

function mb(bytes: number): string {
  return `${Math.round(bytes / 1048576)} MB`;
}
