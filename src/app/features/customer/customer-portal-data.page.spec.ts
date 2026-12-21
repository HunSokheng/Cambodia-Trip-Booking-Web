import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { PortalApiService } from '../../core/api/portal-api.service';
import { AuthSessionStore } from '../../core/auth/auth-session.store';
import { LocalizationService } from '../../core/i18n/localization.service';
import { CustomerPortalDataPage } from './customer-portal-data.page';

// prettier-ignore
describe('CustomerPortalDataPage', () => {
  it('updates the active page and loads data when Angular reuses the portal component', () => {
    const routeData = new BehaviorSubject({ pageKey: 'saved' });
    const route = {
      snapshot: { data: { pageKey: 'saved' }, paramMap: convertToParamMap({}) },
      data: routeData.asObservable(),
      paramMap: of(convertToParamMap({})),
    };
    const api = {
      getCustomerFavorites: vi.fn(() => of([])),
      getProfile: vi.fn(() => of(null)),
    };

    TestBed.configureTestingModule({
      imports: [CustomerPortalDataPage],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: PortalApiService, useValue: api },
        { provide: AuthSessionStore, useValue: { user: () => ({ email: 'traveller@example.org' }) } },
        { provide: LocalizationService, useValue: { locale: () => 'en' } },
      ],
    });

    const fixture = TestBed.createComponent(CustomerPortalDataPage);
    fixture.detectChanges();
    expect(api.getCustomerFavorites).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Saved destinations and trips');

    routeData.next({ pageKey: 'profile' });
    fixture.detectChanges();

    expect(api.getProfile).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Personal information');
    fixture.destroy();
  });


  it('reloads booking data when the booking detail route parameter changes', () => {
    const initialParamMap = convertToParamMap({ id: 'booking-a' });
    const paramMap = new BehaviorSubject(initialParamMap);
    const route = {
      snapshot: {
        data: { pageKey: 'bookingDetail' },
        paramMap: initialParamMap,
      },
      data: of({ pageKey: 'bookingDetail' }),
      paramMap: paramMap.asObservable(),
    };
    const api = {
      getCustomerBookings: vi.fn(() => of([])),
    };

    TestBed.configureTestingModule({
      imports: [CustomerPortalDataPage],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: PortalApiService, useValue: api },
        { provide: LocalizationService, useValue: { locale: () => 'en' } },
      ],
    });

    const fixture = TestBed.createComponent(CustomerPortalDataPage);
    fixture.detectChanges();

    expect(api.getCustomerBookings).toHaveBeenCalledTimes(1);

    // Re-emitting the same ID must not trigger a redundant request.
    paramMap.next(convertToParamMap({ id: 'booking-a' }));
    expect(api.getCustomerBookings).toHaveBeenCalledTimes(1);

    // Router updates the active snapshot before emitting the changed param map.
    route.snapshot.paramMap = convertToParamMap({ id: 'booking-b' });
    paramMap.next(route.snapshot.paramMap);
    expect(api.getCustomerBookings).toHaveBeenCalledTimes(2);

    fixture.destroy();
  });

  it('loads saved trips and removes a favorite through the API', () => {
    const favorite = {
      id: 'favorite-1',
      created_at: '2026-12-20T00:00:00.000Z',
      destination_id: null,
      trip_id: 'angkor_temple',
      trips: {
        id: 'angkor_temple',
        title: 'Angkor Temple Tour',
        destination_id: 'angkor_wat',
        image_asset: null,
      },
    };
    const api = {
      getCustomerFavorites: vi.fn(() => of([favorite])),
      removeFavorite: vi.fn(() => of([])),
    };
    const emptyParamMap = convertToParamMap({});
    const route = {
      snapshot: { data: { pageKey: 'saved' }, paramMap: emptyParamMap },
      data: of({ pageKey: 'saved' }),
      paramMap: of(emptyParamMap),
    };

    TestBed.configureTestingModule({
      imports: [CustomerPortalDataPage],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: route },
        { provide: PortalApiService, useValue: api },
        { provide: LocalizationService, useValue: { locale: () => 'en' } },
      ],
    });

    const fixture = TestBed.createComponent(CustomerPortalDataPage);
    fixture.detectChanges();

    expect(api.getCustomerFavorites).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Angkor Temple Tour');

    const removeButton = fixture.nativeElement.querySelector('button.danger') as HTMLButtonElement;
    expect(removeButton).not.toBeNull();
    removeButton.click();
    fixture.detectChanges();

    expect(api.removeFavorite).toHaveBeenCalledWith('favorite-1');
    expect(api.getCustomerFavorites).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).toContain('Removed from your saved list.');

    fixture.destroy();
  });

  it('enforces profile field lengths that match the backend schema', () => {
    const initialParamMap = convertToParamMap({});
    const route = {
      snapshot: {
        data: { pageKey: 'profile' },
        paramMap: initialParamMap,
      },
      data: of({ pageKey: 'profile' }),
      paramMap: of(initialParamMap),
    };
    const api = {
      getProfile: vi.fn(() => of(null)),
    };

    TestBed.configureTestingModule({
      imports: [CustomerPortalDataPage],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: PortalApiService, useValue: api },
        {
          provide: AuthSessionStore,
          useValue: { user: () => ({ email: 'traveller@example.org' }) },
        },
        { provide: LocalizationService, useValue: { locale: () => 'en' } },
      ],
    });

    const fixture = TestBed.createComponent(CustomerPortalDataPage);
    fixture.detectChanges();

    const name = fixture.nativeElement.querySelector('#profile-name') as HTMLInputElement;
    const phone = fixture.nativeElement.querySelector('#profile-phone') as HTMLInputElement;
    const submit = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;

    name.value = 'N'.repeat(121);
    name.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submit.disabled).toBe(true);

    name.value = 'N'.repeat(120);
    name.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submit.disabled).toBe(false);

    phone.value = '1'.repeat(33);
    phone.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submit.disabled).toBe(true);

    phone.value = '1'.repeat(32);
    phone.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submit.disabled).toBe(false);

    fixture.destroy();
  });

  it('loads notifications and marks an unread notification as read', () => {
    const notification = {
      id: 'notification-1',
      notification_type: 'booking',
      title: 'Booking status updated',
      message: 'Your booking request is now confirmed.',
      read_at: null,
      created_at: '2026-12-22T00:00:00.000Z',
    };
    const emptyParamMap = convertToParamMap({});
    const route = {
      snapshot: {data:{pageKey:'notifications'},paramMap:emptyParamMap},
      data: of({pageKey:'notifications'}),
      paramMap: of(emptyParamMap),
    };
    const api = {
      getCustomerNotifications: vi.fn(() => of([notification])),
      markNotificationRead: vi.fn(() => of(undefined)),
    };
    TestBed.configureTestingModule({
      imports:[CustomerPortalDataPage],
      providers:[
        {provide:ActivatedRoute,useValue:route},
        {provide:PortalApiService,useValue:api},
        {provide:LocalizationService,useValue:{locale:()=> 'en'}},
      ],
    });
    const fixture=TestBed.createComponent(CustomerPortalDataPage);
    fixture.detectChanges();
    expect(api.getCustomerNotifications).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Booking status updated');
    const button=fixture.nativeElement.querySelector('button.secondary') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();
    expect(api.markNotificationRead).toHaveBeenCalledWith('notification-1');
    expect(api.getCustomerNotifications).toHaveBeenCalledTimes(2);
    fixture.destroy();
  });

  it('submits a validated support request and reloads the customer ticket list', () => {
    const ticket = {
      id:'ticket-1',user_id:'user-1',subject:'Booking question',
      message:'Please help with my booking.',status:'open',admin_reply:'',
      created_at:'2026-12-22T00:00:00.000Z',updated_at:'2026-12-22T00:00:00.000Z',
    };
    const emptyParamMap=convertToParamMap({});
    const route={
      snapshot:{data:{pageKey:'support'},paramMap:emptyParamMap},
      data:of({pageKey:'support'}),
      paramMap:of(emptyParamMap),
    };
    const api={
      getCustomerSupportTickets:vi.fn(()=>of([ticket])),
      createSupportTicket:vi.fn(()=>of(ticket)),
    };
    TestBed.configureTestingModule({
      imports:[CustomerPortalDataPage],
      providers:[
        {provide:ActivatedRoute,useValue:route},
        {provide:PortalApiService,useValue:api},
        {provide:LocalizationService,useValue:{locale:()=> 'en'}},
      ],
    });
    const fixture=TestBed.createComponent(CustomerPortalDataPage);
    fixture.detectChanges();
    const subject=fixture.nativeElement.querySelector('#support-subject') as HTMLInputElement;
    const message=fixture.nativeElement.querySelector('#support-message') as HTMLTextAreaElement;
    subject.value='  Booking question  ';
    subject.dispatchEvent(new Event('input',{bubbles:true}));
    message.value='  Please help with my booking.  ';
    message.dispatchEvent(new Event('input',{bubbles:true}));
    fixture.detectChanges();
    const form=fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    fixture.detectChanges();
    expect(api.createSupportTicket).toHaveBeenCalledWith({
      subject:'Booking question',message:'Please help with my booking.',
    });
    expect(api.getCustomerSupportTickets).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).toContain('Your support request has been submitted.');
    fixture.destroy();
  });

  it('requires explicit confirmation before cancelling a booking', () => {
    const booking = {
      id: 'booking-future',
      user_id: 'user-1',
      trip_id: 'angkor-tour',
      departure_date: '2099-01-01',
      travellers: 2,
      unit_price_snapshot: 99,
      total_amount_snapshot: 207.9,
      currency: 'USD',
      status: 'requested',
      payment_method: null,
      payment_reference: null,
      payment_status: 'unpaid',
      payment_submitted_at: null,
      payment_verified_at: null,
      payment_review_note: '',
    } as const;
    const api = {
      getCustomerBookings: vi.fn(() => of([booking])),
      cancelBooking: vi.fn(() => of(booking)),
    };
    const emptyParamMap = convertToParamMap({});
    const route = {
      snapshot: { data: { pageKey: 'bookings' }, paramMap: emptyParamMap },
      data: of({ pageKey: 'bookings' }),
      paramMap: of(emptyParamMap),
    };

    TestBed.configureTestingModule({
      imports: [CustomerPortalDataPage],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: PortalApiService, useValue: api },
        { provide: LocalizationService, useValue: { locale: () => 'en' } },
      ],
    });

    const confirmation = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const fixture = TestBed.createComponent(CustomerPortalDataPage);
    fixture.detectChanges();

    const cancelButton = fixture.nativeElement.querySelector('button.danger') as HTMLButtonElement;
    expect(cancelButton).not.toBeNull();
    cancelButton.click();
    expect(confirmation).toHaveBeenCalledOnce();
    expect(api.cancelBooking).not.toHaveBeenCalled();

    confirmation.mockReturnValue(true);
    cancelButton.click();
    expect(api.cancelBooking).toHaveBeenCalledWith(booking.id);

    fixture.destroy();
    confirmation.mockRestore();
  });
});
