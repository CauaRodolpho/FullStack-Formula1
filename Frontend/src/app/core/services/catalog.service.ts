import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { forkJoin, timeout } from 'rxjs';
import { CatalogCircuit, CatalogResponse, CatalogTeam } from '../models/catalog.model';
import { API_URL } from './api-config';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);
  private loading = false;
  private loaded = false;

  readonly teams = signal<CatalogTeam[]>([]);
  readonly circuits = signal<CatalogCircuit[]>([]);
  readonly error = signal<string | null>(null);

  load(): void {
    if (this.loading || this.loaded) {
      return;
    }

    this.loading = true;
    this.error.set(null);
    forkJoin({
      teams: this.http.get<CatalogResponse<CatalogTeam[]>>(`${this.apiUrl}/teams`),
      circuits: this.http.get<CatalogResponse<CatalogCircuit[]>>(`${this.apiUrl}/circuits`),
    })
      .pipe(timeout(15000))
      .subscribe({
        next: (catalog) => {
          this.teams.set(catalog.teams.data);
          this.circuits.set(catalog.circuits.data);
          this.loaded = true;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error.set('O catálogo de imagens e circuitos está indisponível.');
        },
      });
  }
}
