import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AcquisitionService } from '../../../core/api/acquisition.service';
import { AcquisitionQueueItem } from '../../../core/api/acquisition.types';
import {
  DownloadQueueComponent,
  formatBytes,
  formatDuration,
  parseTimeSpan,
} from './download-queue.component';

function item(overrides: Partial<AcquisitionQueueItem> = {}): AcquisitionQueueItem {
  return {
    queueId: 1,
    movieId: 44,
    sceneId: 'scene-1',
    title: 'A scene',
    releaseTitle: 'A.Scene.1080p',
    imageUrl: null,
    studio: 'Studio',
    status: 'downloading',
    trackedDownloadState: 'downloading',
    trackedDownloadStatus: 'ok',
    errorMessage: null,
    messages: [],
    size: 2 * 1024 ** 3,
    sizeLeft: 1024 ** 3,
    progress: 50,
    timeLeft: '00:12:30',
    estimatedCompletionTime: null,
    added: null,
    downloadClient: 'qBittorrent',
    protocol: 'torrent',
    indexer: 'Indexer',
    quality: 'WEBDL-1080p',
    whisparrViewUrl: 'http://whisparr/movie/44',
    ...overrides,
  };
}

describe('DownloadQueueComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  function render(items: AcquisitionQueueItem[], available = true) {
    TestBed.configureTestingModule({
      imports: [DownloadQueueComponent],
      providers: [
        provideRouter([]),
        { provide: AcquisitionService, useValue: { getQueue: () => of({ available, items }) } },
      ],
    });
    const fixture = TestBed.createComponent(DownloadQueueComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('lists every download with its progress and time left', () => {
    const host = render([
      item(),
      item({ queueId: 2, title: 'Second', status: 'queued', progress: 0 }),
    ]);

    const rows = host.querySelectorAll('[data-testid="download-queue-item"]');
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('50%');
    expect(rows[0].textContent).toContain('1.0 GB of 2.0 GB');
    expect(rows[0].textContent).toContain('12 min left');
    expect(rows[0].textContent).toContain('Downloading');
    expect(rows[1].textContent).toContain('Queued');
  });

  it('shows nothing when Whisparr is not set up', () => {
    const host = render([], false);
    expect(host.querySelector('[data-testid="download-queue"]')).toBeNull();
  });

  it('reads Whisparr times and sizes', () => {
    expect(parseTimeSpan('1.02:03:04')).toBe(86400 + 7200 + 184);
    expect(parseTimeSpan(null)).toBeNull();
    expect(formatDuration(3700)).toBe('1 h 1 min');
    expect(formatDuration(30)).toBe('under a minute');
    expect(formatBytes(1536)).toBe('1.5 KB');
  });
});
