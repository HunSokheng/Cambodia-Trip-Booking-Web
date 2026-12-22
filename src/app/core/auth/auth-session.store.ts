import { computed, Injectable, signal } from '@angular/core';
import type { AuthSession, AppRole } from './auth.models';

const ACCESS_TOKEN_STORAGE_KEY = 'cambodia-trip-booking.auth.access-token';
const REFRESH_TOKEN_STORAGE_KEY = 'cambodia-trip-booking.auth.refresh-token';

function readStoredAccessToken(): string | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function readStoredRefreshToken(): string | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.sessionStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function persistRefreshToken(refreshToken: string | null): void {
  try {
    if (typeof window === 'undefined') return;
    if (refreshToken) {
      window.sessionStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
    } else {
      window.sessionStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Authentication remains usable for the current page when browser storage is unavailable.
  }
}

function persistAccessToken(accessToken: string | null): void {
  try {
    if (typeof window === 'undefined') return;
    if (accessToken) {
      window.sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
    } else {
      window.sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Authentication remains usable for the current page when browser storage is unavailable.
  }
}

// prettier-ignore
@Injectable({ providedIn: 'root' })
export class AuthSessionStore {
  private readonly sessionState = signal<AuthSession | null>(null);
  private readonly accessTokenState = signal<string | null>(readStoredAccessToken());
  private readonly refreshTokenState = signal<string | null>(readStoredRefreshToken());

  readonly session = this.sessionState.asReadonly();
  readonly user = computed(() => this.sessionState()?.user ?? null);
  readonly accessToken = this.accessTokenState.asReadonly();
  readonly refreshToken = this.refreshTokenState.asReadonly();

  get isAuthenticated(): boolean {
    return this.hasValidSession();
  }

  hasValidSession(): boolean {
    const session = this.sessionState();
    return (
      session !== null &&
      session.expiresAt > Date.now() &&
      this.accessTokenState() !== null
    );
  }

  hasAnyRole(roles: readonly AppRole[]): boolean {
    const currentRoles = this.user()?.roles ?? [];
    return roles.some((role) => currentRoles.includes(role));
  }

  setAccessToken(accessToken: string | null): void {
    this.accessTokenState.set(accessToken);
    persistAccessToken(accessToken);
  }

  setRefreshToken(refreshToken: string | null): void {
    this.refreshTokenState.set(refreshToken);
    persistRefreshToken(refreshToken);
  }

  establishSession(session: AuthSession, accessToken?: string, refreshToken?: string | null): void {
    this.sessionState.set(session);
    if (accessToken !== undefined) {
      this.setAccessToken(accessToken);
    }
    if (refreshToken !== undefined) {
      this.setRefreshToken(refreshToken);
    }
  }

  clearSession(): void {
    this.sessionState.set(null);
    this.setAccessToken(null);
    this.setRefreshToken(null);
  }
}
