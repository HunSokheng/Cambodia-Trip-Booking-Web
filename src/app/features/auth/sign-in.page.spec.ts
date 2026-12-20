import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthApiService } from '../../core/auth/auth-api.service';
import { LocalizationService } from '../../core/i18n/localization.service';
import { SignInPage } from './sign-in.page';

describe('SignInPage password recovery feedback', () => {
  const auth = { signIn: vi.fn(() => of(true)) };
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
