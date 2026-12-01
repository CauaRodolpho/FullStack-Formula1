import { CIRCUITS } from '../config/circuits.config';
import { TEAMS_METADATA } from '../config/teams.config';
import { AppError } from '../middlewares/error.middleware';

const season = '2026';

function listTeams() {
  // Sauber permanece no cadastro antigo para compatibilidade histórica, fora do grid de 2026.
  return Object.entries(TEAMS_METADATA)
    .filter(([id]) => id !== 'sauber')
    .map(([id, metadata]) => ({
      id,
      color: metadata.color,
      base: metadata.base,
      chassis: metadata.chassis,
      powerUnit: metadata.powerUnit,
      principal: metadata.principal,
      worldTitles: metadata.worldTitles,
      logo: `/teams/${id}.webp`,
      car: metadata.carImage,
    }));
}

function listCircuits() {
  return Object.entries(CIRCUITS).map(([id, details]) => ({ id, ...details }));
}

export function getCatalog(resource: string, id?: string) {
  if (!['teams', 'circuits'].includes(resource)) {
    throw new AppError('Catálogo não encontrado.', 404);
  }
  const entries = resource === 'teams' ? listTeams() : listCircuits();
  const data = id ? entries.find((entry) => entry.id === id) : entries;

  if (!data) {
    throw new AppError('Cadastro não encontrado.', 404);
  }

  return {
    data,
    meta: {
      season,
      source: 'apexmetrics-editorial',
      description: 'Cadastro próprio de 2026; não representa dados ao vivo.',
    },
  };
}
