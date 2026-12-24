/**
 * Paces the requests sent to one provider, so a page that needs several at
 * once (a search, a site's scenes, the popular lists) doesn't send them in a
 * single burst and get the whole lot refused by the provider's rate limit.
 *
 * - At most `concurrency` requests on their way at a time.
 * - Starts at least `spacingMs` apart.
 * - window (optional): at most `max` started in any `ms`, for a provider
 *   whose limit is a count per window (TPDB: about 20 in 10 seconds).
 * - pauseFor(): after a rate-limit answer, nothing is sent until the pause
 *   is over -- every waiting request holds back together, instead of each
 *   retrying on its own and keeping the limit tripped.
 */
export interface RequestGateOptions {
  concurrency: number;
  spacingMs: number;
  window?: { max: number; ms: number };
}

export class RequestGate {
  private active = 0;
  private lastStart = 0;
  private pausedUntil = 0;
  private readonly waiting: Array<() => void> = [];
  /** Recent start times, for the window. */
  private starts: number[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly options: RequestGateOptions,
    private readonly now: () => number = Date.now,
  ) {}

  async run<T>(task: () => Promise<T>): Promise<T> {
    await new Promise<void>((resolve) => {
      this.waiting.push(resolve);
      this.pump();
    });
    try {
      return await task();
    } finally {
      this.active -= 1;
      this.pump();
    }
  }

  /** Nothing is sent for this long (from now), e.g. after a 429. */
  pauseFor(ms: number): void {
    this.pausedUntil = Math.max(this.pausedUntil, this.now() + ms);
  }

  /** How long until requests may go again (0 when not paused). */
  pausedFor(): number {
    return Math.max(0, this.pausedUntil - this.now());
  }

  private pump(): void {
    if (this.timer || this.waiting.length === 0) {
      return;
    }
    if (this.active >= this.options.concurrency) {
      return;
    }
    const now = this.now();
    const window = this.options.window;
    let windowWait = 0;
    if (window) {
      this.starts = this.starts.filter((at) => now - at < window.ms);
      if (this.starts.length >= window.max) {
        windowWait = this.starts[0] + window.ms - now;
      }
    }
    const wait = Math.max(
      this.pausedUntil - now,
      this.lastStart + this.options.spacingMs - now,
      windowWait,
      0,
    );
    if (wait > 0) {
      this.timer = setTimeout(() => {
        this.timer = null;
        this.pump();
      }, wait);
      return;
    }
    this.active += 1;
    this.lastStart = now;
    if (window) {
      this.starts.push(now);
    }
    this.waiting.shift()!();
    this.pump();
  }
}
