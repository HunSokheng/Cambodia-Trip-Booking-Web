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


## Continuation tests — 2026-12-22

**Staging Supabase transaction:** passed. A single rollback-only transaction exercised:
- `request_trip` against the QA-only staging trip.
- `cancel_trip_request` for the future booking.
- Customer support ticket creation.
- Denial of customer status modification.
- Support-staff status/reply update.
- Booking, cancellation and support-reply notification triggers.
- Customer notification read-state update.
- Cross-customer denial for both ticket and notification reads.

The transaction was rolled back. Verified persistent counts after rollback: 0 bookings, 0 support tickets, 0 notifications. The QA destination/trip remain as isolated staging fixtures.

**New code tests:** frontend refresh/session tests, support/notification page tests, backend API/Worker regression tests, pgTAP assertions and the staging Worker HTTP smoke script were added. No new CI run was returned for the latest PR commits, so none of these new automated suites is marked passed yet.

**Staging Worker:** deployment and bindings verified through Cloudflare metadata. The web client could not access the workers.dev URL in this session; live HTTP smoke remains pending.
