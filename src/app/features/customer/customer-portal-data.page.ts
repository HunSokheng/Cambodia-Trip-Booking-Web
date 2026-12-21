import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import type { OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { distinctUntilChanged, finalize } from 'rxjs';
import type { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PortalApiService } from '../../core/api/portal-api.service';
import type {
  ExistingBookingRequestDto,
  ExistingFavoriteDto,
  ExistingNotificationDto,
  ExistingProfileDto,
  ExistingSupportTicketDto,
} from '../../core/api/existing-backend.contracts';
import { AuthSessionStore } from '../../core/auth/auth-session.store';
import { LocalizationService } from '../../core/i18n/localization.service';
import { CUSTOMER_PAGES } from './customer-portal.page';

// prettier-ignore
@Component({
  selector: 'ctb-customer-portal-data-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  template: `
    <section class="page">
      <p class="eyebrow">{{ isKhmer ? 'តំបន់អតិថិជន' : 'CUSTOMER WORKSPACE' }}</p>
      <h1>{{ pageTitle[locale] }}</h1>
      @if (pageKey === 'dashboard') {
        <p class="intro">{{ isKhmer ? 'សូមស្វាគមន៍' : 'Welcome' }} {{ sessions.user()?.displayName ?? '' }}. {{ isKhmer ? 'ពិនិត្យព័ត៌មានគណនី និងការកក់របស់អ្នក។' : 'Review your account and recent booking activity.' }}</p>
        <div class="stats">
          <article><span>{{ isKhmer ? 'ការកក់សរុប' : 'Bookings' }}</span><strong>{{ bookings().length }}</strong></article>
          <article><span>{{ isKhmer ? 'រង់ចាំទូទាត់' : 'Payments pending' }}</span><strong>{{ pendingPayments }}</strong></article>
        </div>
        <h2>{{ isKhmer ? 'ការកក់ថ្មីៗ' : 'Recent bookings' }}</h2>
      }
      @if (loading()) { <p class="state" role="status">{{ isKhmer ? 'កំពុងផ្ទុកទិន្នន័យ...' : 'Loading account data...' }}</p> }
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      @if (success()) { <p class="success" role="status">{{ success() }}</p> }

      @if (pageKey === 'profile') {
        <form class="panel" [formGroup]="profileForm" (ngSubmit)="saveProfile()">
          <h2>{{ isKhmer ? 'ព័ត៌មានផ្ទាល់ខ្លួន' : 'Personal information' }}</h2>
          <label for="profile-name">{{ isKhmer ? 'ឈ្មោះពេញ' : 'Full name' }}</label>
          <input id="profile-name" formControlName="displayName" autocomplete="name" />
          <label for="profile-email">{{ isKhmer ? 'អ៊ីមែលទំនាក់ទំនង' : 'Contact email' }}</label>
          <input id="profile-email" type="email" formControlName="contactEmail" autocomplete="email" />
          <label for="profile-phone">{{ isKhmer ? 'លេខទូរស័ព្ទ' : 'Phone number' }}</label>
          <input id="profile-phone" formControlName="phone" autocomplete="tel" />
          <label for="profile-country">{{ isKhmer ? 'ប្រទេស' : 'Country' }}</label>
          <input id="profile-country" formControlName="homeCountry" autocomplete="country-name" />
          <button type="submit" [disabled]="loading() || profileForm.invalid">{{ isKhmer ? 'រក្សាទុកព័ត៌មាន' : 'Save profile' }}</button>
        </form>
      } @else if (pageKey === 'saved') {
        <div class="booking-list">
          @for (favorite of favorites(); track favorite.id) {
            <article class="booking">
              <div class="booking-head">
                <strong>{{ favorite.destinations?.name ?? favorite.trips?.title ?? (isKhmer ? 'ធាតុដែលបានរក្សាទុក' : 'Saved item') }}</strong>
                <span class="status">{{ favorite.created_at | date:'mediumDate' }}</span>
              </div>
              <div class="details">
                @if (favorite.destinations) {
                  <span>{{ favorite.destinations.province }}</span>
                } @else if (favorite.trips) {
                  <span>{{ isKhmer ? 'ដំណើរកម្សាន្ត' : 'Tour package' }}</span>
                }
              </div>
              <div class="actions">
                @if (favorite.trip_id) {
                  <a [routerLink]="['/trips', favorite.trip_id]">{{ isKhmer ? 'មើលដំណើរកម្សាន្ត' : 'View trip' }}</a>
                } @else if (favorite.destination_id) {
                  <a [routerLink]="['/destinations', favorite.destination_id]">{{ isKhmer ? 'មើលគោលដៅ' : 'View destination' }}</a>
                }
                <button type="button" class="danger" [disabled]="loading()" (click)="removeFavorite(favorite.id)">
                  {{ isKhmer ? 'ដកចេញ' : 'Remove' }}
                </button>
              </div>
            </article>
          } @empty {
            <div class="empty">{{ isKhmer ? 'មិនទាន់មានធាតុដែលបានរក្សាទុកទេ។' : 'You have no saved trips or destinations yet.' }}</div>
          }
        </div>
      } @else if (pageKey === 'notifications') {
        <div class="booking-list">
          @for (notification of notifications(); track notification.id) {
            <article class="booking notification" [class.unread]="!notification.read_at">
              <div class="booking-head">
                <strong>{{ notification.title }}</strong>
                <span class="status">{{ notification.created_at | date:'medium' }}</span>
              </div>
              <p>{{ notification.message }}</p>
              <div class="actions">
                <span class="status">{{ notification.read_at ? (isKhmer ? 'បានអាន' : 'Read') : (isKhmer ? 'មិនទាន់អាន' : 'Unread') }}</span>
                @if (!notification.read_at) {
                  <button type="button" class="secondary" [disabled]="loading()" (click)="markNotificationRead(notification.id)">
                    {{ isKhmer ? 'សម្គាល់ថាបានអាន' : 'Mark as read' }}
                  </button>
                }
              </div>
            </article>
          } @empty {
            <div class="empty">{{ isKhmer ? 'មិនទាន់មានការជូនដំណឹងទេ។' : 'You have no notifications yet.' }}</div>
          }
        </div>
      } @else if (pageKey === 'support') {
        <form class="panel" [formGroup]="supportForm" (ngSubmit)="submitSupportTicket()">
          <h2>{{ isKhmer ? 'បង្កើតសំណើជំនួយ' : 'Create a support request' }}</h2>
          <label for="support-subject">{{ isKhmer ? 'ប្រធានបទ' : 'Subject' }}</label>
          <input id="support-subject" formControlName="subject" maxlength="160" />
          <label for="support-message">{{ isKhmer ? 'សារ' : 'Message' }}</label>
          <textarea id="support-message" formControlName="message" rows="5" maxlength="5000"></textarea>
          <button type="submit" [disabled]="loading() || supportForm.invalid">
            {{ isKhmer ? 'ផ្ញើសំណើជំនួយ' : 'Submit support request' }}
          </button>
        </form>
        <div class="booking-list">
          @for (ticket of supportTickets(); track ticket.id) {
            <article class="booking">
              <div class="booking-head">
                <strong>{{ ticket.subject }}</strong>
                <span class="status">{{ ticket.status.replace('_', ' ') }} · {{ ticket.created_at | date:'mediumDate' }}</span>
              </div>
              <p>{{ ticket.message }}</p>
              @if (ticket.admin_reply) {
                <div class="reply">
                  <strong>{{ isKhmer ? 'ការឆ្លើយតបពីក្រុមជំនួយ' : 'Support response' }}</strong>
                  <p>{{ ticket.admin_reply }}</p>
                </div>
              }
            </article>
          } @empty {
            <div class="empty">{{ isKhmer ? 'មិនទាន់មានសំណើជំនួយទេ។' : 'You have not submitted a support request yet.' }}</div>
          }
        </div>
      } @else {
        @if (pageKey === 'payments' && selectedPaymentBookingId()) {
          <form class="panel payment-form" [formGroup]="paymentForm" (ngSubmit)="submitPayment()">
            <h2>{{ isKhmer ? 'បញ្ជូនលេខយោង ABA KHQR' : 'Submit ABA KHQR reference' }}</h2>
            <label for="payment-reference">{{ isKhmer ? 'លេខយោងប្រតិបត្តិការ' : 'Transaction reference' }}</label>
            <input id="payment-reference" formControlName="reference" maxlength="120" />
            <div class="actions">
              <button type="submit" [disabled]="loading() || paymentForm.invalid">{{ isKhmer ? 'បញ្ជូនលេខយោង' : 'Submit reference' }}</button>
              <button type="button" class="secondary" [disabled]="loading()" (click)="selectedPaymentBookingId.set(null)">{{ isKhmer ? 'បោះបង់' : 'Cancel' }}</button>
            </div>
          </form>
        }
        <div class="booking-list">
          @for (booking of visibleBookings(); track booking.id) {
            <article class="booking">
              <div class="booking-head">
                <strong>#{{ booking.id.slice(0, 8) }}</strong>
                <span class="status">{{ booking.status }} · {{ booking.payment_status }}</span>
              </div>
              <div class="details">
                <span>{{ isKhmer ? 'ថ្ងៃចេញដំណើរ' : 'Departure' }}: {{ booking.departure_date }}</span>
                <span>{{ isKhmer ? 'អ្នកដំណើរ' : 'Travellers' }}: {{ booking.travellers }}</span>
                <strong>{{ booking.total_amount_snapshot }} {{ booking.currency }}</strong>
              </div>
              @if (pageKey === 'payments' && (booking.payment_status === 'unpaid' || booking.payment_status === 'rejected') && booking.status === 'requested') {
                <button type="button" class="secondary" [disabled]="loading()" (click)="startPayment(booking.id)">{{ isKhmer ? 'បញ្ជូនលេខយោងទូទាត់' : 'Submit payment reference' }}</button>
              }
              @if ((pageKey === 'cancellation' || pageKey === 'bookings' || pageKey === 'bookingDetail') && canCancel(booking)) {
                <button type="button" class="danger" [disabled]="loading()" (click)="cancelBooking(booking.id)">{{ isKhmer ? 'ស្នើលុបចោលការកក់' : 'Cancel booking' }}</button>
              }
            </article>
          } @empty {
            <div class="empty">{{ isKhmer ? 'មិនមានការកក់ដែលត្រូវបង្ហាញទេ។' : 'No bookings are available.' }}</div>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    :host { display:block; }
    .page { padding:38px 0; }
    .eyebrow { color:var(--color-accent-text); font-size:10px; font-weight:700; letter-spacing:.15em; }
    h1 { margin:12px 0 8px; font-size:clamp(30px,4vw,46px); letter-spacing:-.05em; }
    h2 { margin:24px 0 14px; font-size:17px; }
    .intro,.state { color:var(--color-muted); font-size:13px; line-height:1.8; }
    .stats { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; margin:24px 0; }
    .stats article,.panel,.booking,.unavailable { padding:18px; border:1px solid var(--color-border); background:var(--color-raised); }
    .stats span { display:block; color:var(--color-muted); font-size:11px; }
    .stats strong { display:block; margin-top:9px; font-size:26px; }
    .panel { display:grid; gap:10px; max-width:640px; margin-top:22px; }
    label { margin-top:7px; font-size:12px; font-weight:650; }
    input { min-height:44px; padding:9px 11px; border:1px solid var(--color-border); background:var(--color-page); color:var(--color-text); font:inherit; }
    button { min-height:42px; padding:9px 13px; border:0; background:var(--color-accent); color:var(--color-accent-contrast); cursor:pointer; font:inherit; font-size:12px; }
    button:disabled { opacity:.6; cursor:not-allowed; }
    button.secondary { border:1px solid var(--color-border); background:transparent; color:var(--color-text); }
    button.danger { margin-top:12px; background:var(--color-danger,#b42318); color:white; }
    .booking-list { display:grid; gap:10px; margin-top:18px; }
    .booking-head,.details,.actions { display:flex; flex-wrap:wrap; justify-content:space-between; gap:10px; }
    .actions a { align-self:center; color:var(--color-accent-text); font-size:11px; }
    .booking-head strong { font-size:13px; }
    .status { color:var(--color-muted); font-size:10px; }
    .details { margin-top:14px; color:var(--color-muted); font-size:11px; }
    .details strong { color:var(--color-text); }
    .success { padding:12px; border:1px solid var(--color-border); font-size:12px; }
    .error { color:var(--color-danger,#b42318); font-size:12px; }
    .unavailable,.empty { margin-top:22px; padding:22px; border:1px dashed var(--color-border); color:var(--color-muted); font-size:12px; line-height:1.7; }
    .unavailable strong { color:var(--color-text); }
    textarea { min-height:120px; padding:10px 12px; border:1px solid var(--color-border); background:var(--color-page); color:var(--color-text); font:inherit; resize:vertical; }
    .notification.unread { border-inline-start:3px solid var(--color-accent); }
    .reply { margin-top:14px; padding:12px; border:1px solid var(--color-border); background:var(--color-surface); font-size:12px; }
    .reply strong { font-size:11px; }
    @media(max-width:520px) { .stats { grid-template-columns:1fr; } }

    .stats article, .panel, .booking, .unavailable { border-radius: var(--radius-card); box-shadow: var(--shadow-card); }
    .panel input, .panel select { min-height: 46px; border-radius: var(--radius-control); }
    .panel button, .booking button { min-height: 42px; border-radius: var(--radius-control); }
    .booking-list { gap: 14px; }
    .booking { padding: 20px; }
    .table-wrap { overflow-x: auto; border: 1px solid var(--color-border); border-radius: var(--radius-card); background: var(--color-raised); }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 13px 15px; border-bottom: 1px solid var(--color-border); text-align: left; }
    th { background: var(--color-surface); color: var(--color-muted); font-size: 11px; }
    td { font-size: 12px; }
    @media (max-width: 520px) { .page { padding-block: 28px; } .stats article, .panel, .booking { padding: 15px; } }


  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerPortalDataPage implements OnInit {
  private pendingRequests = 0;
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private lastBookingId = this.route.snapshot.paramMap.get('id');
  private readonly api = inject(PortalApiService);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(LocalizationService);
  protected readonly sessions = inject(AuthSessionStore);
  protected pageKey = String(this.route.snapshot.data['pageKey'] ?? 'dashboard');
  protected pageTitle = CUSTOMER_PAGES[this.pageKey] ?? CUSTOMER_PAGES['dashboard'];
  protected readonly profile = signal<ExistingProfileDto | null>(null);
  protected readonly bookings = signal<readonly ExistingBookingRequestDto[]>([]);
  protected readonly favorites = signal<readonly ExistingFavoriteDto[]>([]);
  protected readonly notifications = signal<readonly ExistingNotificationDto[]>([]);
  protected readonly supportTickets = signal<readonly ExistingSupportTicketDto[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');
  protected readonly selectedPaymentBookingId = signal<string | null>(null);
  protected readonly profileForm = this.fb.nonNullable.group({
    displayName: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(120)]],
    contactEmail: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    phone: ['', [Validators.maxLength(32)]],
    homeCountry: ['Cambodia', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
  });
  protected readonly supportForm = this.fb.nonNullable.group({
    subject: ['', [Validators.required, Validators.pattern(/\\S/), Validators.minLength(5), Validators.maxLength(160)]],
    message: ['', [Validators.required, Validators.pattern(/\\S/), Validators.minLength(10), Validators.maxLength(5000)]],
  });
  protected readonly paymentForm = this.fb.nonNullable.group({
    reference: ['', [Validators.required, Validators.pattern(/\S/), Validators.minLength(4), Validators.maxLength(120)]],
  });

  private trackRequest<T>(request: Observable<T>): Observable<T> {
    this.pendingRequests += 1;
    this.loading.set(true);
    return request.pipe(
      finalize(() => {
        this.pendingRequests = Math.max(0, this.pendingRequests - 1);
        this.loading.set(this.pendingRequests > 0);
      }),
    );
  }

  protected get locale(): 'en' | 'km' { return this.i18n.locale(); }
  protected get isKhmer(): boolean { return this.locale === 'km'; }
  protected get pendingPayments(): number {
    return this.bookings().filter((booking) => booking.payment_status === 'pending').length;
  }

  ngOnInit(): void {
    this.route.data
      .pipe(
        distinctUntilChanged((previous, current) => previous['pageKey'] === current['pageKey']),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => {
        this.pageKey = String(data['pageKey'] ?? 'dashboard');
        this.pageTitle = CUSTOMER_PAGES[this.pageKey] ?? CUSTOMER_PAGES['dashboard'];
        this.error.set('');
        this.success.set('');
        this.selectedPaymentBookingId.set(null);
        this.loadPage();
      });

    this.route.paramMap
      .pipe(
        distinctUntilChanged((previous, current) => previous.get('id') === current.get('id')),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((paramMap) => {
        const bookingId = paramMap.get('id');
        if (bookingId === this.lastBookingId) return;
        this.lastBookingId = bookingId;
        if (this.pageKey === 'bookingDetail') this.loadBookings();
      });
  }

  private loadPage(): void {
    if (this.pageKey === 'profile') {
      this.loadProfile();
    } else if (this.pageKey === 'saved') {
      this.loadFavorites();
    } else if (this.pageKey === 'notifications') {
      this.loadNotifications();
    } else if (this.pageKey === 'support') {
      this.loadSupportTickets();
    } else if (this.pageKey === 'dashboard') {
      this.loadProfile();
      this.loadBookings();
    } else if (['bookingDetail', 'bookings', 'cancellation', 'payments'].includes(this.pageKey)) {
      this.loadBookings();
    }
  }

  protected visibleBookings(): readonly ExistingBookingRequestDto[] {
    const rows = this.bookings();
    if (this.pageKey === 'bookingDetail') {
      const id = this.route.snapshot.paramMap.get('id');
      return rows.filter((booking) => booking.id === id);
    }
    if (this.pageKey === 'cancellation') {
      return rows.filter((booking) => booking.status === 'requested');
    }
    return rows;
  }

  protected canCancel(booking: ExistingBookingRequestDto): boolean {
    return booking.status === 'requested' &&
      booking.departure_date > new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Phnom_Penh' });
  }

  protected loadProfile(): void {
    this.error.set('');
    this.trackRequest(this.api.getProfile()).subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.profileForm.patchValue({
          displayName: profile?.display_name ?? '',
          contactEmail: profile?.contact_email ?? this.sessions.user()?.email ?? '',
          phone: profile?.phone ?? '',
          homeCountry: profile?.home_country ?? 'Cambodia',
        });
      },
      error: () => {
        this.error.set(this.isKhmer ? 'មិនអាចផ្ទុកព័ត៌មានប្រវត្តិរូបបានទេ។' : 'Unable to load your profile.');
      },
    });
  }

  protected loadFavorites(): void {
    this.error.set('');
    this.trackRequest(this.api.getCustomerFavorites()).subscribe({
      next: (rows) => this.favorites.set(rows),
      error: () => {
        this.error.set(this.isKhmer ? 'មិនអាចផ្ទុកធាតុដែលបានរក្សាទុកបានទេ។' : 'Unable to load your saved trips.');
      },
    });
  }

  protected loadNotifications(): void {
    this.error.set('');
    this.trackRequest(this.api.getCustomerNotifications()).subscribe({
      next: (rows) => this.notifications.set(rows),
      error: () => this.error.set(this.isKhmer ? 'មិនអាចផ្ទុកការជូនដំណឹងបានទេ។' : 'Unable to load your notifications.'),
    });
  }

  protected markNotificationRead(id: string): void {
    if (this.loading()) return;
    this.trackRequest(this.api.markNotificationRead(id)).subscribe({
      next: () => this.loadNotifications(),
      error: () => this.error.set(this.isKhmer ? 'មិនអាចសម្គាល់ការជូនដំណឹងនេះបានទេ។' : 'Unable to mark this notification as read.'),
    });
  }

  protected loadSupportTickets(): void {
    this.error.set('');
    this.trackRequest(this.api.getCustomerSupportTickets()).subscribe({
      next: (rows) => this.supportTickets.set(rows),
      error: () => this.error.set(this.isKhmer ? 'មិនអាចផ្ទុកសំណើជំនួយបានទេ។' : 'Unable to load your support requests.'),
    });
  }

  protected submitSupportTicket(): void {
    if (this.loading()) return;
    if (this.supportForm.invalid) {
      this.supportForm.markAllAsTouched();
      return;
    }
    const value = this.supportForm.getRawValue();
    this.error.set('');
    this.success.set('');
    this.trackRequest(this.api.createSupportTicket({
      subject: value.subject.trim(),
      message: value.message.trim(),
    })).subscribe({
      next: () => {
        this.success.set(this.isKhmer ? 'បានផ្ញើសំណើជំនួយរបស់អ្នក។' : 'Your support request has been submitted.');
        this.supportForm.reset({subject: '', message: ''});
        this.loadSupportTickets();
      },
      error: () => this.error.set(this.isKhmer ? 'មិនអាចផ្ញើសំណើជំនួយបានទេ។' : 'Unable to submit your support request.'),
    });
  }

  protected removeFavorite(id: string): void {
    if (this.loading()) return;
    this.error.set('');
    this.success.set('');
    this.trackRequest(this.api.removeFavorite(id)).subscribe({
      next: () => {
        this.success.set(this.isKhmer ? 'បានដកធាតុចេញពីបញ្ជីដែលបានរក្សាទុក។' : 'Removed from your saved list.');
        this.loadFavorites();
      },
      error: () => {
        this.error.set(this.isKhmer ? 'មិនអាចដកធាតុនេះចេញបានទេ។' : 'Unable to remove this saved item.');
      },
    });
  }

  protected loadBookings(): void {
    this.error.set('');
    this.trackRequest(this.api.getCustomerBookings()).subscribe({
      next: (rows) => this.bookings.set(rows),
      error: () => {
        this.error.set(this.isKhmer ? 'មិនអាចផ្ទុកប្រវត្តិការកក់បានទេ។' : 'Unable to load your bookings.');
      },
    });
  }

  protected saveProfile(): void {
    if (this.loading()) return;
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    const value = this.profileForm.getRawValue();
    this.error.set('');
    this.success.set('');
    this.trackRequest(this.api.saveProfile({
      p_name: value.displayName.trim(),
      p_phone: value.phone.trim(),
      p_email: value.contactEmail.trim(),
      p_country: value.homeCountry.trim(),
    })).subscribe({
      next: () => {
        this.success.set(this.isKhmer ? 'បានរក្សាទុកព័ត៌មានប្រវត្តិរូប។' : 'Profile saved successfully.');
        this.loadProfile();
      },
      error: () => {
        this.error.set(this.isKhmer ? 'មិនអាចរក្សាទុកព័ត៌មានបានទេ។' : 'Unable to save your profile.');
      },
    });
  }

  protected cancelBooking(id: string): void {
    if (this.loading()) return;
    const confirmation = this.isKhmer
      ? 'តើបងពិតជាចង់លុបចោលការកក់នេះមែនទេ? ការលុបចោលមិនអាចត្រឡប់វិញបានទេ។'
      : 'Cancel this booking request? This action cannot be undone.';
    if (!window.confirm(confirmation)) return;
    this.error.set('');
    this.trackRequest(this.api.cancelBooking(id)).subscribe({
      next: () => {
        this.success.set(this.isKhmer ? 'បានលុបចោលការកក់។' : 'Booking cancelled.');
        this.loadBookings();
      },
      error: () => {
        this.error.set(this.isKhmer ? 'មិនអាចលុបចោលការកក់នេះបានទេ។' : 'This booking cannot be cancelled.');
      },
    });
  }

  protected startPayment(id: string): void {
    this.selectedPaymentBookingId.set(id);
    this.paymentForm.reset({ reference: '' });
  }

  protected submitPayment(): void {
    if (this.loading()) return;
    const bookingId = this.selectedPaymentBookingId();
    if (!bookingId || this.paymentForm.invalid) {
      this.paymentForm.markAllAsTouched();
      return;
    }
    this.trackRequest(this.api.submitPaymentReference({
      p_booking_id: bookingId,
      p_reference: this.paymentForm.controls.reference.value.trim(),
    })).subscribe({
      next: () => {
        this.selectedPaymentBookingId.set(null);
        this.success.set(this.isKhmer ? 'បានបញ្ជូនលេខយោងទូទាត់។' : 'Payment reference submitted.');
        this.loadBookings();
      },
      error: () => {
        this.error.set(this.isKhmer ? 'មិនអាចបញ្ជូនលេខយោងបានទេ។' : 'Unable to submit the payment reference.');
      },
    });
  }
}
