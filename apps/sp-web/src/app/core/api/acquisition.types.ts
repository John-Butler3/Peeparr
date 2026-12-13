import { DiscoverItem, SceneStatusState } from './discover.types';

export type AcquisitionLifecycleState = Exclude<SceneStatusState, 'NOT_REQUESTED' | 'AVAILABLE'>;
export type AcquisitionLifecycleFilter = 'ANY' | AcquisitionLifecycleState;

export interface AcquisitionCountsByLifecycle {
  REQUESTED: number;
  DOWNLOADING: number;
  IMPORT_PENDING: number;
  FAILED: number;
}

export interface AcquisitionSceneItem extends DiscoverItem {
  queueStatus: string | null;
  queueState: string | null;
  errorMessage: string | null;
  whisparrViewUrl: string | null;
}

export interface AcquisitionScenesResponse {
  total: number;
  page: number;
  perPage: number;
  hasMore: boolean;
  countsByLifecycle: AcquisitionCountsByLifecycle;
  items: AcquisitionSceneItem[];
}

/** A download in Whisparr's queue (GET /api/acquisition/queue). */
export interface AcquisitionQueueItem {
  queueId: number | null;
  movieId: number | null;
  sceneId: string | null;
  title: string;
  releaseTitle: string | null;
  imageUrl: string | null;
  studio: string | null;
  status: string | null;
  trackedDownloadState: string | null;
  trackedDownloadStatus: string | null;
  errorMessage: string | null;
  messages: string[];
  size: number | null;
  sizeLeft: number | null;
  progress: number | null;
  timeLeft: string | null;
  estimatedCompletionTime: string | null;
  added: string | null;
  downloadClient: string | null;
  protocol: string | null;
  indexer: string | null;
  quality: string | null;
  whisparrViewUrl: string | null;
}

export interface AcquisitionQueueResponse {
  available: boolean;
  items: AcquisitionQueueItem[];
}
