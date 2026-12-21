import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { LocalizationService } from '../../core/i18n/localization.service';
import { PublicLayoutComponent } from './public-layout.component';

describe('PublicLayoutComponent account navigation', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PublicLayoutComponent],
      providers: [provideRouter([])],
    });
  });

  it('shows a create-account link beside sign-in on desktop navigation', () => {
    const fixture = TestBed.createComponent(PublicLayoutComponent);
    fixture.detectChanges();

    const createAccount = fixture.nativeElement.querySelector(
      '.create-account-link',
    ) as HTMLAnchorElement | null;
    const signIn = fixture.nativeElement.querySelector(
      '.sign-in-link',
    ) as HTMLAnchorElement | null;

    expect(createAccount?.getAttribute('href')).toBe('/auth/register');
    expect(createAccount?.textContent).toContain('Create account');
    expect(signIn?.getAttribute('href')).toBe('/auth/sign-in');
  });

  it('shows a localized create-account link in the mobile menu', () => {
    const fixture = TestBed.createComponent(PublicLayoutComponent);
    const localization = TestBed.inject(LocalizationService);
    localization.setLocale('km');
    fixture.detectChanges();

    const menuToggle = fixture.nativeElement.querySelector(
      '.mobile-toggle',
    ) as HTMLButtonElement;
    menuToggle.click();
    fixture.detectChanges();

    const createAccount = fixture.nativeElement.querySelector(
      '#mobile-navigation a[href="/auth/register"]',
    ) as HTMLAnchorElement | null;

    expect(createAccount?.textContent).toContain('បង្កើតគណនី');
  });
});
