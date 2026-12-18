# Architecture

The application uses a standalone-first, feature-oriented Angular architecture with strict TypeScript and lazy route boundaries.

## Layer boundaries

- **Core:** singleton infrastructure such as HTTP, API configuration, authentication/session state, authorization guards, global error handling, and theme state.
- **Features:** business capabilities. Each feature owns its routes, page components, domain models, data-access services, and tests.
- **Shared:** reusable UI components, directives, pipes, and generic pages. Shared code must not depend on a specific feature.
- **Layouts:** public, customer, and administration navigation and page shells.
- **State:** cross-feature state only when it has multiple real consumers; prefer local component state otherwise.

## Project structure

```text
src/app/
  core/
    api/                 typed HTTP boundary and normalized API errors
    auth/                session model, session store, RBAC guard
    theme/               signal-based color theme
  shared/
    ui/                  status badge, loading state, empty state
    pages/               403 and 404 pages
  layouts/
    public/
    customer/
    admin/
  features/
    auth/
    home/
    destinations/
    trips/
    bookings/
    payments/
    customers/
    dashboard/
    reports/
    settings/
  state/
src/environments/
docs/
.github/workflows/
```

## Reactive model

- Use Signals for local state, derived view state, and session presentation.
- Use RxJS for HTTP streams, cancellation, and event-driven asynchronous flows.
- Keep HttpClient inside data-access services; do not issue requests from templates or page components.
- Use typed reactive forms for user input and surface server validation errors safely.
- Do not introduce a global store until a feature has state shared across independent routes.

## Security boundaries

- Client route guards are not a security boundary. The backend must authorize every protected operation and enforce resource ownership.
- The current session store is an in-memory boundary only. It is not a login provider, token store, or production session implementation.
- Authentication and booking flows remain disabled until an identity provider and API contract are approved.
- Do not persist bearer tokens in localStorage or sessionStorage.
- Payment processing must use provider-hosted/tokenized checkout and server-verified payment status.

## Related documents

- [Detailed implementation plan](implementation-plan.md)
- [API contract status](../api/README.md)
- [Security baseline](../security/README.md)
- [Production readiness checklist](../quality/production-readiness.md)
