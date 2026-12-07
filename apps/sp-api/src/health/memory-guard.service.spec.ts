import { ProviderResponseCache } from '../providers/provider-response-cache';
import { MemoryGuardService } from './memory-guard.service';

describe('MemoryGuardService', () => {
  const MB = 1048576;
  let guard: MemoryGuardService;
  let heapUsed: number;
  let now: number;

  beforeEach(() => {
    jest.restoreAllMocks();
    heapUsed = 100 * MB;
    now = 1_000_000;
    guard = new MemoryGuardService();
    guard.read = () => ({ heapUsed, heapLimit: 1000 * MB, rss: heapUsed });
    guard.now = () => now;
  });

  it('leaves things alone while memory is fine', () => {
    const clear = jest.spyOn(ProviderResponseCache, 'clearAll');
    guard.check();
    expect(clear).not.toHaveBeenCalled();
  });

  it('empties the catalog answer caches when memory runs high, once in a while', async () => {
    const cache = new ProviderResponseCache({
      freshMs: 1000,
      staleMs: 1000,
      maxBytes: 1000,
    });
    await cache.get('k', () => Promise.resolve({ value: 'a', bytes: 10 }));
    const clear = jest.spyOn(ProviderResponseCache, 'clearAll');

    heapUsed = 800 * MB;
    guard.check();
    expect(cache.size).toBe(0);

    guard.check();
    now += MemoryGuardService.QUIET_MS;
    guard.check();
    expect(clear).toHaveBeenCalledTimes(2);
  });
});
