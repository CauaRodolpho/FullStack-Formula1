import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { vi } from 'vitest';
import { App } from './app';
import { Landing } from './features/landing/landing';

@Component({
  standalone: true,
  template: '<h1>Painel de teste</h1>',
})
class DashboardTestPage {}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([
          { path: '', component: Landing },
          { path: 'dashboard', component: DashboardTestPage },
        ]),
        provideHttpClient(),
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should expose the main content navigation target', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('main')?.id).toBe('main-content');
  });

  it('keeps the landing independent and restores the dashboard navigation when entering the panel', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const workspace = compiled.querySelector<HTMLElement>('.workspace-content');

    // JSDOM does not implement element scrolling, which navigation resets in the browser.
    if (workspace) {
      workspace.scrollTo = vi.fn();
    }

    await router.navigateByUrl('/');
    await fixture.whenStable();

    expect(compiled.querySelector('app-landing')).not.toBeNull();
    expect(compiled.querySelector('app-sidebar')).toBeNull();
    expect(compiled.querySelector('app-header')).toBeNull();

    await router.navigateByUrl('/dashboard');
    await fixture.whenStable();

    expect(compiled.querySelector('app-landing')).toBeNull();
    expect(compiled.querySelector('app-sidebar')).not.toBeNull();
    expect(compiled.querySelector('app-header')).not.toBeNull();
    expect(compiled.querySelector('main h1')?.textContent).toBe('Painel de teste');

    await router.navigateByUrl('/');
    await fixture.whenStable();

    expect(compiled.querySelector('app-landing')).not.toBeNull();
    expect(compiled.querySelector('app-sidebar')).toBeNull();
  });
});
