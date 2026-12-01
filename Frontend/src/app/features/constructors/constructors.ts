import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ConstructorStanding } from '../../core/models/f1.model';
import { CatalogService } from '../../core/services/catalog.service';
import { F1Service } from '../../core/services/f1.service';
import { TeamLogo } from '../../shared/components/team-logo/team-logo';

@Component({
  selector: 'app-constructors',
  standalone: true,
  imports: [TeamLogo],
  templateUrl: './constructors.html',
  styleUrl: './constructors.css',
})
export class Constructors implements OnInit {
  private readonly f1Service = inject(F1Service);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly catalog = inject(CatalogService);

  readonly constructors = signal<ConstructorStanding[]>([]);
  readonly selectedTeamId = signal<string | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly brokenCars = signal<Record<string, boolean>>({});

  readonly selectedTeam = computed(() => {
    return (
      this.constructors().find((team) => team.teamId === this.selectedTeamId()) ??
      this.constructors()[0] ??
      null
    );
  });

  readonly carImage = computed(() => {
    const team = this.selectedTeam();

    return this.catalog.teams().find((entry) => entry.id === team?.teamId)?.car ?? null;
  });

  readonly leaderGap = computed(() => {
    return Math.max(0, (this.constructors()[0]?.points ?? 0) - (this.selectedTeam()?.points ?? 0));
  });

  readonly pointsShare = computed(() => {
    const totalPoints = this.constructors().reduce((total, team) => total + team.points, 0);

    if (totalPoints === 0) {
      return 0;
    }

    return Math.round(((this.selectedTeam()?.points ?? 0) / totalPoints) * 100);
  });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((parameters) => {
      this.selectedTeamId.set(parameters.get('team'));
    });
  }

  ngOnInit(): void {
    this.loadConstructors();
  }

  loadConstructors(): void {
    this.catalog.load();
    this.loading.set(true);
    this.error.set(null);

    this.f1Service
      .getConstructors()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (constructors) => {
          this.constructors.set(constructors);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(
            'Não foi possível carregar as equipes. A fonte pode estar indisponível. Tente novamente.',
          );
          this.loading.set(false);
        },
      });
  }

  selectTeam(teamId: string): void {
    this.selectedTeamId.set(teamId);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { team: teamId },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  markCarBroken(teamId: string): void {
    this.brokenCars.update((brokenCars) => ({ ...brokenCars, [teamId]: true }));
  }

  pointsPercentage(points: number): number {
    const leaderPoints = Math.max(this.constructors()[0]?.points ?? 0, 1);

    return (points / leaderPoints) * 100;
  }
}
