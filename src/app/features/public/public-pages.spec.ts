import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { API_BASE_URL } from '../../core/api/api.tokens';
import { PortalApiService } from '../../core/api/portal-api.service';
import { AuthSessionStore } from '../../core/auth/auth-session.store';
import { ExistingCatalogFacade } from '../../core/api/existing-catalog.facade';
import type { CatalogLoadState } from '../../core/api/existing-catalog.facade';
import type { CatalogDestination, CatalogTrip } from '../../core/api/existing-catalog.mapper';
import {
  DestinationDetailPage,
  PublicCatalogPage,
  PublicContentPage,
  TripDetailPage,
} from './public-pages';

// prettier-ignore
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
    facade.trips.set({ status: 'idle', data: [], error: null });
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

  it('sorts published destinations by name without mutating the API data', () => {
    const fixture = TestBed.createComponent(PublicCatalogPage);
    fixture.detectChanges();
    const records: CatalogDestination[] = [
      {
        slug: 'koh-rong',
        name: 'Koh Rong',
        nameKm: 'កោះរ៉ុង',
        province: 'Preah Sihanouk',
        category: 'island',
        summary: 'Island destination.',
        imageAsset: null,
        bestTimeToVisit: null,
        suggestedStay: null,
        gettingThere: null,
        entryInfo: null,
        highlights: [],
        travelTips: [],
        featured: false,
      },
      {
        slug: 'angkor-wat',
        name: 'Angkor Wat',
        nameKm: 'អង្គរវត្ត',
        province: 'Siem Reap',
        category: 'heritage',
        summary: 'Heritage destination.',
        imageAsset: null,
        bestTimeToVisit: null,
        suggestedStay: null,
        gettingThere: null,
        entryInfo: null,
        highlights: [],
        travelTips: [],
        featured: true,
      },
    ];
    destinations.set({ status: 'loaded', data: records, error: null });
    fixture.detectChanges();

    const sort = fixture.nativeElement.querySelector(
      'select[aria-label="Sort by"]',
    ) as HTMLSelectElement | null;
    expect(sort).not.toBeNull();
    sort!.value = 'name-asc';
    sort!.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const names = Array.from(
      fixture.nativeElement.querySelectorAll('.card-grid h2'),
      (heading: Element) => heading.textContent?.trim(),
    );
    expect(names).toEqual(['Angkor Wat', 'Koh Rong']);
    expect(records.map((record) => record.name)).toEqual(['Koh Rong', 'Angkor Wat']);
    fixture.destroy();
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

  it('renders a page-level heading when the requested trip is not published', () => {
    const fixture = TestBed.createComponent(TripDetailPage);
    fixture.componentRef.setInput('slug', 'unpublished-trip');
    fixture.detectChanges();

    facade.trips.set({ status: 'empty', data: [], error: null });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain(
      'This page is not available yet.',
    );
    expect(fixture.nativeElement.querySelector('[role="status"]')).not.toBeNull();
    fixture.destroy();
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

  // prettier-ignore
  it('syncs a changed search query when the catalog route is reused', () => {
    const fixture = TestBed.createComponent(PublicCatalogPage);
    fixture.componentRef.setInput('q', 'Koh Rong');
    fixture.detectChanges();

    const search = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;
    expect(search.value).toBe('Koh Rong');

    fixture.componentRef.setInput('q', 'Angkor');
    fixture.detectChanges();
    expect(search.value).toBe('Angkor');
    fixture.destroy();
  });

  // prettier-ignore
  it('updates destination detail and resets image fallback when the slug changes', () => {
    destinations.set({
      status: 'loaded',
      data: [
        {
          slug: 'angkor-wat',
          name: 'Angkor Wat',
          nameKm: 'អង្គរវត្ត',
          province: 'Siem Reap',
          category: 'heritage',
          summary: 'Angkor summary',
          imageAsset: 'https://images.example.test/angkor.jpg',
          bestTimeToVisit: null,
          suggestedStay: null,
          gettingThere: null,
          entryInfo: null,
          highlights: [],
          travelTips: [],
          featured: true,
        },
        {
          slug: 'koh-rong',
          name: 'Koh Rong',
          nameKm: 'កោះរ៉ុង',
          province: 'Preah Sihanouk',
          category: 'island',
          summary: 'Island summary',
          imageAsset: 'https://images.example.test/koh-rong.jpg',
          bestTimeToVisit: null,
          suggestedStay: null,
          gettingThere: null,
          entryInfo: null,
          highlights: [],
          travelTips: [],
          featured: false,
        },
      ],
      error: null,
    });

    facade.loadDestinations.mockImplementationOnce(() => {});
    const fixture = TestBed.createComponent(DestinationDetailPage);
    fixture.componentRef.setInput('slug', 'angkor-wat');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Angkor Wat');

    const image = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    image.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('.image-fallback'),
    ).not.toBeNull();
    expect(fixture.nativeElement.querySelector('img')).toBeNull();

    fixture.componentRef.setInput('slug', 'koh-rong');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Koh Rong');
    const updatedImage = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(updatedImage.hidden).toBe(false);
    expect(updatedImage.getAttribute('src')).toContain('koh-rong.jpg');
    fixture.destroy();
  });

  // prettier-ignore
  it('updates trip detail and resets image fallback when the slug changes', () => {
    facade.trips.set({
      status: 'loaded',
      data: [
        {
          slug: 'angkor-cultural-discovery',
          destinationSlug: 'angkor-wat',
          title: 'Angkor cultural discovery',
          summary: 'Angkor trip summary',
          imageAsset: 'https://images.example.test/angkor-trip.jpg',
          pricePerPerson: 99,
          currency: 'USD',
          durationLabel: null,
          durationDays: 1,
          departurePoint: null,
          departureTime: null,
          departureWeekdays: [],
          maxGroupSize: 10,
          hostName: null,
          hostBio: null,
          languages: [],
          included: [],
          notIncluded: [],
          itinerary: [],
          popular: false,
        },
        {
          slug: 'koh-rong-escape',
          destinationSlug: 'koh-rong',
          title: 'Koh Rong escape',
          summary: 'Island trip summary',
          imageAsset: 'https://images.example.test/koh-rong-trip.jpg',
          pricePerPerson: 120,
          currency: 'USD',
          durationLabel: null,
          durationDays: 2,
          departurePoint: null,
          departureTime: null,
          departureWeekdays: [],
          maxGroupSize: 8,
          hostName: null,
          hostBio: null,
          languages: [],
          included: [],
          notIncluded: [],
          itinerary: [],
          popular: false,
        },
      ],
      error: null,
    });

    facade.loadTrips.mockImplementationOnce(() => {});
    const fixture = TestBed.createComponent(TripDetailPage);
    fixture.componentRef.setInput('slug', 'angkor-cultural-discovery');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain(
      'Angkor cultural discovery',
    );

    const image = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    image.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.image-fallback')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('img')).toBeNull();

    fixture.componentRef.setInput('slug', 'koh-rong-escape');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Koh Rong escape');
    const updatedImage = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(updatedImage.hidden).toBe(false);
    expect(updatedImage.getAttribute('src')).toContain('koh-rong-trip.jpg');
    fixture.destroy();
  });
  it('submits a future booking request with the published USD price and departure rules', () => {
    facade.trips.set({
      status: 'loaded',
      data: [
        {
          slug: 'angkor-cultural-discovery',
          destinationSlug: 'angkor-wat',
          title: 'Angkor cultural discovery',
          summary: 'A verified trip.',
          imageAsset: null,
          pricePerPerson: 99,
          currency: 'USD',
          durationLabel: '1 day',
          durationDays: 1,
          departurePoint: 'Siem Reap',
          departureTime: '08:00',
          departureWeekdays: [1, 3, 5],
          maxGroupSize: 10,
          hostName: null,
          hostBio: null,
          languages: [],
          included: [],
          notIncluded: [],
          itinerary: [],
          popular: false,
        },
      ],
      error: null,
    });
    facade.loadTrips.mockImplementationOnce(() => {});
    const todayParts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Phnom_Penh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const todayValues = Object.fromEntries(todayParts.map((part) => [part.type, part.value]));
    const tomorrow = new Date(
      Date.UTC(
        Number(todayValues['year']),
        Number(todayValues['month']) - 1,
        Number(todayValues['day']) + 1,
      ),
    );
    const departureDate = Array.from(
      { length: 7 },
      (_, offset) => new Date(tomorrow.getTime() + offset * 24 * 60 * 60 * 1000),
    ).find((date) => [1, 3, 5].includes(date.getUTCDay() || 7))
      ?.toISOString()
      .slice(0, 10);
    if (!departureDate) throw new Error('A valid future departure date should be available.');

    const booking = {
      id: 'booking-123',
      user_id: 'user-123',
      trip_id: 'angkor-cultural-discovery',
      departure_date: departureDate,
      travellers: 2,
      unit_price_snapshot: 99,
      total_amount_snapshot: 208,
      currency: 'USD' as const,
      status: 'requested' as const,
      payment_method: null,
      payment_reference: null,
      payment_status: 'unpaid' as const,
      payment_submitted_at: null,
      payment_verified_at: null,
      payment_review_note: '',
    };
    const requestBooking = vi.fn(() => of(booking));
    TestBed.overrideProvider(PortalApiService, { useValue: { requestBooking } });
    TestBed.overrideProvider(AuthSessionStore, { useValue: { hasValidSession: () => true } });

    const fixture = TestBed.createComponent(TripDetailPage);
    fixture.componentRef.setInput('slug', 'angkor-cultural-discovery');
    fixture.detectChanges();

    const setValue = (selector: string, value: string): void => {
      const input = fixture.nativeElement.querySelector(selector) as
        HTMLInputElement | HTMLTextAreaElement;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    setValue('input[formControlName="departureDate"]', departureDate);
    setValue('input[formControlName="travellers"]', '2');
    setValue('input[formControlName="fullName"]', 'Test Customer');
    setValue('input[formControlName="email"]', 'test@example.com');
    setValue('input[formControlName="phone"]', '+855 123 4567');
    setValue('textarea[formControlName="notes"]', 'Window seat if available');
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form.booking-form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(requestBooking).toHaveBeenCalledWith({
      p_trip: 'angkor-cultural-discovery',
      p_date: departureDate,
      p_count: 2,
      p_price: 99,
      p_name: 'Test Customer',
      p_email: 'test@example.com',
      p_phone: '+855 123 4567',
      p_notes: 'Window seat if available',
    });
    expect(fixture.nativeElement.textContent).toContain('Your booking request was submitted');
    expect(fixture.nativeElement.querySelector('a[routerLink="/account/bookings"]')).not.toBeNull();
    fixture.destroy();
  });
  it('saves a destination from its detail page for an authenticated customer', () => {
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
    facade.loadDestinations.mockImplementationOnce(() => {});
    const addFavorite = vi.fn(() => of([]));
    TestBed.overrideProvider(PortalApiService, { useValue: { addFavorite } });
    TestBed.overrideProvider(AuthSessionStore, {
      useValue: { hasValidSession: () => true },
    });

    const fixture = TestBed.createComponent(DestinationDetailPage);
    fixture.componentRef.setInput('slug', 'angkor-wat');
    fixture.detectChanges();

    const saveButton = fixture.nativeElement.querySelector(
      'button.save-button',
    ) as HTMLButtonElement;
    expect(saveButton).not.toBeNull();
    saveButton.click();
    fixture.detectChanges();

    expect(addFavorite).toHaveBeenCalledWith({ destination_id: 'angkor-wat' });
    expect(fixture.nativeElement.textContent).toContain('Destination saved to your account.');
    fixture.destroy();
  });

  it('saves a trip from its detail page for an authenticated customer', () => {
    facade.trips.set({
      status: 'loaded',
      data: [
        {
          slug: 'angkor-cultural-discovery',
          destinationSlug: 'angkor-wat',
          title: 'Angkor cultural discovery',
          summary: 'A verified trip.',
          imageAsset: null,
          pricePerPerson: 99,
          currency: 'USD',
          durationLabel: '1 day',
          durationDays: 1,
          departurePoint: 'Siem Reap',
          departureTime: '08:00',
          departureWeekdays: [],
          maxGroupSize: 10,
          hostName: null,
          hostBio: null,
          languages: [],
          included: [],
          notIncluded: [],
          itinerary: [],
          popular: false,
        },
      ],
      error: null,
    });
    facade.loadTrips.mockImplementationOnce(() => {});
    const addFavorite = vi.fn(() => of([]));
    TestBed.overrideProvider(PortalApiService, { useValue: { addFavorite } });
    TestBed.overrideProvider(AuthSessionStore, {
      useValue: { hasValidSession: () => true },
    });

    const fixture = TestBed.createComponent(TripDetailPage);
    fixture.componentRef.setInput('slug', 'angkor-cultural-discovery');
    fixture.detectChanges();

    const saveButton = fixture.nativeElement.querySelector(
      'button.save-button',
    ) as HTMLButtonElement;
    expect(saveButton).not.toBeNull();
    saveButton.click();
    fixture.detectChanges();

    expect(addFavorite).toHaveBeenCalledWith({ trip_id: 'angkor-cultural-discovery' });
    expect(fixture.nativeElement.textContent).toContain('Trip saved to your account.');
    fixture.destroy();
  });
  it('filters destinations by the culture category', () => {
    const fixture = TestBed.createComponent(PublicCatalogPage);
    fixture.detectChanges();
    destinations.set({
      status: 'loaded',
      data: [
        {
          slug: 'tonle-sap',
          name: 'Tonle Sap',
          nameKm: 'ទន្លេសាប',
          province: 'Siem Reap',
          category: 'culture',
          summary: 'A cultural destination.',
          imageAsset: null,
          bestTimeToVisit: null,
          suggestedStay: null,
          gettingThere: null,
          entryInfo: null,
          highlights: [],
          travelTips: [],
          featured: false,
        },
        {
          slug: 'angkor-wat',
          name: 'Angkor Wat',
          nameKm: 'អង្គរវត្ត',
          province: 'Siem Reap',
          category: 'heritage',
          summary: 'A heritage destination.',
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

    const category = fixture.nativeElement.querySelector(
      '.catalog-controls select',
    ) as HTMLSelectElement;
    expect(category.querySelector('option[value="culture"]')?.textContent).toContain(
      'CULTURE & TRADITION',
    );
    category.value = 'culture';
    category.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Tonle Sap');
    expect(fixture.nativeElement.textContent).not.toContain('Angkor Wat');
    fixture.destroy();
  });

  it('renders a destination fallback without requesting an empty image URL', () => {
    destinations.set({
      status: 'loaded',
      data: [
        {
          slug: 'no-image',
          name: 'No image destination',
          nameKm: 'គោលដៅគ្មានរូបភាព',
          province: 'Cambodia',
          category: 'culture',
          summary: 'A destination without an image.',
          imageAsset: null,
          bestTimeToVisit: null,
          suggestedStay: null,
          gettingThere: null,
          entryInfo: null,
          highlights: [],
          travelTips: [],
          featured: false,
        },
      ],
      error: null,
    });
    facade.loadDestinations.mockImplementationOnce(() => {});
    const fixture = TestBed.createComponent(DestinationDetailPage);
    fixture.componentRef.setInput('slug', 'no-image');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(
      fixture.nativeElement.querySelector('.image-fallback'),
    ).not.toBeNull();
    fixture.destroy();
  });

  it('renders a trip fallback without requesting an empty image URL', () => {
    facade.trips.set({
      status: 'loaded',
      data: [
        {
          slug: 'no-image-trip',
          destinationSlug: 'no-image',
          title: 'No image trip',
          summary: 'A trip without an image.',
          imageAsset: null,
          pricePerPerson: 50,
          currency: 'USD',
          durationLabel: '1 day',
          durationDays: 1,
          departurePoint: null,
          departureTime: null,
          departureWeekdays: [],
          maxGroupSize: 5,
          hostName: null,
          hostBio: null,
          languages: [],
          included: [],
          notIncluded: [],
          itinerary: [],
          popular: false,
        },
      ],
      error: null,
    });
    facade.loadTrips.mockImplementationOnce(() => {});
    const fixture = TestBed.createComponent(TripDetailPage);
    fixture.componentRef.setInput('slug', 'no-image-trip');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(
      fixture.nativeElement.querySelector('.image-fallback'),
    ).not.toBeNull();
    fixture.destroy();
  });
});


// prettier-ignore
describe('PublicContentPage contact and about experiences', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PublicContentPage],
      providers: [
        provideRouter([]),
        { provide: API_BASE_URL, useValue: 'https://api.example.test' },
        {
          provide: ExistingCatalogFacade,
          useValue: {
            trips: signal({ status: 'loading', data: [], error: null }),
            loadTrips: vi.fn(),
            cancelTrips: vi.fn(),
          },
        },
        { provide: PortalApiService, useValue: { addFavorite: vi.fn(() => of([])) } },
        { provide: AuthSessionStore, useValue: { hasValidSession: () => false } },
      ],
    });
  });

  it('renders the accessible contact fields and keeps delivery disabled until an endpoint exists', () => {
    const fixture = TestBed.createComponent(PublicContentPage);
    fixture.componentRef.setInput('pageKey', 'contact');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('input[formControlName="name"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('input[type="email"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('select[formControlName="subject"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('textarea[formControlName="message"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.contact-submit')?.disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Contact details and message delivery are not configured yet.');
    fixture.destroy();
  });

  it('shows About content and the verified-trip loading state', () => {
    const fixture = TestBed.createComponent(PublicContentPage);
    fixture.componentRef.setInput('pageKey', 'about');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Discover Cambodia beyond the usual route.');
    expect(fixture.nativeElement.querySelector('.stay-feature img')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Journeys worth discovering');
    fixture.destroy();
  });
});
