const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  parseCalendar,
  parseDriverStandings,
  parseConstructorStandings,
  parseResults,
} = require('../dist/services/jolpica-validation');
const { jolpicaClient } = require('../dist/services/jolpica-client');

function drivers(points = '25') {
  return {
    MRData: {
      StandingsTable: {
        StandingsLists: [
          {
            DriverStandings: [
              {
                position: '1',
                points,
                wins: '1',
                Driver: {
                  driverId: 'driver',
                  givenName: 'Test',
                  familyName: 'Driver',
                  nationality: 'Brazilian',
                },
                Constructors: [{ constructorId: 'team', name: 'Team', nationality: 'Brazilian' }],
              },
            ],
          },
        ],
      },
    },
  };
}

test('standings reject invalid numbers and missing nested fields but allow empty seasons', () => {
  assert.equal(parseDriverStandings(drivers()).MRData.StandingsTable.StandingsLists.length, 1);
  for (const points of ['NaN', 'Infinity', '-5', '']) {
    assert.throws(
      () => parseDriverStandings(drivers(points)),
      (error) => error.statusCode === 502,
    );
  }
  const missing = drivers();
  delete missing.MRData.StandingsTable.StandingsLists[0].DriverStandings[0].Driver.familyName;
  assert.throws(
    () => parseDriverStandings(missing),
    (error) => error.statusCode === 502,
  );
  assert.throws(
    () => parseConstructorStandings(drivers()),
    (error) => error.statusCode === 502,
  );
  assert.doesNotThrow(() =>
    parseDriverStandings({ MRData: { StandingsTable: { StandingsLists: [] } } }),
  );
});

test('calendar rejects malformed sessions and missing circuit instead of silently showing no races', () => {
  assert.throws(
    () => parseCalendar({ MRData: {} }),
    (error) => error.statusCode === 502,
  );
  const race = {
    round: '1',
    raceName: 'Test',
    date: '2026-01-01',
    Circuit: {
      circuitId: 'test',
      circuitName: 'Test',
      Location: { locality: 'City', country: 'Country' },
    },
  };
  assert.doesNotThrow(() => parseCalendar({ MRData: { RaceTable: { Races: [race] } } }));
  race.Qualifying = { date: 'invalid' };
  assert.throws(
    () => parseCalendar({ MRData: { RaceTable: { Races: [race] } } }),
    (error) => error.statusCode === 502,
  );
});

test('results validate pagination and nested results and accept empty result pages', () => {
  const response = {
    MRData: { total: '0', limit: '100', RaceTable: { season: '2026', Races: [] } },
  };
  assert.doesNotThrow(() => parseResults(response));
  response.MRData.limit = '0';
  assert.throws(
    () => parseResults(response),
    (error) => error.statusCode === 502,
  );
  response.MRData.limit = '100';
  response.MRData.RaceTable.Races = [
    {
      round: '1',
      raceName: 'GP',
      date: '2026-01-01',
      Results: [{ position: '1', points: '25', Driver: null }],
    },
  ];
  assert.throws(
    () => parseResults(response),
    (error) => error.statusCode === 502,
  );
});

test('HTTP success with invalid JSON structure is rejected without retrying', async () => {
  const originalFetch = global.fetch;
  let calls = 0;
  global.fetch = async () => {
    calls++;
    return { ok: true, json: async () => ({ MRData: null }) };
  };
  try {
    await assert.rejects(
      jolpicaClient.get('/malformed-test', parseCalendar),
      (error) => error.statusCode === 502,
    );
    assert.equal(calls, 1);
  } finally {
    global.fetch = originalFetch;
  }
});
