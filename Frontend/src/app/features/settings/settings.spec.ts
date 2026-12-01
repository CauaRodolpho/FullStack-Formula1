import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { F1Service } from '../../core/services/f1.service';
import { PREFERENCES_STORAGE_KEY } from '../../core/services/preferences-storage';
import { Settings } from './settings';

describe('Settings page', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Settings],
      providers: [
        provideHttpClient(),
        {
          provide: F1Service,
          useValue: {
            getConstructors: () => of([]),
            getDrivers: () => of([]),
          },
        },
      ],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem(PREFERENCES_STORAGE_KEY);
    document.documentElement.style.fontSize = '';
    document.documentElement.classList.remove('high-contrast');
  });

  it('saves and applies supported reading preferences', async () => {
    const fixture = TestBed.createComponent(Settings);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.fontSize.set(110);
    fixture.componentInstance.colorContrast.set(100);
    fixture.componentInstance.timeZone.set('UTC');
    fixture.componentInstance.saveSettings(new Event('submit'));

    const saved = JSON.parse(localStorage.getItem(PREFERENCES_STORAGE_KEY) ?? '{}');
    expect(saved.timeZone).toBe('UTC');
    expect(saved.fontSize).toBe(110);
    expect(document.documentElement.classList.contains('high-contrast')).toBe(true);
  });

  it('reports a blocked save rather than announcing success', async () => {
    const fixture = TestBed.createComponent(Settings);
    fixture.detectChanges();
    await fixture.whenStable();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });
    fixture.componentInstance.saveSettings(new Event('submit'));

    expect(fixture.componentInstance.saveError()).toBe(true);
    expect(fixture.componentInstance.statusMessage()).toContain('Não foi possível salvar');
  });
});
