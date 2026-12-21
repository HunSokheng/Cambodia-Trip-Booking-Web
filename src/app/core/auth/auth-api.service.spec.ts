import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ApiClient } from '../api/api-client.service';
import { API_BASE_URL } from '../api/api.tokens';
import { AuthApiService } from './auth-api.service';
import { AuthSessionStore } from './auth-session.store';

function jwt(payload: Record<string, unknown>): string {
  const encoded = btoa(JSON.stringify(payload))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
  return `header.${encoded}.signature`;
}

describe('AuthApiService', () => {
  let api: AuthApiService;
  let sessions: AuthSessionStore;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ApiClient,
        AuthApiService,
        AuthSessionStore,
        { provide: API_BASE_URL, useValue: 'https://api.example.test' },
      ],
    });
    api = TestBed.inject(AuthApiService);
    sessions = TestBed.inject(AuthSessionStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  function flushIdentity(role: string, name = 'Test Customer'): void {
    http.expectOne('https://api.example.test/v1/me/role').flush(role);
    http.expectOne('https://api.example.test/v1/profile').flush([
      {
        display_name: name,
        phone: '',
        contact_email: 'test@example.org',
        home_country: 'Cambodia',
      },
    ]);
  }

  it('restores a persisted admin token only after backend role and profile revalidation', async () => {
    sessions.setAccessToken(
      jwt({
        sub: '44444444-4444-4444-8444-444444444444',
        exp: Math.floor(Date.now() / 1000) + 3600,
        email: 'restored@example.test',
      }),
    );

    const response = firstValueFrom(api.restoreSession());
    http.expectOne('https://api.example.test/v1/me/role').flush('admin');
    http.expectOne('https://api.example.test/v1/profile').flush([
      {
        display_name: 'Restored Admin',
        phone: '',
        contact_email: 'restored@example.test',
        home_country: 'Cambodia',
      },
    ]);

    await expect(response).resolves.toBeUndefined();
    expect(sessions.isAuthenticated).toBe(true);
    expect(sessions.user()?.roles).toEqual(['admin']);
    expect(sessions.user()?.displayName).toBe('Restored Admin');
  });

  it('clears an expired persisted token without making authenticated API requests', async () => {
    sessions.setAccessToken(
      jwt({
        sub: '55555555-5555-4555-8555-555555555555',
        exp: Math.floor(Date.now() / 1000) - 60,
      }),
    );

    await expect(firstValueFrom(api.restoreSession())).resolves.toBeUndefined();
    expect(sessions.accessToken()).toBeNull();
    expect(sessions.isAuthenticated).toBe(false);
    http.expectNone('https://api.example.test/v1/me/role');
    http.expectNone('https://api.example.test/v1/profile');
  });

  it('refreshes an expired persisted access token and stores the rotated refresh token', async () => {
    const userId = '88888888-8888-4888-8888-888888888888';
    sessions.setAccessToken(jwt({ sub: userId, exp: Math.floor(Date.now() / 1000) - 10 }));
    sessions.setRefreshToken('old-refresh-token');

    const response = firstValueFrom(api.restoreSession());
    const refresh = http.expectOne('https://api.example.test/v1/refresh');
    expect(refresh.request.body).toEqual({ refresh_token: 'old-refresh-token' });
    const accessToken = jwt({
      sub: userId,
      exp: Math.floor(Date.now() / 1000) + 3600,
      email: 'refresh@example.test',
    });
    refresh.flush({ access_token: accessToken, refresh_token: 'rotated-refresh-token' });
    http.expectOne('https://api.example.test/v1/me/role').flush('customer');
    http.expectOne('https://api.example.test/v1/profile').flush([
      {
        display_name: 'Refreshed Customer',
        phone: '',
        contact_email: 'refresh@example.test',
        home_country: 'Cambodia',
      },
    ]);

    await expect(response).resolves.toBeUndefined();
    expect(sessions.accessToken()).toBe(accessToken);
    expect(sessions.refreshToken()).toBe('rotated-refresh-token');
    expect(sessions.isAuthenticated).toBe(true);
  });

  it('clears an expired session when refresh is rejected without failing app restoration', async () => {
    const userId = '99999999-9999-4999-8999-999999999999';
    sessions.setAccessToken(jwt({ sub: userId, exp: Math.floor(Date.now() / 1000) - 10 }));
    sessions.setRefreshToken('rejected-refresh-token');

    const response = firstValueFrom(api.restoreSession());
    const refresh = http.expectOne('https://api.example.test/v1/refresh');
    refresh.flush({ message: 'Invalid refresh token' }, { status: 400, statusText: 'Bad Request' });

    await expect(response).resolves.toBeUndefined();
    expect(sessions.accessToken()).toBeNull();
    expect(sessions.refreshToken()).toBeNull();
    expect(sessions.isAuthenticated).toBe(false);
    http.expectNone('https://api.example.test/v1/me/role');
    http.expectNone('https://api.example.test/v1/profile');
  });

  it('maps the backend traveller role to the owner-approved customer role', async () => {
    const response = firstValueFrom(api.signIn('test@example.org', 'correct-password'));
    http.expectOne('https://api.example.test/v1/login').flush({
      access_token: jwt({
        sub: '11111111-1111-4111-8111-111111111111',
        exp: Math.floor(Date.now() / 1000) + 3600,
        email: 'test@example.org',
      }),
      refresh_token: 'fixture-refresh-token',
    });
    flushIdentity('traveller');
    await expect(response).resolves.toBeUndefined();
    expect(sessions.isAuthenticated).toBe(true);
    expect(sessions.user()?.roles).toEqual(['customer']);
  });

  it('maps the legacy owner role to super admin while retaining admin navigation access', async () => {
    const response = firstValueFrom(api.signIn('owner@example.org', 'correct-password'));
    http.expectOne('https://api.example.test/v1/login').flush({
      access_token: jwt({
        sub: '22222222-2222-4222-8222-222222222222',
        exp: Math.floor(Date.now() / 1000) + 3600,
        email: 'owner@example.org',
      }),
      refresh_token: 'fixture-refresh-token',
    });
    flushIdentity('owner', 'Platform Owner');
    await expect(response).resolves.toBeUndefined();
    expect(sessions.isAuthenticated).toBe(true);
    expect(sessions.user()?.roles).toEqual(['super_admin', 'admin']);
  });

  it('recognizes operator only when the backend explicitly returns that role', async () => {
    const response = firstValueFrom(api.signIn('operator@example.org', 'correct-password'));
    http.expectOne('https://api.example.test/v1/login').flush({
      access_token: jwt({
        sub: '66666666-6666-4666-8666-666666666666',
        exp: Math.floor(Date.now() / 1000) + 3600,
        email: 'operator@example.org',
      }),
      refresh_token: 'fixture-refresh-token',
    });
    flushIdentity('operator', 'Test Operator');
    await expect(response).resolves.toBeUndefined();
    expect(sessions.user()?.roles).toEqual(['operator']);
  });

  it('maps a future explicit super_admin backend role to super admin and admin navigation', async () => {
    const response = firstValueFrom(api.signIn('root@example.org', 'correct-password'));
    http.expectOne('https://api.example.test/v1/login').flush({
      access_token: jwt({
        sub: '77777777-7777-4777-8777-777777777777',
        exp: Math.floor(Date.now() / 1000) + 3600,
        email: 'root@example.org',
      }),
      refresh_token: 'fixture-refresh-token',
    });
    flushIdentity('super_admin', 'Platform Super Admin');
    await expect(response).resolves.toBeUndefined();
    expect(sessions.user()?.roles).toEqual(['super_admin', 'admin']);
  });

  it('fails closed for an unknown backend role and clears the access token', async () => {
    const response = firstValueFrom(api.signIn('unknown@example.org', 'correct-password'));
    http.expectOne('https://api.example.test/v1/login').flush({
      access_token: jwt({
        sub: '33333333-3333-4333-8333-333333333333',
        exp: Math.floor(Date.now() / 1000) + 3600,
        email: 'unknown@example.org',
      }),
      refresh_token: 'fixture-refresh-token',
    });
    flushIdentity('unmapped-role');
    await expect(response).rejects.toMatchObject({
      status: 403,
      code: 'AUTH_ROLE_UNSUPPORTED',
    });
    expect(sessions.isAuthenticated).toBe(false);
    expect(sessions.accessToken()).toBeNull();
  });

  it('handles email-confirmation registration without creating a local session', async () => {
    const response = firstValueFrom(
      api.register('New Customer', 'new@example.org', 'correct-password'),
    );
    const request = http.expectOne('https://api.example.test/v1/register');
    expect(request.request.body).toEqual({
      fullName: 'New Customer',
      email: 'new@example.org',
      password: 'correct-password',
    });
    request.flush({ requires_email_confirmation: true });
    await expect(response).resolves.toBe(true);
    expect(sessions.isAuthenticated).toBe(false);
  });

  it('requests password recovery through the staging API', async () => {
    const response = firstValueFrom(api.requestPasswordRecovery('test@example.org'));
    const request = http.expectOne('https://api.example.test/v1/password/recovery');
    expect(request.request.body).toEqual({ email: 'test@example.org' });
    request.flush({});
    await expect(response).resolves.toBeUndefined();
  });

  it('clears the recovery token after a successful password update', async () => {
    const response = firstValueFrom(
      api.completePasswordReset('recovery-access-token', 'new-password-123'),
    );
    const request = http.expectOne('https://api.example.test/v1/password/update');
    expect(request.request.body).toEqual({ password: 'new-password-123' });
    expect(sessions.accessToken()).toBe('recovery-access-token');
    request.flush({ id: 'user-fixture' });
    await expect(response).resolves.toBeUndefined();
    expect(sessions.accessToken()).toBeNull();
  });
});
