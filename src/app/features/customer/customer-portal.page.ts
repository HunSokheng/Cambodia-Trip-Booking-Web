import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LocalizationService } from '../../core/i18n/localization.service';
import { ThemeService } from '../../core/theme/theme.service';

type LocalePair = { en: string; km: string };
type PortalPageCopy = { title: LocalePair; description: LocalePair; notice: LocalePair; sections: LocalePair[]; columns?: LocalePair[] };
const pair = (en: string, km: string): LocalePair => ({ en, km });

export const CUSTOMER_NAV = [
  { path: '/account', exact: true, label: pair('Overview', 'ទិដ្ឋភាពទូទៅ') },
  { path: '/account/profile', label: pair('My profile', 'ប្រវត្តិរូបរបស់ខ្ញុំ') },
  { path: '/account/saved', label: pair('Saved trips', 'ដំណើរកម្សាន្តដែលបានរក្សាទុក') },
  { path: '/account/bookings', label: pair('Booking history', 'ប្រវត្តិការកក់') },
  { path: '/account/payments', label: pair('Payments', 'ការទូទាត់') },
  { path: '/account/notifications', label: pair('Notifications', 'ការជូនដំណឹង') },
  { path: '/account/support', label: pair('Customer support', 'ជំនួយអតិថិជន') },
] as const;

