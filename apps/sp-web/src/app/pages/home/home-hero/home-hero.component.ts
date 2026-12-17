import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { HomeRailItem } from '../../../core/api/home.types';
import { PreviewAudioService } from '../../../shared/scene-preview/preview-audio.service';
import {
  PREVIEW_GLYPH_VIEW_BOX,
  PREVIEW_SOUND_OFF_PATH,
  PREVIEW_SOUND_ON_PATH,
} from '../../../shared/scene-preview/preview-mute-glyphs';
import { ScenePreviewAutoplayService } from '../../../shared/scene-preview/scene-preview-autoplay.service';
import {
  ScenePreviewService,
  ScenePreviewSource,
} from '../../../shared/scene-card/scene-preview.service';

/**
 * Home's hero: new scenes in the library mixed with random unwatched ones
 * (labelled which), one at a time, each playing its preview (muted, with a
 * button for sound); once the preview clip has played through (or after
 * PREVIEW_HOLD_MS when previewing the full file) it slides on to the next
 * (looping), or swipe sideways to change scene. Tapping the picture
 * opens the scene; Play plays it. While it's on screen the thumbnails below
 * don't autoplay their previews; scrolled away, it pauses and they do.
 * On wide screens a blurred copy of what's showing glows out from behind it
 * (YouTube's ambient mode): the slide's picture, or a muted duplicate of the
 * playing preview kept in step with it.
 */
import { onShowingPage } from '../../../core/navigation/page-fade.service';
@Component({
  selector: 'app-home-hero',
  imports: [RouterLink],
  templateUrl: './home-hero.component.html',
  styleUrl: './home-hero.component.scss',
})
export class HomeHeroComponent implements OnChanges, OnDestroy {
  static readonly SLIDES = 10;
  /** Preview time per scene before moving on. */
  static readonly PREVIEW_HOLD_MS = 8000;
  /** A preview clip plays through once, within these bounds. */
  static readonly CLIP_HOLD_MIN_MS = 4000;
  static readonly CLIP_HOLD_MAX_MS = 15000;
  /** Move on anyway if a preview never starts. */
  static readonly NO_PREVIEW_ADVANCE_MS = 12000;
  /** How far a sideways swipe must go to change scene. */
  static readonly SWIPE_PX = 40;
  /** Share of the hero on screen for it to count as being looked at. */
  static readonly ON_SCREEN_SHARE = 0.25;
  static readonly PREVIEW_LOOP_SECONDS = 20;
  /**
   * Moving on: the preview fades back to the picture (FADE_OUT_MS, matching
   * the stylesheet), the banner slides to the next scene (SLIDE_MS, ditto),
   * and only then does the next preview load and fade in.
   */
  static readonly FADE_OUT_MS = 300;
  static readonly SLIDE_MS = 700;

  @Input() items: readonly HomeRailItem[] = [];
  @Output() play = new EventEmitter<string>();

  @ViewChild('video') private videoRef?: ElementRef<HTMLVideoElement>;
  @ViewChild('ambientVideo') private ambientVideoRef?: ElementRef<HTMLVideoElement>;

  /** How far the glow's copy may drift from the preview before it's put back in step. */
  static readonly AMBIENT_MAX_DRIFT_S = 0.3;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly previewService = inject(ScenePreviewService);
  private readonly autoplay = inject(ScenePreviewAutoplayService);
  private readonly audio = inject(PreviewAudioService);
  /** The banner's preview has sound. */
  protected readonly soundOn = signal(false);
  protected readonly slides = signal<HomeRailItem[]>([]);
  protected readonly index = signal(0);
  protected readonly current = computed(() => this.slides()[this.index()] ?? null);
  protected readonly videoPlaying = signal(false);
  protected readonly dragX = signal(0);
  protected readonly dragging = signal(false);
  /** The bar along the bottom filling up until the next scene (restarts per run). */
  protected readonly progress = signal<{ run: number; ms: number; elapsed: number } | null>(null);

