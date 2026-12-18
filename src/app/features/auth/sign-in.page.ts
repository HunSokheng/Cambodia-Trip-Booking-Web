import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'ctb-sign-in-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="auth-page">
      <a class="brand" routerLink="/">
        <span class="brand-mark" aria-hidden="true">C</span>
        <span>Cambodia<span class="brand-light">Trip</span></span>
      </a>
      <section class="auth-card">
        <p class="eyebrow">ACCOUNT ACCESS</p>
        <h1>Welcome back.</h1>
        <p class="description">
          Secure sign-in will be enabled when the production identity provider and API contract are
          connected.
        </p>
        <div class="notice" role="status">
          Authentication is not configured yet. No credentials are collected or stored by this
          frontend.
        </div>
        <a class="back-link" routerLink="/"
          >Return to the website <span aria-hidden="true">→</span></a
        >
      </section>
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
      .auth-page {
        max-width: 1240px;
        margin: auto;
        padding: 36px 28px;
      }
      .brand {
        display: inline-flex;
        align-items: center;
        gap: 11px;
        font-weight: 750;
        text-decoration: none;
      }
      .brand-mark {
        display: grid;
        place-items: center;
        width: 31px;
        height: 31px;
        background: var(--color-text);
        color: var(--color-page);
      }
      .brand-light {
        color: var(--color-disabled);
        font-weight: 450;
      }
      .auth-card {
        max-width: 440px;
        margin: 14vh auto 0;
        padding: 42px;
        background: var(--color-raised);
        border: 1px solid var(--color-border);
      }
      .eyebrow {
        color: var(--color-accent);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.16em;
      }
      h1 {
        margin: 22px 0 14px;
        font-size: 44px;
        letter-spacing: -0.06em;
      }
      .description {
        color: var(--color-muted);
        font-size: 14px;
        line-height: 1.8;
      }
      .notice {
        margin-top: 28px;
        padding: 14px;
        border: 1px solid var(--color-danger-border);
        background: var(--color-danger-bg);
        color: var(--color-danger);
        font-size: 12px;
        line-height: 1.7;
      }
      .back-link {
        display: inline-flex;
        gap: 12px;
        margin-top: 28px;
        color: var(--color-accent);
        font-size: 12px;
        font-weight: 650;
        text-decoration: none;
      }
      @media (max-width: 520px) {
        .auth-card {
          margin-top: 9vh;
          padding: 28px 22px;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInPage {}
