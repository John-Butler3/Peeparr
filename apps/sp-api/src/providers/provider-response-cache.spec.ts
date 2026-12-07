import { ProviderResponseCache } from './provider-response-cache';

describe('ProviderResponseCache', () => {
  let now = 0;
  const make = (maxBytes = 1000) =>
    new ProviderResponseCache(
      { freshMs: 100, staleMs: 1000, maxBytes },
      () => now,
    );
  const answer = (value: unknown, bytes = 10) =>
    jest.fn().mockResolvedValue({ value, bytes });

  beforeEach(() => {
    now = 0;
  });

  it('answers the same request again from memory while fresh', async () => {
    const cache = make();
    const load = answer('a');
    await expect(cache.get('k', load)).resolves.toBe('a');
    now = 99;
    await expect(cache.get('k', load)).resolves.toBe('a');
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('once old, answers at once with what it has and refreshes behind', async () => {
    const cache = make();
    await cache.get('k', answer('old'));
    now = 500;
    const refresh = answer('new');

    await expect(cache.get('k', refresh)).resolves.toBe('old');
    expect(refresh).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    await Promise.resolve();
    await expect(cache.get('k', refresh)).resolves.toBe('new');
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('keeps the old answer when the refresh fails', async () => {
    const cache = make();
    await cache.get('k', answer('old'));
    now = 500;
    const failing = jest.fn().mockRejectedValue(new Error('down'));

    await expect(cache.get('k', failing)).resolves.toBe('old');
    await Promise.resolve();
    await Promise.resolve();
    await expect(cache.get('k', failing)).resolves.toBe('old');
  });

  it('waits for a new answer once too old to serve', async () => {
    const cache = make();
    await cache.get('k', answer('old'));
    now = 1000;
    await expect(cache.get('k', answer('new'))).resolves.toBe('new');
  });

  it('shares a request already on its way', async () => {
    const cache = make();
    let resolve!: (v: { value: unknown; bytes: number }) => void;
    const load = jest.fn(
      () =>
        new Promise<{ value: unknown; bytes: number }>((r) => (resolve = r)),
    );
    const first = cache.get('k', load);
    const second = cache.get('k', load);
    resolve({ value: 'a', bytes: 1 });
    await expect(Promise.all([first, second])).resolves.toEqual(['a', 'a']);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('never stores a failure', async () => {
    const cache = make();
    await expect(
      cache.get('k', jest.fn().mockRejectedValue(new Error('down'))),
    ).rejects.toThrow('down');
    const load = answer('a');
    await expect(cache.get('k', load)).resolves.toBe('a');
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('drops the least recently used answers past its size', async () => {
    const cache = make(100);
    await cache.get('a', answer('a', 20));
    await cache.get('b', answer('b', 20));
    await cache.get('c', answer('c', 20));
    await cache.get('a', answer('unused'));
    await cache.get('d', answer('d', 20));
    await cache.get('e', answer('e', 25));

    expect(cache.totalBytes).toBeLessThanOrEqual(100);
    const reload = answer('again');
    await expect(cache.get('a', reload)).resolves.toBe('a');
    await expect(cache.get('b', reload)).resolves.toBe('again');
  });

  it("doesn't keep one answer too big for its share", async () => {
    const cache = make(100);
    await cache.get('big', answer('big', 60));
    expect(cache.size).toBe(0);
  });
});
