import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ThemeService } from '../../core/theme/theme.service';

@Component({
  selector: 'ctb-home-page',
  standalone: true,
  template: `
    <main class="page-shell">
      <header class="site-header">
        <a class="brand" href="/" aria-label="Cambodia Trip Booking home">
          <span class="brand-mark" aria-hidden="true">C</span>
          <span>Cambodia<span class="brand-light">Trip</span></span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#destinations">Destinations</a>
          <a href="#experiences">Experiences</a>
          <a href="#about">About</a>
        </nav>
        <div class="header-actions">
          <button
            class="theme-toggle"
            type="button"
            (click)="theme.toggle()"
            [attr.aria-pressed]="theme.isDark()"
            aria-label="Toggle color theme"
          >
            {{ theme.isDark() ? 'Light mode' : 'Dark mode' }}
          </button>
          <a class="header-action" href="#discover"
            >Plan your trip <span aria-hidden="true">↗</span></a
          >
        </div>
      </header>

      <section class="hero" id="discover">
        <div class="hero-copy">
          <p class="eyebrow"><span class="eyebrow-dot"></span> YOUR JOURNEY STARTS HERE</p>
          <h1>Find your own<br /><span>way to wonder.</span></h1>
          <p class="hero-description">
            Ancient temples, quiet islands, vibrant cities. Discover the Cambodia you came to find —
            and the moments you didn't expect.
          </p>
          <div class="hero-actions">
            <a class="primary-action" href="#destinations"
              >Explore destinations <span aria-hidden="true">→</span></a
            >
            <span class="trust-note">Thoughtfully planned. Unforgettable by nature.</span>
          </div>
          <div class="hero-stats" aria-label="Platform highlights">
            <div><strong>25+</strong><span>Provinces to explore</span></div>
            <div><strong>01</strong><span>Beautiful country</span></div>
            <div><strong>∞</strong><span>Ways to discover</span></div>
          </div>
        </div>
        <div
          class="hero-visual"
          role="img"
          aria-label="Cambodian temple surrounded by tropical greenery"
        >
          <div class="visual-overlay"></div>
          <div class="visual-caption">
            <span>01 / THE KINGDOM OF WONDER</span><strong>Somewhere extraordinary.</strong>
          </div>
          <span class="vertical-note">CAMBODIA · 10° NORTH</span>
        </div>
      </section>

      <section class="intro-section" id="destinations">
        <div>
          <p class="eyebrow">A COUNTRY OF CONTRASTS</p>
          <h2>One destination.<br /><span>A thousand stories.</span></h2>
        </div>
        <p class="intro-copy">
          From the stillness of ancient stone to the rhythm of the Mekong, Cambodia rewards the
          curious. Start with a place. Leave with a story.
        </p>
      </section>

      <section class="destination-grid" id="experiences" aria-label="Featured destinations">
        <article class="destination-card destination-angkor">
          <span class="card-index">01 — SIEM REAP</span>
          <div>
            <p>TIMELESS HERITAGE</p>
            <h3>Angkor Wat</h3>
            <span>Discover the ancient world ↗</span>
          </div>
        </article>
        <article class="destination-card destination-island">
          <span class="card-index">02 — KOH RONG</span>
          <div>
            <p>ISLAND ESCAPE</p>
            <h3>Beyond the shore</h3>
            <span>Find your quiet place ↗</span>
          </div>
        </article>
        <article class="destination-card destination-city">
          <span class="card-index">03 — PHNOM PENH</span>
          <div>
            <p>THE CAPITAL STORY</p>
            <h3>City in motion</h3>
            <span>Feel the city ↗</span>
          </div>
        </article>
      </section>

      <footer id="about">
        <span>CAMBODIA TRIP BOOKING</span><span>Made for the journey. © 2026</span>
      </footer>
    </main>
  `,
  styleUrl: './home.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly theme = inject(ThemeService);
}
