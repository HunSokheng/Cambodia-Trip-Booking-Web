import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthApiService } from '../../core/auth/auth-api.service';
import { LocalizationService } from '../../core/i18n/localization.service';
import { defaultPostLoginRoute, SignInPage } from './sign-in.page';
import { AuthSessionStore } from '../../core/auth/auth-session.store';

describe('SignInPage password recovery feedback', () => {
  const auth = { signIn: vi.fn(() => of(true)) };
  const sessions = { user: vi.fn(() => ({ roles: ['customer'] as const })) };
  const i18n = {
    locale: vi.fn(() => 'en'),
    toggleLocale: vi.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SignInPage],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: { get: (key: string) => (key === 'reset' ? 'success' : null) },
            },
          },
        },
        { provide: AuthApiService, useValue: auth },
        { provide: AuthSessionStore, useValue: sessions },
        { provide: LocalizationService, useValue: i18n },
      ],
    });
  });

  it('confirms a successful password reset to the user', () => {
    const fixture = TestBed.createComponent(SignInPage);
    fixture.detectChanges();

    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(status).not.toBeNull();
    expect(status.textContent).toContain(
      'Your password has been reset successfully. Sign in with your new password.',
    );
    expect(auth.signIn).not.toHaveBeenCalled();
  });
});

describe('defaultPostLoginRoute', () => {
  it('sends customers to their account portal', () => {
    expect(defaultPostLoginRoute(['customer'])).toBe('/account');
  });

  it('sends admins to the administration portal', () => {
    expect(defaultPostLoginRoute(['admin'])).toBe('/admin');
  });

  it('sends super admins to the administration portal', () => {
    expect(defaultPostLoginRoute(['super_admin', 'admin'])).toBe('/admin');
  });

  it('keeps operators on the public site until an operator workspace exists', () => {
    expect(defaultPostLoginRoute(['operator'])).toBe('/');
  });
});
