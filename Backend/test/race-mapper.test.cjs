const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mapRace } = require('../dist/services/race-mapper');

test('sprint weekends preserve actual dates and omit nonexistent practice sessions', () => {
  const race = mapRace(
    {
      round: '2',
      raceName: 'Test GP',
      date: '2026-03-15',
      time: '07:00:00Z',
      Circuit: {
        circuitId: 'test',
        circuitName: 'Test Circuit',
        Location: { locality: 'Test', country: 'Test' },
      },
      FirstPractice: { date: '2026-03-13', time: '03:30:00Z' },
      SprintQualifying: { date: '2026-03-13', time: '07:30:00Z' },
      Sprint: { date: '2026-03-14', time: '03:00:00Z' },
      Qualifying: { date: '2026-03-14', time: '07:00:00Z' },
    },
    'next',
  );

  assert.deepEqual(
    race.sessions.map((session) => session.name),
    ['Treino livre 1', 'Classificação sprint', 'Sprint', 'Classificação', 'Corrida'],
  );
  assert.equal(race.sessions[2].time, '03:00:00Z');
});
