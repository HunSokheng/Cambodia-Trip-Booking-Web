import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AuthSessionStore } from './auth-session.store';

describe('AuthSessionStore', () => {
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
    }, 'test-access-token');

    expect(store.hasValidSession()).toBe(true);
    expect(store.isAuthenticated).toBe(true);
    expect(store.hasAnyRole(['admin'])).toBe(true);
    expect(store.hasAnyRole(['super_admin'])).toBe(false);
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
    expect(store.isAuthenticated).toBe(false);
  });
});
