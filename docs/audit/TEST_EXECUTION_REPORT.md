# Test Execution Report

**Snapshot date:** 2026-12-22. The latest frontend CI on `9fb9c8f`, backend CI on `295715e`, and staging browser validation on `9fb9c8f` completed successfully.

## Frontend — PR #51

Workflow: Angular CI  
Verified branch head: `9fb9c8f2e3bfe3cabda29751cfeacc6d409cb9ae` (audit documentation only; application code validated at `34b98b4`)  
Run: https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/actions/runs/50858848442

| Check                               |                     Result |
| ----------------------------------- | -------------------------: |
| TypeScript                          |                     Passed |
| ESLint                              |                     Passed |
| Prettier                            |                     Passed |
| Unit/integration                    | 21 files; 106 tests passed |
| Browser/accessibility               |                  19 passed |
| Authenticated portal page tests     |                   2 passed |
| Production build                    |                     Passed |
| Lighthouse                          |                     Passed |
| Render publish-directory validation |                     Passed |
| Dependency audit                    |          0 vulnerabilities |

Lighthouse:

- Performance 91
- Accessibility 100
- Best Practices 96
- SEO 100
- FCP 2.8 s; LCP 2.8 s; TBT 30 ms; CLS 0

These are CI lab measurements for the built public page, not authenticated-page or live-production measurements.

## Staging browser validation

Staging browser validation on commit `9fb9c8f` completed successfully:  
https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/actions/runs/50858848429

- Public staging smoke tests: 3 passed.
- Authenticated role tests: 2 passed.
- Administrator customer directory GET: HTTP 200.
- Customer favorites GET: HTTP 200.
- Customer bookings GET: HTTP 200.
- Administrator denied customer-only route.
- Customer denied administrator route.
- Operator and Super Admin tests: 2 skipped because dedicated test credentials are not configured.

The staging site itself is deployed from the existing develop baseline, not from the PR branch. The local PR E2E suite validates the PR build.

## Backend

Backend API CI run on commit `295715e185d6feb757b34dedbd54333819064d45`:

- Node API tests: 20 passed, 0 failed.
- Cloudflare Worker tests: 13 passed, 0 failed.
- API syntax and Worker syntax checks: passed.

Supabase Local Database CI:

- 33 SQL/pgTAP assertions passed on the preceding complete run (commit `190fa330f59630f69d14835be5d9546d3537e7bd`).
- The latest migration sequence on commit `295715e` passed all 33 SQL assertions.

Backend security workflow on the latest backend commit passed.

## Total verified tests

Across the latest completed suites: 106 unit/integration + 21 local browser + 5 staging browser + 20 Node API + 13 Worker + 33 SQL = **198 passed**. Two additional staging role tests were skipped. These suites ran in separate workflows/commits; this is not a single aggregate test invocation.

## Commands executed by CI

Frontend:

```sh
npm ci --no-audit --no-fund
npm run typecheck
npm run lint
npm run format:check
npm test
npm run test:e2e
npx playwright test --config=playwright.portal.config.ts
npm run build:production
npm audit --omit=dev --audit-level=high
```

Backend:

```sh
node --check hosting/server.mjs
node --check hosting/worker.mjs
node --test hosting/server.test.mjs
node --test hosting/worker.test.mjs
supabase start
supabase db reset
supabase migration list --local
supabase test db
```

Security:

```sh
gitleaks detect --source . --redact --no-banner --exit-code 1
semgrep scan --config p/security-audit --config p/secrets --error --metrics=off
npm audit --audit-level=high
```

## Coverage gaps

- Code coverage percentage/threshold was not measured.
- No real booking could be created in connected staging because there are zero trips.
- No real payment was attempted; payment workflow is manual ABA/KHQR reference submission and must not be tested with a live payment.
- Administrator invitation POST was not exercised against production because the required secret is absent and email delivery is a side effect.
- No full CRUD matrix was executed against production.
- No Safari/Firefox manual test or assistive-technology screen-reader session was performed.
- No ZAP, CodeQL, Trivy, or Sonar run is available.

## Continuation update — 2026-12-22

A rollback-only staging Supabase transaction passed booking creation through request_trip, cancellation through cancel_trip_request, customer support ticket creation, denial of customer status changes, support-staff status/reply updates, booking/cancellation/support-reply notification triggers, notification read-state updates, and cross-customer isolation. The transaction was rolled back. Persistent booking, support-ticket and notification counts remain zero.

One QA-only destination and one QA-only trip remain in staging for further end-to-end testing. The staging Worker deployment and bindings are verified through Cloudflare metadata. The live HTTP smoke script is committed, but the available web/container test clients could not reach the workers.dev endpoint.

New frontend refresh/session tests, support/notification UI tests, backend API/Worker tests, and SQL assertions have been added. They are not marked passed until CI returns successful runs for the latest commits. The earlier 198 passing tests and two skipped staging role tests belong to earlier commits and do not validate these new changes.

## Latest frontend verification — 2026-12-22

Frontend Angular CI passed on branch head ff1c21b. Results: 21 test files and 113 unit/integration tests passed; 19 browser/accessibility tests passed; 2 portal-shell tests passed; production build and CSP validator passed; dependency audit reported zero vulnerabilities. Lighthouse scores were Performance 100, Accessibility 100, Best Practices 96 and SEO 100. Staging browser validation passed 3 public and 2 authenticated tests; Operator and Super Admin tests remain skipped due missing credentials. These tests ran across separate CI workflows.

## Latest backend verification — 2026-12-22

Backend verification passed on code head db9fa735: 22 Node API tests, 16 Worker tests and 47 pgTAP assertions. Staging Worker smoke passed liveness, trip catalogue JSON/CORS, customer/admin/support/notification auth denial and hostile-origin denial. Frontend and backend tests are separate workflows and commits; the combined verified total across current suites is 224 passed with 2 skipped. Two staging role tests remain skipped due missing Operator/Super Admin credentials. No real payment was attempted.

## Current CI evidence — 2026-12-22

Frontend Angular CI run 50874467527 passed on application-code verification commit `6e0b666491f677ce565e109715fa0e00dcf539ad`:

- 21 test files and 113 unit/integration tests passed.
- 19 browser/accessibility tests passed.
- 2 authenticated portal-page tests passed.
- TypeScript, ESLint, Prettier, CSP validator, production build, Lighthouse, Render publish-directory check, and dependency audit passed.
- Dependency audit reported 0 vulnerabilities.
- Lighthouse: Performance 91, Accessibility 100, Best Practices 96, SEO 100.

Frontend Security Scans run 50874467564 passed. Staging Browser Validation run 50874467504 passed 3 public browser tests; its authenticated role job completed with 2 passed (Administrator and Customer) and 2 skipped (Operator and Super Admin credentials are not configured). Dedicated Operator and Super Admin credentials are not configured.

Backend PR #21 code head `45074d731889b8f2ed142a0f9ea50019289094f9` passed API CI run 50872662336 (22 Node API and 16 Worker tests), Backend Security Scans run 50872662387, and Supabase Local Database CI run 50872662431 (47 pgTAP assertions). The staging Worker HTTP smoke passed liveness, public trip JSON/CORS, unauthorized customer/admin/support/notification access denial, and hostile-origin denial.

Read-only staging database counts: 5 destinations, 1 trip, 0 bookings, 0 support tickets, 0 notifications, and 4 profiles. A rollback-only transaction passed booking creation/cancellation, support ticket ownership, staff response, notification generation/read, and cross-customer isolation. No transaction test rows persisted.

No live payment, production booking, production database migration, or production deployment was attempted.
