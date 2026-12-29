import { NotFoundException } from '@nestjs/common';
import { CatalogProviderService } from '../providers/catalog/catalog-provider.service';
import { CatalogAdapter } from '../providers/catalog/catalog-adapter.interface';
import { StudioFavoritesService } from './studio-favorites.service';
import { StudiosService } from './studios.service';

import { TpdbWebService } from '../tpdb-web/tpdb-web.service';

describe('StudiosService', () => {
  const catalogProviderService = {
    getConfiguredCatalogProvider: jest.fn(),
    getConfiguredCatalogAdapter: jest.fn(),
  } as unknown as CatalogProviderService;

  const catalogAdapter = {
    getStudiosFeed: jest.fn(),
    getStudioById: jest.fn(),
  } as unknown as CatalogAdapter;

  const stashdbIntegration = {
    integrationType: 'STASHDB',
    providerKey: 'STASHDB',
    label: 'StashDB',
    baseUrl: 'http://stashdb.local/graphql',
    apiKey: 'stashdb-key',
  };

  const studioFavoritesService = {
    getFavoriteIds: jest.fn(),
    listAllFavoriteIds: jest.fn(),
  } as unknown as StudioFavoritesService;

  let service: StudiosService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new StudiosService(
      catalogProviderService,
      studioFavoritesService,
      { getPopularSites: jest.fn() } as unknown as TpdbWebService,
    );
    studioFavoritesService.getFavoriteIds = jest
      .fn()
      .mockResolvedValue(new Set());
    studioFavoritesService.listAllFavoriteIds = jest.fn().mockResolvedValue([]);

    catalogProviderService.getConfiguredCatalogProvider = jest
      .fn()
      .mockResolvedValue(stashdbIntegration);
    catalogProviderService.getConfiguredCatalogAdapter = jest
      .fn()
      .mockResolvedValue(catalogAdapter);

    catalogAdapter.getStudiosFeed = jest.fn().mockResolvedValue({
      total: 1,
      studios: [
        {
          id: 'studio-1',
          name: 'Studio One',
          isFavorite: true,
          imageUrl: 'http://studio-image',
          parentStudio: null,
          childStudios: [{ id: 'child-1', name: 'Studio Child' }],
        },
      ],
    });
    catalogAdapter.getStudioById = jest.fn().mockResolvedValue({
      id: 'studio-1',
      name: 'Studio One',
      aliases: ['Alias One'],
      deleted: false,
      isFavorite: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-02-01',
      imageUrl: 'http://studio-image',
      images: [
        {
          id: 'img-1',
          url: 'http://studio-image',
          width: 400,
          height: 220,
        },
      ],
      urls: [
        {
          url: 'https://stashdb.org/studios/studio-1',
          type: 'DETAILS',
          siteName: 'StashDB',
          siteUrl: 'https://stashdb.org',
          siteIcon: null,
        },
      ],
      parentStudio: {
        id: 'parent-1',
        name: 'Parent Studio',
        aliases: ['Parent Alias'],
        isFavorite: false,
        urls: [],
      },
      childStudios: [
        {
          id: 'child-1',
          name: 'Child Studio',
          aliases: [],
          deleted: false,
          isFavorite: false,
          createdAt: null,
          updatedAt: null,
          imageUrl: null,
        },
      ],
    });
  });

  it('uses default query behavior for studios feed', async () => {
    await expect(service.getStudiosFeed()).resolves.toEqual({
      total: 1,
      page: 1,
      perPage: 24,
      hasMore: false,
      items: [
        {
          id: 'studio-1',
          name: 'Studio One',
          isFavorite: true,
          imageUrl: 'http://studio-image',
          parentStudio: null,
          childStudios: [{ id: 'child-1', name: 'Studio Child' }],
        },
      ],
    });

    expect(catalogAdapter.getStudiosFeed).toHaveBeenCalledWith({
      baseUrl: stashdbIntegration.baseUrl,
      apiKey: stashdbIntegration.apiKey,
      page: 1,
      perPage: 24,
      name: undefined,
      sort: 'NAME',
      direction: 'ASC',
      favoritesOnly: false,
    });
  });

  it('forwards selected studios filters to the catalog adapter', async () => {
    await service.getStudiosFeed(2, 25, {
      name: 'brazz',
      sort: 'UPDATED_AT',
      favoritesOnly: true,
    });

    expect(catalogAdapter.getStudiosFeed).toHaveBeenCalledWith({
      baseUrl: stashdbIntegration.baseUrl,
      apiKey: stashdbIntegration.apiKey,
      page: 2,
      perPage: 25,
      name: 'brazz',
      sort: 'UPDATED_AT',
      direction: 'ASC',
      favoritesOnly: true,
    });
  });

  it('forwards explicit studios feed direction', async () => {
    await service.getStudiosFeed(1, 50, {
      sort: 'NAME',
      direction: 'DESC',
    });

    expect(catalogAdapter.getStudiosFeed).toHaveBeenCalledWith({
      baseUrl: stashdbIntegration.baseUrl,
      apiKey: stashdbIntegration.apiKey,
      page: 1,
      perPage: 50,
      name: undefined,
      sort: 'NAME',
      direction: 'DESC',
      favoritesOnly: false,
    });
  });

  it('uses the active FANSDB provider for studio discovery', async () => {
    catalogProviderService.getConfiguredCatalogProvider = jest
      .fn()
      .mockResolvedValue({
        integrationType: 'FANSDB',
        providerKey: 'FANSDB',
        label: 'FansDB',
        baseUrl: 'http://fansdb.local/graphql',
        apiKey: 'fansdb-key',
      });

    await service.getStudiosFeed();

    expect(catalogAdapter.getStudiosFeed).toHaveBeenCalledWith(
      expect.objectContaining({
        baseUrl: 'http://fansdb.local/graphql',
        apiKey: 'fansdb-key',
      }),
    );
  });

  it('uses the TPDB catalog adapter when TPDB is the active provider', async () => {
    catalogProviderService.getConfiguredCatalogProvider = jest
      .fn()
      .mockResolvedValue({
        integrationType: 'TPDB',
        providerKey: 'TPDB',
        label: 'ThePornDB',
        baseUrl: 'https://api.theporndb.net',
        apiKey: 'tpdb-token',
      });

    await service.getStudiosFeed();

    expect(
      catalogProviderService.getConfiguredCatalogAdapter,
    ).toHaveBeenCalled();
    expect(catalogAdapter.getStudiosFeed).toHaveBeenCalledWith(
      expect.objectContaining({
        baseUrl: 'https://api.theporndb.net',
        apiKey: 'tpdb-token',
      }),
    );
  });

  it('returns normalized studio details by id', async () => {
    await expect(service.getStudioById('studio-1')).resolves.toEqual({
      id: 'studio-1',
      name: 'Studio One',
      aliases: ['Alias One'],
      deleted: false,
      isFavorite: true,
      createdAt: '2024-01-01',
      updatedAt: '2024-02-01',
      imageUrl: 'http://studio-image',
      images: [
        {
          id: 'img-1',
          url: 'http://studio-image',
          width: 400,
          height: 220,
        },
      ],
      urls: [
        {
          url: 'https://stashdb.org/studios/studio-1',
          type: 'DETAILS',
          siteName: 'StashDB',
          siteUrl: 'https://stashdb.org',
          siteIcon: null,
        },
      ],
      parentStudio: {
        id: 'parent-1',
        name: 'Parent Studio',
        aliases: ['Parent Alias'],
        isFavorite: false,
        urls: [],
      },
      childStudios: [
        {
          id: 'child-1',
          name: 'Child Studio',
          aliases: [],
          deleted: false,
          isFavorite: false,
          createdAt: null,
          updatedAt: null,
          imageUrl: null,
        },
      ],
    });

    expect(catalogAdapter.getStudioById).toHaveBeenCalledWith('studio-1', {
      baseUrl: stashdbIntegration.baseUrl,
      apiKey: stashdbIntegration.apiKey,
    });
  });

  it('rejects studio details fetch when id is empty', async () => {
    await expect(service.getStudioById('   ')).rejects.toThrow(
      'Studio id is required.',
    );
  });

  it('propagates not-found when studio details are missing', async () => {
    catalogAdapter.getStudioById = jest
      .fn()
      .mockRejectedValue(new NotFoundException('missing'));

    await expect(service.getStudioById('studio-404')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('marks studios favorited in Peeparr as favorites (TPDB never reports it)', async () => {
    catalogAdapter.getStudiosFeed = jest.fn().mockResolvedValue({
      total: 2,
      studios: [
        {
          id: 'st-1',
          name: 'One',
          isFavorite: false,
          imageUrl: null,
          parentStudio: null,
          childStudios: [],
        },
        {
          id: 'st-2',
          name: 'Two',
          isFavorite: false,
          imageUrl: null,
          parentStudio: null,
          childStudios: [],
        },
      ],
    });
    studioFavoritesService.getFavoriteIds = jest
      .fn()
      .mockResolvedValue(new Set(['st-2']));

    const result = await service.getStudiosFeed(1, 24);

    expect(result.items.map((item) => [item.id, item.isFavorite])).toEqual([
      ['st-1', false],
      ['st-2', true],
    ]);
  });

  it("lists favorites-only from Peeparr's own list, looked up by id, A-Z", async () => {
    studioFavoritesService.listAllFavoriteIds = jest
      .fn()
      .mockResolvedValue(['st-z', 'st-a', 'gone']);
    catalogAdapter.getStudioById = jest
      .fn()
      .mockImplementation(async (id: string) => {
        if (id === 'gone') {
          throw new NotFoundException();
        }
        return {
          id,
          name: id === 'st-z' ? 'Zeta' : 'Alpha',
          imageUrl: null,
          parentStudio: null,
          childStudios: [],
        };
      });

    const result = await service.getStudiosFeed(1, 24, { favoritesOnly: true });

    expect(catalogAdapter.getStudiosFeed).not.toHaveBeenCalled();
    expect(result.total).toBe(2);
    expect(result.items.map((item) => item.name)).toEqual(['Alpha', 'Zeta']);
    expect(result.items.every((item) => item.isFavorite)).toBe(true);
  });

  it('gives each popular site its newest scene picture, fetched once', async () => {
    const tpdbWeb = {
      getPopularSites: jest.fn().mockResolvedValue([
        {
          id: 's1',
          name: 'One',
          isFavorite: false,
          imageUrl: null,
          parentStudio: null,
          childStudios: [],
        },
        {
          id: 's2',
          name: 'Two',
          isFavorite: false,
          imageUrl: null,
          parentStudio: null,
          childStudios: [],
        },
      ]),
    } as unknown as TpdbWebService;
    catalogProviderService.getConfiguredCatalogProvider = jest
      .fn()
      .mockResolvedValue({ ...stashdbIntegration, integrationType: 'TPDB' });
    const getScenesBySort = jest.fn((config: { studioIds: string[] }) =>
      config.studioIds[0] === 's1'
        ? Promise.resolve({ total: 1, scenes: [{ imageUrl: 'http://new-1' }] })
        : Promise.reject(new Error('down')),
    );
    (
      catalogAdapter as unknown as { getScenesBySort: unknown }
    ).getScenesBySort = getScenesBySort;
    const popular = new StudiosService(
      catalogProviderService,
      studioFavoritesService,
      tpdbWeb,
    );

    const first = await popular.getPopularStudios();
    expect(first.items.map((item) => item.latestSceneImageUrl)).toEqual([
      'http://new-1',
      null,
    ]);

    await popular.getPopularStudios();
    // s1 remembered; s2 failed, so it's asked again.
    expect(getScenesBySort).toHaveBeenCalledTimes(3);
  });
});
