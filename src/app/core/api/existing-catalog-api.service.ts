import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { map } from 'rxjs';
import { ApiClient } from './api-client.service';
import {
  parseDestinationCollection,
  parseTripCollection,
  toCatalogDestination,
  toCatalogTrip,
} from './existing-catalog.mapper';
import type { CatalogDestination, CatalogTrip } from './existing-catalog.mapper';

/**
 * Read-only catalog adapter for the existing Node API.
 * It remains dormant until an approved non-production API URL is configured.
 * Unsubscribing from the returned HttpClient observable cancels the in-flight request.
 */
@Injectable({ providedIn: 'root' })
export class ExistingCatalogApi {
  private readonly api = inject(ApiClient);

  getDestinations(): Observable<readonly CatalogDestination[]> {
    return this.api.get<unknown>('/v1/destinations').pipe(
      map(parseDestinationCollection),
      map((items) => items.map(toCatalogDestination)),
    );
  }

  getTrips(): Observable<readonly CatalogTrip[]> {
    return this.api.get<unknown>('/v1/trips').pipe(
      map(parseTripCollection),
      map((items) => items.map(toCatalogTrip)),
    );
  }
}
