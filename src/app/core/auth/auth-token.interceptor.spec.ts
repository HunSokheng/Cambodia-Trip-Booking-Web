import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { API_BASE_URL } from '../api/api.tokens';
import { AuthSessionStore } from './auth-session.store';
import { authTokenInterceptor } from './auth-token.interceptor';

describe('authTokenInterceptor', () => {
  let http: HttpTestingController;
  let client: HttpClient;
  let sessions: AuthSessionStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authTokenInterceptor])),
        provideHttpClientTesting(),
        AuthSessionStore,
        { provide: API_BASE_URL, useValue: 'https://api.example.test' },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    client = TestBed.inject(HttpClient);
    sessions = TestBed.inject(AuthSessionStore);
  });

  afterEach(() => http.verify());

  it('attaches the bearer token only to requests for the configured API origin', async () => {
    sessions.setAccessToken('fixture-access-token');
    const apiResponse = firstValueFrom(client.get('https://api.example.test/v1/profile'));
    const apiRequest = http.expectOne('https://api.example.test/v1/profile');
    expect(apiRequest.request.headers.get('Authorization')).toBe('Bearer fixture-access-token');
    apiRequest.flush([]);

    const externalResponse = firstValueFrom(client.get('https://other.example.test/data'));
    const externalRequest = http.expectOne('https://other.example.test/data');
    expect(externalRequest.request.headers.has('Authorization')).toBe(false);
    externalRequest.flush({ ok: true });

    await expect(apiResponse).resolves.toEqual([]);
    await expect(externalResponse).resolves.toEqual({ ok: true });
  });
});
