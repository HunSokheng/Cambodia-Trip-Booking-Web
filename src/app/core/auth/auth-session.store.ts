import { computed, Injectable, signal } from '@angular/core';
import type { AuthSession, AppRole } from './auth.models';

@Injectable({ providedIn: 'root' })
export class AuthSessionStore {
  private readonly sessionState = signal<AuthSession | null>(null);

  readonly session = this.sessionState.asReadonly();
  readonly user = computed(() => this.sessionState()?.user ?? null);

  /**
   * Evaluate expiry whenever the value is read instead of caching a boolean
   * that can remain true after the session's expiresAt timestamp has passed.
   */
  get isAuthenticated(): boolean {
    return this.hasValidSession();
  }

  hasValidSession(): boolean {
    const session = this.sessionState();
    return session !== null && session.expiresAt > Date.now();
  }

  hasAnyRole(roles: readonly AppRole[]): boolean {
    const currentRoles = this.user()?.roles ?? [];
    return roles.some((role) => currentRoles.includes(role));
  }

  establishSession(session: AuthSession): void {
    this.sessionState.set(session);
  }

  clearSession(): void {
    this.sessionState.set(null);
  }
}
