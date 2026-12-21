import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiError } from '../../core/api/api-error';
import { AuthApiService } from '../../core/auth/auth-api.service';
import { LocalizationService } from '../../core/i18n/localization.service';

// prettier-ignore
@Component({
  selector: 'ctb-password-reset-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="reset">
      <header><a routerLink="/" class="brand">Cambodia Trip</a><button type="button" (click)="i18n.toggleLocale()">{{ km ? 'English' : 'ខ្មែរ' }}</button></header>
      <section>
        <p class="eyebrow">{{ km ? 'សុវត្ថិភាពគណនី' : 'ACCOUNT SECURITY' }}</p>
        <h1>{{ km ? 'កំណត់ពាក្យសម្ងាត់ថ្មី' : 'Set a new password' }}</h1>
        <p>{{ km ? 'សូមបញ្ចូលពាក្យសម្ងាត់ថ្មីសម្រាប់គណនីរបស់អ្នក។' : 'Choose a new password for your account.' }}</p>
        @if (!token) {
          <p class="error" role="alert">{{ km ? 'តំណកំណត់ពាក្យសម្ងាត់មិនត្រឹមត្រូវ ឬផុតកំណត់។ សូមស្នើតំណថ្មី។' : 'This password reset link is invalid or expired. Request a new link.' }}</p>
          <a routerLink="/auth/forgot-password">{{ km ? 'ស្នើតំណថ្មី' : 'Request a new link' }}</a>
        } @else {
          <form [formGroup]="form" (ngSubmit)="submit()">
            <label for="new-password">{{ km ? 'ពាក្យសម្ងាត់ថ្មី' : 'New password' }}</label>
            <input id="new-password" type="password" autocomplete="new-password" formControlName="password" />
            @if (form.controls.password.touched && form.controls.password.invalid) { <small class="error">{{ km ? 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួអក្សរ។' : 'Use at least 8 characters.' }}</small> }
            @if (errorMessage) { <p class="error" role="alert">{{ errorMessage }}</p> }
            <button type="submit" [disabled]="loading || form.invalid">{{ loading ? (km ? 'កំពុងរក្សាទុក...' : 'Saving...') : (km ? 'រក្សាទុកពាក្យសម្ងាត់' : 'Save password') }}</button>
          </form>
        }
      </section>
    </main>
  `,
  styles: [`
    :host { display:block; min-height:100vh; background:var(--color-page); color:var(--color-text); }
    .reset { max-width:900px; margin:auto; padding:30px 22px; }
    header { display:flex; justify-content:space-between; align-items:center; }
    .brand { color:inherit; font-weight:750; text-decoration:none; }
    header button,form button { min-height:44px; padding:9px 14px; border:1px solid var(--color-border); background:transparent; color:inherit; cursor:pointer; }
    section { max-width:500px; margin:12vh auto; padding:32px; border:1px solid var(--color-border); background:var(--color-raised); }
    .eyebrow { color:var(--color-accent-text); font-size:10px; font-weight:700; letter-spacing:.14em; }
    h1 { font-size:clamp(28px,4vw,40px); letter-spacing:-.04em; }
    section p { color:var(--color-muted); font-size:13px; line-height:1.7; }
    form { display:grid; gap:10px; margin-top:22px; }
    label { font-size:12px; font-weight:650; }
    input { min-height:46px; padding:10px 12px; border:1px solid var(--color-border); background:var(--color-page); color:var(--color-text); font:inherit; }
    form button { background:var(--color-accent); color:var(--color-accent-contrast); border:0; }
    form button:disabled { opacity:.6; cursor:not-allowed; }
    .error { color:var(--color-danger,#b42318); font-size:12px; }
    @media(max-width:520px) { section { padding:24px 18px; } }
    .reset { max-width: 1080px; padding: 28px clamp(16px, 4vw, 36px); }
    section {
      margin: clamp(56px, 10vh, 112px) auto;
      padding: clamp(24px, 4vw, 42px);
      border-radius: var(--radius-panel);
      box-shadow: var(--shadow-popover);
    }
    header { min-height: 48px; }
    header button {
      min-width: 76px;
      border-radius: var(--radius-control);
      transition: border-color var(--motion-fast), background var(--motion-fast);
    }
    header button:hover { border-color: var(--color-brand-gold-border); background: var(--color-brand-gold-soft); }
    h1 { line-height: 1.18; }
    input {
      border-radius: var(--radius-control);
      transition: border-color var(--motion-fast), box-shadow var(--motion-fast);
    }
    input:focus {
      border-color: var(--color-accent-text);
      box-shadow: 0 0 0 3px var(--color-brand-red-soft);
      outline: none;
    }
    form button {
      border-radius: var(--radius-control);
      font-weight: 650;
      transition: background var(--motion-fast);
    }
    form button:hover:not(:disabled) { background: var(--color-brand-red-hover); }
    .error { padding: 12px; border: 1px solid var(--color-danger-border); border-radius: var(--radius-control); background: var(--color-danger-bg); }
    @media(max-width:520px) { section { margin: 56px auto 24px; border-radius: var(--radius-card); } }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordResetPage {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthApiService);
  private readonly router = inject(Router);
  protected readonly i18n = inject(LocalizationService);
  protected readonly token = this.readRecoveryToken();
  protected readonly form = this.fb.nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(1024)]],
  });
  protected loading = false;
  protected errorMessage = '';
  protected get km(): boolean { return this.i18n.locale() === 'km'; }

  protected submit(): void {
    this.errorMessage = '';
    if (!this.token || this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.cdr.markForCheck();
    this.auth.completePasswordReset(this.token, this.form.controls.password.value).subscribe({
      next: () => void this.router.navigate(['/auth/sign-in'], { queryParams: { reset: 'success' } }),
      error: (error: unknown) => {
        this.loading = false;
        this.errorMessage = error instanceof ApiError ? error.message : (this.km ? 'មិនអាចកំណត់ពាក្យសម្ងាត់បានទេ។' : 'Unable to update your password.');
        this.cdr.markForCheck();
      },
      complete: () => { this.loading = false; this.cdr.markForCheck(); },
    });
  }

  private readRecoveryToken(): string | null {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const token = params.get('access_token');
    const type = params.get('type');
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return type === 'recovery' && token ? token : null;
  }
}