export const CUSTOMER_PAGES: Record<string, PortalPageCopy> = {
  dashboard: { title: pair('Your travel account', 'គណនីដំណើរកម្សាន្តរបស់អ្នក'), description: pair('A private space for your profile, saved journeys and booking records.', 'កន្លែងផ្ទាល់ខ្លួនសម្រាប់ប្រវត្តិរូប ដំណើរកម្សាន្តដែលបានរក្សាទុក និងប្រវត្តិការកក់។'), notice: pair('Customer services are not connected yet. This portal does not contain live account or booking data.', 'សេវាអតិថិជនមិនទាន់បានភ្ជាប់ទេ។ វិបផតថលនេះមិនមានទិន្នន័យគណនី ឬការកក់ពិតប្រាកដទេ។'), sections: [pair('Profile and preferences', 'ប្រវត្តិរូប និងចំណូលចិត្ត'), pair('Saved destinations and trips', 'គោលដៅ និងដំណើរកម្សាន្តដែលបានរក្សាទុក'), pair('Booking and payment history', 'ប្រវត្តិការកក់ និងការទូទាត់')] },
  profile: { title: pair('My profile', 'ប្រវត្តិរូបរបស់ខ្ញុំ'), description: pair('Review the profile information associated with your account.', 'ពិនិត្យព័ត៌មានប្រវត្តិរូបដែលភ្ជាប់ជាមួយគណនីរបស់អ្នក។'), notice: pair('Profile loading and updates are unavailable until the approved identity and profile API is connected.', 'ការផ្ទុក និងកែប្រែប្រវត្តិរូបមិនទាន់អាចប្រើបានទេ រហូតដល់ភ្ជាប់ API ដែលបានអនុម័ត។'), sections: [pair('Personal information', 'ព័ត៌មានផ្ទាល់ខ្លួន'), pair('Contact preferences', 'ចំណូលចិត្តទំនាក់ទំនង')] },
  saved: { title: pair('Saved destinations and trips', 'គោលដៅ និងដំណើរកម្សាន្តដែលបានរក្សាទុក'), description: pair('Keep places and journeys together for later planning.', 'រក្សាទុកទីកន្លែង និងដំណើរកម្សាន្តសម្រាប់រៀបចំផែនការពេលក្រោយ។'), notice: pair('Saved items require an authenticated customer session and verified favorites endpoint.', 'ធាតុដែលបានរក្សាទុកត្រូវការសម័យចូលគណនីអតិថិជន និង API favorites ដែលបានផ្ទៀងផ្ទាត់។'), sections: [pair('No saved items are available in this preview.', 'មិនមានធាតុដែលបានរក្សាទុកនៅក្នុងការបង្ហាញសាកល្បងនេះទេ។')] },
  bookings: { title: pair('Booking history', 'ប្រវត្តិការកក់'), description: pair('Review reservation requests and their latest server-confirmed status.', 'ពិនិត្យសំណើកក់ និងស្ថានភាពចុងក្រោយដែលបានបញ្ជាក់ដោយម៉ាស៊ីនមេ។'), notice: pair('Booking records are not loaded. No reservations have been created by this frontend.', 'មិនទាន់បានផ្ទុកកំណត់ត្រាការកក់ទេ។ គ្មានការកក់ណាមួយត្រូវបានបង្កើតដោយផ្នែកខាងមុខនេះទេ។'), sections: [pair('Your bookings', 'ការកក់របស់អ្នក')], columns: [pair('Reference', 'លេខយោង'), pair('Trip', 'ដំណើរកម្សាន្ត'), pair('Travel date', 'កាលបរិច្ឆេទធ្វើដំណើរ'), pair('Status', 'ស្ថានភាព')] },
  bookingDetail: { title: pair('Booking details', 'ព័ត៌មានលម្អិតការកក់'), description: pair('Reservation information is shown only after the API confirms ownership.', 'ព័ត៌មានការកក់នឹងបង្ហាញតែក្រោយ API បញ្ជាក់ភាពជាម្ចាស់ប៉ុណ្ណោះ។'), notice: pair('This booking reference has not been loaded. Customer ownership and status cannot be inferred from the URL.', 'មិនទាន់បានផ្ទុកលេខយោងការកក់នេះទេ។ មិនអាចសន្និដ្ឋានពីភាពជាម្ចាស់ ឬស្ថានភាពតាម URL បានទេ។'), sections: [pair('Reservation summary', 'សេចក្តីសង្ខេបការកក់'), pair('Cancellation policy', 'គោលការណ៍លុបចោល')] },
  cancellation: { title: pair('Cancellation request', 'សំណើលុបចោល'), description: pair('Review the cancellation process before submitting a request.', 'ពិនិត្យដំណើរការលុបចោល មុនពេលដាក់សំណើ។'), notice: pair('Cancellation submission is disabled until eligibility rules and the API contract are approved.', 'ការដាក់សំណើលុបចោលត្រូវបានបិទ រហូតដល់អនុម័តលក្ខខណ្ឌសិទ្ធិ និងកិច្ចសន្យា API។'), sections: [pair('No cancellation request has been submitted.', 'មិនទាន់បានដាក់សំណើលុបចោលទេ។')] },
  payments: { title: pair('Payment history', 'ប្រវត្តិការទូទាត់'), description: pair('View payment references and server-reviewed payment states.', 'មើលលេខយោងការទូទាត់ និងស្ថានភាពដែលបានពិនិត្យដោយម៉ាស៊ីនមេ។'), notice: pair('Payment records are unavailable. This preview does not accept payment references or evidence.', 'មិនមានកំណត់ត្រាការទូទាត់ទេ។ ការបង្ហាញសាកល្បងនេះមិនទទួលលេខយោង ឬភស្តុតាងទូទាត់ទេ។'), sections: [pair('No payment records are available.', 'មិនមានកំណត់ត្រាការទូទាត់ទេ។')], columns: [pair('Booking', 'ការកក់'), pair('Method', 'វិធីសាស្ត្រ'), pair('Reference', 'លេខយោង'), pair('Payment status', 'ស្ថានភាពទូទាត់')] },
  notifications: { title: pair('Notifications', 'ការជូនដំណឹង'), description: pair('Updates about bookings, payments and support requests.', 'ព័ត៌មានថ្មីៗអំពីការកក់ ការទូទាត់ និងសំណើជំនួយ។'), notice: pair('Notifications are not connected to a delivery service yet.', 'ការជូនដំណឹងមិនទាន់បានភ្ជាប់ទៅសេវាផ្ញើសារទេ។'), sections: [pair('You have no notifications in this preview.', 'មិនមានការជូនដំណឹងនៅក្នុងការបង្ហាញសាកល្បងនេះទេ។')] },
  support: { title: pair('Customer support', 'ជំនួយអតិថិជន'), description: pair('Get help with account access, trip information and existing reservations.', 'ទទួលជំនួយអំពីការចូលគណនី ព័ត៌មានដំណើរកម្សាន្ត និងការកក់ដែលមានស្រាប់។'), notice: pair('Support ticket submission is unavailable until a verified support endpoint and contact workflow are approved.', 'ការដាក់សំបុត្រស្នើជំនួយមិនទាន់អាចប្រើបានទេ រហូតដល់មាន API និងដំណើរការទំនាក់ទំនងដែលបានអនុម័ត។'), sections: [pair('No support conversations are available.', 'មិនមានការសន្ទនាជំនួយទេ។')] },
};

