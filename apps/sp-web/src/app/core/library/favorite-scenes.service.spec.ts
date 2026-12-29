import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FavoriteScenesService } from './favorite-scenes.service';

describe('FavoriteScenesService', () => {
  let service: FavoriteScenesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FavoriteScenesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('knows a favourite by its Stash id or its catalog id, loading once', () => {
    expect(service.isFavorite('7')).toBe(false);
    http
      .expectOne('/api/library/favorites')
      .flush({ items: [{ id: '7', activeCatalogSceneId: 'cat-7' }] });

    expect(service.isFavorite('7')).toBe(true);
    expect(service.isFavorite('cat-7')).toBe(true);
    expect(service.isFavorite('8')).toBe(false);
    http.expectNone('/api/library/favorites');
  });

  it('shows a new favourite at once, and takes it back if the server refuses', () => {
    service.isFavorite('1');
    http.expectOne('/api/library/favorites').flush({ items: [] });

    service.toggle('1');
    expect(service.isFavorite('1')).toBe(true);
    http
      .expectOne({ method: 'PUT', url: '/api/library/favorites/1' })
      .flush('nope', { status: 404, statusText: 'Not Found' });
    expect(service.isFavorite('1')).toBe(false);
  });

  it('unfavourites by the catalog id too, telling lists to refresh', () => {
    service.isFavorite('7');
    http
      .expectOne('/api/library/favorites')
      .flush({ items: [{ id: '7', activeCatalogSceneId: 'cat-7' }] });
    const changed = vi.fn();
    service.changed.subscribe(changed);

    service.toggle('cat-7');

    expect(service.isFavorite('7')).toBe(false);
    http.expectOne({ method: 'DELETE', url: '/api/library/favorites/7' }).flush(null);
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('keeps a second heart tapped before the first is saved', () => {
    service.isFavorite('1');
    http.expectOne('/api/library/favorites').flush({ items: [] });

    service.toggle('1');
    service.toggle('2');
    const first = http.expectOne({ method: 'PUT', url: '/api/library/favorites/1' });
    http
      .expectOne({ method: 'PUT', url: '/api/library/favorites/2' })
      .flush({ id: '2', activeCatalogSceneId: null });
    first.flush({ id: '1', activeCatalogSceneId: null });

    expect(service.isFavorite('1')).toBe(true);
    expect(service.isFavorite('2')).toBe(true);
  });
});
