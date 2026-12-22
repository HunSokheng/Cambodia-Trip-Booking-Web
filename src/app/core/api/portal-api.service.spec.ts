import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ApiClient } from './api-client.service';
import { API_BASE_URL } from './api.tokens';
import { PortalApiService } from './portal-api.service';

// prettier-ignore
describe('PortalApiService', () => {
  let api: PortalApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ApiClient,
        PortalApiService,
        { provide: API_BASE_URL, useValue: 'https://api.example.test' },
      ],
    });
    api = TestBed.inject(PortalApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('reads and saves only the signed-in traveller profile through fixed API routes', async () => {
    const profileResponse = firstValueFrom(api.getProfile());
    http.expectOne('https://api.example.test/v1/profile').flush([
      {
        display_name: 'Test Traveller',
        phone: '012345678',
        contact_email: 'traveller@example.org',
        home_country: 'Cambodia',
      },
    ]);
    await expect(profileResponse).resolves.toEqual({
      display_name: 'Test Traveller',
      phone: '012345678',
      contact_email: 'traveller@example.org',
      home_country: 'Cambodia',
    });

    const saveResponse = firstValueFrom(
      api.saveProfile({
        p_name: 'Updated Traveller',
        p_phone: '012345678',
        p_email: 'traveller@example.org',
        p_country: 'Cambodia',
      }),
    );
    const saveRequest = http.expectOne('https://api.example.test/v1/profile');
    expect(saveRequest.request.method).toBe('POST');
    expect(saveRequest.request.body).toEqual({
      p_name: 'Updated Traveller',
      p_phone: '012345678',
      p_email: 'traveller@example.org',
      p_country: 'Cambodia',
    });
    saveRequest.flush(null);
    await expect(saveResponse).resolves.toBeUndefined();
  });

  it('loads customer bookings and sends cancellation/payment RPC payloads', async () => {
    const bookingsResponse = firstValueFrom(api.getCustomerBookings());
    http.expectOne('https://api.example.test/v1/bookings').flush([]);
    await expect(bookingsResponse).resolves.toEqual([]);

    const cancellation = firstValueFrom(api.cancelBooking('booking-1'));
    const cancelRequest = http.expectOne('https://api.example.test/v1/bookings/cancel');
    expect(cancelRequest.request.body).toEqual({ p_id: 'booking-1' });
    cancelRequest.flush({ id: 'booking-1' });
    await expect(cancellation).resolves.toEqual({ id: 'booking-1' });

    const payment = firstValueFrom(
      api.submitPaymentReference({
        p_booking_id: 'booking-1',
        p_reference: 'ABA-123456',
      }),
    );
    const paymentRequest = http.expectOne('https://api.example.test/v1/bookings/payment');
    expect(paymentRequest.request.body).toEqual({
      p_booking_id: 'booking-1',
      p_reference: 'ABA-123456',
    });
    paymentRequest.flush({});
    await expect(payment).resolves.toBeUndefined();
  });

  it('loads, creates and removes customer favorites through authenticated routes', async () => {
    const favoritesResponse = firstValueFrom(api.getCustomerFavorites());
    http.expectOne('https://api.example.test/v1/favorites').flush([]);
    await expect(favoritesResponse).resolves.toEqual([]);

    const create = firstValueFrom(api.addFavorite({ trip_id: 'angkor_temple' }));
    const createRequest = http.expectOne('https://api.example.test/v1/favorites');
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.body).toEqual({ trip_id: 'angkor_temple' });
    createRequest.flush([{ id: 'favorite-1', trip_id: 'angkor_temple' }]);
    await expect(create).resolves.toEqual([{ id: 'favorite-1', trip_id: 'angkor_temple' }]);

    const remove = firstValueFrom(api.removeFavorite('favorite-1'));
    const removeRequest = http.expectOne('https://api.example.test/v1/favorites/favorite-1');
    expect(removeRequest.request.method).toBe('DELETE');
    removeRequest.flush([{ id: 'favorite-1' }]);
    await expect(remove).resolves.toEqual([{ id: 'favorite-1' }]);
  });

  it('loads notifications and customer support tickets and sends owner-scoped mutations', async () => {
    const notificationsResponse = firstValueFrom(api.getCustomerNotifications());
    http.expectOne('https://api.example.test/v1/notifications').flush([]);
    await expect(notificationsResponse).resolves.toEqual([]);

    const markRead = firstValueFrom(api.markNotificationRead('notification-1'));
    const markRequest = http.expectOne('https://api.example.test/v1/notifications/notification-1');
    expect(markRequest.request.method).toBe('PATCH');
    expect(markRequest.request.body).toEqual({ read: true });
    markRequest.flush({});
    await expect(markRead).resolves.toBeUndefined();

    const ticketsResponse = firstValueFrom(api.getCustomerSupportTickets());
    http.expectOne('https://api.example.test/v1/support/tickets').flush([]);
    await expect(ticketsResponse).resolves.toEqual([]);

    const createTicket = firstValueFrom(api.createSupportTicket({
      subject: 'Booking question',
      message: 'Please help with my booking.',
    }));
    const createRequest = http.expectOne('https://api.example.test/v1/support/tickets');
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.body).toEqual({
      subject: 'Booking question',
      message: 'Please help with my booking.',
    });
    createRequest.flush({id:'ticket-1',status:'open'});
    await expect(createTicket).resolves.toEqual({id:'ticket-1',status:'open'});
  });

  it('loads and updates administrator support tickets through protected routes', async () => {
    const list = firstValueFrom(api.getAdminSupportTickets());
    const listRequest = http.expectOne('https://api.example.test/v1/admin/support/tickets');
    expect(listRequest.request.method).toBe('GET');
    listRequest.flush([]);
    await expect(list).resolves.toEqual([]);

    const update = firstValueFrom(api.updateAdminSupportTicket('ticket-1', {
      status: 'resolved',
      admin_reply: 'Resolved after review.',
    }));
    const updateRequest = http.expectOne('https://api.example.test/v1/admin/support/tickets/ticket-1');
    expect(updateRequest.request.method).toBe('PATCH');
    expect(updateRequest.request.body).toEqual({
      status: 'resolved',
      admin_reply: 'Resolved after review.',
    });
    updateRequest.flush([{id:'ticket-1',status:'resolved'}]);
    await expect(update).resolves.toEqual([{id:'ticket-1',status:'resolved'}]);
  });

  it('loads the admin customer directory through the protected API route', async () => {
    const result = firstValueFrom(api.getAdminCustomers());
    const request = http.expectOne('https://api.example.test/v1/admin/customers');
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        id: 'customer-1',
        display_name: 'Customer One',
        contact_email: 'customer@example.com',
        phone: '+855 123 4567',
        home_country: 'Cambodia',
        created_at: '2026-12-20T00:00:00.000Z',
      },
    ]);
    await expect(result).resolves.toEqual([
      {
        id: 'customer-1',
        display_name: 'Customer One',
        contact_email: 'customer@example.com',
        phone: '+855 123 4567',
        home_country: 'Cambodia',
        created_at: '2026-12-20T00:00:00.000Z',
      },
    ]);
  });

  it('creates a customer through the protected admin invitation endpoint', async () => {
    const input = {
      email: 'new.customer@example.com',
      fullName: 'New Customer',
      phone: '+85512345678',
      homeCountry: 'Cambodia',
    };
    const result = firstValueFrom(api.createAdminCustomer(input));
    const request = http.expectOne('https://api.example.test/v1/admin/customers');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(input);
    const customer = {
      id: 'customer-new',
      display_name: 'New Customer',
      contact_email: 'new.customer@example.com',
      phone: '+85512345678',
      home_country: 'Cambodia',
      created_at: '2026-12-20T00:00:00.000Z',
    };
    request.flush(customer);
    await expect(result).resolves.toEqual(customer);
  });

  it('loads admin booking data and submits payment review decisions', async () => {
    const bookingsResponse = firstValueFrom(api.getAdminBookings());
    http.expectOne('https://api.example.test/v1/admin/bookings').flush([]);
    await expect(bookingsResponse).resolves.toEqual([]);

    const review = firstValueFrom(
      api.reviewPayment({
        p_booking_id: 'booking-1',
        p_approved: true,
        p_note: 'Reference verified',
      }),
    );
    const reviewRequest = http.expectOne('https://api.example.test/v1/admin/bookings/payment');
    expect(reviewRequest.request.body).toEqual({
      p_booking_id: 'booking-1',
      p_approved: true,
      p_note: 'Reference verified',
    });
    reviewRequest.flush({});
    await expect(review).resolves.toBeUndefined();
  });

  it('uses admin-only catalogue routes for destination and trip mutations', async () => {
    const create = firstValueFrom(
      api.createDestination({
        id: 'koh-rong',
        name: 'Koh Rong',
        province: 'Preah Sihanouk',
        category: 'beaches',
      }),
    );
    const createRequest = http.expectOne('https://api.example.test/v1/admin/destinations');
    expect(createRequest.request.method).toBe('POST');
    createRequest.flush([{ id: 'koh-rong' }]);
    await expect(create).resolves.toEqual([{ id: 'koh-rong' }]);

    const update = firstValueFrom(
      api.updateTrip('island-escape', { title: 'Island escape updated' }),
    );
    const updateRequest = http.expectOne(
      'https://api.example.test/v1/admin/trips/island-escape',
    );
    expect(updateRequest.request.method).toBe('PATCH');
    expect(updateRequest.request.body).toEqual({ title: 'Island escape updated' });
    updateRequest.flush([{ id: 'island-escape', title: 'Island escape updated' }]);
    await expect(update).resolves.toEqual([
      { id: 'island-escape', title: 'Island escape updated' },
    ]);
  });
});
