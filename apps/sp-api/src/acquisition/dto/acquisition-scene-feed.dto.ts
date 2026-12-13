import { SceneStatusDto } from '../../scene-status/dto/scene-status.dto';
import { type CatalogProviderKey } from '../../providers/catalog/catalog-provider.util';

export class AcquisitionCountsByLifecycleDto {
  REQUESTED!: number;
  DOWNLOADING!: number;
  IMPORT_PENDING!: number;
  FAILED!: number;
}

export class AcquisitionSceneItemDto {
  id!: string;
  title!: string;
  description!: string | null;
  imageUrl!: string | null;
  cardImageUrl!: string | null;
  studioId!: string | null;
  studio!: string | null;
  studioImageUrl!: string | null;
  releaseDate!: string | null;
  duration!: number | null;
  type!: 'SCENE';
  source!: CatalogProviderKey;
  status!: SceneStatusDto;
  queueStatus!: string | null;
  queueState!: string | null;
  errorMessage!: string | null;
  whisparrViewUrl!: string | null;
}

export class AcquisitionScenesFeedDto {
  total!: number;
  page!: number;
  perPage!: number;
  hasMore!: boolean;
  countsByLifecycle!: AcquisitionCountsByLifecycleDto;
  items!: AcquisitionSceneItemDto[];
}

/** A download in Whisparr's queue, and the scene it's for (when Peeparr knows it). */
export class AcquisitionQueueItemDto {
  queueId!: number | null;
  movieId!: number | null;
  /** The scene's stash id, when it's one Peeparr tracks. */
  sceneId!: string | null;
  title!: string;
  releaseTitle!: string | null;
  imageUrl!: string | null;
  studio!: string | null;
  status!: string | null;
  trackedDownloadState!: string | null;
  trackedDownloadStatus!: string | null;
  errorMessage!: string | null;
  messages!: string[];
  size!: number | null;
  sizeLeft!: number | null;
  /** 0-100, when Whisparr knows the size. */
  progress!: number | null;
  timeLeft!: string | null;
  estimatedCompletionTime!: string | null;
  added!: string | null;
  downloadClient!: string | null;
  protocol!: string | null;
  indexer!: string | null;
  quality!: string | null;
  whisparrViewUrl!: string | null;
}

export class AcquisitionQueueDto {
  /** False when Whisparr isn't set up (or couldn't be reached). */
  available!: boolean;
  items!: AcquisitionQueueItemDto[];
}
