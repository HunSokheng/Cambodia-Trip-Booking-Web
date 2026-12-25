# Red, Gold and Chrome UI Theme

The shared Angular theme uses one brand palette across public pages, authentication, customer pages and admin pages. The implementation keeps the existing route structure, page content, API calls and theme toggle unchanged.

## Color roles

- **Red** is the primary brand/action color for primary calls to action, active links and brand marks.
- **Gold** is a premium highlight for restrained accents, featured labels and selected states. It is not a replacement for warning-state colors.
- **Chrome** is the neutral silver family for borders, dividers, muted surfaces and secondary UI.
- Geist remains the typography direction; the page loads Geist from Google Fonts and keeps Inter/system fallbacks.

## Shared tokens

| Token                     | Light     | Dark      | Role                 |
| ------------------------- | --------- | --------- | -------------------- |
| `--color-brand-red`       | `#b42318` | `#f97066` | Brand accent         |
| `--color-brand-gold`      | `#9a6700` | `#e8b84a` | Premium accent       |
| `--color-brand-gold-soft` | `#fff7e6` | `#2b2110` | Subtle gold surface  |
| `--color-chrome`          | `#71717a` | `#a1a1aa` | Neutral chrome       |
| `--color-chrome-border`   | `#d4d4d8` | `#383838` | Borders and dividers |

The existing `--color-accent` remains the primary red action token so existing components continue to inherit the brand color without changing their behavior.

## Design constraints

- Keep the palette consistent across public, sign-in, customer and admin experiences.
- Use gold sparingly; do not turn every card or button gold.
- Preserve readable text contrast, visible keyboard focus, reduced-motion support and responsive layouts.
- Keep warning, danger and success colors semantically distinct from brand accents.
- Do not replace existing business data, routes, authorization or API behavior as part of a visual theme change.

## Validation

This theme change requires the repository's normal Angular build, formatting, lint, unit tests, browser tests and manual light/dark responsive review before merge. A source change or a successful CI run alone is not proof of full end-to-end correctness.
