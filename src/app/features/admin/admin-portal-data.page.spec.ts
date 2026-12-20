import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { PortalApiService } from '../../core/api/portal-api.service';
import { LocalizationService } from '../../core/i18n/localization.service';
import { AdminPortalDataPage } from './admin-portal-data.page';

describe('AdminPortalDataPage', () => {
  const pendingBooking = {
    id: 'booking-12345678',
    user_id: 'user-1',
    trip_id: 'angkor-tour',
    departure_date: '2099-01-01',
    travellers: 2,
    unit_price_snapshot: 99,
    total_amount_snapshot: 207.9,
    currency: 'USD',
    status: 'requested',
    payment_method: 'aba_khqr',
    payment_reference: 'ABA-123456',
    payment_status: 'pending',
    payment_submitted_at: '2026-12-20T00:00:00.000Z',
    payment_verified_at: null,
    payment_review_note: '',
  } as const;

  it('requires payment verification confirmation and sends the optional review note', () => {
    const api = {
      getAdminBookings: vi.fn(() => of([pendingBooking])),
      reviewPayment: vi.fn(() => of(undefined)),
    };
    const route = { snapshot: { data: { pageKey: 'payments' } } };

    TestBed.configureTestingModule({
      imports: [AdminPortalDataPage],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: PortalApiService, useValue: api },
        { provide: LocalizationService, useValue: { locale: () => 'en' } },
      ],
    });

    const confirmation = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const fixture = TestBed.createComponent(AdminPortalDataPage);
    fixture.detectChanges();

    const note = fixture.nativeElement.querySelector(
      '#payment-review-note',
    ) as HTMLTextAreaElement;
    note.value = '  Verified in ABA Merchant App  ';
    note.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const approveButton = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((button) => button.textContent?.trim() === 'Approve');
      | HTMLButtonElement
      | undefined;
    expect(approveButton).toBeDefined();

    approveButton?.click();
    expect(confirmation).toHaveBeenCalledOnce();
    expect(api.reviewPayment).not.toHaveBeenCalled();

    confirmation.mockReturnValue(true);
    approveButton?.click();
    expect(api.reviewPayment).toHaveBeenCalledWith({
      p_booking_id: pendingBooking.id,
      p_approved: true,
      p_note: 'Verified in ABA Merchant App',
    });

    fixture.destroy();
    confirmation.mockRestore();
  });

  it('creates new destinations and trips as drafts by default', () => {
    const route = { snapshot: { data: { pageKey: 'destinations' } } };
    const api = {
      getAdminDestinations: vi.fn(() => of([])),
      getAdminTrips: vi.fn(() => of([])),
    };

    TestBed.configureTestingModule({
      imports: [AdminPortalDataPage],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: PortalApiService, useValue: api },
        { provide: LocalizationService, useValue: { locale: () => 'en' } },
      ],
    });

    const fixture = TestBed.createComponent(AdminPortalDataPage);
    fixture.detectChanges();

    const publish = fixture.nativeElement.querySelector(
      '.check input',
    ) as HTMLInputElement;
    expect(publish.checked).toBe(false);
    fixture.destroy();
  });

  it('defaults new trip publication status to draft', () => {
    const route = { snapshot: { data: { pageKey: 'packages' } } };
    const api = {
      getAdminDestinations: vi.fn(() => of([])),
      getAdminTrips: vi.fn(() => of([])),
    };

    TestBed.configureTestingModule({
      imports: [AdminPortalDataPage],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: PortalApiService, useValue: api },
        { provide: LocalizationService, useValue: { locale: () => 'en' } },
      ],
    });

    const fixture = TestBed.createComponent(AdminPortalDataPage);
    fixture.detectChanges();

    const status = fixture.nativeElement.querySelector('#trip-status') as HTMLSelectElement;
    expect(status.value).toBe('draft');
    fixture.destroy();
  });
});
