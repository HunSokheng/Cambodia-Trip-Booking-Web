import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import type { OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { finalize } from 'rxjs';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LocalizationService } from '../../core/i18n/localization.service';
import { API_BASE_URL } from '../../core/api/api.tokens';
import { environment } from '../../../environments/environment';
import { ExistingCatalogFacade } from '../../core/api/existing-catalog.facade';
import { PortalApiService } from '../../core/api/portal-api.service';
import type { BookingRequestInput } from '../../core/api/portal-api.service';
import { AuthSessionStore } from '../../core/auth/auth-session.store';
import type { CatalogDestination, CatalogTrip } from '../../core/api/existing-catalog.mapper';
import type { ExistingBookingRequestDto } from '../../core/api/existing-backend.contracts';
import { DESTINATIONS, TRIPS } from './public-fixtures';
import type { DestinationPreview, TripPreview } from './public-fixtures';
import {
  BreadcrumbsComponent,
  DestinationCardComponent,
  EmptyStateComponent,
  LoadingSkeletonComponent,
  PaginationComponent,
  StatusBadgeComponent,
  TripCardComponent,
} from './public-ui.components';
import type { BreadcrumbItem } from './public-ui.components';

type CatalogType = 'destinations' | 'packages' | 'all';
type ContentPageKey = 'about' | 'contact' | 'faq' | 'terms' | 'privacy';

