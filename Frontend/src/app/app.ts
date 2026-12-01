import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  applyDisplayPreferences,
  readStoredPreferences,
} from './core/services/preferences-storage';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Sidebar } from './shared/components/sidebar/sidebar';
import { Header } from './shared/components/header/header';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Sidebar, Header],
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private previousPath = this.router.url.split('?')[0];
  readonly isLanding = signal(this.previousPath === '/');

  constructor() {
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.isLanding.set(event.urlAfterRedirects.split('?')[0].split('#')[0] === '/');
      }
    });
    afterNextRender(() => {
      applyDisplayPreferences(readStoredPreferences());
      this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.focusMainContent(event.urlAfterRedirects);
        }
      });
    });
  }

  private focusMainContent(url: string): void {
    const path = url.split('?')[0];

    if (path === this.previousPath) {
      return;
    }

    this.previousPath = path;
    document.getElementById('main-content')?.focus({ preventScroll: true });
    document.querySelector('.workspace-content')?.scrollTo({ top: 0 });
  }
}
