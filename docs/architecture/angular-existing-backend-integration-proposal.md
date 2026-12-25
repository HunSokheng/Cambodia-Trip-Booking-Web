# Existing Node API and Supabase Integration Proposal

**Status:** Source-verified proposal only. No live integration, backend change, database migration or infrastructure change is authorized.

## Recommendation

Reuse the existing Node.js REST API and Supabase PostgreSQL/Auth. Do not create a replacement backend or database. The API source was inspected read-only in `HunSokheng/Cambodia-Trip-Booking-App`, branch `feature/supabase-backend`. The Angular environment still has an empty `apiBaseUrl`; no API requests are enabled.

The current deployed API is `https://cambodia-trip-booking-app.onrender.com`. A live HTTP/CORS probe could not complete in this execution environment because external DNS resolution failed. All route details below are source-verified, not live HTTP-verified.

## Endpoint inventory

| Feature                  | Existing endpoint                                  | Contract evidence                                                       | Readiness / gap                                                                             |
| ------------------------ | -------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Health                   | GET /health/live, GET /health/ready                | JSON health status                                                      | Live reachability probe pending                                                             |
| Public catalog           | GET /v1/destinations, GET /v1/trips                | Published rows; trip list joins destination                             | Candidate for read-only integration; prior audit recorded zero rows                         |
| Identity                 | POST /v1/login, POST /v1/register                  | Email/password; registration also accepts fullName                      | Session lifecycle, email confirmation, MFA, rate limits and token storage approval required |
| Session                  | POST /v1/refresh, POST /v1/logout                  | Refresh token body; bearer token forwarded                              | Rotation/reuse detection and revocation contract required                                   |
| Profile                  | GET/POST /v1/profile                               | Profile projection; save RPC fields p_name, p_phone, p_email, p_country | DTO and profile ownership verification required                                             |
| Role                     | GET /v1/me/role                                    | Returns current_user_role()                                             | Backend roles traveller/owner/admin do not match product taxonomy                           |
| Customer bookings        | GET/POST /v1/bookings                              | Booking request list and request_trip RPC                               | USD-only pricing, no inventory holds, limited lifecycle                                     |
| Cancellation             | POST /v1/bookings/cancel                           | Own future requested booking can be cancelled                           | Cancellation policy, fees and refund rules not defined                                      |
| Payment submission       | POST /v1/bookings/payment                          | p_booking_id and p_reference; manual ABA KHQR                           | No evidence upload or automated ABA verification                                            |
| Admin bookings           | GET /v1/admin/bookings                             | Booking request list; RLS/admin checks                                  | Role mapping, pagination and operator scope required                                        |
| Payment review           | POST /v1/admin/bookings/payment                    | p_booking_id, p_approved, p_note                                        | Audit trail and finance separation-of-duties approval required                              |
| Destination CRUD         | GET/POST /v1/admin/destinations; PATCH/DELETE /:id | Validated destination fields                                            | Audit, archive and image-storage contract required                                          |
| Trip CRUD                | GET/POST /v1/admin/trips; PATCH/DELETE /:id        | Validated trip fields including currency and capacity                   | No departure-instance inventory or schedule CRUD resource                                   |
| Favorites                | No REST route                                      | Supabase favorites table exists                                         | API wrapper and ownership contract required                                                 |
| Refunds                  | None                                               | No refund RPC/table found                                               | Refund policy, ledger and execution absent                                                  |
| Support/notifications    | None                                               | No routes found                                                         | Ticket and delivery contracts absent                                                        |
| User/role administration | None                                               | private.user_roles contains owner/admin                                 | Scoped role APIs, MFA and immutable audit required                                          |

## Request, response and transport findings

- API prefix: `/v1`; no version negotiation or OpenAPI document was found.
- Responses are JSON. Auth returns `access_token` and optional `refresh_token`; registration can return HTTP 202 with `requires_email_confirmation: true`.
- The wrapper emits `X-Request-ID`, `Cache-Control: no-store`, `X-Content-Type-Options`, CSP and HSTS headers.
- Common errors: 400 invalid input, 401 missing/invalid sign-in, 403 origin denied, 404 unknown route/record, 503 upstream failure. Many upstream errors are normalized to a generic `error` field.
- No pagination/filter/sort contract was found. Current list routes proxy fixed PostgREST queries; do not assume query parameters are supported.
- The Node API checks an exact `WEB_ORIGIN` and returns 403 for a different Origin. Preflight advertises Authorization, Content-Type and GET/POST/PATCH/DELETE/HEAD/OPTIONS. The Angular origin has not been verified against the deployed allowlist.
- The API uses the Supabase publishable key plus caller bearer token; Supabase RLS/RPC is relied on for data authorization. Never place a Supabase service-role secret in Angular.

