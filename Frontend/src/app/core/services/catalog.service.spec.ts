import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CatalogService } from './catalog.service';

describe('CatalogService', () => {
  it('shares the catalog across consumers', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const service = TestBed.inject(CatalogService);
    const http = TestBed.inject(HttpTestingController);

    service.load();
    service.load();
    http
      .expectOne('/api/v1/teams')
      .flush({ data: [{ id: 'ferrari', logo: '/teams/ferrari.webp' }] });
    http.expectOne('/api/v1/circuits').flush({ data: [] });
    expect(service.teams()[0].logo).toBe('/teams/ferrari.webp');
    expect(service.error()).toBeNull();
    http.verify();
  });
});
