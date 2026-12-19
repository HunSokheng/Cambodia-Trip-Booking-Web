import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LocalizationService } from '../../core/i18n/localization.service';
import { ThemeService } from '../../core/theme/theme.service';

type LocalizedText = { en: string; km: string };
type CustomerPageCopy = {
  title: LocalizedText;
  description: LocalizedText;
  notice: LocalizedText;
  empty: LocalizedText;
};

const text = (en: string, km: string): LocalizedText => ({ en, km });

export const CUSTOMER_NAV = [
  { path: '/account', exact: true, label: text('Overview', 'ទិដ្ឋភាពទូទៅ') },
  { path: '/account/profile', label: text('My profile', 'ប្រវត្តិរូបរបស់ខ្ញុំ') },
  { path: '/account/saved', label: text('Saved trips', 'ដំណើរកម្សាន្តដែលបានរក្សាទុក') },
  { path: '/account/bookings', label: text('Booking history', 'ប្រវត្តិការកក់') },
  { path: '/account/payments', label: text('Payments', 'ការទូទាត់') },
  { path: '/account/notifications', label: text('Notifications', 'ការជូនដំណឹង') },
  { path: '/account/support', label: text('Customer support', 'ជំនួយអតិថិជន') },
] as const;

export const CUSTOMER_PAGES: Record<string, CustomerPageCopy> = {
  dashboard: {
    title: text('Your travel account', 'គណនីដំណើរកម្សាន្តរបស់អ្នក'),
    description: text(
      'A private space for your profile, saved journeys and booking records.',
      'កន្លែងផ្ទាល់ខ្លួនសម្រាប់ប្រវត្តិរូប ដំណើរកម្សាន្តដែលបានរក្សាទុក និងប្រវត្តិការកក់។',
    ),
    notice: text(
      'Customer services are not connected. No live account or booking data is displayed.',
      'សេវាអតិថិជនមិនទាន់បានភ្ជាប់ទេ។ មិនបង្ហាញទិន្នន័យគណនី ឬការកក់ពិតប្រាកដឡើយ។',
    ),
    empty: text('Your account overview will appear here.', 'ទិដ្ឋភាពគណនីរបស់អ្នកនឹងបង្ហាញនៅទីនេះ។'),
  },
  profile: {
    title: text('My profile', 'ប្រវត្តិរូបរបស់ខ្ញុំ'),
    description: text('Review the information associated with your account.', 'ពិនិត្យព័ត៌មានដែលភ្ជាប់ជាមួយគណនីរបស់អ្នក។'),
    notice: text(
      'Profile access and updates require the approved identity and profile API.',
      'ការចូលមើល និងកែប្រែប្រវត្តិរូបត្រូវការ API គណនីដែលបានអនុម័ត។',
    ),
    empty: text('No verified profile is loaded.', 'មិនទាន់បានផ្ទុកប្រវត្តិរូបដែលបានផ្ទៀងផ្ទាត់ទេ។'),
  },
  saved: {
    title: text('Saved destinations and trips', 'គោលដៅ និងដំណើរកម្សាន្តដែលបានរក្សាទុក'),
    description: text('Keep places and journeys together for later planning.', 'រក្សាទុកទីកន្លែង និងដំណើរកម្សាន្តសម្រាប់រៀបចំផែនការពេលក្រោយ។'),
    notice: text(
      'Saved items require an authenticated session and a verified favorites endpoint.',
      'ធាតុដែលបានរក្សាទុកត្រូវការ Session និង API Favorites ដែលបានផ្ទៀងផ្ទាត់។',
    ),
    empty: text('No saved items are available.', 'មិនមានធាតុដែលបានរក្សាទុកទេ។'),
  },
  bookings: {
    title: text('Booking history', 'ប្រវត្តិការកក់'),
    description: text('Review reservation requests and their server-confirmed status.', 'ពិនិត្យសំណើកក់ និងស្ថានភាពដែលបានបញ្ជាក់ដោយម៉ាស៊ីនមេ។'),
    notice: text(
      'Booking records are not loaded. This frontend has not created reservations.',
      'មិនទាន់បានផ្ទុកកំណត់ត្រាការកក់ទេ។ ផ្នែកខាងមុខនេះមិនបានបង្កើតការកក់ឡើយ។',
    ),
    empty: text('No verified booking records are available.', 'មិនមានកំណត់ត្រាការកក់ដែលបានផ្ទៀងផ្ទាត់ទេ។'),
  },
  bookingDetail: {
    title: text('Booking details', 'ព័ត៌មានលម្អិតការកក់'),
    description: text('Reservation details require server-verified customer ownership.', 'ព័ត៌មានការកក់ត្រូវការការផ្ទៀងផ្ទាត់ភាពជាម្ចាស់ពីម៉ាស៊ីនមេ។'),
    notice: text(
      'The booking reference has not been loaded. Ownership cannot be inferred from the URL.',
      'មិនទាន់បានផ្ទុកលេខយោងការកក់ទេ។ មិនអាចសន្និដ្ឋានភាពជាម្ចាស់តាម URL បានទេ។',
    ),
    empty: text('No verified booking details are available.', 'មិនមានព័ត៌មានការកក់ដែលបានផ្ទៀងផ្ទាត់ទេ។'),
  },
  cancellation: {
    title: text('Cancellation request', 'សំណើលុបចោល'),
    description: text('Review cancellation eligibility before submitting a request.', 'ពិនិត្យសិទ្ធិលុបចោល មុនពេលដាក់សំណើ។'),
    notice: text(
      'Cancellation is disabled until eligibility rules and the API contract are approved.',
      'ការលុបចោលត្រូវបានបិទ រហូតដល់អនុម័តលក្ខខណ្ឌ និងកិច្ចសន្យា API។',
    ),
    empty: text('No cancellation request has been submitted.', 'មិនទាន់បានដាក់សំណើលុបចោលទេ។'),
  },
  payments: {
    title: text('Payment history', 'ប្រវត្តិការទូទាត់'),
    description: text('View payment references and reviewed payment states.', 'មើលលេខយោង និងស្ថានភាពទូទាត់ដែលបានពិនិត្យ។'),
    notice: text(
      'Payment history is unavailable. This preview does not accept references or evidence.',
      'ប្រវត្តិការទូទាត់មិនទាន់អាចប្រើបានទេ។ ទំព័រនេះមិនទទួលលេខយោង ឬភស្តុតាងទូទាត់ឡើយ។',
    ),
    empty: text('No verified payment records are available.', 'មិនមានកំណត់ត្រាទូទាត់ដែលបានផ្ទៀងផ្ទាត់ទេ។'),
  },
  notifications: {
    title: text('Notifications', 'ការជូនដំណឹង'),
    description: text('Updates about bookings, payments and support requests.', 'ព័ត៌មានថ្មីៗអំពីការកក់ ការទូទាត់ និងសំណើជំនួយ។'),
    notice: text('Notification delivery is not connected.', 'សេវាផ្ញើការជូនដំណឹងមិនទាន់បានភ្ជាប់ទេ។'),
    empty: text('No notifications are available.', 'មិនមានការជូនដំណឹងទេ។'),
  },
  support: {
    title: text('Customer support', 'ជំនួយអតិថិជន'),
    description: text('Get help with account access and trip information.', 'ទទួលជំនួយអំពីការចូលគណនី និងព័ត៌មានដំណើរកម្សាន្ត។'),
    notice: text(
      'Support requests are disabled until a verified support endpoint is approved.',
      'សំណើជំនួយត្រូវបានបិទ រហូតដល់មាន API ជំនួយដែលបានអនុម័ត។',
    ),
    empty: text('No support conversations are available.', 'មិនមានការសន្ទនាជំនួយទេ។'),
  },
};

