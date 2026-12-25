import { computed, Injectable, signal } from '@angular/core';
import type { AuthSession, AppRole } from './auth.models';

const ACCESS_TOKEN_STORAGE_KEY = 'cambodia-trip-booking.auth.access-token';

function readStoredAccessToken(): string | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  } catch {
    return null;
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

  readonly session = this.sessionState.asReadonly();
  readonly user = computed(() => this.sessionState()?.user ?? null);
  readonly accessToken = this.accessTokenState.asReadonly();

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

  establishSession(session: AuthSession, accessToken?: string): void {
    this.sessionState.set(session);
    if (accessToken !== undefined) {
      this.setAccessToken(accessToken);
    }
  }

  clearSession(): void {
    this.sessionState.set(null);
    this.setAccessToken(null);
  }
}