@Component({
  selector: 'ctb-public-catalog-page',
  standalone: true,
  imports: [
    BreadcrumbsComponent,
    DestinationCardComponent,
    TripCardComponent,
    EmptyStateComponent,
    PaginationComponent,
    StatusBadgeComponent,
    LoadingSkeletonComponent,
  ],
  template: `
    <section class="public-page">
      <ctb-breadcrumbs [items]="breadcrumbs()" />
      <header class="page-heading">
        <p class="eyebrow">{{ i18n.t('catalogEyebrow') }}</p>
        <h1>{{ title() }}</h1>
        <p>{{ intro() }}</p>
      </header>

      @if (isFixture) {
        <div class="preview-banner">
          <ctb-status-badge [label]="i18n.t('previewLabel')" />{{ i18n.t('previewNotice') }}
        </div>
      }

      <div class="catalog-controls">
        <label>
          <span>{{ i18n.t('searchLabel') }}</span>
          <input
            type="search"
            [value]="searchQuery()"
            (input)="onSearch($event)"
            [placeholder]="i18n.t('searchPlaceholder')"
          />
        </label>
        @if (catalogType !== 'packages') {
          <label>
            <span>{{ i18n.t('categoryLabel') }}</span>
            <select [value]="category()" (change)="onCategoryChange($event)">
              <option value="all">{{ i18n.t('allCategories') }}</option>
              <option value="heritage">{{ i18n.t('heritage') }}</option>
              <option value="island">{{ i18n.t('islandEscape') }}</option>
              <option value="city">{{ i18n.t('capitalStory') }}</option>
              <option value="nature">{{ i18n.t('natureEscape') }}</option>
              <option value="culture">{{ i18n.t('cultureCategory') }}</option>
            </select>
          </label>
        }
        <label>
          <span>{{ i18n.t('sortLabel') }}</span>
          <select
            [attr.aria-label]="i18n.t('sortLabel')"
            [value]="sortOrder()"
            (change)="onSortChange($event)"
          >
            <option value="recommended">{{ i18n.t('sortRecommended') }}</option>
            <option value="name-asc">{{ i18n.t('sortNameAsc') }}</option>
            <option value="name-desc">{{ i18n.t('sortNameDesc') }}</option>
          </select>
        </label>
        <button class="text-button" type="button" (click)="clearFilters()">
          {{ i18n.t('clearFilters') }}
        </button>
      </div>

      @if (showDestinations()) {
        <div class="section-heading">
          <h2>{{ i18n.t('navDestinations') }}</h2>
          <span>{{ i18n.digits(filteredDestinations().length) }}</span>
        </div>
        @if (!isFixture && !apiConfigured) {
          <ctb-empty-state
            [title]="i18n.t('pageUnavailable')"
            [body]="i18n.t('catalogUnavailable')"
          />
        } @else if (!isFixture && catalog.destinations().status === 'loading') {
          <ctb-loading-skeleton />
        } @else if (!isFixture && catalog.destinations().status === 'error') {
          <div class="catalog-error" role="alert">
            <p>{{ i18n.t('catalogLoadError') }}</p>
            <button type="button" (click)="catalog.retryDestinations()">
              {{ i18n.t('catalogRetry') }}
            </button>
          </div>
        } @else if (visibleDestinations().length > 0) {
          <div class="card-grid">
            @for (destination of visibleDestinations(); track destination.slug) {
              <ctb-destination-card [destination]="destination" />
            }
          </div>
        } @else if (!isFixture && catalog.destinations().status === 'empty') {
          <ctb-empty-state
            [title]="i18n.t('catalogEmptyTitle')"
            [body]="i18n.t('catalogEmptyBody')"
          />
        } @else if (
          catalogType === 'destinations' ||
          (catalogType === 'all' && isFixture && visibleTrips().length === 0)
        ) {
          <ctb-empty-state [title]="i18n.t('noResultsTitle')" [body]="i18n.t('noResultsBody')" />
        }
      }

      @if (showTrips()) {
        <div class="section-heading trip-heading">
          <h2>{{ i18n.t('navPackages') }}</h2>
          <span>{{ i18n.digits(filteredTrips().length) }}</span>
        </div>
        @if (!isFixture && !apiConfigured) {
          <ctb-empty-state
            [title]="i18n.t('pageUnavailable')"
            [body]="i18n.t('catalogUnavailable')"
          />
        } @else if (!isFixture && catalog.trips().status === 'loading') {
          <ctb-loading-skeleton />
        } @else if (!isFixture && catalog.trips().status === 'error') {
          <div class="catalog-error" role="alert">
            <p>{{ i18n.t('catalogLoadError') }}</p>
            <button type="button" (click)="catalog.retryTrips()">
              {{ i18n.t('catalogRetry') }}
            </button>
          </div>
        } @else if (visibleTrips().length > 0) {
          <div class="card-grid">
            @for (trip of visibleTrips(); track trip.slug) {
              <ctb-trip-card [trip]="trip" />
            }
          </div>
        } @else if (!isFixture && catalog.trips().status === 'empty') {
          <ctb-empty-state
            [title]="i18n.t('catalogEmptyTitle')"
            [body]="i18n.t('catalogEmptyBody')"
          />
        } @else if (
          catalogType === 'packages' ||
          (catalogType === 'all' && isFixture && visibleDestinations().length === 0)
        ) {
          <ctb-empty-state [title]="i18n.t('noResultsTitle')" [body]="i18n.t('noResultsBody')" />
        }
      }

      <ctb-pagination [page]="page()" [pageCount]="pageCount()" (pageChange)="setPage($event)" />
    </section>
  `,
  styles: [
    `
      .public-page {
        padding: 36px 0 12px;
      }
      .page-heading {
        max-width: 760px;
        padding: 8px 0 28px;
      }
      .eyebrow {
        color: var(--color-accent-text);
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.16em;
      }
      h1 {
        margin: 16px 0 12px;
        font-size: clamp(38px, 6vw, 68px);
        line-height: 1.02;
        letter-spacing: -0.065em;
      }
      .page-heading > p:last-child {
        color: var(--color-muted);
        font-size: 13px;
        line-height: 1.8;
      }
      .preview-banner {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 12px 0 24px;
        padding: 13px 15px;
        border: 1px solid var(--color-border);
        background: var(--color-surface);
        color: var(--color-muted);
        font-size: 10px;
        line-height: 1.7;
      }
      .catalog-error {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin: 20px 0;
        padding: 16px;
        border: 1px solid var(--color-danger-border);
        background: var(--color-danger-bg);
        color: var(--color-danger);
        font-size: 11px;
        line-height: 1.7;
      }
      .catalog-error p {
        margin: 0;
      }
      .catalog-error button {
        min-height: 38px;
        padding: 0 12px;
        border: 1px solid var(--color-danger-border);
        background: transparent;
        color: var(--color-danger);
        font: inherit;
        cursor: pointer;
      }
      .catalog-controls {
        display: flex;
        align-items: end;
        flex-wrap: wrap;
        gap: 14px;
        margin: 20px 0 30px;
        padding: 18px 0;
        border-top: 1px solid var(--color-border);
        border-bottom: 1px solid var(--color-border);
      }
      label {
        display: grid;
        min-width: 190px;
        flex: 1;
        gap: 7px;
        color: var(--color-muted);
        font-size: 10px;
      }
      input,
      select {
        width: 100%;
        min-height: 40px;
        padding: 9px 11px;
        border: 1px solid var(--color-border);
        border-radius: 0;
        background: var(--color-raised);
        color: var(--color-text);
        font: inherit;
        font-size: 12px;
      }
      .text-button {
        min-height: 40px;
        padding: 0 12px;
        border: 1px solid var(--color-border);
        background: transparent;
        color: var(--color-text);
        font: inherit;
        font-size: 10px;
        cursor: pointer;
      }
      .section-heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 30px 0 14px;
      }
      .section-heading h2 {
        margin: 0;
        font-size: 22px;
        letter-spacing: -0.04em;
      }
      .section-heading span {
        color: var(--color-subtle);
        font-size: 10px;
      }
      .trip-heading {
        margin-top: 54px;
      }
      .card-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }
      @media (max-width: 900px) {
        .card-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (max-width: 620px) {
        .public-page {
          padding-top: 24px;
        }
        .card-grid {
          grid-template-columns: 1fr;
        }
        .catalog-controls {
          align-items: stretch;
        }
        label {
          min-width: 100%;
        }
        .text-button {
          width: 100%;
        }
      }

      .page-heading {
        padding: 18px 0 34px;
      }
      .page-heading h1 {
        max-width: 820px;
        font-weight: 650;
      }
      .catalog-controls {
        align-items: end;
        gap: 16px;
        padding: 20px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-panel);
        background: var(--color-surface);
      }
      .catalog-controls label {
        gap: 8px;
      }
      .catalog-controls input,
      .catalog-controls select {
        min-height: 46px;
        border-radius: var(--radius-control);
        background: var(--color-raised);
      }
      .catalog-controls .text-button {
        min-height: 46px;
        border-radius: var(--radius-control);
      }
      .card-grid {
        gap: 20px;
      }
      .section-heading {
        margin-top: 38px;
      }
      @media (max-width: 620px) {
        .catalog-controls {
          padding: 14px;
          border-radius: var(--radius-card);
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicCatalogPage implements OnChanges, OnInit, OnDestroy {
  @Input() catalogType: CatalogType = 'destinations';
  @Input() q = '';

  protected readonly i18n = inject(LocalizationService);
  protected readonly catalog = inject(ExistingCatalogFacade);
  protected readonly apiConfigured = inject(API_BASE_URL).trim().length > 0;
  protected readonly isFixture = environment.developmentFixtures && !this.apiConfigured;
  protected readonly searchQuery = signal('');
  protected readonly category = signal('all');
  protected readonly sortOrder = signal<'recommended' | 'name-asc' | 'name-desc'>('recommended');
  protected readonly page = signal(1);
  private readonly pageSize = 6;

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: this.i18n.t('navHome'), link: '/' },
    {
      label:
        this.catalogType === 'packages'
          ? this.i18n.t('navPackages')
          : this.catalogType === 'all'
            ? this.i18n.t('searchTitle')
            : this.i18n.t('navDestinations'),
    },
  ]);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['q']) {
      this.searchQuery.set(this.q ?? '');
      this.page.set(1);
    }
  }

  ngOnInit(): void {
    if (!this.isFixture && this.apiConfigured) {
      if (this.showDestinations()) this.catalog.loadDestinations();
      if (this.showTrips()) this.catalog.loadTrips();
    }
  }

  ngOnDestroy(): void {
    if (!this.isFixture && this.apiConfigured) {
      this.catalog.cancelDestinations();
      this.catalog.cancelTrips();
    }
  }

  private destinationPreview(item: CatalogDestination): DestinationPreview {
    return {
      slug: item.slug,
      name: item.name,
      nameKm: item.nameKm ?? item.name,
      province: item.province,
      provinceKm: item.province,
      category: item.category,
      summary: item.summary,
      summaryKm: item.summary,
      imageUrl: item.imageAsset?.startsWith('https://') ? item.imageAsset : '',
      highlights: [...item.highlights],
      highlightsKm: [...item.highlights],
    };
  }

  private tripPreview(item: CatalogTrip): TripPreview {
    const duration = item.durationLabel ?? `${item.durationDays} days`;
    return {
      slug: item.slug,
      title: item.title,
      titleKm: item.title,
      destinationSlug: item.destinationSlug,
      duration,
      durationKm: duration,
      summary: item.summary,
      summaryKm: item.summary,
      imageUrl: item.imageAsset?.startsWith('https://') ? item.imageAsset : '',
    };
  }

  protected readonly title = computed(() => {
    if (this.catalogType === 'packages') return this.i18n.t('packagesTitle');
    if (this.catalogType === 'all') return this.i18n.t('searchTitle');
    return this.i18n.t('destinationsTitle');
  });

  protected readonly intro = computed(() => {
    if (this.catalogType === 'packages') return this.i18n.t('packagesIntro');
    if (this.catalogType === 'all') return this.i18n.t('searchIntro');
    return this.i18n.t('destinationsIntro');
  });

  protected readonly showDestinations = computed(() => this.catalogType !== 'packages');
  protected readonly showTrips = computed(() => this.catalogType !== 'destinations');

  protected readonly filteredDestinations = computed<readonly DestinationPreview[]>(() => {
    const source = this.isFixture
      ? DESTINATIONS
      : this.catalog.destinations().data.map((item) => this.destinationPreview(item));
    const query = this.searchQuery().trim().toLocaleLowerCase();
    const filtered = source.filter((item) => {
      const categoryMatches = this.category() === 'all' || item.category === this.category();
      const text = [item.name, item.nameKm, item.province, item.provinceKm, item.summary]
        .join(' ')
        .toLocaleLowerCase();
      return categoryMatches && (!query || text.includes(query));
    });
    return this.sortItems(filtered, (item) => item.name);
  });

  protected readonly filteredTrips = computed<readonly TripPreview[]>(() => {
    const source = this.isFixture
      ? TRIPS
      : this.catalog.trips().data.map((item) => this.tripPreview(item));
    const query = this.searchQuery().trim().toLocaleLowerCase();
    const filtered = source.filter((item) => {
      const text = [item.title, item.titleKm, item.summary, item.summaryKm]
        .join(' ')
        .toLocaleLowerCase();
      return !query || text.includes(query);
    });
    return this.sortItems(filtered, (item) => item.title);
  });

  protected readonly pageCount = computed(() => {
    const destinationCount = this.showDestinations() ? this.filteredDestinations().length : 0;
    const tripCount = this.showTrips() ? this.filteredTrips().length : 0;
    return Math.max(1, Math.ceil(Math.max(destinationCount, tripCount) / this.pageSize));
  });

  protected readonly visibleDestinations = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredDestinations().slice(start, start + this.pageSize);
  });

  protected readonly visibleTrips = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredTrips().slice(start, start + this.pageSize);
  });

  protected onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected onCategoryChange(event: Event): void {
    this.category.set((event.target as HTMLSelectElement).value);
    this.page.set(1);
  }

  protected onSortChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'recommended' || value === 'name-asc' || value === 'name-desc') {
      this.sortOrder.set(value);
      this.page.set(1);
    }
  }

  private sortItems<T>(items: readonly T[], getName: (item: T) => string): readonly T[] {
    const order = this.sortOrder();
    if (order === 'recommended') return items;
    return [...items].sort((a, b) => {
      const comparison = getName(a).localeCompare(getName(b));
      return order === 'name-desc' ? -comparison : comparison;
    });
  }

  protected clearFilters(): void {
    this.searchQuery.set('');
    this.category.set('all');
    this.sortOrder.set('recommended');
    this.page.set(1);
  }

  protected setPage(page: number): void {
    this.page.set(page);
  }
}

@Component({
  selector: 'ctb-destination-detail-page',
  standalone: true,
  imports: [RouterLink, BreadcrumbsComponent, EmptyStateComponent, LoadingSkeletonComponent],
  template: `
    <section class="public-page">
      <ctb-breadcrumbs [items]="breadcrumbs()" />
      @if (destination(); as item) {
        <div class="detail-layout">
          <div class="detail-image">
            @if (item.imageUrl && !imageFailed) {
              <img
                [src]="item.imageUrl"
                [alt]="i18n.locale() === 'km' ? item.nameKm : item.name"
                (error)="imageFailed = true"
              />
            } @else {
              <div class="image-fallback">{{ i18n.t('imageFallbackDestination') }}</div>
            }
          </div>
          <div class="detail-copy">
            <p class="eyebrow">{{ i18n.locale() === 'km' ? item.provinceKm : item.province }}</p>
            <h1>{{ i18n.locale() === 'km' ? item.nameKm : item.name }}</h1>
            <p class="description">{{ i18n.locale() === 'km' ? item.summaryKm : item.summary }}</p>
            <h2>{{ i18n.t('highlights') }}</h2>
            <ul>
              @for (
                highlight of i18n.locale() === 'km' ? item.highlightsKm : item.highlights;
                track highlight
              ) {
                <li>{{ highlight }}</li>
              }
            </ul>
            <a class="primary-link" routerLink="/tour-packages"
              >{{ i18n.t('viewPackages') }} <span aria-hidden="true">→</span></a
            >
            @if (sessions.hasValidSession()) {
              <button
                class="save-button"
                type="button"
                [disabled]="saving()"
                (click)="saveDestination(item.slug)"
              >
                {{
                  saving()
                    ? i18n.locale() === 'km'
                      ? 'កំពុងរក្សាទុក...'
                      : 'Saving...'
                    : i18n.locale() === 'km'
                      ? 'រក្សាទុកគោលដៅ'
                      : 'Save destination'
                }}
              </button>
            } @else {
              <a
                class="save-link"
                routerLink="/auth/sign-in"
                [queryParams]="{ returnUrl: '/destinations/' + item.slug }"
              >
                {{ i18n.locale() === 'km' ? 'ចូលគណនីដើម្បីរក្សាទុក' : 'Sign in to save' }}
              </a>
            }
            @if (saveMessage()) {
              <p class="save-message" role="status">{{ saveMessage() }}</p>
            }
            @if (saveError()) {
              <p class="save-error" role="alert">{{ saveError() }}</p>
            }
          </div>
        </div>
      } @else if (!isFixture && apiConfigured && catalog.destinations().status === 'loading') {
        <ctb-loading-skeleton />
      } @else if (!isFixture && apiConfigured && catalog.destinations().status === 'error') {
        <div class="catalog-error" role="alert">
          <p>{{ i18n.t('catalogLoadError') }}</p>
          <button type="button" (click)="retryCatalog()">{{ i18n.t('catalogRetry') }}</button>
        </div>
      } @else {
        <ctb-empty-state
          [title]="i18n.t('pageUnavailable')"
          [body]="apiConfigured ? i18n.t('pageUnavailableBody') : i18n.t('catalogUnavailable')"
        />
      }
    </section>
  `,
  styles: [
    `
      .public-page {
        padding: 36px 0 12px;
      }
      .catalog-error {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin: 20px 0;
        padding: 16px;
        border: 1px solid var(--color-danger-border);
        background: var(--color-danger-bg);
        color: var(--color-danger);
        font-size: 11px;
        line-height: 1.7;
      }
      .catalog-error p {
        margin: 0;
      }
      .catalog-error button {
        min-height: 38px;
        padding: 0 12px;
        border: 1px solid var(--color-danger-border);
        background: transparent;
        color: var(--color-danger);
        font: inherit;
        cursor: pointer;
      }
      .detail-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.1fr) minmax(280px, 0.9fr);
        gap: clamp(28px, 5vw, 72px);
        align-items: center;
      }
      .detail-image {
        min-height: 420px;
        background: var(--color-surface);
      }
      img {
        display: block;
        width: 100%;
        height: 100%;
        min-height: 420px;
        object-fit: cover;
      }
      .image-fallback {
        display: grid;
        min-height: 420px;
        place-items: center;
        color: var(--color-subtle);
        letter-spacing: 0.2em;
      }
      .eyebrow {
        color: var(--color-accent-text);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.15em;
      }
      h1 {
        margin: 16px 0;
        font-size: clamp(38px, 5vw, 64px);
        line-height: 1.02;
        letter-spacing: -0.06em;
      }
      .description {
        color: var(--color-muted);
        font-size: 14px;
        line-height: 1.9;
      }
      h2 {
        margin: 28px 0 12px;
        font-size: 17px;
      }
      ul {
        padding-left: 18px;
        color: var(--color-muted);
        font-size: 12px;
        line-height: 2;
      }
      .save-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 42px;
        margin: 12px 0 0 8px;
        padding: 11px 14px;
        border: 1px solid var(--color-border);
        background: transparent;
        color: var(--color-text);
        font: inherit;
        font-size: 11px;
        cursor: pointer;
      }
      .save-button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      .save-link {
        display: inline-block;
        margin: 12px 0 0 8px;
        color: var(--color-accent-text);
        font-size: 11px;
      }
      .save-message,
      .save-error {
        font-size: 11px;
        line-height: 1.6;
      }
      .save-message {
        color: var(--color-success, #16803c);
      }
      .save-error {
        color: var(--color-danger, #b42318);
      }
      .primary-link {
        display: inline-flex;
        gap: 14px;
        margin-top: 20px;
        padding: 13px 15px;
        background: var(--color-accent);
        color: var(--color-accent-contrast);
        font-size: 11px;
        font-weight: 650;
        text-decoration: none;
      }
      @media (max-width: 760px) {
        .public-page {
          padding-top: 24px;
        }
        .detail-layout {
          grid-template-columns: 1fr;
        }
        .detail-image,
        img,
        .image-fallback {
          min-height: 280px;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DestinationDetailPage implements OnChanges, OnInit, OnDestroy {
  protected readonly sessions = inject(AuthSessionStore);
  private readonly portalApi = inject(PortalApiService);
  protected readonly saving = signal(false);
  protected readonly saveMessage = signal('');
  protected readonly saveError = signal('');

  @Input() slug = '';
  private readonly slugState = signal('');
  protected readonly i18n = inject(LocalizationService);
  protected readonly catalog = inject(ExistingCatalogFacade);
  protected readonly apiConfigured = inject(API_BASE_URL).trim().length > 0;
  protected readonly isFixture = environment.developmentFixtures && !this.apiConfigured;
  protected imageFailed = false;
  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: this.i18n.t('navHome'), link: '/' },
    { label: this.i18n.t('navDestinations'), link: '/destinations' },
    { label: this.i18n.t('destinationDetail') },
  ]);
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['slug']) {
      this.slugState.set(this.slug);
      this.imageFailed = false;
    }
  }
  ngOnInit(): void {
    if (!this.isFixture && this.apiConfigured) this.catalog.loadDestinations();
  }
  ngOnDestroy(): void {
    if (!this.isFixture && this.apiConfigured) this.catalog.cancelDestinations();
  }
  protected retryCatalog(): void {
    this.catalog.retryDestinations();
  }
  protected saveDestination(slug: string): void {
    if (!this.sessions.hasValidSession() || this.saving()) return;
    this.saveError.set('');
    this.saveMessage.set('');
    this.saving.set(true);
    this.portalApi
      .addFavorite({ destination_id: slug })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () =>
          this.saveMessage.set(
            this.i18n.locale() === 'km' ? 'បានរក្សាទុកគោលដៅ។' : 'Destination saved to your account.',
          ),
        error: () =>
          this.saveError.set(
            this.i18n.locale() === 'km'
              ? 'មិនអាចរក្សាទុកគោលដៅបានទេ។ វាអាចមានក្នុងបញ្ជីរួចហើយ។'
              : 'Could not save this destination. It may already be saved.',
          ),
      });
  }

  protected readonly destination = computed<DestinationPreview | null>(() => {
    if (this.isFixture) {
      return DESTINATIONS.find((item) => item.slug === this.slugState()) ?? null;
    }
    const item = this.catalog.destinations().data.find((entry) => entry.slug === this.slugState());
    return item
      ? {
          slug: item.slug,
          name: item.name,
          nameKm: item.nameKm ?? item.name,
          province: item.province,
          provinceKm: item.province,
          category: item.category,
          summary: item.summary,
          summaryKm: item.summary,
          imageUrl: item.imageAsset?.startsWith('https://') ? item.imageAsset : '',
          highlights: [...item.highlights],
          highlightsKm: [...item.highlights],
        }
      : null;
  });
}

