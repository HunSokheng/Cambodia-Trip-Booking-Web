import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { LocalizationService } from '../../core/i18n/localization.service';
import type { DestinationPreview, TripPreview } from './public-fixtures';
import { DestinationCardComponent, TripCardComponent } from './public-ui.components';

const destination = (slug: string, imageUrl: string): DestinationPreview => ({
  slug,
  name: slug === 'angkor-wat' ? 'Angkor Wat' : 'Koh Rong',
  nameKm: slug === 'angkor-wat' ? 'អង្គរវត្ត' : 'កោះរ៉ុង',
  province: 'Cambodia',
  provinceKm: 'កម្ពុជា',
  category: slug === 'angkor-wat' ? 'heritage' : 'island',
  summary: 'A destination preview.',
  summaryKm: 'ព័ត៌មានគោលដៅ។',
  imageUrl,
  highlights: [],
  highlightsKm: [],
});

const trip = (slug: string, imageUrl: string): TripPreview => ({
  slug,
  title: slug === 'angkor-trip' ? 'Angkor trip' : 'Island trip',
  titleKm: slug === 'angkor-trip' ? 'ដំណើរកម្សាន្តអង្គរ' : 'ដំណើរកម្សាន្តកោះ',
  destinationSlug: 'angkor-wat',
  duration: '1 day',
  durationKm: '១ ថ្ងៃ',
  summary: 'A trip preview.',
  summaryKm: 'ព័ត៌មានដំណើរកម្សាន្ត។',
  imageUrl,
});

// Dispatch a native image error to exercise the component fallback handler.
const triggerImageError = (nativeElement: HTMLElement): void => {
  const image = nativeElement.querySelector('img');
  if (!(image instanceof HTMLImageElement)) {
    throw new Error('Expected the catalog image to be rendered.');
  }
  image.dispatchEvent(new Event('error'));
};

describe('Public catalog image handling', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DestinationCardComponent, TripCardComponent],
      providers: [
        provideRouter([]),
        {
          provide: LocalizationService,
          useValue: {
            locale: signal('en'),
            t: (key: string) => key,
          },
        },
      ],
    });
  });

  it('shows a readable fallback when a destination image fails', () => {
    const fixture = TestBed.createComponent(DestinationCardComponent);
    fixture.componentRef.setInput(
      'destination',
      destination('angkor-wat', 'https://cdn.test/angkor.jpg'),
    );
    fixture.detectChanges();

    triggerImageError(fixture.nativeElement);
    fixture.detectChanges();
    triggerImageError(fixture.nativeElement);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    const fallback = fixture.nativeElement.querySelector('.image-fallback');
    expect(fallback?.textContent).toContain('imageFallbackDestination');
    fixture.destroy();
  });

  it('retries the destination image when the catalog item changes', () => {
    const fixture = TestBed.createComponent(DestinationCardComponent);
    fixture.componentRef.setInput(
      'destination',
      destination('angkor-wat', 'https://cdn.test/angkor.jpg'),
    );
    fixture.detectChanges();
    triggerImageError(fixture.nativeElement);
    fixture.detectChanges();

    fixture.componentRef.setInput(
      'destination',
      destination('koh-rong', 'https://cdn.test/koh-rong.jpg'),
    );
    fixture.detectChanges();

    const image = fixture.nativeElement.querySelector('img');
    expect(image?.getAttribute('src')).toBe('https://cdn.test/koh-rong.jpg');
    expect(fixture.nativeElement.querySelector('.image-fallback')).toBeNull();
    fixture.destroy();
  });

  it('shows a readable fallback when a trip image fails', () => {
    const fixture = TestBed.createComponent(TripCardComponent);
    fixture.componentRef.setInput('trip', trip('angkor-trip', 'https://cdn.test/angkor-trip.jpg'));
    fixture.detectChanges();

    triggerImageError(fixture.nativeElement);
    fixture.detectChanges();
    triggerImageError(fixture.nativeElement);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    const fallback = fixture.nativeElement.querySelector('.image-fallback');
    expect(fallback?.textContent).toContain('imageFallbackTrip');
    fixture.destroy();
  });

  it('retries the trip image when the catalog item changes', () => {
    const fixture = TestBed.createComponent(TripCardComponent);
    fixture.componentRef.setInput('trip', trip('angkor-trip', 'https://cdn.test/angkor-trip.jpg'));
    fixture.detectChanges();
    triggerImageError(fixture.nativeElement);
    fixture.detectChanges();

    fixture.componentRef.setInput('trip', trip('island-trip', 'https://cdn.test/island-trip.jpg'));
    fixture.detectChanges();

    const image = fixture.nativeElement.querySelector('img');
    expect(image?.getAttribute('src')).toBe('https://cdn.test/island-trip.jpg');
    expect(fixture.nativeElement.querySelector('.image-fallback')).toBeNull();
    fixture.destroy();
  });
});
