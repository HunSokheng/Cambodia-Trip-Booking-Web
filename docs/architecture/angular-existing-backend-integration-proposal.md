# Angular ↔ Existing Node.js API / Supabase Integration Proposal

**Status:** Read-only assessment and proposed integration plan; no backend, database, Flutter, Render or production changes authorized.  
**Inspected backend:** `HunSokheng/Cambodia-Trip-Booking-App`, branch `feature/supabase-backend`, deployed API service `Cambodia-Trip-Booking-App`.  
**Angular branch:** `develop`.

## 1. Executive decision

Reuse the existing Node.js REST API and Supabase PostgreSQL/Auth as the preferred candidate. Do not create a second backend or database. The backend source and migration contracts are inspectable, but direct production integration is not ready. The API has no published OpenAPI document, the live endpoint could not be reached from this execution environment for an HTTP/CORS probe, and the production CORS allowlist, auth/session behavior, role policy, financial rules and inventory semantics require approval and staging verification.

## 2. Verified system inventory

| System              | Evidence                                                         | Finding                                                                                            |
| ------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Node.js REST API    | `hosting/server.mjs` on backend feature branch                   | Existing API routes listed below; Supabase Auth and PostgREST/RPC proxy                            |
| Supabase PostgreSQL | Four checked-in migrations; prior connected read-only assessment | Five public tables: profiles, destinations, trips, booking_requests, favorites; private.user_roles |
| Supabase Auth       | Node API login/register/refresh/logout proxy                     | Password auth; token response contains access_token and optional refresh_token                     |
| RLS                 | SQL migrations and prior advisor report                          | RLS enabled; owner/admin privileged checks; review security advisor warnings                       |
| ABA KHQR            | RPCs submit_aba_payment and admin_review_payment                 | Manual reference submission/review only; no automated provider API/webhook                         |
| Angular API config  | `environment*.ts`                                                | apiBaseUrl is empty in development and production; no live API requests are enabled                |

Prior connected read-only assessment recorded five tables, four remote migrations, zero Edge Functions, and data counts of 2 Auth users, 1 profile, and zero destination/trip/booking/favorite rows at that assessment time. Counts are historical and must be refreshed before operational use.

## 3. Endpoint inventory and compatibility

