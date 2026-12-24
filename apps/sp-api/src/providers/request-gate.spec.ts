import { RequestGate } from './request-gate';

describe('RequestGate', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  const flush = async () => {
    for (let i = 0; i < 5; i++) {
      await Promise.resolve();
    }
  };

  it('lets only so many requests go at once', async () => {
    const gate = new RequestGate({ concurrency: 2, spacingMs: 0 });
    let running = 0;
    let most = 0;
    const releases: Array<() => void> = [];
    const task = () =>
      new Promise<void>((resolve) => {
        running += 1;
        most = Math.max(most, running);
        releases.push(() => {
          running -= 1;
          resolve();
        });
      });

    const all = Promise.all([1, 2, 3, 4].map(() => gate.run(task)));
    await flush();
    expect(running).toBe(2);
    while (releases.length > 0) {
      releases.shift()!();
      await flush();
    }
    await all;
    expect(most).toBe(2);
  });

  it('spaces the starts out', async () => {
    jest.useFakeTimers();
    const gate = new RequestGate({ concurrency: 10, spacingMs: 100 });
    const started: number[] = [];
    const runs = [1, 2, 3].map(() =>
      gate.run(() => {
        started.push(Date.now());
        return Promise.resolve();
      }),
    );
    await flush();
    expect(started).toHaveLength(1);
    await jest.advanceTimersByTimeAsync(100);
    expect(started).toHaveLength(2);
    await jest.advanceTimersByTimeAsync(100);
    await Promise.all(runs);
    expect(started[2] - started[0]).toBeGreaterThanOrEqual(200);
  });

  it('keeps to so many starts in a window', async () => {
    jest.useFakeTimers();
    const gate = new RequestGate({
      concurrency: 10,
      spacingMs: 0,
      window: { max: 3, ms: 1000 },
    });
    let started = 0;
    const runs = [1, 2, 3, 4, 5].map(() =>
      gate.run(() => {
        started += 1;
        return Promise.resolve();
      }),
    );
    await flush();
    expect(started).toBe(3);
    await jest.advanceTimersByTimeAsync(999);
    expect(started).toBe(3);
    await jest.advanceTimersByTimeAsync(1);
    await Promise.all(runs);
    expect(started).toBe(5);
  });

  it('holds everything back during a pause', async () => {
    jest.useFakeTimers();
    const gate = new RequestGate({ concurrency: 3, spacingMs: 0 });
    gate.pauseFor(5000);
    const task = jest.fn().mockResolvedValue('ok');
    const run = gate.run(task);

    await jest.advanceTimersByTimeAsync(4999);
    expect(task).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(1);
    await expect(run).resolves.toBe('ok');
  });

  it('frees its place when a request fails', async () => {
    const gate = new RequestGate({ concurrency: 1, spacingMs: 0 });
    await expect(
      gate.run(() => Promise.reject(new Error('down'))),
    ).rejects.toThrow('down');
    await expect(gate.run(() => Promise.resolve('next'))).resolves.toBe('next');
  });
});
