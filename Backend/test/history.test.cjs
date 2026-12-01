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
