import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ThemeService } from '../../core/theme/theme.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'ctb-admin-dashboard-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="admin-shell">
      <aside class="sidebar" aria-label="Administration navigation">
        <a class="brand" routerLink="/"
          ><span class="brand-mark" aria-hidden="true">C</span
          ><span>CTB <small>ADMIN</small></span></a
        >
        <p class="nav-label">WORKSPACE</p>
        <a class="nav-item active" routerLink="/admin"><span>◫</span> Overview</a>
        <button class="nav-item" type="button" disabled>
          <span aria-hidden="true">⌖</span> Destinations
        </button>
        <button class="nav-item" type="button" disabled>
          <span aria-hidden="true">▤</span> Trips
        </button>
        <button class="nav-item" type="button" disabled>
          <span aria-hidden="true">▣</span> Bookings
        </button>
        <p class="nav-label">MANAGEMENT</p>
        <button class="nav-item" type="button" disabled>
          <span aria-hidden="true">♙</span> Customers
        </button>
        <button class="nav-item" type="button" disabled>
          <span aria-hidden="true">⚙</span> Settings
        </button>
        <div class="sidebar-bottom"><a routerLink="/">← Back to website</a></div>
      </aside>
      <main class="admin-content">
        <header class="topbar">
          <span>Administration / Overview</span>
          <div class="topbar-actions">
            <button
              class="theme-toggle"
              type="button"
              (click)="theme.toggle()"
              [attr.aria-pressed]="theme.isDark()"
              [attr.aria-label]="theme.isDark() ? 'Light mode' : 'Dark mode'"
            >
              {{ theme.isDark() ? 'Light mode' : 'Dark mode' }}</button><span
              class="environment-tag"
              >SETUP MODE</span
            >
          </div>
        </header>
        <section class="page-heading">
          <p class="eyebrow">CONTROL CENTER</p>
          <h1>Overview</h1>
          <p>Manage your travel platform from one workspace.</p>
        </section>
        <section class="setup-banner" role="status">
          <strong>Backend connection required</strong>
          <p>
            Dashboard metrics and operational actions will appear after a verified API is
            configured. This page currently displays no fabricated business data.
          </p>
        </section>
        <section class="metric-grid" aria-label="Dashboard modules">
          <article>
            <span>01</span>
            <h2>Destinations</h2>
            <p>Catalog and location management</p>
            <small>Awaiting API integration</small>
          </article>
          <article>
            <span>02</span>
            <h2>Trips & schedules</h2>
            <p>Availability and itinerary management</p>
            <small>Awaiting API integration</small>
          </article>
          <article>
            <span>03</span>
            <h2>Bookings</h2>
            <p>Reservation lifecycle and status</p>
            <small>Awaiting API integration</small>
          </article>
          <article>
            <span>04</span>
            <h2>Customers</h2>
            <p>Customer records and access roles</p>
            <small>Awaiting API integration</small>
          </article>
        </section>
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
        grid-template-columns: 248px minmax(0, 1fr);
        min-height: 100vh;
      }
      .sidebar {
        position: sticky;
        top: 0;
        display: flex;
        flex-direction: column;
        height: 100vh;
        padding: 25px 18px;
        background: var(--color-raised);
        border-right: 1px solid var(--color-border);
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 0 8px 34px;
        font-size: 14px;
        font-weight: 750;
        text-decoration: none;
      }
      .brand small {
        display: block;
        margin-top: 3px;
        color: var(--color-disabled);
        font-size: 8px;
        letter-spacing: 0.15em;
      }
      .brand-mark {
        display: grid;
        place-items: center;
        width: 30px;
        height: 30px;
        background: var(--color-text);
        color: var(--color-page);
      }
      .nav-label {
        margin: 22px 9px 10px;
        color: var(--color-disabled);
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.14em;
      }
      .nav-item {
        width: 100%;
        border: 0;
        background: transparent;
        text-align: left;
        font-family: inherit;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 11px 10px;
        color: var(--color-muted);
        font-size: 12px;
        text-decoration: none;
      }
      .nav-item span {
        width: 18px;
        color: var(--color-disabled);
        text-align: center;
      }
      .nav-item.active {
        background: var(--color-surface);
        color: var(--color-text);
        font-weight: 650;
      }
      .nav-item:disabled {
        cursor: not-allowed;
        opacity: 0.55;
      }
      .sidebar-bottom {
        margin-top: auto;
        padding: 16px 8px;
        border-top: 1px solid var(--color-border);
      }
      .sidebar-bottom a {
        color: var(--color-muted);
        font-size: 11px;
        text-decoration: none;
      }
      .admin-content {
        min-width: 0;
        padding: 0 clamp(22px, 4vw, 56px) 60px;
      }
      .topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 70px;
        border-bottom: 1px solid var(--color-border);
        color: var(--color-muted);
        font-size: 11px;
      }
      .topbar-actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .theme-toggle {
        padding: 7px 9px;
        border: 1px solid var(--color-border);
        background: transparent;
        color: var(--color-muted);
        font-size: 10px;
        cursor: pointer;
      }
      .environment-tag {
        padding: 6px 8px;
        border: 1px solid var(--color-border);
        color: var(--color-muted);
        font-size: 9px;
        letter-spacing: 0.1em;
      }
      .page-heading {
        padding: 48px 0 28px;
      }
      .eyebrow {
        color: var(--color-accent);
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.16em;
      }
      h1 {
        margin: 14px 0 8px;
        font-size: clamp(38px, 5vw, 54px);
        letter-spacing: -0.06em;
      }
      .page-heading > p:last-child {
        color: var(--color-muted);
        font-size: 13px;
      }
      .setup-banner {
        padding: 18px 20px;
        border: 1px solid var(--color-warning-border);
        background: var(--color-warning-bg);
      }
      .setup-banner strong {
        color: var(--color-warning);
        font-size: 12px;
      }
      .setup-banner p {
        margin: 7px 0 0;
        color: var(--color-muted);
        font-size: 12px;
        line-height: 1.7;
      }
      .metric-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
        margin-top: 24px;
      }
      .metric-grid article {
        min-height: 165px;
        padding: 22px;
        border: 1px solid var(--color-border);
        background: var(--color-raised);
      }
      .metric-grid article > span {
        color: var(--color-accent);
        font-size: 10px;
      }
      .metric-grid h2 {
        margin: 18px 0 6px;
        font-size: 17px;
        letter-spacing: -0.03em;
      }
      .metric-grid p {
        color: var(--color-muted);
        font-size: 11px;
      }
      .metric-grid small {
        color: var(--color-disabled);
        font-size: 9px;
      }
      @media (max-width: 760px) {
        .admin-shell {
          grid-template-columns: 1fr;
        }
        .sidebar {
          position: relative;
          height: auto;
          padding: 16px 20px;
          border-right: 0;
          border-bottom: 1px solid var(--color-border);
        }
        .brand {
          padding: 0;
        }
        .nav-label,
        .nav-item,
        .sidebar-bottom {
          display: none;
        }
        .metric-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardPage {
  protected readonly theme = inject(ThemeService);
}
