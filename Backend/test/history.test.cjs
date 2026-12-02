const { test } = require('node:test');
const assert = require('node:assert/strict');
const { aggregateHistory } = require('../dist/services/history-aggregation');

function result(driverId, points, position = '1') {
  return {
    position,
    points: String(points),
    Driver: { driverId, givenName: driverId, familyName: 'Driver' },
    Constructor: { constructorId: 'mercedes', name: 'Mercedes' },
  };
}

test('history includes sprint points and carries totals through rounds without a finish', () => {
  const races = [
    {
      round: '1',
      raceName: 'GP One',
      date: '2026-01-01',
      Results: [result('alex', 25), result('sam', 18, '2')],
    },
    { round: '2', raceName: 'GP Two', date: '2026-02-01', Results: [result('sam', 25)] },
  ];
  const sprints = [
    { round: '2', raceName: 'GP Two', date: '2026-02-01', SprintResults: [result('alex', 8)] },
  ];
  const history = aggregateHistory('2026', races, sprints);

  assert.deepEqual(history.drivers.find((driver) => driver.id === 'alex').points, [25, 33]);
  assert.deepEqual(history.drivers.find((driver) => driver.id === 'sam').points, [18, 43]);
  assert.deepEqual(history.constructors[0].points, [43, 76]);
  assert.equal(history.podiums.find((driver) => driver.driverId === 'alex').count, 1);
  assert.equal(history.includesSprints, true);
});

test('history does not invent fastest laps when the source omits timing data', () => {
  const history = aggregateHistory(
    '2026',
    [{ round: '1', raceName: 'GP', date: '2026-01-01', Results: [result('alex', 25)] }],
    [],
  );

  assert.equal(history.latestFastestLap, null);
  assert.equal(history.includesSprints, false);
});

test('driver details keep all participants while legacy charts remain limited to five', () => {
  const results = Array.from({ length: 7 }, (_, index) => {
    return result(`driver-${index}`, 20 - index, String(index + 1));
  });
  const history = aggregateHistory(
    '2026',
    [{ round: '1', raceName: 'GP', date: '2026-01-01', Results: results }],
    [],
  );

  assert.equal(history.drivers.length, 5);
  assert.equal(history.driverDetails.length, 7);
  const seventhDriver = history.driverDetails.find((driver) => driver.id === 'driver-6');
  assert.equal(seventhDriver.wins, 0);
  assert.equal(seventhDriver.podiums, 0);
  assert.equal(seventhDriver.raceResults, 1);
  assert.deepEqual(seventhDriver.points, [14]);
  assert.deepEqual(seventhDriver.roundPoints, [14]);
  assert.equal(history.drivers[0].roundPoints, undefined);
});

test('round points support recent form and late entries carry totals through absent rounds', () => {
  const points = [25, 18, 15, 12, 10, 8];
  const races = points.map((earnedPoints, index) => ({
    round: String(index + 1),
    raceName: `GP ${index + 1}`,
    date: `2026-0${index + 1}-01`,
    Results: [
      result('alex', earnedPoints, String(index + 1)),
      ...(index === 2 ? [result('late-entry', 4, '8')] : []),
    ],
  }));
  const sprints = [
    {
      round: '6',
      raceName: 'GP 6',
      date: '2026-06-01',
      SprintResults: [result('alex', 3, '6'), result('sprint-only', 8, '1')],
    },
  ];
  const history = aggregateHistory('2026', races, sprints);
  const alex = history.driverDetails.find((driver) => driver.id === 'alex');
  const lateEntry = history.driverDetails.find((driver) => driver.id === 'late-entry');
  const sprintOnly = history.driverDetails.find((driver) => driver.id === 'sprint-only');

  assert.deepEqual(alex.points, [25, 43, 58, 70, 80, 91]);
  assert.deepEqual(alex.roundPoints, [25, 18, 15, 12, 10, 11]);
  assert.equal(
    alex.roundPoints.slice(-5).reduce((total, value) => total + value, 0),
    66,
  );
  assert.equal(alex.wins, 1);
  assert.equal(alex.podiums, 3);
  assert.equal(alex.raceResults, 6);
  assert.deepEqual(lateEntry.points, [0, 0, 4, 4, 4, 4]);
  assert.deepEqual(lateEntry.roundPoints, [0, 0, 4, 0, 0, 0]);
  assert.equal(lateEntry.raceResults, 1);
  assert.deepEqual(sprintOnly.points, [0, 0, 0, 0, 0, 8]);
  assert.equal(sprintOnly.wins, 0);
  assert.equal(sprintOnly.podiums, 0);
  assert.equal(sprintOnly.raceResults, 0);
});

test('empty history returns an empty comparison pool', () => {
  const history = aggregateHistory('2026', [], []);
  assert.deepEqual(history.driverDetails, []);
});
