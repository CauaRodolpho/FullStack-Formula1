import { InjectionToken } from '@angular/core';

/** Pode ser substituído na injeção de dependências para uma API em outro domínio. */
export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => '/api/v1',
});
