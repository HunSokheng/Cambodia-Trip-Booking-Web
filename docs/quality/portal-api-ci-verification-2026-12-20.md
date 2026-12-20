# Portal and API Verification Addendum — 2026-12-20

## Scope

- Customer portal route reuse: child-route and booking-ID changes update the active page, clear stale state, and reload the relevant data.
- Admin portal route reuse: child-route changes update page metadata, clear stale messages and forms, and load the corresponding page data.
- Portal browser coverage: the authenticated-admin test navigates 14 admin routes. The authenticated-customer test navigates 7 customer routes plus booking detail and cancellation routes. Both use a 390px viewport and check headings and horizontal overflow.
- Portal page tests use a synthetic token and mocked API responses. They verify frontend routing, rendering, and responsive layout; they do not prove live customer data, CRUD operations, or backend authorization.
- A separate Staging Authentication workflow checks real staging sign-in and role authorization.

## Environment configuration

- Production API base URL: `https://cambodia-trip-booking-prod-api-edge.hunsokheng676.workers.dev`, configured in `src/environments/environment.prod.ts`.
- Staging API base URL: `https://cambodia-trip-booking-staging-api.onrender.com`, configured in `src/environments/environment.staging.ts`.
- Both production and staging configurations disable development fixtures. The default development configuration enables fixtures and has an empty API base URL.
- A configured URL does not prove the remote API is healthy, connected to its database, or ready for transactions. Live production API health, CORS, database connectivity, and end-to-end business operations remain unverified.

## CI evidence

The earlier verified revision `a28a3bdecd1b0a331fe5e67640ecf887a35be69e` passed the following workflows:

- [Angular CI](https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/actions/runs/50604966876)
- [Security Scans](https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/actions/runs/50604966866)
- [Staging Browser Validation](https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/actions/runs/50604966851)

Those results apply only to that earlier revision, not automatically to later commits.

## Remaining verification

- Notifications, support tickets, schedules, availability, refunds, user administration, role assignment, reporting metrics, and immutable audit logs depend on verified backend contracts and authorization. The frontend must not simulate these operations.
- Manual accessibility review remains outstanding, including keyboard-only use, Khmer typography, screen-reader behavior, and WCAG 2.2 AA.
- Production API health and live transactional workflows remain outstanding.

## Release status

PR [#36](https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/pull/36) must pass all required checks and review before merge. A successful PR check is not proof of a production deployment. No production migration or infrastructure change is included here.
