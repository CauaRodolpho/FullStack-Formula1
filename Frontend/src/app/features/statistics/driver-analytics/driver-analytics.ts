import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DriverStanding } from '../../../core/models/f1.model';
import { SeasonHistory } from '../../../core/models/history.model';
import { PointsChart } from '../../../shared/components/points-chart/points-chart';
import { leaderGap, recentForm } from '../statistics-analysis';

type AnalysisView = 'comparison' | 'recent' | 'gap';

@Component({
  selector: 'app-driver-analytics',
  standalone: true,
  imports: [PointsChart, FormsModule],
  templateUrl: './driver-analytics.html',
  styleUrl: './driver-analytics.css',
})
export class DriverAnalytics {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly parameters = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  readonly history = input.required<SeasonHistory>();
  readonly standings = input<DriverStanding[]>([]);

  readonly drivers = computed(() => {
    const positions = new Map(this.standings().map((driver) => [driver.driverId, driver.position]));
    return [...(this.history().driverDetails ?? [])].sort((first, second) => {
      const positionDifference =
        (positions.get(first.id) ?? Number.MAX_SAFE_INTEGER) -
        (positions.get(second.id) ?? Number.MAX_SAFE_INTEGER);
      if (positionDifference !== 0) {
        return positionDifference;
      }
      return (
        (second.points.at(-1) ?? 0) - (first.points.at(-1) ?? 0) ||
        first.name.localeCompare(second.name)
      );
    });
  });
  readonly view = computed<AnalysisView>(() => {
    const requested = this.parameters().get('analysis');
    return requested === 'recent' || requested === 'gap' ? requested : 'comparison';
  });
  readonly selection = computed(() => {
    const drivers = this.drivers();
    const first =
      drivers.find((driver) => driver.id === this.parameters().get('driverA')) ??
      drivers[0] ??
      null;
    const second =
      drivers.find(
        (driver) => driver.id === this.parameters().get('driverB') && driver.id !== first?.id,
      ) ??
      drivers.find((driver) => driver.id !== first?.id) ??
      null;
    return { first, second };
  });
  readonly comparisonSeries = computed(() => {
    const { first, second } = this.selection();
    return first && second ? [first, second] : [];
  });
  readonly gapSeries = computed(() =>
    leaderGap(
      this.history(),
      this.comparisonSeries().map((driver) => driver.id),
    ),
  );
  readonly recent = computed(() => recentForm(this.history()));
  readonly firstStanding = computed(
    () => this.standings().find((driver) => driver.driverId === this.selection().first?.id) ?? null,
  );
  readonly secondStanding = computed(
    () =>
      this.standings().find((driver) => driver.driverId === this.selection().second?.id) ?? null,
  );
  readonly championshipGap = computed(() => {
    const first = this.firstStanding();
    const second = this.secondStanding();
    return first && second ? Math.abs(first.points - second.points) : null;
  });
  readonly maximumRecentPoints = computed(() =>
    Math.max(1, ...this.recent().drivers.map((driver) => driver.points)),
  );

  changeView(view: AnalysisView): void {
    this.updateQuery(view);
  }

  selectDriver(side: 'first' | 'second', id: string): void {
    const { first, second } = this.selection();
    if (!first || !second || !this.drivers().some((driver) => driver.id === id)) {
      return;
    }
    if ((side === 'first' && id === second.id) || (side === 'second' && id === first.id)) {
      return;
    }
    this.updateQuery(
      this.view(),
      side === 'first' ? id : first.id,
      side === 'second' ? id : second.id,
    );
  }

  swapDrivers(): void {
    const { first, second } = this.selection();
    if (first && second) {
      this.updateQuery(this.view(), second.id, first.id);
    }
  }

  private updateQuery(
    view: AnalysisView,
    firstId = this.selection().first?.id,
    secondId = this.selection().second?.id,
  ): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { analysis: view, driverA: firstId ?? null, driverB: secondId ?? null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
