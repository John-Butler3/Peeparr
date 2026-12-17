import { TestBed } from '@angular/core/testing';
import { SHUFFLE_GLYPHS, ShuffleIconComponent } from './shuffle-icon.component';

describe('ShuffleIconComponent', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    vi.useFakeTimers();
    window.matchMedia = vi.fn(
      () => ({ matches: false }) as unknown as MediaQueryList,
    ) as typeof window.matchMedia;
  });

  afterEach(() => {
    vi.useRealTimers();
    window.matchMedia = originalMatchMedia;
    TestBed.resetTestingModule();
  });

  function shown(fixture: { nativeElement: HTMLElement }): string[] {
    return Array.from(fixture.nativeElement.querySelectorAll<HTMLElement>('.glyph')).map(
      (el) => el.dataset['glyph'] ?? '',
    );
  }

  it('turns through its faces, the pineapple upside down among them', () => {
    const fixture = TestBed.createComponent(ShuffleIconComponent);
    fixture.detectChanges();
    expect(shown(fixture)).toContain('shuffle');

    vi.advanceTimersByTime(2600);
    fixture.detectChanges();
    expect(shown(fixture)).toContain('pineapple');
    expect(
      fixture.nativeElement.querySelector('[data-glyph="pineapple"] svg.flipped'),
    ).toBeTruthy();
    expect(SHUFFLE_GLYPHS.every((glyph) => glyph.path.length > 0)).toBe(true);
  });

  it('holds still while a scene is being found', () => {
    const fixture = TestBed.createComponent(ShuffleIconComponent);
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();

    vi.advanceTimersByTime(2600 * 3);
    fixture.detectChanges();

    expect(shown(fixture)).toEqual(['shuffle']);
    expect(fixture.nativeElement.classList).toContain('is-busy');
  });
});