All routes below are confirmed in the backend `routes` map or `matchCatalogRoute()`. They are source-verified, not live HTTP-tested in this task. API payloads are JSON; the Node wrapper normalizes many upstream failures to `{ "error": "Request unsuccessful" }`, uses 401 for missing bearer tokens, 403 for denied Origin, 404 for unknown/missing catalog records, 400 for invalid input and 503 for upstream failure. Responses include `X-Request-ID`, `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, CSP and HSTS.

| Angular feature            | Existing endpoint                                  | Contract / compatibility                                                              | Missing requirements / approval                                                                             |
| -------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Health/readiness           | GET /health/live; GET /health/ready                | JSON status; health/ready queries trips                                               | Live reachability and operational monitoring probe                                                          |
| Public destinations        | GET /v1/destinations                               | Published destination array                                                           | Public API HTTP/CORS verification; stable DTO/pagination/filters; zero rows at prior audit                  |
| Public trips               | GET /v1/trips                                      | Published trips joined to published destinations                                      | Stable DTO, pagination/filter allowlist; zero rows at prior audit                                           |
| Login                      | POST /v1/login                                     | {email,password} → {access_token,refresh_token?}                                      | Refresh rotation, storage policy, logout semantics, rate limits, MFA, session revocation                    |
| Registration               | POST /v1/register                                  | {email,password,fullName}; 200 token pair or 202 email confirmation                   | Password policy, email verification lifecycle, anti-abuse, privacy/consent                                  |
| Refresh/logout             | POST /v1/refresh; POST /v1/logout                  | Refresh body {refresh_token}; logout forwards token                                   | Rotation/reuse detection, secure cookie or in-memory token policy, revoke-all contract                      |
| Customer profile           | GET/POST /v1/profile                               | GET profile projection; POST RPC save_traveller with p_name,p_phone,p_email,p_country | DTO schema, validation limits, profile ownership, GET response shape                                        |
| Role discovery             | GET /v1/me/role                                    | Text role from current_user_role()                                                    | Current backend values traveller/owner/admin; mapping to Customer/Operator/Admin/Super Admin not approved   |
| Booking history            | GET /v1/bookings                                   | booking_requests array                                                                | Explicit customer filter/ownership proof, pagination, status/date filters                                   |
| Create reservation request | POST /v1/bookings                                  | RPC request_trip with p_trip,p_date,p_count,p_price,p_name,p_email,p_phone,p_notes    | No departure inventory/holds; USD-only integer price, 5% rounded service fee; concurrency policy incomplete |
| Cancellation               | POST /v1/bookings/cancel                           | RPC cancel_trip_request with booking ID                                               | Only requested future trip can cancel; no cancellation reason, deadline/refund policy                       |
| Payment submission         | POST /v1/bookings/payment                          | {p_booking_id,p_reference}; manual ABA KHQR; pending status                           | Payment evidence upload absent; reference ownership/idempotency/reconciliation and retention approval       |
| Admin booking queue        | GET /v1/admin/bookings                             | Authenticated booking_requests list; RLS admin controls                               | Server role map, safe pagination/filter, operator scope, PII minimization                                   |
| Admin payment review       | POST /v1/admin/bookings/payment                    | {p_booking_id,p_approved,p_note}; pending → verified/rejected                         | Dual control/limits, immutable audit, evidence and settlement reconciliation                                |
| Destination CRUD           | GET/POST /v1/admin/destinations; PATCH/DELETE /:id | Backend validates allowlisted fields; IDs are slugs                                   | Archive vs hard delete policy, optimistic concurrency, audit trail, image storage contract                  |
| Trip CRUD                  | GET/POST /v1/admin/trips; PATCH/DELETE /:id        | Backend validates trip fields, currency enum USD/KHR, capacity fields                 | No schedules/inventory instances, no approved KHR booking math, no operator assignment                      |
| Saved items                | No explicit REST route                             | Supabase favorites table exists                                                       | Add API wrapper, pagination and ownership contract or approved direct RLS design                            |
| Refunds                    | None                                               | No refund RPC/table/provider workflow found                                           | Policy, refund ledger, execution and reconciliation design                                                  |
| Support/notifications      | None                                               | No service/endpoint found                                                             | Ticket model, notification delivery, privacy and retention                                                  |
| Users/roles                | No user-directory or role-admin endpoint           | private.user_roles only owner/admin; server-managed                                   | Super-admin bootstrap, scoped role APIs, audit, MFA, approval and migration                                 |

## 4. CORS and live verification

Backend source allows an exact configured `WEB_ORIGIN` and responds to preflight with Authorization and Content-Type headers and GET, POST, PATCH, DELETE, HEAD, OPTIONS methods. It returns 403 for a different Origin. The Angular production origin was not confirmed against the deployed allowlist. The API endpoint did not resolve/reply from the current network execution environment, so no HTTP status, current response body, CORS header, live pagination or live API version can be asserted here.

Before enabling Angular HTTP calls, run from an approved staging browser origin:
1. GET /health/live and /health/ready.
2. OPTIONS preflight for each required method with Authorization and Content-Type.
3. GET /v1/destinations and /v1/trips unauthenticated.
4. Authenticated profile/role/bookings using test accounts only.
5. Verify request IDs, error mapping, timeouts, rate limiting and token expiry.
6. Publish a versioned OpenAPI schema and contract tests.

No version-negotiation or `/v2` route was found. Current path prefix is `/v1`.

## 5. Role compatibility proposal

Do not map backend Owner automatically to Super Admin without an owner-approved policy. Proposed minimum:
- Customer → backend `traveller` only after renaming/normalizing the public role claim; customer owns own profile/favorites/bookings.
- Operator → new server-enforced permission set for assigned trips/bookings only; cannot map to current owner/admin.
- Admin → existing backend `admin`, subject to explicit scope and finance permissions.
- Super Admin → candidate mapping from `owner`, only after approval, MFA, break-glass controls, audit and least-privilege review.

This is a proposal, not a role migration. Current backend role table only allows owner/admin, and default role is traveller. Existing client-side guards are navigation UX only; server-side RLS/RPC/API authorization remains authoritative.

## 6. Booking and currency policy decisions

Keep existing RPC behavior unchanged until approved. Existing booking logic accepts USD only, whole-unit per-person pricing, enforces max_group_size and weekday/date checks, snapshots price, and calculates a 5% service fee rounded to a whole USD unit. An open request uniqueness rule prevents duplicate requested rows for the same customer/trip/date, but this is not an inventory hold or concurrency-safe trip capacity ledger.

Business approval required for:
- Trip departure-instance model, capacity units, hold expiry, locking/atomic decrement and overbooking response.
- Reservation states and transitions; request vs confirmed distinction.
- Booking expiry and payment deadline; retry/idempotency.
- Cancellation deadline, fees, refund eligibility and exceptions.
- USD and KHR price storage, minor-unit precision, KHR rounding, tax/service fee and settlement.
- Whether any exchange rate is used, who sets it, effective timestamp and rate lock. No rate is assumed or invented.
- Discount eligibility, stacking, caps and snapshot behavior.
- Payment confirmation state and operator/customer notifications.

## 7. Manual ABA KHQR integration proposal

Initial UI can present policy-approved instructions and read-only status. Do not enable submission or evidence upload until the API/security contract is verified. Existing source accepts a payment reference only; it does not upload evidence or verify payment with ABA automatically. Admin review requires existing Owner/Admin server permission and changes pending payment to verified/rejected. No refund processing endpoint exists. Do not introduce PayWay or another paid provider without approval.

Required hardening: immutable payment event/audit trail, unique idempotency, duplicate reference handling, amount/currency matching, reviewer identity, review reason, attachment malware/type/size validation if uploads are later approved, retention/deletion policy, reconciliation and refund ledger.

## 8. Risks and affected systems

| Risk                                    | Affected system                        | Mitigation / gate                                                                  |
| --------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------- |
| CORS denies Angular                     | Render Node API                        | Verify approved exact origin in staging; production config change needs approval   |
| Role mismatch/privilege escalation      | Node API, Supabase RLS, Angular guards | Approve role matrix; server-enforced tests; no client-only authorization           |
| USD-only RPC vs USD/KHR product         | Supabase RPC, booking UI               | Keep transaction UI disabled; approve schema/calculation first                     |
| No inventory hold/capacity ledger       | Supabase trips/bookings                | Design transactional inventory before availability or confirmation                 |
| Existing service fee is unapproved      | Booking RPC and customer totals        | Preserve existing behavior; owner decision before change                           |
| Manual payment is not provider-verified | ABA workflow, admin finance            | Label pending until human review; immutable audit and reconciliation               |
| No refund workflow                      | API/database/finance                   | Approve refund policy and ledger; no UI action until implemented                   |
| Empty catalog data                      | Supabase/public pages                  | No fixture inventory in production; content onboarding and publication workflow    |
| Migration history timestamp drift       | Supabase CLI/database                  | Reconcile migration metadata before any future migration                           |
| Security advisor findings               | Supabase Auth/RLS                      | Review leaked-password protection, permissive policies, indexes before integration |
| Render config drift                     | Existing API service                   | Separate approval; do not alter service now                                        |

## 9. Proposed staged migration and implementation

1. **Contract freeze (read-only):** approve OpenAPI, error envelope, pagination, DTOs, CORS origins and versioning.
2. **Staging integration:** use existing API with a separate approved staging origin/test identities; no production secrets in browser bundle.
3. **Identity hardening:** approve secure session architecture, refresh rotation, password policy, MFA for admin, CSRF/rate-limit and account recovery.
4. **Role migration:** map existing traveller/owner/admin records to approved roles; provision Operator only through audited server-side process; dry-run and rollback plan before any production migration.
5. **Booking/currency:** design departure inventory and atomic reservation; approve USD/KHR price/rounding/service fee; create contract tests before schema/RPC changes.
6. **Payments:** verify manual ABA KHQR end-to-end in staging, add audit/reconciliation; separately approve evidence storage/refunds if required.
7. **Angular activation:** enable read-only catalog first, then identity, customer reads, booking requests, admin read, and finally approved mutations in gated releases.
8. **Production cutover:** explicit owner approval, backup/restore rehearsal, migration plan, monitoring, rollback and deployment window.

No step above is executed by this proposal.

## 10. Approval register

| Decision                                                       | Required approver         | Current state              |
| -------------------------------------------------------------- | ------------------------- | -------------------------- |
| API contract and pagination/versioning                         | Product + backend owner   | Pending                    |
| Exact CORS origin and Render config                            | Infrastructure owner      | Pending                    |
| Secure session/token architecture                              | Security + backend owner  | Pending                    |
| Customer/Operator/Admin/Super Admin mapping                    | Business + security       | Pending                    |
| Operator assignment and permission scope                       | Operations                | Pending                    |
| USD/KHR price, fee, rounding, settlement                       | Finance + business        | Pending                    |
| Inventory, holds, expiry, cancellation                         | Operations + engineering  | Pending                    |
| Manual ABA KHQR rules and evidence retention                   | Finance + security        | Pending                    |
| Refund policy and ledger                                       | Finance + business        | Pending                    |
| Supabase security advisor remediation                          | Security + database owner | Pending                    |
| Migration history reconciliation and production schema changes | Database owner            | Pending                    |
| Production activation/deployment                               | Owner                     | Explicit approval required |

## 11. Non-change declaration

No API request succeeded from the current network environment during this pass; backend source and migration files were inspected read-only. No Flutter source, Node API source, Supabase table, policy, migration, secret, Render setting, production configuration or deployment was changed. No new backend or paid payment service was created.
