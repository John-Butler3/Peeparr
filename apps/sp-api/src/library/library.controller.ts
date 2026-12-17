import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  FavoriteSceneRef,
  FavoriteScenesService,
  SuggestedScenesDto,
} from './favorite-scenes.service';
import { LibrarySimilarByTagsDto } from './dto/library-similar.dto';
import { LibrarySearchService } from './library-search.service';
import { LibraryService } from './library.service';
import { LibraryOptionsQueryDto } from './dto/library-options-query.dto';
import {
  LibrarySceneDetailDto,
  LibrarySceneFeedItemDto,
  LibraryScenesFeedDto,
} from './dto/library-scenes-feed.dto';
import { LibraryScenesQueryDto } from './dto/library-scenes-query.dto';
import { LibraryShuffleQueryDto } from './dto/library-shuffle-query.dto';
import {
  LibrarySearchDto,
  LibrarySearchQueryDto,
  LibrarySearchScenesDto,
} from './dto/library-search.dto';
import { LibraryStudioOptionDto } from './dto/library-studio-option.dto';
import { LibraryTagOptionDto } from './dto/library-tag-option.dto';

class FavoritesLimitQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(48)
  limit?: number;
}

@Controller('api/library')
export class LibraryController {
  constructor(
    private readonly libraryService: LibraryService,
    private readonly librarySearchService: LibrarySearchService,
    private readonly favoriteScenesService: FavoriteScenesService,
  ) {}

  /** Favourite scenes' ids (Stash, and catalog where linked), newest first. */
  @Get('favorites')
  getFavorites(): Promise<{ items: FavoriteSceneRef[] }> {
    return this.favoriteScenesService.list();
  }

  /** Favourite scenes as cards, newest favourite first. */
  @Get('favorites/scenes')
  getFavoriteScenes(
    @Query() query: FavoritesLimitQueryDto,
  ): Promise<{ items: LibrarySceneFeedItemDto[] }> {
    return this.favoriteScenesService.getScenes(query.limit);
  }

  /** A Stash scene id, or a catalog scene id with a copy in the library. */
  @Put('favorites/:sceneId')
  addFavorite(@Param('sceneId') sceneId: string): Promise<FavoriteSceneRef> {
    return this.favoriteScenesService.add(sceneId);
  }

  @Delete('favorites/:sceneId')
  @HttpCode(204)
  removeFavorite(@Param('sceneId') sceneId: string): Promise<void> {
    return this.favoriteScenesService.remove(sceneId);
  }

  /** Library scenes like the favourites: sharing their performers and tags. */
  @Get('suggested')
  getSuggested(
    @Query() query: FavoritesLimitQueryDto,
  ): Promise<SuggestedScenesDto> {
    return this.favoriteScenesService.getSuggested(query.limit);
  }

  @Get('scenes')
  getLibraryScenes(
    @Query() query: LibraryScenesQueryDto,
  ): Promise<LibraryScenesFeedDto> {
    return this.libraryService.getScenesFeed(
      query.page,
      query.perPage,
      query.sort,
      query.direction,
      query.query,
      query.tagIds,
      query.tagMode,
      query.studioIds,
      query.favoritePerformersOnly,
      query.favoriteStudiosOnly,
      query.favoriteTagsOnly,
      query.performerIds,
    );
  }

  /** The library shuffled, a page at a time, in the order the seed fixes (Purge). */
  @Get('shuffle')
  getShuffledScenes(
    @Query() query: LibraryShuffleQueryDto,
  ): Promise<LibraryScenesFeedDto> {
    return this.libraryService.getShuffledPage(
      query.seed,
      query.page,
      query.perPage,
    );
  }

  // Similar scenes: library scenes sharing a scene's tags, rarest first.
  @Post('similar')
  @HttpCode(200)
  async getSimilarByTags(
    @Body() body: LibrarySimilarByTagsDto,
  ): Promise<{ items: LibrarySceneFeedItemDto[] }> {
    return {
      items: await this.libraryService.getSimilarByTags(
        body.tagNames,
        body.excludeIds,
        body.limit,
      ),
    };
  }

  @Get('scenes/:sceneId')
  getLibraryScene(
    @Param('sceneId') sceneId: string,
  ): Promise<LibrarySceneDetailDto> {
    return this.libraryService.getSceneDetail(sceneId);
  }

  @Get('tags')
  getLibraryTags(
    @Query() query: LibraryOptionsQueryDto,
  ): Promise<LibraryTagOptionDto[]> {
    return this.libraryService.searchTags(query.query);
  }

  @Get('studios')
  getLibraryStudios(
    @Query() query: LibraryOptionsQueryDto,
  ): Promise<LibraryStudioOptionDto[]> {
    return this.libraryService.searchStudios(query.query);
  }

  @Get('search')
  searchLibrary(
    @Query() query: LibrarySearchQueryDto,
  ): Promise<LibrarySearchDto> {
    return this.librarySearchService.search(query.query, query.perPage);
  }

  @Get('search/scenes')
  searchLibraryScenes(
    @Query() query: LibrarySearchQueryDto,
  ): Promise<LibrarySearchScenesDto> {
    return this.librarySearchService.searchScenes(
      query.query,
      query.page,
      query.perPage,
    );
  }
}
