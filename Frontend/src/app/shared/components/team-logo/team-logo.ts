import { Component, computed, inject, input, signal } from '@angular/core';
import { CatalogService } from '../../../core/services/catalog.service';

@Component({
  selector: 'app-team-logo',
  standalone: true,
  templateUrl: './team-logo.html',
  styleUrl: './team-logo.css',
})
export class TeamLogo {
  private readonly catalog = inject(CatalogService);
  readonly teamId = input.required<string>();
  readonly name = input.required<string>();
  readonly failedSource = signal<string | null>(null);
  readonly logoUrl = computed(
    () => this.catalog.teams().find((team) => team.id === this.teamId())?.logo ?? null,
  );

  constructor() {
    this.catalog.load();
  }
}
