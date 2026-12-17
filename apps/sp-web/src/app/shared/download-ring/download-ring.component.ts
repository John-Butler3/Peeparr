import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const RADIUS = 5;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * A mini progress wheel, for the corner of the Acquisition icon while
 * something downloads: fills up as it goes, and turns slowly so it reads as
 * busy even when the progress barely moves.
 */
@Component({
  selector: 'app-download-ring',
  template: `
    <svg viewBox="0 0 14 14" aria-hidden="true">
      <circle class="track" cx="7" cy="7" [attr.r]="radius" />
      <circle
        class="arc"
        cx="7"
        cy="7"
        [attr.r]="radius"
        [attr.stroke-dasharray]="circumference"
        [attr.stroke-dashoffset]="offset()"
      />
    </svg>
  `,
  styleUrl: './download-ring.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'img',
    '[attr.aria-label]': 'label()',
    '[attr.title]': 'label()',
  },
})
export class DownloadRingComponent {
  /** 0-1. */
  readonly progress = input<number | null>(null);

  protected readonly radius = RADIUS;
  protected readonly circumference = CIRCUMFERENCE;
  // At least a sliver, so a download that's just started still shows.
  protected readonly offset = computed(
    () => CIRCUMFERENCE * (1 - Math.max(0.08, this.progress() ?? 0)),
  );
  protected readonly label = computed(() => {
    const progress = this.progress();
    return progress === null ? 'Downloading' : `Downloading, ${Math.floor(progress * 100)}%`;
  });
}
