import { DEFAULT_CATALOG_SEASON, SEASON_CATALOGS, SeasonCatalog } from '../config/seasons';
import { AppError } from '../middlewares/error.middleware';

function listTeams(catalog: SeasonCatalog) {
  return Object.entries(catalog.teams).map(([id, metadata]) => ({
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

function listCircuits(catalog: SeasonCatalog) {
  return Object.entries(catalog.circuits).map(([id, details]) => ({ id, ...details }));
}

export function getCatalog(resource: string, id?: string, season = DEFAULT_CATALOG_SEASON) {
  if (!['teams', 'circuits'].includes(resource)) {
    throw new AppError('Catálogo não encontrado.', 404);
  }
  if (!/^[12]\d{3}$/.test(season)) {
    throw new AppError('Temporada inválida. Use um ano com quatro dígitos.', 400);
  }

  const catalog = Object.hasOwn(SEASON_CATALOGS, season) ? SEASON_CATALOGS[season] : undefined;

  if (!catalog) {
    throw new AppError(`Catálogo da temporada ${season} não disponível.`, 404);
  }

  const entries = resource === 'teams' ? listTeams(catalog) : listCircuits(catalog);
  const data = id ? entries.find((entry) => entry.id === id) : entries;

  if (!data) {
    throw new AppError('Cadastro não encontrado.', 404);
  }

  return {
    data,
    meta: {
      season,
      source: 'apexmetrics-editorial',
      description: `Cadastro próprio de ${season}; não representa dados ao vivo.`,
    },
  };
}
