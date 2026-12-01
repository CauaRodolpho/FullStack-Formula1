import { describe, expect, it } from 'vitest';
import { raceCountdown } from './race-clock.service';

describe('raceCountdown', () => {
  it('does not announce a past race as live', () => {
    const race = { date: '2026-01-01', time: '12:00:00Z', status: 'completed' as const };
    expect(raceCountdown(race, Date.parse('2026-11-26T12:00:00Z'))).toBe('Etapa encerrada');
  });

  it('does not invent a start time when the provider omits it', () => {
    expect(raceCountdown({ date: '2026-12-01', time: null, status: 'next' }, Date.now())).toBe(
      'Horário não informado',
    );
  });

  it('includes full days in future countdowns', () => {
    expect(
      raceCountdown(
        { date: '2026-11-29', time: '16:00:00Z', status: 'next' },
        Date.parse('2026-11-26T16:00:00Z'),
      ),
    ).toBe('3d 00:00:00');
  });
});
