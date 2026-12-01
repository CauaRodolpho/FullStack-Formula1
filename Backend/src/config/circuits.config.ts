import { CIRCUITS_2026 } from './seasons/2026/circuits';

export interface CircuitDetails {
  image: string;
  length: string | null;
  laps: string | null;
  lapRecord: string | null;
  source: string;
}

export const CIRCUITS = CIRCUITS_2026;
