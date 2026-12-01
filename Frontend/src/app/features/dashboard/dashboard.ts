import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { DashboardData } from '../../core/models/f1.model';
import { F1Service } from '../../core/services/f1.service';
import { PreferencesService } from '../../core/services/preferences.service';
import { RaceClock, raceCountdown } from '../../core/services/race-clock.service';
import { HistoryPanel } from '../../shared/components/history-panel/history-panel';
import { TeamLogo } from '../../shared/components/team-logo/team-logo';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink, HistoryPanel, TeamLogo],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly clock = inject(RaceClock);
  readonly preferences = inject(PreferencesService);
  readonly f1Service = inject(F1Service);
  readonly data = signal<DashboardData | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly hideLeaderPhoto = signal(false);
  readonly countdown = computed(() =>
    raceCountdown(this.data()?.nextRace ?? null, this.clock.now()),
  );

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading.set(true);
    this.error.set(null);
    this.f1Service
      .getDashboard()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.data.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(
            'Não foi possível carregar o painel. Verifique a conexão e tente novamente.',
          );
          this.loading.set(false);
        },
      });
  }

  pointsPercentage(points: number): number {
    const leaderPoints = Math.max(this.data()?.constructorsTop[0]?.points ?? 0, 1);
    return (points / leaderPoints) * 100;
  }
}
