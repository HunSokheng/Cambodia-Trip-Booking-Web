import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LocalizationService } from '../../core/i18n/localization.service';
import { ThemeService } from '../../core/theme/theme.service';

type LocalePair = { en: string; km: string };
type AdminPageCopy = { title: LocalePair; description: LocalePair; notice: LocalePair; columns?: LocalePair[]; sections: LocalePair[] };
const p = (en: string, km: string): LocalePair => ({ en, km });

export const ADMIN_NAV = [
  { path: '/admin', exact: true, key: 'dashboard', label: p('Dashboard', 'ផ្ទាំងគ្រប់គ្រង') },
  { path: '/admin/destinations', key: 'destinations', label: p('Destinations', 'គោលដៅទេសចរណ៍') },
  { path: '/admin/packages', key: 'packages', label: p('Tour packages', 'កញ្ចប់ដំណើរកម្សាន្ត') },
  { path: '/admin/schedules', key: 'schedules', label: p('Trip schedules', 'កាលវិភាគដំណើរកម្សាន្ត') },
  { path: '/admin/availability', key: 'availability', label: p('Availability', 'ភាពទំនេរ') },
  { path: '/admin/bookings', key: 'bookings', label: p('Bookings', 'ការកក់') },
  { path: '/admin/customers', key: 'customers', label: p('Customers', 'អតិថិជន') },
  { path: '/admin/payments', key: 'payments', label: p('Payment verification', 'ការផ្ទៀងផ្ទាត់ការទូទាត់') },
  { path: '/admin/refunds', key: 'refunds', label: p('Refunds', 'ការសងប្រាក់') },
  { path: '/admin/users', key: 'users', label: p('User management', 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់') },
  { path: '/admin/roles', key: 'roles', label: p('Roles & permissions', 'តួនាទី និងសិទ្ធិ') },
  { path: '/admin/reports', key: 'reports', label: p('Reports', 'របាយការណ៍') },
  { path: '/admin/audit-logs', key: 'audit', label: p('Audit logs', 'កំណត់ហេតុសវនកម្ម') },
  { path: '/admin/settings', key: 'settings', label: p('System settings', 'ការកំណត់ប្រព័ន្ធ') },
] as const;

export const ADMIN_PAGES: Record<string, AdminPageCopy> = {
  dashboard: { title: p('Operations overview', 'ទិដ្ឋភាពទូទៅប្រតិបត្តិការ'), description: p('A single workspace for travel operations and platform administration.', 'កន្លែងតែមួយសម្រាប់ប្រតិបត្តិការទេសចរណ៍ និងការគ្រប់គ្រងវេទិកា។'), notice: p('Live metrics are withheld until the existing API, role mapping and data access are approved. No sample totals are shown.', 'ទិន្នន័យស្ថិតិពិតប្រាកដត្រូវបានផ្អាក រហូតដល់អនុម័ត API តួនាទី និងសិទ្ធិទិន្នន័យ។ មិនបង្ហាញចំនួនគំរូទេ។'), sections: [p('Booking operations', 'ប្រតិបត្តិការការកក់'), p('Catalog and schedules', 'កាតាឡុក និងកាលវិភាគ'), p('Payments and customer care', 'ការទូទាត់ និងសេវាអតិថិជន')] },
  destinations: { title: p('Destination management', 'ការគ្រប់គ្រងគោលដៅទេសចរណ៍'), description: p('Review and maintain destination content and publication status.', 'ពិនិត្យ និងថែរក្សាមាតិកាគោលដៅ និងស្ថានភាពផ្សព្វផ្សាយ។'), notice: p('Catalog editing is disabled until admin authorization and the approved destination DTO are verified.', 'ការកែប្រែកាតាឡុកត្រូវបានបិទ រហូតដល់ផ្ទៀងផ្ទាត់សិទ្ធិ Admin និង DTO គោលដៅដែលបានអនុម័ត។'), sections: [p('No verified destination records are loaded.', 'មិនទាន់បានផ្ទុកកំណត់ត្រាគោលដៅដែលបានផ្ទៀងផ្ទាត់ទេ។')], columns: [p('Name', 'ឈ្មោះ'), p('Province', 'ខេត្ត'), p('Category', 'ប្រភេទ'), p('Publication', 'ការផ្សព្វផ្សាយ')] },
  packages: { title: p('Tour package management', 'ការគ្រប់គ្រងកញ្ចប់ដំណើរកម្សាន្ត'), description: p('Manage curated package content and trip associations.', 'គ្រប់គ្រងមាតិកាកញ្ចប់ និងទំនាក់ទំនងដំណើរកម្សាន្ត។'), notice: p('Package management is not a separate backend resource yet. The current API exposes trip catalog operations only.', 'ការគ្រប់គ្រងកញ្ចប់មិនទាន់ជាធនធាន Backend ដាច់ដោយឡែកទេ។ API បច្ចុប្បន្នផ្តល់តែប្រតិបត្តិការកាតាឡុកដំណើរកម្សាន្ត។'), sections: [p('No package records are loaded.', 'មិនមានកំណត់ត្រាកញ្ចប់ទេ។')], columns: [p('Package', 'កញ្ចប់'), p('Trips', 'ដំណើរកម្សាន្ត'), p('Status', 'ស្ថានភាព')] },
  schedules: { title: p('Trip schedule management', 'ការគ្រប់គ្រងកាលវិភាគដំណើរកម្សាន្ត'), description: p('Review departure dates, operating days and trip schedule definitions.', 'ពិនិត្យកាលបរិច្ឆេទចេញដំណើរ ថ្ងៃប្រតិបត្តិការ និងកាលវិភាគ។'), notice: p('The API exposes recurring departure weekdays but no departure-instance scheduling resource.', 'API ផ្តល់ថ្ងៃចេញដំណើរប្រចាំសប្តាហ៍ ប៉ុន្តែមិនមានធនធានកាលវិភាគចេញដំណើរជាក់លាក់ទេ។'), sections: [p('No departure instances are loaded.', 'មិនមានកាលវិភាគចេញដំណើរទេ.')] },
  availability: { title: p('Availability management', 'ការគ្រប់គ្រងភាពទំនេរ'), description: p('Monitor capacity and availability before accepting reservation requests.', 'តាមដានសមត្ថភាព និងភាពទំនេរ មុនពេលទទួលសំណើកក់។'), notice: p('No inventory holds, remaining-capacity endpoint or concurrency-safe availability model was verified.', 'មិនទាន់បានផ្ទៀងផ្ទាត់ការកាន់កាប់ស្តុក កន្លែងទំនេរដែលនៅសល់ ឬគំរូការពារការកក់ជាន់គ្នាទេ។'), sections: [p('Live availability is unavailable.', 'ភាពទំនេរពិតប្រាកដមិនទាន់អាចប្រើបានទេ.')] },
  bookings: { title: p('Booking management', 'ការគ្រប់គ្រងការកក់'), description: p('Review customer reservation requests and lifecycle states.', 'ពិនិត្យសំណើកក់របស់អតិថិជន និងស្ថានភាពដំណើរការ។'), notice: p('The existing API provides a booking request list, not a complete reservation lifecycle or operator assignment workflow.', 'API បច្ចុប្បន្នផ្តល់បញ្ជីសំណើកក់ មិនមែនជាវដ្តជីវិតការកក់ពេញលេញ ឬការបែងចែកប្រតិបត្តិករទេ។'), sections: [p('No booking records are loaded.', 'មិនមានកំណត់ត្រាការកក់ទេ.')], columns: [p('Reference', 'លេខយោង'), p('Customer', 'អតិថិជន'), p('Trip', 'ដំណើរកម្សាន្ត'), p('Status', 'ស្ថានភាព')] },
  customers: { title: p('Customer management', 'ការគ្រប់គ្រងអតិថិជន'), description: p('Review customer profiles and linked account records.', 'ពិនិត្យប្រវត្តិរូបអតិថិជន និងគណនីដែលបានភ្ជាប់។'), notice: p('The current API does not expose a customer directory endpoint. A future scoped read endpoint and privacy review are required.', 'API បច្ចុប្បន្នមិនមាន Endpoint បញ្ជីអតិថិជនទេ។ ត្រូវការការអនុម័ត Endpoint អានទិន្នន័យតាមសិទ្ធិ និងការពិនិត្យឯកជនភាព។'), sections: [p('Customer directory unavailable.', 'បញ្ជីអតិថិជនមិនទាន់អាចប្រើបានទេ.')] },
  payments: { title: p('Payment verification', 'ការផ្ទៀងផ្ទាត់ការទូទាត់'), description: p('Review manual ABA KHQR payment references submitted against booking requests.', 'ពិនិត្យលេខយោងទូទាត់ ABA KHQR ដោយដៃដែលភ្ជាប់នឹងសំណើកក់។'), notice: p('The existing candidate flow supports reference submission and Owner/Admin review. No automated ABA verification, webhook or evidence-upload contract was verified.', 'លំហូរបច្ចុប្បន្នគាំទ្រការដាក់លេខយោង និងការពិនិត្យដោយ Owner/Admin។ មិនទាន់មានការផ្ទៀងផ្ទាត់ ABA ស្វ័យប្រវត្តិ Webhook ឬ API ផ្ទុកភស្តុតាងទេ។'), sections: [p('Payment review queue unavailable until role mapping and staging validation are approved.', 'ជួររង់ចាំពិនិត្យការទូទាត់មិនទាន់អាចប្រើបាន រហូតដល់អនុម័តការផ្គូផ្គងតួនាទី និងការសាកល្បង Staging។')], columns: [p('Booking', 'ការកក់'), p('Reference', 'លេខយោង'), p('Submitted', 'បានដាក់ស្នើ'), p('Review status', 'ស្ថានភាពពិនិត្យ')] },
  refunds: { title: p('Refund management', 'ការគ្រប់គ្រងការសងប្រាក់'), description: p('Review refund eligibility and approved refund requests.', 'ពិនិត្យសិទ្ធិសងប្រាក់ និងសំណើសងប្រាក់ដែលបានអនុម័ត។'), notice: p('No refund endpoint, refund ledger, provider execution or reconciliation workflow was verified.', 'មិនទាន់មាន Endpoint សងប្រាក់ សៀវភៅកត់ត្រាសងប្រាក់ ការប្រតិបត្តិដោយអ្នកផ្តល់សេវា ឬដំណើរការផ្ទៀងផ្ទាត់ទេ។'), sections: [p('Refund operations are blocked pending policy and backend implementation.', 'ប្រតិបត្តិការសងប្រាក់ត្រូវបានរារាំង រហូតដល់អនុម័តគោលការណ៍ និងអនុវត្ត Backend។')] },
  users: { title: p('User management', 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់'), description: p('Review platform accounts and administrative access.', 'ពិនិត្យគណនីវេទិកា និងសិទ្ធិចូលប្រើរបស់អ្នកគ្រប់គ្រង។'), notice: p('The existing API has no user-directory, invitation, disable or MFA administration endpoints.', 'API បច្ចុប្បន្នមិនមាន Endpoint បញ្ជីអ្នកប្រើប្រាស់ ការអញ្ជើញ បិទគណនី ឬគ្រប់គ្រង MFA ទេ។'), sections: [p('User administration is unavailable.', 'ការគ្រប់គ្រងអ្នកប្រើប្រាស់មិនទាន់អាចប្រើបានទេ.')] },
  roles: { title: p('Roles and permissions', 'តួនាទី និងសិទ្ធិ'), description: p('Review the approved application role model and server-enforced permissions.', 'ពិនិត្យគំរូតួនាទីកម្មវិធី និងសិទ្ធិដែលម៉ាស៊ីនមេអនុវត្ត។'), notice: p('Backend roles are Owner/Admin with a default traveller role. Customer, Operator and Super Admin mapping has not been approved or implemented.', 'តួនាទី Backend គឺ Owner/Admin និងតួនាទី Traveller ជាលំនាំដើម។ ការផ្គូផ្គង Customer, Operator និង Super Admin មិនទាន់បានអនុម័ត ឬអនុវត្តទេ។'), sections: [p('No role assignment controls are available in this frontend.', 'មិនមានឧបករណ៍កំណត់តួនាទីនៅផ្នែកខាងមុខនេះទេ.')] },
  reports: { title: p('Reports', 'របាយការណ៍'), description: p('Operational and financial reporting for authorized administrators.', 'របាយការណ៍ប្រតិបត្តិការ និងហិរញ្ញវត្ថុសម្រាប់អ្នកគ្រប់គ្រងដែលមានសិទ្ធិ។'), notice: p('Reporting endpoints, metric definitions and data-retention rules are not available.', 'មិនមាន Endpoint របាយការណ៍ និយមន័យសូចនាករ និងគោលការណ៍រក្សាទុកទិន្នន័យទេ។'), sections: [p('Reports will appear after approved reporting contracts are implemented.', 'របាយការណ៍នឹងបង្ហាញក្រោយពេលអនុវត្តកិច្ចសន្យារបាយការណ៍ដែលបានអនុម័ត។')] },
  audit: { title: p('Audit logs', 'កំណត់ហេតុសវនកម្ម'), description: p('Trace sensitive administrative actions and changes.', 'តាមដានសកម្មភាព និងការផ្លាស់ប្តូររសើបរបស់អ្នកគ្រប់គ្រង។'), notice: p('No audit-log API, immutable event store or retention contract was verified.', 'មិនទាន់មាន API កំណត់ហេតុសវនកម្ម កន្លែងរក្សាទុកព្រឹត្តិការណ៍មិនអាចកែបាន ឬកិច្ចសន្យារក្សាទុកទេ។'), sections: [p('Audit events are not available.', 'មិនមានព្រឹត្តិការណ៍សវនកម្មទេ.')] },
  settings: { title: p('System settings', 'ការកំណត់ប្រព័ន្ធ'), description: p('Review platform configuration and operational controls.', 'ពិនិត្យការកំណត់វេទិកា និងការគ្រប់គ្រងប្រតិបត្តិការ។'), notice: p('Production settings are intentionally read-only in this frontend. No infrastructure or security configuration can be changed here.', 'ការកំណត់ Production ត្រូវបានកំណត់ជាអានតែប៉ុណ្ណោះ។ មិនអាចផ្លាស់ប្តូរការកំណត់ហេដ្ឋារចនាសម្ព័ន្ធ ឬសុវត្ថិភាពនៅទីនេះទេ។'), sections: [p('No editable settings are exposed.', 'មិនមានការកំណត់ដែលអាចកែប្រែបានទេ.')] },
};

@Component({
  selector: 'ctb-admin-portal-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="admin-shell">
      <aside class="sidebar" aria-label="Administration navigation">
        <a class="brand" routerLink="/"><span class="mark">C</span><span>Cambodia Trip <small>ADMINISTRATION</small></span></a>
        <nav aria-label="Admin modules">
          @for (item of navigation; track item.path) {
            <a [routerLink]="item.path" [routerLinkActiveOptions]="{ exact: item.exact ?? false }" routerLinkActive="active">{{ label(item.label) }}</a>
          }
        </nav>
        <a class="back" routerLink="/">← {{ isKhmer ? 'ត្រឡប់ទៅគេហទំព័រ' : 'Back to website' }}</a>
      </aside>
      <main class="main">
        <header class="topbar"><span>{{ isKhmer ? 'មជ្ឈមណ្ឌលគ្រប់គ្រង' : 'Administration workspace' }}</span><div class="tools"><span class="environment">FRONTEND PREVIEW</span><button type="button" (click)="i18n.toggleLocale()">{{ isKhmer ? 'English' : 'ខ្មែរ' }}</button><button type="button" (click)="theme.toggle()">{{ theme.isDark() ? (isKhmer ? 'របៀបភ្លឺ' : 'Light mode') : (isKhmer ? 'របៀបងងឹត' : 'Dark mode') }}</button></div></header>
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    :host{display:block;min-height:100vh;background:var(--color-page);color:var(--color-text)}.admin-shell{display:grid;grid-template-columns:258px minmax(0,1fr);min-height:100vh}
    .sidebar{position:sticky;top:0;display:flex;flex-direction:column;height:100vh;overflow-y:auto;padding:20px 15px;background:var(--color-raised);border-right:1px solid var(--color-border)}
    .brand{display:flex;align-items:center;gap:10px;padding:5px 8px 20px;font-size:12px;font-weight:700;text-decoration:none}.brand small{display:block;margin-top:4px;color:var(--color-muted);font-size:8px;letter-spacing:.12em}.mark{display:grid;place-items:center;width:31px;height:31px;background:var(--color-text);color:var(--color-page)}
    nav{display:grid;gap:3px}nav a{padding:9px 10px;border:1px solid transparent;color:var(--color-muted);font-size:11px;text-decoration:none}nav a.active{background:var(--color-surface);border-color:var(--color-border);color:var(--color-text)}
    .back{margin-top:auto;padding:17px 8px 5px;border-top:1px solid var(--color-border);color:var(--color-muted);font-size:10px;text-decoration:none}.main{min-width:0;padding:0 clamp(16px,3vw,42px) 52px}
    .topbar{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:66px;border-bottom:1px solid var(--color-border);color:var(--color-muted);font-size:11px}.tools{display:flex;align-items:center;gap:7px}.tools button{padding:7px 9px;border:1px solid var(--color-border);background:transparent;color:var(--color-text);font-size:10px;cursor:pointer}.environment{padding:6px 8px;border:1px solid var(--color-warning-border);color:var(--color-warning);font-size:8px;letter-spacing:.08em}
    @media(max-width:900px){.admin-shell{grid-template-columns:220px minmax(0,1fr)}}@media(max-width:720px){.admin-shell{grid-template-columns:1fr}.sidebar{position:relative;height:auto;max-height:none;padding:14px;border-right:0;border-bottom:1px solid var(--color-border)}.brand{padding-bottom:13px}nav{display:flex;overflow-x:auto;gap:4px;padding-bottom:4px}nav a{white-space:nowrap}.back{display:none}.main{padding:0 14px 34px}.topbar{flex-wrap:wrap;padding:10px 0}.tools{flex-wrap:wrap}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPortalShell {
  protected readonly i18n = inject(LocalizationService);
  protected readonly theme = inject(ThemeService);
  protected readonly navigation = ADMIN_NAV;
  protected get isKhmer(): boolean { return this.i18n.locale() === 'km'; }
  protected label(value: LocalePair): string { return value[this.i18n.locale()]; }
}

@Component({
  selector: 'ctb-admin-portal-page',
  standalone: true,
  template: `
    <section class="page"><p class="eyebrow">{{ isKhmer ? 'ការគ្រប់គ្រងសហគ្រាស' : 'ENTERPRISE OPERATIONS' }}</p><h1>{{ copy.title[locale] }}</h1><p class="intro">{{ copy.description[locale] }}</p>
      <div class="notice" role="status"><strong>{{ isKhmer ? 'មុខងារត្រូវបានផ្អាក' : 'Operations unavailable' }}</strong><p>{{ copy.notice[locale] }}</p></div>
      @if(copy.columns?.length){<div class="table-wrap"><table><thead><tr>@for(column of copy.columns;track column.en){<th>{{column[locale]}}</th>}</tr></thead><tbody><tr><td [attr.colspan]="copy.columns.length"><span class="empty-mark">—</span>{{isKhmer?'មិនមានកំណត់ត្រាដែលបានផ្ទៀងផ្ទាត់':'No verified records loaded'}}</td></tr></tbody></table></div>}
      <div class="cards">@for(section of copy.sections;track section.en){<article><span class="index">{{'0'+($index+1)}}</span><h2>{{section[locale]}}</h2><p>{{isKhmer?'ទិន្នន័យនឹងបង្ហាញក្រោយពេលភ្ជាប់ API ដែលបានអនុម័ត។':'Data will appear after the approved API integration is enabled.'}}</p></article>}</div>
      <p class="footnote">{{isKhmer?'នេះជាចំណុចប្រទាក់សាកល្បង។ មិនមានការបង្កើត កែប្រែ ឬលុបទិន្នន័យទេ។':'Frontend shell only. No create, update, delete, payment, refund or permission mutation is performed.'}}</p>
    </section>
  `,
  styles: [`
    :host{display:block}.page{padding:38px 0}.eyebrow{color:var(--color-accent-text);font-size:9px;font-weight:700;letter-spacing:.16em}h1{margin:14px 0 8px;font-size:clamp(32px,4vw,48px);letter-spacing:-.055em}.intro{max-width:760px;color:var(--color-muted);font-size:12px;line-height:1.8}
    .notice{margin:24px 0;padding:17px 19px;border:1px solid var(--color-warning-border);background:var(--color-warning-bg)}.notice strong{font-size:11px;color:var(--color-warning)}.notice p{margin:7px 0 0;color:var(--color-muted);font-size:11px;line-height:1.75}
    .table-wrap{overflow-x:auto;border:1px solid var(--color-border);background:var(--color-raised);margin:18px 0}.table-wrap table{width:100%;min-width:540px;border-collapse:collapse;text-align:left;font-size:11px}.table-wrap th,.table-wrap td{padding:13px 15px;border-bottom:1px solid var(--color-border)}.table-wrap th{color:var(--color-muted);font-weight:650}.table-wrap td{text-align:center;color:var(--color-muted)}.empty-mark{display:block;margin-bottom:5px;color:var(--color-disabled);font-size:19px}
    .cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:20px}.cards article{min-height:135px;padding:19px;border:1px solid var(--color-border);background:var(--color-raised)}.index{color:var(--color-accent-text);font-size:9px}.cards h2{margin:16px 0 6px;font-size:14px}.cards p,.footnote{color:var(--color-muted);font-size:10px;line-height:1.7}.footnote{margin-top:24px}
    @media(max-width:620px){.cards{grid-template-columns:1fr}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPortalPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(LocalizationService);
  protected get locale() { return this.i18n.locale(); }
  protected readonly copy = ADMIN_PAGES[String(this.route.snapshot.data['pageKey'] ?? 'dashboard')] ?? ADMIN_PAGES['dashboard'];
  protected get isKhmer(): boolean { return this.i18n.locale() === 'km'; }
}
