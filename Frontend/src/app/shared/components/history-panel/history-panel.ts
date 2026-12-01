import { Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SeasonHistory } from '../../../core/models/history.model';
import { F1Service } from '../../../core/services/f1.service';
import { PointsChart } from '../points-chart/points-chart';

@Component({
  selector: 'app-history-panel',
  standalone: true,
  imports: [PointsChart],
  templateUrl: './history-panel.html',
})
export class HistoryPanel implements OnInit {
  private readonly f1Service = inject(F1Service);
  private readonly destroyRef = inject(DestroyRef);
  readonly view = input<'drivers' | 'constructors'>('drivers');
  readonly history = signal<SeasonHistory | null>(null);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly series = computed(() => this.history()?.[this.view()] ?? []);

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    this.loading.set(true);
    this.error.set(false);
    this.f1Service
      .getHistory()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (history) => {
          this.history.set(history);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }
}
