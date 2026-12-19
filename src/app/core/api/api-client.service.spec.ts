import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ApiClient } from './api-client.service';
import { apiErrorInterceptor } from './api-error.interceptor';
import { ApiError } from './api-error';
import { API_BASE_URL } from './api.tokens';

// prettier-ignore
describe('ApiClient integration', () => {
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

  afterEach(() => {
    http.verify();
  });

  it('sends typed GET requests through the configured API base URL', async () => {
    const response = firstValueFrom(
      client.get<{ readonly items: readonly string[] }>('/destinations'),
    );
    const request = http.expectOne('https://api.example.test/v1/destinations');
    expect(request.request.method).toBe('GET');
    request.flush({ items: ['Angkor Wat'] });

    await expect(response).resolves.toEqual({ items: ['Angkor Wat'] });
  });

  it('normalizes server errors into the shared ApiError type', async () => {
    const response = firstValueFrom(client.get('/destinations'));
    const request = http.expectOne('https://api.example.test/v1/destinations');
    request.flush(
      { message: 'Service unavailable', code: 'SERVICE_UNAVAILABLE', traceId: 'trace-test' },
      { status: 503, statusText: 'Service Unavailable' },
    );

    await expect(response).rejects.toBeInstanceOf(ApiError);
    await expect(response).rejects.toMatchObject({
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
      traceId: 'trace-test',
    });
  });

  it('uses the backend error field when the API returns its native error envelope', async () => {
    const response = firstValueFrom(client.get('/destinations'));
    const request = http.expectOne('https://api.example.test/v1/destinations');
    request.flush(
      { error: 'Service unavailable' },
      { status: 503, statusText: 'Service Unavailable' },
    );

    await expect(response).rejects.toBeInstanceOf(ApiError);
    await expect(response).rejects.toMatchObject({
      message: 'Service unavailable',
      status: 503,
    });
  });

  it('uses FastAPI detail errors when the backend returns a validation response', async () => {
    const response = firstValueFrom(client.get('/destinations'));
    const request = http.expectOne('https://api.example.test/v1/destinations');
    request.flush({ detail: 'Trip not found' }, { status: 404, statusText: 'Not Found' });

    await expect(response).rejects.toBeInstanceOf(ApiError);
    await expect(response).rejects.toMatchObject({
      message: 'Trip not found',
      status: 404,
    });
  });
});

describe('ApiClient missing configuration', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        ApiClient,
        { provide: API_BASE_URL, useValue: '' },
      ],
    });
  });

  it('emits a clear observable error instead of throwing before subscription', async () => {
    const clientWithoutBaseUrl = TestBed.inject(ApiClient);
    const request = clientWithoutBaseUrl.get('/profile');

    await expect(firstValueFrom(request)).rejects.toThrow(
      'API_BASE_URL has not been configured for this environment.',
    );
  });
});
