import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/api/auth.service';

/** One stop on the tour: a page, the part of it to point at, and what to say. */
export interface TourStep {
  id: string;
  title: string;
  text: string;
  /** Opened first when it isn't the page already showing. */
  route?: string;
  /** Tried in order; the first one on screen is highlighted. None: a card in the middle. */
  targets?: string[];
  /** Left out when none of its targets is on the page (e.g. nothing to continue yet). */
  optional?: boolean;
  /** A small label over the title, e.g. "Step 2 of 4". */
  eyebrow?: string;
  /** Scrolled to the top first (the top bar hides once you scroll on a phone). */
  top?: boolean;
}

export const TOUR_STORAGE_KEY = 'peeparr.tour';

const nav = (route: string) => [`a.nav-item[href="${route}"]`, `.mobile-nav-item[href="${route}"]`];

/** The walk through Peeparr: each page, and the way from finding a scene to watching it. */
export const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Peeparr',
    text: "Here's a quick look around: how to find a scene, request it, follow the download and watch it. It takes about a minute.",
  },
  {
    id: 'home',
    route: '/home',
    targets: ['app-home-hero'],
    title: 'Home',
    text: 'New and unwatched scenes from your library, with rows for what you were watching, what just arrived and what’s popular.',
  },
  {
    id: 'continue',
    route: '/home',
    targets: ['[data-testid="continue-watching"]'],
    optional: true,
    title: 'Pick up where you left off',
    text: 'Anything you’ve started carries on from the same place, on any of your devices.',
  },
  {
    id: 'search',
    route: '/home',
    targets: ['.masthead-search', '.masthead-icon[aria-label="Search"]'],
    top: true,
    title: 'Search',
    text: 'Scenes, performers and sites, with results as you type.',
  },
  {
    id: 'browse',
    route: '/scenes',
    targets: ['.controls-shell'],
    eyebrow: 'Step 1 of 4',
    title: 'Browse',
    text: 'Scenes is the whole catalog. Sort by popular or latest, and filter by tags, sites and your favourites.',
  },
  {
    id: 'request',
    route: '/scenes',
    targets: ['app-scene-card .request-action', 'app-scene-card'],
    eyebrow: 'Step 2 of 4',
    title: 'Request',
    text: 'Tap the download button on a scene to request it. Peeparr sends it to Whisparr, which finds and downloads it for you.',
  },
  {
    id: 'acquisition',
    route: '/acquisition',
    targets: ['app-download-queue section', '.summary-shell', ...nav('/acquisition')],
    eyebrow: 'Step 3 of 4',
    title: 'Follow the download',
    text: "Acquisition shows what's downloading first: how far along each download is and how long is left. While anything downloads, a small ring on the Acquisition icon fills up.",
  },
  {
    id: 'queue',
    route: '/acquisition',
    targets: ['.summary-shell'],
    optional: true,
    title: 'Your requests',
    text: 'Below that, every request, filtered by where it is: downloading, importing, requested or failed.',
  },
  {
    id: 'watch',
    route: '/library',
    targets: ['app-scene-card', '.app-page-header__copy'],
    eyebrow: 'Step 4 of 4',
    title: 'Watch',
    text: 'Once Stash has imported it, the scene is in your Library. Tap it to watch; it keeps playing in the miniplayer while you look around.',
  },
  {
    id: 'upcoming',
    route: '/upcoming',
    targets: ['[data-testid="upcoming-calendar"]', '.page-head', '[data-testid="upcoming-empty"]'],
    title: 'Upcoming',
    text: 'New releases from scenes you’ve requested and from your favourite performers and sites, from the last month to six months ahead.',
  },
  {
    id: 'performers',
    route: '/performers',
    targets: ['app-performers-page header', 'main header'],
    title: 'Performers and sites',
    text: 'Favourite performers and sites to fill Upcoming, or monitor a performer to request their new scenes automatically.',
  },
  {
    id: 'settings',
    route: '/settings',
    targets: ['.section-list', ...nav('/settings')],
    title: 'Settings',
    text: 'Your connections, indexing, Purge and discreet mode. You can take this tour again from here at any time.',
  },
  {
    id: 'done',
    title: 'You’re all set',
    text: 'Find something you like, request it, and it’ll be ready to watch here.',
  },
];

/**
 * The first-run walk through the app. It starts by itself only once ever, for
 * the account (remembered on the server, so not again on another device or
 * session), and from Settings whenever it's wanted.
 */
@Injectable({ providedIn: 'root' })
export class OnboardingTourService {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  readonly steps = signal<TourStep[]>(TOUR_STEPS);
  readonly active = signal(false);
  readonly index = signal(0);
  readonly step = computed(() => (this.active() ? (this.steps()[this.index()] ?? null) : null));
  readonly isFirst = computed(() => this.index() === 0);
  readonly isLast = computed(() => this.index() === this.steps().length - 1);

  /** Whether it has been shown on this device (a quick check before asking the server). */
  seen(): boolean {
    try {
      return !!localStorage.getItem(TOUR_STORAGE_KEY);
    } catch {
      return true;
    }
  }

  /**
   * Starts the tour the very first time the app is used. It counts as seen as
   * soon as it opens, so closing the app part-way through won't bring it back.
   */
  maybeAutoStart(): void {
    // Not for automated browsers (tests, the recorded demo).
    if (this.seen() || (typeof navigator !== 'undefined' && navigator.webdriver)) {
      return;
    }
    // Ask the server, as it may have been shown on another device already.
    this.auth.refreshStatus().subscribe({
      next: (status) => {
        if (!status.authenticated) {
          return;
        }
        this.remember('seen');
        if (status.tourSeen === false) {
          this.auth.markTourSeen().subscribe({ error: () => undefined });
          this.start();
        }
      },
      error: () => undefined,
    });
  }

  private remember(how: string): void {
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, how);
    } catch {
      // Private mode: the server still remembers.
    }
  }

  start(): void {
    this.steps.set(TOUR_STEPS);
    this.index.set(0);
    this.active.set(true);
  }

  next(): void {
    if (this.isLast()) {
      this.finish('done');
      return;
    }
    this.index.update((i) => i + 1);
  }

  back(): void {
    this.index.update((i) => Math.max(0, i - 1));
  }

  /** Leaves out a step whose page has nothing to point at, going the same way. */
  dropCurrent(direction: 1 | -1): void {
    const i = this.index();
    this.steps.update((steps) => steps.filter((_, k) => k !== i));
    this.index.set(direction === 1 ? Math.min(i, this.steps().length - 1) : Math.max(0, i - 1));
  }

  skip(): void {
    this.finish('skipped');
  }

  /** Ends the tour; `then` opens a page after it (e.g. Scenes, to start browsing). */
  finish(how: 'done' | 'skipped', then?: string): void {
    this.active.set(false);
    this.remember(how);
    if (then) {
      void this.router.navigateByUrl(then);
    }
  }
}
