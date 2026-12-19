import { computed, Injectable, signal } from '@angular/core';
import type { AuthSession, AppRole } from './auth.models';

// prettier-ignore
@Injectable({ providedIn: 'root' })
export class AuthSessionStore {
  private readonly sessionState = signal<AuthSession | null>(null);
  private readonly accessTokenState = signal<string | null>(null);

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

  setAccessToken(accessToken: string): void {
    this.accessTokenState.set(accessToken);
  }

  establishSession(session: AuthSession, accessToken?: string): void {
    this.sessionState.set(session);
    if (accessToken !== undefined) {
      this.accessTokenState.set(accessToken);
    }
  }

  clearSession(): void {
    this.sessionState.set(null);
    this.accessTokenState.set(null);
  }
}
