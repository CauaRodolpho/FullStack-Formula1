import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { F1Service } from '../../core/services/f1.service';
import { SeasonHistory } from '../../core/models/history.model';
import { Statistics } from './statistics';

describe('Statistics', () => {
  it('keeps result analyses available when the summary and championship standings fail', async () => {
    const history: SeasonHistory = {
      season: '2026',
      rounds: [{ round: 1, raceName: 'GP', date: '2026-01-01' }],
      driverDetails: ['first', 'second'].map((id) => ({
        id,
        name: id,
        color: '#00ffaa',
        points: [10],
        roundPoints: [10],
        wins: 0,
        podiums: 0,
        raceResults: 1,
      })),
      drivers: [],
      constructors: [],
      podiums: [],
      latestFastestLap: null,
      includesSprints: false,
      updatedAt: '2026-01-01',
    };
    TestBed.configureTestingModule({
      imports: [Statistics],
      providers: [
        provideRouter([]),
        {
          provide: F1Service,
          useValue: {
            seasonHistory: signal(history),
            getHistory: () => of(history),
            getStatistics: () => throwError(() => new Error('Summary unavailable')),
            getDrivers: () => throwError(() => new Error('Standings unavailable')),
          },
        },
      ],
    });

    const fixture = TestBed.createComponent(Statistics);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Não foi possível carregar as estatísticas');
    expect(element.querySelector('app-driver-analytics')).not.toBeNull();
    expect(element.querySelectorAll('.driver-selectors select')).toHaveLength(2);
    expect(element.textContent).toContain('indisponível');
  });
});
