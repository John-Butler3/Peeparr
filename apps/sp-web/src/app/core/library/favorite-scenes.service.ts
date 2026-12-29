import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, Subject, map } from 'rxjs';
import { LibrarySceneItem } from '../api/library.types';

interface FavoriteRef {
  /** Stash scene id. */
  id: string;
  activeCatalogSceneId: string | null;
}

export interface SuggestedSceneItem extends LibrarySceneItem {
  /** The performer (or tag) it shares with the favourites that counted most. */
  reason: string | null;
}

export interface SuggestedScenesResponse {
  items: SuggestedSceneItem[];
}

/**
 * Favourite scenes: library scenes, by Stash id, also found by the catalog id
 * of the scene they're a copy of. Loaded once, on the first lookup; a heart
 * changes at once and changes back if the server refuses.
 */
@Injectable({ providedIn: 'root' })
export class FavoriteScenesService {
  private readonly http = inject(HttpClient, { optional: true });
  private readonly favorites = signal<readonly FavoriteRef[]>([]);
  private requested = false;

  /** A favourite was added or taken away (for lists of favourites to refresh). */
  readonly changed = new Subject<void>();

  /** Whether a Stash or catalog scene id is a favourite. */
  isFavorite(sceneId: string | null | undefined): boolean {
    this.load();
    if (!sceneId) {
      return false;
    }
    return this.favorites().some(
      (favorite) => favorite.id === sceneId || favorite.activeCatalogSceneId === sceneId,
    );
  }

  count(): number {
    this.load();
    return this.favorites().length;
  }

  toggle(sceneId: string, catalogSceneId: string | null = null): void {
    if (this.isFavorite(sceneId) || (catalogSceneId && this.isFavorite(catalogSceneId))) {
      this.remove(sceneId, catalogSceneId);
    } else {
      this.add(sceneId, catalogSceneId);
    }
  }

  add(sceneId: string, catalogSceneId: string | null = null): void {
    const http = this.http;
    if (!http) {
      return;
    }
    // Shown at once; the server says which library scene it is. Each answer
    // changes the list as it is then (other hearts may have changed since).
    this.favorites.update((list) => [
      { id: sceneId, activeCatalogSceneId: catalogSceneId },
      ...list,
    ]);
    http.put<FavoriteRef>(`/api/library/favorites/${encodeURIComponent(sceneId)}`, {}).subscribe({
      next: (saved) => {
        this.favorites.update((list) => [
          saved,
          ...list.filter((favorite) => favorite.id !== saved.id && favorite.id !== sceneId),
        ]);
        this.changed.next();
      },
      error: () =>
        this.favorites.update((list) => list.filter((favorite) => favorite.id !== sceneId)),
    });
  }

  remove(sceneId: string, catalogSceneId: string | null = null): void {
    const http = this.http;
    if (!http) {
      return;
    }
    const before = this.favorites();
    const ids = new Set([sceneId, ...(catalogSceneId ? [catalogSceneId] : [])]);
    const matches = (favorite: FavoriteRef) =>
      ids.has(favorite.id) ||
      (favorite.activeCatalogSceneId !== null && ids.has(favorite.activeCatalogSceneId));
    const removed = before.filter(matches);
    this.favorites.set(before.filter((favorite) => !matches(favorite)));
    const target = removed[0]?.id ?? sceneId;
    http.delete<void>(`/api/library/favorites/${encodeURIComponent(target)}`).subscribe({
      next: () => this.changed.next(),
      error: () => this.favorites.update((list) => [...removed, ...list]),
    });
  }

  /**
   * "More like your favourites": library scenes sharing performers and tags
   * with the favourite scenes and performers (watched scenes count for less).
   */
  getSuggested(): Observable<SuggestedScenesResponse> {
    return this.http!.get<SuggestedScenesResponse>('/api/home/suggested');
  }

  private load(): void {
    if (this.requested || !this.http) {
      return;
    }
    this.requested = true;
    this.http.get<{ items: FavoriteRef[] }>('/api/library/favorites').subscribe({
      next: (response) => this.favorites.set(response.items),
      // Not retried on every lookup: hearts just show as empty meanwhile.
      error: () => undefined,
    });
  }
}
