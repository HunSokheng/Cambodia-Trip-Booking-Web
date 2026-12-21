import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import type { Observable } from 'rxjs';
import { ApiClient } from './api-client.service';
import type {
  ExistingBookingRequestDto,
  ExistingDestinationDto,
  ExistingAdminCustomerDto,
  ExistingFavoriteDto,
  ExistingFavoriteInput,
  ExistingNotificationDto,
  ExistingSupportTicketCreateInput,
  ExistingSupportTicketDto,
  ExistingSupportTicketUpdateInput,
  ExistingPaymentReferenceRequest,
  ExistingPaymentReviewRequest,
  ExistingProfileDto,
  ExistingTripDto,
} from './existing-backend.contracts';

// prettier-ignore
export interface TravellerProfileInput {
  readonly p_name: string;
  readonly p_phone: string;
  readonly p_email: string;
  readonly p_country: string;
}

// prettier-ignore
export interface BookingRequestInput {
  readonly p_trip: string;
  readonly p_date: string;
  readonly p_count: number;
  readonly p_price: number;
  readonly p_name: string;
  readonly p_email: string;
  readonly p_phone: string;
  readonly p_notes: string;
}

export interface AdminCustomerCreateInput {
  readonly email: string;
  readonly fullName: string;
  readonly phone: string;
  readonly homeCountry: string;
}

// prettier-ignore
export type DestinationCreateInput = Pick<
  ExistingDestinationDto,
  'id' | 'name' | 'province' | 'category'
> &
  Partial<Omit<ExistingDestinationDto, 'id' | 'name' | 'province' | 'category'>>;

// prettier-ignore
export type DestinationUpdateInput = Partial<Omit<ExistingDestinationDto, 'id'>>;

// prettier-ignore
export type TripCreateInput = Pick<
  ExistingTripDto,
  'id' | 'destination_id' | 'title' | 'price_per_person' | 'duration_days' | 'max_group_size'
> &
  Partial<
    Omit<
      ExistingTripDto,
      'id' | 'destination_id' | 'title' | 'price_per_person' | 'duration_days' | 'max_group_size'
    >
  >;

// prettier-ignore
export type TripUpdateInput = Partial<Omit<ExistingTripDto, 'id'>>;

// prettier-ignore
@Injectable({ providedIn: 'root' })
export class PortalApiService {
  private readonly api = inject(ApiClient);

  getProfile(): Observable<ExistingProfileDto | null> {
    return this.api.get<ExistingProfileDto[]>('/v1/profile').pipe(
      map((profiles) => profiles[0] ?? null),
    );
  }

  saveProfile(profile: TravellerProfileInput): Observable<void> {
    return this.api
      .post<unknown, TravellerProfileInput>('/v1/profile', profile)
      .pipe(map(() => undefined));
  }

  getCustomerFavorites(): Observable<ExistingFavoriteDto[]> {
    return this.api.get<ExistingFavoriteDto[]>('/v1/favorites');
  }

  addFavorite(input: ExistingFavoriteInput): Observable<ExistingFavoriteDto[]> {
    return this.api.post<ExistingFavoriteDto[], ExistingFavoriteInput>('/v1/favorites', input);
  }

  removeFavorite(id: string): Observable<ExistingFavoriteDto[]> {
    return this.api.delete<ExistingFavoriteDto[]>(`/v1/favorites/${encodeURIComponent(id)}`);
  }

  getCustomerNotifications(): Observable<ExistingNotificationDto[]> {
    return this.api.get<ExistingNotificationDto[]>('/v1/notifications');
  }

  markNotificationRead(id: string): Observable<void> {
    return this.api.patch<unknown, { readonly read: true }>(
      `/v1/notifications/${encodeURIComponent(id)}`,
      { read: true },
    ).pipe(map(() => undefined));
  }

  getCustomerSupportTickets(): Observable<ExistingSupportTicketDto[]> {
    return this.api.get<ExistingSupportTicketDto[]>('/v1/support/tickets');
  }

  createSupportTicket(input: ExistingSupportTicketCreateInput): Observable<ExistingSupportTicketDto> {
    return this.api.post<ExistingSupportTicketDto, ExistingSupportTicketCreateInput>(
      '/v1/support/tickets', input,
    );
  }

