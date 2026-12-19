import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { ApiClient } from './api-client.service';
import type { ExistingDestinationDto, ExistingTripDto } from './existing-backend.contracts';

/**
 * Read-only catalog adapter for the existing Node API.
 * It is not called by the public pages and remains inactive while API_BASE_URL is empty.
 */
@Injectable({ providedIn: 'root' })
export class ExistingCatalogApi {
  private readonly api = inject(ApiClient);

  getDestinations(): Observable<readonly ExistingDestinationDto[]> {
    return this.api.get<readonly ExistingDestinationDto[]>('/v1/destinations');
  }

  getTrips(): Observable<readonly ExistingTripDto[]> {
    return this.api.get<readonly ExistingTripDto[]>('/v1/trips');
  }
}
