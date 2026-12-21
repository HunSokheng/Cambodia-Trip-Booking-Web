// prettier-ignore
import { inject, Injectable } from '@angular/core';
// prettier-ignore
import { catchError, finalize, forkJoin, map, of, shareReplay, switchMap, throwError, timer } from 'rxjs';
// prettier-ignore
import type { Observable, Subscription } from 'rxjs';
// prettier-ignore
import { ApiClient } from '../api/api-client.service';
// prettier-ignore
import { ApiError } from '../api/api-error';
import { debugLog } from '../api/debug-log';
// prettier-ignore
import type {
  ExistingAuthTokensDto,
  ExistingLoginRequest,
  ExistingProfileDto,
  ExistingRegisterRequest,
  ExistingRegistrationPendingDto,
} from '../api/existing-backend.contracts';
// prettier-ignore
import type { AppRole, AuthSession } from './auth.models';
// prettier-ignore
import { AuthSessionStore } from './auth-session.store';

// prettier-ignore
interface JwtClaims {
  readonly sub?: unknown;
  readonly exp?: unknown;
  readonly email?: unknown;
  readonly user_metadata?: unknown;
}

// prettier-ignore
// Owner-approved compatibility mapping for the four product roles.
// This normalizes the backend's legacy names; server-side RLS remains authoritative.
const BACKEND_ROLE_MAP: Readonly<Record<string, readonly AppRole[]>> = {
  traveller: ['customer'],
  customer: ['customer'],
  operator: ['operator'],
  admin: ['admin'],
  owner: ['super_admin', 'admin'],
  super_admin: ['super_admin', 'admin'],
};

// prettier-ignore
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// prettier-ignore
function readClaims(token: string): JwtClaims | null {
  const payload = token.split('.')[1];
  if (!payload) {
    return null;
  }

  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const value: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return isRecord(value) ? (value as JwtClaims) : null;
  } catch {
    return null;
  }
}

// prettier-ignore
function readBackendRole(value: unknown): string {
  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value) && typeof value[0] === 'string') {
    return value[0];
  }

  return '';
}

// prettier-ignore
function readProfile(value: unknown): ExistingProfileDto | null {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!isRecord(candidate)) {
    return null;
  }

  return {
    display_name:
      typeof candidate['display_name'] === 'string' ? candidate['display_name'] : '',
    phone: typeof candidate['phone'] === 'string' ? candidate['phone'] : '',
    contact_email:
      typeof candidate['contact_email'] === 'string' ? candidate['contact_email'] : '',
    home_country:
      typeof candidate['home_country'] === 'string' ? candidate['home_country'] : '',
  };
}

