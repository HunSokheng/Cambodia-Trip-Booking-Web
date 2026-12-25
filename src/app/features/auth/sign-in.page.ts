import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiError } from '../../core/api/api-error';
import { AuthApiService } from '../../core/auth/auth-api.service';
import type { AppRole } from '../../core/auth/auth.models';
import { AuthSessionStore } from '../../core/auth/auth-session.store';
import { LocalizationService } from '../../core/i18n/localization.service';

// prettier-ignore
@Component({
  selector: 'ctb-sign-in-page',
  imports: [RouterLink, ReactiveFormsModule],
  template: `
    <main>
      <section aria-labelledby="welcome">
        <figure>
          <img src="/angkor-wat.jpg" alt="" />
          <figcaption>
            <strong>{{ km ? 'អង្គរវត្ត · សៀមរាប' : 'Angkor Wat · Siem Reap' }}</strong>
            <a href="https://commons.wikimedia.org/wiki/File:Sunrise_at_Angkor_Wat_Cambodia.jpg">Vladimir Pankratov</a>
            · <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>
          </figcaption>
        </figure>
        <div class="panel">
          <header>
            <a routerLink="/" class="brand"><b aria-hidden="true">C</b>CambodiaTrip</a>
            <button type="button" (click)="i18n.toggleLocale()">{{ km ? 'English' : 'ខ្មែរ' }}</button>
          </header>
          <h1 id="welcome">{{ km ? 'សូមស្វាគមន៍មកវិញ' : 'Welcome back.' }}</h1>
          @if (resetSuccess) { <p class="success" role="status">{{ km ? 'ពាក្យសម្ងាត់របស់បងត្រូវបានកំណត់ថ្មីដោយជោគជ័យ។ សូមចូលគណនី។' : 'Your password has been reset successfully. Sign in with your new password.' }}</p> }
          <p>{{ km ? 'ចូលគណនីរបស់អ្នក ដើម្បីគ្រប់គ្រងការកក់ និងព័ត៌មានដំណើរកម្សាន្ត។' : 'Sign in to manage your bookings and travel account.' }}</p>
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <label for="sign-in-email">{{ km ? 'អ៊ីមែល' : 'Email address' }}</label>
            <input id="sign-in-email" type="email" autocomplete="username" formControlName="email" />
            @if (form.controls.email.touched && form.controls.email.invalid) { <small class="field-error">{{ km ? 'សូមបញ្ចូលអ៊ីមែលត្រឹមត្រូវ។' : 'Enter a valid email address.' }}</small> }
            <label for="sign-in-password">{{ km ? 'ពាក្យសម្ងាត់' : 'Password' }}</label>
            <input id="sign-in-password" type="password" autocomplete="current-password" formControlName="password" />
            @if (form.controls.password.touched && form.controls.password.invalid) { <small class="field-error">{{ km ? 'សូមបញ្ចូលពាក្យសម្ងាត់។' : 'Enter your password.' }}</small> }
            @if (errorMessage) { <p class="form-error" role="alert">{{ errorMessage }}</p> }
            <button class="primary" type="submit" [disabled]="loading || form.invalid">{{ loading ? (km ? 'កំពុងចូល...' : 'Signing in...') : (km ? 'ចូលគណនី' : 'Sign in') }}</button>
          </form>
          <a class="secondary" routerLink="/auth/register">{{ km ? 'បង្កើតគណនីថ្មី' : 'Create an account' }}</a>
          <a class="forgot" routerLink="/auth/forgot-password">{{ km ? 'ភ្លេចពាក្យសម្ងាត់?' : 'Forgot password?' }}</a>
          <a class="home" routerLink="/">{{ km ? 'ត្រឡប់ទៅទំព័រដើម' : 'Back to home' }}</a>
          <a class="guest" routerLink="/destinations">{{ km ? 'បន្តមើលក្នុងនាមភ្ញៀវ' : 'Continue as guest' }}</a>
        </div>
      </section>
    </main>
  `,
  styleUrl: './sign-in.page.scss',
  styles: [`
    form { display:grid; gap:9px; margin-top:24px; }
    form label { margin-top:8px; color:var(--color-text); font-size:12px; font-weight:650; }
    form input { width:100%; min-height:46px; padding:10px 12px; border:1px solid var(--color-border); border-radius:8px; background:var(--color-page); color:var(--color-text); font:inherit; }
    form input:focus-visible,button:focus-visible,a:focus-visible { outline:2px solid var(--color-accent); outline-offset:3px; }
    .primary { width:100%; justify-content:center; border:0; cursor:pointer; font:inherit; }
    .primary:disabled { opacity:.6; cursor:not-allowed; }
    .secondary { justify-content:center; border:1px solid var(--color-border); }
    .forgot { display:block; margin-top:14px; text-align:right; color:var(--color-subtle); font-size:12px; }
    .success { padding:10px 12px; border:1px solid var(--color-border); border-radius:8px; color:var(--color-text); background:var(--color-raised); font-size:13px; }
    .field-error,.form-error { color:var(--color-danger,#b42318); font-size:12px; }
    .form-error { margin:8px 0 0; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInPage {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthApiService);
  private readonly sessions = inject(AuthSessionStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(LocalizationService);
  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.maxLength(1024)]],
  });
  protected loading = false;
  protected errorMessage = '';
  protected readonly resetSuccess = this.route.snapshot.queryParamMap.get('reset') === 'success';
  protected get km(): boolean { return this.i18n.locale() === 'km'; }

  protected submit(): void {
    this.errorMessage = '';
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.cdr.markForCheck();
    const { email, password } = this.form.getRawValue();
    this.auth.signIn(email, password).subscribe({
      next: () => {
        const defaultUrl = defaultPostLoginRoute(this.sessions.user()?.roles ?? []);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? defaultUrl;
        const safeUrl =
          returnUrl.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : defaultUrl;
        void this.router.navigateByUrl(safeUrl);
      },
      error: (error: unknown) => {
        this.loading = false;
        this.errorMessage = error instanceof ApiError ? error.message :
          (this.km ? 'មិនអាចចូលគណនីបានទេ។ សូមពិនិត្យព័ត៌មាន ហើយព្យាយាមម្ដងទៀត។' : 'Unable to sign in. Check your details and try again.');
        this.cdr.markForCheck();
      },
      complete: () => { this.loading = false; this.cdr.markForCheck(); },
    });
  }
}

export function defaultPostLoginRoute(roles: readonly AppRole[]): string {
  if (roles.includes('admin') || roles.includes('super_admin')) {
    return '/admin';
  }

  if (roles.includes('customer')) {
    return '/account';
  }

  // Operators can authenticate, but their assigned-workspace API/UI is not
  // implemented yet. Keep them on the public site instead of sending them to
  // the customer portal, where the route guard would deny access.
  return '/';
}
