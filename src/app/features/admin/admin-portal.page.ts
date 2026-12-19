import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LocalizationService } from '../../core/i18n/localization.service';
import { ThemeService } from '../../core/theme/theme.service';

type LocalizedText = { en: string; km: string };
type AdminPageCopy = {
  title: LocalizedText;
  description: LocalizedText;
  notice: LocalizedText;
  empty: LocalizedText;
};
const text = (en: string, km: string): LocalizedText => ({ en, km });

export const ADMIN_NAV = [
  { path: '/admin', exact: true, key: 'dashboard', label: text('Dashboard', 'ផ្ទាំងគ្រប់គ្រង') },
  { path: '/admin/destinations', key: 'destinations', label: text('Destinations', 'គោលដៅទេសចរណ៍') },
  { path: '/admin/packages', key: 'packages', label: text('Tour packages', 'កញ្ចប់ដំណើរកម្សាន្ត') },
  { path: '/admin/schedules', key: 'schedules', label: text('Trip schedules', 'កាលវិភាគដំណើរកម្សាន្ត') },
  { path: '/admin/availability', key: 'availability', label: text('Availability', 'ភាពទំនេរ') },
  { path: '/admin/bookings', key: 'bookings', label: text('Bookings', 'ការកក់') },
  { path: '/admin/customers', key: 'customers', label: text('Customers', 'អតិថិជន') },
  { path: '/admin/payments', key: 'payments', label: text('Payment verification', 'ការផ្ទៀងផ្ទាត់ការទូទាត់') },
  { path: '/admin/refunds', key: 'refunds', label: text('Refunds', 'ការសងប្រាក់') },
  { path: '/admin/users', key: 'users', label: text('User management', 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់') },
  { path: '/admin/roles', key: 'roles', label: text('Roles and permissions', 'តួនាទី និងសិទ្ធិ') },
  { path: '/admin/reports', key: 'reports', label: text('Reports', 'របាយការណ៍') },
  { path: '/admin/audit-logs', key: 'audit', label: text('Audit logs', 'កំណត់ហេតុសវនកម្ម') },
  { path: '/admin/settings', key: 'settings', label: text('System settings', 'ការកំណត់ប្រព័ន្ធ') },
] as const;

export const ADMIN_PAGES: Record<string, AdminPageCopy> = {
  dashboard: {
    title: text('Operations overview', 'ទិដ្ឋភាពទូទៅប្រតិបត្តិការ'),
    description: text('A single workspace for travel operations and platform administration.', 'កន្លែងតែមួយសម្រាប់ប្រតិបត្តិការទេសចរណ៍ និងការគ្រប់គ្រងវេទិកា។'),
    notice: text('Live metrics are withheld until the existing API, role mapping and data access are approved.', 'ទិន្នន័យស្ថិតិពិតប្រាកដត្រូវបានផ្អាក រហូតដល់អនុម័ត API តួនាទី និងសិទ្ធិទិន្នន័យ។'),
    empty: text('No verified operational metrics are available.', 'មិនមានស្ថិតិប្រតិបត្តិការដែលបានផ្ទៀងផ្ទាត់ទេ។'),
  },
  destinations: {
    title: text('Destination management', 'ការគ្រប់គ្រងគោលដៅទេសចរណ៍'),
    description: text('Review destination content and publication status.', 'ពិនិត្យមាតិកាគោលដៅ និងស្ថានភាពផ្សព្វផ្សាយ។'),
    notice: text('Editing is disabled until admin authorization and destination DTOs are approved.', 'ការកែប្រែត្រូវបានបិទ រហូតដល់អនុម័តសិទ្ធិ Admin និង DTO គោលដៅ។'),
    empty: text('No verified destination records are loaded.', 'មិនមានកំណត់ត្រាគោលដៅដែលបានផ្ទៀងផ្ទាត់ទេ។'),
  },
  packages: {
    title: text('Tour package management', 'ការគ្រប់គ្រងកញ្ចប់ដំណើរកម្សាន្ត'),
    description: text('Manage curated package content and trip associations.', 'គ្រប់គ្រងមាតិកាកញ្ចប់ និងទំនាក់ទំនងដំណើរកម្សាន្ត។'),
    notice: text('The current backend exposes trip catalog operations, not a separate package resource.', 'Backend បច្ចុប្បន្នផ្តល់ប្រតិបត្តិការកាតាឡុកដំណើរកម្សាន្ត មិនមែនធនធានកញ្ចប់ដាច់ដោយឡែកទេ។'),
    empty: text('No package records are loaded.', 'មិនមានកំណត់ត្រាកញ្ចប់ទេ។'),
  },
  schedules: {
    title: text('Trip schedule management', 'ការគ្រប់គ្រងកាលវិភាគដំណើរកម្សាន្ត'),
    description: text('Review departure dates and trip schedule definitions.', 'ពិនិត្យកាលបរិច្ឆេទចេញដំណើរ និងកាលវិភាគ។'),
    notice: text('The API has recurring weekdays but no departure-instance scheduling resource.', 'API មានថ្ងៃចេញដំណើរប្រចាំសប្តាហ៍ ប៉ុន្តែមិនមានធនធានកាលវិភាគចេញដំណើរជាក់លាក់ទេ។'),
    empty: text('No departure instances are loaded.', 'មិនមានកាលវិភាគចេញដំណើរទេ។'),
  },
  availability: {
    title: text('Availability management', 'ការគ្រប់គ្រងភាពទំនេរ'),
    description: text('Review trip capacity before accepting reservation requests.', 'ពិនិត្យសមត្ថភាពដំណើរកម្សាន្ត មុនពេលទទួលសំណើកក់។'),
    notice: text('No inventory holds or concurrency-safe availability model was verified.', 'មិនទាន់បានផ្ទៀងផ្ទាត់ការកាន់កាប់ស្តុក ឬគំរូភាពទំនេរដែលការពារការកក់ជាន់គ្នាទេ។'),
    empty: text('Live availability is unavailable.', 'ភាពទំនេរពិតប្រាកដមិនទាន់អាចប្រើបានទេ។'),
  },
  bookings: {
    title: text('Booking management', 'ការគ្រប់គ្រងការកក់'),
    description: text('Review customer reservation requests and lifecycle states.', 'ពិនិត្យសំណើកក់របស់អតិថិជន និងស្ថានភាពដំណើរការ។'),
    notice: text('The API provides booking requests, not a complete reservation lifecycle or operator assignment workflow.', 'API ផ្តល់សំណើកក់ មិនមែនវដ្តជីវិតការកក់ពេញលេញ ឬលំហូរបែងចែកប្រតិបត្តិករទេ។'),
    empty: text('No booking records are loaded.', 'មិនមានកំណត់ត្រាការកក់ទេ។'),
  },
  customers: {
    title: text('Customer management', 'ការគ្រប់គ្រងអតិថិជន'),
    description: text('Review customer profiles and linked account records.', 'ពិនិត្យប្រវត្តិរូបអតិថិជន និងគណនីដែលបានភ្ជាប់។'),
    notice: text('A customer directory endpoint and privacy review are required.', 'ត្រូវការ Endpoint បញ្ជីអតិថិជន និងការពិនិត្យឯកជនភាព។'),
    empty: text('Customer directory unavailable.', 'បញ្ជីអតិថិជនមិនទាន់អាចប្រើបានទេ។'),
  },
  payments: {
    title: text('Payment verification', 'ការផ្ទៀងផ្ទាត់ការទូទាត់'),
    description: text('Review manual ABA KHQR references submitted against bookings.', 'ពិនិត្យលេខយោង ABA KHQR ដោយដៃដែលភ្ជាប់នឹងការកក់។'),
    notice: text('Manual reference review exists for Owner/Admin. No automated ABA verification or evidence upload was verified.', 'មានការពិនិត្យលេខយោងដោយ Owner/Admin។ មិនមានការផ្ទៀងផ្ទាត់ ABA ស្វ័យប្រវត្តិ ឬការផ្ទុកភស្តុតាងទេ។'),
    empty: text('Payment review is disabled pending role mapping and staging validation.', 'ការពិនិត្យការទូទាត់ត្រូវបានបិទ រហូតដល់ផ្គូផ្គងតួនាទី និងសាកល្បង Staging។'),
  },
  refunds: {
    title: text('Refund management', 'ការគ្រប់គ្រងការសងប្រាក់'),
    description: text('Review refund eligibility and approved refund requests.', 'ពិនិត្យសិទ្ធិសងប្រាក់ និងសំណើសងប្រាក់ដែលបានអនុម័ត។'),
    notice: text('No refund endpoint, refund ledger or provider execution workflow was found.', 'មិនមាន Endpoint សងប្រាក់ សៀវភៅកត់ត្រាសងប្រាក់ ឬលំហូរប្រតិបត្តិដោយអ្នកផ្តល់សេវាទេ។'),
    empty: text('Refund operations are blocked pending policy and backend support.', 'ប្រតិបត្តិការសងប្រាក់ត្រូវបានរារាំង រហូតដល់អនុម័តគោលការណ៍ និង Backend។'),
  },
  users: {
    title: text('User management', 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់'),
    description: text('Review platform accounts and administrative access.', 'ពិនិត្យគណនីវេទិកា និងសិទ្ធិចូលប្រើរបស់អ្នកគ្រប់គ្រង។'),
    notice: text('User directory, invitation, disable and MFA administration endpoints are absent.', 'មិនមាន Endpoint បញ្ជីអ្នកប្រើប្រាស់ ការអញ្ជើញ បិទគណនី និងគ្រប់គ្រង MFA ទេ។'),
    empty: text('User administration is unavailable.', 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់មិនទាន់អាចប្រើបានទេ។'),
  },
  roles: {
    title: text('Roles and permissions', 'តួនាទី និងសិទ្ធិ'),
    description: text('Review the approved product roles and server-enforced permissions.', 'ពិនិត្យតួនាទីផលិតផល និងសិទ្ធិដែលម៉ាស៊ីនមេអនុវត្ត។'),
    notice: text('Backend roles are traveller, owner and admin. The four product roles are not mapped or approved.', 'តួនាទី Backend គឺ traveller, owner និង admin។ តួនាទីផលិតផលទាំងបួនមិនទាន់បានផ្គូផ្គង ឬអនុម័តទេ។'),
    empty: text('No role assignment controls are available.', 'មិនមានឧបករណ៍កំណត់តួនាទីទេ។'),
  },
  reports: {
    title: text('Reports', 'របាយការណ៍'),
    description: text('Operational and financial reporting for authorized administrators.', 'របាយការណ៍ប្រតិបត្តិការ និងហិរញ្ញវត្ថុសម្រាប់អ្នកគ្រប់គ្រងដែលមានសិទ្ធិ។'),
    notice: text('Reporting endpoints and metric definitions are not available.', 'មិនមាន Endpoint របាយការណ៍ និងនិយមន័យសូចនាករទេ។'),
    empty: text('Reports will appear after approved reporting contracts are implemented.', 'របាយការណ៍នឹងបង្ហាញក្រោយពេលអនុវត្តកិច្ចសន្យាដែលបានអនុម័ត។'),
  },
  audit: {
    title: text('Audit logs', 'កំណត់ហេតុសវនកម្ម'),
    description: text('Trace sensitive administrative actions and changes.', 'តាមដានសកម្មភាព និងការផ្លាស់ប្តូររសើបរបស់អ្នកគ្រប់គ្រង។'),
    notice: text('No audit-log API or immutable event store was verified.', 'មិនទាន់បានផ្ទៀងផ្ទាត់ API សវនកម្ម ឬកន្លែងរក្សាទុកព្រឹត្តិការណ៍ដែលមិនអាចកែបានទេ។'),
    empty: text('Audit events are not available.', 'មិនមានព្រឹត្តិការណ៍សវនកម្មទេ។'),
  },
  settings: {
    title: text('System settings', 'ការកំណត់ប្រព័ន្ធ'),
    description: text('Review platform configuration and operational controls.', 'ពិនិត្យការកំណត់វេទិកា និងការគ្រប់គ្រងប្រតិបត្តិការ។'),
    notice: text('Production settings are read-only. This frontend cannot change infrastructure or security configuration.', 'ការកំណត់ Production ជាអានតែប៉ុណ្ណោះ។ ផ្នែកខាងមុខនេះមិនអាចផ្លាស់ប្តូរការកំណត់ហេដ្ឋារចនាសម្ព័ន្ធ ឬសុវត្ថិភាពបានទេ។'),
    empty: text('No editable settings are exposed.', 'មិនមានការកំណត់ដែលអាចកែប្រែបានទេ។'),
  },
};

@Component({
  selector: 'ctb-admin-portal-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="admin-shell">
      <aside class="sidebar" [attr.aria-label]="isKhmer ? 'ម៉ឺនុយគ្រប់គ្រង' : 'Administration navigation'">
        <a class="brand" routerLink="/">
          <span class="mark" aria-hidden="true">C</span>
          <span>Cambodia Trip <small>ADMINISTRATION</small></span>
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
          <span>{{ isKhmer ? 'មជ្ឈមណ្ឌលគ្រប់គ្រង' : 'Administration workspace' }}</span>
          <div class="tools">
            <span class="environment">{{ isKhmer ? 'សាកល្បងផ្នែកខាងមុខ' : 'FRONTEND PREVIEW' }}</span>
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
      .admin-shell { display: grid; grid-template-columns: 258px minmax(0, 1fr); min-height: 100vh; }
      .sidebar { position: sticky; top: 0; display: flex; flex-direction: column; height: 100vh; overflow-y: auto; padding: 20px 15px; background: var(--color-raised); border-right: 1px solid var(--color-border); }
      .brand { display: flex; align-items: center; gap: 10px; padding: 5px 8px 20px; font-size: 12px; font-weight: 700; text-decoration: none; }
      .brand small { display: block; margin-top: 4px; color: var(--color-muted); font-size: 8px; letter-spacing: .12em; }
      .mark { display: grid; place-items: center; width: 31px; height: 31px; background: var(--color-text); color: var(--color-page); }
      nav { display: grid; gap: 3px; }
      nav a { padding: 9px 10px; border: 1px solid transparent; color: var(--color-muted); font-size: 11px; text-decoration: none; }
      nav a.active { border-color: var(--color-border); background: var(--color-surface); color: var(--color-text); }
      .back { margin-top: auto; padding: 17px 8px 5px; border-top: 1px solid var(--color-border); color: var(--color-muted); font-size: 10px; text-decoration: none; }
      .main { min-width: 0; padding: 0 clamp(16px, 3vw, 42px) 52px; }
      .topbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 66px; border-bottom: 1px solid var(--color-border); color: var(--color-muted); font-size: 11px; }
      .tools { display: flex; align-items: center; gap: 7px; }
      .tools button { padding: 7px 9px; border: 1px solid var(--color-border); background: transparent; color: var(--color-text); font-size: 10px; cursor: pointer; }
      .environment { padding: 6px 8px; border: 1px solid var(--color-warning-border); color: var(--color-warning); font-size: 8px; letter-spacing: .08em; }
      @media (max-width: 720px) {
        .admin-shell { grid-template-columns: 1fr; }
        .sidebar { position: relative; height: auto; padding: 14px; border-right: 0; border-bottom: 1px solid var(--color-border); }
        .brand { padding-bottom: 13px; }
        nav { display: flex; overflow-x: auto; gap: 4px; padding-bottom: 4px; }
        nav a { white-space: nowrap; }
        .back { display: none; }
        .main { padding: 0 14px 34px; }
        .topbar { flex-wrap: wrap; padding: 10px 0; }
        .tools { flex-wrap: wrap; }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPortalShell {
  protected readonly i18n = inject(LocalizationService);
  protected readonly theme = inject(ThemeService);
  protected readonly navigation = ADMIN_NAV;

  protected get isKhmer(): boolean {
    return this.i18n.locale() === 'km';
  }

  protected label(value: LocalizedText): string {
    return value[this.i18n.locale()];
  }
}

@Component({
  selector: 'ctb-admin-portal-page',
  standalone: true,
  template: `
    <section class="page">
      <p class="eyebrow">{{ isKhmer ? 'ការគ្រប់គ្រងសហគ្រាស' : 'ENTERPRISE OPERATIONS' }}</p>
      <h1>{{ copy.title[locale] }}</h1>
      <p class="intro">{{ copy.description[locale] }}</p>
      <div class="notice" role="status">
        <strong>{{ isKhmer ? 'មុខងារត្រូវបានផ្អាក' : 'Operations unavailable' }}</strong>
        <p>{{ copy.notice[locale] }}</p>
      </div>
      <section class="empty">
        <span aria-hidden="true">—</span>
        <p>{{ copy.empty[locale] }}</p>
      </section>
      <p class="footnote">
        {{ isKhmer ? 'នេះជាចំណុចប្រទាក់សាកល្បង។ មិនមានការបង្កើត កែប្រែ ឬលុបទិន្នន័យទេ។' : 'Frontend shell only. No create, update, delete, payment, refund or permission mutation is performed.' }}
      </p>
    </section>
  `,
  styles: [
    `
      :host { display: block; }
      .page { padding: 38px 0; }
      .eyebrow { color: var(--color-accent-text); font-size: 9px; font-weight: 700; letter-spacing: .16em; }
      h1 { margin: 14px 0 8px; font-size: clamp(32px, 4vw, 48px); letter-spacing: -.055em; }
      .intro { max-width: 760px; color: var(--color-muted); font-size: 12px; line-height: 1.8; }
      .notice { margin: 24px 0; padding: 17px 19px; border: 1px solid var(--color-warning-border); background: var(--color-warning-bg); }
      .notice strong { color: var(--color-warning); font-size: 11px; }
      .notice p { margin: 7px 0 0; color: var(--color-muted); font-size: 11px; line-height: 1.75; }
      .empty { padding: 34px 20px; border: 1px dashed var(--color-border); background: var(--color-raised); text-align: center; }
      .empty span { color: var(--color-disabled); font-size: 22px; }
      .empty p, .footnote { color: var(--color-muted); font-size: 11px; line-height: 1.7; }
      .footnote { margin-top: 24px; }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPortalPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(LocalizationService);
  protected get locale() { return this.i18n.locale(); }
  protected readonly copy =
    ADMIN_PAGES[String(this.route.snapshot.data['pageKey'] ?? 'dashboard')] ??
    ADMIN_PAGES['dashboard'];

  protected get isKhmer(): boolean {
    return this.i18n.locale() === 'km';
  }
}
