import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { apiErrorInterceptor } from './api-error.interceptor';
import { ExistingCatalogFacade } from './existing-catalog.facade';
import { API_BASE_URL } from './api.tokens';

const destination = {
  id: 'angkor-wat',
  name: 'Angkor Wat',
  khmer_name: 'អង្គរវត្ត',
  province: 'Siem Reap',
  category: 'temples',
  tagline: 'Temple heritage',
  description: 'A verified description.',
  image_asset: 'angkor.jpg',
  best_time_to_visit: 'November to March',
  suggested_stay: '2 days',
  getting_there: 'By road',
  entry_info: 'Ticket required',
  highlights: ['Temple architecture'],
  travel_tips: ['Bring water'],
  is_featured: true,
  is_published: true,
};

describe('ExistingCatalogFacade', () => {
  let facade: ExistingCatalogFacade;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        ExistingCatalogFacade,
        { provide: API_BASE_URL, useValue: 'https://staging-api.example.test' },
      ],
    });
    facade = TestBed.inject(ExistingCatalogFacade);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('exposes loading then empty states for an empty API catalog', () => {
    facade.loadDestinations();
    expect(facade.destinations().status).toBe('loading');

    http.expectOne('https://staging-api.example.test/v1/destinations').flush([]);

    expect(facade.destinations()).toMatchObject({
      status: 'empty',
      data: [],
      error: null,
    });
  });

  it('exposes loaded data and supports a retry after an API failure', () => {
    facade.loadDestinations();
    http
      .expectOne('https://staging-api.example.test/v1/destinations')
      .flush({ error: 'Request unsuccessful' }, { status: 503, statusText: 'Service Unavailable' });

    expect(facade.destinations().status).toBe('error');
    expect(facade.destinations().error?.status).toBe(503);

    facade.retryDestinations();
    expect(facade.destinations().status).toBe('loading');
    http.expectOne('https://staging-api.example.test/v1/destinations').flush([destination]);

    expect(facade.destinations()).toMatchObject({
      status: 'loaded',
      data: [{ slug: 'angkor-wat', name: 'Angkor Wat' }],
      error: null,
    });
  });

  it('cancels an in-flight catalog request and returns to idle', () => {
    facade.loadDestinations();
    const request = http.expectOne('https://staging-api.example.test/v1/destinations');

    facade.cancelDestinations();

    expect(request.cancelled).toBe(true);
    expect(facade.destinations().status).toBe('idle');
  });

  it('keeps trip loading and empty state independent from destinations', () => {
    facade.loadTrips();
    expect(facade.trips().status).toBe('loading');
    expect(facade.destinations().status).toBe('idle');

    http.expectOne('https://staging-api.example.test/v1/trips').flush([]);
    expect(facade.trips().status).toBe('empty');
  });
});
