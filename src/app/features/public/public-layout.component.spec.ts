import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { LocalizationService } from '../../core/i18n/localization.service';
import { PublicLayoutComponent } from './public-layout.component';

@Component({
  standalone: true,
  template: '',
})
class NavigationTestRouteComponent {}

// prettier-ignore
describe('PublicLayoutComponent navigation', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PublicLayoutComponent],
      providers: [
        provideRouter([{ path: '**', component: NavigationTestRouteComponent }]),
      ],
    });
  });

  it('shows the core discovery links and account actions on desktop', () => {
    const fixture = TestBed.createComponent(PublicLayoutComponent);
    fixture.detectChanges();

    const desktopNav = fixture.nativeElement.querySelector('.desktop-nav');
    expect(desktopNav.querySelector('a[href="/destinations"]')).not.toBeNull();
    expect(desktopNav.querySelector('a[href="/tour-packages"]')).not.toBeNull();
    expect(desktopNav.querySelector('a[href="/search"]')?.textContent).toContain('Search');
    expect(fixture.nativeElement.querySelector('a.create-account-link')?.getAttribute('href')).toBe('/auth/register');
    expect(fixture.nativeElement.querySelector('a.sign-in-link')?.getAttribute('href')).toBe('/auth/sign-in');
  });

  it('shows a localized create-account link in the mobile menu', () => {
    const fixture = TestBed.createComponent(PublicLayoutComponent);
    const localization = TestBed.inject(LocalizationService);
    localization.setLocale('km');
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.mobile-toggle').click();
    fixture.detectChanges();

    const createAccount = fixture.nativeElement.querySelector(
      '#mobile-navigation a[href="/auth/register"]',
    );

    expect(createAccount?.textContent).toContain('បង្កើតគណនី');
  });

  it('provides search in the mobile navigation and closes the menu after selection', async () => {
    const fixture = TestBed.createComponent(PublicLayoutComponent);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.mobile-toggle').click();
    fixture.detectChanges();

    const searchLink = fixture.nativeElement.querySelector(
      '#mobile-navigation a[href="/search"]',
    ) as HTMLAnchorElement | null;
    expect(searchLink).not.toBeNull();
    searchLink?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#mobile-navigation')).toBeNull();
    expect(fixture.nativeElement.querySelector('.mobile-toggle')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes the mobile navigation when Escape is pressed', () => {
    const fixture = TestBed.createComponent(PublicLayoutComponent);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.mobile-toggle').click();
    fixture.detectChanges();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('#mobile-navigation')).toBeNull();
  });
});
