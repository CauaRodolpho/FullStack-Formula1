import { afterEach, describe, expect, it, vi } from 'vitest';
import { PREFERENCES_STORAGE_KEY, readStoredPreferences } from './preferences-storage';

describe('readStoredPreferences', () => {
  afterEach(() => {
    localStorage.removeItem(PREFERENCES_STORAGE_KEY);
    vi.restoreAllMocks();
  });

  it('recovers from malformed preferences without blocking startup', () => {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, '{invalid');

    expect(readStoredPreferences()).toEqual({});
  });

  it('validates stored types and limits the font size', () => {
    localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({
        userName: 'Ana',
        fontSize: 300,
        colorContrast: 'invalid',
        refreshRate: '1s',
        favoriteTeam: { name: 'Ferrari' },
      }),
    );

    expect(readStoredPreferences()).toEqual({ userName: 'Ana', fontSize: 120 });
  });

  it('uses defaults when browser storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    expect(readStoredPreferences()).toEqual({});
  });
});
