import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LibrarySceneFeedItemDto } from './dto/library-scenes-feed.dto';
import { LibrarySceneQueryService } from './library-scene-query.service';

export interface FavoriteSceneRef {
  /** Stash scene id. */
  id: string;
  /** The catalog scene it's a copy of, if any, so catalog cards can show it too. */
  activeCatalogSceneId: string | null;
}

export interface SuggestedSceneDto extends LibrarySceneFeedItemDto {
  /** What it shares with the favourites that counted most: a performer, else a #tag. */
  reason: string | null;
}

export interface SuggestedScenesDto {
  items: SuggestedSceneDto[];
  /** What the suggestions are based on, for the heading. */
  basis: { favorites: number; performers: string[]; tags: string[] };
}

interface Trait {
  name: string;
  /** How many favourites have it. */
  count: number;
  weight: number;
}

/**
 * Favourite scenes (library scenes, kept by Stash scene id), and suggestions
 * from them: other library scenes ranked by the performers and tags they
 * share with the favourites. A performer counts for more than a tag; each
 * counts for more the more favourites have it, and for less the more common
 * it is in the library (a tag on half the library says little).
 */
@Injectable()
export class FavoriteScenesService {
  static readonly SUGGESTED_LIMIT = 24;
  /** The favourites suggestions are worked out from (the latest). */
  private static readonly BASIS_LIMIT = 200;
  private static readonly CANDIDATE_LIMIT = 5000;
  private static readonly PERFORMER_WEIGHT = 3;
  /** Tags on more than this share of the library are left out. */
  private static readonly COMMON_TAG_SHARE = 0.4;

  constructor(
    private readonly prisma: PrismaService,
    private readonly librarySceneQueryService: LibrarySceneQueryService,
  ) {}

  /** Every favourite, newest first. */
  async list(): Promise<{ items: FavoriteSceneRef[] }> {
    const favorites = await this.prisma.favoriteScene.findMany({
      orderBy: { createdAt: 'desc' },
      select: { sceneId: true },
    });
    const ids = favorites.map((favorite) => favorite.sceneId);
    const rows = await this.prisma.librarySceneIndex.findMany({
      where: { stashSceneId: { in: ids } },
      select: { stashSceneId: true, linkedStashId: true },
    });
    const linked = new Map(
      rows.map((row) => [row.stashSceneId, row.linkedStashId]),
    );
    return {
      items: ids.map((id) => ({
        id,
        activeCatalogSceneId: linked.get(id) ?? null,
      })),
    };
  }

  /** The favourites in the library, newest first, as scene cards. */
  async getScenes(limit = 24): Promise<{ items: LibrarySceneFeedItemDto[] }> {
    const ids = await this.favoriteIds();
    const items = await this.librarySceneQueryService.getScenesByIds(ids);
    return { items: items.slice(0, limit) };
  }

  /** `sceneId`: a Stash scene id, or a catalog scene id with a copy in the library. */
  async add(sceneId: string): Promise<FavoriteSceneRef> {
    const scene = await this.resolve(sceneId);
    await this.prisma.favoriteScene.upsert({
      where: { sceneId: scene.id },
      create: { sceneId: scene.id },
      update: {},
    });
    return scene;
  }

  async remove(sceneId: string): Promise<void> {
    const id = sceneId.trim();
    const scene = await this.resolve(id).catch(() => null);
    await this.prisma.favoriteScene.deleteMany({
      where: {
        sceneId: { in: [...new Set([id, ...(scene ? [scene.id] : [])])] },
      },
    });
  }

