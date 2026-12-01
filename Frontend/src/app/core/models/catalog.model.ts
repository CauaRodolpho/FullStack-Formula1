export interface CatalogTeam {
  id: string;
  color: string;
  base: string;
  chassis: string;
  powerUnit: string;
  principal: string;
  worldTitles: number;
  logo: string;
  car: string;
}

export interface CatalogCircuit {
  id: string;
  image: string;
  length: string | null;
  laps: string | null;
  lapRecord: string | null;
  source: string;
}

export interface CatalogResponse<T> {
  data: T;
  meta: { season: string; source: string; description: string };
}
