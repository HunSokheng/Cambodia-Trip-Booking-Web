import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import type { OnChanges, SimpleChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocalizationService } from '../../core/i18n/localization.service';
import type { DestinationPreview, TripPreview } from './public-fixtures';

export interface BreadcrumbItem {
  label: string;
  link?: string;
}

@Component({
  selector: 'ctb-breadcrumbs',
  standalone: true,
  imports: [RouterLink],
  template: `
    <nav class="breadcrumbs" [attr.aria-label]="i18n.t('breadcrumbLabel')">
      @for (item of items; track $index) {
        @if (item.link && !$last) {
          <a [routerLink]="item.link">{{ item.label }}</a>
        } @else {
          <span aria-current="page">{{ item.label }}</span>
        }
        @if (!$last) {
          <span class="separator" aria-hidden="true">/</span>
        }
      }
    </nav>
  `,
  styles: [
    `
      .breadcrumbs {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 9px;
        margin: 0 0 28px;
        color: var(--color-subtle);
        font-size: 10px;
      }
      a {
        color: var(--color-muted);
        text-decoration: none;
      }
      a:hover {
        color: var(--color-accent-text);
      }
      [aria-current='page'] {
        color: var(--color-text);
      }
      .separator {
        color: var(--color-disabled);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbsComponent {
  protected readonly i18n = inject(LocalizationService);
  @Input() items: BreadcrumbItem[] = [];
}

@Component({
  selector: 'ctb-destination-card',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="card">
      <a class="card-link" [routerLink]="['/destinations', destination.slug]">
        <div class="media">
          @if (!imageFailed) {
            <img
              [src]="imageSrc"
              [alt]="i18n.locale() === 'km' ? destination.nameKm : destination.name"
              loading="lazy"
              (error)="handleImageError()"
            />
          } @else {
            <div class="image-fallback" aria-hidden="true">
              {{ i18n.t('imageFallbackDestination') }}
            </div>
          }
        </div>
        <div class="card-copy">
          <p class="eyebrow">
            {{ i18n.locale() === 'km' ? destination.provinceKm : destination.province }}
          </p>
          <h2>{{ i18n.locale() === 'km' ? destination.nameKm : destination.name }}</h2>
          <p class="summary">
            {{ i18n.locale() === 'km' ? destination.summaryKm : destination.summary }}
          </p>
          <span class="card-action"
            >{{ i18n.t('seeDetails') }} <span aria-hidden="true">→</span></span
          >
        </div>
      </a>
    </article>
  `,
  styles: [
    `
      .card {
        min-width: 0;
        overflow: hidden;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-card);
        background: var(--color-raised);
        box-shadow: var(--shadow-card);
        transition:
          border-color var(--motion-fast),
          transform var(--motion-standard),
          box-shadow var(--motion-standard);
      }
      .card:hover {
        transform: translateY(-2px);
        border-color: var(--color-chrome-border);
      }
      .card-link {
        display: block;
        color: inherit;
        text-decoration: none;
      }
      .media {
        position: relative;
        height: 210px;
        overflow: hidden;
        background: var(--color-surface);
      }
      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.25s ease;
      }
      .card-link:hover img {
        transform: scale(1.025);
      }
      .image-fallback {
        display: grid;
        width: 100%;
        height: 100%;
        place-items: center;
        background: var(--color-surface);
        color: var(--color-subtle);
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .card-copy {
        padding: 18px;
      }
      .eyebrow {
        margin: 0 0 9px;
        color: var(--color-accent-text);
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.12em;
      }
      h2 {
        margin: 0;
        font-size: 20px;
        letter-spacing: -0.04em;
      }
      .summary {
        min-height: 44px;
        color: var(--color-muted);
        font-size: 11px;
        line-height: 1.7;
      }
      .card-action {
        display: inline-flex;
        gap: 12px;
        margin-top: 8px;
        color: var(--color-text);
        font-size: 10px;
        font-weight: 650;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DestinationCardComponent implements OnChanges {
  @Input({ required: true }) destination!: DestinationPreview;
  protected readonly i18n = inject(LocalizationService);
  protected imageFailed = false;
  protected imageSrc = '/angkor-wat.jpg';
  private readonly fallbackImage = '/angkor-wat.jpg';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['destination']) {
      this.imageFailed = false;
      this.imageSrc = this.destination.imageUrl || this.fallbackImage;
    }
  }

  protected handleImageError(): void {
    if (this.imageSrc !== this.fallbackImage) {
      this.imageSrc = this.fallbackImage;
      return;
    }
    this.imageFailed = true;
  }
}

@Component({
  selector: 'ctb-trip-card',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="card">
      <a class="card-link" [routerLink]="['/trips', trip.slug]">
        <div class="media">
          @if (!imageFailed) {
            <img
              [src]="imageSrc"
              [alt]="i18n.locale() === 'km' ? trip.titleKm : trip.title"
              loading="lazy"
              (error)="handleImageError()"
            />
          } @else {
            <div class="image-fallback" aria-hidden="true">{{ i18n.t('imageFallbackTrip') }}</div>
          }
        </div>
        <div class="card-copy">
          <p class="eyebrow">
            {{ i18n.t('tripDuration') }} ·
            {{ i18n.locale() === 'km' ? trip.durationKm : trip.duration }}
          </p>
          <h2>{{ i18n.locale() === 'km' ? trip.titleKm : trip.title }}</h2>
          <p class="summary">{{ i18n.locale() === 'km' ? trip.summaryKm : trip.summary }}</p>
          <span class="card-action"
            >{{ i18n.t('seeDetails') }} <span aria-hidden="true">→</span></span
          >
        </div>
      </a>
    </article>
  `,
  styles: [
    `
      .card {
        min-width: 0;
        overflow: hidden;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-card);
        background: var(--color-raised);
        box-shadow: var(--shadow-card);
        transition:
          border-color var(--motion-fast),
          transform var(--motion-standard),
          box-shadow var(--motion-standard);
      }
      .card:hover {
        transform: translateY(-2px);
        border-color: var(--color-chrome-border);
      }
      .card-link {
        display: block;
        color: inherit;
        text-decoration: none;
      }
      .media {
        position: relative;
        height: 210px;
        overflow: hidden;
        background: var(--color-surface);
      }
      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.25s ease;
      }
      .card-link:hover img {
        transform: scale(1.025);
      }
      .image-fallback {
        display: grid;
        width: 100%;
        height: 100%;
        place-items: center;
        background: var(--color-surface);
        color: var(--color-subtle);
        font-size: 10px;
        letter-spacing: 0.2em;
      }
      .card-copy {
        padding: 18px;
      }
      .eyebrow {
        margin: 0 0 9px;
        color: var(--color-accent-text);
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.12em;
      }
      h2 {
        margin: 0;
        font-size: 20px;
        letter-spacing: -0.04em;
      }
      .summary {
        min-height: 44px;
        color: var(--color-muted);
        font-size: 11px;
        line-height: 1.7;
      }
      .card-action {
        display: inline-flex;
        gap: 12px;
        margin-top: 8px;
        color: var(--color-text);
        font-size: 10px;
        font-weight: 650;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TripCardComponent implements OnChanges {
  @Input({ required: true }) trip!: TripPreview;
  protected readonly i18n = inject(LocalizationService);
  protected imageFailed = false;
  protected imageSrc = '/angkor-wat.jpg';
  private readonly fallbackImage = '/angkor-wat.jpg';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['trip']) {
      this.imageFailed = false;
      this.imageSrc = this.trip.imageUrl || this.fallbackImage;
    }
  }

  protected handleImageError(): void {
    if (this.imageSrc !== this.fallbackImage) {
      this.imageSrc = this.fallbackImage;
      return;
    }
    this.imageFailed = true;
  }
}

@Component({
  selector: 'ctb-empty-state',
  standalone: true,
  template: `
    <section class="empty-state" role="status">
      <span class="empty-mark" aria-hidden="true">—</span>
      @if (headingLevel === 1) {
        <h1>{{ title }}</h1>
      } @else {
        <h2>{{ title }}</h2>
      }
      <p>{{ body }}</p>
    </section>
  `,
  styles: [
    `
      .empty-state {
        padding: 44px 22px;
        border: 1px dashed var(--color-border);
        text-align: center;
      }
      .empty-mark {
        color: var(--color-accent-text);
        font-size: 24px;
      }
      h1,
      h2 {
        margin: 10px 0;
      }
      h1 {
        font-size: clamp(28px, 4vw, 42px);
      }
      h2 {
        font-size: 18px;
      }
      p {
        margin: 0;
        color: var(--color-muted);
        font-size: 12px;
        line-height: 1.7;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  @Input() title = '';
  @Input() body = '';
  @Input() headingLevel: 1 | 2 = 2;
}

@Component({
  selector: 'ctb-pagination',
  standalone: true,
  template: `
    <nav class="pagination" [attr.aria-label]="i18n.t('paginationLabel')">
      <button
        type="button"
        [attr.aria-label]="i18n.t('previousPage')"
        [disabled]="page <= 1"
        (click)="pageChange.emit(page - 1)"
      >
        ←
      </button>
      <span>{{ i18n.digits(page) }} / {{ i18n.digits(pageCount) }}</span>
      <button
        type="button"
        [attr.aria-label]="i18n.t('nextPage')"
        [disabled]="page >= pageCount"
        (click)="pageChange.emit(page + 1)"
      >
        →
      </button>
    </nav>
  `,
  styles: [
    `
      .pagination {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 18px;
        margin: 30px 0;
        color: var(--color-muted);
        font-size: 11px;
      }
      button {
        width: 34px;
        height: 34px;
        border: 1px solid var(--color-border);
        background: transparent;
        color: var(--color-text);
        cursor: pointer;
      }
      button:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  protected readonly i18n = inject(LocalizationService);
  @Input() page = 1;
  @Input() pageCount = 1;
  @Output() pageChange = new EventEmitter<number>();
}

@Component({
  selector: 'ctb-loading-skeleton',
  standalone: true,
  template: `
    <div class="skeleton-grid" [attr.aria-label]="i18n.t('loadingContent')" role="status">
      <span class="skeleton-card"></span><span class="skeleton-card"></span
      ><span class="skeleton-card"></span>
    </div>
  `,
  styles: [
    `
      .skeleton-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }
      .skeleton-card {
        display: block;
        min-height: 270px;
        background: linear-gradient(
          90deg,
          var(--color-surface),
          var(--color-raised),
          var(--color-surface)
        );
        border: 1px solid var(--color-border);
        animation: pulse 1.4s ease-in-out infinite;
      }
      @keyframes pulse {
        50% {
          opacity: 0.55;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .skeleton-card {
          animation: none;
        }
      }
      @media (max-width: 680px) {
        .skeleton-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingSkeletonComponent {
  protected readonly i18n = inject(LocalizationService);
}

@Component({
  selector: 'ctb-status-badge',
  standalone: true,
  template: `<span class="status-badge">{{ label }}</span>`,
  styles: [
    `
      .status-badge {
        display: inline-flex;
        align-items: center;
        padding: 6px 8px;
        border: 1px solid var(--color-border);
        color: var(--color-muted);
        font-size: 9px;
        font-weight: 650;
        letter-spacing: 0.06em;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  @Input() label = '';
}
