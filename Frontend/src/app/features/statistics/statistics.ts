import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StatisticsData } from '../../core/models/f1.model';
import { F1Service } from '../../core/services/f1.service';
import { HistoryPanel } from '../../shared/components/history-panel/history-panel';

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [HistoryPanel],
  templateUrl: './statistics.html',
  styleUrl: './statistics.css',
})
export class Statistics implements OnInit {
  private readonly f1Service = inject(F1Service);
  private readonly destroyRef = inject(DestroyRef);
  readonly stats = signal<StatisticsData | null>(null);
  readonly history = this.f1Service.seasonHistory;
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly chartView = signal<'drivers' | 'constructors'>('drivers');
  readonly mostWinsDriver = computed(() => this.stats()?.mostWins[0] ?? null);
  readonly teammates = computed(() => {
    return (this.stats()?.constructorsComparison ?? []).slice(0, 5).map((team) => ({
      name: team.name,
      color: team.color,
      drivers: team.drivers,
      totalPoints: team.drivers.reduce((total, driver) => total + driver.points, 0),
    }));
  });

  ngOnInit(): void {
    this.loadStatistics();
  }

  loadStatistics(): void {
    this.loading.set(true);
    this.error.set(null);
    this.f1Service
      .getStatistics()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (stats) => {
          this.stats.set(stats);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Não foi possível carregar as estatísticas. Tente novamente.');
          this.loading.set(false);
        },
      });
  }

  pointsShare(points: number, total: number): number {
    return total > 0 ? Math.round((points / total) * 100) : 0;
  }
}
