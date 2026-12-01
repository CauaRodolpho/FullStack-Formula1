import { Component, computed, input, signal } from '@angular/core';
import { getTeamAsset } from '../../../core/models/team-assets';

@Component({
  selector: 'app-team-logo',
  standalone: true,
  templateUrl: './team-logo.html',
  styleUrl: './team-logo.css',
})
export class TeamLogo {
  readonly teamId = input.required<string>();
  readonly name = input.required<string>();
  readonly failedSource = signal<string | null>(null);
  readonly logoUrl = computed(() => getTeamAsset(this.teamId(), 'logo'));
}
