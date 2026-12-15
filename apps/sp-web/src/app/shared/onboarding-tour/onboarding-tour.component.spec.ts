import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../core/api/auth.service';
import { OnboardingTourComponent } from './onboarding-tour.component';
import { OnboardingTourService, TOUR_STORAGE_KEY } from './onboarding-tour.service';

@Component({
  template:
    '<header class="masthead-search" style="display:block;width:200px;height:40px">Search</header>',
})
class HomeStub {}

@Component({ template: '<p>page</p>' })
class PageStub {}

describe('OnboardingTourComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  async function render(tourSeen = false) {
    localStorage.removeItem(TOUR_STORAGE_KEY);
    const auth = {
      refreshStatus: vi.fn(() =>
        of({ bootstrapRequired: false, authenticated: true, username: 'admin', tourSeen }),
      ),
      markTourSeen: vi.fn(() => of(undefined)),
    };
    await TestBed.configureTestingModule({
      imports: [OnboardingTourComponent],
      providers: [
        { provide: AuthService, useValue: auth },
        provideRouter([
          { path: 'home', component: HomeStub },
          { path: '**', component: PageStub },
        ]),
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(OnboardingTourComponent);
    fixture.detectChanges();
    return {
      auth,
      fixture,
      tour: TestBed.inject(OnboardingTourService),
      element: fixture.nativeElement as HTMLElement,
    };
  }

  it('starts once ever, counting as seen as soon as it opens', async () => {
    const { auth, fixture, tour, element } = await render();

    tour.maybeAutoStart();
    fixture.detectChanges();
    expect(auth.markTourSeen).toHaveBeenCalledTimes(1);
    expect(element.querySelector('#tour-title')?.textContent).toContain('Welcome to Peeparr');
    expect(element.textContent).toContain('Skip tour');

    element.querySelector<HTMLButtonElement>('[data-testid="tour-skip"]')!.click();
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="onboarding-tour"]')).toBeNull();
    expect(localStorage.getItem(TOUR_STORAGE_KEY)).toBe('skipped');

    tour.maybeAutoStart();
    expect(tour.active()).toBe(false);
    expect(auth.refreshStatus).toHaveBeenCalledTimes(1);
  });

  it('does not start when it was already shown on another device', async () => {
    const { auth, tour } = await render(true);

    tour.maybeAutoStart();

    expect(tour.active()).toBe(false);
    expect(auth.markTourSeen).not.toHaveBeenCalled();
    expect(localStorage.getItem(TOUR_STORAGE_KEY)).toBe('seen');
  });

  it('walks to each page in turn, Escape skipping it', async () => {
    const { fixture, tour, element } = await render();
    const router = TestBed.inject(Router);

    tour.start();
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('[data-testid="tour-next"]')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(tour.step()?.id).toBe('home');
    expect(router.url).toBe('/home');
    expect(element.querySelector('#tour-title')?.textContent).toContain('Home');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(tour.active()).toBe(false);
  });

  it('covers browsing, requesting, the download and watching, in that order', async () => {
    const { tour } = await render();
    const ids = tour.steps().map((s) => s.id);

    expect(ids.indexOf('browse')).toBeLessThan(ids.indexOf('request'));
    expect(ids.indexOf('request')).toBeLessThan(ids.indexOf('acquisition'));
    expect(ids.indexOf('acquisition')).toBeLessThan(ids.indexOf('watch'));
    expect(
      tour
        .steps()
        .filter((s) => s.route)
        .map((s) => s.route),
    ).toEqual(
      expect.arrayContaining([
        '/home',
        '/scenes',
        '/acquisition',
        '/library',
        '/upcoming',
        '/performers',
        '/settings',
      ]),
    );
  });

  it('leaves out a step with nothing on the page to point at', async () => {
    const { tour } = await render();
    tour.start();
    const before = tour.steps().length;
    tour.index.set(2); // "Pick up where you left off": optional.

    tour.dropCurrent(1);

    expect(tour.steps()).toHaveLength(before - 1);
    expect(tour.step()?.id).toBe('search');
  });
});
