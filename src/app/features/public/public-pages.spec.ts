import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { API_BASE_URL } from '../../core/api/api.tokens';
import { ExistingCatalogFacade } from '../../core/api/existing-catalog.facade';
import type { CatalogLoadState } from '../../core/api/existing-catalog.facade';
import type { CatalogDestination, CatalogTrip } from '../../core/api/existing-catalog.mapper';
import { DestinationDetailPage, PublicCatalogPage, TripDetailPage } from './public-pages';

describe('PublicCatalogPage API states', () => {
  const destinations = signal<CatalogLoadState<CatalogDestination>>({
    status: 'idle',
    data: [],
    error: null,
  });
  const facade = {
    destinations,
    trips: signal<CatalogLoadState<CatalogTrip>>({ status: 'idle', data: [], error: null }),
    loadDestinations: vi.fn(),
    loadTrips: vi.fn(),
    cancelDestinations: vi.fn(),
    cancelTrips: vi.fn(),
    retryDestinations: vi.fn(),
    retryTrips: vi.fn(),
  };

  beforeEach(() => {
    destinations.set({ status: 'idle', data: [], error: null });
    facade.loadDestinations.mockClear();
    facade.loadDestinations.mockImplementation(() => {
      destinations.set({ status: 'loading', data: [], error: null });
    });
    facade.retryDestinations.mockClear();
    facade.loadTrips.mockClear();
    facade.loadTrips.mockImplementation(() => {
      facade.trips.set({ status: 'loading', data: [], error: null });
    });
    facade.retryTrips.mockClear();

    TestBed.configureTestingModule({
      imports: [PublicCatalogPage],
      providers: [
        provideRouter([]),
        { provide: API_BASE_URL, useValue: 'https://api.example.test' },
        { provide: ExistingCatalogFacade, useValue: facade },
      ],
    });
  });

  it('shows a loading skeleton while destinations are being fetched', () => {
    const fixture = TestBed.createComponent(PublicCatalogPage);
    fixture.detectChanges();

    expect(facade.loadDestinations).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelector('[role="status"]')).not.toBeNull();
  });

  it('renders API destinations without the obsolete disconnected-catalog notice', () => {
    const fixture = TestBed.createComponent(PublicCatalogPage);
    fixture.detectChanges();
    destinations.set({
      status: 'loaded',
      data: [
        {
          slug: 'angkor-wat',
          name: 'Angkor Wat',
          nameKm: 'អង្គរវត្ត',
          province: 'Siem Reap',
          category: 'heritage',
          summary: 'A verified destination.',
          imageAsset: null,
          bestTimeToVisit: null,
          suggestedStay: null,
          gettingThere: null,
          entryInfo: null,
          highlights: [],
          travelTips: [],
          featured: true,
        },
      ],
      error: null,
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Angkor Wat');
    expect(fixture.nativeElement.textContent).not.toContain(
      'Live destination and trip listings will appear',
    );
  });

  it('keeps destination detail in a loading state while the API request is pending', () => {
    const fixture = TestBed.createComponent(DestinationDetailPage);
    fixture.componentRef.setInput('slug', 'not-yet-loaded');
    fixture.detectChanges();

    expect(facade.loadDestinations).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelector('[role="status"]')).not.toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('This page is not available yet.');
  });

  it('keeps trip detail in a loading state while the API request is pending', () => {
    const fixture = TestBed.createComponent(TripDetailPage);
    fixture.componentRef.setInput('slug', 'not-yet-loaded');
    fixture.detectChanges();

    expect(facade.loadTrips).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelector('[role="status"]')).not.toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('This page is not available yet.');
  });

  it('shows an accessible API error and retries the destination request', () => {
    const fixture = TestBed.createComponent(PublicCatalogPage);
    fixture.detectChanges();
    destinations.set({ status: 'error', data: [], error: null });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    fixture.nativeElement.querySelector('.catalog-error button')?.click();
    expect(facade.retryDestinations).toHaveBeenCalledOnce();
  });

  it('distinguishes an empty published catalog from a failed request', () => {
    const fixture = TestBed.createComponent(PublicCatalogPage);
    fixture.detectChanges();
    destinations.set({ status: 'empty', data: [], error: null });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No destinations are published yet');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });
});
