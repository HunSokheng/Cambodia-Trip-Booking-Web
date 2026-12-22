import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import type { OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { distinctUntilChanged, finalize, forkJoin } from 'rxjs';
import type { Observable } from 'rxjs';
import { PortalApiService } from '../../core/api/portal-api.service';
import type {
  ExistingAdminCustomerDto,
  ExistingApiCurrency,
  ExistingBookingRequestDto,
  ExistingDestinationDto,
  ExistingTripDto,
  ExistingSupportTicketDto,
  ExistingSupportTicketStatus,
} from '../../core/api/existing-backend.contracts';
import type {
  AdminCustomerCreateInput,
  DestinationCreateInput,
  DestinationUpdateInput,
  TripCreateInput,
  TripUpdateInput,
} from '../../core/api/portal-api.service';
import { LocalizationService } from '../../core/i18n/localization.service';
import { ADMIN_GAPS, ADMIN_PAGES } from './admin-portal.page';

// prettier-ignore
@Component({
  selector: 'ctb-admin-portal-data-page',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <section class="page">
      <p class="eyebrow">{{ isKhmer ? 'ប្រតិបត្តិការសហគ្រាស' : 'ENTERPRISE OPERATIONS' }}</p>
      <h1>{{ pageTitle[locale] }}</h1>
      @if (loading()) { <p class="state" role="status">{{ isKhmer ? 'កំពុងផ្ទុកទិន្នន័យ...' : 'Loading administration data...' }}</p> }
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      @if (success()) { <p class="success" role="status">{{ success() }}</p> }

      @if (pageKey === 'dashboard') {
        <div class="stats">
          <article><span>{{ isKhmer ? 'សំណើកក់' : 'Booking requests' }}</span><strong>{{ bookings().length }}</strong></article>
          <article><span>{{ isKhmer ? 'រង់ចាំពិនិត្យទូទាត់' : 'Payments awaiting review' }}</span><strong>{{ pendingPayments }}</strong></article>
        </div>
        <p class="intro">{{ isKhmer ? 'ទិន្នន័យត្រូវបានអានពី Backend ដោយប្រើសិទ្ធិ Admin។' : 'Records below are read from the existing backend using server-side admin authorization.' }}</p>
        <div class="table-wrap">
          <table><thead><tr><th>{{ isKhmer ? 'លេខកក់' : 'Booking' }}</th><th>{{ isKhmer ? 'ថ្ងៃចេញដំណើរ' : 'Departure' }}</th><th>{{ isKhmer ? 'ទូទាត់' : 'Payment' }}</th></tr></thead>
            <tbody>
              @for (booking of bookings().slice(0, 8); track booking.id) {
                <tr><td>{{ booking.id.slice(0, 8) }}</td><td>{{ booking.departure_date }}</td><td>{{ booking.payment_status }}</td></tr>
              } @empty { <tr><td colspan="3">{{ isKhmer ? 'មិនមានសំណើកក់ទេ។' : 'No booking requests found.' }}</td></tr> }
            </tbody>
          </table>
        </div>
      } @else if (pageKey === 'reports') {
        <p class="intro">{{ isKhmer ? 'របាយការណ៍អានពីសំណើកក់ និងការទូទាត់ដែលបានផ្ទៀងផ្ទាត់។ មិនមែនជាចំណូលសុទ្ធទេ។' : 'Read-only summary of booking requests and verified payment snapshots returned by the admin API. This is not net revenue.' }}</p>
        <div class="stats">
          <article><span>{{ isKhmer ? 'សំណើកក់សរុប' : 'Loaded booking requests' }}</span><strong>{{ bookings().length }}</strong></article>
          <article><span>{{ isKhmer ? 'សំណើកំពុងដំណើរការ' : 'Active requests' }}</span><strong>{{ activeBookings }}</strong></article>
          <article><span>{{ isKhmer ? 'សំណើបានលុបចោល' : 'Cancelled requests' }}</span><strong>{{ cancelledBookings }}</strong></article>
          <article><span>{{ isKhmer ? 'ទូទាត់រង់ចាំ' : 'Payments pending' }}</span><strong>{{ pendingPayments }}</strong></article>
          <article><span>{{ isKhmer ? 'ទូទាត់បានផ្ទៀងផ្ទាត់' : 'Verified payments' }}</span><strong>{{ verifiedPayments }}</strong></article>
          @for (total of verifiedPaymentTotals; track total.currency) {
            <article>
              <span>{{ isKhmer ? 'ទឹកប្រាក់បានផ្ទៀងផ្ទាត់ (សរុប)' : 'Verified payment amount (gross)' }}</span>
              <strong>{{ total.currency }} {{ total.amount }}</strong>
            </article>
          }
        </div>
        <p class="intro">{{ isKhmer ? 'ចំនួនទឹកប្រាក់ត្រូវបានបែងចែកតាមរូបិយប័ណ្ណ។ មិនមានការបម្លែង USD/KHR ហើយមិនរាប់បញ្ចូលការសងប្រាក់វិញ។' : 'Amounts stay separated by currency. No USD/KHR conversion is applied, and refunds are not deducted.' }}</p>
        <div class="table-wrap">
          <table>
            <thead><tr>
              <th>{{ isKhmer ? 'លេខកក់' : 'Booking' }}</th>
              <th>{{ isKhmer ? 'ដំណើរកម្សាន្ត' : 'Trip' }}</th>
              <th>{{ isKhmer ? 'ថ្ងៃចេញដំណើរ' : 'Departure' }}</th>
              <th>{{ isKhmer ? 'អ្នកដំណើរ' : 'Travellers' }}</th>
              <th>{{ isKhmer ? 'ចំនួនទឹកប្រាក់' : 'Amount' }}</th>
              <th>{{ isKhmer ? 'ស្ថានភាព' : 'Status' }}</th>
            </tr></thead>
            <tbody>
              @for (booking of bookings().slice(0, 10); track booking.id) {
                <tr>
                  <td>{{ booking.id.slice(0, 8) }}</td>
                  <td>{{ booking.trip_id }}</td>
                  <td>{{ booking.departure_date }}</td>
                  <td>{{ booking.travellers }}</td>
                  <td>{{ booking.total_amount_snapshot }} {{ booking.currency }}</td>
                  <td>{{ booking.status }} / {{ booking.payment_status }}</td>
                </tr>
              } @empty {
                <tr><td colspan="6">{{ isKhmer ? 'មិនមានទិន្នន័យទេ។' : 'No booking records found.' }}</td></tr>
              }
            </tbody>
          </table>
        </div>

      } @else if (pageKey === 'customers') {
        <p class="intro">{{ isKhmer ? 'គ្រប់គ្រងបញ្ជីអតិថិជន និងផ្ញើការអញ្ជើញចូលប្រើប្រាស់ទៅអ៊ីមែលរបស់ពួកគេ។' : 'Manage customer records and send a secure account invitation to their email address.' }}</p>
        <form class="panel" [formGroup]="customerForm" (ngSubmit)="createCustomer()">
          <h2>{{ isKhmer ? 'បង្កើតអតិថិជនថ្មី' : 'Invite a new customer' }}</h2>
          <label for="customer-full-name">{{ isKhmer ? 'ឈ្មោះពេញ' : 'Full name' }}</label>
          <input id="customer-full-name" formControlName="fullName" autocomplete="name" maxlength="120" required />
          <label for="customer-email">{{ isKhmer ? 'អ៊ីមែល' : 'Email address' }}</label>
          <input id="customer-email" type="email" formControlName="email" autocomplete="email" maxlength="254" required />
          <label for="customer-phone">{{ isKhmer ? 'លេខទូរស័ព្ទ' : 'Phone number' }}</label>
          <input id="customer-phone" type="tel" formControlName="phone" autocomplete="tel" maxlength="32" />
          <label for="customer-country">{{ isKhmer ? 'ប្រទេស' : 'Country' }}</label>
          <input id="customer-country" formControlName="homeCountry" autocomplete="country-name" maxlength="100" />
          <div class="actions">
            <button type="submit" [disabled]="loading() || customerForm.invalid">{{ isKhmer ? 'ផ្ញើការអញ្ជើញ' : 'Send invitation' }}</button>
          </div>
          <p class="intro">{{ isKhmer ? 'ប្រព័ន្ធនឹងផ្ញើតំណអញ្ជើញទៅអ៊ីមែល។ គណនីថ្មីទទួលបានសិទ្ធិ Customer ប៉ុណ្ណោះ។' : 'The customer receives an email invitation. New accounts are created with customer access only.' }}</p>
        </form>
        <div class="table-wrap">
          <table>
            <thead><tr>
              <th>{{ isKhmer ? 'អតិថិជន' : 'Customer' }}</th>
              <th>{{ isKhmer ? 'អ៊ីមែល' : 'Email' }}</th>
              <th>{{ isKhmer ? 'ទូរស័ព្ទ' : 'Phone' }}</th>
              <th>{{ isKhmer ? 'ប្រទេស' : 'Country' }}</th>
              <th>{{ isKhmer ? 'ថ្ងៃចុះឈ្មោះ' : 'Joined' }}</th>
            </tr></thead>
            <tbody>
              @for (customer of customers(); track customer.id) {
                <tr>
                  <td>{{ customer.display_name || '—' }}</td>
                  <td>{{ customer.contact_email || '—' }}</td>
                  <td>{{ customer.phone || '—' }}</td>
                  <td>{{ customer.home_country || '—' }}</td>
                  <td>{{ customer.created_at | date:'mediumDate' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="5">{{ isKhmer ? 'មិនមានអតិថិជនទេ។' : 'No customers found.' }}</td></tr>
              }
            </tbody>
          </table>
        </div>
      } @else if (pageKey === 'support') {
        <p class="intro">{{ isKhmer ? 'ពិនិត្យ និងឆ្លើយតបសំណើជំនួយរបស់អតិថិជន។' : 'Review customer requests and send a response. Replies create an in-app customer notification.' }}</p>
        <div class="list">
          @for (ticket of supportTickets(); track ticket.id) {
            <article class="booking">
              <div class="booking-head">
                <strong>{{ ticket.subject }}</strong>
                <span class="status">{{ ticket.status.replace('_', ' ') }} · {{ ticket.created_at | date:'mediumDate' }}</span>
              </div>
              <p>{{ ticket.profiles?.display_name || ticket.user_id.slice(0, 8) }} · {{ ticket.profiles?.contact_email || ticket.user_id }}</p>
              <p>{{ ticket.message }}</p>
              <label [for]="'support-status-' + ticket.id">{{ isKhmer ? 'ស្ថានភាព' : 'Status' }}</label>
              <select #ticketStatus [id]="'support-status-' + ticket.id" [value]="ticket.status">
                <option value="open">{{ isKhmer ? 'បើក' : 'Open' }}</option>
                <option value="in_progress">{{ isKhmer ? 'កំពុងដំណើរការ' : 'In progress' }}</option>
                <option value="resolved">{{ isKhmer ? 'បានដោះស្រាយ' : 'Resolved' }}</option>
              </select>
              <label [for]="'support-reply-' + ticket.id">{{ isKhmer ? 'ការឆ្លើយតប' : 'Reply' }}</label>
              <textarea #ticketReply [id]="'support-reply-' + ticket.id" [value]="ticket.admin_reply" maxlength="4000" rows="3"></textarea>
              <div class="actions">
                <button type="button" [disabled]="loading()" (click)="updateSupportTicket(ticket.id, ticketStatus.value, ticketReply.value)">
                  {{ isKhmer ? 'រក្សាទុកការឆ្លើយតប' : 'Save response' }}
                </button>
              </div>
            </article>
          } @empty {
            <p class="empty">{{ isKhmer ? 'មិនមានសំណើជំនួយទេ។' : 'No support requests found.' }}</p>
          }
        </div>
      } @else if (pageKey === 'bookings' || pageKey === 'payments') {
        @if (pageKey === 'payments') {
          <div class="review-note">
            <label for="payment-review-note">{{ isKhmer ? 'កំណត់ចំណាំពិនិត្យ (ជាជម្រើស)' : 'Payment review note (optional)' }}</label>
            <textarea
              id="payment-review-note"
              maxlength="500"
              [value]="reviewNote()"
              (input)="reviewNote.set($any($event.target).value)"
            ></textarea>
          </div>
        }
        <div class="table-wrap">
          <table>
            <thead><tr><th>{{ isKhmer ? 'លេខកក់' : 'Booking' }}</th><th>{{ isKhmer ? 'ថ្ងៃ' : 'Date' }}</th><th>{{ isKhmer ? 'ចំនួន' : 'Amount' }}</th><th>{{ isKhmer ? 'ស្ថានភាព' : 'Status' }}</th><th>{{ isKhmer ? 'សកម្មភាព' : 'Action' }}</th></tr></thead>
            <tbody>
              @for (booking of visibleBookings(); track booking.id) {
                <tr>
                  <td>{{ booking.id.slice(0, 8) }}</td>
                  <td>{{ booking.departure_date }}</td>
                  <td>{{ booking.total_amount_snapshot }} {{ booking.currency }}</td>
                  <td>{{ booking.status }} / {{ booking.payment_status }}</td>
                  <td>
                    @if (booking.payment_status === 'pending') {
                      <div class="actions">
                        <button type="button" [disabled]="loading()" (click)="reviewPayment(booking, true)">{{ isKhmer ? 'អនុម័ត' : 'Approve' }}</button>
                        <button type="button" class="danger" [disabled]="loading()" (click)="reviewPayment(booking, false)">{{ isKhmer ? 'បដិសេធ' : 'Reject' }}</button>
                      </div>
                    } @else { <span class="muted">—</span> }
                  </td>
                </tr>
              } @empty { <tr><td colspan="5">{{ isKhmer ? 'មិនមានទិន្នន័យទេ។' : 'No records found.' }}</td></tr> }
            </tbody>
          </table>
        </div>
      } @else if (pageKey === 'destinations') {
        <form class="panel" [formGroup]="destinationForm" (ngSubmit)="saveDestination()">
          <h2>{{ editingDestinationId() ? (isKhmer ? 'កែប្រែគោលដៅ' : 'Edit destination') : (isKhmer ? 'បង្កើតគោលដៅ' : 'Create destination') }}</h2>
          <label for="destination-id">Slug / ID</label><input id="destination-id" formControlName="id" [readonly]="!!editingDestinationId()" />
          <label for="destination-name">{{ isKhmer ? 'ឈ្មោះ' : 'Name' }}</label><input id="destination-name" formControlName="name" />
          <label for="destination-province">{{ isKhmer ? 'ខេត្ត' : 'Province' }}</label><input id="destination-province" formControlName="province" />
          <label for="destination-category">{{ isKhmer ? 'ប្រភេទ' : 'Category' }}</label>
          <select id="destination-category" formControlName="category">
            <option value="temples">Temples</option><option value="beaches">Beaches</option><option value="nature">Nature</option><option value="city">City</option><option value="culture">Culture</option>
          </select>
          <label class="check"><input type="checkbox" formControlName="isPublished" />{{ isKhmer ? 'បោះពុម្ពផ្សាយ' : 'Published' }}</label>
          <div class="actions">
            <button type="submit" [disabled]="loading() || destinationForm.invalid">{{ isKhmer ? 'រក្សាទុក' : 'Save destination' }}</button>
            @if (editingDestinationId()) { <button type="button" class="secondary" [disabled]="loading()" (click)="resetDestinationForm()">{{ isKhmer ? 'បោះបង់' : 'Cancel edit' }}</button> }
          </div>
        </form>
        <div class="list">
          @for (destination of destinations(); track destination.id) {
            <article><div><strong>{{ destination.name }}</strong><small>{{ destination.province }} · {{ destination.category }} · {{ destination.is_published ? 'Published' : 'Draft' }}</small></div><div class="actions"><button type="button" class="secondary" [disabled]="loading()" (click)="editDestination(destination)">{{ isKhmer ? 'កែប្រែ' : 'Edit' }}</button><button type="button" class="danger" [disabled]="loading()" (click)="deleteDestination(destination.id)">{{ isKhmer ? 'លុប' : 'Delete' }}</button></div></article>
          } @empty { <p class="empty">{{ isKhmer ? 'មិនមានគោលដៅទេ។' : 'No destinations found.' }}</p> }
        </div>
      } @else if (pageKey === 'packages') {
        <form class="panel" [formGroup]="tripForm" (ngSubmit)="saveTrip()">
          <h2>{{ editingTripId() ? (isKhmer ? 'កែប្រែកញ្ចប់ដំណើរ' : 'Edit trip') : (isKhmer ? 'បង្កើតកញ្ចប់ដំណើរ' : 'Create trip') }}</h2>
          <label for="trip-id">Slug / ID</label><input id="trip-id" formControlName="id" [readonly]="!!editingTripId()" />
          <label for="trip-destination">{{ isKhmer ? 'គោលដៅ' : 'Destination' }}</label>
          <select id="trip-destination" formControlName="destinationId">
            @for (destination of destinations(); track destination.id) { <option [value]="destination.id">{{ destination.name }}</option> }
          </select>
          <label for="trip-title">{{ isKhmer ? 'ចំណងជើង' : 'Title' }}</label><input id="trip-title" formControlName="title" />
          <label for="trip-price">{{ isKhmer ? 'តម្លៃ USD' : 'Price (USD)' }}</label><input id="trip-price" type="number" min="0" step="1" formControlName="price" />
          <label for="trip-days">{{ isKhmer ? 'រយៈពេលថ្ងៃ' : 'Duration (days)' }}</label><input id="trip-days" type="number" min="1" max="365" formControlName="durationDays" />
          <label for="trip-group">{{ isKhmer ? 'ចំនួនក្រុមអតិបរមា' : 'Maximum group size' }}</label><input id="trip-group" type="number" min="1" max="100" formControlName="maxGroupSize" />
          <label for="trip-status">{{ isKhmer ? 'ស្ថានភាពផ្សព្វផ្សាយ' : 'Publication status' }}</label>
          <select id="trip-status" formControlName="status">
            <option value="draft">{{ isKhmer ? 'សេចក្តីព្រាង' : 'Draft' }}</option>
            <option value="published">{{ isKhmer ? 'ផ្សព្វផ្សាយ' : 'Published' }}</option>
            <option value="archived">{{ isKhmer ? 'ទុកក្នុងប័ណ្ណសារ' : 'Archived' }}</option>
          </select>
          <div class="actions">
            <button type="submit" [disabled]="loading() || tripForm.invalid">{{ isKhmer ? 'រក្សាទុក' : 'Save trip' }}</button>
            @if (editingTripId()) { <button type="button" class="secondary" [disabled]="loading()" (click)="resetTripForm()">{{ isKhmer ? 'បោះបង់' : 'Cancel edit' }}</button> }
          </div>
        </form>
        <div class="list">
          @for (trip of trips(); track trip.id) {
            <article><div><strong>{{ trip.title }}</strong><small>{{ trip.id }} · {{ trip.price_per_person }} {{ trip.currency }} · {{ trip.duration_days }} days</small></div><div class="actions"><button type="button" class="secondary" [disabled]="loading()" (click)="editTrip(trip)">{{ isKhmer ? 'កែប្រែ' : 'Edit' }}</button><button type="button" class="danger" [disabled]="loading()" (click)="deleteTrip(trip.id)">{{ isKhmer ? 'លុប' : 'Delete' }}</button></div></article>
          } @empty { <p class="empty">{{ isKhmer ? 'មិនមានកញ្ចប់ដំណើរទេ។' : 'No trips found.' }}</p> }
        </div>
      } @else {
        <div class="unavailable">
          <strong>{{ isKhmer ? 'មិនទាន់មាន Backend API' : 'Backend API not available' }}</strong>
          <p>{{ gap[locale] }}</p>
        </div>
      }
    </section>
  `,
  styles: [`
    :host { display:block; }
    .page { padding:38px 0; }
    .eyebrow { color:var(--color-accent-text); font-size:10px; font-weight:700; letter-spacing:.15em; }
    h1 { margin:12px 0 8px; font-size:clamp(30px,4vw,46px); letter-spacing:-.05em; }
    h2 { margin:0 0 14px; font-size:17px; }
    .intro,.state,.muted { color:var(--color-muted); font-size:12px; line-height:1.7; }
    .stats { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; margin:24px 0; }
    .stats article,.panel,.list article,.unavailable { padding:17px; border:1px solid var(--color-border); background:var(--color-raised); }
    .stats span { display:block; color:var(--color-muted); font-size:11px; }
    .stats strong { display:block; margin-top:8px; font-size:26px; }
    .table-wrap { overflow-x:auto; margin-top:20px; border:1px solid var(--color-border); background:var(--color-raised); }
    table { width:100%; border-collapse:collapse; font-size:11px; text-align:left; }
    th,td { padding:12px 14px; border-bottom:1px solid var(--color-border); white-space:nowrap; }
    th { color:var(--color-muted); font-weight:650; }
    .panel { display:grid; gap:9px; max-width:680px; margin:22px 0; }
    label { margin-top:6px; font-size:12px; font-weight:650; }
    input,select,textarea { min-height:42px; padding:8px 10px; border:1px solid var(--color-border); background:var(--color-page); color:var(--color-text); font:inherit; }
    textarea { width:100%; min-height:88px; resize:vertical; }
    .review-note { display:grid; gap:8px; max-width:680px; margin-top:18px; }
    .check { display:flex; align-items:center; gap:8px; }
    .check input { min-height:auto; }
    button { min-height:38px; padding:8px 12px; border:0; background:var(--color-accent); color:var(--color-accent-contrast); cursor:pointer; font:inherit; font-size:11px; }
    button:disabled { opacity:.6; cursor:not-allowed; }
    button.secondary { border:1px solid var(--color-border); background:transparent; color:var(--color-text); }
    button.danger { background:var(--color-danger,#b42318); color:white; }
    .actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; }
    .list { display:grid; gap:9px; }
    .list textarea { width:100%; min-height:90px; padding:10px; border:1px solid var(--color-border); background:var(--color-page); color:var(--color-text); font:inherit; resize:vertical; }
    .list article { display:flex; justify-content:space-between; align-items:center; gap:12px; }
    .list small { display:block; margin-top:5px; color:var(--color-muted); font-size:10px; }
    .error { color:var(--color-danger,#b42318); font-size:12px; }
    .success { padding:11px; border:1px solid var(--color-border); font-size:12px; }
    .empty,.unavailable { padding:20px; color:var(--color-muted); font-size:12px; line-height:1.7; }
    @media(max-width:540px) { .stats { grid-template-columns:1fr; } .list article { align-items:flex-start; flex-direction:column; } }

    .stats article, .panel, .list article, .unavailable { border-radius: var(--radius-card); box-shadow: var(--shadow-card); }
    .table-wrap { border-radius: var(--radius-card); box-shadow: var(--shadow-card); }
    th { background: var(--color-surface); }
    tr:last-child td { border-bottom: 0; }
    .panel input, .panel select, .panel textarea { border-radius: var(--radius-control); }
    .panel button, .actions button { min-height: 40px; border-radius: var(--radius-control); }
    .stats { gap: 14px; }
    @media (max-width: 540px) { .page { padding-block: 28px; } .stats article, .panel, .list article { padding: 14px; } }


  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPortalDataPage implements OnInit {
  private pendingRequests = 0;
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly api = inject(PortalApiService);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(LocalizationService);
  protected pageKey = String(this.route.snapshot.data['pageKey'] ?? 'dashboard');
  protected pageTitle = ADMIN_PAGES[this.pageKey] ?? ADMIN_PAGES['dashboard'];
  protected gap = ADMIN_GAPS[this.pageKey] ?? ADMIN_GAPS['dashboard'];
  protected readonly bookings = signal<readonly ExistingBookingRequestDto[]>([]);
  protected readonly customers = signal<readonly ExistingAdminCustomerDto[]>([]);
  protected readonly destinations = signal<readonly ExistingDestinationDto[]>([]);
  protected readonly trips = signal<readonly ExistingTripDto[]>([]);
  protected readonly supportTickets = signal<readonly ExistingSupportTicketDto[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');
  protected readonly editingDestinationId = signal<string | null>(null);
  protected readonly editingTripId = signal<string | null>(null);
  protected readonly reviewNote = signal('');
  protected readonly customerForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    phone: ['', [Validators.maxLength(32)]],
    homeCountry: ['Cambodia', [Validators.maxLength(100)]],
  });
  protected readonly destinationForm = this.fb.nonNullable.group({
    id: ['', [Validators.required, Validators.pattern(/^[a-z0-9][a-z0-9_-]{0,79}$/)]],
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(160)]],
    province: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    category: ['temples', [Validators.required]],
    isPublished: [false],
  });
  protected readonly tripForm = this.fb.nonNullable.group({
    id: ['', [Validators.required, Validators.pattern(/^[a-z0-9][a-z0-9_-]{0,79}$/)]],
    destinationId: ['', [Validators.required]],
    title: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(180)]],
    price: [0, [Validators.required, Validators.min(0), Validators.max(99999999), Validators.pattern(/^\d+$/)]],
    durationDays: [1, [Validators.required, Validators.min(1), Validators.max(365)]],
    maxGroupSize: [10, [Validators.required, Validators.min(1), Validators.max(100)]],
    status: ['draft' as ExistingTripDto['status'], [Validators.required]],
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
  protected get activeBookings(): number {
    return this.bookings().filter((booking) => booking.status === 'requested').length;
  }
  protected get cancelledBookings(): number {
    return this.bookings().filter((booking) => booking.status === 'cancelled').length;
  }
  protected get verifiedPayments(): number {
    return this.bookings().filter((booking) => booking.payment_status === 'verified').length;
  }
  protected get verifiedPaymentTotals(): readonly { currency: ExistingApiCurrency; amount: number }[] {
    const totals = new Map<ExistingApiCurrency, number>([
      ['USD', 0],
      ['KHR', 0],
    ]);
    for (const booking of this.bookings()) {
      if (booking.payment_status === 'verified') {
        totals.set(booking.currency, (totals.get(booking.currency) ?? 0) + booking.total_amount_snapshot);
      }
    }
    return (['USD', 'KHR'] as const).map((currency) => ({
      currency,
      amount: totals.get(currency) ?? 0,
    }));
  }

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
        this.pageTitle = ADMIN_PAGES[this.pageKey] ?? ADMIN_PAGES['dashboard'];
        this.gap = ADMIN_GAPS[this.pageKey] ?? ADMIN_GAPS['dashboard'];
        this.error.set('');
        this.success.set('');
        this.reviewNote.set('');
        this.resetDestinationForm();
        this.resetTripForm();
        this.loadPage();
      });
  }

  private loadPage(): void {
    if (this.pageKey === 'customers') {
      this.loadCustomers();
    } else if (this.pageKey === 'support') {
      this.loadSupportTickets();
    } else if (['dashboard', 'bookings', 'payments', 'reports'].includes(this.pageKey)) {
      this.loadBookings();
    } else if (this.pageKey === 'destinations') {
      this.loadDestinations();
    } else if (this.pageKey === 'packages') {
      this.loadCatalogForTrips();
    }
  }

  protected visibleBookings(): readonly ExistingBookingRequestDto[] {
    return this.pageKey === 'payments'
      ? this.bookings().filter((booking) => booking.payment_status === 'pending')
      : this.bookings();
  }

  protected loadSupportTickets(): void {
    this.error.set('');
    this.trackRequest(this.api.getAdminSupportTickets()).subscribe({
      next: (rows) => this.supportTickets.set(rows),
      error: () => this.error.set(this.isKhmer ? 'មិនអាចផ្ទុកសំណើជំនួយបានទេ។' : 'Unable to load customer support requests.'),
    });
  }

  protected updateSupportTicket(id: string, status: string, reply: string): void {
    if (this.loading() || !['open', 'in_progress', 'resolved'].includes(status)) return;
    this.error.set('');
    this.success.set('');
    this.trackRequest(this.api.updateAdminSupportTicket(id, {
      status: status as ExistingSupportTicketStatus,
      admin_reply: reply.trim(),
    })).subscribe({
      next: () => {
        this.success.set(this.isKhmer ? 'បានរក្សាទុកការឆ្លើយតប និងស្ថានភាពសំណើ។' : 'Support request updated and customer notified.');
        this.loadSupportTickets();
      },
      error: () => this.error.set(this.isKhmer ? 'មិនអាចកែប្រែសំណើនេះបានទេ។' : 'Unable to update this support request.'),
    });
  }

  protected loadCustomers(): void {
    this.error.set('');
    this.trackRequest(this.api.getAdminCustomers()).subscribe({
      next: (rows) => this.customers.set(rows),
      error: () => {
        this.error.set(
          this.isKhmer ? 'មិនអាចផ្ទុកបញ្ជីអតិថិជនបានទេ។' : 'Unable to load the customer directory.',
        );
      },
    });
  }

  protected createCustomer(): void {
    if (this.loading()) return;
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();
      return;
    }
    this.error.set('');
    this.success.set('');
    const input: AdminCustomerCreateInput = this.customerForm.getRawValue();
    this.trackRequest(this.api.createAdminCustomer(input)).subscribe({
      next: (customer) => {
        this.success.set(
          this.isKhmer
            ? 'បានផ្ញើការអញ្ជើញទៅអ៊ីមែលអតិថិជន។'
            : 'Customer invitation sent successfully.',
        );
        this.customerForm.reset({
          fullName: '',
          email: '',
          phone: '',
          homeCountry: 'Cambodia',
        });
        this.customers.update((rows) => [customer, ...rows.filter((row) => row.id !== customer.id)]);
        this.loadCustomers();
      },
      error: (error: unknown) => {
        const apiError = error as { status?: number; code?: string; error?: { code?: string } };
        const errorCode = apiError.code ?? apiError.error?.code;
        const message =
          errorCode === 'ADMIN_CREATE_NOT_CONFIGURED'
            ? this.isKhmer
              ? 'ការអញ្ជើញអតិថិជនមិនទាន់ត្រូវបានកំណត់ទេ។ សូមកំណត់ SUPABASE_SERVICE_ROLE_KEY នៅក្នុង Environment Variables របស់ Backend Render API។ កុំដាក់ Secret នេះក្នុង Frontend។'
              : 'Customer invitations are not configured. Add SUPABASE_SERVICE_ROLE_KEY to the backend Render API environment. Never place this secret in the frontend.'
            : apiError.status === 403
              ? this.isKhmer
                ? 'ត្រូវការសិទ្ធិ Admin ដើម្បីអញ្ជើញអតិថិជន។'
                : 'Administrator permission is required to invite customers.'
              : apiError.status === 409
                ? this.isKhmer
                  ? 'អ៊ីមែលនេះមានគណនីរួចហើយ។'
                  : 'An account with this email already exists.'
                : apiError.status === 429
                  ? this.isKhmer
                    ? 'មានសំណើច្រើនពេក។ សូមរង់ចាំបន្តិច ហើយព្យាយាមម្ដងទៀត។'
                    : 'Too many attempts. Wait a moment and try again.'
                  : this.isKhmer
                    ? 'មិនអាចបង្កើតអតិថិជនបានទេ។ សូមពិនិត្យសិទ្ធិ Admin និងការកំណត់ API។'
                    : 'Unable to invite this customer. Check administrator access and API configuration.';
        this.error.set(message);
      },
    });
  }

  protected loadBookings(): void {
    this.trackRequest(this.api.getAdminBookings()).subscribe({
      next: (rows) => this.bookings.set(rows),
      error: () => {
        this.error.set(this.isKhmer ? 'មិនអាចផ្ទុកសំណើកក់បានទេ។' : 'Unable to load booking requests.');
      },
    });
  }

  protected reviewPayment(booking: ExistingBookingRequestDto, approved: boolean): void {
    if (this.loading()) return;
    const bookingReference = booking.id.slice(0, 8);
    const confirmation = approved
      ? (this.isKhmer
          ? `តើបងបានផ្ទៀងផ្ទាត់ប្រតិបត្តិការ ABA សម្រាប់ការកក់ ${bookingReference} ហើយឬនៅ?`
          : `Confirm you verified the ABA transaction for booking ${bookingReference} in ABA Merchant App and want to mark it as verified?`)
      : (this.isKhmer
          ? `តើបងចង់បដិសេធលេខយោងទូទាត់សម្រាប់ការកក់ ${bookingReference} មែនទេ?`
          : `Reject the payment reference for booking ${bookingReference}?`);
    if (!window.confirm(confirmation)) return;
    this.error.set('');
    this.success.set('');
    this.trackRequest(this.api.reviewPayment({
      p_booking_id: booking.id,
      p_approved: approved,
      p_note: this.reviewNote().trim(),
    })).subscribe({
      next: () => {
        this.success.set(approved ? (this.isKhmer ? 'បានអនុម័តការទូទាត់។' : 'Payment approved.') : (this.isKhmer ? 'បានបដិសេធការទូទាត់។' : 'Payment rejected.'));
        this.reviewNote.set('');
        this.loadBookings();
      },
      error: () => {
        this.error.set(this.isKhmer ? 'មិនអាចពិនិត្យការទូទាត់បានទេ។' : 'Unable to review this payment.');
      },
    });
  }

  protected loadDestinations(): void {
    this.trackRequest(this.api.getAdminDestinations()).subscribe({
      next: (rows) => this.destinations.set(rows),
      error: () => {
        this.error.set(this.isKhmer ? 'មិនអាចផ្ទុកគោលដៅបានទេ។' : 'Unable to load destinations.');
      },
    });
  }

  protected loadCatalogForTrips(): void {
    this.trackRequest(forkJoin({
      destinations: this.api.getAdminDestinations(),
      trips: this.api.getAdminTrips(),
    })).subscribe({
      next: ({ destinations, trips }) => {
        this.destinations.set(destinations);
        this.trips.set(trips);
        if (!this.tripForm.controls.destinationId.value && destinations[0]) {
          this.tripForm.controls.destinationId.setValue(destinations[0].id);
        }
      },
      error: () => {
        this.error.set(this.isKhmer ? 'មិនអាចផ្ទុកកញ្ចប់ដំណើរបានទេ។' : 'Unable to load trips and destinations.');
      },
    });
  }

  protected editDestination(destination: ExistingDestinationDto): void {
    this.editingDestinationId.set(destination.id);
    this.destinationForm.patchValue({
      id: destination.id,
      name: destination.name,
      province: destination.province,
      category: destination.category,
      isPublished: destination.is_published,
    });
  }

  protected resetDestinationForm(): void {
    this.editingDestinationId.set(null);
    this.destinationForm.reset({ id: '', name: '', province: '', category: 'temples', isPublished: false });
  }

  protected saveDestination(): void {
    if (this.loading()) return;
    if (this.destinationForm.invalid) {
      this.destinationForm.markAllAsTouched();
      return;
    }
    const value = this.destinationForm.getRawValue();
    const update: DestinationUpdateInput = {
      name: value.name.trim(),
      province: value.province.trim(),
      category: value.category,
      is_published: value.isPublished,
    };
    const request = this.editingDestinationId()
      ? this.api.updateDestination(this.editingDestinationId()!, update)
      : this.api.createDestination({
          id: value.id.trim(),
          name: value.name.trim(),
          province: value.province.trim(),
          category: value.category,
          is_published: value.isPublished,
        } satisfies DestinationCreateInput);
    this.runMutation(request, () => this.loadDestinations(), this.isKhmer ? 'បានរក្សាទុកគោលដៅ។' : 'Destination saved.');
  }

  protected deleteDestination(id: string): void {
    if (this.loading()) return;
    if (!window.confirm(this.isKhmer ? 'តើបងចង់លុបគោលដៅនេះមែនទេ?' : 'Delete this destination?')) return;
    this.runMutation(this.api.deleteDestination(id), () => this.loadDestinations(), this.isKhmer ? 'បានលុបគោលដៅ។' : 'Destination deleted.');
  }

  protected editTrip(trip: ExistingTripDto): void {
    this.editingTripId.set(trip.id);
    this.tripForm.patchValue({
      id: trip.id,
      destinationId: trip.destination_id,
      title: trip.title,
      price: trip.price_per_person,
      durationDays: trip.duration_days,
      maxGroupSize: trip.max_group_size,
      status: trip.status,
    });
  }

  protected resetTripForm(): void {
    this.editingTripId.set(null);
    this.tripForm.reset({
      id: '',
      destinationId: this.destinations()[0]?.id ?? '',
      title: '',
      price: 0,
      durationDays: 1,
      maxGroupSize: 10,
      status: 'draft',
    });
  }

  protected saveTrip(): void {
    if (this.loading()) return;
    if (this.tripForm.invalid) {
      this.tripForm.markAllAsTouched();
      return;
    }
    const value = this.tripForm.getRawValue();
    const update: TripUpdateInput = {
      destination_id: value.destinationId,
      title: value.title.trim(),
      price_per_person: Number(value.price),
      duration_days: Number(value.durationDays),
      max_group_size: Number(value.maxGroupSize),
      status: value.status,
    };
    const request = this.editingTripId()
      ? this.api.updateTrip(this.editingTripId()!, update)
      : this.api.createTrip({
          id: value.id.trim(),
          destination_id: value.destinationId,
          title: value.title.trim(),
          price_per_person: Number(value.price),
          duration_days: Number(value.durationDays),
          max_group_size: Number(value.maxGroupSize),
          currency: 'USD',
          status: value.status,
        } satisfies TripCreateInput);
    this.runMutation(request, () => this.loadCatalogForTrips(), this.isKhmer ? 'បានរក្សាទុកកញ្ចប់ដំណើរ។' : 'Trip saved.');
  }

  protected deleteTrip(id: string): void {
    if (this.loading()) return;
    if (!window.confirm(this.isKhmer ? 'តើបងចង់លុបកញ្ចប់ដំណើរនេះមែនទេ?' : 'Delete this trip?')) return;
    this.runMutation(this.api.deleteTrip(id), () => this.loadCatalogForTrips(), this.isKhmer ? 'បានលុបកញ្ចប់ដំណើរ។' : 'Trip deleted.');
  }

  private runMutation<T>(request: Observable<T>, reload: () => void, message: string): void {
    if (this.loading()) return;
    this.error.set('');
    this.success.set('');
    this.trackRequest(request).subscribe({
      next: () => {
        this.success.set(message);
        reload();
      },
      error: () => {
        this.error.set(this.isKhmer ? 'ប្រតិបត្តិការបរាជ័យ។ សូមពិនិត្យទិន្នន័យ និងសិទ្ធិរបស់អ្នក។' : 'The operation failed. Check the data and your permissions.');
      },
    });
  }
}
