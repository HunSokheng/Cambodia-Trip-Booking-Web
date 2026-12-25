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

export const CUSTOMER_NAV = [
  { path: '/account', label: t('Overview', 'ទិដ្ឋភាពទូទៅ') },
  { path: '/account/profile', label: t('My profile', 'ប្រវត្តិរូបរបស់ខ្ញុំ') },
  { path: '/account/saved', label: t('Saved trips', 'ដំណើរកម្សាន្តដែលបានរក្សាទុក') },
  { path: '/account/bookings', label: t('Booking history', 'ប្រវត្តិការកក់') },
  { path: '/account/payments', label: t('Payments', 'ការទូទាត់') },
  { path: '/account/notifications', label: t('Notifications', 'ការជូនដំណឹង') },
  { path: '/account/support', label: t('Customer support', 'ជំនួយអតិថិជន') },
] as const;

export const CUSTOMER_PAGES: Record<string, LocalizedText> = {
  dashboard: t('Your travel account', 'គណនីដំណើរកម្សាន្តរបស់អ្នក'),
  profile: t('My profile', 'ប្រវត្តិរូបរបស់ខ្ញុំ'),
  saved: t('Saved destinations and trips', 'គោលដៅ និងដំណើរកម្សាន្តដែលបានរក្សាទុក'),
  bookings: t('Booking history', 'ប្រវត្តិការកក់'),
  bookingDetail: t('Booking details', 'ព័ត៌មានលម្អិតការកក់'),
  cancellation: t('Cancellation request', 'សំណើលុបចោល'),
  payments: t('Payment history', 'ប្រវត្តិការទូទាត់'),
  notifications: t('Notifications', 'ការជូនដំណឹង'),
  support: t('Customer support', 'ជំនួយអតិថិជន'),
};

