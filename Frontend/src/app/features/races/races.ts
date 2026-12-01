import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { CatalogService } from '../../core/services/catalog.service';
import { Race } from '../../core/models/f1.model';
import { F1Service } from '../../core/services/f1.service';
import { PreferencesService } from '../../core/services/preferences.service';
import { RaceClock, raceCountdown } from '../../core/services/race-clock.service';

@Component({
  selector: 'app-races',
  standalone: true,
  templateUrl: './races.html',
  styleUrl: './races.css',
})
export class Races implements OnInit {
  private readonly f1Service = inject(F1Service);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly clock = inject(RaceClock);
  readonly preferences = inject(PreferencesService);
  readonly catalog = inject(CatalogService);

  readonly races = signal<Race[]>([]);
  readonly selectedRound = signal<number | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly brokenMap = signal<string | null>(null);
  readonly selectedRace = computed(() => {
    return (
      this.races().find((race) => race.round === this.selectedRound()) ??
      this.races().find((race) => race.status === 'next') ??
      this.races().at(-1) ??
      null
    );
  });
  readonly circuit = computed(
    () =>
      this.catalog.circuits().find((circuit) => circuit.id === this.selectedRace()?.circuitId) ??
      null,
  );
  readonly countdown = computed(() => raceCountdown(this.selectedRace(), this.clock.now()));

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((parameters) => {
      const round = Number(parameters.get('round'));
      this.selectedRound.set(round > 0 ? round : null);
    });
  }

  ngOnInit(): void {
    this.loadRaces();
  }

  loadRaces(): void {
    this.catalog.load();
    this.loading.set(true);
    this.error.set(null);
    this.f1Service
      .getRaces()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (races) => {
          this.races.set(races);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Não foi possível carregar o calendário. Tente novamente.');
          this.loading.set(false);
        },
      });
  }

  selectRace(round: number): void {
    this.selectedRound.set(round);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { round },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  formatDate(date: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
      timeZone: 'UTC',
    }).format(new Date(`${date}T12:00:00Z`));
  }

  formatSession(date: string, time: string | null): string {
    if (!time) {
      return `${this.formatDate(date)} · horário não informado`;
    }

    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: this.preferences.value().timeZone,
    }).format(new Date(`${date}T${time}`));
  }

  statusLabel(status: Race['status']): string {
    const labels = { completed: 'Concluída', next: 'Próxima etapa', upcoming: 'Em breve' };
    return labels[status];
  }
}