  private advanceTimer: ReturnType<typeof setTimeout> | null = null;
  /** The fade-out or slide step of moving on. */
  private stepTimer: ReturnType<typeof setTimeout> | null = null;
  private sourceSubscription: Subscription | null = null;
  private source: ScenePreviewSource | null = null;
  private clipMode = false;
  private previewStart = 0;
  private readonly missingClips = new Set<string>();
  private onScreen = true;
  private holdStarted = false;
  private progressRuns = 0;
  /** The current preview's time until moving on, and its whole length. */
  private hold: { dueAt: number; total: number } | null = null;
  /** Paused part way through a preview: picked up from here. */
  private pausedWith: { index: number; remaining: number; total: number } | null = null;
  private touchStart: { x: number; y: number; sideways: boolean | null } | null = null;
  private readonly wideScreen =
    typeof window.matchMedia === 'function' ? window.matchMedia('(min-width: 1000px)') : null;
  private readonly observer =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(
          (entries) => this.setOnScreen(entries[0]?.isIntersecting ?? true),
          {
            threshold: HomeHeroComponent.ON_SCREEN_SHARE,
          },
        )
      : null;
  private readonly onVisibility = () => {
    if (document.hidden) {
      this.pause();
    } else {
      this.resumeOrLoad();
    }
  };

  constructor() {
    document.addEventListener('visibilitychange', this.onVisibility);
    this.observer?.observe(this.host);
    this.autoplay.holdWhileOnScreen(this.host, HomeHeroComponent.ON_SCREEN_SHARE);
  }

  ngOnChanges(): void {
    const next = this.items.slice(0, HomeHeroComponent.SLIDES);
    const sameScenes =
      next.length === this.slides().length &&
      next.every((item, i) => item.id === this.slides()[i]?.id);
    this.slides.set(next);
    if (!sameScenes) {
      this.index.set(0);
      // Let the view render the video element first.
      setTimeout(() => this.loadPreview(), 0);
    }
  }

  ngOnDestroy(): void {
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.observer?.disconnect();
    this.autoplay.releaseHold(this.host);
    this.clearTimer();
    this.clearStep();
    this.sourceSubscription?.unsubscribe();
    this.dropVideo();
  }

  /**
   * Where a slide sits from the current one, going round: -1 the one before,
   * 1 the next. Wide screens show those two either side of the current
   * scene, turned away and blurred (the stylesheet), and turn them in.
   */
  protected offset(i: number): number {
    const count = this.slides().length;
    let d = (((i - this.index()) % count) + count) % count;
    if (d > count / 2) {
      d -= count;
    }
    return d;
  }

  /** A scene beside the current one (wide screens): turned into place, not opened (it has no link). */
  protected onSlideClick(event: MouseEvent, i: number): void {
    if (i !== this.index()) {
      event.preventDefault();
      this.goTo(i);
    }
  }

  // Chosen (dots, swipes): straight there; the preview fades as it slides.
  protected goTo(index: number): void {
    if (index === this.index()) {
      return;
    }
    this.slideTo(index);
  }

  protected onTouchStart(event: TouchEvent): void {
    const touch = event.touches[0];
    this.touchStart =
      touch && event.touches.length === 1
        ? { x: touch.clientX, y: touch.clientY, sideways: null }
        : null;
  }

  protected onTouchMove(event: TouchEvent): void {
    const start = this.touchStart;
    const touch = event.touches[0];
    if (!start || !touch) {
      return;
    }
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // Decide once per gesture: sideways drags the hero, otherwise it's a scroll.
    if (start.sideways === null && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
      start.sideways = Math.abs(dx) > Math.abs(dy);
    }
    if (start.sideways) {
      this.dragging.set(true);
      this.dragX.set(dx);
    }
  }

  protected onTouchEnd(): void {
    const dx = this.dragX();
    const wasDragging = this.dragging();
    this.touchStart = null;
    this.dragging.set(false);
    this.dragX.set(0);
    const count = this.slides().length;
    if (!wasDragging || Math.abs(dx) < HomeHeroComponent.SWIPE_PX || count < 2) {
      return;
    }
    this.goTo((this.index() + (dx < 0 ? 1 : count - 1)) % count);
  }

  /** The label for why a scene is in the banner. */
  protected tagFor(item: HomeRailItem & { heroReason?: 'NEW' | 'FOR_YOU' | 'UNWATCHED' }): string {
    switch (item.heroReason) {
      case 'UNWATCHED':
        return 'Not watched yet';
      case 'FOR_YOU':
        return 'More like your favourites';
      default:
        return 'New in your library';
    }
  }

