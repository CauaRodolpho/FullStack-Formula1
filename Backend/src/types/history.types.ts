export interface SourceResult {
  position: string;
  points: string;
  Driver: { driverId: string; code?: string; givenName: string; familyName: string };
  Constructor: { constructorId: string; name: string };
  FastestLap?: { rank: string; Time?: { time: string } };
}

export interface SourceResultRace {
  round: string;
  raceName: string;
  date: string;
  Results?: SourceResult[];
  SprintResults?: SourceResult[];
}

export interface SourceResultsResponse {
  MRData: {
    total: string;
    limit: string;
    RaceTable: { season: string; Races: SourceResultRace[] };
  };
}

export interface PointsSeriesDTO {
  id: string;
  name: string;
  color: string;
  points: number[];
}

export interface DriverHistoryDTO extends PointsSeriesDTO {
  roundPoints: number[];
  wins: number;
  podiums: number;
  raceResults: number;
}

export interface HistoryDTO {
  season: string;
  rounds: { round: number; raceName: string; date: string }[];
  drivers: PointsSeriesDTO[];
  driverDetails: DriverHistoryDTO[];
  constructors: PointsSeriesDTO[];
  podiums: { driverId: string; name: string; count: number; color: string }[];
  latestFastestLap: { driver: string; race: string; time: string } | null;
  includesSprints: boolean;
  updatedAt: string;
}
