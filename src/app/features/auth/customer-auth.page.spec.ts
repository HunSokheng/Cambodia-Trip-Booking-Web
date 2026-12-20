import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthApiService } from '../../core/auth/auth-api.service';
import { LocalizationService } from '../../core/i18n/localization.service';
import { CustomerAuthPage } from './customer-auth.page';

describe('CustomerAuthPage registration feedback', () => {
  const auth = {
    register: vi.fn(),
    requestPasswordRecovery: vi.fn(),
  };
  const i18n = {
    locale: vi.fn(() => 'en'),
    toggleLocale: vi.fn(),
  };

  beforeEach(() => {
    auth.register.mockReset();
    auth.register.mockReturnValue(of(true));
    auth.requestPasswordRecovery.mockReset();

    TestBed.configureTestingModule({
      imports: [CustomerAuthPage],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { data: { authPage: 'register' } } },
        },
        { provide: AuthApiService, useValue: auth },
        { provide: LocalizationService, useValue: i18n },
      ],
    });
  });

  it(
    'explains confirmation and the sign-in/reset path after a non-enumerating signup response',
    async () => {
      const fixture = TestBed.createComponent(CustomerAuthPage);
      fixture.detectChanges();

      const fill = (selector: string, value: string) => {
        const input = fixture.nativeElement.querySelector(selector) as HTMLInputElement;
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();
      };

      fill('#register-name', 'Test Customer');
      fill('#register-email', 'existing@example.org');
      fill('#register-password', 'valid-password-123');
      fixture.nativeElement.querySelector('form').dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );
      await fixture.whenStable();
      fixture.detectChanges();

      expect(auth.register).toHaveBeenCalledWith(
        'Test Customer',
        'existing@example.org',
        'valid-password-123',
      );
      const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
      expect(status.textContent).toContain('If this is a new email address, check your inbox');
      expect(status.textContent).toContain(
        'If you already have an account, sign in or request a password reset instead.',
      );
    },
  );
});
