export interface PointsSeries {
  id: string;
  name: string;
  color: string;
  points: number[];
}

export interface SeasonHistory {
  season: string;
  rounds: { round: number; raceName: string; date: string }[];
  drivers: PointsSeries[];
  constructors: PointsSeries[];
  podiums: { driverId: string; name: string; count: number; color: string }[];
  latestFastestLap: { driver: string; race: string; time: string } | null;
  includesSprints: boolean;
  updatedAt: string;
}
