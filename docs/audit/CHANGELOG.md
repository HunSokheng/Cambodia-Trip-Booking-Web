# Audit and Repair Changelog

Date: 2026-12-22

## Frontend PR #51

- `74beec3` — test: provide a real router target and await public navigation test stability; addresses NG0205 teardown race.
- `4964414` — fix: remove the incorrect accessible name from the public brand/home link.
- `6234e19` — fix: use the correct gold foreground token for About-page numbered values.
- `e5d5c10` — test: add staging API-read checks for admin customers, customer favorites, and customer bookings.
- `34b98b4` — test: simplify staging API response assertions; latest Angular CI passed.

## Backend branch

Repository: HunSokheng/Cambodia-Trip-Booking-App  
Branch: `feature/supabase-backend`  
Latest snapshot: `295715e185d6feb757b34dedbd54333819064d45`

- Added a repository migration matching the applied payment-review column restrictions.
- Added a private SECURITY DEFINER payment-review helper and SECURITY INVOKER public wrapper.
- Added SQL regression assertions for the public/private privilege boundary.
- Added the remote foreign-key-index migration to the repository.
- Added Worker favorites list/create/delete routes with RLS-scoped user ownership.
- Added fixed-host proxy routes for administrator customer directory/invitations.
- Added Worker regression tests for favorites and admin proxy behavior.
- Updated hosting documentation with required ADMIN_API_ORIGIN and Render secret/CORS requirements.
- Increased the Worker administrator proxy timeout to 12 seconds to allow for Render cold starts.

## Connected staging Supabase changes

Applied:

- `20261221170921_restrict_payment_review_columns`
- `20261221171019_isolate_admin_payment_review_privilege`

Verified:

- Customer UPDATE grants to booking status/payment-verification metadata are revoked.
- Public payment-review RPC is SECURITY INVOKER.
- Private helper is SECURITY DEFINER, authenticated-only, and role-checked.
- Supabase security advisor no longer reports the exposed public payment-review SECURITY DEFINER function.
- Re-ran the existing idempotent profile-bootstrap logic: 4 Auth users now have 4 profiles.

No booking rows, payment rows, customer passwords, role assignments, or production database records were changed.

## Deployment status

- No merge to develop.
- No production Render deployment.
- No production Cloudflare Worker deployment.
- No production database changes.
- PR #51 remains open and draft.


## Continuation — 2026-12-22

### Frontend PR #51
- `f0c1b39` — added typed support-ticket and notification API contracts.
- `fe6aaaa` — connected customer support and notification pages to the API.
- `b2b266b`, `a249b27`, `79a184f` — added admin support queue and separate operator support route.
- `0301af2`, `69fce35` — added customer/admin support and notification UI tests.
- `59ec7ad` — corrected support form whitespace validation.
- Added session refresh-token rotation and proactive renewal, with unit tests.
- Added Render CSP and a static CSP validator in Angular CI.

### Backend draft PR #21
- `6799bb4` — created focused backend API/Worker/database integration branch from `main`.
- `19abd60` — added per-IP Worker rate-limit bindings and fail-closed handling.
- `19d5b5b` — added staging Worker HTTP smoke tests.
- `6ca56e5` — added customer support tickets, notifications, RLS and triggers.
- `f9aaab4` — aligned support migration filename to the version recorded in staging.
- `84fa92f` — documented staging verification and deployment boundaries.

### Staging
- Applied `20261221175850_customer_support_notifications`.
- Added one QA-only destination and one QA-only trip.
- Rollback-only DB transaction passed booking/cancellation, support-ticket authorization, staff reply, notification generation/read and cross-customer isolation.
- Deployed the staging Worker with staging-only bindings and rate limits. HTTP smoke and new CI runs remain pending.
