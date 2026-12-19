import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ApiClient } from './api-client.service';
import { apiErrorInterceptor } from './api-error.interceptor';
import { ApiError } from './api-error';
import { API_BASE_URL } from './api.tokens';

describe('ApiClient', () => {
  let client: ApiClient;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        ApiClient,
        { provide: API_BASE_URL, useValue: 'https://api.example.test/v1' },
      ],
    });
    client = TestBed.inject(ApiClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends a GET request to the API base URL', async () => {
    const result = firstValueFrom(client.get('/destinations'));
    const request = http.expectOne('https://api.example.test/v1/destinations');
    request.flush({ ok: true });
    await expect(result).resolves.toEqual({ ok: true });
  });

  it('preserves the backend error message', async () => {
    const result = firstValueFrom(client.get('/destinations'));
    const request = http.expectOne('https://api.example.test/v1/destinations');
    request.flush(
      { error: 'Service unavailable' },
      { status: 503, statusText: 'Service Unavailable' },
    );
    await expect(result).rejects.toBeInstanceOf(ApiError);
    await expect(result).rejects.toMatchObject({
      message: 'Service unavailable',
      status: 503,
    });
  });

  it('reads FastAPI detail errors', async () => {
    const result = firstValueFrom(client.get('/destinations'));
    const request = http.expectOne('https://api.example.test/v1/destinations');
    request.flush(
      { detail: 'Trip not found' },
      { status: 404, statusText: 'Not Found' },
    );
    await expect(result).rejects.toBeInstanceOf(ApiError);
    await expect(result).rejects.toMatchObject({
      message: 'Trip not found',
      status: 404,
    });
  });
});
