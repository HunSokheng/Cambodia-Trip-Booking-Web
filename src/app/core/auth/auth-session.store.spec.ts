import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthSessionStore } from './auth-session.store';

describe('AuthSessionStore', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => sessionStorage.clear());

  it('accepts an unexpired session and its authorized roles', () => {
    const store = TestBed.inject(AuthSessionStore);
    // prettier-ignore
    store.establishSession({
      user: {
        id: 'user-1',
        email: 'operator@example.test',
        displayName: 'Test Operator',
        roles: ['operator', 'admin'],
      },
      expiresAt: Date.now() + 60_000,
    }, 'test-access-token', 'test-refresh-token');

    expect(store.hasValidSession()).toBe(true);
    expect(store.isAuthenticated).toBe(true);
    expect(store.hasAnyRole(['admin'])).toBe(true);
    expect(store.hasAnyRole(['super_admin'])).toBe(false);
    expect(sessionStorage.getItem('cambodia-trip-booking.auth.access-token')).toBe(
      'test-access-token',
    );
    expect(store.refreshToken()).toBe('test-refresh-token');
    expect(sessionStorage.getItem('cambodia-trip-booking.auth.refresh-token')).toBe(
      'test-refresh-token',
    );
  });

  it('restores the access token when a new store instance is created after reload', () => {
    const store = TestBed.inject(AuthSessionStore);
    store.setAccessToken('persisted-access-token');
    store.setRefreshToken('persisted-refresh-token');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [AuthSessionStore] });

    const restored = TestBed.inject(AuthSessionStore);
    expect(restored.accessToken()).toBe('persisted-access-token');
    expect(restored.refreshToken()).toBe('persisted-refresh-token');
    // The token alone is not enough to authorize a protected route. The app
    // initializer must revalidate the token and reload the server-managed role.
    expect(restored.isAuthenticated).toBe(false);
  });

  it('rejects expired sessions for both validity and authentication checks', () => {
    const store = TestBed.inject(AuthSessionStore);
    // prettier-ignore
    store.establishSession({
      user: {
        id: 'user-2',
        email: 'expired@example.test',
        displayName: 'Expired User',
        roles: ['customer'],
      },
      expiresAt: Date.now() - 1,
    }, 'test-access-token');

    expect(store.hasValidSession()).toBe(false);
    expect(store.isAuthenticated).toBe(false);
  });

  it('clears session state on sign out', () => {
    const store = TestBed.inject(AuthSessionStore);
    // prettier-ignore
    store.establishSession({
      user: {
        id: 'user-3',
        email: 'customer@example.test',
        displayName: 'Test Customer',
        roles: ['customer'],
      },
      expiresAt: Date.now() + 60_000,
    }, 'test-access-token');

    store.clearSession();

    expect(store.session()).toBeNull();
    expect(store.user()).toBeNull();
    expect(store.accessToken()).toBeNull();
    expect(store.refreshToken()).toBeNull();
    expect(store.isAuthenticated).toBe(false);
    expect(sessionStorage.getItem('cambodia-trip-booking.auth.access-token')).toBeNull();
    expect(sessionStorage.getItem('cambodia-trip-booking.auth.refresh-token')).toBeNull();
  });
});
