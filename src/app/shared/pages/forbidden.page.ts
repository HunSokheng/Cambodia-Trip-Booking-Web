import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'ctb-forbidden-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="message-page">
      <p class="eyebrow">403 · ACCESS RESTRICTED</p>
      <h1>You don't have access to this area.</h1>
      <p>Ask an administrator if you believe this is a mistake.</p>
      <a routerLink="/">Return to the homepage</a>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        min-height: 100vh;
        background: var(--color-page);
        color: var(--color-text);
      }
      .message-page {
        max-width: 720px;
        margin: auto;
        padding: 18vh 28px;
      }
      .eyebrow {
        color: var(--color-accent);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.16em;
      }
      h1 {
        max-width: 620px;
        font-size: clamp(42px, 7vw, 72px);
        letter-spacing: -0.06em;
        line-height: 1;
      }
      p:not(.eyebrow) {
        color: var(--color-muted);
        line-height: 1.7;
      }
      a {
        display: inline-block;
        margin-top: 24px;
        color: var(--color-accent);
        font-weight: 650;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForbiddenPage {}
