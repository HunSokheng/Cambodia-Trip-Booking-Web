# Portal and API Verification Addendum — 2026-12-20

**Repository:** `HunSokheng/Cambodia-Trip-Booking-Web`  
**Pull request:** [#36](https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/pull/36)  
**Verified code revision:** `a28a3bdecd1b0a331fe5e67640ecf887a35be69e`

## What the current PR verifies

- Customer portal route reuse: the same Angular data component responds to child-route and booking-ID changes, resets stale UI state, and requests the data for the active page.
- Admin portal route reuse: the same Angular data component responds to child-route changes, updates the active page metadata, clears stale messages/forms, and loads the corresponding page data.
- Portal browser coverage: one authenticated-admin test navigates all 14 admin routes; one authenticated-customer test navigates the 7 customer routes plus cancellation and booking-detail routes. Both run at a 390px viewport and assert page headings and no horizontal overflow.
- The portal page suite uses a synthetic test token and mocked API responses. It verifies frontend routing, page rendering, and responsive layout; it does **not** prove live customer data, CRUD operations, or backend authorization.
- A separate Staging Authentication workflow exercises real staging sign-in and role authorization. This is distinct from the mocked portal page suite.

## Environment configuration

- Angular production build replaces the default environment with `src/environments/environment.prod.ts`, whose API base URL is `https://cambodia-trip-booking-prod-api-edge.hunsokheng676.workers.dev` and whose development fixtures are disabled.
- Angular staging build replaces the default environment with `src/environments/environment.staging.ts`, whose API base URL is `https://cambodia-trip-booking-staging-api.onrender.com` and whose development fixtures are disabled.
- The default development environment has an empty API base URL and enables development fixtures.
- Having a URL configured is not evidence that the remote API is healthy, correctly connected to its database, or ready for production transactions. Live production API health, CORS, database connectivity, and end-to-end business operations were not verified by this PR's CI.

## CI evidence for the verified revision

All check runs attached to the exact revision above completed successfully:

| Check | Result |
|---|---|
| Angular CI — typecheck, lint, formatting, unit/integration tests, browser tests, portal route tests, production build, Lighthouse, publish-directory check, dependency audit | PASS |
| Security Scans — static analysis and secret detection | PASS |
| Staging Browser Validation — public browser validation | PASS |
| Staging Authentication — real staging sign-in and role authorization | PASS |

Workflow runs:
- [Angular CI — 50604966876](https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/actions/runs/50604966876)
- [Security Scans — 50604966866](https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/actions/runs/50604966866)
- [Staging Browser Validation — 50604966851](https://github.com/HunSokheng/Cambodia-Trip-Booking-Web/actions/runs/50604966851)

## Remaining backend-dependent work

The current UI must continue to show honest unavailable/read-only states until verified server-side contracts and authorization exist for notifications, support tickets, departure schedules, inventory/availability, refunds, user administration, role assignment, reporting metrics, and immutable audit logs. Do not simulate these workflows with frontend-only controls or fixtures.

Manual accessibility review (keyboard-only operation, Khmer typography, screen-reader behavior, and WCAG 2.2 AA) remains outstanding. Production API health and live transactional workflows also remain outstanding.

## Release status

PR #36 is open and unmerged. These checks validate the PR revision only; they do not mean the changes are already in `develop` or deployed to Production. No merge, deployment, database migration, or Production setting change is included in this addendum.
