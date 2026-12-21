# API Integration Report

## Current topology

### Production frontend

The production Angular environment points to the Cloudflare Worker:
`https://cambodia-trip-booking-prod-api-edge.hunsokheng676.workers.dev`

The checked-in Worker implementation calls Supabase directly with the publishable key for normal public/auth/customer operations. It does not hold a service-role key.

The separate Render Node API is:
`https://cambodia-trip-booking-production-api.onrender.com`

The updated Worker branch proxies only administrator customer directory/invitation requests to this fixed Render host. The change is not deployed.

### Staging frontend

Staging Angular calls its Render Node API directly:
`https://cambodia-trip-booking-staging-api.onrender.com`

Staging browser tests successfully read administrator customers, customer favorites, and customer bookings.

The backend Worker fix is committed on `feature/supabase-backend`, but that branch is 62 commits ahead and 6 behind `main` and has no focused PR. The fix is not part of frontend PR #51 and has not been deployed.

## Route surface

Approximately 33 method/path shapes are represented across fixed route maps and dynamic handlers, including:

- Public destinations and trips.
- Authentication: register, login, refresh, logout, password recovery/update.
- Profile and role.
- Customer bookings, payment reference, cancellation, favorites.
- Administrator bookings, customers, payment review.
- Administrator destination/trip catalogue CRUD.
- Liveness and readiness.

Automated regression suites: 20 Node API tests and 13 Worker tests. These are route-group regression tests, not a claim that every route has an isolated live production test.

## Worker repair

The production Angular API base URL is the Worker, but the prior Worker route implementation lacked:

- GET/POST/DELETE customer favorites.
- GET/POST administrator customer directory/invitation.

The backend branch now:

- Adds favorites list/create/delete.
- Derives favorite user_id from the bearer JWT subject and relies on Supabase RLS for ownership.
- Validates favorite IDs and payloads.
- Proxies GET/POST /v1/admin/customers only to the fixed Render production API hostname.
- Fails closed if ADMIN_API_ORIGIN is missing or invalid.
- Forwards the bearer token and frontend Origin to Render.

Worker regression tests: 13 passed.

Required configuration before deployment:

```text
ADMIN_API_ORIGIN=https://cambodia-trip-booking-production-api.onrender.com
```

## Secrets and CORS

- Production Render API is missing SUPABASE_SERVICE_ROLE_KEY. Customer invitations fail closed until it is configured as a Render server-side secret.
- Do not put the service-role key in Angular, Cloudflare Worker source, public variables, logs, or Git.
- Render WEB_ORIGIN / WEB_ORIGINS values are masked. Verify the production frontend origin is allowed.
- Worker WEB_ORIGIN is an exact-origin CORS setting; verify it matches the production frontend.
- Production Render SUPABASE_URL value is masked, so the production API's database target is not confirmed.

## Health endpoints

- /health/live: process liveness.
- /health/ready: database-backed readiness.
- Production Render health check currently uses /health/live.
- Staging Render health check uses /health/ready.

## Connected staging database

- 4 published destinations; 0 trips.
- 4 Auth users; 4 profiles after idempotent backfill.
- 0 booking requests; 0 favorites.
- One elevated admin role assignment.
- RLS enabled on inspected public/private tables.
- Private schema is not listed in exposed PostgREST schemas.

## External integration gaps

- Contact form is disabled; no authorized mail/ticket delivery integration is connected.
- Payment workflow is manual ABA/KHQR reference submission; no automated payment provider, webhook, or refund workflow was verified.
- Notifications/support APIs are not implemented as full customer workflows.
- Booking capacity/availability inventory is not verified; current request flow should not be presented as a guaranteed seat reservation.

## Continuation update — 2026-12-22

Customer endpoints now include GET /v1/notifications, PATCH /v1/notifications/:id, GET /v1/support/tickets and POST /v1/support/tickets. Staff endpoints include GET /v1/admin/support/tickets and PATCH /v1/admin/support/tickets/:id. The API derives ticket ownership from the bearer subject; the client cannot choose a different user_id.

The support_tickets table uses customer-owner and support-staff RLS policies. The notifications table is owner-readable and only read_at is client-updatable. Notification inserts are trigger-only. Booking creation/status changes, payment status changes and support replies create notifications.

A separate staging Worker is deployed at https://cambodia-trip-booking-staging-api-edge.hunsokheng676.workers.dev with staging Supabase and Render API origins. Cloudflare Rate Limiting bindings apply 10 authentication-sensitive and 120 general API requests per minute per location. Production Worker remains unchanged. Staging database authorization/workflow tests passed in a rollback-only transaction; live HTTP smoke and new CI remain pending.

## Latest frontend verification — 2026-12-22

Frontend CI for the new support/notification endpoints and pages passed. The backend API/Worker branch contains corresponding routes and database policies. Staging database authorization tests passed, but the latest backend Worker smoke remains blocked on the public trips endpoint returning 503. The staging-only diagnostics route is being used to isolate the Supabase upstream response; no production changes were made.

## Latest backend verification — 2026-12-22

The final staging Worker deployment is active at 100% on workers.dev. Backend API CI passed 22 Node API tests and 16 Worker tests. Staging HTTP smoke passed liveness, public trips JSON/CORS, unauthorized customer/admin/support/notification endpoints and hostile-origin denial. Supabase Local Database CI passed 47 pgTAP assertions. The staging database transaction also passed booking/cancellation and support/notification RLS checks. Production Worker/API/database settings remain unchanged.

 
## Current backend integration evidence — 2026-12-22

The focused backend integration is in draft PR #21, branch `integration/backend-api-worker-security`, based on `main`. GitHub compare confirms 29 commits ahead and 0 behind, with 27 changed files limited to backend hosting, Supabase migrations/tests, CI, and integration documentation. No Flutter client files are included. Latest backend code head `45074d731889b8f2ed142a0f9ea50019289094f9` passed API CI (22 Node API and 16 Worker tests), backend security scans, local Supabase CI (47 pgTAP assertions), and staging Worker HTTP smoke.

The staging Worker is active at 100% at `https://cambodia-trip-booking-staging-api-edge.hunsokheng676.workers.dev`. It uses staging-only Supabase/Render configuration and fail-closed Cloudflare rate-limit bindings (10 auth-sensitive and 120 general requests per minute per Cloudflare location). Worker admin proxy uses a fixed Render-host allowlist and manual redirect handling. Production Worker was not modified.

Staging Supabase project `qhgbofzxbemoojbkpllb` is active and healthy. Remote migration metadata lists 12 versions. The integration branch stores canonical filenames for those versions; metadata does not expose the historical SQL bodies, so schema/function equivalence is not claimed. No remote migration repair or push occurred. Read-only staging counts: 5 destinations, 1 trip, 0 bookings, 0 support tickets, 0 notifications, and 4 profiles. Rollback-only booking/cancellation and support/notification RLS tests passed.

Production remains unverified: the Render production API lacks `SUPABASE_SERVICE_ROLE_KEY`; its `SUPABASE_URL` is masked; production Worker admin proxy origin and CORS allowlists are not verified; and production deployment is intentionally withheld. Dedicated Operator/Super Admin accounts remain unavailable. Contact delivery, automated payment verification/refunds, schedules, availability, scoped roles, audit logs, and system settings are not complete.
