import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'ctb-admin-dashboard-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="admin-shell">
      <aside class="sidebar" aria-label="Administration navigation">
        <a class="brand" routerLink="/"><span class="brand-mark">C</span><span>CTB <small>ADMIN</small></span></a>
        <p class="nav-label">WORKSPACE</p>
        <a class="nav-item active" routerLink="/admin"><span>◫</span> Overview</a>
        <a class="nav-item" aria-disabled="true"><span>⌖</span> Destinations</a>
        <a class="nav-item" aria-disabled="true"><span>▤</span> Trips</a>
        <a class="nav-item" aria-disabled="true"><span>▣</span> Bookings</a>
        <p class="nav-label">MANAGEMENT</p>
        <a class="nav-item" aria-disabled="true"><span>♙</span> Customers</a>
        <a class="nav-item" aria-disabled="true"><span>⚙</span> Settings</a>
        <div class="sidebar-bottom"><a routerLink="/">← Back to website</a></div>
      </aside>
      <main class="admin-content">
        <header class="topbar"><span>Administration / Overview</span><span class="environment-tag">SETUP MODE</span></header>
        <section class="page-heading">
          <p class="eyebrow">CONTROL CENTER</p>
          <h1>Overview</h1>
          <p>Manage your travel platform from one workspace.</p>
        </section>
        <section class="setup-banner" role="status">
          <strong>Backend connection required</strong>
          <p>Dashboard metrics and operational actions will appear after a verified API is configured. This page currently displays no fabricated business data.</p>
        </section>
        <section class="metric-grid" aria-label="Dashboard modules">
          <article><span>01</span><h2>Destinations</h2><p>Catalog and location management</p><small>Awaiting API integration</small></article>
          <article><span>02</span><h2>Trips & schedules</h2><p>Availability and itinerary management</p><small>Awaiting API integration</small></article>
          <article><span>03</span><h2>Bookings</h2><p>Reservation lifecycle and status</p><small>Awaiting API integration</small></article>
          <article><span>04</span><h2>Customers</h2><p>Customer records and access roles</p><small>Awaiting API integration</small></article>
        </section>
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; background: #fafafa; color: #171717; }
    .admin-shell { display: grid; grid-template-columns: 248px minmax(0, 1fr); min-height: 100vh; }
    .sidebar { position: sticky; top: 0; display: flex; flex-direction: column; height: 100vh; padding: 25px 18px; background: #fff; border-right: 1px solid #ebebeb; }
    .brand { display: flex; align-items: center; gap: 10px; padding: 0 8px 34px; font-size: 14px; font-weight: 750; text-decoration: none; }
    .brand small { display: block; margin-top: 3px; color: #a3a3a3; font-size: 8px; letter-spacing: .15em; }
    .brand-mark { display: grid; place-items: center; width: 30px; height: 30px; background: #171717; color: white; }
    .nav-label { margin: 22px 9px 10px; color: #a3a3a3; font-size: 9px; font-weight: 700; letter-spacing: .14em; }
    .nav-item { display: flex; align-items: center; gap: 12px; padding: 11px 10px; color: #737373; font-size: 12px; text-decoration: none; }
    .nav-item span { width: 18px; color: #a3a3a3; text-align: center; }
    .nav-item.active { background: #f5f5f5; color: #171717; font-weight: 650; }
    .nav-item[aria-disabled="true"] { cursor: not-allowed; opacity: .55; }
    .sidebar-bottom { margin-top: auto; padding: 16px 8px; border-top: 1px solid #ebebeb; }
    .sidebar-bottom a { color: #737373; font-size: 11px; text-decoration: none; }
    .admin-content { min-width: 0; padding: 0 clamp(22px, 4vw, 56px) 60px; }
    .topbar { display: flex; align-items: center; justify-content: space-between; height: 70px; border-bottom: 1px solid #ebebeb; color: #737373; font-size: 11px; }
    .environment-tag { padding: 6px 8px; border: 1px solid #e5e5e5; color: #737373; font-size: 9px; letter-spacing: .1em; }
    .page-heading { padding: 48px 0 28px; }
    .eyebrow { color: #b42318; font-size: 9px; font-weight: 700; letter-spacing: .16em; }
    h1 { margin: 14px 0 8px; font-size: clamp(38px, 5vw, 54px); letter-spacing: -.06em; }
    .page-heading > p:last-child { color: #737373; font-size: 13px; }
    .setup-banner { padding: 18px 20px; border: 1px solid #e9d6a5; background: #fffcf4; }
    .setup-banner strong { font-size: 12px; }
    .setup-banner p { margin: 7px 0 0; color: #737373; font-size: 12px; line-height: 1.7; }
    .metric-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 24px; }
    .metric-grid article { min-height: 165px; padding: 22px; border: 1px solid #ebebeb; background: #fff; }
    .metric-grid article > span { color: #b42318; font-size: 10px; }
    .metric-grid h2 { margin: 18px 0 6px; font-size: 17px; letter-spacing: -.03em; }
    .metric-grid p { color: #737373; font-size: 11px; }
    .metric-grid small { color: #a3a3a3; font-size: 9px; }
    @media (max-width: 760px) { .admin-shell { grid-template-columns: 1fr; } .sidebar { position: relative; height: auto; padding: 16px 20px; border-right: 0; border-bottom: 1px solid #ebebeb; } .brand { padding: 0; } .nav-label, .nav-item, .sidebar-bottom { display: none; } .metric-grid { grid-template-columns: 1fr; } }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardPage {}
