# CI/CD Validation Report

## Frontend PR #51

- Repository: HunSokheng/Cambodia-Trip-Booking-Web
- Branch: `feat/responsive-navigation-discovery`
- Head validated by latest CI: `9fb9c8f2e3bfe3cabda29751cfeacc6d409cb9ae` (audit documentation only; app code `34b98b4`)
- Base: `develop` at `a350768de12b60c2924b1285123a500e1e680ad2`
- PR #51 remains open and draft.

Latest Angular CI:  
https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/actions/runs/50858848442

Latest frontend Security Scans:  
https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/actions/runs/50858848485

Latest staging browser workflow:  
https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/actions/runs/50858848429

Angular CI completed successfully: typecheck, lint, format, unit/integration, browser/accessibility, portal page tests, production build, Lighthouse, Render publish-directory validation, and dependency audit.

Security Scans completed successfully: Gitleaks, Semgrep, and npm audit.

Staging Browser Validation on commit `9fb9c8f` completed successfully: 3 public smoke tests and 2 authenticated role tests passed; 2 additional Operator/Super Admin tests were skipped because dedicated credentials are not configured.

## Backend

Repository: HunSokheng/Cambodia-Trip-Booking-App  
Branch: `feature/supabase-backend`  
Head: `295715e185d6feb757b34dedbd54333819064d45`

- Booking API CI: passed, 20 Node API tests and 13 Worker tests.
- Backend Security Scans: passed.
- Supabase Local Database CI: latest migration sequence on commit `295715e` passed all 33 SQL assertions.

The backend branch is 62 commits ahead and 6 behind `main`; it contains broad pre-existing changes and is not a focused PR. The backend fixes are committed but are not integrated into PR #51. Do not merge the branch wholesale.

## Render deployment configuration

Auto-deploy is disabled for the inspected frontend and API services. No PR branch was deployed.

| Environment | Service              | Current deployed commit | Health check    |
| ----------- | -------------------- | ----------------------- | --------------- |
| Production  | Frontend static site | `a350768`               | Static          |
| Production  | Node API             | `ca8378`                | `/health/live`  |
| Staging     | Frontend static site | `a350768`               | Static          |
| Staging     | Node API             | `ca8378`                | `/health/ready` |

Production and staging frontend/API services remain on their existing deployments. The PR build is validated in CI, not deployed to staging.

## Cloudflare

The production API Worker is active on its workers.dev hostname. The checked-in Worker branch has been updated to support favorites and proxy administrator customer operations to the Render Node API. No Worker deployment was performed.

Before deployment:

1. Set `ADMIN_API_ORIGIN` to the exact production Render API hostname.
2. Verify Render API `WEB_ORIGIN` / `WEB_ORIGINS` includes the production frontend origin.
3. Configure `SUPABASE_SERVICE_ROLE_KEY` only in the Render production API secret environment.
4. Run the staging and production smoke/authorization checks with approved accounts.

## Release gate

Do not merge PR #51 or deploy the Worker/Render changes to production until all external blockers and remaining checks in PRODUCTION_READINESS_REPORT.md are resolved and explicit production approval is obtained.

## Continuation update — 2026-12-22

Frontend PR #51 now includes customer support and notification workflows, an admin support queue, a separate operator support route, refresh-token rotation and proactive renewal, and Render CSP validation. The first CI attempt found a TypeScript test-fixture typing issue and then formatting issues. These were corrected, but the latest frontend CI result is still pending. Earlier green workflow IDs predate the new code.

Backend draft PR #21 is based on main and contains the focused Node API, Cloudflare Worker and Supabase changes only. It includes support/notification RLS and triggers, rate-limited Worker routes, canonical migration filenames and a staging HTTP smoke script. The first backend CI attempt found a malformed Node route helper and inherited table-level grants. The route helper and grants were corrected; another CI run is required to verify the fixes.

The staging migration for support/notifications and a corrective grant migration were applied. A rollback-only database workflow/RLS transaction passed. The staging Worker is deployed with staging-only origins and rate-limit bindings, but the live HTTP smoke has not yet passed. No production deployment occurred.

## Latest frontend verification — 2026-12-22

Frontend PR #51 latest CI is green on branch head ff1c21b. Angular CI passed 113 unit/integration tests, 19 browser/accessibility tests, 2 portal-shell tests, production build, CSP static validation, formatting and dependency audit. Lighthouse scores were 100/100/96/100. Frontend Security Scans passed. Staging Browser Validation passed 3 public and 2 authenticated role tests; 2 Operator/Super Admin tests remain skipped. This does not yet validate the production deployment or the new backend PR.

## Latest backend verification — 2026-12-22

Backend PR #21 latest CI is green on code head db9fa735. API CI passed 22 Node API tests and 16 Worker tests; staging Worker HTTP smoke passed. Backend Security Scans passed. Supabase Local Database CI passed 47 pgTAP assertions across two test files. The final staging Worker is active at 100% on workers.dev. Frontend CI and frontend Security Scans are green; staging browser validation passed 3 public and 2 authenticated tests, with 2 Operator/Super Admin cases skipped. Production is still NO-GO.

## Current workflow verification — 2026-12-22

Frontend PR #51 application-code verification commit `6e0b666491f677ce565e109715fa0e00dcf539ad`:

- Angular CI run 50874467527: passed.
- Security Scans run 50874467564: passed.
- Staging Browser Validation run 50874467504: public smoke job passed 3 tests; authenticated role job completed with 2 passed (Administrator and Customer) and 2 skipped (Operator and Super Admin credentials are not configured).

Backend PR #21 code head `45074d731889b8f2ed142a0f9ea50019289094f9`:

- API CI run 50872662336: passed (22 Node API and 16 Worker tests, including staging Worker HTTP smoke).
- Backend Security Scans run 50872662387: passed.
- Supabase Local Database CI run 50872662431: passed (47 pgTAP assertions).
- Flutter CI run 50872662333: passed; the backend integration diff contains no Flutter client changes.

The frontend CI failure at earlier commit `23e7ded6` was caused by Prettier formatting in two audit documents. The Markdown tables were corrected; the latest Angular CI run above passed the formatting step and all remaining gates. No checks were disabled or skipped to obtain the pass.

Production auto-deploy safeguards were not changed. No production deployment was triggered. Keep both PRs open/draft until release blockers and explicit approval are addressed.