  protected link(item: HomeRailItem): readonly unknown[] {
    return item.activeCatalogSceneId
      ? ['/scene', item.activeCatalogSceneId]
      : ['/library/scene', item.id];
  }

  protected readonly glyphViewBox = PREVIEW_GLYPH_VIEW_BOX;
  protected readonly soundOnPath = PREVIEW_SOUND_ON_PATH;
  protected readonly soundOffPath = PREVIEW_SOUND_OFF_PATH;

  protected toggleSound(video: HTMLVideoElement): void {
    this.audio.toggle(video);
  }

  protected onVideoMetadata(video: HTMLVideoElement): void {
    if (
      !this.clipMode &&
      !this.previewStart &&
      Number.isFinite(video.duration) &&
      video.duration > 0
    ) {
      this.previewStart = Math.floor(video.duration / 2);
      video.currentTime = this.previewStart;
    }
    this.audio
      .play(video)
      .catch(() => this.scheduleAdvance(HomeHeroComponent.NO_PREVIEW_ADVANCE_MS, true));
  }

  // Counts the preview time from when it first actually plays (not again
  // after buffering).
  protected onVideoPlaying(video: HTMLVideoElement): void {
    this.videoPlaying.set(true);
    this.syncAmbient(video, true);
    if (!this.holdStarted) {
      this.holdStarted = true;
      this.scheduleAdvance(this.holdTime(video), true);
    }
  }

  protected onVideoTimeUpdate(video: HTMLVideoElement): void {
    if (
      !this.clipMode &&
      video.currentTime > this.previewStart + HomeHeroComponent.PREVIEW_LOOP_SECONDS
    ) {
      video.currentTime = this.previewStart;
    }
    this.syncAmbient(video);
  }

  protected onVideoError(): void {
    const clip = this.source?.clipUrl;
    if (this.clipMode && clip) {
      this.missingClips.add(clip);
      this.playFullFile();
      return;
    }
    this.videoPlaying.set(false);
  }

  // Stash's preview clip once through; the full file gets PREVIEW_HOLD_MS.
  private holdTime(video: HTMLVideoElement): number {
    const clipMs = video.duration * 1000;
    if (!this.clipMode || !Number.isFinite(clipMs) || clipMs <= 0) {
      return HomeHeroComponent.PREVIEW_HOLD_MS;
    }
    return Math.round(
      Math.min(
        HomeHeroComponent.CLIP_HOLD_MAX_MS,
        Math.max(HomeHeroComponent.CLIP_HOLD_MIN_MS, clipMs),
      ),
    );
  }

  // The glow's copy of the preview (wide screens only): same source, muted,
  // started and kept in step with the one on the banner.
  private ambientVideo(): HTMLVideoElement | null {
    return this.wideScreen?.matches ? (this.ambientVideoRef?.nativeElement ?? null) : null;
  }

  private syncAmbient(main: HTMLVideoElement, start = false): void {
    const ambient = this.ambientVideo();
    if (!ambient || !ambient.getAttribute('src')) {
      return;
    }
    if (
      start ||
      Math.abs(ambient.currentTime - main.currentTime) > HomeHeroComponent.AMBIENT_MAX_DRIFT_S
    ) {
      ambient.currentTime = main.currentTime;
    }
    if (ambient.paused && !main.paused) {
      void ambient.play().catch(() => undefined);
    }
  }

  private stopAmbient(): void {
    const ambient = this.ambientVideoRef?.nativeElement;
    if (ambient) {
      ambient.pause();
      ambient.removeAttribute('src');
      ambient.load();
    }
  }

  private setOnScreen(onScreen: boolean): void {
    if (onScreen === this.onScreen) {
      return;
    }
    this.onScreen = onScreen;
    if (onScreen) {
      this.resumeOrLoad();
    } else {
      this.pause();
    }
  }

  // Scrolled back to (or back in the app): carries on where it was, rather
  // than starting the preview and its bar over.
  private resumeOrLoad(): void {
    const paused = this.pausedWith;
    const video = this.videoRef?.nativeElement;
    if (!paused || paused.index !== this.index() || !video?.getAttribute('src')) {
      this.loadPreview();
      return;
    }
    this.pausedWith = null;
    this.scheduleAdvance(paused.remaining, true, paused.total);
    this.audio.play(video).catch(() => this.loadPreview());
  }

