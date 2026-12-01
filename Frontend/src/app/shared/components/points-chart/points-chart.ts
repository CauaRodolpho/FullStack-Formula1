import { Component, computed, input } from '@angular/core';
import { PointsSeries, SeasonHistory } from '../../../core/models/history.model';

@Component({
  selector: 'app-points-chart',
  standalone: true,
  templateUrl: './points-chart.html',
  styleUrl: './points-chart.css',
})
export class PointsChart {
  readonly series = input.required<PointsSeries[]>();
  readonly rounds = input.required<SeasonHistory['rounds']>();
  readonly title = input('Pontos acumulados por etapa');
  readonly maximum = computed(() =>
    Math.max(1, ...this.series().flatMap((series) => series.points)),
  );
  readonly minimum = computed(() =>
    Math.min(0, ...this.series().flatMap((series) => series.points)),
  );
  readonly ticks = computed(() =>
    Array.from({ length: 5 }, (_, index) => {
      const value = this.minimum() + ((this.maximum() - this.minimum()) * index) / 4;
      return { value: Math.round(value * 10) / 10, y: this.pointY(value) };
    }),
  );
  readonly labels = computed(() =>
    this.rounds().map((round, index) => ({
      round: round.round,
      x: this.pointX(index),
      visible: index === 0 || index === this.rounds().length - 1 || index % 4 === 0,
    })),
  );
  readonly lines = computed(() =>
    this.series().map((series, seriesIndex) => {
      const coordinates = series.points.map((points, index) => ({
        x: this.pointX(index),
        y: this.pointY(points),
        value: points,
        label: `${series.name}: ${points} pontos após ${this.rounds()[index]?.raceName ?? 'a etapa'}`,
      }));

      return {
        ...series,
        coordinates,
        dash: seriesIndex === 0 ? '' : `${8 + seriesIndex * 2} ${seriesIndex * 2}`,
        path: coordinates.map((point) => `${point.x},${point.y}`).join(' '),
      };
    }),
  );

  private pointX(index: number): number {
    return 52 + (index / Math.max(1, this.rounds().length - 1)) * 566;
  }

  private pointY(value: number): number {
    return 250 - ((value - this.minimum()) / (this.maximum() - this.minimum())) * 220;
  }
}
