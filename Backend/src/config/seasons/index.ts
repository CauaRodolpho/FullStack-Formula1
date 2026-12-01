import type { CircuitDetails } from '../circuits.config';
import type { TeamMetadata } from '../teams.config';
import { CIRCUITS_2026 } from './2026/circuits';
import { TEAMS_2026 } from './2026/teams';

export interface SeasonCatalog {
  teams: Record<string, TeamMetadata>;
  circuits: Record<string, CircuitDetails>;
}

// O padrão é explícito: mudar o ano do calendário não transforma dados de 2026 em 2027.
export const DEFAULT_CATALOG_SEASON = '2026';

export const SEASON_CATALOGS: Record<string, SeasonCatalog> = {
  '2026': {
    // O alias histórico Sauber permanece no adaptador legado, fora do catálogo de 2026.
    teams: Object.fromEntries(Object.entries(TEAMS_2026).filter(([id]) => id !== 'sauber')),
    circuits: CIRCUITS_2026,
  },
};