@Component({
  selector: 'ctb-customer-portal-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="portal-shell">
      <aside class="sidebar" [attr.aria-label]="isKhmer ? 'ម៉ឺនុយអតិថិជន' : 'Customer navigation'">
        <a class="brand" routerLink="/">
          <span class="mark" aria-hidden="true">C</span>
          <span>Cambodia Trip <small>CUSTOMER</small></span>
        </a>
        <nav>
          @for (item of navigation; track item.path) {
            <a
              [routerLink]="item.path"
              [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
              routerLinkActive="active"
            >
              {{ label(item.label) }}
            </a>
          }
        </nav>
        <a class="back" routerLink="/">
          ← {{ isKhmer ? 'ត្រឡប់ទៅគេហទំព័រ' : 'Back to website' }}
        </a>
      </aside>
      <main class="main">
        <header class="topbar">
          <span>{{ isKhmer ? 'គណនីអតិថិជន' : 'Customer account' }}</span>
          <div class="tools">
            <button type="button" (click)="i18n.toggleLocale()">
              {{ isKhmer ? 'English' : 'ខ្មែរ' }}
            </button>
            <button type="button" (click)="theme.toggle()">
              {{ theme.isDark() ? (isKhmer ? 'របៀបភ្លឺ' : 'Light mode') : (isKhmer ? 'របៀបងងឹត' : 'Dark mode') }}
            </button>
          </div>
        </header>
        <router-outlet />
      </main>
    </div>
  `,
  styles: [
    `
      :host { display: block; min-height: 100vh; background: var(--color-page); color: var(--color-text); }
      .portal-shell { display: grid; grid-template-columns: 244px minmax(0, 1fr); min-height: 100vh; }
      .sidebar { position: sticky; top: 0; display: flex; flex-direction: column; height: 100vh; padding: 24px 18px; background: var(--color-raised); border-right: 1px solid var(--color-border); }
      .brand { display: flex; align-items: center; gap: 10px; padding: 4px 8px 30px; font-size: 13px; font-weight: 700; text-decoration: none; }
      .brand small { display: block; margin-top: 4px; color: var(--color-muted); font-size: 9px; letter-spacing: .12em; }
      .mark { display: grid; place-items: center; width: 32px; height: 32px; background: var(--color-text); color: var(--color-page); }
      nav { display: grid; gap: 4px; }
      nav a { padding: 11px 12px; border: 1px solid transparent; color: var(--color-muted); font-size: 12px; text-decoration: none; }
      nav a.active { border-color: var(--color-border); background: var(--color-surface); color: var(--color-text); }
      .back { margin-top: auto; padding: 16px 8px; border-top: 1px solid var(--color-border); color: var(--color-muted); font-size: 11px; text-decoration: none; }
      .main { min-width: 0; padding: 0 clamp(18px, 4vw, 52px) 56px; }
      .topbar { display: flex; justify-content: space-between; align-items: center; min-height: 68px; border-bottom: 1px solid var(--color-border); color: var(--color-muted); font-size: 12px; }
      .tools { display: flex; gap: 8px; }
      .tools button { padding: 8px 10px; border: 1px solid var(--color-border); background: transparent; color: var(--color-text); font-size: 11px; cursor: pointer; }
      @media (max-width: 760px) {
        .portal-shell { grid-template-columns: 1fr; }
        .sidebar { position: relative; height: auto; padding: 14px 16px; border-right: 0; border-bottom: 1px solid var(--color-border); }
        .brand { padding: 0 4px 14px; }
        nav { display: flex; overflow-x: auto; gap: 5px; padding-bottom: 4px; }
        nav a { white-space: nowrap; }
        .back { display: none; }
        .main { padding: 0 16px 36px; }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerPortalShell {
  protected readonly i18n = inject(LocalizationService);
  protected readonly theme = inject(ThemeService);
  protected readonly navigation = CUSTOMER_NAV;

  protected get isKhmer(): boolean {
    return this.i18n.locale() === 'km';
  }

  protected label(value: LocalizedText): string {
    return value[this.i18n.locale()];
  }
}

@Component({
  selector: 'ctb-customer-portal-page',
  standalone: true,
  template: `
    <section class="page">
      <p class="eyebrow">{{ isKhmer ? 'តំបន់អតិថិជន' : 'CUSTOMER WORKSPACE' }}</p>
      <h1>{{ copy.title[locale] }}</h1>
      <p class="intro">{{ copy.description[locale] }}</p>
      <div class="notice" role="status">
        <strong>{{ isKhmer ? 'មិនទាន់ភ្ជាប់សេវាកម្ម' : 'Service not connected' }}</strong>
        <p>{{ copy.notice[locale] }}</p>
      </div>
      <section class="empty">
        <span aria-hidden="true">—</span>
        <p>{{ copy.empty[locale] }}</p>
      </section>
      <p class="footnote">
        {{ isKhmer ? 'នេះជាចំណុចប្រទាក់សាកល្បងប៉ុណ្ណោះ។' : 'Frontend shell only. No account, booking, payment or support action is performed.' }}
      </p>
    </section>
  `,
  styles: [
    `
      :host { display: block; }
      .page { padding: 42px 0; }
      .eyebrow { color: var(--color-accent-text); font-size: 10px; font-weight: 700; letter-spacing: .16em; }
      h1 { margin: 14px 0 8px; font-size: clamp(32px, 4vw, 48px); letter-spacing: -.055em; }
      .intro { max-width: 720px; color: var(--color-muted); font-size: 13px; line-height: 1.8; }
      .notice { margin: 26px 0; padding: 17px 19px; border: 1px solid var(--color-warning-border); background: var(--color-warning-bg); }
      .notice strong { color: var(--color-warning); font-size: 12px; }
      .notice p { margin: 7px 0 0; color: var(--color-muted); font-size: 12px; line-height: 1.7; }
      .empty { padding: 36px 20px; border: 1px dashed var(--color-border); text-align: center; }
      .empty span { color: var(--color-disabled); font-size: 24px; }
      .empty p, .footnote { color: var(--color-muted); font-size: 11px; line-height: 1.7; }
      .footnote { margin-top: 24px; }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerPortalPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(LocalizationService);
  protected get locale() { return this.i18n.locale(); }
  protected readonly copy =
    CUSTOMER_PAGES[String(this.route.snapshot.data['pageKey'] ?? 'dashboard')] ??
    CUSTOMER_PAGES['dashboard'];

  protected get isKhmer(): boolean {
    return this.i18n.locale() === 'km';
  }
}

@Component({
  selector: 'ctb-customer-auth-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="auth">
      <div class="auth-head">
        <a routerLink="/" class="brand">Cambodia Trip</a>
        <button type="button" (click)="i18n.toggleLocale()">
          {{ isKhmer ? 'English' : 'ខ្មែរ' }}
        </button>
      </div>
      <section>
        <p class="eyebrow">{{ isKhmer ? 'សុវត្ថិភាពគណនី' : 'ACCOUNT ACCESS' }}</p>
        <h1>{{ title }}</h1>
        <p>{{ description }}</p>
        <div role="status" class="notice">
          {{ isKhmer ? 'សេវាផ្ទៀងផ្ទាត់គណនីមិនទាន់បានភ្ជាប់ទេ។ មិនមានព័ត៌មានសម្ងាត់ត្រូវបានប្រមូល ឬរក្សាទុកឡើយ។' : 'Identity services are not connected. This page does not collect or store credentials.' }}
        </div>
        <div class="links">
          <a routerLink="/auth/sign-in">{{ isKhmer ? 'ចូលគណនី' : 'Sign in' }}</a>
          <a routerLink="/auth/register">{{ isKhmer ? 'បង្កើតគណនី' : 'Create account' }}</a>
        </div>
      </section>
    </main>
  `,
  styles: [
    `
      :host { display: block; min-height: 100vh; background: var(--color-page); color: var(--color-text); }
      .auth { max-width: 1100px; margin: auto; padding: 34px 24px; }
      .auth-head { display: flex; align-items: center; justify-content: space-between; }
      .auth-head button { padding: 8px 10px; border: 1px solid var(--color-border); background: transparent; color: var(--color-text); font-size: 11px; }
      .brand { font-weight: 750; text-decoration: none; }
      section { max-width: 500px; margin: 12vh auto; padding: 36px; border: 1px solid var(--color-border); background: var(--color-raised); }
      .eyebrow { color: var(--color-accent); font-size: 10px; font-weight: 700; letter-spacing: .14em; }
      h1 { font-size: 38px; letter-spacing: -.05em; }
      section p { color: var(--color-muted); font-size: 13px; line-height: 1.8; }
      .notice { padding: 14px; border: 1px solid var(--color-warning-border); background: var(--color-warning-bg); }
      .links { display: flex; gap: 18px; margin-top: 24px; }
      .links a { color: var(--color-accent-text); font-size: 12px; }
      @media (max-width: 520px) { section { padding: 25px 20px; } }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerAuthPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(LocalizationService);

  protected get isKhmer(): boolean {
    return this.i18n.locale() === 'km';
  }

  protected get title(): string {
    const page = String(this.route.snapshot.data['authPage'] ?? 'register');
    if (this.isKhmer) {
      return page === 'forgot' ? 'ភ្លេចពាក្យសម្ងាត់' : 'បង្កើតគណនីអតិថិជន';
    }
    return page === 'forgot' ? 'Reset your password' : 'Create your customer account';
  }

  protected get description(): string {
    return this.isKhmer
      ? 'សេវាកម្មអតិថិជននឹងដំណើរការបន្ទាប់ពីការផ្ទៀងផ្ទាត់ត្រូវបានអនុម័ត និងភ្ជាប់។'
      : 'Registration and password recovery will be enabled after identity integration is approved.';
  }
}
