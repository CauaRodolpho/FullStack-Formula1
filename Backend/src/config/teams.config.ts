import { TEAMS_2026 } from './seasons/2026/teams';

export interface TeamMetadata {
  color: string;
  base: string;
  chassis: string;
  powerUnit: string;
  principal: string;
  worldTitles: number;
  carImage: string;
}

export const TEAMS_METADATA = TEAMS_2026;

export function getTeamMetadata(constructorId: string): TeamMetadata {
  return (
    (Object.hasOwn(TEAMS_METADATA, constructorId) ? TEAMS_METADATA[constructorId] : undefined) ?? {
      color: '#94A3B8',
      base: 'Unknown',
      chassis: 'F1-26',
      powerUnit: 'Unknown',
      principal: 'Team Principal',
      worldTitles: 0,
      carImage: '/cars/default.webp',
    }
  );
}
