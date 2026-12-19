# Existing Backend and Payment Reuse Assessment

**Updated:** 2026-12-19  
**Scope:** Read-only review of the Flutter repository, its `feature/supabase-backend` branch, the connected Supabase project, the deployed Render API service, and the current Angular repository. No Flutter source, backend infrastructure, database, production service or deployment was changed.

## Executive finding

An existing backend does exist and is deployed. The earlier preliminary finding that no backend was verified was incomplete because it covered the Flutter app's `main`/`develop` prototype paths but did not include the deployed `feature/supabase-backend` branch and its Render service.

The current backend consists of:

- A Node.js HTTP API in `hosting/server.mjs`, deployed as the Render service **Cambodia-Trip-Booking-App** at `https://cambodia-trip-booking-app.onrender.com`.
- An existing Supabase project with PostgreSQL, Auth and five application tables.
- Four checked-in Supabase migrations and four recorded remote migrations.
- Manual ABA KHQR payment-reference submission and administrator review.

**Recommendation: investigate and reuse this existing API and Supabase project rather than create a duplicate backend or database.** Direct Angular integration is not yet approved or production-ready because of role, currency, booking, CORS, deployment and security gaps described below.

## Verified deployment and repository evidence

- The Render API service is live, connected to `HunSokheng/Cambodia-Trip-Booking-App`, branch `feature/supabase-backend`, deployed at commit `4f8328fac5486931c61520aab8e110b3965cd3b5`.
- Render currently reports Auto-Deploy **enabled**, region Oregon, free plan, and no configured health-check path. The checked-in `render.yaml` instead declares Auto-Deploy off, Singapore and `/health/ready`. This is configuration drift.
- The service has the environment variable names `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `WEB_ORIGIN`. Values were not copied into this report.
- The service's CORS implementation permits only the exact configured `WEB_ORIGIN`. The Angular production origin has not been verified against that allowlist.
- The service has a `/health/live` route and a database-backed `/health/ready` route, but Render's current service configuration has no health-check path.
- The mobile repository's API CI and Supabase Local Database CI both passed on commit `4f8328fac5486931c61520aab8e110b3965cd3b5` (workflow runs #23 and #73). These are automated test results, not proof that the live catalog contains production data.
- The Flutter branch's README and `docs/api/README.md` still describe the project as having no backend. Those documents are stale relative to the deployed Node API.
- The separate Flutter web Render service is also configured with Auto-Deploy enabled and has no environment variables listed. It was not changed.

## Existing API contract

The Node API currently exposes:

- Health: `GET /health/live`, `GET /health/ready`.
- Public catalog: `GET /v1/destinations`, `GET /v1/trips`.
- Identity: `POST /v1/login`, `POST /v1/register`, `POST /v1/refresh`, `POST /v1/logout`.
- Customer profile and role: `GET/POST /v1/profile`, `GET /v1/me/role`.
- Bookings: `GET/POST /v1/bookings`, `POST /v1/bookings/cancel`, `POST /v1/bookings/payment`.
- Administration: `GET /v1/admin/bookings`, `POST /v1/admin/bookings/payment`, and destination/trip catalog CRUD under `/v1/admin/destinations` and `/v1/admin/trips`.

The Node API proxies to Supabase Auth and PostgREST/RPC using the publishable key and the caller's bearer token. It relies on Supabase RLS and database functions for authorization. No Supabase Edge Functions are deployed.

## Supabase database state

The connected Supabase project is active/healthy and has five application tables: `profiles`, `destinations`, `trips`, `booking_requests` and `favorites`. RLS is enabled on the reviewed application tables.

Read-only counts at assessment time:

- Auth users: 2.
- Profiles: 1.
- Role assignments: 1.
- Destinations: 0.
- Trips: 0.
- Booking requests: 0.
- Favorites: 0.
- Deployed Edge Functions: 0.

The remote migration history contains four applied migrations with the same names as the four checked-in SQL migrations, but the remote version timestamps differ from the filename timestamps. Reconcile the migration history before any future CLI migration push; do not blindly reapply or reset migrations.

## Compatibility gaps against the approved web requirements

### Roles and authorization

The owner-approved application roles are Customer, Operator, Admin and Super Admin. The current Supabase schema uses `owner` and `admin` assignments in `private.user_roles`; `current_user_role()` returns `traveller` for users without an elevated assignment. The Angular code currently models `customer`, `operator`, `admin` and `super_admin`.

There is no approved one-to-one mapping for `owner`, `traveller`, `operator` and `super_admin`. Do not treat the existing client-side role guard as authorization. Approve a role mapping and server-side permission matrix before enabling customer or admin transactions.

### USD and KHR

Some database currency columns allow both USD and KHR, but the booking RPC currently rejects non-USD requests and enforces whole-unit pricing. The booking calculation also applies a 5% service fee rounded to whole USD units. These rules were not part of the owner's approved business decisions. The existing booking API therefore does not satisfy the approved USD/KHR requirement yet. No exchange rate, conversion or KHR rounding policy should be invented.

### Booking and availability

The current booking flow creates a request and supports cancellation, but the reviewed schema does not provide a complete departure inventory/hold model, hold expiry, overbooking protection, full booking lifecycle or refund ledger. Existing booking states are limited compared with the required enterprise booking workflow. Do not present live availability or confirmed reservations from the current fixture catalog.

### Payment and refunds

The checked-in payment workflow is manual ABA KHQR:

- The customer submits a payment reference.
- Payment status becomes pending.
- An administrator reviews the reference and approves or rejects it.
- No automated ABA/PayWay API verification or payment webhook was found.
- No refund processing integration or refund ledger was found.

This is not an ABA PayWay integration. Whether manual ABA KHQR is the approved initial payment method, whether PayWay or another provider is required, and how refunds are handled remain owner decisions.

### Mobile client integration

The mobile branch contains a live API client scaffold, but `env/prod.json` still sets `API_BASE_URL` to `https://api.example.invalid`. Its catalog providers continue to read bundled JSON fixtures, while booking/profile providers can select API implementations when mock mode is disabled. The deployed Flutter web Render service has no environment variables listed. End-to-end production mobile integration with the live API is therefore not verified. No mobile changes were made.

