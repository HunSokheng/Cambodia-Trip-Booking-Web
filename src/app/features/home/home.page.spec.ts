import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { API_BASE_URL } from '../../core/api/api.tokens';
import { ExistingCatalogFacade } from '../../core/api/existing-catalog.facade';
import type { CatalogDestination } from '../../core/api/existing-catalog.mapper';
import type { CatalogLoadState } from '../../core/api/existing-catalog.facade';
import { HomePage } from './home.page';

describe('HomePage live catalog', () => {
  const destinations = signal<CatalogLoadState<CatalogDestination>>({
    status: 'idle',
    data: [],
    error: null,
  });
  const facade = {
    destinations,
    loadDestinations: vi.fn(),
    cancelDestinations: vi.fn(),
    retryDestinations: vi.fn(),
  };

  beforeEach(() => {
    destinations.set({ status: 'idle', data: [], error: null });
    facade.loadDestinations.mockClear();
    facade.loadDestinations.mockImplementation(() => {
      destinations.set({ status: 'loading', data: [], error: null });
    });
    facade.cancelDestinations.mockClear();
    facade.retryDestinations.mockClear();

    TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        { provide: API_BASE_URL, useValue: 'https://api.example.test' },
        { provide: ExistingCatalogFacade, useValue: facade },
      ],
    });
  });

  it('renders the local hero image so the home page does not depend on a remote image host', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();

    const heroImage = fixture.nativeElement.querySelector('.hero-image') as HTMLImageElement | null;
    expect(heroImage?.getAttribute('src')).toBe('/angkor-wat.jpg');
    expect(heroImage?.getAttribute('fetchpriority')).toBe('high');
  });

  it('routes a quick destination search to the existing search page', () => {
    const fixture = TestBed.createComponent(HomePage);
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    const quickSearch = fixture.nativeElement.querySelector(
      '.quick-search-chip',
    ) as HTMLButtonElement | null;
    expect(quickSearch?.textContent).toContain('Angkor Wat');
    quickSearch?.click();

    expect(navigate).toHaveBeenCalledWith(['/search'], {
      queryParams: { q: 'Angkor Wat' },
    });
  });

  it('shows practical planning paths that point to existing public pages', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();

    const links = Array.from(
      fixture.nativeElement.querySelectorAll('.planning-card'),
    ) as HTMLAnchorElement[];
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/destinations',
      '/tour-packages',
      '/faq',
    ]);
    expect(fixture.nativeElement.textContent).toContain('Discover places');
    expect(fixture.nativeElement.textContent).toContain('Review trip ideas');
  });

  it('loads the live catalog when API configuration is present', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();

    expect(facade.loadDestinations).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe(
      'Loading content',
    );
  });

  it('renders published destination cards from the API state', () => {
    const fixture = TestBed.createComponent(HomePage);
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
    expect(
      fixture.nativeElement.querySelector('a[href="/destinations/angkor-wat"]'),
    ).not.toBeNull();
  });

  it('shows an accessible error and allows the catalog request to be retried', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    destinations.set({
      status: 'error',
      data: [],
      error: null,
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    const retry = fixture.nativeElement.querySelector('.catalog-error button');
    expect(retry?.textContent).toContain('Try again');
    retry?.click();
    expect(facade.retryDestinations).toHaveBeenCalledOnce();
  });

  it('shows a distinct empty state when the API has no published destinations', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    destinations.set({ status: 'empty', data: [], error: null });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No destinations are published yet');
  });

  it('cancels the pending catalog request when the page is destroyed', () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
    fixture.destroy();

    expect(facade.cancelDestinations).toHaveBeenCalledOnce();
  });
});
