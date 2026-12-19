import { HttpClient } from '@angular/common/http';
import type { HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { defer } from 'rxjs';
import type { Observable } from 'rxjs';
import { API_BASE_URL } from './api.tokens';

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  get<T>(path: string, params?: HttpParams): Observable<T> {
    return defer(() => this.http.get<T>(this.url(path), { params }));
  }

  post<TResponse, TBody extends object>(path: string, body: TBody): Observable<TResponse> {
    return defer(() => this.http.post<TResponse>(this.url(path), body));
  }

  patch<TResponse, TBody extends object>(path: string, body: TBody): Observable<TResponse> {
    return defer(() => this.http.patch<TResponse>(this.url(path), body));
  }

  put<TResponse, TBody extends object>(path: string, body: TBody): Observable<TResponse> {
    return defer(() => this.http.put<TResponse>(this.url(path), body));
  }

  delete<TResponse>(path: string): Observable<TResponse> {
    return defer(() => this.http.delete<TResponse>(this.url(path)));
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
