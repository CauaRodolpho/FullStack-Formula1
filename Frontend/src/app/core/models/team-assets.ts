const AVAILABLE_TEAMS = new Set([
  'alpine',
  'aston_martin',
  'audi',
  'cadillac',
  'ferrari',
  'haas',
  'mclaren',
  'mercedes',
  'rb',
  'red_bull',
  'williams',
]);

/** Arquivos locais da temporada 2026, com origem registrada em asset-sources.json. */
export function getTeamAsset(teamId: string, kind: 'logo' | 'car'): string | null {
  if (!AVAILABLE_TEAMS.has(teamId)) {
    return null;
  }

  const directory = kind === 'logo' ? 'teams' : 'cars';

  return `/${directory}/${teamId}.webp`;
}
