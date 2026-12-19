import { HttpErrorResponse } from '@angular/common/http';
import type { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError } from './api-error';
import type { ApiErrorPayload } from './api-error';

export const apiErrorInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      const payload = isApiErrorPayload(error.error) ? error.error : undefined;
      const message =
        (typeof payload?.message === 'string' && payload.message) ||
        (typeof payload?.error === 'string' && payload.error) ||
        (typeof payload?.detail === 'string' && payload.detail) ||
        (error.status === 0
          ? 'The service is currently unavailable. Please try again.'
          : 'The request could not be completed.');

      return throwError(() => new ApiError(message, error.status, payload?.code, payload?.traceId));
    }),
  );

function isApiErrorPayload(value: unknown): value is ApiErrorPayload {
  return typeof value === 'object' && value !== null;
}
