export interface StudioFeedChildDto {
  id: string;
  name: string;
}

export interface StudioFeedItemDto {
  id: string;
  name: string;
  isFavorite: boolean;
  imageUrl: string | null;
  /** Popular sites only: the site's newest scene picture, for its card. */
  latestSceneImageUrl?: string | null;
  parentStudio: StudioFeedChildDto | null;
  childStudios: StudioFeedChildDto[];
}
