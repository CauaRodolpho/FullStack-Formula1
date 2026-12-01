export interface StoredPreferences {
  userName?: string;
  userRole?: string;
  favoriteTeam?: string;
  favoriteDriver?: string;
  fontSize?: number;
  colorContrast?: number;
  timeZone?: 'America/Sao_Paulo' | 'UTC';
}

export const PREFERENCES_STORAGE_KEY = 'apexmetrics_settings';
export const PREFERENCES_CHANGED_EVENT = 'apex-preferences';

/** Use somente no navegador, após a renderização. Dados inválidos usam os padrões. */
export function readStoredPreferences(): StoredPreferences {
  try {
    const storedValue: unknown = JSON.parse(localStorage.getItem(PREFERENCES_STORAGE_KEY) || '{}');

    if (!storedValue || typeof storedValue !== 'object' || Array.isArray(storedValue)) {
      return {};
    }

    const preferences: StoredPreferences = {};
    const record = storedValue as Record<string, unknown>;
    const textFields = ['userName', 'userRole', 'favoriteTeam', 'favoriteDriver'] as const;

    for (const field of textFields) {
      if (typeof record[field] === 'string') {
        preferences[field] = record[field];
      }
    }

    if (typeof record['fontSize'] === 'number' && Number.isFinite(record['fontSize'])) {
      preferences.fontSize = Math.max(90, Math.min(120, record['fontSize']));
    }

    if (typeof record['colorContrast'] === 'number' && Number.isFinite(record['colorContrast'])) {
      preferences.colorContrast = record['colorContrast'];
    }

    if (record['timeZone'] === 'America/Sao_Paulo' || record['timeZone'] === 'UTC') {
      preferences.timeZone = record['timeZone'];
    }

    return preferences;
  } catch {
    // Armazenamento bloqueado ou corrompido não deve impedir a abertura do aplicativo.
    return {};
  }
}

export function applyDisplayPreferences(preferences: StoredPreferences): void {
  const fontSizePercentage = preferences.fontSize ?? 100;
  const fontSizeInPixels = (16 * fontSizePercentage) / 100;

  document.documentElement.style.fontSize = `${fontSizeInPixels}px`;
  document.documentElement.classList.toggle(
    'high-contrast',
    (preferences.colorContrast ?? 65) >= 80,
  );
}
