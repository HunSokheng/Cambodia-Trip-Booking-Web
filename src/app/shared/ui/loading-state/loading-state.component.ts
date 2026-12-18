import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ctb-loading-state',
  standalone: true,
  template: `
    <div class="loading-state" role="status" aria-live="polite" aria-busy="true">
      <span class="spinner" aria-hidden="true"></span>
      <span>{{ label() }}</span>
    </div>
  `,
  styles: [
    `
      .loading-state {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        min-height: 120px;
        color: var(--color-muted, #737373);
        font-size: 12px;
      }
      .spinner {
        width: 18px;
        height: 18px;
        border: 2px solid var(--color-border, #ebebeb);
        border-top-color: var(--color-accent, #b42318);
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .spinner {
          animation-duration: 2s;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingStateComponent {
  readonly label = input('Loading…');
}
