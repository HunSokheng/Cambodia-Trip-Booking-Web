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
