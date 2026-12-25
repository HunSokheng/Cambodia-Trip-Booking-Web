import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let storage: Map<string, string>;

  beforeEach(() => {
    storage = new Map();
    const mockDocument = {
      documentElement: {
        dataset: {},
        style: { colorScheme: '' },
      },
      defaultView: {
        localStorage: {
          getItem: (key: string) => storage.get(key) ?? null,
          setItem: (key: string, value: string) => storage.set(key, value),
        },
      },
    } as unknown as Document;

    TestBed.configureTestingModule({
      providers: [ThemeService, { provide: DOCUMENT, useValue: mockDocument }],
    });
  });

  it('restores the saved dark theme when initialized', () => {
    storage.set('ctb-theme', 'dark');

    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('dark');
    expect(service.isDark()).toBe(true);
  });

  it('persists theme changes and toggles back to light', () => {
    const service = TestBed.inject(ThemeService);

    service.setTheme('dark');
    expect(storage.get('ctb-theme')).toBe('dark');

    service.toggle();
    expect(service.theme()).toBe('light');
    expect(storage.get('ctb-theme')).toBe('light');
  });
});