  private pause(): void {
    this.pausedWith =
      this.hold && this.holdStarted
        ? {
            index: this.index(),
            remaining: Math.max(0, this.hold.dueAt - Date.now()),
            total: this.hold.total,
          }
        : this.pausedWith;
    this.clearTimer();
    this.clearStep();
    this.sourceSubscription?.unsubscribe();
    this.videoRef?.nativeElement.pause();
    this.ambientVideoRef?.nativeElement.pause();
  }

  // On its own: fade the preview back to the picture first, then slide.
  private next(): void {
    const count = this.slides().length;
    const nextIndex = count > 1 ? (this.index() + 1) % count : this.index();
    this.clearTimer();
    this.clearStep();
    this.sourceSubscription?.unsubscribe();
    if (!this.videoPlaying()) {
      this.slideTo(nextIndex);
      return;
    }
    this.videoPlaying.set(false);
    this.stepTimer = setTimeout(() => this.slideTo(nextIndex), HomeHeroComponent.FADE_OUT_MS);
  }

  /** Slides to a scene, and loads its preview once the slide has finished. */
  private slideTo(index: number): void {
    this.clearTimer();
    this.clearStep();
    this.sourceSubscription?.unsubscribe();
    this.videoPlaying.set(false);
    if (index === this.index()) {
      this.loadPreview();
      return;
    }
    this.pausedWith = null;
    this.dropVideo();
    this.index.set(index);
    this.stepTimer = setTimeout(() => {
      this.stepTimer = null;
      this.loadPreview();
    }, HomeHeroComponent.SLIDE_MS);
  }

  private clearStep(): void {
    if (this.stepTimer) {
      clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private loadPreview(): void {
    this.pausedWith = null;
    this.clearTimer();
    this.clearStep();
    this.sourceSubscription?.unsubscribe();
    this.videoPlaying.set(false);
    this.stopAmbient();
    this.holdStarted = false;
    const item = this.current();
    if (!item || document.hidden || !this.onScreen) {
      return;
    }
    if (!onShowingPage(this.host)) {
      // Home only readied behind a scene: no previews until it's back.
      this.advanceTimer = setTimeout(() => this.loadPreview(), 1000);
      return;
    }

    // Moves on even if the preview never plays (the bar waits for it to).
    this.scheduleAdvance(HomeHeroComponent.NO_PREVIEW_ADVANCE_MS);
    this.sourceSubscription = this.previewService
      .local(item.id, item.duration)
      .subscribe((source) => {
        this.source = source;
        const clip = source?.clipUrl;
        if (clip && !this.missingClips.has(clip)) {
          this.clipMode = true;
          this.previewStart = 0;
          this.setVideoSource(clip);
        } else {
          this.playFullFile();
        }
      });
  }

  private playFullFile(): void {
    const source = this.source;
    if (!source) {
      return;
    }
    this.clipMode = false;
    this.previewStart = source.duration ? Math.floor(source.duration / 2) : 0;
    this.setVideoSource(`${source.streamUrl}#t=${this.previewStart}`);
  }

  private setVideoSource(src: string): void {
    const video = this.videoRef?.nativeElement;
    if (!video) {
      return;
    }
    video.loop = this.clipMode;
    video.muted = true;
    video.src = src;

    const ambient = this.ambientVideo();
    if (ambient) {
      ambient.loop = this.clipMode;
      ambient.muted = true;
      ambient.src = src;
    }
  }

  private scheduleAdvance(ms: number, showProgress = false, total = ms): void {
    this.clearTimer();
    this.advanceTimer = setTimeout(() => this.next(), ms);
    if (showProgress) {
      this.hold = { dueAt: Date.now() + ms, total };
      this.progress.set({ run: ++this.progressRuns, ms: total, elapsed: total - ms });
    }
  }

  private clearTimer(): void {
    this.progress.set(null);
    this.hold = null;
    if (this.advanceTimer) {
      clearTimeout(this.advanceTimer);
      this.advanceTimer = null;
    }
  }

  private dropVideo(): void {
    const video = this.videoRef?.nativeElement;
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    this.stopAmbient();
  }
}