## Compatibility and approval matrix

| Angular feature                    | Compatibility                  | Required change / approval                                                                              |
| ---------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Public destinations and trips      | Partial                        | Verify live CORS and response DTOs; publish catalog records; add pagination/filter contract if required |
| Registration/login/recovery        | Partial                        | Approve secure session design, refresh rotation, recovery, email verification, MFA and abuse controls   |
| Customer profile/history           | Partial                        | Confirm DTOs, ownership policies, pagination and session adapter                                        |
| Saved items                        | Missing API route              | Add reviewed API wrapper or approve an alternative RLS design                                           |
| Booking/cancellation               | Incompatible with requirements | Approve inventory holds, lifecycle, idempotency, cancellation deadlines and currency rules              |
| Payment verification               | Partial                        | Existing manual ABA reference/review only; approve reviewer controls, audit and reconciliation          |
| Admin catalog                      | Partial                        | Approve role mapping, resource scopes, audit, concurrency and deletion/archive policy                   |
| Availability/schedules             | Missing                        | Design departure-instance inventory and atomic capacity model                                           |
| Refunds                            | Missing                        | Approve policy, ledger, provider/finance execution and reconciliation                                   |
| Users/roles/reports/audit/settings | Missing                        | Define scoped server endpoints, MFA, immutable audit and reporting semantics                            |

## Affected systems and risks

| System              | Risk                                                             | Required gate                                                                             |
| ------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Angular application | Client-only guards could be mistaken for security                | Backend authorization remains authoritative                                               |
| Render Node API     | CORS denies the Angular origin                                   | Verify in staging; production config change requires approval                             |
| Supabase Auth       | Token/session lifecycle not specified for browser                | Approve HttpOnly-cookie/BFF or another secure architecture; CSRF and refresh controls     |
| Supabase RLS        | Existing roles are Owner/Admin and policy warnings were reported | Review policies, leaked-password protection, indexes and privilege boundaries             |
| Booking RPC         | USD-only, whole-unit price and existing 5% fee                   | Preserve behavior until finance/business approval                                         |
| Supabase schema     | No departure inventory/hold ledger or refund ledger              | Design and test additive schema changes; reconcile migration history first                |
| ABA KHQR            | Human reference review only                                      | Approve payment policy, reviewer audit and reconciliation; no provider automation assumed |
| Render services     | Existing API configuration differs from Blueprint                | No service settings changed; separate explicit infrastructure approval                    |

## Proposed migration and activation sequence

1. Freeze and approve an OpenAPI contract: DTOs, errors, pagination, filtering, timestamps, versioning and idempotency.
2. Verify the exact Angular origin and all CORS preflight paths in a staging environment.
3. Approve secure browser session architecture, email verification, recovery, refresh rotation, MFA and CSRF protections.
4. Approve the four product roles and server-side permission scopes before any role migration.
5. Approve booking lifecycle, departure inventory, atomic holds, cancellation, expiration, USD/KHR pricing and fees.
6. Validate manual ABA KHQR in staging; approve evidence handling, immutable audit and refund ledger separately.
7. Enable public read-only catalog first; then customer reads; then approved mutations in isolated, gated releases.
8. Before production schema changes: backup, migration-history reconciliation, staging rehearsal, rollback plan and explicit owner approval.

No step in this sequence is executed by this document.

## Decisions requiring approval

- API contract, pagination, versioning and error schema.
- Exact CORS origin and any Render configuration change.
- Browser session/token storage, refresh, CSRF, MFA and account recovery.
- Customer/Operator/Admin/Super Admin mapping and operator assignment scope.
- USD/KHR storage, precision, rounding, service fee, discounts, tax and settlement.
- Capacity, hold expiry, booking confirmation, cancellation and refund eligibility.
- Manual ABA KHQR review controls, evidence retention and refund process.
- Supabase security-advisor remediation and migration-history reconciliation.
- Any production schema, service configuration or deployment change.

## Non-change declaration

No live HTTP request succeeded in this environment. Node API and Supabase migration source were inspected read-only. No Flutter source, Node API source, Supabase data/policies, production database, Render settings, secrets or production deployment were changed.