@Component({
  selector: 'ctb-customer-portal-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="portal-shell">
      <aside class="sidebar" aria-label="Customer account navigation">
        <a class="brand" routerLink="/"><span class="mark">C</span><span>Cambodia Trip <small>CUSTOMER</small></span></a>
        <nav aria-label="Customer portal">
          @for (item of navigation; track item.path) {
            <a [routerLink]="item.path" [routerLinkActiveOptions]="{ exact: item.exact ?? false }" routerLinkActive="active">{{ label(item.label) }}</a>
          }
        </nav>
        <a class="back" routerLink="/">← {{ isKhmer ? 'ត្រឡប់ទៅគេហទំព័រ' : 'Back to website' }}</a>
      </aside>
      <main class="main">
        <header class="topbar">
          <span>{{ isKhmer ? 'គណនីអតិថិជន' : 'Customer account' }}</span>
          <div class="tools">
            <button type="button" (click)="i18n.toggleLocale()">{{ isKhmer ? 'English' : 'ខ្មែរ' }}</button>
            <button type="button" (click)="theme.toggle()">{{ theme.isDark() ? (isKhmer ? 'របៀបភ្លឺ' : 'Light mode') : (isKhmer ? 'របៀបងងឹត' : 'Dark mode') }}</button>
          </div>
        </header>
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    :host{display:block;min-height:100vh;background:var(--color-page);color:var(--color-text)}
    .portal-shell{display:grid;grid-template-columns:244px minmax(0,1fr);min-height:100vh}
    .sidebar{position:sticky;top:0;display:flex;flex-direction:column;height:100vh;padding:24px 18px;background:var(--color-raised);border-right:1px solid var(--color-border)}
    .brand{display:flex;align-items:center;gap:10px;padding:4px 8px 30px;font-size:13px;font-weight:700;text-decoration:none}
    .brand small{display:block;margin-top:4px;color:var(--color-muted);font-size:9px;letter-spacing:.12em}
    .mark{display:grid;place-items:center;width:32px;height:32px;background:var(--color-text);color:var(--color-page)}
    nav{display:grid;gap:4px} nav a{padding:11px 12px;color:var(--color-muted);font-size:12px;text-decoration:none;border:1px solid transparent}
    nav a.active{color:var(--color-text);background:var(--color-surface);border-color:var(--color-border)}
    .back{margin-top:auto;padding:16px 8px;border-top:1px solid var(--color-border);color:var(--color-muted);font-size:11px;text-decoration:none}
    .main{min-width:0;padding:0 clamp(18px,4vw,52px) 56px}
    .topbar{display:flex;justify-content:space-between;align-items:center;min-height:68px;border-bottom:1px solid var(--color-border);color:var(--color-muted);font-size:12px}
    .tools{display:flex;gap:8px}.tools button{padding:8px 10px;border:1px solid var(--color-border);background:transparent;color:var(--color-text);font-size:11px;cursor:pointer}
    @media(max-width:760px){.portal-shell{grid-template-columns:1fr}.sidebar{position:relative;height:auto;padding:14px 16px;border-right:0;border-bottom:1px solid var(--color-border)}.brand{padding:0 4px 14px}nav{display:flex;overflow-x:auto;gap:5px;padding-bottom:4px}nav a{white-space:nowrap}.back{display:none}.main{padding:0 16px 36px}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerPortalShell {
  protected readonly i18n = inject(LocalizationService);
  protected readonly theme = inject(ThemeService);
  protected readonly navigation = CUSTOMER_NAV;
  protected get isKhmer(): boolean { return this.i18n.locale() === 'km'; }
  protected label(value: LocalePair): string { return value[this.i18n.locale()]; }
}

@Component({
  selector: 'ctb-customer-portal-page',
  standalone: true,
  template: `
    <section class="page">
      <p class="eyebrow">{{ isKhmer ? 'តំបន់អតិថិជន' : 'CUSTOMER WORKSPACE' }}</p>
      <h1>{{ copy.title[locale] }}</h1>
      <p class="intro">{{ copy.description[locale] }}</p>
      <div class="notice" role="status"><strong>{{ isKhmer ? 'មិនទាន់ភ្ជាប់សេវាកម្ម' : 'Service not connected' }}</strong><p>{{ copy.notice[locale] }}</p></div>
      @if (copy.columns?.length) {
        <div class="table-wrap"><table><thead><tr>@for(column of copy.columns;track column.en){<th>{{column[locale]}}</th>}</tr></thead><tbody><tr><td [attr.colspan]="copy.columns.length">{{ isKhmer ? 'មិនមានទិន្នន័យដែលបានផ្ទៀងផ្ទាត់ទេ' : 'No verified records are available.' }}</td></tr></tbody></table></div>
      }
      <div class="section-grid">
        @for(section of copy.sections;track section.en){<article><span class="dot"></span><h2>{{section[locale]}}</h2><p>{{ isKhmer ? 'មាតិកានឹងបង្ហាញក្រោយពេលភ្ជាប់សេវាកម្មដែលបានអនុម័ត។' : 'Content will appear after the approved service is connected.' }}</p></article>}
      </div>
      <p class="footnote">{{ isKhmer ? 'មុខងារនេះជាចំណុចប្រទាក់ខាងមុខសម្រាប់អភិវឌ្ឍប៉ុណ្ណោះ។' : 'Frontend development shell only. No account, booking, payment or support action is performed.' }}</p>
    </section>
  `,
  styles: [`
    :host{display:block}.page{padding:42px 0}.eyebrow{color:var(--color-accent-text);font-size:10px;font-weight:700;letter-spacing:.16em}h1{margin:14px 0 8px;font-size:clamp(32px,4vw,48px);letter-spacing:-.055em}.intro{max-width:720px;color:var(--color-muted);font-size:13px;line-height:1.8}
    .notice{margin:26px 0;padding:17px 19px;border:1px solid var(--color-warning-border);background:var(--color-warning-bg)}.notice strong{font-size:12px;color:var(--color-warning)}.notice p{margin:7px 0 0;color:var(--color-muted);font-size:12px;line-height:1.7}
    .section-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:22px}.section-grid article{min-height:130px;padding:20px;border:1px solid var(--color-border);background:var(--color-raised)}.dot{display:block;width:7px;height:7px;background:var(--color-accent);border-radius:50%}.section-grid h2{font-size:15px}.section-grid p,.footnote{color:var(--color-muted);font-size:11px;line-height:1.7}.footnote{margin-top:28px}
    .table-wrap{overflow-x:auto;border:1px solid var(--color-border);margin:20px 0}.table-wrap table{width:100%;border-collapse:collapse;text-align:left;font-size:12px}.table-wrap th,.table-wrap td{padding:13px 15px;border-bottom:1px solid var(--color-border)}.table-wrap th{color:var(--color-muted);font-weight:600}.table-wrap td{color:var(--color-muted);text-align:center}
    @media(max-width:640px){.section-grid{grid-template-columns:1fr}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerPortalPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(LocalizationService);
  protected get locale() { return this.i18n.locale(); }
  protected readonly copy = CUSTOMER_PAGES[String(this.route.snapshot.data['pageKey'] ?? 'dashboard')] ?? CUSTOMER_PAGES['dashboard'];
  protected get isKhmer(): boolean { return this.i18n.locale() === 'km'; }
}

@Component({
  selector: 'ctb-customer-auth-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="auth"><div class="auth-head"><a routerLink="/" class="brand">Cambodia Trip</a><button type="button" (click)="i18n.toggleLocale()">{{ isKhmer ? 'English' : 'ខ្មែរ' }}</button></div><section>
      <p class="eyebrow">{{ isKhmer ? 'សុវត្ថិភាពគណនី' : 'ACCOUNT ACCESS' }}</p>
      <h1>{{ title }}</h1>
      <p>{{ description }}</p>
      <div role="status" class="notice">{{ isKhmer ? 'ការផ្ទៀងផ្ទាត់គណនីមិនទាន់បានភ្ជាប់ទេ។ មិនមានព័ត៌មានសម្ងាត់ត្រូវបានប្រមូល ឬរក្សាទុកឡើយ។' : 'Identity services are not connected. This page does not collect or store credentials.' }}</div>
      <div class="links"><a routerLink="/auth/sign-in">{{ isKhmer ? 'ចូលគណនី' : 'Sign in' }}</a><a routerLink="/auth/register">{{ isKhmer ? 'បង្កើតគណនី' : 'Create account' }}</a></div>
    </section></main>
  `,
  styles: [`
    :host{display:block;min-height:100vh;background:var(--color-page);color:var(--color-text)}.auth{max-width:1100px;margin:auto;padding:34px 24px}.auth-head{display:flex;align-items:center;justify-content:space-between}.auth-head button{padding:8px 10px;border:1px solid var(--color-border);background:transparent;color:var(--color-text);font-size:11px}.brand{font-weight:750;text-decoration:none}.auth section{max-width:500px;margin:12vh auto;padding:36px;border:1px solid var(--color-border);background:var(--color-raised)}.eyebrow{color:var(--color-accent);font-size:10px;letter-spacing:.14em;font-weight:700}h1{font-size:38px;letter-spacing:-.05em}.auth p{color:var(--color-muted);font-size:13px;line-height:1.8}.notice{padding:14px;border:1px solid var(--color-warning-border);background:var(--color-warning-bg)}.links{display:flex;gap:18px;margin-top:24px}.links a{color:var(--color-accent-text);font-size:12px}@media(max-width:520px){.auth section{padding:25px 20px}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerAuthPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(LocalizationService);
  protected get isKhmer(): boolean { return this.i18n.locale() === 'km'; }
  protected get title(): string {
    const page = String(this.route.snapshot.data['authPage'] ?? 'register');
    if (this.isKhmer) return page === 'forgot' ? 'ភ្លេចពាក្យសម្ងាត់' : 'បង្កើតគណនីអតិថិជន';
    return page === 'forgot' ? 'Reset your password' : 'Create your customer account';
  }
  protected get description(): string {
    return this.isKhmer ? 'បន្តប្រើប្រាស់សេវាកម្មអតិថិជន បន្ទាប់ពីប្រព័ន្ធផ្ទៀងផ្ទាត់ត្រូវបានអនុម័ត និងភ្ជាប់។' : 'Customer registration and password recovery will be enabled after the identity integration is approved and verified.';
  }
}
