/**
 * Answers from a remote provider (TPDB, ...) kept in memory, so the same
 * request asked again -- a page opened twice, the home rails on every visit,
 * one performer shown in several places -- is answered at once instead of
 * waiting on the provider.
 *
 * - Fresh for `freshMs`: served as is.
 * - After that, up to `staleMs`: still served at once, and fetched again in
 *   the background for next time (stale-while-revalidate).
 * - Older than that: fetched, and waited for.
 * - The same request already on its way is shared, never sent twice.
 * - Failures are never stored; a failed background refresh keeps the old
 *   answer.
 * - Bounded by size: the least recently used answers go first.
 */
export interface ProviderResponseCacheOptions {
  freshMs: number;
  staleMs: number;
  /** Total size kept, roughly: the answers' JSON length. */
  maxBytes: number;
}

interface Entry {
  value: unknown;
  bytes: number;
  at: number;
}

export interface CachedLoad {
  value: unknown;
  /** Its size, roughly (e.g. the response body's length). */
  bytes: number;
}

export class ProviderResponseCache {
  /** Every cache made, so they can all be emptied when memory runs short. */
  private static readonly all = new Set<ProviderResponseCache>();

  /** Empties every cache; returns roughly how much was freed. */
  static clearAll(): number {
    let freed = 0;
    for (const cache of ProviderResponseCache.all) {
      freed += cache.totalBytes;
      cache.clear();
    }
    return freed;
  }

  private readonly entries = new Map<string, Entry>();
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private bytes = 0;

  constructor(
    private readonly options: ProviderResponseCacheOptions,
    private readonly now: () => number = Date.now,
  ) {
    ProviderResponseCache.all.add(this);
  }

  async get<T>(key: string, load: () => Promise<CachedLoad>): Promise<T> {
    const entry = this.entries.get(key);
    if (entry) {
      const age = this.now() - entry.at;
      if (age < this.options.staleMs) {
        this.touch(key, entry);
        if (age >= this.options.freshMs) {
          // Old enough to check again, but don't keep anyone waiting for it.
          this.fetch(key, load).catch(() => undefined);
        }
        return entry.value as T;
      }
      this.remove(key);
    }
    return (await this.fetch(key, load)) as T;
  }

  /** Forgets everything, e.g. when the provider's settings change. */
  clear(): void {
    this.entries.clear();
    this.bytes = 0;
  }

  get size(): number {
    return this.entries.size;
  }

  get totalBytes(): number {
    return this.bytes;
  }

  private fetch(
    key: string,
    load: () => Promise<CachedLoad>,
  ): Promise<unknown> {
    const pending = this.inFlight.get(key);
    if (pending) {
      return pending;
    }
    const request = load()
      .then(({ value, bytes }) => {
        this.store(key, value, bytes);
        return value;
      })
      .finally(() => {
        this.inFlight.delete(key);
      });
    this.inFlight.set(key, request);
    return request;
  }

  private store(key: string, value: unknown, bytes: number): void {
    this.remove(key);
    if (bytes > this.options.maxBytes / 4) {
      // One answer that big would push out most of the rest: not kept.
      return;
    }
    this.entries.set(key, { value, bytes, at: this.now() });
    this.bytes += bytes;
    for (const [oldest, entry] of this.entries) {
      if (this.bytes <= this.options.maxBytes) {
        break;
      }
      this.entries.delete(oldest);
      this.bytes -= entry.bytes;
    }
  }

  // A Map keeps insertion order: moving an entry to the end marks it recent.
  private touch(key: string, entry: Entry): void {
    this.entries.delete(key);
    this.entries.set(key, entry);
  }

  private remove(key: string): void {
    const entry = this.entries.get(key);
    if (entry) {
      this.entries.delete(key);
      this.bytes -= entry.bytes;
    }
  }
}
