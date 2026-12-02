import { PointsSeries, SeasonHistory } from '../../core/models/history.model';

export function recentForm(history: SeasonHistory) {
  const rounds = history.rounds.slice(-5);
  const drivers = history.driverDetails.map((driver) => ({
    id: driver.id,
    name: driver.name,
    color: driver.color,
    points: driver.roundPoints
      .slice(history.rounds.length - rounds.length, history.rounds.length)
      .reduce((total, points) => total + points, 0),
  }));

  drivers.sort(
    (first, second) => second.points - first.points || first.name.localeCompare(second.name),
  );
  return { rounds, drivers };
}

/** A referência muda a cada etapa: menor distância significa maior proximidade da liderança. */
export function leaderGap(history: SeasonHistory, ids: string[]): PointsSeries[] {
  const leaders = history.rounds.map((_, index) => {
    return Math.max(0, ...history.driverDetails.map((driver) => driver.points[index] ?? 0));
  });

  return ids.flatMap((id) => {
    const driver = history.driverDetails.find((entry) => entry.id === id);
    if (!driver) {
      return [];
    }
    return [
      {
        id: driver.id,
        name: driver.name,
        color: driver.color,
        points: leaders.map((points, index) => points - (driver.points[index] ?? 0)),
      },
    ];
  });
}
