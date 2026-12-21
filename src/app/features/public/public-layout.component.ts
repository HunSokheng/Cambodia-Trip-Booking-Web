import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LocalizationService } from '../../core/i18n/localization.service';
import { ThemeService } from '../../core/theme/theme.service';

// prettier-ignore
@Component({
  selector: 'ctb-public-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <a class="skip-link" href="#main-content">{{ i18n.t('skipToContent') }}</a>
    <div class="site-shell">
      <header class="site-header">
        <a class="brand" routerLink="/" (click)="closeMenu()" aria-label="Cambodia Trip home">
          <span class="brand-mark" aria-hidden="true">C</span>
          <span>Cambodia<span class="brand-light">Trip</span></span>
        </a>

        <nav class="desktop-nav" [attr.aria-label]="i18n.t('navPrimary')">
          <a routerLink="/" [routerLinkActiveOptions]="{ exact: true }" routerLinkActive="active" ariaCurrentWhenActive="page">{{ i18n.t('navHome') }}</a>
          <a routerLink="/destinations" routerLinkActive="active" ariaCurrentWhenActive="page">{{ i18n.t('navDestinations') }}</a>
          <a routerLink="/tour-packages" routerLinkActive="active" ariaCurrentWhenActive="page">{{ i18n.t('navPackages') }}</a>
          <a routerLink="/search" routerLinkActive="active" ariaCurrentWhenActive="page">{{ i18n.t('searchTitle') }}</a>
          <a routerLink="/about" routerLinkActive="active" ariaCurrentWhenActive="page">{{ i18n.t('navAbout') }}</a>
          <a routerLink="/contact" routerLinkActive="active" ariaCurrentWhenActive="page">{{ i18n.t('navContact') }}</a>
          <a routerLink="/faq" routerLinkActive="active" ariaCurrentWhenActive="page">{{ i18n.t('navFaq') }}</a>
        </nav>

        <div class="header-tools">
          <button class="language-toggle" type="button" (click)="i18n.toggleLocale()" [attr.aria-label]="languageToggleLabel()">
            {{ i18n.locale() === 'km' ? 'EN' : 'ខ្មែរ' }}
          </button>
          <button class="theme-toggle" type="button" (click)="theme.toggle()" [attr.aria-pressed]="theme.isDark()" [attr.aria-label]="theme.isDark() ? i18n.t('themeLight') : i18n.t('themeDark')">
            <span aria-hidden="true">{{ theme.isDark() ? '☀' : '◐' }}</span>
            <span class="theme-toggle-label">{{ theme.isDark() ? i18n.t('themeLight') : i18n.t('themeDark') }}</span>
          </button>
          <a class="create-account-link" routerLink="/auth/register">{{ i18n.locale() === 'km' ? 'បង្កើតគណនី' : 'Create account' }}</a>
          <a class="sign-in-link" routerLink="/auth/sign-in">{{ i18n.t('navSignIn') }}</a>
          <button class="mobile-toggle" type="button" (click)="toggleMenu()" [attr.aria-expanded]="mobileOpen()" aria-controls="mobile-navigation" [attr.aria-label]="mobileOpen() ? i18n.t('menuClose') : i18n.t('menuOpen')">
            <span aria-hidden="true">{{ mobileOpen() ? '×' : '☰' }}</span>
          </button>
        </div>
      </header>

      @if (mobileOpen()) {
        <nav id="mobile-navigation" class="mobile-nav" [attr.aria-label]="i18n.t('navPrimary')">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page" (click)="closeMenu()">{{ i18n.t('navHome') }}</a>
          <a routerLink="/destinations" routerLinkActive="active" ariaCurrentWhenActive="page" (click)="closeMenu()">{{ i18n.t('navDestinations') }}</a>
          <a routerLink="/tour-packages" routerLinkActive="active" ariaCurrentWhenActive="page" (click)="closeMenu()">{{ i18n.t('navPackages') }}</a>
          <a routerLink="/search" routerLinkActive="active" ariaCurrentWhenActive="page" (click)="closeMenu()">{{ i18n.t('searchTitle') }}</a>
          <a routerLink="/about" routerLinkActive="active" ariaCurrentWhenActive="page" (click)="closeMenu()">{{ i18n.t('navAbout') }}</a>
          <a routerLink="/contact" routerLinkActive="active" ariaCurrentWhenActive="page" (click)="closeMenu()">{{ i18n.t('navContact') }}</a>
          <a routerLink="/faq" routerLinkActive="active" ariaCurrentWhenActive="page" (click)="closeMenu()">{{ i18n.t('navFaq') }}</a>
          <div class="mobile-account-actions">
            <a routerLink="/auth/sign-in" (click)="closeMenu()">{{ i18n.t('navSignIn') }}</a>
            <a routerLink="/auth/register" (click)="closeMenu()">{{ i18n.locale() === 'km' ? 'បង្កើតគណនី' : 'Create account' }}</a>
          </div>
        </nav>
      }

      <main id="main-content" tabindex="-1">
        <router-outlet />
      </main>

      <footer class="site-footer">
        <div class="footer-main">
          <a class="brand footer-brand" routerLink="/">
            <span class="brand-mark" aria-hidden="true">C</span>
            <span>Cambodia<span class="brand-light">Trip</span></span>
          </a>
          <p>{{ i18n.t('footerTagline') }}</p>
        </div>
        <div class="footer-links">
          <div>
            <strong>{{ i18n.t('footerExplore') }}</strong>
            <a routerLink="/destinations">{{ i18n.t('navDestinations') }}</a>
            <a routerLink="/tour-packages">{{ i18n.t('navPackages') }}</a>
            <a routerLink="/search">{{ i18n.t('searchTitle') }}</a>
          </div>
          <div>
            <strong>{{ i18n.t('footerCompany') }}</strong>
            <a routerLink="/about">{{ i18n.t('footerAbout') }}</a>
            <a routerLink="/contact">{{ i18n.t('navContact') }}</a>
            <a routerLink="/faq">{{ i18n.t('navFaq') }}</a>
          </div>
          <div>
            <strong>{{ i18n.t('footerLegal') }}</strong>
            <a routerLink="/terms">{{ i18n.t('footerTerms') }}</a>
            <a routerLink="/privacy">{{ i18n.t('footerPrivacy') }}</a>
          </div>
        </div>
        <div class="footer-bottom">
          <span>{{ i18n.t('footerCopyright') }}</span><span>USD · KHR</span>
        </div>
      </footer>
    </div>
  `,
  styleUrl: './public-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicLayoutComponent {
  protected readonly i18n = inject(LocalizationService);
  protected readonly languageToggleLabel = computed(
    () => `${this.i18n.locale() === 'km' ? 'EN' : 'ខ្មែរ'} · ${this.i18n.t('languageSwitch')}`,
  );
  protected readonly theme = inject(ThemeService);
  protected readonly mobileOpen = signal(false);

  protected toggleMenu(): void {
    this.mobileOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.mobileOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  protected closeMenuOnEscape(): void {
    this.closeMenu();
  }
}
