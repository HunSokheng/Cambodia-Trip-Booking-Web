import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral';

@Component({
  selector: 'ctb-status-badge',
  standalone: true,
  template: '<span class="badge" [attr.data-tone]="tone()">{{ label() }}</span>',
  styles: [
    `
      .badge {
        display: inline-flex;
        align-items: center;
        min-height: 23px;
        padding: 4px 8px;
        border: 1px solid var(--color-border, #ebebeb);
        color: var(--color-muted, #737373);
        font-size: 10px;
        font-weight: 650;
        line-height: 1;
      }
      .badge[data-tone='success'] {
        border-color: #b7dfc5;
        background: #f0faf3;
        color: #216e39;
      }
      .badge[data-tone='warning'] {
        border-color: #ead7a5;
        background: #fffbeb;
        color: #805b10;
      }
      .badge[data-tone='danger'] {
        border-color: #efc1bd;
        background: #fff5f4;
        color: #a1261d;
      }
      :host-context([data-theme='dark']) .badge[data-tone='success'] {
        background: #10271a;
        color: #91d5a7;
        border-color: #285b39;
      }
      :host-context([data-theme='dark']) .badge[data-tone='warning'] {
        background: #2b2110;
        color: #e8c77b;
        border-color: #5b4721;
      }
      :host-context([data-theme='dark']) .badge[data-tone='danger'] {
        background: #2d1514;
        color: #f2a19a;
        border-color: #6b302c;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  readonly label = input.required<string>();
  readonly tone = input<StatusTone>('neutral');
}
