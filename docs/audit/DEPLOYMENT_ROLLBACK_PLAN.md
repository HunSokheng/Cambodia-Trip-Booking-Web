# Deployment and Rollback Plan

**Current state:** no production deployment was performed during this audit. Render auto-deploy is disabled for the inspected services.

## Current Render deployments

| Environment | Service  | Current deployment         | Previous deployment        |
| ----------- | -------- | -------------------------- | -------------------------- |
| Production  | Frontend | `dep-dckkb0qfngtc739662sg` | `dep-dcjti7tbedkc738rbsc0` |
| Production  | Node API | `dep-dckhr5bl550s739nnhn0` | `dep-dcjsfqlbedkc738o19l0` |
| Staging     | Frontend | `dep-dckkaltbedkc73b0e2d0` | `dep-dckeoregekts7393iht0` |
| Staging     | Node API | `dep-dckhgonlot8c73dd66v0` | `dep-dckfdoc0916s73dog5ag` |

Current production frontend commit: `a350768`.  
Current production API commit: `ca8378`.

## Cloudflare Worker

Current active deployment:

- Deployment ID: `2a9a0da7-3312-48c9-8f77-0145dbfb04c1`
- Version ID: `2cd2b1a7-a963-46e7-827f-6c18e96c4cf3`
- Traffic allocation: 100%.

The Worker repair in the backend branch has not been deployed. Before a future deployment, record the previous active version from Cloudflare deployment history and verify the Worker environment variables.

## Pre-deployment checklist

1. Confirm all required frontend and backend CI checks are green on the exact commit.
2. Confirm the staging frontend and staging API use the approved staging database.
3. Configure the Render service-role secret in Render only.
4. Configure the Cloudflare non-secret ADMIN_API_ORIGIN variable.
5. Verify exact frontend origins in Worker and Render CORS allowlists.
6. Deploy the Worker change to staging/test environment first.
7. Run favorites list/create/delete and administrator customer directory/invitation tests with test accounts.
8. Verify customer/admin role separation and database RLS.
9. Verify readiness endpoint and error handling.
10. Obtain explicit production approval before deploying.

## Render rollback

If a deployment is approved and later fails:

1. Stop further deploys; keep auto-deploy disabled.
2. In Render, open the affected service's Deploys list.
3. Select the previously verified deployment ID from the table above and trigger rollback/redeploy.
4. Wait for the service to become live.
5. Verify /health/live and, for API readiness, /health/ready.
6. Run public route smoke tests and authenticated role/API read tests.
7. Record the rollback deployment ID, commit, time, and observed errors.

Do not roll back the frontend and API independently if their API contracts are incompatible; use a compatible pair of known-good commits.

## Cloudflare Worker rollback

1. Open Worker deployments for `cambodia-trip-booking-prod-api-edge`.
2. Select the previously verified version recorded immediately before deployment.
3. Restore traffic to that version.
4. Verify the workers.dev endpoint, CORS, catalogue, auth, favorites, and admin routes.
5. Record the deployment/version IDs and test evidence.

## Supabase migration rollback policy

The payment-review migrations tighten privileges. Do not restore direct customer UPDATE grants as a rollback. If a migration causes a problem, deploy a forward corrective migration that preserves the customer/admin authorization boundary. No booking/payment data was changed by the migrations.

The profile backfill is idempotent and only fills missing profile rows; it did not change Auth credentials or role assignments.

## Approval boundary

No merge, production deploy, Worker rollout, or production database migration is authorized by this audit report. Obtain explicit release approval after all NO-GO conditions are closed.

## Continuation update — 2026-12-22

A separate staging Worker was created and deployed. Its name is cambodia-trip-booking-staging-api-edge and its workers.dev URL is https://cambodia-trip-booking-staging-api-edge.hunsokheng676.workers.dev. The latest deployment id is 836a35e7-12ee-4e2e-82af-eef14e58166a and the latest version id is dc667cbf-f114-4966-8bd3-6c98ff8975f6. It uses staging Supabase/Render origins only and has separate authentication and general API rate-limit bindings.

The live HTTP smoke script is committed in backend draft PR #21 but has not passed. If staging smoke fails, disable the staging Worker workers.dev subdomain or deploy a corrected staging-only version. Never point the staging Worker to production as a workaround. No production rollback is needed because no production deployment occurred.

## Latest frontend verification — 2026-12-22

Frontend CI and frontend security scans passed on branch head ff1c21b. Production remains unchanged. The staging Worker has been redeployed with support/notification routes and rate-limit bindings; the latest HTTP smoke still fails at GET /v1/trips with 503, so do not promote the Worker. The staging-only diagnostics endpoint is enabled only when DEPLOYMENT_ENVIRONMENT=staging and must be removed before finalizing the integration.

## Latest backend verification — 2026-12-22

The final staging Worker deployment is version fa053a2b-049a-40df-8580-6c336523ad46, deployment c4f9cb84-7557-4925-bdf6-d1872b3963d6, 100% on workers.dev. API CI passed 22 Node and 16 Worker tests and staging HTTP smoke. Backend security scans passed. Local Supabase CI passed 47 pgTAP assertions. The temporary staging diagnostics endpoint was removed before this final deployment. Production deployment and database changes remain prohibited until explicit approval.
