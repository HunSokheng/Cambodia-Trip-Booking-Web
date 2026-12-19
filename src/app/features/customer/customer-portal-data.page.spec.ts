import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { PortalApiService } from '../../core/api/portal-api.service';
import { LocalizationService } from '../../core/i18n/localization.service';
import { CustomerPortalDataPage } from './customer-portal-data.page';

describe('CustomerPortalDataPage', () => {
  it('reloads booking data when the booking detail route parameter changes', () => {
    const initialParamMap = convertToParamMap({ id: 'booking-a' });
    const paramMap = new BehaviorSubject(initialParamMap);
    const route = {
      snapshot: {
        data: { pageKey: 'bookingDetail' },
        paramMap: initialParamMap,
      },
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
});