  async getSuggested(
    limit = FavoriteScenesService.SUGGESTED_LIMIT,
  ): Promise<SuggestedScenesDto> {
    const favoriteIds = (await this.favoriteIds()).slice(
      0,
      FavoriteScenesService.BASIS_LIMIT,
    );
    const favorites = await this.prisma.librarySceneIndex.findMany({
      where: { stashSceneId: { in: favoriteIds } },
      select: {
        stashSceneId: true,
        linkedStashId: true,
        performerIds: true,
        performerNames: true,
        tagIds: true,
        tagNames: true,
      },
    });
    const empty: SuggestedScenesDto = {
      items: [],
      basis: { favorites: favorites.length, performers: [], tags: [] },
    };
    if (favorites.length === 0) {
      return empty;
    }

    // performerIds/performerNames (and tagIds/tagNames) are parallel arrays.
    const performers = this.countTraits(
      favorites.map((f) => [f.performerIds, f.performerNames]),
    );
    const tags = this.countTraits(favorites.map((f) => [f.tagIds, f.tagNames]));
    const performerIds = [...performers.keys()];
    const tagIds = [...tags.keys()];

    const [total, performerFrequency, tagFrequency] = await Promise.all([
      this.prisma.librarySceneIndex.count(),
      this.frequency('performerIds', performerIds),
      this.frequency('tagIds', tagIds),
    ]);
    for (const [id, trait] of performers) {
      trait.weight =
        (FavoriteScenesService.PERFORMER_WEIGHT * trait.count) /
        Math.log(2 + (performerFrequency.get(id) ?? 0));
    }
    for (const [id, trait] of tags) {
      const n = tagFrequency.get(id) ?? 0;
      const common =
        total >= 20 && n > total * FavoriteScenesService.COMMON_TAG_SHARE;
      trait.weight = common ? 0 : trait.count / Math.log(2 + n);
    }

    // Other copies of a favourite aren't suggestions either.
    const linked = favorites.flatMap((f) =>
      f.linkedStashId ? [f.linkedStashId] : [],
    );
    const candidates = await this.prisma.$queryRaw<
      Array<{ stashSceneId: string; performerIds: string[]; tagIds: string[] }>
    >`
      SELECT "stashSceneId", "performerIds", "tagIds"
      FROM "LibrarySceneIndex"
      WHERE ("performerIds" && ${performerIds}::text[] OR "tagIds" && ${tagIds}::text[])
        AND NOT ("stashSceneId" = ANY(${favoriteIds}::text[]))
        AND ("linkedStashId" IS NULL OR NOT ("linkedStashId" = ANY(${linked}::text[])))
      LIMIT ${FavoriteScenesService.CANDIDATE_LIMIT}`;

    const ranked = candidates
      .map((row) => {
        let score = 0;
        let best: Trait | null = null;
        let bestPerformer: Trait | null = null;
        for (const id of new Set(row.performerIds)) {
          const trait = performers.get(id);
          if (trait) {
            score += trait.weight;
            if (!bestPerformer || trait.weight > bestPerformer.weight)
              bestPerformer = trait;
          }
        }
        for (const id of new Set(row.tagIds)) {
          const trait = tags.get(id);
          if (trait && trait.weight > 0) {
            score += trait.weight;
            if (!best || trait.weight > best.weight) best = trait;
          }
        }
        const reason = bestPerformer?.name ?? (best ? `#${best.name}` : null);
        return { id: row.stashSceneId, score, reason };
      })
      .filter((row) => row.score > 0)
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
      .slice(0, limit);

    const reasons = new Map(ranked.map((row) => [row.id, row.reason]));
    const items = await this.librarySceneQueryService.getScenesByIds(
      ranked.map((row) => row.id),
    );
    const top = (traits: Map<string, Trait>) =>
      [...traits.values()]
        .filter((trait) => trait.weight > 0)
        .sort((a, b) => b.count - a.count || b.weight - a.weight)
        .slice(0, 3)
        .map((trait) => trait.name);

    return {
      items: items.map((item) => ({
        ...item,
        reason: reasons.get(item.id) ?? null,
      })),
      basis: {
        favorites: favorites.length,
        performers: top(performers),
        tags: top(tags),
      },
    };
  }

  /** Favourite ids, newest first. */
  async favoriteIds(): Promise<string[]> {
    const favorites = await this.prisma.favoriteScene.findMany({
      orderBy: { createdAt: 'desc' },
      select: { sceneId: true },
    });
    return favorites.map((favorite) => favorite.sceneId);
  }

  private async resolve(sceneId: string): Promise<FavoriteSceneRef> {
    const id = sceneId.trim();
    const row =
      (await this.prisma.librarySceneIndex.findUnique({
        where: { stashSceneId: id },
        select: { stashSceneId: true, linkedStashId: true },
      })) ??
      (await this.prisma.librarySceneIndex.findFirst({
        where: { linkedStashId: id },
        orderBy: { stashSceneId: 'asc' },
        select: { stashSceneId: true, linkedStashId: true },
      }));
    if (!row) {
      throw new NotFoundException(`Scene ${sceneId} is not in the library.`);
    }
    return { id: row.stashSceneId, activeCatalogSceneId: row.linkedStashId };
  }

  private countTraits(lists: Array<[string[], string[]]>): Map<string, Trait> {
    const traits = new Map<string, Trait>();
    for (const [ids, names] of lists) {
      new Set(ids).forEach((id) => {
        const trait = traits.get(id);
        if (trait) {
          trait.count += 1;
        } else {
          traits.set(id, {
            name: names[ids.indexOf(id)] ?? id,
            count: 1,
            weight: 0,
          });
        }
      });
    }
    return traits;
  }

  /** How many library scenes have each of these performers (or tags). */
  private async frequency(
    column: 'performerIds' | 'tagIds',
    ids: string[],
  ): Promise<Map<string, number>> {
    if (ids.length === 0) {
      return new Map();
    }
    const rows =
      column === 'performerIds'
        ? await this.prisma.$queryRaw<Array<{ id: string; n: bigint }>>`
            SELECT p AS id, count(*) AS n
            FROM "LibrarySceneIndex", unnest("performerIds") AS p
            WHERE p = ANY(${ids}::text[])
            GROUP BY p`
        : await this.prisma.$queryRaw<Array<{ id: string; n: bigint }>>`
            SELECT t AS id, count(*) AS n
            FROM "LibrarySceneIndex", unnest("tagIds") AS t
            WHERE t = ANY(${ids}::text[])
            GROUP BY t`;
    return new Map(rows.map((row) => [row.id, Number(row.n)]));
  }
}
