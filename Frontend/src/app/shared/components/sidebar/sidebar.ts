import { Component, afterNextRender, DestroyRef, inject, signal } from '@angular/core';
import {
  PREFERENCES_CHANGED_EVENT,
  readStoredPreferences,
} from '../../../core/services/preferences-storage';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChevronLeft,
  lucideChevronRight,
  lucideLayoutDashboard,
  lucideFlagTriangleRight,
  lucideUsers,
  lucideCalendarDays,
  lucideChartNoAxesCombined,
  lucideSettings,
} from '@ng-icons/lucide';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgIcon],
  viewProviders: [
    provideIcons({
      lucideChevronLeft,
      lucideChevronRight,
      lucideLayoutDashboard,
      lucideFlagTriangleRight,
      lucideUsers,
      lucideCalendarDays,
      lucideChartNoAxesCombined,
      lucideSettings,
    }),
  ],
  templateUrl: './sidebar.html',
})
export class Sidebar {
  private readonly destroyRef = inject(DestroyRef);

  readonly userName = signal('Cauã Rodolpho');
  readonly userRole = signal('Developer');
  isCollapsed = false;

  constructor() {
    afterNextRender(() => {
      const reloadProfile = () => this.loadProfile();

      this.loadProfile();
      window.addEventListener(PREFERENCES_CHANGED_EVENT, reloadProfile);
      this.destroyRef.onDestroy(() => {
        window.removeEventListener(PREFERENCES_CHANGED_EVENT, reloadProfile);
      });
    });
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  skipToContent(event: Event): void {
    event.preventDefault();
    document.getElementById('main-content')?.focus();
  }

  private loadProfile(): void {
    const preferences = readStoredPreferences();

    this.userName.set(preferences.userName || 'Cauã Rodolpho');
    this.userRole.set(preferences.userRole || 'Developer');
  }
}
