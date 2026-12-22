import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import type {
  ExistingBookingRequestDto,
  ExistingDestinationDto,
} from '../../core/api/existing-backend.contracts';
import { ApiError } from '../../core/api/api-error';
import { PortalApiService } from '../../core/api/portal-api.service';
import { LocalizationService } from '../../core/i18n/localization.service';
import { AdminPortalDataPage } from './admin-portal-data.page';

const booking: ExistingBookingRequestDto = {
  id: 'booking-12345678',
  user_id: 'user-1',
  trip_id: 'trip-1',
  departure_date: '2027-01-15',
  travellers: 2,
  unit_price_snapshot: 50,
  total_amount_snapshot: 100,
  currency: 'USD',
  status: 'requested',
  payment_method: 'aba_khqr',
  payment_reference: 'ABA-1234',
  payment_status: 'pending',
  payment_submitted_at: '2026-12-20T00:00:00Z',
  payment_verified_at: null,
  payment_review_note: '',
};

const destination: ExistingDestinationDto = {
  id: 'angkor-wat',
  name: 'Angkor Wat',
  khmer_name: 'អង្គរវត្ត',
  province: 'Siem Reap',
  category: 'temples',
  tagline: null,
  description: null,
  image_asset: null,
  best_time_to_visit: null,
  suggested_stay: null,
  getting_there: null,
  entry_info: null,
  highlights: [],
  travel_tips: [],
  is_featured: true,
  is_published: true,
};

function createPage(pageKey: string, overrides: Record<string, unknown> = {}) {
  const routeData = new BehaviorSubject({ pageKey });
  const api = {
    getAdminBookings: vi.fn(() => of([booking])),
    getAdminCustomers: vi.fn(() => of([])),
    getAdminSupportTickets: vi.fn(() => of([])),
    updateAdminSupportTicket: vi.fn(() => of([])),
    createAdminCustomer: vi.fn(() =>
      of({
        id: 'customer-new',
        display_name: 'New Customer',
        contact_email: 'new.customer@example.com',
        phone: '+85512345678',
        home_country: 'Cambodia',
        created_at: '2026-12-20T00:00:00.000Z',
      }),
    ),
    reviewPayment: vi.fn(() => of(undefined)),
    getAdminDestinations: vi.fn(() => of([destination])),
    createDestination: vi.fn(() => of([destination])),
    updateDestination: vi.fn(() => of([destination])),
    deleteDestination: vi.fn(() => of([destination])),
    getAdminTrips: vi.fn(() => of([])),
    createTrip: vi.fn(() => of([])),
    updateTrip: vi.fn(() => of([])),
    deleteTrip: vi.fn(() => of([])),
    ...overrides,
  };

  TestBed.configureTestingModule({
    imports: [AdminPortalDataPage],
    providers: [
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: { data: { pageKey } },
          data: routeData.asObservable(),
        },
      },
      { provide: PortalApiService, useValue: api },
      { provide: LocalizationService, useValue: { locale: () => 'en' } },
    ],
  });

  const fixture = TestBed.createComponent(AdminPortalDataPage);
  fixture.detectChanges();
  return { fixture, api, routeData };
}

function setInput(
  fixture: ComponentFixture<AdminPortalDataPage>,
  selector: string,
  value: string,
): void {
  const input = fixture.nativeElement.querySelector(selector) as HTMLInputElement;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  fixture.detectChanges();
}

