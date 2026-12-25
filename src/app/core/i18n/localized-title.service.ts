import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { LocalizationService } from './localization.service';

const TITLES: Record<string, { en: string; km: string }> = {
  '/': { en: 'Explore Cambodia', km: 'ស្វែងយល់ពីកម្ពុជា' },
  '/destinations': { en: 'Destinations', km: 'គោលដៅទេសចរណ៍' },
  '/tour-packages': { en: 'Tour packages', km: 'កញ្ចប់ដំណើរកម្សាន្ត' },
  '/search': { en: 'Search trips', km: 'ស្វែងរកដំណើរកម្សាន្ត' },
  '/about': { en: 'About us', km: 'អំពីយើង' },
  '/contact': { en: 'Contact us', km: 'ទាក់ទងមកយើង' },
  '/faq': { en: 'Frequently asked questions', km: 'សំណួរញឹកញាប់' },
  '/terms': { en: 'Terms and conditions', km: 'លក្ខខណ្ឌប្រើប្រាស់' },
  '/privacy': { en: 'Privacy policy', km: 'គោលការណ៍ឯកជនភាព' },
  '/auth/sign-in': { en: 'Sign in', km: 'ចូលគណនី' },
  '/auth/register': { en: 'Create account', km: 'បង្កើតគណនី' },
  '/auth/forgot-password': { en: 'Reset password', km: 'កំណត់ពាក្យសម្ងាត់ឡើងវិញ' },
  '/account': { en: 'Customer overview', km: 'ទិដ្ឋភាពទូទៅអតិថិជន' },
  '/account/profile': { en: 'My profile', km: 'ប្រវត្តិរូបរបស់ខ្ញុំ' },
  '/account/saved': { en: 'Saved trips', km: 'ដំណើរកម្សាន្តដែលបានរក្សាទុក' },
  '/account/bookings': { en: 'Booking history', km: 'ប្រវត្តិការកក់' },
  '/account/payments': { en: 'Payment history', km: 'ប្រវត្តិការទូទាត់' },
  '/account/notifications': { en: 'Notifications', km: 'ការជូនដំណឹង' },
  '/account/support': { en: 'Customer support', km: 'ជំនួយអតិថិជន' },
  '/admin': { en: 'Administration dashboard', km: 'ផ្ទាំងគ្រប់គ្រង' },
  '/admin/destinations': { en: 'Destination management', km: 'ការគ្រប់គ្រងគោលដៅ' },
  '/admin/packages': { en: 'Tour package management', km: 'ការគ្រប់គ្រងកញ្ចប់ដំណើរកម្សាន្ត' },
  '/admin/schedules': { en: 'Trip schedules', km: 'កាលវិភាគដំណើរកម្សាន្ត' },
  '/admin/availability': { en: 'Availability', km: 'ភាពទំនេរ' },
  '/admin/bookings': { en: 'Booking management', km: 'ការគ្រប់គ្រងការកក់' },
  '/admin/customers': { en: 'Customer management', km: 'ការគ្រប់គ្រងអតិថិជន' },
  '/admin/payments': { en: 'Payment verification', km: 'ការផ្ទៀងផ្ទាត់ការទូទាត់' },
  '/admin/refunds': { en: 'Refund management', km: 'ការគ្រប់គ្រងការសងប្រាក់' },
  '/admin/users': { en: 'User management', km: 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់' },
  '/admin/roles': { en: 'Roles and permissions', km: 'តួនាទី និងសិទ្ធិ' },
  '/admin/reports': { en: 'Reports', km: 'របាយការណ៍' },
  '/admin/audit-logs': { en: 'Audit logs', km: 'កំណត់ហេតុសវនកម្ម' },
  '/admin/settings': { en: 'System settings', km: 'ការកំណត់ប្រព័ន្ធ' },
  '/forbidden': { en: 'Access restricted', km: 'ការចូលប្រើត្រូវបានកំណត់' },
};

@Injectable({ providedIn: 'root' })
export class LocalizedTitleService {
  private readonly router = inject(Router);
  private readonly i18n = inject(LocalizationService);
  private readonly document = inject(DOCUMENT);

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.update(event.urlAfterRedirects));
    effect(() => {
      this.i18n.locale();
      this.update(this.router.url);
    });
  }

  private update(url: string): void {
    const path = url.split(/[?#]/, 1)[0] || '/';
    const exact = TITLES[path];
    const detail = path.startsWith('/destinations/')
      ? this.i18n.locale() === 'km'
        ? 'ព័ត៌មានលម្អិតអំពីគោលដៅ'
        : 'Destination details'
      : path.startsWith('/trips/')
        ? this.i18n.locale() === 'km'
          ? 'ព័ត៌មានលម្អិតអំពីដំណើរកម្សាន្ត'
          : 'Trip details'
        : path === '/account/bookings/cancellation'
          ? this.i18n.locale() === 'km'
            ? 'សំណើលុបចោល'
            : 'Cancellation request'
          : path.startsWith('/account/bookings/')
            ? this.i18n.locale() === 'km'
              ? 'ព័ត៌មានលម្អិតការកក់'
              : 'Booking details'
            : null;
    const label =
      detail ??
      exact?.[this.i18n.locale()] ??
      (this.i18n.locale() === 'km' ? 'រកមិនឃើញទំព័រ' : 'Page not found');
    this.document.title = `${label} | Cambodia Trip Booking`;
  }
}
