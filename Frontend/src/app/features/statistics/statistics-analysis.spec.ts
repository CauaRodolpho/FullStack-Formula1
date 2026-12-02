import { describe, expect, it } from 'vitest';
import { SeasonHistory } from '../../core/models/history.model';
import { leaderGap, recentForm } from './statistics-analysis';

function history(): SeasonHistory {
  return {
    season: '2026',
    rounds: Array.from({ length: 6 }, (_, index) => ({
      round: index + 1,
      raceName: `GP ${index + 1}`,
      date: '2026-01-01',
    })),
    driverDetails: [
      {
        id: 'alex',
        name: 'Alex',
        color: '#00ffff',
        points: [25, 43, 43, 53, 63, 63],
        roundPoints: [25, 18, 0, 10, 10, 0],
        wins: 1,
        podiums: 2,
        raceResults: 6,
      },
      {
        id: 'sam',
        name: 'Sam',
        color: '#ff0000',
        points: [18, 43, 68, 68, 68, 70],
        roundPoints: [18, 25, 25, 0, 0, 2],
        wins: 2,
        podiums: 3,
        raceResults: 6,
      },
      {
        id: 'late',
        name: 'Late',
        color: '#ffaa00',
        points: [0, 0, 0, 0, 0, 1],
        roundPoints: [0, 0, 0, 0, 0, 1],
        wins: 0,
        podiums: 0,
        raceResults: 1,
      },
    ],
    drivers: [],
    constructors: [],
    podiums: [],
    latestFastestLap: null,
    includesSprints: true,
    updatedAt: '2026-01-01',
  };
}

describe('Statistics analysis', () => {
  it('ranks the most recent five rounds instead of the whole season and keeps late entrants', () => {
    const form = recentForm(history());
    expect(form.rounds.map((round) => round.round)).toEqual([2, 3, 4, 5, 6]);
    expect(form.drivers.map((driver) => [driver.id, driver.points])).toEqual([
      ['sam', 52],
      ['alex', 38],
      ['late', 1],
    ]);
  });

  it('uses the leader of each round and handles ties and a change of leader', () => {
    const series = leaderGap(history(), ['alex', 'sam', 'missing']);
    expect(series[0].points).toEqual([0, 0, 25, 15, 5, 7]);
    expect(series[1].points).toEqual([7, 0, 0, 0, 0, 0]);
    expect(series).toHaveLength(2);
  });

  it('uses fewer than five races early in the season and handles an empty season', () => {
    const shortSeason = history();
    shortSeason.rounds = shortSeason.rounds.slice(0, 2);
    shortSeason.driverDetails = shortSeason.driverDetails.map((driver) => ({
      ...driver,
      points: driver.points.slice(0, 2),
      roundPoints: driver.roundPoints.slice(0, 2),
    }));
    expect(recentForm(shortSeason).drivers[0].points).toBe(43);
    shortSeason.rounds = [];
    shortSeason.driverDetails = [];
    expect(recentForm(shortSeason)).toEqual({ rounds: [], drivers: [] });
    expect(leaderGap(shortSeason, ['alex'])).toEqual([]);
  });
});