// prettier-ignore
describe('AdminPortalDataPage', () => {
  it('updates the active page and loads the correct data when Angular reuses the admin component', () => {
    const { fixture, api, routeData } = createPage('dashboard');

    expect(api.getAdminBookings).toHaveBeenCalledOnce();
    routeData.next({ pageKey: 'customers' });
    fixture.detectChanges();

    expect(api.getAdminCustomers).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Invite a new customer');
    fixture.destroy();
  });

  it('loads real dashboard booking data and calculates pending payments', () => {
    const { fixture, api } = createPage('dashboard');

    expect(api.getAdminBookings).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Booking requests');
    expect(fixture.nativeElement.textContent).toContain('Payments awaiting review');
    expect(fixture.nativeElement.textContent).toContain('booking-');
    expect(fixture.nativeElement.textContent).toContain('1');

    fixture.destroy();
  });

  it('submits an approval decision for a pending payment and reloads bookings', () => {
    const confirmation = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const { fixture, api } = createPage('payments');
    const note = fixture.nativeElement.querySelector('#payment-review-note') as HTMLTextAreaElement;
    note.value = '  Verified in ABA Merchant App  ';
    note.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    const approve = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((button: HTMLButtonElement) => button.textContent.trim() === 'Approve');
    if (!approve) {
      throw new Error('The pending payment approval action should be available.');
    }
    approve.click();
    expect(confirmation).toHaveBeenCalledOnce();
    expect(api.reviewPayment).not.toHaveBeenCalled();

    confirmation.mockReturnValue(true);
    approve.click();
    fixture.detectChanges();

    expect(api.reviewPayment).toHaveBeenCalledWith({
      p_booking_id: booking.id,
      p_approved: true,
      p_note: 'Verified in ABA Merchant App',
    });
    expect(api.getAdminBookings).toHaveBeenCalledTimes(2);

    fixture.destroy();
    confirmation.mockRestore();
  });

  it('validates and submits a new destination before reloading the list', () => {
    const { fixture, api } = createPage('destinations');

    setInput(fixture, '#destination-id', 'koh-rong');
    setInput(fixture, '#destination-name', 'Koh Rong');
    setInput(fixture, '#destination-province', 'Preah Sihanouk');

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(api.createDestination).toHaveBeenCalledWith({
      id: 'koh-rong',
      name: 'Koh Rong',
      province: 'Preah Sihanouk',
      category: 'temples',
      is_published: false,
    });
    expect(api.getAdminDestinations).toHaveBeenCalledTimes(2);

    fixture.destroy();
  });

  it('loads destination choices and submits a valid new trip', () => {
    const { fixture, api } = createPage('packages');

    setInput(fixture, '#trip-id', 'koh-rong-day-trip');
    setInput(fixture, '#trip-title', 'Koh Rong day trip');
    setInput(fixture, '#trip-price', '120');
    setInput(fixture, '#trip-days', '2');
    setInput(fixture, '#trip-group', '8');

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(api.createTrip).toHaveBeenCalledWith({
      id: 'koh-rong-day-trip',
      destination_id: destination.id,
      title: 'Koh Rong day trip',
      price_per_person: 120,
      duration_days: 2,
      max_group_size: 8,
      currency: 'USD',
      status: 'draft',
    });
    expect(api.getAdminTrips).toHaveBeenCalledTimes(2);

    fixture.destroy();
  });

  it('shows a safe error when the admin booking API rejects the request', () => {
    const { fixture } = createPage('bookings', {
      getAdminBookings: vi.fn(() => throwError(() => new Error('Forbidden'))),
    });

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Unable to load booking requests.',
    );

    fixture.destroy();
  });

  it('loads the customer directory and exposes the secure invitation form', () => {
    const customer = {
      id: 'customer-1',
      display_name: 'Customer One',
      contact_email: 'customer@example.com',
      phone: '+855 123 4567',
      home_country: 'Cambodia',
      created_at: '2026-12-20T00:00:00.000Z',
    };
    const { fixture, api } = createPage('customers', {
      getAdminCustomers: vi.fn(() => of([customer])),
    });

    expect(api.getAdminCustomers).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Customer One');
    expect(fixture.nativeElement.textContent).toContain('customer@example.com');
    expect(fixture.nativeElement.textContent).toContain('+855 123 4567');
    expect(fixture.nativeElement.textContent).toContain('Cambodia');
    expect(fixture.nativeElement.querySelector('#customer-email')).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('button[type="submit"]')?.textContent,
    ).toContain('Send invitation');

    fixture.destroy();
  });

  it('validates and submits a customer invitation then reloads the directory', () => {
    const customer = {
      id: 'customer-new',
      display_name: 'New Customer',
      contact_email: 'new.customer@example.com',
      phone: '+85512345678',
      home_country: 'Cambodia',
      created_at: '2026-12-20T00:00:00.000Z',
    };
    const { fixture, api } = createPage('customers', {
      createAdminCustomer: vi.fn(() => of(customer)),
      getAdminCustomers: vi.fn(() => of([customer])),
    });

    setInput(fixture, '#customer-full-name', 'New Customer');
    setInput(fixture, '#customer-email', 'new.customer@example.com');
    setInput(fixture, '#customer-phone', '+85512345678');
    setInput(fixture, '#customer-country', 'Cambodia');

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(api.createAdminCustomer).toHaveBeenCalledWith({
      fullName: 'New Customer',
      email: 'new.customer@example.com',
      phone: '+85512345678',
      homeCountry: 'Cambodia',
    });
    expect(api.getAdminCustomers).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).toContain('Customer invitation sent successfully.');
    expect(fixture.nativeElement.textContent).toContain('New Customer');

    fixture.destroy();
  });

  it('explains when the backend customer invitation service role key is not configured', () => {
    const { fixture, api } = createPage('customers', {
      createAdminCustomer: vi.fn(() =>
        throwError(
          () =>
            new ApiError(
              'Customer invitations are not configured.',
              503,
              'ADMIN_CREATE_NOT_CONFIGURED',
            ),
        ),
      ),
    });

    setInput(fixture, '#customer-full-name', 'New Customer');
    setInput(fixture, '#customer-email', 'new.customer@example.com');
    setInput(fixture, '#customer-phone', '+85512345678');
    setInput(fixture, '#customer-country', 'Cambodia');

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(api.createAdminCustomer).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Add SUPABASE_SERVICE_ROLE_KEY to the backend Render API environment.',
    );
    expect(fixture.nativeElement.textContent).not.toContain('Customer invitation sent successfully.');

    fixture.destroy();
  });

  it('loads and updates the authorized support queue and reports the customer reply', () => {
    const ticket = {
      id:'ticket-1',user_id:'user-1',subject:'Booking question',
      message:'Please help with my booking.',status:'open',admin_reply:'',
      created_at:'2026-12-22T00:00:00.000Z',updated_at:'2026-12-22T00:00:00.000Z',
      profiles:{display_name:'Customer One',contact_email:'customer@example.org'},
    };
    const {fixture,api,routeData}=createPage('dashboard',{
      getAdminSupportTickets:vi.fn(()=>of([ticket])),
      updateAdminSupportTicket:vi.fn(()=>of([{...ticket,status:'resolved'}])),
    });
    routeData.next({pageKey:'support'});
    fixture.detectChanges();
    expect(api.getAdminSupportTickets).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Customer support queue');
    expect(fixture.nativeElement.textContent).toContain('Customer One');
    const status=fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    status.value='resolved';
    status.dispatchEvent(new Event('change',{bubbles:true}));
    const reply=fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    reply.value='Resolved after review.';
    reply.dispatchEvent(new Event('input',{bubbles:true}));
    const button=Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>)
      .find(item=>item.textContent?.includes('Save response'));
    if(!button) throw new Error('Support response action should be available.');
    button.click();
    fixture.detectChanges();
    expect(api.updateAdminSupportTicket).toHaveBeenCalledWith('ticket-1',{
      status:'resolved',admin_reply:'Resolved after review.',
    });
    expect(api.getAdminSupportTickets).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).toContain('Support request updated and customer notified.');
    fixture.destroy();
  });

  it('reports verified payment snapshots separately by currency without claiming net revenue', () => {
    const rows = [
      booking,
      {
        ...booking,
        id: 'booking-verified-usd',
        payment_status: 'verified' as const,
        total_amount_snapshot: 208,
      },
      {
        ...booking,
        id: 'booking-verified-khr',
        currency: 'KHR' as const,
        payment_status: 'verified' as const,
        total_amount_snapshot: 500000,
      },
      {
        ...booking,
        id: 'booking-cancelled',
        status: 'cancelled' as const,
      },
    ];
    const { fixture, api } = createPage('reports', {
      getAdminBookings: vi.fn(() => of(rows)),
    });

    expect(api.getAdminBookings).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Loaded booking requests');
    expect(fixture.nativeElement.textContent).toContain('Active requests');
    expect(fixture.nativeElement.textContent).toContain('Cancelled requests');
    expect(fixture.nativeElement.textContent).toContain('Verified payments');
    expect(fixture.nativeElement.textContent).toContain('USD 208');
    expect(fixture.nativeElement.textContent).toContain('KHR 500000');
    expect(fixture.nativeElement.textContent).toContain('not net revenue');
    expect(fixture.nativeElement.textContent).toContain('refunds are not deducted');

    fixture.destroy();
  });
});
