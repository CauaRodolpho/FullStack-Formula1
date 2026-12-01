import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { DriverStanding } from '../../core/models/f1.model';
import { F1Service } from '../../core/services/f1.service';
import { Drivers } from './drivers';

const classifiedDrivers: DriverStanding[] = [
  {
    driverId: 'leader',
    position: 1,
    code: 'LEA',
    number: '1',
    name: 'Alex Leader',
    nationality: 'British',
    dateOfBirth: '1995-01-01',
    photoUrl: null,
    teamId: 'mercedes',
    teamName: 'Mercedes',
    teamColor: '#00D2BE',
    wins: 2,
    points: 100,
  },
  {
    driverId: 'challenger',
    position: 2,
    code: 'CHA',
    number: '2',
    name: 'Sam Challenger',
    nationality: 'British',
    dateOfBirth: '1997-06-01',
    photoUrl: null,
    teamId: 'mercedes',
    teamName: 'Mercedes',
    teamColor: '#00D2BE',
    wins: 0,
    points: 25,
  },
];

describe('Drivers page', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'drivers', component: Drivers }]),
        { provide: F1Service, useValue: { getDrivers: () => of(classifiedDrivers) } },
      ],
    });
  });

  it('opens a shared driver URL with the requested profile selected', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/drivers?driver=challenger', Drivers);

    expect(page.selectedDriver()?.name).toBe('Sam Challenger');
    expect(harness.routeNativeElement?.querySelector('.driver-identity h3')?.textContent).toContain(
      'Challenger',
    );
    expect(page.teamPointsShare()).toBe(20);
  });

  it('recovers from an unknown shared driver and displays an empty search message', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/drivers?driver=unknown', Drivers);

    expect(page.selectedDriver()?.driverId).toBe('leader');

    page.searchQuery.set('no matching driver');
    harness.detectChanges();

    expect(harness.routeNativeElement?.textContent).toContain('Nenhum piloto encontrado');
    expect(page.selectedDriver()?.driverId).toBe('leader');
  });
});
