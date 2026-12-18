import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LocalizationService } from '../../core/i18n/localization.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'ctb-home-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="page-shell">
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

          <div class="hero-actions">
            <a class="secondary-action" routerLink="/destinations"
              >{{ i18n.t('exploreDestinations') }} <span aria-hidden="true">↗</span></a
            >
            <a class="text-action" routerLink="/tour-packages">{{ i18n.t('viewPackages') }}</a>
          </div>

          <div class="hero-stats" [attr.aria-label]="i18n.t('featuredEyebrow')">
            <div>
              <strong>{{ i18n.digits('25+') }}</strong
              ><span>{{ i18n.t('statProvinces') }}</span>
            </div>
            <div>
              <strong>{{ i18n.digits('01') }}</strong
              ><span>{{ i18n.t('statCountry') }}</span>
            </div>
            <div>
              <strong>∞</strong><span>{{ i18n.t('statStories') }}</span>
            </div>
          </div>
        </div>
        <div class="hero-visual" role="img" [attr.aria-label]="i18n.t('destinationAngkor')">
          <div class="visual-overlay"></div>
          <div class="visual-caption">
            <span>01 / THE KINGDOM OF WONDER</span
            ><strong>{{ i18n.t('destinationAngkor') }}</strong>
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
      } @else {
        <div class="catalog-unavailable">{{ i18n.t('catalogUnavailable') }}</div>
      }
    </main>
  `,
  styleUrl: './home.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly i18n = inject(LocalizationService);
  protected readonly searchQuery = signal('');
  protected readonly showFixtures = environment.developmentFixtures;
  private readonly router = inject(Router);

  protected updateSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected onSearch(event: SubmitEvent): void {
    event.preventDefault();
    const query = this.searchQuery().trim();
    void this.router.navigate(['/search'], { queryParams: query ? { q: query } : {} });
  }
}
