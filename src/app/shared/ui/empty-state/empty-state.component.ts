import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ctb-empty-state',
  standalone: true,
  template: `
    <section class="empty-state" role="status">
      <span class="empty-icon" aria-hidden="true">{{ icon() }}</span>
      <h2>{{ title() }}</h2>
      <p>{{ description() }}</p>
    </section>
  `,
  styles: [
    `
      .empty-state {
        display: grid;
        justify-items: center;
        padding: 56px 24px;
        border: 1px dashed var(--color-border, #ebebeb);
        text-align: center;
      }
      .empty-icon {
        display: grid;
        place-items: center;
        width: 42px;
        height: 42px;
        background: var(--color-surface, #fafafa);
        color: var(--color-muted, #737373);
        font-size: 20px;
      }
      h2 {
        margin: 18px 0 7px;
        color: var(--color-text, #171717);
        font-size: 16px;
        letter-spacing: -0.03em;
      }
      p {
        max-width: 380px;
        margin: 0;
        color: var(--color-muted, #737373);
        font-size: 12px;
        line-height: 1.7;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly icon = input('◇');
}
