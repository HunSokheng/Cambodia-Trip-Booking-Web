# Enterprise implementation plan

## Target domains

### Public experience

- Home, destinations, trip discovery, trip details, availability search, and contact/support.
- Search and filter state is URL-addressable where useful.
- Public data is read-only until a verified API is available.

### Customer workspace

- Profile and preferences.
- Booking history, booking detail, cancellation requests, and notifications.
- All customer records are scoped and authorized by the backend.

### Administration workspace

- Overview, destinations, trip schedules, bookings, customers, users/roles, reports, and platform settings.
- Administrative actions require server-side role enforcement and audit trails.

## Feature module boundaries

Each feature should own its routes, page components, data-access services, domain models, and tests. Cross-feature contracts belong in core or shared only when genuinely reusable.

```text
src/app/
  core/
    api/                 typed HTTP boundary, error normalization, API tokens
    auth/                session model, auth adapter, guards, RBAC policy
    config/              runtime configuration
    layout/              global application shell
    theme/               design theme state
  shared/
    ui/                  reusable accessible primitives
    directives/
    pipes/
    pages/               403 and 404 states
  layouts/
    public/
    customer/
    admin/
  features/
    home/
    destinations/
    trips/
    bookings/
    payments/
    customers/
    dashboard/
    reports/
    settings/
    auth/
  state/                 cross-feature state only
```

## State and data flow

- Signals: local view state, filters, session view, and derived UI state.
- RxJS: HTTP requests, cancellation, retries with bounded policy, and event streams.
- API services: typed transport boundary; no direct HttpClient use inside presentation components.
- Forms: typed reactive forms with client validation and server validation feedback.
- Cache: introduce only with explicit invalidation and freshness requirements.

## Security design

- Session implementation depends on the selected identity provider. Prefer secure, HttpOnly, SameSite cookies managed by a backend-for-frontend when available; do not persist bearer tokens in localStorage.
- Guards are UX controls; every protected API operation must independently authorize the user.
- Roles: customer, operator, admin, super_admin. Permissions should be action/resource-based as the matrix grows.
- Add CSRF protection for cookie-authenticated mutation requests, strict CORS allowlists, rate limits, audit logging, and secure response headers.
- Payment flows must redirect to or embed a certified provider's tokenized/hosted checkout. No card data is collected by this app.

## Delivery phases and gates

1. **Foundation:** package compatibility, strict compiler settings, app shell, CI, lint/format, architecture docs.
2. **Design system:** tokens, typography, theme, navigation, forms, buttons, tables, status, loading, empty, and error states.
3. **Identity:** select identity provider, implement login/logout/session refresh, RBAC policy, CSRF, and security tests.
4. **Public catalog:** destinations, trips, search, filters, detail pages, and API contract tests.
5. **Bookings:** availability, booking creation, booking detail, cancellation, idempotency, and integration tests.
6. **Administration:** dashboard, catalog management, schedules, bookings, customers, roles, audit logs, and reports.
7. **Payments:** provider-hosted checkout, webhook-backed payment status, reconciliation, and security review.
8. **Release:** E2E, accessibility, performance budgets, dependency/secret scans, deployment preview, smoke tests, rollback rehearsal.

A phase is not considered complete until its acceptance tests pass and its API dependencies are confirmed.
