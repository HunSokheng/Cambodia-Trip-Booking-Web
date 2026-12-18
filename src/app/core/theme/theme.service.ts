import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable, signal } from '@angular/core';

export type ColorTheme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly themeState = signal<ColorTheme>('light');

  readonly theme = this.themeState.asReadonly();
  readonly isDark = () => this.themeState() === 'dark';

  constructor() {
    effect(() => {
      const theme = this.themeState();
      this.document.documentElement.dataset['theme'] = theme;
      this.document.documentElement.style.colorScheme = theme;
    });
  }

  toggle(): void {
    this.themeState.update((current) => (current === 'light' ? 'dark' : 'light'));
  }

  setTheme(theme: ColorTheme): void {
    this.themeState.set(theme);
  }
}
