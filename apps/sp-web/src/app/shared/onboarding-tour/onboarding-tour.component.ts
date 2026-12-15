import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  ViewChild,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { OnboardingTourService, TourStep } from './onboarding-tour.service';

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** Where the card sits: next to the highlighted part, or in the middle. */
interface CardPlace {
  top: number | null;
  bottom: number | null;
  left: number;
  width: number;
}

const PAD = 8;
const GAP = 14;
const NARROW = 720;

/**
 * Draws the tour: the page dimmed with a lit cut-out around the part being
 * explained, and a card beside it with the words and Back / Next / Skip.
 * Opens each step's page first, and waits for the part to appear.
 */
@Component({
  selector: 'app-onboarding-tour',
  templateUrl: './onboarding-tour.component.html',
  styleUrl: './onboarding-tour.component.scss',
})
export class OnboardingTourComponent {
  protected readonly tour = inject(OnboardingTourService);
  private readonly router = inject(Router);

  @ViewChild('card') private cardRef?: ElementRef<HTMLElement>;

  /** The lit cut-out (null: none, the card sits in the middle). */
  protected readonly spot = signal<Box | null>(null);
  protected readonly place = signal<CardPlace | null>(null);
  /** Hidden while moving to the next step's page. */
  protected readonly settling = signal(true);

  private target: HTMLElement | null = null;
  private run = 0;
  private frame = 0;

  constructor() {
    effect(() => {
      const step = this.tour.step();
      if (step) {
        void this.show(step, this.tour.index());
      } else {
        this.target = null;
      }
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  @HostListener('document:keydown', ['$event'])
  protected onKey(event: KeyboardEvent): void {
    if (!this.tour.active()) {
      return;
    }
    if (event.key === 'Escape') {
      this.tour.skip();
    } else if (event.key === 'ArrowRight' || event.key === 'Enter') {
      event.preventDefault();
      this.next();
    } else if (event.key === 'ArrowLeft' && !this.tour.isFirst()) {
      this.back();
    }
  }

  @HostListener('window:resize')
  @HostListener('window:scroll')
  protected onMove(): void {
    if (!this.tour.active()) {
      return;
    }
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.measure());
  }

  protected next(): void {
    this.direction = 1;
    this.tour.next();
  }

  protected back(): void {
    this.direction = -1;
    this.tour.back();
  }

  protected finish(then?: string): void {
    this.tour.finish('done', then);
  }

  private direction: 1 | -1 = 1;

  private async show(step: TourStep, index: number): Promise<void> {
    const run = ++this.run;
    this.settling.set(true);
    if (step.route && !this.onRoute(step.route)) {
      await this.router.navigateByUrl(step.route);
    }
    if (step.top) {
      scrollTo({ top: 0, behavior: 'auto' });
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
    const target = step.targets ? await this.find(step.targets, run) : null;
    if (run !== this.run) {
      return;
    }
    if (step.targets && !target && step.optional) {
      this.tour.dropCurrent(this.direction);
      return;
    }
    this.target = target;
    if (target && !step.top) {
      // Centred, or just under the top bar when it's tall.
      const r = target.getBoundingClientRect();
      const want = r.height > innerHeight * 0.6 ? 84 : Math.max(84, (innerHeight - r.height) / 2);
      window.scrollBy?.({ top: r.top - want, behavior: 'auto' });
    }
    // Measure once the scroll (and the card's own size) has settled.
    requestAnimationFrame(() => {
      if (run !== this.run || index !== this.tour.index()) {
        return;
      }
      this.measure();
      this.settling.set(false);
      // Again once anything sliding in (the top bar, a page's content) has landed.
      setTimeout(() => run === this.run && this.measure(), 450);
      this.cardRef?.nativeElement
        .querySelector<HTMLButtonElement>('.primary')
        ?.focus({ preventScroll: true });
    });
  }

  private onRoute(route: string): boolean {
    return this.router.url.split(/[?#]/)[0] === route;
  }

  /** The first target that's on screen, waiting up to ~3 s for the page to load it. */
  private async find(selectors: string[], run: number): Promise<HTMLElement | null> {
    const deadline = performance.now() + 3000;
    while (run === this.run) {
      for (const selector of selectors) {
        const found = Array.from(document.querySelectorAll<HTMLElement>(selector)).find((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
        });
        if (found) {
          return found;
        }
      }
      if (performance.now() > deadline) {
        return null;
      }
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    return null;
  }

  private measure(): void {
    const vw = innerWidth;
    const vh = innerHeight;
    const width = Math.min(380, vw - 24);
    if (!this.target || !this.target.isConnected) {
      this.spot.set(null);
      this.place.set(null);
      return;
    }
    const r = this.target.getBoundingClientRect();
    // Kept on screen, however tall the part is.
    const top = Math.max(8, r.top - PAD);
    const bottom = Math.min(vh - 8, r.bottom + PAD);
    const spot = {
      top,
      left: Math.max(8, r.left - PAD),
      width: Math.min(vw - 16, r.width + PAD * 2),
      height: Math.max(0, bottom - top),
    };
    this.spot.set(spot);

    const cardHeight = this.cardRef?.nativeElement.offsetHeight ?? 220;
    if (vw < NARROW) {
      // Phones: across the bottom, or the top when the part is down there
      // (centred, not stretched, on a wider one like an unfolded iPhone Duo).
      const lower = spot.top + spot.height / 2 > vh / 2;
      const phoneWidth = Math.min(vw - 24, 460);
      this.place.set({
        top: lower ? 12 : null,
        bottom: lower ? null : 12,
        left: Math.round((vw - phoneWidth) / 2),
        width: phoneWidth,
      });
      return;
    }
    const left = Math.min(Math.max(12, spot.left + spot.width / 2 - width / 2), vw - width - 12);
    if (spot.top + spot.height + GAP + cardHeight <= vh - 12) {
      this.place.set({ top: spot.top + spot.height + GAP, bottom: null, left, width });
    } else if (spot.top - GAP - cardHeight >= 12) {
      this.place.set({ top: spot.top - GAP - cardHeight, bottom: null, left, width });
    } else if (spot.left + spot.width + GAP + width <= vw - 12) {
      // Beside it, when it fills the height.
      this.place.set({
        top: Math.max(12, Math.min(vh - cardHeight - 12, spot.top + 24)),
        bottom: null,
        left: spot.left + spot.width + GAP,
        width,
      });
    } else {
      this.place.set({ top: null, bottom: 24, left, width });
    }
  }
}
