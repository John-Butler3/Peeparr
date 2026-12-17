import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  Input,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { AcquisitionService } from '../../../core/api/acquisition.service';
import { AcquisitionQueueItem } from '../../../core/api/acquisition.types';
import { DownloadActivityService } from '../../../core/api/download-activity.service';

/** How often the list is read again while the page is showing. */
const REFRESH_MS = 5000;

/**
 * Everything in Whisparr's download queue, as it goes: how far each
 * download is, how long is left and when it should finish. Reads the queue
 * every few seconds while the page is in view; hidden when Whisparr isn't
 * set up.
 */
@Component({
  selector: 'app-download-queue',
  imports: [RouterLink],
  templateUrl: './download-queue.component.html',
  styleUrl: './download-queue.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DownloadQueueComponent {
  /** Where a scene's page should come back to. */
  @Input() returnTo: string | null = null;

  private readonly acquisition = inject(AcquisitionService);
  private readonly activity = inject(DownloadActivityService);

  protected readonly items = signal<AcquisitionQueueItem[]>([]);
  protected readonly available = signal(false);
  protected readonly loaded = signal(false);
  protected readonly now = signal(Date.now());

  protected readonly summary = computed(() => {
    const items = this.items();
    const active = items.filter((item) => item.status === 'downloading').length;
    const count = `${items.length} ${items.length === 1 ? 'download' : 'downloads'}`;
    return active > 0 && active !== items.length ? `${count}, ${active} downloading` : count;
  });

  private request: Subscription | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    const onVisibility = () => {
      if (!document.hidden) {
        this.refresh();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    this.refresh();
    this.timer = setInterval(() => {
      if (!document.hidden) {
        this.refresh();
      }
    }, REFRESH_MS);

    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (this.timer) {
        clearInterval(this.timer);
      }
      this.request?.unsubscribe();
    });
  }

  protected refresh(): void {
    if (this.request && !this.request.closed) {
      return;
    }
    this.request = this.acquisition.getQueue().subscribe({
      next: (response) => {
        // The ring on the Acquisition icon keeps up with this list.
        this.activity.update(response);
        this.available.set(response.available);
        this.items.set(response.items);
        this.loaded.set(true);
        this.now.set(Date.now());
      },
      // Keeps what it had; tries again next round.
      error: () => this.loaded.set(true),
    });
  }

  protected trackId(item: AcquisitionQueueItem, index: number): string {
    return String(item.queueId ?? `${item.movieId}-${index}`);
  }

  protected statusLabel(item: AcquisitionQueueItem): string {
    const state = (item.trackedDownloadState ?? '').toLowerCase();
    const status = (item.status ?? '').toLowerCase();
    if (state === 'failed' || state === 'failedpending' || status === 'failed') {
      return 'Failed';
    }
    if (state === 'importing') {
      return 'Importing';
    }
    if (state === 'importpending' || state === 'importblocked') {
      return 'Waiting to import';
    }
    switch (status) {
      case 'queued':
        return 'Queued';
      case 'paused':
        return 'Paused';
      case 'delay':
        return 'Delayed';
      case 'completed':
        return 'Downloaded';
      case 'warning':
        return 'Warning';
      case 'downloading':
        return 'Downloading';
      default:
        return item.status ?? 'Unknown';
    }
  }

  /** Which of the page's status colours it takes. */
  protected tone(item: AcquisitionQueueItem): 'failed' | 'import' | 'downloading' | 'queued' {
    switch (this.statusLabel(item)) {
      case 'Failed':
      case 'Warning':
        return 'failed';
      case 'Importing':
      case 'Waiting to import':
        return 'import';
      case 'Downloading':
        return 'downloading';
      default:
        return (item.trackedDownloadStatus ?? '').toLowerCase() === 'warning' ? 'failed' : 'queued';
    }
  }

  protected percentValue(item: AcquisitionQueueItem): number | null {
    return item.progress !== null ? Math.floor(item.progress) : null;
  }

  protected progressLabel(item: AcquisitionQueueItem): string | null {
    return item.progress !== null ? `${Math.floor(item.progress)}%` : null;
  }

  protected sizeLabel(item: AcquisitionQueueItem): string | null {
    if (item.size === null || item.size <= 0) {
      return null;
    }
    const done = item.sizeLeft !== null ? Math.max(0, item.size - item.sizeLeft) : null;
    return done !== null
      ? `${formatBytes(done)} of ${formatBytes(item.size)}`
      : formatBytes(item.size);
  }

  /** "12 min left", from Whisparr's "HH:MM:SS" (or "D.HH:MM:SS"). */
  protected timeLeftLabel(item: AcquisitionQueueItem): string | null {
    const seconds = parseTimeSpan(item.timeLeft);
    if (seconds === null || item.status === 'completed') {
      return null;
    }
    return `${formatDuration(seconds)} left`;
  }

  /** "Done about 14:32" (today) or "Done about Tue 14:32". */
  protected finishLabel(item: AcquisitionQueueItem): string | null {
    if (!item.estimatedCompletionTime || item.status === 'completed') {
      return null;
    }
    const at = new Date(item.estimatedCompletionTime);
    if (Number.isNaN(at.getTime()) || at.getTime() < this.now() - 60_000) {
      return null;
    }
    const time = at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const sameDay = new Date(this.now()).toDateString() === at.toDateString();
    const day = sameDay ? '' : `${at.toLocaleDateString([], { weekday: 'short' })} `;
    return `Done about ${day}${time}`;
  }

  protected detail(item: AcquisitionQueueItem): string | null {
    return item.errorMessage ?? (item.messages.length > 0 ? item.messages.join(' · ') : null);
  }

  /** Where it's coming from: the download client and indexer. */
  protected source(item: AcquisitionQueueItem): string | null {
    const parts = [item.downloadClient, item.indexer].filter((part): part is string =>
      Boolean(part),
    );
    return parts.length > 0 ? parts.join(' · ') : null;
  }
}

export function parseTimeSpan(value: string | null): number | null {
  if (!value) {
    return null;
  }
  const match = /^(?:(\d+)\.)?(\d+):(\d{2}):(\d{2})/.exec(value.trim());
  if (!match) {
    return null;
  }
  const [, days, hours, minutes, seconds] = match;
  return Number(days ?? 0) * 86400 + Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
}

export function formatDuration(totalSeconds: number): string {
  if (totalSeconds < 60) {
    return 'under a minute';
  }
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (days > 0) {
    return hours > 0 ? `${days} d ${hours} h` : `${days} d`;
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours} h ${minutes} min` : `${hours} h`;
  }
  return `${minutes} min`;
}

export function formatBytes(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value >= 100 || unit === 0 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}
