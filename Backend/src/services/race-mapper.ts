import { RaceDTO } from '../types/f1.types';

interface SourceSession {
  date: string;
  time?: string;
}

export interface SourceRace extends SourceSession {
  round: string;
  raceName: string;
  Circuit: {
    circuitId: string;
    circuitName: string;
    Location: { locality: string; country: string };
  };
  FirstPractice?: SourceSession;
  SecondPractice?: SourceSession;
  ThirdPractice?: SourceSession;
  Qualifying?: SourceSession;
  SprintQualifying?: SourceSession;
  SprintShootout?: SourceSession;
  Sprint?: SourceSession;
}

export function mapRace(race: SourceRace, status: RaceDTO['status']): RaceDTO {
  const sessionSources: [string, SourceSession | undefined][] = [
    ['Treino livre 1', race.FirstPractice],
    ['Treino livre 2', race.SecondPractice],
    ['Treino livre 3', race.ThirdPractice],
    ['Classificação sprint', race.SprintQualifying ?? race.SprintShootout],
    ['Sprint', race.Sprint],
    ['Classificação', race.Qualifying],
    ['Corrida', race],
  ];

  const sessions = sessionSources.flatMap(([name, session]) => {
    return session ? [{ name, date: session.date, time: session.time ?? null }] : [];
  });

  sessions.sort((first, second) => {
    return `${first.date}T${first.time ?? '00:00:00Z'}`.localeCompare(
      `${second.date}T${second.time ?? '00:00:00Z'}`,
    );
  });

  return {
    round: Number(race.round),
    raceName: race.raceName,
    circuitId: race.Circuit.circuitId,
    circuitName: race.Circuit.circuitName,
    locality: race.Circuit.Location.locality,
    country: race.Circuit.Location.country,
    date: race.date,
    time: race.time ?? null,
    status,
    sessions,
  };
}
