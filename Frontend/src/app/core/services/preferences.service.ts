import { Injectable, afterNextRender, inject, DestroyRef, signal } from '@angular/core';
import { PREFERENCES_CHANGED_EVENT, readStoredPreferences } from './preferences-storage';

@Injectable({ providedIn: 'root' })
export class PreferencesService {
  private readonly destroyRef = inject(DestroyRef);

  readonly value = signal({
    favoriteTeam: 'Red Bull Racing',
    favoriteDriver: 'Max Verstappen',
    timeZone: 'America/Sao_Paulo',
  });

  constructor() {
    afterNextRender(() => {
      const reloadPreferences = () => this.loadPreferences();

      this.loadPreferences();
      window.addEventListener(PREFERENCES_CHANGED_EVENT, reloadPreferences);
      this.destroyRef.onDestroy(() => {
        window.removeEventListener(PREFERENCES_CHANGED_EVENT, reloadPreferences);
      });
    });
  }

  private loadPreferences(): void {
    const preferences = readStoredPreferences();

    this.value.set({
      favoriteTeam: preferences.favoriteTeam || 'Red Bull Racing',
      favoriteDriver: preferences.favoriteDriver || 'Max Verstappen',
      timeZone: preferences.timeZone || 'America/Sao_Paulo',
    });
  }
}
