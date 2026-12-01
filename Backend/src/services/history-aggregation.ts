import { getTeamMetadata } from '../config/teams.config';
import { HistoryDTO, PointsSeriesDTO, SourceResultRace } from '../types/history.types';

/** Soma pontos publicados nos resultados. Ajustes exclusivos do campeonato não são inferidos. */
export function aggregateHistory(
  season: string,
  races: SourceResultRace[],
  sprints: SourceResultRace[],
): HistoryDTO {
  const rounds = [...races].sort((first, second) => Number(first.round) - Number(second.round));
  const driverTotals = new Map<string, PointsSeriesDTO>();
  const teamTotals = new Map<string, PointsSeriesDTO>();
  const podiums = new Map<string, HistoryDTO['podiums'][number]>();
  const sprintResults = new Map(sprints.map((race) => [race.round, race.SprintResults ?? []]));

  for (const [index, race] of rounds.entries()) {
    for (const series of [...driverTotals.values(), ...teamTotals.values()]) {
      series.points.push(series.points.at(-1) ?? 0);
    }

    const results = [...(race.Results ?? []), ...(sprintResults.get(race.round) ?? [])];

    for (const result of results) {
      const driverId = result.Driver.driverId;
      const teamId = result.Constructor.constructorId;
      const driverName = `${result.Driver.givenName} ${result.Driver.familyName}`;
      const color = getTeamMetadata(teamId).color;

      if (!driverTotals.has(driverId)) {
        driverTotals.set(driverId, {
          id: driverId,
          name: driverName,
          color,
          points: Array(index + 1).fill(0),
        });
      }

      if (!teamTotals.has(teamId)) {
        teamTotals.set(teamId, {
          id: teamId,
          name: result.Constructor.name,
          color,
          points: Array(index + 1).fill(0),
        });
      }

      const earnedPoints = Number(result.points);

      if (!Number.isFinite(earnedPoints)) {
        throw new Error('Resultado com pontuação inválida na fonte.');
      }

      driverTotals.get(driverId)!.points[index] += earnedPoints;
      teamTotals.get(teamId)!.points[index] += earnedPoints;
    }

    for (const result of race.Results ?? []) {
      if (Number(result.position) <= 3) {
        const driverId = result.Driver.driverId;
        const previous = podiums.get(driverId);
        podiums.set(driverId, {
          driverId,
          name: `${result.Driver.givenName} ${result.Driver.familyName}`,
          color: getTeamMetadata(result.Constructor.constructorId).color,
          count: (previous?.count ?? 0) + 1,
        });
      }
    }
  }

  const latestRace = rounds.at(-1);
  const fastestResult = latestRace?.Results?.find((result) => result.FastestLap?.rank === '1');
  const fastestTime = fastestResult?.FastestLap?.Time?.time;
  const orderSeries = (series: Map<string, PointsSeriesDTO>) => {
    return [...series.values()]
      .sort((first, second) => (second.points.at(-1) ?? 0) - (first.points.at(-1) ?? 0))
      .slice(0, 5);
  };

  return {
    season,
    rounds: rounds.map((race) => ({
      round: Number(race.round),
      raceName: race.raceName,
      date: race.date,
    })),
    drivers: orderSeries(driverTotals),
    constructors: orderSeries(teamTotals),
    podiums: [...podiums.values()].sort((first, second) => second.count - first.count).slice(0, 5),
    latestFastestLap:
      fastestResult && fastestTime && latestRace
        ? {
            driver: `${fastestResult.Driver.givenName} ${fastestResult.Driver.familyName}`,
            race: latestRace.raceName,
            time: fastestTime,
          }
        : null,
    includesSprints: sprints.some((race) => (race.SprintResults?.length ?? 0) > 0),
    updatedAt: new Date().toISOString(),
  };
}
