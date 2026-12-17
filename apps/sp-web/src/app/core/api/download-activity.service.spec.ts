import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AcquisitionQueueItem } from './acquisition.types';
import { DownloadActivityService } from './download-activity.service';

function item(
  status: string,
  size: number | null,
  sizeLeft: number | null,
  progress: number | null,
) {
  return { status, size, sizeLeft, progress } as AcquisitionQueueItem;
}

describe('DownloadActivityService', () => {
  let service: DownloadActivityService;
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DownloadActivityService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  it('is idle with nothing downloading (queued and finished ones do not count)', () => {
    service.update({
      available: true,
      items: [item('queued', 100, 100, 0), item('completed', 100, 0, 100)],
    });

    expect(service.active()).toBe(false);
    expect(service.progress()).toBeNull();
  });

  it('shows how far along everything downloading is, by size', () => {
    service.update({
      available: true,
      items: [
        item('downloading', 300, 150, 50),
        item('downloading', 100, 0, 100),
        item('queued', 900, 900, 0),
      ],
    });

    expect(service.active()).toBe(true);
    expect(service.progress()).toBeCloseTo(250 / 400);
  });

  it('reads the queue on start and again later, but not straight after the page read it', () => {
    service.start();
    http.expectOne('/api/acquisition/queue').flush({
      available: true,
      items: [item('downloading', null, null, 40)],
    });
    expect(service.progress()).toBeCloseTo(0.4);

    vi.advanceTimersByTime(20_000);
    http.expectOne('/api/acquisition/queue').flush({ available: false, items: [] });
    expect(service.active()).toBe(false);

    service.update({ available: true, items: [] });
    vi.advanceTimersByTime(1_000);
    http.expectNone('/api/acquisition/queue');
  });
});
