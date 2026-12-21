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


## Continuation API additions — 2026-12-22

### Customer endpoints
- `GET /v1/notifications` — list the authenticated customer's notifications.
- `PATCH /v1/notifications/:id` — mark an owned notification as read.
- `GET /v1/support/tickets` — list the authenticated customer's support tickets.
- `POST /v1/support/tickets` — create a ticket; server derives `user_id` from the bearer subject.
- `GET /v1/admin/support/tickets` — staff-only queue under Supabase RLS.
- `PATCH /v1/admin/support/tickets/:id` — staff-only status/reply update under Supabase RLS.

The `support_tickets` table uses customer-owner and support-staff policies. The `notifications` table is owner-readable and only `read_at` is client-updatable. Database triggers create notifications for booking creation/status changes, payment status changes and support replies.

### Staging Worker
A separate staging Worker is deployed at `https://cambodia-trip-booking-staging-api-edge.hunsokheng676.workers.dev`, configured for the staging Supabase project and staging Render API host. It has 10/min auth-sensitive and 120/min general API Rate Limiting bindings per Cloudflare location. Production Worker remains unchanged.

### Verification boundary
Staging database RLS/workflow transaction passed for booking creation/cancellation, support ticket owner/staff access, notifications and cross-user isolation. Live HTTP Worker smoke is committed in backend PR #21 but has not run successfully. New frontend and backend CI evidence is pending.