// prettier-ignore
@Component({
  selector: 'ctb-customer-portal-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="portal-shell">
      <aside class="sidebar" [attr.aria-label]="isKhmer ? 'ម៉ឺនុយអតិថិជន' : 'Customer navigation'">
        <a class="brand" routerLink="/"
          ><span class="mark">C</span><span>Cambodia Trip <small>CUSTOMER</small></span></a
        >
        <nav>
          @for (item of navigation; track item.path) {
            <a
              [routerLink]="item.path"
              [routerLinkActiveOptions]="{ exact: item.path === '/account' }"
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
          <span>{{ isKhmer ? 'គណនីអតិថិជន' : 'Customer account' }}</span>
          <div class="tools">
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
      .portal-shell {
        display: grid;
        grid-template-columns: 244px minmax(0, 1fr);
        min-height: 100vh;
      }
      .sidebar {
        min-width: 0;
        position: sticky;
        top: 0;
        display: flex;
        flex-direction: column;
        height: 100vh;
        padding: 24px 18px;
        background: var(--color-raised);
        border-right: 1px solid var(--color-border);
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 4px 8px 30px;
        font-size: 13px;
        font-weight: 700;
        text-decoration: none;
      }
      .brand small {
        display: block;
        margin-top: 4px;
        color: var(--color-muted);
        font-size: 9px;
        letter-spacing: 0.12em;
      }
      .mark {
        display: grid;
        place-items: center;
        width: 32px;
        height: 32px;
        background: var(--color-brand-red);
        color: #ffffff;
      }
      nav {
        min-width: 0;
        max-width: 100%;
        display: grid;
        gap: 4px;
      }
      nav a {
        padding: 11px 12px;
        border: 1px solid transparent;
        color: var(--color-muted);
        font-size: 12px;
        text-decoration: none;
      }
      nav a.active {
        border-color: var(--color-brand-gold-border);
        background: var(--color-brand-gold-soft);
        color: var(--color-text);
      }
      .back {
        margin-top: auto;
        padding: 16px 8px;
        border-top: 1px solid var(--color-border);
        color: var(--color-muted);
        font-size: 11px;
        text-decoration: none;
      }
      .main {
        min-width: 0;
        padding: 0 clamp(18px, 4vw, 52px) 56px;
      }
      .topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        min-height: 68px;
        border-bottom: 1px solid var(--color-border);
        color: var(--color-muted);
        font-size: 12px;
      }
      .tools {
        display: flex;
        gap: 8px;
      }
      .tools button {
        padding: 8px 10px;
        border: 1px solid var(--color-border);
        background: transparent;
        color: var(--color-text);
        font-size: 11px;
        cursor: pointer;
      }
      @media (max-width: 760px) {
        .portal-shell {
          grid-template-columns: 1fr;
        }
        .sidebar {
          min-width: 0;
          position: relative;
          height: auto;
          padding: 14px 16px;
          border-right: 0;
          border-bottom: 1px solid var(--color-border);
        }
        .brand {
          padding: 0 4px 14px;
        }
        nav {
          display: flex;
          overflow-x: auto;
          gap: 5px;
          padding-bottom: 4px;
        }
        nav a {
          white-space: nowrap;
        }
        .back {
          display: none;
        }
        .main {
          min-width: 0;
          padding: 0 16px 36px;
        }
        .topbar {
          flex-wrap: wrap;
          gap: 12px;
          padding: 10px 0;
        }
        .tools {
          flex-wrap: wrap;
        }
      }
    `,    `

      .sidebar { box-shadow: 1px 0 0 rgb(0 0 0 / 2%); }
      nav a {
        min-height: 42px;
        display: flex;
        align-items: center;
        border-radius: var(--radius-control);
        transition: color var(--motion-fast), background var(--motion-fast), border-color var(--motion-fast);
      }
      nav a:hover { border-color: var(--color-border); background: var(--color-surface); color: var(--color-text); }
      nav a.active { border-left: 3px solid var(--color-brand-red); font-weight: 650; }
      .topbar { position: sticky; top: 0; z-index: 5; background: var(--color-page); }
      .tools button { min-height: 40px; border-radius: var(--radius-control); }
      .tools button:hover { border-color: var(--color-brand-gold-border); background: var(--color-brand-gold-soft); }
      @media (max-width: 760px) {
        nav a { min-height: 40px; padding-inline: 12px; border-radius: 999px; }
        nav a.active { border-left: 1px solid var(--color-brand-gold-border); border-color: var(--color-brand-gold-border); }
        .topbar { position: static; }
      }

    `,

  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerPortalShell {
  private readonly auth = inject(AuthApiService);
  private readonly router = inject(Router);
  protected readonly i18n = inject(LocalizationService);
  protected readonly theme = inject(ThemeService);
  protected readonly navigation = CUSTOMER_NAV;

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
  selector: 'ctb-customer-portal-page',
  standalone: true,
  template: `
    <section class="page">
      <p class="eyebrow">{{ isKhmer ? 'តំបន់អតិថិជន' : 'CUSTOMER WORKSPACE' }}</p>
      <h1>{{ title[locale] }}</h1>
      <p class="intro">
        {{
          isKhmer
            ? 'គ្រប់គ្រងព័ត៌មានគណនី និងពិនិត្យព័ត៌មានដំណើរកម្សាន្តរបស់អ្នក។'
            : 'Manage your account information and review your travel activity.'
        }}
      </p>
      <div class="notice" role="status">
        <strong>{{ isKhmer ? 'មិនទាន់ភ្ជាប់សេវាកម្ម' : 'Service not connected' }}</strong>
        <p>
          {{
            isKhmer
              ? 'ទិន្នន័យគណនី ការកក់ និងការទូទាត់មិនទាន់អាចប្រើបានទេ។ មិនមានប្រតិបត្តិការត្រូវបានអនុវត្តឡើយ។'
              : 'Account, booking and payment services are not connected. No transaction is performed.'
          }}
        </p>
      </div>
      <section class="empty">
        <span aria-hidden="true">—</span>
        <p>{{ isKhmer ? 'មិនមានទិន្នន័យដែលបានផ្ទៀងផ្ទាត់ទេ។' : 'No verified records are available.' }}</p>
      </section>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .page {
        padding: 42px 0;
      }
      .eyebrow {
        color: var(--color-accent-text);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.16em;
      }
      h1 {
        margin: 14px 0 8px;
        font-size: clamp(32px, 4vw, 48px);
        letter-spacing: -0.055em;
      }
      .intro {
        max-width: 720px;
        color: var(--color-muted);
        font-size: 13px;
        line-height: 1.8;
      }
      .notice {
        margin: 26px 0;
        padding: 17px 19px;
        border: 1px solid var(--color-warning-border);
        background: var(--color-warning-bg);
      }
      .notice strong {
        color: var(--color-warning);
        font-size: 12px;
      }
      .notice p {
        margin: 7px 0 0;
        color: var(--color-muted);
        font-size: 12px;
        line-height: 1.7;
      }
      .empty {
        padding: 36px 20px;
        border: 1px dashed var(--color-border);
        text-align: center;
      }
      .empty span {
        color: var(--color-disabled);
        font-size: 24px;
      }
      .empty p {
        color: var(--color-muted);
        font-size: 11px;
        line-height: 1.7;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerPortalPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(LocalizationService);
  protected get locale() {
    return this.i18n.locale();
  }
  protected readonly title =
    CUSTOMER_PAGES[String(this.route.snapshot.data['pageKey'] ?? 'dashboard')] ??
    CUSTOMER_PAGES['dashboard'];

  protected get isKhmer(): boolean {
    return this.i18n.locale() === 'km';
  }
}

// prettier-ignore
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
        <p>
          {{
            isKhmer
              ? 'សេវាកម្មអតិថិជននឹងដំណើរការបន្ទាប់ពីប្រព័ន្ធផ្ទៀងផ្ទាត់ត្រូវបានអនុម័ត។'
              : 'Registration and password recovery will be enabled after identity integration is approved.'
          }}
        </p>
        <div role="status" class="notice">
          {{
            isKhmer
              ? 'សេវាផ្ទៀងផ្ទាត់មិនទាន់បានភ្ជាប់ទេ។ មិនមានព័ត៌មានសម្ងាត់ត្រូវបានប្រមូល ឬរក្សាទុកឡើយ។'
              : 'Identity services are not connected. This page does not collect or store credentials.'
          }}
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
      :host {
        display: block;
        min-height: 100vh;
        background: var(--color-page);
        color: var(--color-text);
      }
      .auth {
        max-width: 1100px;
        margin: auto;
        padding: 34px 24px;
      }
      .auth-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .auth-head button {
        padding: 8px 10px;
        border: 1px solid var(--color-border);
        background: transparent;
        color: var(--color-text);
        font-size: 11px;
      }
      .brand {
        font-weight: 750;
        text-decoration: none;
      }
      section {
        max-width: 500px;
        margin: 12vh auto;
        padding: 36px;
        border: 1px solid var(--color-border);
        background: var(--color-raised);
      }
      .eyebrow {
        color: var(--color-accent);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.14em;
      }
      h1 {
        font-size: 38px;
        letter-spacing: -0.05em;
      }
      section p {
        color: var(--color-muted);
        font-size: 13px;
        line-height: 1.8;
      }
      .notice {
        padding: 14px;
        border: 1px solid var(--color-warning-border);
        background: var(--color-warning-bg);
      }
      .links {
        display: flex;
        gap: 18px;
        margin-top: 24px;
      }
      .links a {
        color: var(--color-accent-text);
        font-size: 12px;
      }
      @media (max-width: 520px) {
        section {
          padding: 25px 20px;
        }
      }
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
}
