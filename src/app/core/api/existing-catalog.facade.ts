import { inject, Injectable, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import type { Observable } from 'rxjs';
import { ApiError } from './api-error';
import { ExistingCatalogApi } from './existing-catalog-api.service';
import type { CatalogDestination, CatalogTrip } from './existing-catalog.mapper';

export type CatalogLoadStatus = 'idle' | 'loading' | 'loaded' | 'empty' | 'error';

export interface CatalogLoadState<T> {
  readonly status: CatalogLoadStatus;
  readonly data: readonly T[];
  readonly error: ApiError | null;
}

const initialState = <T>(): CatalogLoadState<T> => ({
  status: 'idle',
  data: [],
  error: null,
});

function normalizeError(error: unknown): ApiError {
  return error instanceof ApiError
    ? error
    : new ApiError(
        'The catalog could not be loaded. Please try again.',
        0,
        'CATALOG_REQUEST_FAILED',
      );
}

/**
 * Lazy read-only state facade. No network request is made until a page calls load.
 * A retry starts a fresh GET request; cancel unsubscribes and aborts the in-flight request.
 */
@Injectable({ providedIn: 'root' })
export class ExistingCatalogFacade {
  readonly destinations = signal<CatalogLoadState<CatalogDestination>>(initialState());
  readonly trips = signal<CatalogLoadState<CatalogTrip>>(initialState());

  private destinationRequest?: Subscription;
  private tripRequest?: Subscription;

  private readonly catalog = inject(ExistingCatalogApi);

  loadDestinations(): void {
    this.destinationRequest?.unsubscribe();
    this.destinations.set({ status: 'loading', data: [], error: null });
    this.destinationRequest = this.subscribe(
      () => this.catalog.getDestinations(),
      (state) => this.destinations.set(state),
    );
  }

  retryDestinations(): void {
    this.loadDestinations();
  }

  cancelDestinations(): void {
    this.destinationRequest?.unsubscribe();
    this.destinationRequest = undefined;
    if (this.destinations().status === 'loading') {
      this.destinations.set(initialState());
    }
  }

  loadTrips(): void {
    this.tripRequest?.unsubscribe();
    this.trips.set({ status: 'loading', data: [], error: null });
    this.tripRequest = this.subscribe(
      () => this.catalog.getTrips(),
      (state) => this.trips.set(state),
    );
  }

  retryTrips(): void {
    this.loadTrips();
  }

  cancelTrips(): void {
    this.tripRequest?.unsubscribe();
    this.tripRequest = undefined;
    if (this.trips().status === 'loading') {
      this.trips.set(initialState());
    }
  }

  private subscribe<T>(
    request: () => Observable<readonly T[]>,
    update: (state: CatalogLoadState<T>) => void,
  ): Subscription {
    try {
      return request().subscribe({
        next: (data) =>
          update({
            status: data.length === 0 ? 'empty' : 'loaded',
            data,
            error: null,
          }),
        error: (error: unknown) =>
          update({
            status: 'error',
            data: [],
            error: normalizeError(error),
          }),
      });
    } catch (error) {
      update({
        status: 'error',
        data: [],
        error: normalizeError(error),
      });
      return new Subscription();
    }
  }
}
