const { test } = require('node:test');
const assert = require('node:assert/strict');
const { f1Service } = require('../dist/services/f1.service');
const { cacheService } = require('../dist/services/cache.service');

test('constructor standings remain available when driver enrichment fails', async () => {
  const originalFetch = global.fetch;
  const requestedUrls = [];

  global.fetch = async (url) => {
    requestedUrls.push(String(url));

    if (!String(url).includes('constructorstandings')) {
      return { ok: false, status: 403 };
    }

    return {
      ok: true,
      json: async () => ({
        MRData: {
          StandingsTable: {
            StandingsLists: [
              {
                ConstructorStandings: [
                  {
                    position: '1',
                    points: '100',
                    wins: '2',
                    Constructor: {
                      constructorId: 'mercedes',
                      name: 'Mercedes',
                      nationality: 'German',
                    },
                  },
                ],
              },
            ],
          },
        },
      }),
    };
  };

  try {
    const result = await f1Service.getConstructorStandings('2002');

    assert.equal(result.payload[0].points, 100);
    assert.deepEqual(result.payload[0].drivers, []);
    assert.equal(requestedUrls.filter((url) => url.includes('driverstandings')).length, 1);
  } finally {
    global.fetch = originalFetch;
  }
});

test('temporary upstream failures are retried only once', async () => {
  const originalFetch = global.fetch;
  let calls = 0;

  global.fetch = async () => {
    calls++;

    if (calls === 1) {
      return { ok: false, status: 503 };
    }

    return { ok: true, json: async () => ({ MRData: { RaceTable: { Races: [] } } }) };
  };

  try {
    const result = await f1Service.getRaces('2003');

    assert.equal(calls, 2);
    assert.deepEqual(result.payload, []);
  } finally {
    global.fetch = originalFetch;
  }
});

test('forbidden upstream requests are surfaced without repeated retries', async () => {
  const originalFetch = global.fetch;
  let calls = 0;

  global.fetch = async () => {
    calls++;
    return { ok: false, status: 403 };
  };

  try {
    await assert.rejects(f1Service.getRaces('2004'), /recusou esta consulta/);
    assert.equal(calls, 1);
  } finally {
    global.fetch = originalFetch;
  }
});

test('cache metadata keeps the original fetch timestamp', () => {
  cacheService.set('test', { points: 4 }, 60);
  const stamp = cacheService.updatedAt('test');
  assert.deepEqual(cacheService.get('test'), { points: 4 });
  assert.equal(cacheService.updatedAt('test'), stamp);
  assert.ok(stamp);
});
test('finished season has no next race and concurrent requests share upstream fetch', async () => {
  const original = global.fetch;
  let calls = 0;
  global.fetch = async () => {
    calls++;
    return {
      ok: true,
      json: async () => ({
        MRData: {
          RaceTable: {
            Races: [
              {
                round: '1',
                raceName: 'Past GP',
                date: '2001-01-01',
                Circuit: {
                  circuitId: 'test',
                  circuitName: 'Test',
                  Location: { locality: 'Test', country: 'Test' },
                },
              },
            ],
          },
        },
      }),
    };
  };
  try {
    const [a, b] = await Promise.all([f1Service.getRaces('2001'), f1Service.getRaces('2001')]);
    assert.equal(calls, 1);
    assert.equal(a.payload[0].status, 'completed');
    assert.equal(
      a.payload.find((r) => r.status === 'next'),
      undefined,
    );
    assert.deepEqual(a.payload, b.payload);
  } finally {
    global.fetch = original;
  }
});
