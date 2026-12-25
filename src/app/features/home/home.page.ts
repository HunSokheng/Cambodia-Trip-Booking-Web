import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import type { OnDestroy, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LocalizationService } from '../../core/i18n/localization.service';
import { ExistingCatalogFacade } from '../../core/api/existing-catalog.facade';
import { API_BASE_URL } from '../../core/api/api.tokens';
import type { CatalogDestination } from '../../core/api/existing-catalog.mapper';
import type { DestinationPreview } from '../public/public-fixtures';
import {
  DestinationCardComponent,
  EmptyStateComponent,
  LoadingSkeletonComponent,
} from '../public/public-ui.components';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'ctb-home-page',
  standalone: true,
  imports: [RouterLink, DestinationCardComponent, EmptyStateComponent, LoadingSkeletonComponent],
  template: `
    <div class="page-shell">
      <section class="hero" id="discover">
        <div class="hero-copy">
          <p class="eyebrow"><span class="eyebrow-dot"></span>{{ i18n.t('homeEyebrow') }}</p>
          <h1>
            {{ i18n.t('homeTitle') }}<br /><span>{{ i18n.t('homeTitleAccent') }}</span>
          </h1>
          <p class="hero-description">{{ i18n.t('homeDescription') }}</p>

          <form class="hero-search" (submit)="onSearch($event)">
            <label class="visually-hidden" for="home-search">{{ i18n.t('searchLabel') }}</label>
            <input
              id="home-search"
              type="search"
              [value]="searchQuery()"
              (input)="updateSearch($event)"
              [placeholder]="i18n.t('searchPlaceholder')"
            />
            <button class="primary-action" type="submit">
              {{ i18n.t('searchAction') }} <span aria-hidden="true">→</span>
            </button>
          </form>

          <div class="quick-searches" role="group" [attr.aria-label]="i18n.t('quickSearches')">
            <span class="quick-search-label">{{ i18n.t('quickSearches') }}</span>
            @for (suggestion of searchSuggestions; track suggestion.value) {
              <button type="button" class="quick-search-chip" (click)="searchFor(suggestion.value)">
                {{ suggestion[i18n.locale()] }}
              </button>
            }
          </div>

          <div class="hero-actions">
            <a class="secondary-action" routerLink="/destinations"
              >{{ i18n.t('exploreDestinations') }} <span aria-hidden="true">↗</span></a
            >
            <a class="text-action" routerLink="/tour-packages">{{ i18n.t('viewPackages') }}</a>
          </div>
        </div>
        <div class="hero-visual" role="img" [attr.aria-label]="i18n.t('destinationAngkor')">
          <img class="hero-image" src="/angkor-wat.jpg" alt="" fetchpriority="high" />
          <div class="visual-overlay"></div>
          <div class="visual-caption">
            <span>{{ i18n.digits('01') }} / {{ i18n.t('heroCaption') }}</span>
            <strong>{{ i18n.t('destinationAngkor') }}</strong>
          </div>
          <span class="vertical-note">{{ i18n.t('countryLabel') }}</span>
        </div>
      </section>

      <section class="intro-section" id="destinations">
        <div>
          <p class="eyebrow">{{ i18n.t('featuredEyebrow') }}</p>
          <h2>
            {{ i18n.t('featuredTitle') }}<br /><span>{{ i18n.t('featuredTitleAccent') }}</span>
          </h2>
        </div>
        <p class="intro-copy">{{ i18n.t('featuredDescription') }}</p>
      </section>

      @if (showFixtures) {
        <section class="destination-grid" [attr.aria-label]="i18n.t('featuredEyebrow')">
          <a class="destination-card destination-angkor" routerLink="/destinations/angkor-wat">
            <span class="card-index"
              >{{ i18n.digits('01') }} — {{ i18n.t('provinceSiemReap') }}</span
            >
            <div>
              <p>{{ i18n.t('heritage') }}</p>
              <h3>{{ i18n.t('destinationAngkor') }}</h3>
              <span>{{ i18n.t('seeDetails') }} ↗</span>
            </div>
          </a>
          <a class="destination-card destination-island" routerLink="/destinations/koh-rong">
            <span class="card-index"
              >{{ i18n.digits('02') }} — {{ i18n.t('provinceKohRong') }}</span
            >
            <div>
              <p>{{ i18n.t('islandEscape') }}</p>
              <h3>{{ i18n.t('destinationIsland') }}</h3>
              <span>{{ i18n.t('seeDetails') }} ↗</span>
            </div>
          </a>
          <a class="destination-card destination-city" routerLink="/destinations/phnom-penh">
            <span class="card-index"
              >{{ i18n.digits('03') }} — {{ i18n.t('provincePhnomPenh') }}</span
            >
            <div>
              <p>{{ i18n.t('capitalStory') }}</p>
              <h3>{{ i18n.t('destinationCity') }}</h3>
              <span>{{ i18n.t('seeDetails') }} ↗</span>
            </div>
          </a>
        </section>
      } @else if (!apiConfigured) {
        <div class="catalog-unavailable" role="status">{{ i18n.t('catalogUnavailable') }}</div>
      } @else {
        @switch (catalog.destinations().status) {
          @case ('loading') {
            <ctb-loading-skeleton />
          }
          @case ('error') {
            <div class="catalog-error" role="alert">
              <p>{{ i18n.t('homeCatalogError') }}</p>
              <button type="button" (click)="retryCatalog()">{{ i18n.t('catalogRetry') }}</button>
            </div>
          }
          @case ('empty') {
            <ctb-empty-state
              [title]="i18n.t('catalogEmptyTitle')"
              [body]="i18n.t('catalogEmptyBody')"
            />
          }
          @case ('loaded') {
            @if (featuredDestinations().length > 0) {
              <div class="catalog-card-grid" [attr.aria-label]="i18n.t('featuredEyebrow')">
                @for (destination of featuredDestinations(); track destination.slug) {
                  <ctb-destination-card [destination]="destination" />
                }
              </div>
            } @else {
              <ctb-empty-state
                [title]="i18n.t('catalogEmptyTitle')"
                [body]="i18n.t('catalogEmptyBody')"
              />
            }
          }
          @default {
            <div class="catalog-unavailable" role="status">{{ i18n.t('catalogUnavailable') }}</div>
          }
        }
      }

      <section class="planning-section" aria-labelledby="planning-title">
        <div class="planning-heading">
          <div>
            <p class="eyebrow">{{ i18n.t('planningEyebrow') }}</p>
            <h2 id="planning-title">{{ i18n.t('planningTitle') }}</h2>
          </div>
          <p class="planning-intro">{{ i18n.t('planningDescription') }}</p>
        </div>
        <div class="planning-grid">
          <a class="planning-card" routerLink="/destinations">
            <span class="planning-number">{{ i18n.digits('01') }}</span>
            <span class="planning-icon" aria-hidden="true">⌖</span>
            <span class="planning-card-title">{{ i18n.t('planningExploreTitle') }}</span>
            <span class="planning-card-copy">{{ i18n.t('planningExploreBody') }}</span>
            <span class="planning-link">
              {{ i18n.t('planningExploreAction') }} <span aria-hidden="true">↗</span>
            </span>
          </a>
          <a class="planning-card" routerLink="/tour-packages">
            <span class="planning-number">{{ i18n.digits('02') }}</span>
            <span class="planning-icon" aria-hidden="true">◇</span>
            <span class="planning-card-title">{{ i18n.t('planningPackagesTitle') }}</span>
            <span class="planning-card-copy">{{ i18n.t('planningPackagesBody') }}</span>
            <span class="planning-link">
              {{ i18n.t('planningPackagesAction') }} <span aria-hidden="true">↗</span>
            </span>
          </a>
          <a class="planning-card" routerLink="/faq">
            <span class="planning-number">{{ i18n.digits('03') }}</span>
            <span class="planning-icon" aria-hidden="true">?</span>
            <span class="planning-card-title">{{ i18n.t('planningHelpTitle') }}</span>
            <span class="planning-card-copy">{{ i18n.t('planningHelpBody') }}</span>
            <span class="planning-link">
              {{ i18n.t('planningHelpAction') }} <span aria-hidden="true">↗</span>
            </span>
          </a>
        </div>
        <p class="planning-note">{{ i18n.t('planningNote') }}</p>
      </section>
    </div>
  `,
  styleUrl: './home.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage implements OnInit, OnDestroy {
  protected readonly i18n = inject(LocalizationService);
  protected readonly catalog = inject(ExistingCatalogFacade);
  protected readonly searchQuery = signal('');
  protected readonly searchSuggestions = [
    { value: 'Angkor Wat', en: 'Angkor Wat', km: 'អង្គរវត្ត' },
    { value: 'Koh Rong', en: 'Koh Rong', km: 'កោះរ៉ុង' },
    { value: 'Phnom Penh', en: 'Phnom Penh', km: 'ភ្នំពេញ' },
  ];
  protected readonly apiConfigured = inject(API_BASE_URL).trim().length > 0;
  protected readonly showFixtures = environment.developmentFixtures && !this.apiConfigured;
  protected readonly featuredDestinations = computed<DestinationPreview[]>(() => {
    const destinations = this.catalog.destinations().data;
    const featured = destinations.filter((item) => item.featured);
    return (featured.length > 0 ? featured : destinations)
      .slice(0, 3)
      .map((item) => this.toDestinationPreview(item));
  });

  private readonly router = inject(Router);

  ngOnInit(): void {
    if (!this.showFixtures && this.apiConfigured) {
      this.catalog.loadDestinations();
    }
  }

  ngOnDestroy(): void {
    if (!this.showFixtures && this.apiConfigured) {
      this.catalog.cancelDestinations();
    }
  }

  protected retryCatalog(): void {
    this.catalog.retryDestinations();
  }

  protected updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected onSearch(event: SubmitEvent): void {
    event.preventDefault();
    this.searchFor(this.searchQuery());
  }

  protected searchFor(value: string): void {
    const query = value.trim();
    this.searchQuery.set(query);
    void this.router.navigate(['/search'], { queryParams: query ? { q: query } : {} });
  }

  private toDestinationPreview(item: CatalogDestination): DestinationPreview {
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
}