// prettier-ignore
@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly api = inject(ApiClient);
  private readonly sessions = inject(AuthSessionStore);
  private refreshTimer: Subscription | null = null;
  private refreshRequest: Observable<void> | null = null;

  signIn(email: string, password: string): Observable<void> {
    const request: ExistingLoginRequest = {
      email: email.trim(),
      password,
    };

    return this.api
      .post<ExistingAuthTokensDto, ExistingLoginRequest>('/v1/login', request)
      .pipe(switchMap((tokens) => this.establishSession(tokens, request.email)));
  }

  /**
   * Rehydrates the current tab's session after a page reload. The access token
   * is restored from sessionStorage, then the backend is queried for the
   * authoritative role and profile before protected routes are activated.
   */
  restoreSession(): Observable<void> {
    const accessToken = this.sessions.accessToken();
    const refreshToken = this.sessions.refreshToken();
    if (!accessToken) {
      return refreshToken
        ? this.refreshSession().pipe(catchError(() => of(undefined)))
        : of(undefined);
    }

    const claims = readClaims(accessToken);
    const expiresAt = typeof claims?.exp === 'number' ? claims.exp * 1000 : 0;
    if (!claims || typeof claims.sub !== 'string' || !Number.isFinite(expiresAt)) {
      this.stopRefreshTimer();
      this.sessions.clearSession();
      return of(undefined);
    }

    // Refresh before expiry so a protected page does not start a request with
    // a token that is about to become invalid. Supabase rotates refresh tokens.
    if (expiresAt <= Date.now() + 60_000) {
      return refreshToken
        ? this.refreshSession().pipe(catchError(() => of(undefined)))
        : this.expireSession();
    }

    const fallbackEmail = typeof claims.email === 'string' ? claims.email : '';
    return this.loadSession(accessToken, claims, expiresAt, fallbackEmail).pipe(
      catchError(() => {
        this.stopRefreshTimer();
        this.sessions.clearSession();
        return of(undefined);
      }),
    );
  }

  refreshSession(): Observable<void> {
    if (this.refreshRequest) return this.refreshRequest;
    const refreshToken = this.sessions.refreshToken();
    if (!refreshToken) return this.expireSession();

    const request = this.api
      .post<ExistingAuthTokensDto, { readonly refresh_token: string }>('/v1/refresh', {
        refresh_token: refreshToken,
      })
      .pipe(
        switchMap((tokens) => this.establishSession(tokens, this.sessions.user()?.email ?? '')),
        catchError((error: unknown) => {
          this.stopRefreshTimer();
          this.sessions.clearSession();
          return throwError(() => error);
        }),
        finalize(() => {
          this.refreshRequest = null;
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
    this.refreshRequest = request;
    return request;
  }

  private expireSession(): Observable<void> {
    this.stopRefreshTimer();
    this.sessions.clearSession();
    return of(undefined);
  }

  private stopRefreshTimer(): void {
    this.refreshTimer?.unsubscribe();
    this.refreshTimer = null;
  }

  private scheduleRefresh(expiresAt: number): void {
    this.stopRefreshTimer();
    const delay = Math.max(1_000, expiresAt - Date.now() - 60_000);
    this.refreshTimer = timer(delay).subscribe(() => {
      if (!this.sessions.refreshToken()) {
        this.sessions.clearSession();
        return;
      }
      this.refreshSession().subscribe({
        error: () => this.sessions.clearSession(),
      });
    });
  }

  register(fullName: string, email: string, password: string): Observable<boolean> {
    const request: ExistingRegisterRequest = {
      fullName: fullName.trim(),
      email: email.trim(),
      password,
    };

    return this.api
      .post<
        ExistingAuthTokensDto | ExistingRegistrationPendingDto,
        ExistingRegisterRequest
      >('/v1/register', request)
      .pipe(
        switchMap((response) => {
          if (
            'requires_email_confirmation' in response &&
            response.requires_email_confirmation
          ) {
            return of(true);
          }

          return this.establishSession(response as ExistingAuthTokensDto, request.email).pipe(
            map(() => false),
          );
        }),
      );
  }

  requestPasswordRecovery(email: string): Observable<void> {
    return this.api
      .post<unknown, { readonly email: string }>('/v1/password/recovery', {
        email: email.trim(),
      })
      .pipe(map(() => undefined));
  }

  completePasswordReset(accessToken: string, password: string): Observable<void> {
    this.stopRefreshTimer();
    this.sessions.setAccessToken(accessToken);

    return this.api
      .post<unknown, { readonly password: string }>('/v1/password/update', { password })
      .pipe(
        map(() => undefined),
        finalize(() => this.sessions.clearSession()),
      );
  }

  signOut(): Observable<void> {
    this.stopRefreshTimer();
    return this.api.post<unknown, Record<string, never>>('/v1/logout', {}).pipe(
      map(() => undefined),
      finalize(() => this.sessions.clearSession()),
    );
  }

  private establishSession(
    tokens: ExistingAuthTokensDto,
    fallbackEmail: string,
  ): Observable<void> {
    const claims = readClaims(tokens.access_token);
    const expiresAt = typeof claims?.exp === 'number' ? claims.exp * 1000 : 0;

    if (
      !claims ||
      typeof claims.sub !== 'string' ||
      !Number.isFinite(expiresAt) ||
      expiresAt <= Date.now()
    ) {
      this.sessions.clearSession();
      return throwError(
        () =>
          new ApiError(
            'The identity provider returned an invalid or expired session.',
            502,
            'AUTH_SESSION_INVALID',
          ),
      );
    }

    this.sessions.setAccessToken(tokens.access_token);
    this.sessions.setRefreshToken(tokens.refresh_token);
    return this.loadSession(tokens.access_token, claims, expiresAt, fallbackEmail);
  }

  private loadSession(
    accessToken: string,
    claims: JwtClaims,
    expiresAt: number,
    fallbackEmail: string,
  ): Observable<void> {
    return forkJoin({
      role: this.api.get<unknown>('/v1/me/role'),
      profile: this.api.get<unknown>('/v1/profile'),
    }).pipe(
      map(({ role, profile }) => {
        const appRoles = BACKEND_ROLE_MAP[readBackendRole(role)];
        if (!appRoles) {
          throw new ApiError(
            'This account does not have a supported application role.',
            403,
            'AUTH_ROLE_UNSUPPORTED',
          );
        }

        const profileDto = readProfile(profile);
        const metadata = isRecord(claims.user_metadata) ? claims.user_metadata : {};
        const email =
          (typeof claims.email === 'string' && claims.email) ||
          profileDto?.contact_email ||
          fallbackEmail;
        const displayName =
          profileDto?.display_name ||
          (typeof metadata['full_name'] === 'string' ? metadata['full_name'] : '') ||
          email;
        const session: AuthSession = {
          user: {
            id: claims.sub as string,
            email,
            displayName,
            roles: appRoles,
          },
          expiresAt,
        };

        this.sessions.establishSession(session, accessToken);
        this.scheduleRefresh(expiresAt);
        debugLog('auth.session.established', { roles: appRoles });
      }),
      catchError((error: unknown) => {
        this.stopRefreshTimer();
        this.sessions.clearSession();
        return throwError(() => error);
      }),
    );
  }
}
