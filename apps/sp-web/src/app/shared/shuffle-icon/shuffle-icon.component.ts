import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Input,
  inject,
  signal,
} from '@angular/core';

/** One face of the shuffle button, and how it comes on. */
interface ShuffleGlyph {
  id: string;
  /** Drawn as lines, like the other icons (emoji differ by device, or are missing). */
  path: string;
  /** A colour of its own (the cheekier ones), else the button's. */
  color?: string;
  /** Turned upside down (the pineapple: the swingers' sign). */
  flipped?: boolean;
  enter: 'spin' | 'flip' | 'drop' | 'bounce' | 'twirl';
}

export const SHUFFLE_GLYPHS: readonly ShuffleGlyph[] = [
  // Shuffle: crossing arrows.
  { id: 'shuffle', path: 'M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5', enter: 'spin' },
  // An upside-down pineapple: up for a swap.
  {
    id: 'pineapple',
    path: 'M7 15a5 6 0 1 0 10 0a5 6 0 1 0-10 0M9.5 12.5l5 5M9.5 17.5l5-5M12 9V3M12 9 9 5M12 9l3-4M12 9 7.5 6.5M12 9l4.5-2.5',
    color: '#f5b72b',
    flipped: true,
    enter: 'flip',
  },
  // Swap: arrows passing each other.
  { id: 'swap', path: 'M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7', enter: 'drop' },
  // The key party: keys in the bowl, pick one.
  {
    id: 'keys',
    path: 'M10 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M10 12h11M17 12v3M20 12v2.5',
    color: '#e8c35a',
    enter: 'bounce',
  },
  // Round again: circling arrows.
  {
    id: 'cycle',
    path: 'M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4',
    enter: 'spin',
  },
  // Spin the bottle.
  {
    id: 'bottle',
    path: 'M10 2h4M10.5 2v5L8 10v11a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V10l-2.5-3V2M8 14h8',
    color: '#58c08a',
    enter: 'twirl',
  },
  // Back and forth: a U-turn.
  { id: 'u-turn', path: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11', enter: 'flip' },
  // Roll the dice.
  {
    id: 'dice',
    path: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01',
    color: '#ff5a6e',
    enter: 'bounce',
  },
];

/** How long each face stays before the next comes on. */
const HOLD_MS = 2600;

/**
 * The Home shuffle button's icon: it doesn't sit still, but turns through
 * shuffle arrows of different kinds and a few cheekier signs of a swap (an
 * upside-down pineapple, the key party's keys, spin the bottle, the dice),
 * each coming on with its own move. Still for reduced motion, and while the
 * page is hidden; spins while a random scene is being found.
 */
@Component({
  selector: 'app-shuffle-icon',
  templateUrl: './shuffle-icon.component.html',
  styleUrl: './shuffle-icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class.is-busy]': 'isBusy()',
  },
})
export class ShuffleIconComponent {
  /** Finding a scene: the icon spins (and stays on the face it has). */
  @Input() set busy(value: boolean) {
    this.isBusy.set(value);
  }

  protected readonly isBusy = signal(false);

  protected readonly index = signal(0);
  protected readonly glyphs = SHUFFLE_GLYPHS;

  constructor() {
    const still =
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) {
      return;
    }
    const timer = setInterval(() => {
      if (!document.hidden && !this.isBusy()) {
        this.index.update((i) => (i + 1) % SHUFFLE_GLYPHS.length);
      }
    }, HOLD_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
