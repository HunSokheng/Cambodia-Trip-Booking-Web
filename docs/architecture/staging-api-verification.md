# Staging and API Contract Verification Report

**Date:** 2026-12-19  
**Repository:** HunSokheng/Cambodia-Trip-Booking-Web  
**Branch at inspection:** develop  
**Inspected baseline:** dac547033c035d212a3f7af38b5963420c0e2c20  
**Status:** Phase 1 partially complete; integration BLOCKED pending isolated staging API and runtime verification.

## 1. Scope and safety

Read-only inspection only. No production API writes, booking creation, payment operations, authentication attempts, database mutations, migrations, service configuration changes, infrastructure provisioning, deployment, branch changes, or Flutter changes were performed.

## 2. Repository and CI verification

- The develop branch points to the requested baseline commit.
- Existing Angular architecture includes a typed API client, DTO contracts, and an inactive ExistingCatalogApi adapter.
- The development API base URL is empty and development fixtures are enabled.
- The production API base URL is empty and development fixtures are disabled.
- The catalog adapter currently exposes only list methods for destinations and trips.
- Angular CI run 404 and Security Scans run 277 both completed successfully on the inspected baseline commit. CI steps included type checking, lint, formatting, unit/integration tests, Playwright/browser/accessibility tests, production build, Lighthouse, dependency scanning, Gitleaks, and Semgrep. These results do not substitute for API integration tests.

## 3. Render environment discovery

The Render workspace contains an Angular static-site candidate:

- Service: cambodia-trip-booking-web-2fqq
- Branch: develop
- Auto-Deploy: disabled
- Service URL: https://cambodia-trip-booking-web-2fqq.onrender.com
- Service is not suspended; runtime serving status was not independently checked.

The Angular Blueprint:

- Name: Cambodia Trip Booking Web - Angular
- Branch: develop
- Auto-Sync: disabled
- Status: paused

No isolated staging Node.js API service or staging Supabase project was identified.

The existing Node API service is:

- Service: Cambodia-Trip-Booking-App
- Repository: HunSokheng/Cambodia-Trip-Booking-App
- Branch: feature/supabase-backend
- URL: https://cambodia-trip-booking-app.onrender.com
- Region: Oregon
- Plan: Free
- Auto-Deploy: enabled
- Render health-check path: unset

This is the existing shared backend service, not a verified isolated staging environment. Its settings were not changed. The backend Auto-Deploy setting is outside the Angular service and remains untouched.

## 4. Source-verified API contracts

The Node server source implements:

- GET /health/live
- GET /health/ready
- GET /v1/destinations
- GET /v1/trips
- POST /v1/login
- POST /v1/register
- POST /v1/refresh
- POST /v1/logout
- GET/POST /v1/profile
- GET /v1/me/role
- GET/POST /v1/bookings
- POST /v1/bookings/cancel
- POST /v1/bookings/payment
- GET /v1/admin/bookings
- POST /v1/admin/bookings/payment
- Admin destination and trip collection/item operations

These findings establish source-code implementation, not successful live endpoint responses or an approved OpenAPI contract.

### Catalog limitations

- No destination-by-ID or trip-by-ID public detail route was found.
- The public list routes use fixed upstream PostgREST queries. Search, filter, sort, and pagination query contracts were not found.
- The public trip response does not expose remaining departure inventory or a verified available-capacity count.
- No departure schedule/seat reservation resource was found.
- The Angular adapter has no runtime response-schema validator; its TypeScript generic types do not validate untrusted JSON.
- Empty catalog responses must be represented as empty results. No synthetic inventory or prices may be substituted.

## 5. DNS, HTTPS, runtime and CORS verification

A direct inspection-channel request to the backend health and catalog URLs was attempted, but the inspection client could not access the host. Consequently:

- DNS resolution: NOT VERIFIED
- TLS certificate/HTTPS handshake: NOT VERIFIED
- HTTP status and response schemas: NOT VERIFIED
- Live readiness: NOT VERIFIED
- Live catalog response and row counts: NOT VERIFIED
- CORS preflight from the Angular staging origin: NOT VERIFIED

The Node server source enforces an exact WEB_ORIGIN match for requests carrying an Origin header and returns 403 for a non-matching origin. The configured WEB_ORIGIN value was not exposed or copied. A runtime OPTIONS/preflight test is still required.

## 6. Supabase and security findings

The previous read-only backend assessment reported:

- Supabase project status: ACTIVE_HEALTHY
- Five application tables: profiles, destinations, trips, booking_requests, favorites
- RLS enabled on reviewed application tables
- Four checked-in migrations and four remote migration records
- No deployed Edge Functions
- Zero destinations and zero trips at the time of that assessment

The previous Supabase security-advisor assessment reported leaked-password protection disabled, permissive-policy warnings, unindexed foreign-key warnings, and unused-index warnings. These findings require current revalidation in an isolated staging project before authentication or transactional integration.

Migration history timestamps differed between checked-in files and remote records. Do not run migration push/reset or attempt to reconcile production migration history as part of this integration phase.

## 7. Authentication, role and financial compatibility

- Existing backend role values are traveller, admin, and owner; the Angular product model uses Customer, Operator, Admin, and Super Admin.
- Customer/traveller normalization needs a verified compatibility contract.
- Operator has no existing server-side role.
- owner must not automatically be promoted to Super Admin without explicit authorization.
- Current booking RPC behavior is USD-only and applies the existing 5% service fee with whole-unit rounding.
- KHR must remain disabled until precision, rounding, exchange-rate and accounting policies are approved.
- Existing payment flow is manual ABA KHQR reference submission and administrative review; it is not automated payment verification.
- No refund ledger, payment webhook integration, or full inventory hold/expiry model was found.

