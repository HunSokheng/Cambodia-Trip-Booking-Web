import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiError } from '../../core/api/api-error';
import { AuthApiService } from '../../core/auth/auth-api.service';
import { LocalizationService } from '../../core/i18n/localization.service';
import { finalize } from 'rxjs';

// prettier-ignore
@Component({
  selector: 'ctb-customer-auth-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth">
      <header>
        <a class="brand" routerLink="/">Cambodia Trip</a>
        <button type="button" (click)="i18n.toggleLocale()">
          {{ isKhmer ? 'English' : 'ខ្មែរ' }}
        </button>
      </header>
      <section>
        <p class="eyebrow">{{ isKhmer ? 'សុវត្ថិភាពគណនី' : 'ACCOUNT ACCESS' }}</p>
        <h1>{{ title }}</h1>
        <p>
          {{
            isForgot
              ? isKhmer
                ? 'បញ្ចូលអ៊ីមែល ដើម្បីទទួលតំណកំណត់ពាក្យសម្ងាត់។'
                : 'Enter your email and we will send a password reset link if the account exists.'
              : isKhmer
                ? 'បង្កើតគណនីអតិថិជន ដើម្បីគ្រប់គ្រងការកក់របស់អ្នក។'
                : 'Create a customer account to manage your bookings.'
          }}
        </p>
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          @if (!isForgot) {
            <label for="register-name">{{ isKhmer ? 'ឈ្មោះពេញ' : 'Full name' }}</label>
            <input id="register-name" type="text" autocomplete="name" formControlName="fullName" />
            @if (form.controls.fullName.touched && form.controls.fullName.invalid) {
              <small class="field-error">{{ isKhmer ? 'សូមបញ្ចូលឈ្មោះយ៉ាងតិច ២ តួអក្សរ។' : 'Enter at least 2 characters.' }}</small>
            }
          }
          <label for="register-email">{{ isKhmer ? 'អ៊ីមែល' : 'Email address' }}</label>
          <input id="register-email" type="email" autocomplete="email" formControlName="email" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <small class="field-error">{{ isKhmer ? 'សូមបញ្ចូលអ៊ីមែលត្រឹមត្រូវ។' : 'Enter a valid email address.' }}</small>
          }
          @if (!isForgot) {
            <label for="register-password">{{ isKhmer ? 'ពាក្យសម្ងាត់' : 'Password' }}</label>
            <input id="register-password" type="password" autocomplete="new-password" formControlName="password" />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <small class="field-error">{{ isKhmer ? 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួអក្សរ។' : 'Use at least 8 characters.' }}</small>
            }
          }
          @if (errorMessage) {
            <p class="form-error" role="alert">{{ errorMessage }}</p>
          }
          @if (successMessage) {
            <p class="success" role="status">{{ successMessage }}</p>
          }
          <button class="submit" type="submit" [disabled]="loading || form.controls.email.invalid || (!isForgot && (form.controls.fullName.invalid || form.controls.password.invalid))">
            {{
              loading
                ? isKhmer
                  ? 'សូមរង់ចាំ...'
                  : 'Please wait...'
                : isForgot
                  ? isKhmer
                    ? 'ផ្ញើតំណកំណត់ពាក្យសម្ងាត់'
                    : 'Send reset link'
                  : isKhmer
                    ? 'បង្កើតគណនី'
                    : 'Create account'
            }}
          </button>
        </form>
        <div class="links">
          <a routerLink="/auth/sign-in">{{ isKhmer ? 'ចូលគណនី' : 'Sign in' }}</a>
          @if (!isForgot) {
            <a routerLink="/auth/forgot-password">{{ isKhmer ? 'ភ្លេចពាក្យសម្ងាត់?' : 'Forgot password?' }}</a>
          }
        </div>
      </section>
    </main>
  `,
  styles: [
    `
      :host { display: block; min-height: 100vh; background: var(--color-page); color: var(--color-text); }
      .auth { max-width: 1000px; margin: auto; padding: 30px 22px; }
      header { display: flex; align-items: center; justify-content: space-between; }
      .brand { color: inherit; font-weight: 750; text-decoration: none; }
      header button { min-height: 44px; padding: 8px 12px; border: 1px solid var(--color-border); background: transparent; color: inherit; cursor: pointer; }
      section { max-width: 500px; margin: 10vh auto; padding: 34px; border: 1px solid var(--color-border); background: var(--color-raised); }
      .eyebrow { color: var(--color-accent-text); font-size: 10px; font-weight: 700; letter-spacing: 0.14em; }
      h1 { font-size: clamp(28px, 4vw, 40px); letter-spacing: -0.04em; }
      section > p { color: var(--color-muted); font-size: 13px; line-height: 1.7; }
      form { display: grid; gap: 9px; margin-top: 22px; }
      label { margin-top: 7px; font-size: 12px; font-weight: 650; }
      input { width: 100%; min-height: 46px; padding: 10px 12px; border: 1px solid var(--color-border); background: var(--color-page); color: var(--color-text); font: inherit; }
      .submit { min-height: 48px; margin-top: 12px; border: 0; background: var(--color-accent); color: var(--color-accent-contrast); cursor: pointer; font: inherit; }
      .submit:disabled { opacity: 0.6; cursor: not-allowed; }
      .field-error, .form-error { color: var(--color-danger, #b42318); font-size: 12px; }
      .success { padding: 12px; border: 1px solid var(--color-border); color: var(--color-text); font-size: 12px; line-height: 1.6; }
      .links { display: flex; flex-wrap: wrap; gap: 18px; margin-top: 22px; }
      .links a { color: var(--color-accent-text); font-size: 12px; }
      @media (max-width: 520px) { section { padding: 24px 18px; } }
      .auth { max-width: 1120px; padding: 28px clamp(16px, 4vw, 36px); }
      section {
        margin: clamp(56px, 10vh, 112px) auto;
        padding: clamp(24px, 4vw, 42px);
        border-radius: var(--radius-panel);
        box-shadow: var(--shadow-popover);
      }
      header { min-height: 48px; }
      .brand { font-size: 15px; letter-spacing: -0.02em; }
      header button {
        min-width: 76px;
        border-radius: var(--radius-control);
        transition: border-color var(--motion-fast), background var(--motion-fast);
      }
      header button:hover { border-color: var(--color-brand-gold-border); background: var(--color-brand-gold-soft); }
      h1 { line-height: 1.18; }
      form { gap: 10px; }
      input {
        border-radius: var(--radius-control);
        transition: border-color var(--motion-fast), box-shadow var(--motion-fast);
      }
      input:focus {
        border-color: var(--color-accent-text);
        box-shadow: 0 0 0 3px var(--color-brand-red-soft);
        outline: none;
      }
      .submit {
        border-radius: var(--radius-control);
        font-weight: 650;
        transition: background var(--motion-fast), transform var(--motion-fast);
      }
      .submit:hover:not(:disabled) { background: var(--color-brand-red-hover); }
      .links a { min-height: 40px; display: inline-flex; align-items: center; }
      .success { border-radius: var(--radius-control); background: var(--color-brand-gold-soft); }
      @media (max-width: 520px) {
        section { margin: 56px auto 24px; border-radius: var(--radius-card); }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerAuthPage {
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthApiService);
  private readonly router = inject(Router);
  protected readonly i18n = inject(LocalizationService);
  protected readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.pattern(/\S/), Validators.minLength(2), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(1024)]],
  });
  protected loading = false;
  protected errorMessage = '';
  protected successMessage = '';

  protected get isKhmer(): boolean { return this.i18n.locale() === 'km'; }
  protected get isForgot(): boolean { return this.route.snapshot.data['authPage'] === 'forgot'; }
  protected get title(): string {
    if (this.isForgot) return this.isKhmer ? 'ភ្លេចពាក្យសម្ងាត់' : 'Reset your password';
    return this.isKhmer ? 'បង្កើតគណនីអតិថិជន' : 'Create your customer account';
  }

  protected submit(): void {
    this.errorMessage = '';
    this.successMessage = '';
    if (this.isForgot) {
      if (this.form.controls.email.invalid) {
        this.form.controls.email.markAsTouched();
        return;
      }
      this.loading = true;
      this.auth.requestPasswordRecovery(this.form.controls.email.value).pipe(
        finalize(() => { this.loading = false; this.cdr.markForCheck(); }),
      ).subscribe({
        next: () => {
          this.successMessage = this.isKhmer
            ? 'ប្រសិនបើអ៊ីមែលនេះមានគណនី សារកំណត់ពាក្យសម្ងាត់នឹងត្រូវបានផ្ញើ។ សូមពិនិត្យ Inbox និង Spam។'
            : 'If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.';
        },
        error: (error: unknown) => {
          this.errorMessage = error instanceof ApiError ? error.message : (this.isKhmer ? 'មិនអាចផ្ញើតំណបានទេ។' : 'Unable to send the reset link.');
          this.loading = false;
          this.cdr.markForCheck();
        },
      });
      return;
    }
    if (this.form.controls.fullName.invalid || this.form.controls.email.invalid || this.form.controls.password.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    const { fullName, email, password } = this.form.getRawValue();
    this.auth.register(fullName, email, password).pipe(
      finalize(() => { this.loading = false; this.cdr.markForCheck(); }),
    ).subscribe({
      next: (requiresEmailConfirmation) => {
        if (requiresEmailConfirmation) {
          this.successMessage = this.isKhmer
            ? 'ប្រសិនបើអ៊ីមែលនេះជាអ៊ីមែលថ្មី សូមពិនិត្យ Inbox និង Spam ដើម្បីបញ្ជាក់គណនី។ ប្រសិនបើអ្នកមានគណនីរួចហើយ សូមចូលគណនី ឬស្នើកំណត់ពាក្យសម្ងាត់ឡើងវិញ។'
            : 'If this is a new email address, check your inbox and spam folder for a confirmation link. If you already have an account, sign in or request a password reset instead.';
          this.cdr.markForCheck();
        } else {
          void this.router.navigateByUrl('/account');
        }
      },
      error: (error: unknown) => {
        this.errorMessage = error instanceof ApiError ? error.message : (this.isKhmer ? 'មិនអាចបង្កើតគណនីបានទេ។' : 'Unable to create your account.');
        this.cdr.markForCheck();
      },
    });
  }
}
