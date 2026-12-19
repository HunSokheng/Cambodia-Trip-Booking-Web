import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ApiError } from './api-error';
import { ExistingCatalogApi } from './existing-catalog-api.service';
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

const trip = {
  id: 'angkor-day-tour',
  destination_id: 'angkor-wat',
  title: 'Angkor day tour',
  summary: 'A published day tour.',
  image_asset: 'tour.jpg',
  price_per_person: 45,
  currency: 'USD',
  duration_label: '1 day',
  duration_days: 1,
  departure_point: 'Siem Reap',
  departure_time: '08:00',
  departure_weekdays: [1, 3, 5],
  max_group_size: 8,
  host_name: 'Local guide',
  host_bio: 'Licensed local guide',
  languages: ['English', 'Khmer'],
  included: ['Transport'],
  not_included: ['Meals'],
  itinerary: [{ time: '08:00', title: 'Hotel pickup', detail: 'Meet the guide.' }],
  is_popular: false,
  status: 'published',
};

describe('ExistingCatalogApi', () => {
  let catalog: ExistingCatalogApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ExistingCatalogApi,
        { provide: API_BASE_URL, useValue: 'https://staging-api.example.test' },
      ],
    });
    catalog = TestBed.inject(ExistingCatalogApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('validates and maps destination DTOs without inventing Khmer content', async () => {
    const result = firstValueFrom(catalog.getDestinations());
    http.expectOne('https://staging-api.example.test/v1/destinations').flush([destination]);

    await expect(result).resolves.toMatchObject([
      {
        slug: 'angkor-wat',
        name: 'Angkor Wat',
        nameKm: 'អង្គរវត្ត',
        category: 'heritage',
        summary: 'A verified description.',
        imageAsset: 'angkor.jpg',
      },
    ]);
  });

  it('validates and maps trip DTOs while preserving the backend price and currency', async () => {
    const result = firstValueFrom(catalog.getTrips());
    http.expectOne('https://staging-api.example.test/v1/trips').flush([trip]);

    await expect(result).resolves.toMatchObject([
      {
        slug: 'angkor-day-tour',
        destinationSlug: 'angkor-wat',
        pricePerPerson: 45,
        currency: 'USD',
        maxGroupSize: 8,
      },
    ]);
  });

  it('treats an empty backend array as a real empty catalog', async () => {
    const result = firstValueFrom(catalog.getDestinations());
    http.expectOne('https://staging-api.example.test/v1/destinations').flush([]);
    await expect(result).resolves.toEqual([]);
  });

  it('rejects malformed destination responses instead of trusting TypeScript types', async () => {
    const result = firstValueFrom(catalog.getDestinations());
    http
      .expectOne('https://staging-api.example.test/v1/destinations')
      .flush([{ ...destination, name: 42 }]);
    await expect(result).rejects.toBeInstanceOf(ApiError);
    await expect(result).rejects.toMatchObject({ status: 502, code: 'API_RESPONSE_INVALID' });
  });

  it('cancels an in-flight HTTP request when the consumer unsubscribes', () => {
    const subscription = catalog.getTrips().subscribe();
    const request = http.expectOne('https://staging-api.example.test/v1/trips');
    subscription.unsubscribe();
    expect(request.cancelled).toBe(true);
  });
});
