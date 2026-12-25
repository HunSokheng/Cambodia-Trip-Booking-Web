# Testing strategy

## Automated test layers

- **Unit:** components, pure domain functions, validators, and state transitions with Angular's Vitest builder.
- **Integration:** typed API client, HTTP interceptors, normalized errors, route guards, and authentication boundaries using Angular's HTTP testing backend.
- **End-to-end:** Playwright Chromium tests for public landing-page behavior, theme switching, mobile overflow, and automated WCAG 2.2 A/AA checks.
- **Future contract tests:** run against a non-production backend only after the OpenAPI contract, identity provider, and test environment are approved.

## CI quality gates

The GitHub Actions workflow performs a clean `npm ci`, strict TypeScript check, ESLint, Prettier verification, unit/integration tests, Playwright browser tests, production build, and a production dependency audit with a high-severity threshold.

## Current coverage boundaries

The public landing page is the only complete browser journey at this stage. Customer registration, booking, payment, and administration workflows are intentionally not simulated. End-to-end tests for those capabilities require a real backend test environment and verified API/authentication contracts.

Automated axe checks are a useful regression gate, not proof of full WCAG 2.2 AA conformance. Manual keyboard, screen-reader, zoom/reflow, focus, and content review are still required.

Never treat a successful frontend build as proof that authentication, booking, or payment works against a real backend.