### Security and operational gaps

The Supabase security advisor reported leaked-password protection disabled, multiple permissive-policy warnings, unindexed foreign-key warnings and unused indexes. RLS is enabled, but the warnings need review before production authentication and transactional integration. The API's exact-origin CORS allowlist must be checked against both the mobile and Angular origins.

The API Render service currently has Auto-Deploy enabled despite the repository Blueprint declaring it off. The user has instructed that Auto-Deploy remain disabled, but also prohibited changes to existing backend infrastructure and production services. No setting was changed; owner approval is required to reconcile this conflict.

## Angular integration recommendation

1. Reuse the existing Node API and Supabase project as the integration candidate; do not create another backend or database.
2. Obtain an approved OpenAPI/contract snapshot and staging test account, and verify the live CORS origin before connecting Angular.
3. Agree on role mapping and server-side authorization for Customer, Operator, Admin and Super Admin.
4. Approve USD/KHR storage, price precision, service fees, exchange-rate policy (if any), booking lifecycle, availability holds, cancellation and refund rules.
5. Approve the initial payment method and payment verification model. Manual ABA KHQR is the only implementation found.
6. Reconcile Supabase migration versions and review the security-advisor findings.
7. Obtain explicit approval before changing Render Auto-Deploy, CORS, environment variables, database schema, payment configuration or any production service.

## Guardrails observed

No new backend or database was selected or provisioned. No migration was applied. No Flutter source, Supabase setting, Render service, environment variable or production deployment was changed. Angular public pages use development-only fixtures; production builds hide those fixtures until a verified catalog integration is approved.


## 10. Live service state recheck — 2026-12-19

The following read-only checks were repeated against the connected Render workspace and Supabase project; no service state or data was changed.

- Supabase project Cambodia-Trip-Booking-App (acnrjhbupbbwjjidvkee) reports ACTIVE_HEALTHY on PostgreSQL 17.12.0.009 in ap-southeast-1.
- The database has five public application tables (profiles, destinations, trips, booking_requests, favorites) and private.user_roles. Four migrations are recorded and zero Edge Functions are deployed.
- Current counts: 2 Auth users, 1 profile, 1 role assignment, 0 destinations, 0 trips, 0 booking requests and 0 favorites.
- Supabase checks report leaked-password protection disabled (warning); multiple permissive policies (5 findings); 2 unindexed foreign keys; 7 unused indexes. Security, performance and health checks report complete. These are findings to review, not changes made during this audit.
- Render API service is live on commit 4f8328fac5486931c61520aab8e110b3965cd3b5; configured environment-variable names are SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and WEB_ORIGIN (secret values were not read). Render currently reports Auto-Deploy enabled and no health-check path. The deployed service is in Oregon although the checked-in Blueprint describes different region/health-check settings.
- The Angular static site is on develop with Auto-Deploy disabled. Its Angular Blueprint has Auto-Sync disabled and is paused. The separate Flutter web service has Auto-Deploy enabled.

### Configuration conflict and no-change decision

The owner requires Render Auto-Deploy disabled but also prohibits modifications to Flutter source, backend infrastructure and existing production services. The Angular static site and Angular Blueprint already satisfy the disabled settings. The existing API and Flutter web service do not. No changes were made to either service; explicit approval and a scoped change plan are required before reconciling those services. No Blueprint plan, deployment, restart or environment-variable mutation was initiated.

### Updated integration recommendation

Proceed with Angular public UI and development-only fixtures. For real catalog integration, obtain a non-production API environment and approved OpenAPI/contract, verify exact WEB_ORIGIN CORS behavior, and map the existing data DTOs. Do not enable authentication, bookings, payments, refunds or administration until role model, USD/KHR calculation rules, inventory lifecycle and payment/refund decisions are approved and server-enforced. Do not apply or replay migrations until remote migration history is reconciled.
