import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CatalogService } from './catalog.service';

describe('CatalogService', () => {
  let service: CatalogService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CatalogService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('shares pending and completed catalog requests across consumers', () => {
    service.load();
    service.load();
    http
      .expectOne('/api/v1/teams')
      .flush({ data: [{ id: 'ferrari', logo: '/teams/ferrari.webp' }] });
    http.expectOne('/api/v1/circuits').flush({ data: [] });
    expect(service.teams()[0].logo).toBe('/teams/ferrari.webp');
    expect(service.error()).toBeNull();
    service.load();
    http.expectNone('/api/v1/teams');
    http.expectNone('/api/v1/circuits');
  });

  it('keeps teams available when circuits fail and retries only the failed resource', () => {
    service.load();
    http.expectOne('/api/v1/teams').flush({ data: [{ id: 'ferrari' }] });
    http.expectOne('/api/v1/circuits').flush('Unavailable', {
      status: 503,
      statusText: 'Service Unavailable',
    });

    expect(service.teams()[0].id).toBe('ferrari');
    expect(service.teamsError()).toBeNull();
    expect(service.circuitsError()).not.toBeNull();

    service.load();
    http.expectNone('/api/v1/teams');
    http.expectOne('/api/v1/circuits').flush({ data: [{ id: 'interlagos' }] });

    expect(service.circuits()[0].id).toBe('interlagos');
    expect(service.error()).toBeNull();
  });

  it('keeps circuits available when the teams response has an invalid shape', () => {
    service.load();
    http.expectOne('/api/v1/teams').flush({ data: null });
    http.expectOne('/api/v1/circuits').flush({ data: [{ id: 'interlagos' }] });

    expect(service.teams()).toEqual([]);
    expect(service.circuits()[0].id).toBe('interlagos');
    expect(service.teamsError()).not.toBeNull();
    expect(service.circuitsError()).toBeNull();

    service.load();
    http.expectNone('/api/v1/circuits');
    http.expectOne('/api/v1/teams').flush({ data: [{ id: 'mercedes' }] });

    expect(service.teams()[0].id).toBe('mercedes');
    expect(service.error()).toBeNull();
  });
});
