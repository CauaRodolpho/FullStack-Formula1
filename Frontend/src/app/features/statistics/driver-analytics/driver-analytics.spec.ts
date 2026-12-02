import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { DriverAnalytics } from './driver-analytics';
import { DriverStanding } from '../../../core/models/f1.model';
import { SeasonHistory } from '../../../core/models/history.model';

function season(drivers = 3): SeasonHistory {
  return {
    season: '2026',
    rounds: [{ round: 1, raceName: 'GP Test', date: '2026-01-01' }],
    driverDetails: ['alex', 'sam', 'third'].slice(0, drivers).map((id, index) => ({
      id,
      name: id.toUpperCase(),
      color: '#00ffaa',
      points: [25 - index * 7],
      roundPoints: [25 - index * 7],
      wins: index === 0 ? 1 : 0,
      podiums: 1,
      raceResults: 1,
    })),
    drivers: [],
    constructors: [],
    podiums: [],
    latestFastestLap: null,
    includesSprints: false,
    updatedAt: '2026-01-01',
  };
}

describe('DriverAnalytics', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [DriverAnalytics], providers: [provideRouter([])] }),
  );

  it('restores a shared pair, blocks duplicates, swaps drivers and retains other query parameters', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/?driverA=third&driverB=alex&analysis=gap&keep=value');
    const fixture = TestBed.createComponent(DriverAnalytics);
    fixture.componentRef.setInput('history', season());
    await fixture.whenStable();
    expect(fixture.componentInstance.selection().first?.id).toBe('third');
    expect(fixture.componentInstance.selection().second?.id).toBe('alex');
    expect(fixture.componentInstance.view()).toBe('gap');

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector<HTMLSelectElement>('#analysis-driver-a')?.value).toBe('third');
    expect(
      element.querySelector<HTMLOptionElement>('#analysis-driver-b option[value="third"]')
        ?.disabled,
    ).toBe(true);
    fixture.componentInstance.selectDriver('first', 'alex');
    await fixture.whenStable();
    expect(fixture.componentInstance.selection().first?.id).toBe('third');

    element.querySelector<HTMLButtonElement>('.swap-drivers')?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selection().first?.id).toBe('alex');
    expect(fixture.componentInstance.selection().second?.id).toBe('third');
    expect(router.parseUrl(router.url).queryParams['keep']).toBe('value');

    await router.navigateByUrl('/?analysis=recent&driverA=sam&driverB=third');
    await fixture.whenStable();
    expect(fixture.componentInstance.view()).toBe('recent');
    expect(element.querySelectorAll('.recent-ranking li')).toHaveLength(3);
  });

  it('recovers from invalid URL selections and shows missing official points as unavailable', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/?driverA=alex&driverB=alex&analysis=invalid');
    const fixture = TestBed.createComponent(DriverAnalytics);
    fixture.componentRef.setInput('history', season());
    await fixture.whenStable();
    const component = fixture.componentInstance;
    expect(component.selection().first?.id).toBe('alex');
    expect(component.selection().second?.id).not.toBe('alex');
    expect(component.championshipGap()).toBeNull();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('indisponível');

    fixture.componentRef.setInput('standings', [
      { driverId: 'alex', position: 1, points: 30 },
      { driverId: 'sam', position: 2, points: 20 },
    ] as DriverStanding[]);
    await fixture.whenStable();
    expect(component.championshipGap()).toBe(10);
  });

  it('handles empty seasons and a single available driver without fabricating a duel', async () => {
    const fixture = TestBed.createComponent(DriverAnalytics);
    fixture.componentRef.setInput('history', season(1));
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('pelo menos dois pilotos');
    fixture.componentRef.setInput('history', { ...season(0), rounds: [] });
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Ainda não há resultados');
    expect((fixture.nativeElement as HTMLElement).querySelector('app-points-chart')).toBeNull();
  });
});
