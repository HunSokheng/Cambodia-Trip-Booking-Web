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

## Continuation update — 2026-12-22

Frontend PR #51 now contains customer support ticket and notification API contracts, customer support and notification UI, admin support queue, and a separate Operator-only support route. It also contains refresh-token rotation/proactive renewal and a Render CSP validator. Tests were added for session refresh, support requests, notifications and admin replies. CI still needs to pass on the latest commits.

Backend draft PR #21 isolates API/Worker/database integration from the unrelated Flutter branch. It adds per-IP Worker rate limiting, staging HTTP smoke tests, support-ticket and notification tables with RLS and triggers, customer and staff endpoints, and migration filename reconciliation. A corrective grant migration removes inherited table-level permissions.

Staging now contains one QA-only destination and one QA-only trip. The support/notification migration and grant correction were applied. A rollback-only database transaction passed booking/cancellation, support ownership, staff reply, notification generation/read and cross-customer isolation. The separate staging Worker is deployed with staging-only bindings. Live HTTP smoke and new CI results remain pending.

## Latest frontend verification — 2026-12-22

Frontend branch CI now passes the support/notification UI, session refresh and CSP validator. Angular CI passed 113 unit/integration tests, 19 browser/accessibility tests and 2 portal-shell tests; Lighthouse 100/100/96/100. Frontend Security Scans and staging browser validation passed, with 2 Operator/Super Admin tests skipped. Backend integration remains in draft PR #21; the staging Worker still returns 503 for the public trips endpoint and needs upstream connectivity resolution.

## Latest backend verification — 2026-12-22

Backend draft PR #21 is now CI-green: 22 Node API tests, 16 Worker tests, 47 pgTAP assertions, backend security scans and staging Worker HTTP smoke all passed. The final staging Worker is active at 100% on workers.dev and temporary diagnostics have been removed. Frontend PR #51 is also CI-green with 113 unit/integration, 19 browser/accessibility and 2 portal-shell tests, plus 3 public and 2 authenticated staging tests; 2 Operator/Super Admin cases remain skipped. Production remains NO-GO and several admin workflows remain unfinished.
