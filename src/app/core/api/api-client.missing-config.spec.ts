import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ApiClient } from './api-client.service';
import { API_BASE_URL } from './api.tokens';

describe('ApiClient missing configuration', () => {
  it('emits a clear observable error instead of throwing before subscription', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), ApiClient, { provide: API_BASE_URL, useValue: '' }],
    });
    const client = TestBed.inject(ApiClient);
    const request = client.get('/profile');

    await expect(firstValueFrom(request)).rejects.toThrow(
      'API_BASE_URL has not been configured for this environment.',
    );
  });
});
