import { InjectionToken } from '@angular/core';

/** Override this provider for a separately hosted API. Default uses same-origin proxy. */
export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => '/api/v1',
});