@Component({
  selector: 'ctb-trip-detail-page',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    BreadcrumbsComponent,
    EmptyStateComponent,
    LoadingSkeletonComponent,
  ],
  template: `
    <section class="public-page">
      <ctb-breadcrumbs [items]="breadcrumbs()" />
      @if (trip(); as item) {
        <div class="detail-layout">
          <div class="detail-image">
            @if (item.imageUrl && !imageFailed) {
              <img
                [src]="item.imageUrl"
                [alt]="i18n.locale() === 'km' ? item.titleKm : item.title"
                (error)="imageFailed = true"
              />
            } @else {
              <div class="image-fallback">{{ i18n.t('imageFallbackTrip') }}</div>
            }
          </div>
          <div class="detail-copy">
            <p class="eyebrow">
              {{ i18n.t('tripDuration') }} ·
              {{ i18n.locale() === 'km' ? item.durationKm : item.duration }}
            </p>
            <h1>{{ i18n.locale() === 'km' ? item.titleKm : item.title }}</h1>
            <p class="description">{{ i18n.locale() === 'km' ? item.summaryKm : item.summary }}</p>
            <div class="price-note">
              @if (item.pricePerPerson !== undefined && item.currency) {
                {{ item.currency }} {{ item.pricePerPerson }}
                {{ i18n.locale() === 'km' ? 'ក្នុងម្នាក់' : 'per traveller' }}
              } @else {
                {{ i18n.t('pricePending') }}
              }
            </div>
            <h2>{{ i18n.t('itinerary') }}</h2>
            <p class="description">{{ i18n.t('previewNotice') }}</p>
            <a class="primary-link" routerLink="/tour-packages"
              >{{ i18n.t('backToPackages') }} <span aria-hidden="true">→</span></a
            >
            @if (sessions.hasValidSession()) {
              @if (
                item.pricePerPerson !== undefined && item.currency === 'USD' && item.maxGroupSize
              ) {
                <section class="booking-panel" aria-labelledby="booking-heading">
                  <h2 id="booking-heading">
                    {{ i18n.locale() === 'km' ? 'ស្នើសុំការកក់' : 'Request this trip' }}
                  </h2>
                  <p class="booking-note">
                    {{
                      i18n.locale() === 'km'
                        ? 'នេះជាសំណើកក់ មិនមែនជាការបញ្ជាក់កៅអី ឬការទូទាត់ទេ។'
                        : 'This submits a booking request only; it does not confirm availability or payment.'
                    }}
                  </p>
                  <form
                    class="booking-form"
                    [formGroup]="bookingForm"
                    (ngSubmit)="submitBooking(item)"
                  >
                    <label>
                      {{ i18n.locale() === 'km' ? 'កាលបរិច្ឆេទចេញដំណើរ' : 'Departure date' }}
                      <input
                        type="date"
                        formControlName="departureDate"
                        [min]="minDepartureDate"
                        required
                      />
                    </label>
                    <label>
                      {{ i18n.locale() === 'km' ? 'ចំនួនអ្នកដំណើរ' : 'Travellers' }}
                      <input
                        type="number"
                        formControlName="travellers"
                        min="1"
                        [max]="item.maxGroupSize"
                        required
                      />
                    </label>
                    <label>
                      {{ i18n.locale() === 'km' ? 'ឈ្មោះពេញ' : 'Full name' }}
                      <input
                        type="text"
                        formControlName="fullName"
                        autocomplete="name"
                        maxlength="120"
                        required
                      />
                    </label>
                    <label>
                      {{ i18n.locale() === 'km' ? 'អ៊ីមែល' : 'Email' }}
                      <input
                        type="email"
                        formControlName="email"
                        autocomplete="email"
                        maxlength="254"
                        required
                      />
                    </label>
                    <label>
                      {{ i18n.locale() === 'km' ? 'លេខទូរស័ព្ទ' : 'Phone' }}
                      <input
                        type="tel"
                        formControlName="phone"
                        autocomplete="tel"
                        maxlength="32"
                        required
                      />
                    </label>
                    <label>
                      {{
                        i18n.locale() === 'km' ? 'សំណើពិសេស (ជាជម្រើស)' : 'Special requests (optional)'
                      }}
                      <textarea formControlName="notes" maxlength="300" rows="3"></textarea>
                    </label>
                    @if (bookingError()) {
                      <p class="booking-error" role="alert">{{ bookingError() }}</p>
                    }
                    @if (bookingSuccess()) {
                      <p class="booking-success" role="status">{{ bookingSuccess() }}</p>
                      @if (createdBookingId()) {
                        <a routerLink="/account/bookings">{{
                          i18n.locale() === 'km' ? 'មើលការកក់របស់ខ្ញុំ' : 'View my bookings'
                        }}</a>
                      }
                    }
                    <button
                      class="booking-submit"
                      type="submit"
                      [disabled]="bookingPending() || bookingForm.invalid"
                    >
                      {{
                        bookingPending()
                          ? i18n.locale() === 'km'
                            ? 'កំពុងផ្ញើ...'
                            : 'Submitting...'
                          : i18n.locale() === 'km'
                            ? 'ផ្ញើសំណើកក់'
                            : 'Submit booking request'
                      }}
                    </button>
                  </form>
                </section>
              } @else {
                <p class="booking-note">
                  {{
                    i18n.locale() === 'km'
                      ? 'ការកក់តាមអ៊ីនធឺណិតមិនទាន់មានសម្រាប់ដំណើរកម្សាន្តនេះទេ។'
                      : 'Online booking is not available for this listing yet.'
                  }}
                </p>
              }
            } @else {
              <a
                class="booking-signin"
                routerLink="/auth/sign-in"
                [queryParams]="{ returnUrl: '/trips/' + item.slug }"
              >
                {{ i18n.locale() === 'km' ? 'ចូលគណនីដើម្បីកក់' : 'Sign in to request this trip' }}
              </a>
            }
            @if (sessions.hasValidSession()) {
              <button
                class="save-button"
                type="button"
                [disabled]="saving()"
                (click)="saveTrip(item.slug)"
              >
                {{
                  saving()
                    ? i18n.locale() === 'km'
                      ? 'កំពុងរក្សាទុក...'
                      : 'Saving...'
                    : i18n.locale() === 'km'
                      ? 'រក្សាទុកដំណើរកម្សាន្ត'
                      : 'Save trip'
                }}
              </button>
            } @else {
              <a
                class="save-link"
                routerLink="/auth/sign-in"
                [queryParams]="{ returnUrl: '/trips/' + item.slug }"
              >
                {{ i18n.locale() === 'km' ? 'ចូលគណនីដើម្បីរក្សាទុក' : 'Sign in to save' }}
              </a>
            }
            @if (saveMessage()) {
              <p class="save-message" role="status">{{ saveMessage() }}</p>
            }
            @if (saveError()) {
              <p class="save-error" role="alert">{{ saveError() }}</p>
            }
          </div>
        </div>
      } @else if (!isFixture && apiConfigured && catalog.trips().status === 'loading') {
        <ctb-loading-skeleton />
      } @else if (!isFixture && apiConfigured && catalog.trips().status === 'error') {
        <div class="catalog-error" role="alert">
          <p>{{ i18n.t('catalogLoadError') }}</p>
          <button type="button" (click)="retryCatalog()">{{ i18n.t('catalogRetry') }}</button>
        </div>
      } @else {
        <ctb-empty-state
          [headingLevel]="1"
          [title]="i18n.t('pageUnavailable')"
          [body]="apiConfigured ? i18n.t('pageUnavailableBody') : i18n.t('catalogUnavailable')"
        />
      }
    </section>
  `,
  styles: [
    `
      .public-page {
        padding: 36px 0 12px;
      }
      .detail-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.1fr) minmax(280px, 0.9fr);
        gap: clamp(28px, 5vw, 72px);
        align-items: center;
      }
      .detail-image {
        min-height: 420px;
        background: var(--color-surface);
      }
      img {
        display: block;
        width: 100%;
        height: 100%;
        min-height: 420px;
        object-fit: cover;
      }
      .image-fallback {
        display: grid;
        min-height: 420px;
        place-items: center;
        color: var(--color-subtle);
        letter-spacing: 0.2em;
      }
      .eyebrow {
        color: var(--color-accent-text);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.15em;
      }
      h1 {
        margin: 16px 0;
        font-size: clamp(38px, 5vw, 64px);
        line-height: 1.02;
        letter-spacing: -0.06em;
      }
      .description {
        color: var(--color-muted);
        font-size: 14px;
        line-height: 1.9;
      }
      h2 {
        margin: 28px 0 12px;
        font-size: 17px;
      }
      .price-note {
        display: inline-block;
        margin-top: 12px;
        padding: 10px 12px;
        border: 1px solid var(--color-border);
        color: var(--color-muted);
        font-size: 11px;
      }
      .booking-panel {
        margin-top: 24px;
        padding: 20px;
        border: 1px solid var(--color-border);
        background: var(--color-surface);
      }
      .booking-panel h2 {
        margin: 0 0 8px;
        font-size: 18px;
      }
      .booking-note {
        color: var(--color-text-muted);
        font-size: 12px;
        line-height: 1.6;
      }
      .booking-form {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .booking-form label {
        display: grid;
        gap: 6px;
        color: var(--color-text-secondary);
        font-size: 11px;
      }
      .booking-form input,
      .booking-form textarea {
        width: 100%;
        min-width: 0;
        padding: 10px 11px;
        border: 1px solid var(--color-border);
        border-radius: 0;
        background: var(--color-background);
        color: var(--color-text);
        font: inherit;
        font-size: 12px;
      }
      .booking-form label:nth-of-type(6),
      .booking-form .booking-error,
      .booking-form .booking-success,
      .booking-form .booking-submit {
        grid-column: 1 / -1;
      }
      .booking-error {
        color: var(--color-danger, #b42318);
        font-size: 12px;
      }
      .booking-success {
        color: var(--color-success, #16803c);
        font-size: 12px;
      }
      .booking-submit {
        min-height: 42px;
        padding: 10px 14px;
        border: 1px solid var(--color-accent);
        background: var(--color-accent);
        color: white;
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }
      .booking-submit:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      .booking-signin {
        display: inline-block;
        margin-top: 16px;
        color: var(--color-accent-text);
        font-size: 12px;
      }
      @media (max-width: 560px) {
        .booking-form {
          grid-template-columns: 1fr;
        }
      }
      .save-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 42px;
        margin: 12px 0 0 8px;
        padding: 11px 14px;
        border: 1px solid var(--color-border);
        background: transparent;
        color: var(--color-text);
        font: inherit;
        font-size: 11px;
        cursor: pointer;
      }
      .save-button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      .save-link {
        display: inline-block;
        margin: 12px 0 0 8px;
        color: var(--color-accent-text);
        font-size: 11px;
      }
      .save-message,
      .save-error {
        font-size: 11px;
        line-height: 1.6;
      }
      .save-message {
        color: var(--color-success, #16803c);
      }
      .save-error {
        color: var(--color-danger, #b42318);
      }
      .primary-link {
        display: inline-flex;
        gap: 14px;
        margin-top: 20px;
        padding: 13px 15px;
        background: var(--color-accent);
        color: var(--color-accent-contrast);
        font-size: 11px;
        font-weight: 650;
        text-decoration: none;
      }
      @media (max-width: 760px) {
        .public-page {
          padding-top: 24px;
        }
        .detail-layout {
          grid-template-columns: 1fr;
        }
        .detail-image,
        img,
        .image-fallback {
          min-height: 280px;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TripDetailPage implements OnChanges, OnInit, OnDestroy {
  protected readonly sessions = inject(AuthSessionStore);
  private readonly portalApi = inject(PortalApiService);
  protected readonly saving = signal(false);
  protected readonly saveMessage = signal('');
  protected readonly saveError = signal('');

  protected readonly minDepartureDate = this.getMinDepartureDate();
  protected readonly bookingPending = signal(false);
  protected readonly bookingError = signal('');
  protected readonly bookingSuccess = signal('');
  protected readonly createdBookingId = signal('');
  protected readonly bookingForm = new FormGroup({
    departureDate: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    travellers: new FormControl(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)],
    }),
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(254)],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^[+0-9 ()-]{7,32}$/)],
    }),
    notes: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(300)] }),
  });

  @Input() slug = '';
  private readonly slugState = signal('');
  protected readonly i18n = inject(LocalizationService);
  protected readonly catalog = inject(ExistingCatalogFacade);
  protected readonly apiConfigured = inject(API_BASE_URL).trim().length > 0;
  protected readonly isFixture = environment.developmentFixtures && !this.apiConfigured;
  protected imageFailed = false;
  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: this.i18n.t('navHome'), link: '/' },
    { label: this.i18n.t('navPackages'), link: '/tour-packages' },
    { label: this.i18n.t('tripDetail') },
  ]);
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['slug']) {
      this.slugState.set(this.slug);
      this.imageFailed = false;
    }
  }
  ngOnInit(): void {
    if (!this.isFixture && this.apiConfigured) this.catalog.loadTrips();
  }
  ngOnDestroy(): void {
    if (!this.isFixture && this.apiConfigured) this.catalog.cancelTrips();
  }
  protected retryCatalog(): void {
    this.catalog.retryTrips();
  }
  private getMinDepartureDate(): string {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Phnom_Penh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return new Date(
      Date.UTC(Number(values['year']), Number(values['month']) - 1, Number(values['day']) + 1),
    )
      .toISOString()
      .slice(0, 10);
  }

  protected submitBooking(item: TripPreview): void {
    this.bookingError.set('');
    this.bookingSuccess.set('');
    this.createdBookingId.set('');
    this.bookingForm.markAllAsTouched();
    if (!this.sessions.hasValidSession() || this.bookingPending() || this.bookingForm.invalid)
      return;
    if (
      item.currency !== 'USD' ||
      item.pricePerPerson === undefined ||
      !Number.isInteger(item.pricePerPerson) ||
      !item.maxGroupSize
    ) {
      this.bookingError.set(
        this.i18n.locale() === 'km'
          ? 'ព័ត៌មានតម្លៃ ឬក្រុមមិនត្រឹមត្រូវទេ។'
          : 'This trip does not have a valid online booking price.',
      );
      return;
    }
    const values = this.bookingForm.getRawValue();
    if (values.departureDate < this.minDepartureDate || values.travellers > item.maxGroupSize) {
      this.bookingError.set(
        this.i18n.locale() === 'km'
          ? 'សូមពិនិត្យកាលបរិច្ឆេទ និងចំនួនអ្នកដំណើរ។'
          : 'Choose a future departure date and a valid traveller count.',
      );
      return;
    }
    if (item.departureWeekdays?.length) {
      const [year, month, day] = values.departureDate.split('-').map(Number);
      const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay() || 7;
      if (!item.departureWeekdays.includes(weekday)) {
        this.bookingError.set(
          this.i18n.locale() === 'km'
            ? 'កាលបរិច្ឆេទនេះមិនមែនជាថ្ងៃចេញដំណើរដែលបានកំណត់ទេ។'
            : 'This date is not one of the published departure weekdays.',
        );
        return;
      }
    }
    const request: BookingRequestInput = {
      p_trip: item.slug,
      p_date: values.departureDate,
      p_count: values.travellers,
      p_price: item.pricePerPerson,
      p_name: values.fullName.trim(),
      p_email: values.email.trim(),
      p_phone: values.phone.trim(),
      p_notes: values.notes.trim(),
    };
    this.bookingPending.set(true);
    this.portalApi
      .requestBooking(request)
      .pipe(finalize(() => this.bookingPending.set(false)))
      .subscribe({
        next: (booking: ExistingBookingRequestDto) => {
          this.createdBookingId.set(booking.id);
          this.bookingSuccess.set(
            this.i18n.locale() === 'km'
              ? 'បានទទួលសំណើកក់របស់អ្នក។ សូមពិនិត្យស្ថានភាពនៅក្នុងគណនី។'
              : 'Your booking request was submitted. Check its status in your account.',
          );
        },
        error: () => {
          this.bookingError.set(
            this.i18n.locale() === 'km'
              ? 'មិនអាចផ្ញើសំណើកក់បានទេ។ សូមពិនិត្យព័ត៌មាន ហើយសាកល្បងម្ដងទៀត។'
              : 'We could not submit this booking request. Check the details and try again.',
          );
        },
      });
  }

  protected saveTrip(slug: string): void {
    if (!this.sessions.hasValidSession() || this.saving()) return;
    this.saveError.set('');
    this.saveMessage.set('');
    this.saving.set(true);
    this.portalApi
      .addFavorite({ trip_id: slug })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () =>
          this.saveMessage.set(
            this.i18n.locale() === 'km' ? 'បានរក្សាទុកដំណើរកម្សាន្ត។' : 'Trip saved to your account.',
          ),
        error: () =>
          this.saveError.set(
            this.i18n.locale() === 'km'
              ? 'មិនអាចរក្សាទុកដំណើរកម្សាន្តបានទេ។ វាអាចមានក្នុងបញ្ជីរួចហើយ។'
              : 'Could not save this trip. It may already be saved.',
          ),
      });
  }

  protected readonly trip = computed<TripPreview | null>(() => {
    if (this.isFixture) {
      return TRIPS.find((item) => item.slug === this.slugState()) ?? null;
    }
    const item = this.catalog.trips().data.find((entry) => entry.slug === this.slugState());
    if (!item) return null;
    const duration = item.durationLabel ?? `${item.durationDays} days`;
    return {
      slug: item.slug,
      title: item.title,
      titleKm: item.title,
      destinationSlug: item.destinationSlug,
      duration,
      durationKm: duration,
      summary: item.summary,
      summaryKm: item.summary,
      imageUrl: item.imageAsset?.startsWith('https://') ? item.imageAsset : '',
      pricePerPerson: item.pricePerPerson,
      currency: item.currency,
      maxGroupSize: item.maxGroupSize,
      departureWeekdays: item.departureWeekdays,
    };
  });
}

@Component({
  selector: 'ctb-public-content-page',
  standalone: true,
  imports: [BreadcrumbsComponent, EmptyStateComponent],
  template: `
    <section class="public-page content-page">
      <ctb-breadcrumbs [items]="breadcrumbs()" />
      <p class="eyebrow">{{ i18n.t('brandName') }}</p>
      <h1>{{ title() }}</h1>
      <p class="intro">{{ intro() }}</p>

      @if (pageKey === 'about') {
        <div class="content-block">
          <p>{{ i18n.t('aboutBody') }}</p>
        </div>
      } @else if (pageKey === 'contact') {
        <ctb-empty-state [title]="i18n.t('contactTitle')" [body]="i18n.t('contactPending')" />
      } @else if (pageKey === 'faq') {
        <div class="faq-list">
          @for (item of faqItems; track item.question) {
            <details>
              <summary>{{ i18n.t(item.question) }}</summary>
              <p>{{ i18n.t(item.answer) }}</p>
            </details>
          }
        </div>
      } @else {
        <ctb-empty-state [title]="i18n.t('pageUnavailable')" [body]="i18n.t('legalPending')" />
      }
    </section>
  `,
  styles: [
    `
      .public-page {
        max-width: 900px;
        padding: 36px 0 12px;
      }
      .eyebrow {
        color: var(--color-accent-text);
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.16em;
      }
      h1 {
        margin: 16px 0;
        font-size: clamp(38px, 6vw, 68px);
        line-height: 1.02;
        letter-spacing: -0.065em;
      }
      .intro {
        max-width: 680px;
        color: var(--color-muted);
        font-size: 14px;
        line-height: 1.9;
      }
      .content-block {
        margin-top: 30px;
        padding: 24px;
        border: 1px solid var(--color-border);
        color: var(--color-muted);
        font-size: 13px;
        line-height: 2;
      }
      .faq-list {
        margin-top: 30px;
        border-top: 1px solid var(--color-border);
      }
      details {
        padding: 18px 0;
        border-bottom: 1px solid var(--color-border);
      }
      summary {
        color: var(--color-text);
        font-size: 13px;
        font-weight: 650;
        cursor: pointer;
      }
      details p {
        color: var(--color-muted);
        font-size: 12px;
        line-height: 1.8;
      }
      @media (max-width: 620px) {
        .public-page {
          padding-top: 24px;
        }
      }
      .public-page {
        max-width: min(100%, var(--content-width-reading));
        padding-bottom: var(--space-section);
      }
      .public-page h1 {
        line-height: 1.12;
      }
      .content-block {
        padding: clamp(18px, 3vw, 28px);
        border-radius: var(--radius-panel);
        background: var(--color-raised);
        box-shadow: var(--shadow-card);
      }
      .faq-list {
        display: grid;
        gap: 10px;
        border: 0;
      }
      .faq-list details {
        padding: 18px 20px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-card);
        background: var(--color-raised);
        transition:
          border-color var(--motion-fast),
          box-shadow var(--motion-fast);
      }
      .faq-list details[open] {
        border-color: var(--color-brand-gold-border);
        box-shadow: var(--shadow-card);
      }
      .faq-list summary {
        display: flex;
        min-height: 28px;
        align-items: center;
        line-height: 1.6;
      }
      .faq-list details p {
        margin: 14px 0 0;
      }
      @media (max-width: 620px) {
        .content-block {
          border-radius: var(--radius-card);
        }
        .faq-list details {
          padding: 15px;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicContentPage {
  @Input() pageKey: ContentPageKey = 'about';
  protected readonly i18n = inject(LocalizationService);
  protected readonly faqItems = [
    { question: 'faqQ1', answer: 'faqA1' },
    { question: 'faqQ2', answer: 'faqA2' },
    { question: 'faqQ3', answer: 'faqA3' },
    { question: 'faqQ4', answer: 'faqA4' },
  ];
  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: this.i18n.t('navHome'), link: '/' },
  ]);
  protected readonly title = computed(() => this.i18n.t(`${this.pageKey}Title`));
  protected readonly intro = computed(() => this.i18n.t(`${this.pageKey}Intro`));
}
