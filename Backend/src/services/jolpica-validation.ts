import { AppError } from '../middlewares/error.middleware';
import { SourceResultsResponse } from '../types/history.types';
import { SourceCalendarResponse, SourceStandingsResponse } from '../types/jolpica.types';

type JsonObject = Record<string, unknown>;

function invalidResponse(): never {
  throw new AppError('A fonte de dados retornou um formato inválido.', 502);
}

function object(value: unknown): JsonObject {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    invalidResponse();
  }
  return value as JsonObject;
}

function array(value: unknown): unknown[] {
  if (!Array.isArray(value)) {
    invalidResponse();
  }
  return value;
}

function text(value: unknown): void {
  if (typeof value !== 'string' || value.trim().length === 0) {
    invalidResponse();
  }
}

function optionalText(value: unknown): void {
  if (value !== undefined) {
    text(value);
  }
}

function numeric(value: unknown, integer = false, minimum = 0): void {
  text(value);
  const number = Number(value);
  if (!Number.isFinite(number) || number < minimum || (integer && !Number.isInteger(number))) {
    invalidResponse();
  }
}

function session(value: unknown): void {
  const data = object(value);
  text(data.date);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(String(data.date)) ||
    !Number.isFinite(Date.parse(String(data.date)))
  ) {
    invalidResponse();
  }
  if (
    data.time !== undefined &&
    (typeof data.time !== 'string' ||
      !/^\d{2}:\d{2}:\d{2}Z$/.test(data.time) ||
      !Number.isFinite(Date.parse(`${data.date}T${data.time}`)))
  ) {
    invalidResponse();
  }
}

function driver(value: unknown, standing: boolean): void {
  const data = object(value);
  text(data.driverId);
  text(data.givenName);
  text(data.familyName);
  optionalText(data.code);
  if (standing) {
    text(data.nationality);
    optionalText(data.permanentNumber);
    optionalText(data.dateOfBirth);
  }
}

function constructor(value: unknown, standing: boolean): void {
  const data = object(value);
  text(data.constructorId);
  text(data.name);
  if (standing) {
    text(data.nationality);
  }
}

function standings(
  value: unknown,
  kind: 'DriverStandings' | 'ConstructorStandings',
): SourceStandingsResponse {
  const data = object(value);
  const table = object(object(data.MRData).StandingsTable);
  for (const entry of array(table.StandingsLists)) {
    const list = object(entry);
    for (const item of array(list[kind])) {
      const standing = object(item);
      numeric(standing.position, true, 1);
      numeric(standing.points);
      numeric(standing.wins, true);
      if (kind === 'DriverStandings') {
        driver(standing.Driver, true);
        for (const team of array(standing.Constructors)) {
          constructor(team, true);
        }
      } else {
        constructor(standing.Constructor, true);
      }
    }
  }
  // O cast acontece somente após verificar os campos efetivamente consumidos.
  return value as SourceStandingsResponse;
}

export function parseDriverStandings(value: unknown): SourceStandingsResponse {
  return standings(value, 'DriverStandings');
}

export function parseConstructorStandings(value: unknown): SourceStandingsResponse {
  return standings(value, 'ConstructorStandings');
}

export function parseCalendar(value: unknown): SourceCalendarResponse {
  const table = object(object(object(value).MRData).RaceTable);
  for (const entry of array(table.Races)) {
    const race = object(entry);
    numeric(race.round, true, 1);
    text(race.raceName);
    session(race);
    const circuit = object(race.Circuit);
    text(circuit.circuitId);
    text(circuit.circuitName);
    const location = object(circuit.Location);
    text(location.locality);
    text(location.country);
    for (const name of [
      'FirstPractice',
      'SecondPractice',
      'ThirdPractice',
      'Qualifying',
      'SprintQualifying',
      'SprintShootout',
      'Sprint',
    ]) {
      if (race[name] !== undefined) {
        session(race[name]);
      }
    }
  }
  return value as SourceCalendarResponse;
}

export function parseResults(value: unknown): SourceResultsResponse {
  const data = object(object(value).MRData);
  numeric(data.total, true);
  numeric(data.limit, true, 1);
  const table = object(data.RaceTable);
  text(table.season);
  if (!/^[12]\d{3}$/.test(String(table.season))) {
    invalidResponse();
  }
  for (const entry of array(table.Races)) {
    const race = object(entry);
    numeric(race.round, true, 1);
    text(race.raceName);
    session(race);
    if (race.Results === undefined && race.SprintResults === undefined) {
      invalidResponse();
    }
    for (const field of ['Results', 'SprintResults']) {
      if (race[field] === undefined) {
        continue;
      }
      for (const entry of array(race[field])) {
        const result = object(entry);
        numeric(result.position, true, 1);
        numeric(result.points);
        driver(result.Driver, false);
        constructor(result.Constructor, false);
        if (result.FastestLap !== undefined) {
          const fastest = object(result.FastestLap);
          numeric(fastest.rank, true);
          if (fastest.Time !== undefined) {
            text(object(fastest.Time).time);
          }
        }
      }
    }
  }
  return value as SourceResultsResponse;
}
