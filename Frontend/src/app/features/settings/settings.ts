import { Component, DestroyRef, OnInit, afterNextRender, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, timeout } from 'rxjs';
import { ConstructorStanding, DriverStanding } from '../../core/models/f1.model';
import { API_URL } from '../../core/services/api-config';
import { F1Service } from '../../core/services/f1.service';
import {
  applyDisplayPreferences,
  readStoredPreferences,
  PREFERENCES_STORAGE_KEY,
  PREFERENCES_CHANGED_EVENT,
} from '../../core/services/preferences-storage';

@Component({
  selector: 'app-settings',
  standalone: true,
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly f1Service = inject(F1Service);
  private readonly destroyRef = inject(DestroyRef);
  private readonly apiUrl = inject(API_URL);
  private messageTimer: ReturnType<typeof setTimeout> | null = null;

  readonly userName = signal('Cauã Rodolpho');
  readonly userRole = signal('Developer');
  readonly fontSize = signal(100);
  readonly colorContrast = signal(65);
  readonly timeZone = signal<'America/Sao_Paulo' | 'UTC'>('America/Sao_Paulo');
  readonly favoriteTeam = signal('Red Bull Racing');
  readonly favoriteDriver = signal('Max Verstappen');
  readonly teams = signal<ConstructorStanding[]>([]);
  readonly drivers = signal<DriverStanding[]>([]);
  readonly optionsError = signal(false);
  readonly checking = signal(false);
  readonly apiConnected = signal<boolean | null>(null);
  readonly apiLatency = signal<number | null>(null);
  readonly statusMessage = signal('');
  readonly saveError = signal(false);

  constructor() {
    afterNextRender(() => {
      const preferences = readStoredPreferences();
      this.userName.set(preferences.userName || this.userName());
      this.userRole.set(preferences.userRole || this.userRole());
      this.fontSize.set(preferences.fontSize ?? 100);
      this.colorContrast.set(preferences.colorContrast ?? 65);
      this.timeZone.set(preferences.timeZone ?? 'America/Sao_Paulo');
      this.favoriteTeam.set(preferences.favoriteTeam || this.favoriteTeam());
      this.favoriteDriver.set(preferences.favoriteDriver || this.favoriteDriver());
    });
    this.destroyRef.onDestroy(() => {
      if (this.messageTimer) {
        clearTimeout(this.messageTimer);
      }
    });
  }

  ngOnInit(): void {
    this.loadOptions();
  }

  loadOptions(): void {
    this.optionsError.set(false);
    forkJoin({ teams: this.f1Service.getConstructors(), drivers: this.f1Service.getDrivers() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ teams, drivers }) => {
          this.teams.set(teams);
          this.drivers.set(drivers);
        },
        error: () => this.optionsError.set(true),
      });
  }

  testConnection(): void {
    if (this.checking()) {
      return;
    }

    this.checking.set(true);
    const startedAt = performance.now();
    this.http
      .get(`${this.apiUrl}/health`)
      .pipe(timeout(12000), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.apiConnected.set(true);
          this.apiLatency.set(Math.round(performance.now() - startedAt));
          this.checking.set(false);
        },
        error: () => {
          this.apiConnected.set(false);
          this.apiLatency.set(null);
          this.checking.set(false);
        },
      });
  }

  saveSettings(event: Event): void {
    event.preventDefault();
    this.saveError.set(false);
    const preferences = {
      userName: this.userName().trim() || 'Visitante',
      userRole: this.userRole().trim(),
      fontSize: this.fontSize(),
      colorContrast: this.colorContrast(),
      timeZone: this.timeZone(),
      favoriteTeam: this.favoriteTeam(),
      favoriteDriver: this.favoriteDriver(),
    };

    try {
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
      applyDisplayPreferences(preferences);
      window.dispatchEvent(new Event(PREFERENCES_CHANGED_EVENT));
      this.statusMessage.set('Preferências salvas neste navegador.');
    } catch {
      this.saveError.set(true);
      this.statusMessage.set('O navegador bloqueou o armazenamento. Não foi possível salvar.');
    }

    if (this.messageTimer) {
      clearTimeout(this.messageTimer);
    }

    this.messageTimer = setTimeout(() => this.statusMessage.set(''), 5000);
  }

  restoreDefaults(): void {
    this.fontSize.set(100);
    this.colorContrast.set(65);
    this.timeZone.set('America/Sao_Paulo');
    this.statusMessage.set('Padrões de leitura restaurados. Salve para aplicar.');
  }
}