## 8. Phase 1 result matrix

| Check                                    | Result       |
| ---------------------------------------- | ------------ |
| Repository and baseline                  | PASS         |
| Angular architecture inspection          | PASS         |
| Render Angular Auto-Deploy off           | PASS         |
| Angular Blueprint Auto-Sync off          | PASS         |
| Isolated staging API identified          | BLOCKED      |
| Isolated staging Supabase identified     | BLOCKED      |
| API route source inspection              | PASS         |
| DNS resolution                           | NOT VERIFIED |
| HTTPS/TLS runtime                        | NOT VERIFIED |
| Live health/readiness                    | NOT VERIFIED |
| Live response schema validation          | NOT VERIFIED |
| CORS preflight                           | NOT VERIFIED |
| Supabase schema/RLS source assessment    | PARTIAL      |
| Current staging security-advisor recheck | BLOCKED      |
| Read-only catalog activation             | BLOCKED      |

## 9. Approval gate and next actions

Before proceeding:

1. Owner identifies/provides an existing isolated staging API and Supabase project, or explicitly approves provisioning them.
2. Confirm whether the existing Angular static-site candidate is the intended staging frontend.
3. Approve the staging origin to be allowlisted in the staging API CORS configuration.
4. Provide a staging-only test account and non-production test-data plan.
5. Confirm no production data, service-role key, or privileged secret will be used by the Angular client.

If provisioning or modifying a service is required, submit a separate impact/cost/security proposal and wait for explicit approval. Do not alter the existing production API, production Supabase project, Flutter app, or other Render services.

After staging is approved and verified, validate the catalog responses with runtime schemas and add only the supported read-only destinations/trips list integration. Keep detail pages, filtering, pagination, availability, authentication, booking, payment and administrative mutations unavailable until their contracts are verified and separately approved where required.


## 10. Follow-up API URL and staging infrastructure audit

**Follow-up date:** 2026-12-19  
**Frontend branch inspected:** `develop` at `960880400857af33f4e3828b16854ce29cb5af2c`

The earlier sections above are a historical snapshot from the initial inspection. A later read-only audit found that isolated staging services have since been created:

### Render staging services

| Resource | Current verified configuration |
| --- | --- |
| Staging API | `cambodia-trip-booking-staging-api` |
| API URL | `https://cambodia-trip-booking-staging-api.onrender.com` |
| API source | `HunSokheng/Cambodia-Trip-Booking-App`, branch `feature/supabase-backend`, root directory `hosting` |
| API region / plan | Singapore / Free |
| API health-check path | `/health/ready` |
| API latest deployment | Live, commit `a2604fe00a7dcddd252bd20cf85b7596019f5eb4` |
| API Auto-Deploy | Disabled |
| Staging web | `cambodia-trip-booking-staging-web` |
| Staging web URL | `https://cambodia-trip-booking-staging-web.onrender.com` |
| Staging web source | This repository, branch `feature/staging-api-integration` |
| Staging web latest deployment | Live, commit `a5adb9d820924b788bc265f815b80b772ca1d5d8` |
| Staging web Auto-Deploy | Disabled |

### Frontend API URL mapping

- `src/environments/environment.staging.ts` in both `develop` and `feature/staging-api-integration` points to the exact Render staging API URL above.
- `ApiClient` appends endpoint paths such as `/v1/trips`; the configured base URL correctly has no `/v1` suffix.
- Development keeps an empty API base URL and local fixtures enabled.
- Production keeps an empty API base URL and fixtures disabled. No production API was inferred or configured.
- The production Render static site remains on `develop` with Auto-Deploy disabled. Its Blueprint Auto-Sync is disabled and the Blueprint is paused.

### Supabase target requires confirmation

The staging API service has the environment-variable names `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `WEB_ORIGIN`, and `NODE_VERSION`. Render's read-only environment listing exposes names only, not values.

The backend repository's `render.yaml` currently references Supabase project ref `acnrjhbupbbwjjidvkee`. The connected Supabase account cannot inspect that project (permission denied). It can inspect a different project named `Cambodia-Trip-Booking-Web`, ref `qhgbofzxbemoojbkpllb`, in Singapore; that project is ACTIVE_HEALTHY and currently has five public tables with RLS enabled and four migration records. The migration names correspond to the backend's four migration files, although the remote version timestamps differ from the checked-in filenames.

These facts do **not** prove which Supabase URL is currently stored in the live Render service. Do not change the service's `SUPABASE_URL` or replay/reconcile migrations until the owner confirms the intended staging project and the actual Render value. Never copy a service-role or database secret into Angular.

### Remaining runtime verification

- The API service is not suspended and its latest deployment is live.
- The configured health-check path is `/health/ready`; direct HTTP inspection of the public host was not available in this audit session.
- The Render environment listing confirms that `WEB_ORIGIN` exists, but its value is masked. It must equal the exact staging web origin `https://cambodia-trip-booking-staging-web.onrender.com` for browser CORS to work.
- No matching API request/error logs were present in the inspected Render log window. Therefore CORS preflight and live catalog response schemas remain unverified.
- No production service, staging service environment variable, Supabase schema, migration, or deployment was changed during this follow-up audit.
