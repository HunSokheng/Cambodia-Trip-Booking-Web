import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.removeItem('ctb-theme');
    TestBed.configureTestingModule({ providers: [ThemeService] });
  });

  afterEach(() => {
    localStorage.removeItem('ctb-theme');
    TestBed.resetTestingModule();
  });

  it('restores the saved dark theme when initialized', () => {
    localStorage.setItem('ctb-theme', 'dark');

    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('dark');
    expect(service.isDark()).toBe(true);
  });

  it('persists theme changes and toggles back to light', () => {
    const service = TestBed.inject(ThemeService);

    service.setTheme('dark');
    expect(localStorage.getItem('ctb-theme')).toBe('dark');

    service.toggle();
    expect(service.theme()).toBe('light');
    expect(localStorage.getItem('ctb-theme')).toBe('light');
  });
});
