import { inject } from '@angular/core';
import type { HttpInterceptorFn } from '@angular/common/http';
import { API_BASE_URL } from '../api/api.tokens';
import { AuthSessionStore } from './auth-session.store';

// prettier-ignore
export const authTokenInterceptor: HttpInterceptorFn = (request, next) => {
  const configuredBase = inject(API_BASE_URL);
  const apiBaseUrl = configuredBase.endsWith('/')
    ? configuredBase.slice(0, -1)
    : configuredBase;
  const accessToken = inject(AuthSessionStore).accessToken();

  if (
    !accessToken ||
    !apiBaseUrl ||
    !request.url.startsWith(`${apiBaseUrl}/`) ||
    request.headers.has('Authorization')
  ) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: { Authorization: `Bearer ${accessToken}` },
    }),
  );
};
