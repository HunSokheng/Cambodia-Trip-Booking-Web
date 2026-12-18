import { computed, Injectable, signal } from '@angular/core';
import type { AuthSession, AppRole } from './auth.models';

@Injectable({ providedIn: 'root' })
export class AuthSessionStore {
  private readonly sessionState = signal<AuthSession | null>(null);

  readonly session = this.sessionState.asReadonly();
  readonly user = computed(() => this.sessionState()?.user ?? null);
  readonly isAuthenticated = computed(() => this.sessionState() !== null);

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
