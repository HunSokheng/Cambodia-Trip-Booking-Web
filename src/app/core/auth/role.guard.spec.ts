import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import type { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { AuthSessionStore } from './auth-session.store';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  it('preserves the requested URL when redirecting an unauthenticated user', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(
        { data: { roles: ['customer'] } } as unknown as ActivatedRouteSnapshot,
        { url: '/account/bookings?status=pending' } as RouterStateSnapshot,
      ),
    );

    expect(result).not.toBe(true);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe(
      '/auth/sign-in?returnUrl=%2Faccount%2Fbookings%3Fstatus%3Dpending',
    );
  });

  it('allows an authenticated user with an allowed role', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    // prettier-ignore
    TestBed.inject(AuthSessionStore).establishSession({
      user: {
        id: 'customer-1',
        email: 'customer@example.test',
        displayName: 'Test Customer',
        roles: ['customer'],
      },
      expiresAt: Date.now() + 60_000,
    }, 'test-access-token');

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(
        { data: { roles: ['customer'] } } as unknown as ActivatedRouteSnapshot,
        { url: '/account' } as RouterStateSnapshot,
      ),
    );

    expect(result).toBe(true);
  });

  it('redirects authenticated users without an allowed role to the forbidden page', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    // prettier-ignore
    TestBed.inject(AuthSessionStore).establishSession({
      user: {
        id: 'customer-2',
        email: 'customer@example.test',
        displayName: 'Test Customer',
        roles: ['customer'],
      },
      expiresAt: Date.now() + 60_000,
    }, 'test-access-token');

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(
        { data: { roles: ['admin'] } } as unknown as ActivatedRouteSnapshot,
        { url: '/admin' } as RouterStateSnapshot,
      ),
    );

    expect(result).not.toBe(true);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/forbidden');
  });

  it('fails closed when a protected route has no role metadata', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    // prettier-ignore
    TestBed.inject(AuthSessionStore).establishSession({
      user: {
        id: 'customer-3',
        email: 'customer@example.test',
        displayName: 'Test Customer',
        roles: ['customer', 'admin', 'super_admin'],
      },
      expiresAt: Date.now() + 60_000,
    }, 'test-access-token');

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(
        { data: {} } as unknown as ActivatedRouteSnapshot,
        { url: '/misconfigured-protected-route' } as RouterStateSnapshot,
      ),
    );

    expect(result).not.toBe(true);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/forbidden');
  });

  it('fails closed when a protected route declares an empty role list', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    // prettier-ignore
    TestBed.inject(AuthSessionStore).establishSession({
      user: {
        id: 'customer-4',
        email: 'customer@example.test',
        displayName: 'Test Customer',
        roles: ['customer', 'admin', 'super_admin'],
      },
      expiresAt: Date.now() + 60_000,
    }, 'test-access-token');

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(
        { data: { roles: [] } } as unknown as ActivatedRouteSnapshot,
        { url: '/misconfigured-protected-route' } as RouterStateSnapshot,
      ),
    );

    expect(result).not.toBe(true);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/forbidden');
  });
});
