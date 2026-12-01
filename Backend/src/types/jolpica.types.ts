import { SourceRace } from '../services/race-mapper';

export interface SourceConstructor {
  constructorId: string;
  name: string;
  nationality: string;
}

export interface SourceDriverStanding {
  position: string;
  points: string;
  wins: string;
  Driver: {
    driverId: string;
    code?: string;
    givenName: string;
    familyName: string;
    permanentNumber?: string;
    nationality: string;
    dateOfBirth?: string;
  };
  Constructors: SourceConstructor[];
}

export interface SourceConstructorStanding {
  position: string;
  points: string;
  wins: string;
  Constructor: SourceConstructor;
}

export interface SourceStandingsResponse {
  MRData: {
    StandingsTable: {
      StandingsLists: {
        DriverStandings?: SourceDriverStanding[];
        ConstructorStandings?: SourceConstructorStanding[];
      }[];
    };
  };
}

export interface SourceCalendarResponse {
  MRData: { RaceTable: { Races: SourceRace[] } };
}
