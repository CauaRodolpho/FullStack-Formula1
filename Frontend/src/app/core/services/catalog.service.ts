import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { map, timeout } from 'rxjs';
import { CatalogCircuit, CatalogResponse, CatalogTeam } from '../models/catalog.model';
import { API_URL } from './api-config';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);
  private teamsLoading = false;
  private teamsLoaded = false;
  private circuitsLoading = false;
  private circuitsLoaded = false;

  readonly teams = signal<CatalogTeam[]>([]);
  readonly circuits = signal<CatalogCircuit[]>([]);
  readonly teamsError = signal<string | null>(null);
  readonly circuitsError = signal<string | null>(null);
  readonly error = computed(() => {
    const messages = [this.teamsError(), this.circuitsError()].filter(Boolean);
    return messages.length ? messages.join(' ') : null;
  });

  load(): void {
    this.loadTeams();
    this.loadCircuits();
  }

  private loadTeams(): void {
    if (this.teamsLoading || this.teamsLoaded) {
      return;
    }

    this.teamsLoading = true;
    this.teamsError.set(null);
    this.http
      .get<CatalogResponse<CatalogTeam[]>>(`${this.apiUrl}/teams`)
      .pipe(
        timeout(15000),
        map((response) => {
          if (!Array.isArray(response?.data)) {
            throw new Error('Formato inválido do catálogo de equipes.');
          }
          return response.data;
        }),
      )
      .subscribe({
        next: (teams) => {
          this.teams.set(teams);
          this.teamsLoaded = true;
          this.teamsLoading = false;
          this.teamsError.set(null);
        },
        error: () => {
          this.teamsLoading = false;
          this.teamsError.set('O catálogo de equipes e imagens está indisponível.');
        },
      });
  }

  private loadCircuits(): void {
    if (this.circuitsLoading || this.circuitsLoaded) {
      return;
    }

    this.circuitsLoading = true;
    this.circuitsError.set(null);
    this.http
      .get<CatalogResponse<CatalogCircuit[]>>(`${this.apiUrl}/circuits`)
      .pipe(
        timeout(15000),
        map((response) => {
          if (!Array.isArray(response?.data)) {
            throw new Error('Formato inválido do catálogo de circuitos.');
          }
          return response.data;
        }),
      )
      .subscribe({
        next: (circuits) => {
          this.circuits.set(circuits);
          this.circuitsLoaded = true;
          this.circuitsLoading = false;
          this.circuitsError.set(null);
        },
        error: () => {
          this.circuitsLoading = false;
          this.circuitsError.set('O catálogo de circuitos está indisponível.');
        },
      });
  }
}
