import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { LocalizationService } from './localization.service';

describe('LocalizationService', () => {
  let storage: Map<string, string>;
  let documentElement: {
    lang: string;
    dataset: Record<string, string>;
    style: { colorScheme: string };
  };

  beforeEach(() => {
    storage = new Map();
    documentElement = { lang: 'en', dataset: {}, style: { colorScheme: '' } };
    const mockDocument = {
      documentElement,
      defaultView: {
        localStorage: {
          getItem: (key: string) => storage.get(key) ?? null,
          setItem: (key: string, value: string) => storage.set(key, value),
        },
      },
    } as unknown as Document;

    TestBed.configureTestingModule({
      providers: [LocalizationService, { provide: DOCUMENT, useValue: mockDocument }],
    });
  });

  it('persists the selected Khmer locale and localizes digits', () => {
    const service = TestBed.inject(LocalizationService);

    service.setLocale('km');
    TestBed.tick();

    expect(service.locale()).toBe('km');
    expect(storage.get('ctb-locale')).toBe('km');
    expect(documentElement.lang).toBe('km');
    expect(service.digits('25+')).toBe('២៥+');
  });

  it('formats USD and KHR independently without converting amounts', () => {
    const service = TestBed.inject(LocalizationService);

    expect(service.formatCurrency(12.5, 'USD')).toContain('12.50');
    expect(service.formatCurrency(100, 'KHR')).toContain('100');
  });
});
