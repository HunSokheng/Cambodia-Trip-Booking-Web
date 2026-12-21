import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { AuthApiService } from '../../core/auth/auth-api.service';
import { LocalizationService } from '../../core/i18n/localization.service';
import { ThemeService } from '../../core/theme/theme.service';

type LocalizedText = { en: string; km: string };
const t = (en: string, km: string): LocalizedText => ({ en, km });

export const ADMIN_NAV = [
  { path: '/admin', key: 'dashboard', label: t('Dashboard', 'ផ្ទាំងគ្រប់គ្រង') },
  { path: '/admin/destinations', key: 'destinations', label: t('Destinations', 'គោលដៅទេសចរណ៍') },
  { path: '/admin/packages', key: 'packages', label: t('Tour packages', 'កញ្ចប់ដំណើរកម្សាន្ត') },
  { path: '/admin/schedules', key: 'schedules', label: t('Trip schedules', 'កាលវិភាគដំណើរកម្សាន្ត') },
  { path: '/admin/availability', key: 'availability', label: t('Availability', 'ភាពទំនេរ') },
  { path: '/admin/bookings', key: 'bookings', label: t('Bookings', 'ការកក់') },
  { path: '/admin/customers', key: 'customers', label: t('Customers', 'អតិថិជន') },
  {
    path: '/admin/payments',
    key: 'payments',
    label: t('Payment verification', 'ការផ្ទៀងផ្ទាត់ការទូទាត់'),
  },
  { path: '/admin/refunds', key: 'refunds', label: t('Refunds', 'ការសងប្រាក់') },
  { path: '/admin/users', key: 'users', label: t('User management', 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់') },
  { path: '/admin/roles', key: 'roles', label: t('Roles and permissions', 'តួនាទី និងសិទ្ធិ') },
  { path: '/admin/reports', key: 'reports', label: t('Reports', 'របាយការណ៍') },
  { path: '/admin/audit-logs', key: 'audit', label: t('Audit logs', 'កំណត់ហេតុសវនកម្ម') },
  { path: '/admin/settings', key: 'settings', label: t('System settings', 'ការកំណត់ប្រព័ន្ធ') },
] as const;

export const ADMIN_PAGES: Record<string, LocalizedText> = {
  dashboard: t('Operations overview', 'ទិដ្ឋភាពទូទៅប្រតិបត្តិការ'),
  destinations: t('Destination management', 'ការគ្រប់គ្រងគោលដៅទេសចរណ៍'),
  packages: t('Tour package management', 'ការគ្រប់គ្រងកញ្ចប់ដំណើរកម្សាន្ត'),
  schedules: t('Trip schedule management', 'ការគ្រប់គ្រងកាលវិភាគដំណើរកម្សាន្ត'),
  availability: t('Availability management', 'ការគ្រប់គ្រងភាពទំនេរ'),
  bookings: t('Booking management', 'ការគ្រប់គ្រងការកក់'),
  customers: t('Customer management', 'ការគ្រប់គ្រងអតិថិជន'),
  payments: t('Payment verification', 'ការផ្ទៀងផ្ទាត់ការទូទាត់'),
  refunds: t('Refund management', 'ការគ្រប់គ្រងការសងប្រាក់'),
  users: t('User management', 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់'),
  roles: t('Roles and permissions', 'តួនាទី និងសិទ្ធិ'),
  reports: t('Reports', 'របាយការណ៍'),
  audit: t('Audit logs', 'កំណត់ហេតុសវនកម្ម'),
  settings: t('System settings', 'ការកំណត់ប្រព័ន្ធ'),
};

export const ADMIN_GAPS: Record<string, LocalizedText> = {
  dashboard: t(
    'Booking and pending-payment overview is API-backed; broader operational metrics still require approved endpoints and definitions.',
    'ស្ថិតិពិតប្រាកដត្រូវការ API និងការផ្គូផ្គងតួនាទីដែលបានអនុម័ត។',
  ),
  destinations: t(
    'Destination CRUD is connected to the admin API; keep server-side authorization and live staging CRUD validation in the release checklist.',
    'ការកែប្រែត្រូវបានបិទ រហូតដល់ផ្ទៀងផ្ទាត់សិទ្ធិ Admin និង DTO គោលដៅ។',
  ),
  packages: t(
    'The backend exposes trip operations, not a separate package resource.',
    'Backend ផ្តល់ប្រតិបត្តិការដំណើរកម្សាន្ត មិនមែនធនធានកញ្ចប់ដាច់ដោយឡែកទេ។',
  ),
  schedules: t(
    'Departure-instance scheduling is not available in the current API.',
    'API បច្ចុប្បន្នមិនមានកាលវិភាគចេញដំណើរជាក់លាក់ទេ។',
  ),
  availability: t(
    'No inventory holds or concurrency-safe availability model was verified.',
    'មិនទាន់មានគំរូស្តុក និងភាពទំនេរដែលការពារការកក់ជាន់គ្នាទេ។',
  ),
  bookings: t(
    'The API exposes booking requests, not a complete reservation lifecycle.',
    'API ផ្តល់សំណើកក់ មិនមែនវដ្តជីវិតការកក់ពេញលេញទេ។',
  ),
  customers: t(
    'The read-only customer directory is connected to the authenticated admin API; retain least-privilege access and privacy checks.',
    'ត្រូវការ Endpoint បញ្ជីអតិថិជនតាមសិទ្ធិ និងការពិនិត្យឯកជនភាព។',
  ),
  payments: t(
    'Manual ABA reference review exists; automated verification and evidence upload do not.',
    'មានការពិនិត្យលេខយោង ABA ដោយដៃ ប៉ុន្តែមិនមានការផ្ទៀងផ្ទាត់ស្វ័យប្រវត្តិ ឬផ្ទុកភស្តុតាងទេ។',
  ),
  refunds: t(
    'No refund endpoint, ledger or execution workflow was verified.',
    'មិនមាន Endpoint សងប្រាក់ សៀវភៅកត់ត្រា ឬលំហូរប្រតិបត្តិទេ។',
  ),
  users: t(
    'User directory, invitation, disable and MFA administration endpoints are absent.',
    'មិនមាន Endpoint បញ្ជីអ្នកប្រើប្រាស់ ការអញ្ជើញ បិទគណនី និងគ្រប់គ្រង MFA ទេ។',
  ),
  roles: t(
    'Role-name compatibility is approved, but user-role assignment and scoped permissions are not available in the current API.',
    'បានអនុម័តការផ្គូផ្គងឈ្មោះតួនាទីហើយ ប៉ុន្តែ API បច្ចុប្បន្នមិនទាន់គាំទ្រការកំណត់តួនាទីអ្នកប្រើ និងសិទ្ធិតាមវិសាលភាពទេ។',
  ),
  reports: t(
    'Reporting endpoints and metric definitions are not available.',
    'មិនមាន Endpoint របាយការណ៍ និងនិយមន័យសូចនាករទេ។',
  ),
  audit: t(
    'No audit-log API or immutable event store was verified.',
    'មិនមាន API សវនកម្ម ឬកន្លែងរក្សាទុកព្រឹត្តិការណ៍ដែលមិនអាចកែបានទេ។',
  ),
  settings: t(
    'Production settings are read-only; no infrastructure changes are available here.',
    'ការកំណត់ Production ជាអានតែប៉ុណ្ណោះ មិនអាចផ្លាស់ប្តូរហេដ្ឋារចនាសម្ព័ន្ធនៅទីនេះទេ។',
  ),
};

// prettier-ignore
@Component({
  selector: 'ctb-admin-portal-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="admin-shell">
      <aside
        class="sidebar"
        [attr.aria-label]="isKhmer ? 'ម៉ឺនុយគ្រប់គ្រង' : 'Administration navigation'"
      >
        <a class="brand" routerLink="/"
          ><span class="mark">C</span><span>Cambodia Trip <small>ADMINISTRATION</small></span></a
        >
        <nav>
          @for (item of navigation; track item.path) {
            <a
              [routerLink]="item.path"
              [routerLinkActiveOptions]="{ exact: item.path === '/admin' }"
              routerLinkActive="active"
            >
              {{ label(item.label) }}
            </a>
          }
        </nav>
        <a class="back" routerLink="/">{{ isKhmer ? 'ត្រឡប់ទៅគេហទំព័រ' : 'Back to website' }}</a>
      </aside>
      <main class="main">
        <header class="topbar">
          <span>{{ isKhmer ? 'មជ្ឈមណ្ឌលគ្រប់គ្រង' : 'Administration workspace' }}</span>
          <div class="tools">
            <span class="environment">{{ isKhmer ? 'សាកល្បង' : 'FRONTEND PREVIEW' }}</span>
            <button type="button" (click)="i18n.toggleLocale()">
              {{ isKhmer ? 'English' : 'ខ្មែរ' }}
            </button>
            <button type="button" (click)="theme.toggle()">
              {{
                theme.isDark()
                  ? isKhmer
                    ? 'របៀបភ្លឺ'
                    : 'Light mode'
                  : isKhmer
                    ? 'របៀបងងឹត'
                    : 'Dark mode'
              }}
            </button>
            <button type="button" (click)="signOut()">{{ isKhmer ? 'ចាកចេញ' : 'Sign out' }}</button>
          </div>
        </header>
        <router-outlet />
      </main>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        background: var(--color-page);
        color: var(--color-text);
      }
      .admin-shell {
        display: grid;
        grid-template-columns: 258px minmax(0, 1fr);
        min-height: 100vh;
      }
      .sidebar {
        position: sticky;
        top: 0;
        display: flex;
        flex-direction: column;
        height: 100vh;
        overflow-y: auto;
        padding: 20px 15px;
        background: var(--color-raised);
        border-right: 1px solid var(--color-border);
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 5px 8px 20px;
        font-size: 12px;
        font-weight: 700;
        text-decoration: none;
      }
      .brand small {
        display: block;
        margin-top: 4px;
        color: var(--color-muted);
        font-size: 8px;
        letter-spacing: 0.12em;
      }
      .mark {
        display: grid;
        place-items: center;
        width: 31px;
        height: 31px;
        background: var(--color-brand-red);
        color: #ffffff;
      }
      nav {
        display: grid;
        gap: 3px;
      }
      nav a {
        padding: 9px 10px;
        border: 1px solid transparent;
        color: var(--color-muted);
        font-size: 11px;
        text-decoration: none;
      }
      nav a.active {
        border-color: var(--color-brand-gold-border);
        background: var(--color-brand-gold-soft);
        color: var(--color-text);
      }
      .back {
        margin-top: auto;
        padding: 17px 8px 5px;
        border-top: 1px solid var(--color-border);
        color: var(--color-muted);
        font-size: 10px;
        text-decoration: none;
      }
      .main {
        min-width: 0;
        padding: 0 clamp(16px, 3vw, 42px) 52px;
      }
      .topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        min-height: 66px;
        border-bottom: 1px solid var(--color-border);
        color: var(--color-muted);
        font-size: 11px;
      }
      .tools {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .tools button {
        padding: 7px 9px;
        border: 1px solid var(--color-border);
        background: transparent;
        color: var(--color-text);
        font-size: 10px;
        cursor: pointer;
      }
      .environment {
        padding: 6px 8px;
        border: 1px solid var(--color-warning-border);
        color: var(--color-warning);
        font-size: 8px;
        letter-spacing: 0.08em;
      }
      @media (max-width: 720px) {
        .admin-shell {
          grid-template-columns: 1fr;
        }
        .sidebar {
          position: relative;
          height: auto;
          padding: 14px;
          border-right: 0;
          border-bottom: 1px solid var(--color-border);
        }
        .brand {
          padding-bottom: 13px;
        }
        nav {
          display: flex;
          overflow-x: auto;
          gap: 4px;
          padding-bottom: 4px;
        }
        nav a {
          white-space: nowrap;
        }
        .back {
          display: none;
        }
        .main {
          padding: 0 14px 34px;
        }
        .topbar {
          flex-wrap: wrap;
          padding: 10px 0;
        }
        .tools {
          flex-wrap: wrap;
        }
      }
    `,    `

      .sidebar { box-shadow: 1px 0 0 rgb(0 0 0 / 2%); }
      nav a {
        min-height: 40px;
        display: flex;
        align-items: center;
        border-radius: var(--radius-control);
        transition: color var(--motion-fast), background var(--motion-fast), border-color var(--motion-fast);
      }
      nav a:hover { border-color: var(--color-border); background: var(--color-surface); color: var(--color-text); }
      nav a.active { border-left: 3px solid var(--color-brand-red); font-weight: 650; }
      .topbar { position: sticky; top: 0; z-index: 5; background: var(--color-page); }
      .tools button { min-height: 38px; border-radius: var(--radius-control); }
      .tools button:hover { border-color: var(--color-brand-gold-border); background: var(--color-brand-gold-soft); }
      @media (max-width: 720px) {
        nav a { min-height: 40px; border-radius: 999px; }
        nav a.active { border-left: 1px solid var(--color-brand-gold-border); border-color: var(--color-brand-gold-border); }
        .topbar { position: static; }
      }

    `,

  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPortalShell {
  private readonly auth = inject(AuthApiService);
  private readonly router = inject(Router);
  protected readonly i18n = inject(LocalizationService);
  protected readonly theme = inject(ThemeService);
  protected readonly navigation = ADMIN_NAV;

  protected get isKhmer(): boolean {
    return this.i18n.locale() === 'km';
  }

  protected label(value: LocalizedText): string {
    return value[this.i18n.locale()];
  }

  protected signOut(): void {
    this.auth.signOut().subscribe({
      next: () => void this.router.navigateByUrl('/auth/sign-in'),
      error: () => void this.router.navigateByUrl('/auth/sign-in'),
    });
  }
}

// prettier-ignore
@Component({
  selector: 'ctb-admin-portal-page',
  standalone: true,
  template: `
    <section class="page">
      <p class="eyebrow">{{ isKhmer ? 'ការគ្រប់គ្រងសហគ្រាស' : 'ENTERPRISE OPERATIONS' }}</p>
      <h1>{{ title[locale] }}</h1>
      <p class="intro">
        {{
          isKhmer
            ? 'កន្លែងធ្វើការសម្រាប់គ្រប់គ្រងប្រតិបត្តិការទេសចរណ៍។'
            : 'Workspace for managing travel operations and platform administration.'
        }}
      </p>
      <div class="notice" role="status">
        <strong>{{ isKhmer ? 'មុខងារត្រូវបានផ្អាក' : 'Operations unavailable' }}</strong>
        <p>{{ gap[locale] }}</p>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{{ isKhmer ? 'កំណត់ត្រា' : 'Records' }}</th>
              <th>{{ isKhmer ? 'ស្ថានភាព' : 'Status' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colspan="2">
                {{ isKhmer ? 'មិនមានទិន្នន័យដែលបានផ្ទៀងផ្ទាត់ទេ។' : 'No verified records loaded.' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="footnote">
        {{
          isKhmer
            ? 'ចំណុចប្រទាក់សាកល្បងប៉ុណ្ណោះ។ មិនមានការកែប្រែទិន្នន័យទេ។'
            : 'Frontend shell only. No create, update, delete, payment, refund or role mutation is performed.'
        }}
      </p>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .page {
        padding: 38px 0;
      }
      .eyebrow {
        color: var(--color-accent-text);
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.16em;
      }
      h1 {
        margin: 14px 0 8px;
        font-size: clamp(32px, 4vw, 48px);
        letter-spacing: -0.055em;
      }
      .intro {
        max-width: 760px;
        color: var(--color-muted);
        font-size: 12px;
        line-height: 1.8;
      }
      .notice {
        margin: 24px 0;
        padding: 17px 19px;
        border: 1px solid var(--color-warning-border);
        background: var(--color-warning-bg);
      }
      .notice strong {
        color: var(--color-warning);
        font-size: 11px;
      }
      .notice p {
        margin: 7px 0 0;
        color: var(--color-muted);
        font-size: 11px;
        line-height: 1.75;
      }
      .table-wrap {
        overflow-x: auto;
        border: 1px solid var(--color-border);
        background: var(--color-raised);
      }
      table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
        font-size: 11px;
      }
      th,
      td {
        padding: 13px 15px;
        border-bottom: 1px solid var(--color-border);
      }
      th {
        color: var(--color-muted);
        font-weight: 650;
      }
      td {
        color: var(--color-muted);
        text-align: center;
      }
      .footnote {
        margin-top: 24px;
        color: var(--color-muted);
        font-size: 10px;
        line-height: 1.7;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPortalPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(LocalizationService);
  protected get locale() {
    return this.i18n.locale();
  }
  private readonly pageKey = String(this.route.snapshot.data['pageKey'] ?? 'dashboard');
  protected readonly title = ADMIN_PAGES[this.pageKey] ?? ADMIN_PAGES['dashboard'];
  protected readonly gap = ADMIN_GAPS[this.pageKey] ?? ADMIN_GAPS['dashboard'];

  protected get isKhmer(): boolean {
    return this.i18n.locale() === 'km';
  }
}
