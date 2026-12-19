import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocalizationService } from '../../core/i18n/localization.service';

@Component({
  selector: 'ctb-sign-in-page',
  imports: [RouterLink],
  template: `
    <main>
      <section aria-labelledby="welcome">
        <figure>
          <img src="/angkor-wat.jpg" alt="" />
          <figcaption>
            <strong>{{ km ? 'អង្គរវត្ត · សៀមរាប' : 'Angkor Wat · Siem Reap' }}</strong>
            <a href="https://commons.wikimedia.org/wiki/File:Sunrise_at_Angkor_Wat_Cambodia.jpg"
              >Vladimir Pankratov</a
            >
            · <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>
          </figcaption>
        </figure>
        <div class="panel">
          <header>
            <a routerLink="/" class="brand"><b aria-hidden="true">C</b>CambodiaTrip</a>
            <button type="button" (click)="i18n.toggleLocale()">
              {{ km ? 'English' : 'ខ្មែរ' }}
            </button>
          </header>
          <h1 id="welcome">{{ km ? 'សូមស្វាគមន៍មកវិញ' : 'Welcome back.' }}</h1>
          <p role="status">
            {{
              km
                ? 'ការចូលគណនីមិនទាន់អាចប្រើបានទេ។ អ្នកអាចស្វែងរកគោលដៅ និងកញ្ចប់ទេសចរណ៍ដោយមិនចាំបាច់មានគណនី។'
                : 'Sign-in is currently unavailable. You can still explore destinations and compare tours without an account.'
            }}
          </p>
          <a class="primary" routerLink="/destinations"
            >{{ km ? 'បន្តជាភ្ញៀវ' : 'Continue as guest' }} <span aria-hidden="true">→</span></a
          >
          <a class="secondary" routerLink="/tour-packages">{{ i18n.t('navPackages') }}</a>
          <a class="home" routerLink="/">{{ km ? 'ត្រឡប់ទៅទំព័រដើម' : 'Back to home' }}</a>
        </div>
      </section>
    </main>
  `,
  styleUrl: './sign-in.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInPage {
  protected readonly i18n = inject(LocalizationService);
  protected get km(): boolean {
    return this.i18n.locale() === 'km';
  }
}
