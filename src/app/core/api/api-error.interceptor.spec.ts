import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ApiError } from './api-error';
import { ApiClient } from './api-client.service';
import { API_BASE_URL } from './api.tokens';
import { apiErrorInterceptor } from './api-error.interceptor';

describe('FastAPI error responses', () => {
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

  it('uses the detail field from a FastAPI error response', async () => {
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
