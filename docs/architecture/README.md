# Architecture

## Application boundaries

The Angular application is a standalone-first frontend. Feature routes are lazy-loaded; core concerns are isolated from reusable UI and domain features.

```text
src/app/
  core/        authentication boundary, API client, interceptors, guards
  shared/      reusable UI, pipes, directives, error pages
  layouts/     public, customer, and administration shells
  features/    home, destinations, trips, bookings, payments, customers,
               dashboard, reports, and settings
  state/       cross-feature state only where justified
```

## Engineering rules

- Strict TypeScript and strict Angular template checking remain enabled.
- Prefer standalone components and route-level lazy loading.
- Use Signals for local synchronous UI state; use RxJS for asynchronous streams and cancellation.
- Keep HTTP and persistence in data-access services; keep presentation components free of transport details.
- Use typed reactive forms and server-side validation.
- Add features incrementally; do not fabricate API behavior.

## Integration boundary

The backend has not been verified as available. Build typed API interfaces and mockable adapters first. Real authentication, booking, and payment flows require a confirmed API contract and approved environment configuration.
