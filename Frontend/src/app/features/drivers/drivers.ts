import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { DriverStanding } from '../../core/models/f1.model';
import { F1Service } from '../../core/services/f1.service';
import { TeamLogo } from '../../shared/components/team-logo/team-logo';

@Component({
  selector: 'app-drivers',
  standalone: true,
  imports: [DatePipe, TeamLogo],
  templateUrl: './drivers.html',
  styleUrl: './drivers.css',
})
export class Drivers implements OnInit {
  private readonly f1Service = inject(F1Service);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly drivers = signal<DriverStanding[]>([]);
  readonly selectedDriverId = signal<string | null>(null);
  readonly searchQuery = signal('');
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly brokenPhotos = signal<Record<string, boolean>>({});

  readonly filteredDrivers = computed(() => {
    const query = this.searchQuery().toLocaleLowerCase().trim();

    return this.drivers().filter((driver) => {
      const searchableText = `${driver.name} ${driver.code} ${driver.teamName}`;

      return searchableText.toLocaleLowerCase().includes(query);
    });
  });

  readonly selectedDriver = computed(() => {
    return (
      this.drivers().find((driver) => driver.driverId === this.selectedDriverId()) ??
      this.drivers()[0] ??
      null
    );
  });

  readonly teammates = computed(() => {
    const selectedDriver = this.selectedDriver();

    return this.drivers().filter((driver) => driver.teamId === selectedDriver?.teamId);
  });

  readonly leaderGap = computed(() => {
    return Math.max(0, (this.drivers()[0]?.points ?? 0) - (this.selectedDriver()?.points ?? 0));
  });

  readonly teamPointsShare = computed(() => {
    return this.teamDriverShare(this.selectedDriver()?.points ?? 0);
  });

  readonly driverAge = computed(() => {
    const dateOfBirth = this.selectedDriver()?.dateOfBirth;

    if (!dateOfBirth) {
      return '—';
    }

    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    const birthdayThisYear = Date.UTC(
      today.getUTCFullYear(),
      birthDate.getUTCMonth(),
      birthDate.getUTCDate(),
    );
    const hasBirthdayPassed = today.getTime() >= birthdayThisYear;

    return today.getUTCFullYear() - birthDate.getUTCFullYear() - (hasBirthdayPassed ? 0 : 1);
  });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((parameters) => {
      this.selectedDriverId.set(parameters.get('driver'));
    });
  }

  ngOnInit(): void {
    this.loadDrivers();
  }

  loadDrivers(): void {
    this.loading.set(true);
    this.error.set(null);

    this.f1Service
      .getDrivers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (drivers) => {
          this.drivers.set(drivers);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(
            'Não foi possível carregar os pilotos. Verifique a conexão e tente novamente.',
          );
          this.loading.set(false);
        },
      });
  }

  selectDriver(driverId: string): void {
    this.selectedDriverId.set(driverId);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { driver: driverId },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  markPhotoBroken(driverId: string): void {
    this.brokenPhotos.update((brokenPhotos) => ({ ...brokenPhotos, [driverId]: true }));
  }

  firstName(fullName: string): string {
    return fullName.split(' ')[0] ?? fullName;
  }

  lastName(fullName: string): string {
    return fullName.split(' ').slice(1).join(' ') || fullName;
  }

  teamDriverShare(points: number): number {
    const teamPoints = this.teammates().reduce((total, driver) => total + driver.points, 0);

    if (teamPoints === 0) {
      return 0;
    }

    return Math.round((points / teamPoints) * 100);
  }

  pointsPercentage(points: number): number {
    const leaderPoints = Math.max(this.drivers()[0]?.points ?? 0, 1);

    return (points / leaderPoints) * 100;
  }
}
