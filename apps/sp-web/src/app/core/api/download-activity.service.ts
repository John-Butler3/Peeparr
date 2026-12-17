import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { AcquisitionQueueItem, AcquisitionQueueResponse } from './acquisition.types';

/** How often the queue is read for the nav icon, when nothing else is reading it. */
const POLL_MS = 20_000;
/** Reads younger than this (e.g. by the Acquisition page's own list) aren't repeated. */
const FRESH_MS = 4_000;

/**
 * Whether anything is downloading right now, and how far along, for the
 * little ring on the Acquisition icon. Reads Whisparr's queue every so often
 * while the app is in view; the Acquisition page's live list shares what it
 * reads, so the ring keeps up with it there.
 */
@Injectable({ providedIn: 'root' })
export class DownloadActivityService {
  private readonly http = inject(HttpClient, { optional: true });
  private readonly items = signal<readonly AcquisitionQueueItem[]>([]);
  private timer: ReturnType<typeof setInterval> | null = null;
  private request: Subscription | null = null;
  private readAt = 0;

  /** Downloads in progress (not queued, paused or finished). */
  readonly downloading = computed(() =>
    this.items().filter((item) => (item.status ?? '').toLowerCase() === 'downloading'),
  );
  readonly active = computed(() => this.downloading().length > 0);

  /** 0-1 across everything downloading (by size where known), or null when nothing is. */
  readonly progress = computed<number | null>(() => {
    const items = this.downloading();
    if (items.length === 0) {
      return null;
    }
    const sized = items.filter((item) => item.size && item.size > 0 && item.sizeLeft !== null);
    if (sized.length === items.length) {
      const total = sized.reduce((sum, item) => sum + (item.size ?? 0), 0);
      const left = sized.reduce((sum, item) => sum + Math.max(0, item.sizeLeft ?? 0), 0);
      return clamp(1 - left / total);
    }
    const percents = items.map((item) => item.progress ?? 0);
    return clamp(percents.reduce((sum, value) => sum + value, 0) / percents.length / 100);
  });

  /** Starts reading the queue (once; it carries on while the app is open). */
  start(): void {
    if (this.timer || !this.http) {
      return;
    }
    this.refresh();
    this.timer = setInterval(() => this.refresh(), POLL_MS);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.refresh();
      }
    });
  }

  /** What the Acquisition page's list just read: no need to read it again. */
  update(response: AcquisitionQueueResponse): void {
    this.readAt = Date.now();
    this.items.set(response.available ? response.items : []);
  }

  private refresh(): void {
    if (
      !this.http ||
      document.hidden ||
      Date.now() - this.readAt < FRESH_MS ||
      (this.request && !this.request.closed)
    ) {
      return;
    }
    this.request = this.http.get<AcquisitionQueueResponse>('/api/acquisition/queue').subscribe({
      next: (response) => this.update(response),
      // Keeps what it had; tries again next time.
      error: () => undefined,
    });
  }
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
}
