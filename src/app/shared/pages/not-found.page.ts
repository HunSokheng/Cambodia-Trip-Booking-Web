import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'ctb-not-found-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="not-found">
      <p class="eyebrow">404 · PAGE NOT FOUND</p>
      <h1>This path hasn't<br />been discovered.</h1>
      <p>The page may have moved, or the address may be incorrect.</p>
      <a routerLink="/">Return to home <span aria-hidden="true">→</span></a>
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
        color: var(--color-accent);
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
        color: var(--color-accent);
        text-decoration: none;
        font-weight: 650;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {}
