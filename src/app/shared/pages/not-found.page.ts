import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocalizationService } from '../../core/i18n/localization.service';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../core/theme/theme.service';

@Component({
  selector: 'ctb-not-found-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="not-found" [attr.data-theme]="theme.theme()">
      <p class="eyebrow">{{ i18n.digits('404') }} · {{ i18n.t('pageNotFound') }}</p>
      <h1>{{ i18n.t('pageNotFound') }}</h1>
      <p>{{ i18n.t('notFoundDescription') }}</p>
      <a routerLink="/">{{ i18n.t('navHome') }} <span aria-hidden="true">→</span></a>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        background: var(--color-page);
        color: var(--color-text);
      }
      .not-found {
        max-width: 760px;
        margin: 0 auto;
        padding: 18vh 28px;
      }
      .eyebrow {
        color: var(--color-accent-text);
        font-size: 11px;
        letter-spacing: 0.16em;
        font-weight: 700;
      }
      h1 {
        font-size: clamp(44px, 8vw, 88px);
        line-height: 0.98;
        letter-spacing: -0.065em;
        margin: 28px 0;
      }
      p:not(.eyebrow) {
        color: var(--color-muted);
        line-height: 1.7;
      }
      a {
        display: inline-flex;
        gap: 16px;
        margin-top: 24px;
        color: var(--color-accent-text);
        text-decoration: none;
        font-weight: 650;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {
  protected readonly i18n = inject(LocalizationService);
  protected readonly theme = inject(ThemeService);
}
