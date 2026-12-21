import { HttpClient } from '@angular/common/http';
import type { HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { defer, map, tap } from 'rxjs';
import type { Observable } from 'rxjs';
import { API_BASE_URL } from './api.tokens';
import { debugLog, describeDataShape } from './debug-log';

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  get<T>(path: string, params?: HttpParams): Observable<T> {
    return this.trace(
      'GET',
      path,
      defer(() => this.http.get<T>(this.url(path), { params, observe: 'response' })),
    );
  }

  post<TResponse, TBody extends object>(path: string, body: TBody): Observable<TResponse> {
    return this.trace(
      'POST',
      path,
      defer(() =>
        this.http.post<TResponse>(this.url(path), body, { observe: 'response' }),
      ),
    );
  }

  patch<TResponse, TBody extends object>(path: string, body: TBody): Observable<TResponse> {
    return this.trace(
      'PATCH',
      path,
      defer(() =>
        this.http.patch<TResponse>(this.url(path), body, { observe: 'response' }),
      ),
    );
  }

  put<TResponse, TBody extends object>(path: string, body: TBody): Observable<TResponse> {
    return this.trace(
      'PUT',
      path,
      defer(() =>
        this.http.put<TResponse>(this.url(path), body, { observe: 'response' }),
      ),
    );
  }

  delete<TResponse>(path: string): Observable<TResponse> {
    return this.trace(
      'DELETE',
      path,
      defer(() =>
        this.http.delete<TResponse>(this.url(path), { observe: 'response' }),
      ),
    );
  }

  private trace<T>(
    method: string,
    path: string,
    request: Observable<HttpResponse<T>>,
  ): Observable<T> {
    const startedAt = Date.now();
    debugLog('api.request', { method, path });

    return request.pipe(
      tap({
        next: (response) => {
          debugLog('api.response', {
            method,
            path,
            status: response.status,
            durationMs: Date.now() - startedAt,
            dataShape: describeDataShape(response.body),
          });
        },
        error: (error: unknown) => {
          const status =
            typeof error === 'object' &&
            error !== null &&
            'status' in error &&
            typeof error.status === 'number'
              ? error.status
              : 0;
          const errorCode =
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            typeof error.code === 'string'
              ? error.code
              : undefined;

          debugLog('api.error', {
            method,
            path,
            status,
            durationMs: Date.now() - startedAt,
            errorCode,
          });
        },
      }),
      map((response) => response.body as T),
    );
  }

  private url(path: string): string {
    const normalizedPath = path.replace(/^\/+/, '');
    const normalizedBase = this.baseUrl.replace(/\/+$/, '');

    if (!normalizedBase) {
      throw new Error('API_BASE_URL has not been configured for this environment.');
    }

    return `${normalizedBase}/${normalizedPath}`;
  }
}