  getAdminSupportTickets(): Observable<ExistingSupportTicketDto[]> {
    return this.api.get<ExistingSupportTicketDto[]>('/v1/admin/support/tickets');
  }

  updateAdminSupportTicket(id: string, input: ExistingSupportTicketUpdateInput): Observable<ExistingSupportTicketDto[]> {
    return this.api.patch<ExistingSupportTicketDto[], ExistingSupportTicketUpdateInput>(
      `/v1/admin/support/tickets/${encodeURIComponent(id)}`, input,
    );
  }

  getCustomerBookings(): Observable<ExistingBookingRequestDto[]> {
    return this.api.get<ExistingBookingRequestDto[]>('/v1/bookings');
  }

  requestBooking(request: BookingRequestInput): Observable<ExistingBookingRequestDto> {
    return this.api.post<ExistingBookingRequestDto, BookingRequestInput>(
      '/v1/bookings',
      request,
    );
  }

  cancelBooking(bookingId: string): Observable<ExistingBookingRequestDto> {
    return this.api.post<ExistingBookingRequestDto, { readonly p_id: string }>(
      '/v1/bookings/cancel',
      { p_id: bookingId },
    );
  }

  submitPaymentReference(request: ExistingPaymentReferenceRequest): Observable<void> {
    return this.api
      .post<unknown, ExistingPaymentReferenceRequest>('/v1/bookings/payment', request)
      .pipe(map(() => undefined));
  }

  getAdminCustomers(): Observable<ExistingAdminCustomerDto[]> {
    return this.api.get<ExistingAdminCustomerDto[]>('/v1/admin/customers');
  }

  createAdminCustomer(input: AdminCustomerCreateInput): Observable<ExistingAdminCustomerDto> {
    return this.api.post<ExistingAdminCustomerDto, AdminCustomerCreateInput>(
      '/v1/admin/customers',
      input,
    );
  }

  getAdminBookings(): Observable<ExistingBookingRequestDto[]> {
    return this.api.get<ExistingBookingRequestDto[]>('/v1/admin/bookings');
  }

  reviewPayment(request: ExistingPaymentReviewRequest): Observable<void> {
    return this.api
      .post<unknown, ExistingPaymentReviewRequest>('/v1/admin/bookings/payment', request)
      .pipe(map(() => undefined));
  }

  getAdminDestinations(): Observable<ExistingDestinationDto[]> {
    return this.api.get<ExistingDestinationDto[]>('/v1/admin/destinations');
  }

  createDestination(input: DestinationCreateInput): Observable<ExistingDestinationDto[]> {
    return this.api.post<ExistingDestinationDto[], DestinationCreateInput>(
      '/v1/admin/destinations',
      input,
    );
  }

  updateDestination(
    id: string,
    input: DestinationUpdateInput,
  ): Observable<ExistingDestinationDto[]> {
    return this.api.patch<ExistingDestinationDto[], DestinationUpdateInput>(
      `/v1/admin/destinations/${encodeURIComponent(id)}`,
      input,
    );
  }

  deleteDestination(id: string): Observable<ExistingDestinationDto[]> {
    return this.api.delete<ExistingDestinationDto[]>(
      `/v1/admin/destinations/${encodeURIComponent(id)}`,
    );
  }

  getAdminTrips(): Observable<ExistingTripDto[]> {
    return this.api.get<ExistingTripDto[]>('/v1/admin/trips');
  }

  createTrip(input: TripCreateInput): Observable<ExistingTripDto[]> {
    return this.api.post<ExistingTripDto[], TripCreateInput>('/v1/admin/trips', input);
  }

  updateTrip(id: string, input: TripUpdateInput): Observable<ExistingTripDto[]> {
    return this.api.patch<ExistingTripDto[], TripUpdateInput>(
      `/v1/admin/trips/${encodeURIComponent(id)}`,
      input,
    );
  }

  deleteTrip(id: string): Observable<ExistingTripDto[]> {
    return this.api.delete<ExistingTripDto[]>(
      `/v1/admin/trips/${encodeURIComponent(id)}`,
    );
  }
}
