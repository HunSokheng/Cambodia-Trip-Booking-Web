# Isolated Staging Environment Proposal

**Prepared:** 2026-12-19  
**Angular repository:** HunSokheng/Cambodia-Trip-Booking-Web  
**Angular branch:** develop  
**Baseline inspected:** dac547033c035d212a3f7af38b5963420c0e2c20  
**Scope:** Planning, compatibility verification, cost estimation, and non-production Angular catalog preparation only.  
**Approval state:** No infrastructure provisioning or production changes authorized.

## Executive recommendation

Use **Option A (local Angular + local Node API + local Supabase)** for immediate developer verification at $0 platform cost. For shared QA and realistic browser/API integration, use **Option B (separate Angular staging static site + dedicated Render Node API + independent Supabase project)**. Option B is the recommended target architecture because it has a stable database boundary, independent Auth configuration and credentials, and predictable rollback. Reuse the already-existing Supabase project named `Cambodia-Trip-Booking-Web` only if its owner confirms that it is intended for staging; it is currently empty and has not been proven to be the application’s staging database.

Do not select Option C as the permanent staging environment. Supabase Branching is useful for short-lived migration/PR previews, but requires Pro and charges branch compute independently. It is best as an additional preview layer after a stable staging project exists.

No resources have been created, changed, or deployed.

## 1. Infrastructure options comparison

### Official pricing snapshot

Prices below are USD list prices checked against official platform pricing/documentation on 2026-12-19. Usage, tax, bandwidth, storage, egress, email, custom domains, and overages may add charges. Supabase organization billing and existing account quotas must be checked in the billing dashboard before approval.

| Component                       |                   Current published price | Relevant limits                                                                                                                                                                                                     |
| ------------------------------- | ----------------------------------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Render Hobby workspace          |                                  $0/month | 25 services, 5 GB outbound bandwidth, one workspace member; no full-stack preview environments                                                                                                                      |
| Render Pro workspace            |                                 $25/month | 25 GB outbound bandwidth, full-stack previews, isolated environments, audit logs                                                                                                                                    |
| Render Scale workspace          |                                $499/month | 1 TB outbound bandwidth, extended metrics retention, inbound IP rules, SAML SSO/SCIM                                                                                                                                |
| Render Enterprise               |                                    Custom | Contractual SLAs and dedicated support                                                                                                                                                                              |
| Render Static Site              |                                  $0/month | Global CDN; bandwidth and pipeline minutes count against workspace allowance                                                                                                                                        |
| Render Free Web Service         |                                  $0/month | 512 MB RAM, less than 1 CPU; sleeps after 15 minutes idle; approximately one-minute cold start; ephemeral filesystem; 750 free instance hours/workspace/month                                                       |
| Render Starter Web Service      |                                  $7/month | 512 MB RAM, 0.5 CPU; always-on paid service                                                                                                                                                                         |
| Supabase Free                   |                                  $0/month | Two active free projects across organizations where user is owner/admin; 500 MB DB/project, shared CPU, up to 0.5 GB RAM, 50,000 MAU, 5 GB egress, 1 GB file storage; projects pause after one week of low activity |
| Supabase Pro organization       |                                 $25/month | 100,000 MAU included; 8 GB disk/project, 250 GB egress, 100 GB file storage, daily backups retained 7 days; no inactivity pausing                                                                                   |
| Supabase Team organization      |                                $599/month | SSO, project-scoped/read-only access, SOC 2/ISO features, longer backup/log retention                                                                                                                               |
| Supabase Enterprise             |                                    Custom | Enterprise support and contractual SLA options                                                                                                                                                                      |
| Supabase Micro compute          | $0.01344/hour (~$9.81 per 730-hour month) | Dedicated project compute; 1 GB RAM                                                                                                                                                                                 |
| Supabase preview branch compute |            $0.01344/hour at default Micro | Branch compute billed independently; compute credits do not apply to branching compute                                                                                                                              |

Sources:

- Render pricing: https://render.com/pricing
- Render free instances: https://render.com/docs/free
- Render static sites: https://render.com/docs/static-sites
- Supabase pricing: https://supabase.com/pricing
- Supabase billing FAQ: https://supabase.com/docs/guides/platform/billing-faq
- Supabase compute: https://supabase.com/docs/guides/platform/compute-and-disk
- Supabase branching charges: https://supabase.com/docs/guides/platform/manage-your-usage/branching
- Supabase branching eligibility: https://supabase.com/docs/guides/deployment/branching

### Option A — Local-only isolated environment

| Element               | Proposal                                                                                     |
| --------------------- | -------------------------------------------------------------------------------------------- |
| Angular               | Existing Angular repository, local development server                                        |
| Node API              | Existing `hosting/server.mjs` and `hosting/start.mjs`, local Node 22                         |
| Supabase              | Supabase CLI local stack using Docker-compatible runtime                                     |
| Database              | Local Postgres 17 instance and local Auth/Storage                                            |
| Isolation             | Local containers, local credentials, local synthetic data; no production network credentials |
| Monthly platform cost | $0                                                                                           |
| Operational cost      | Developer machine power, storage and maintenance                                             |

**Engineering resource estimate (not a vendor minimum):**

- Allocate approximately 1–2 GB for the local Postgres data volume initially; Docker images, build cache, logs and test artifacts need additional space.
- 4 CPU cores recommended; 2 cores may work slowly.
- 8 GB RAM recommended for the full Supabase Docker stack, Node API, Angular dev server and browser tests.
- 20 GB free SSD space recommended for images, containers, database volumes, npm cache and test artifacts.
- Node API: reserve roughly 0.25–0.5 CPU and 256–512 MB RAM for a small test workload.
- Angular development and browser tests: reserve roughly 1 CPU and 1–2 GB RAM.
- Supabase local stack: allow approximately 4–6 GB RAM depending on enabled services.

**Free-tier availability and storage:** Local Supabase development is free and does not consume hosted project quotas. Database storage is bounded by the local disk/volume, not a hosted Supabase quota; start with a 1–2 GB database volume and expand only as synthetic test data requires. Docker-compatible container runtime and Supabase CLI are required.

**Complexity:** Medium. Each developer must install Docker-compatible runtime, Supabase CLI, Node 22 for API, and the Angular repository's CI-compatible Node 26.15.0 toolchain. Keep the two Node versions isolated with a version manager.

**Security risks:** Local secrets may leak through shell history, ignored files, or backups. Use a dedicated local env file, never copy production credentials, bind local-only services to loopback unless remote access is explicitly required, and use synthetic fixtures only.

**Limitations:** Not a shared environment; no public DNS/TLS/CORS verification; no real Render behavior; individual developer machines may differ. Supabase local stack is not a substitute for hosted Auth email delivery, production-like backups, or managed TLS.

**Use case:** Developer integration, migration replay, unit/API contract tests, synthetic user and booking lifecycle tests.

### Option B — Dedicated hosted staging

| Element   | Proposal                                                                                                                                          |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Angular   | Separate staging static site on Render; reuse existing Angular source and build configuration                                                     |
| Node API  | Dedicated Render web service built from existing Node backend source in `HunSokheng/Cambodia-Trip-Booking-App`, branch `feature/supabase-backend` |
| Supabase  | Separate Supabase project, preferably Singapore region to align with existing Cambodia-Trip-Booking-Web project region                            |
| Database  | Dedicated empty staging DB; apply only reviewed migrations after a separate approval                                                              |
| Isolation | Separate project ref, Auth users, database, publishable key, API service env vars and exact CORS origin                                           |

**Estimated monthly cost scenarios:**

| Scenario                                                                     | Render static | Render API |                                                   Supabase |            Estimated total |
| ---------------------------------------------------------------------------- | ------------: | ---------: | ---------------------------------------------------------: | -------------------------: |
| Free preview only                                                            |            $0 |    $0 Free |                        $0 Free, if project quota available |                     **$0** |
| Always-on API + eligible Free Supabase                                       |            $0 | $7 Starter |                                                         $0 |                     **$7** |
| Always-on API + additional project in an existing Pro organization           |            $0 | $7 Starter |                              ~$10 additional Micro compute | **~$17 incremental/month** |
| New dedicated Pro organization with one Micro staging project                |            $0 | $7 Starter | $25 plan + $10 compute − $10 monthly compute credits = $25 |       **~$32/month total** |
| Upgrade current E-Commerce organization with its two existing Micro projects |            $0 | $7 Starter | $25 plan + $20 compute − $10 monthly compute credits = $35 |       **~$42/month total** |

The current Supabase account inspection showed two active projects in the same `E-Commerce` organization: `Cambodia-Trip-Booking-Web` and the unrelated `HengHengFixing` project. Supabase Free allows two active projects across organizations where the account is Owner/Admin, so do not assume another Free project can be created. The organization plan and invoice are not visible through the connected account metadata and must be checked in the billing dashboard. Upgrading the existing `E-Commerce` organization to Pro would affect both projects and bill compute for both; it is not a staging-only cost change. A separate dedicated Pro organization with one Micro staging project is estimated at $25/month after the $10 compute credit, and avoids changing the unrelated project. The existing project named `Cambodia-Trip-Booking-Web` may be reusable if confirmed as staging; it is currently active but has zero public tables and zero migration records.

Render Free is not recommended for shared integration testing: the API sleeps after 15 minutes idle, may take about a minute to wake, has 512 MB RAM, ephemeral filesystem, and no persistent disk. The $7 Starter plan is the recommended minimum for an always-on staging API.

Render Pro workspace ($25/month) is not included in the estimate. It is optional if the team specifically requires Render's workspace-level isolated environments, full-stack previews, audit logs, or team access. The dedicated service and separate Supabase project provide application/data isolation without assuming this workspace upgrade.

**Region:** Render supports Singapore. Supabase project `Cambodia-Trip-Booking-Web` is in `ap-southeast-1` (Singapore). For a new staging API, choose Render Singapore to reduce cross-region API-to-database latency. Static sites use a global CDN and do not have a selectable region.

**Database storage:** Supabase Free includes 500 MB database size; Pro includes 8 GB disk per project, then $0.125/GB/month for additional disk. File storage quotas are separate (1 GB Free / 100 GB Pro).\n\n**Complexity:** Medium-high. Requires service configuration, secret setup, DNS/TLS validation, CORS allowlisting, hosted Auth URL configuration, staging data lifecycle, logs, backups and access restrictions.

**Security risks:** Misconfigured environment variables could connect staging to production; overly broad CORS; publicly accessible staging admin routes; weak test accounts; secrets in build output; accidental real customer data imports. Mitigate with distinct project refs/credentials, explicit URL allowlists, no production fallback, no production data, restricted admin test accounts, no service-role key in browser code, and a documented teardown procedure.

**Limitations:** Costs are nonzero for always-on service and Pro Supabase; free-tier pauses/cold starts are unsuitable for reliable test runs. Render service is internet-facing unless a private service and appropriate network design are chosen. Staging still requires monitoring and maintenance. The Pro database starts with 8 GB disk; overage is $0.125/GB/month. Keep staging data small and synthetic.

**Use case:** Shared QA, browser testing, realistic HTTPS/CORS/Auth tests, product owner review, controlled acceptance testing.

### Option C — Supabase Branching

| Element   | Proposal                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------ |
| Angular   | Separate staging static site                                                                           |
| Node API  | Dedicated Render API                                                                                   |
| Supabase  | Supabase Preview or persistent branch of an approved base project                                      |
| Database  | Isolated branch database, Auth and storage environment                                                 |
| Isolation | Independent branch project credentials and services; branch defaults to schema-only/no production data |

**Estimated monthly cost:**

- Render static site: $0.
- Render Starter API: $7/month.
- Supabase Pro organization: $25/month.
- Parent/base Micro compute: approximately $10/month, covered by the $10 monthly compute credit if this is the only paid compute.
- One continuously active Micro branch: $0.01344 × 730 = **$9.81/month**, not covered by compute credits.
- Illustrative total for a new Pro organization with one base Micro project and one always-running Micro branch: **approximately $41.81/month** including Render Starter API.
- If the existing base project is already on Pro and its subscription/compute is already paid, incremental branch plus API is approximately **$16.81/month**.
- Egress, storage beyond included quota and other usage are extra.

**Free-tier availability:** Branching requires Supabase Pro. A Free plan can deploy migrations via CLI/GitHub but does not include Supabase Branching.

**Database storage:** Branch disk and egress are usage-billed like the parent project; the Pro plan's included disk quota is 8 GB/project, with $0.125/GB/month beyond the quota. The default Micro branch has 1 GB RAM on shared CPU (no dedicated vCPU).\n\n**Complexity:** High. Requires correct parent project selection, branch lifecycle, migration deployment, per-branch credentials, branch teardown, and strict protection against accidental branch-to-production merges. Preview branches may be automatically deleted when a PR is merged or closed. Persistent branches have separate lifecycle management.

**Security risks:** Wrong parent project, accidental data cloning, incorrect preview env vars, branch credentials leaking into another environment, or accidental merge of database changes to the parent. Branching is not a replacement for a dedicated long-lived staging project.

**Limitations:** Branch compute is usage-billed; no fixed branch fee; compute credits do not cover branch compute; branch egress/storage also count. A branch from the currently empty `Cambodia-Trip-Booking-Web` project would inherit an empty schema until migrations are deliberately applied.

**Use case:** Short-lived migration/PR review, isolated schema validation and preview environments. Not the preferred permanent staging database.

## 2. Proposed staging architecture

### Logical diagram

```mermaid
flowchart TD
  subgraph STG["Isolated staging boundary"]
    WEB["Angular staging static site\nExisting Angular source / develop"]
    API["Node.js staging API\nExisting hosting/server.mjs"]
    DB["Dedicated Supabase staging project\nAuth + Postgres + Storage"]
    TEST["Synthetic test accounts and data"]
    WEB -->|"HTTPS / exact Origin"| API
    API -->|"HTTPS + publishable key + user JWT"| DB
    TEST --> DB
  end
  PROD["Production API + Supabase\nExisting live systems"]:::blocked
  WEB -. "No route / no fallback" .-> PROD
  API -. "No production credentials" .-> PROD
  classDef blocked fill:#fff1f2,stroke:#be123c,color:#881337
```

### Mandatory isolation controls

1. Use a different Supabase project ref and API URL for staging. Never point a staging service to a production database.
2. Use independent staging Auth configuration, test users and redirect allowlists.
3. Use a staging-only publishable key. Never copy the production service-role/secret key.
4. The existing Node API uses `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`; the inspected source does not require a service-role key.
5. The Angular staging build must use a dedicated staging API URL. Production `apiBaseUrl` remains empty until a separate production integration approval.
6. Set `developmentFixtures=false` in staging so an empty DB is displayed as empty, not replaced by prototype fixtures.
7. No production customer exports, booking records, payment references, or passwords may be copied.
8. Seed only deterministic synthetic records with obvious test identifiers and synthetic email domains.
9. Restrict staging Admin/Owner access to named test accounts. Do not reuse production administrator identities.
10. Keep staging API service logs free of passwords, tokens, payment references and personal data.
11. Restrict CORS to the exact staging frontend origin. Do not use wildcard origins.
12. Set a hard staging database/project identifier allowlist in deployment configuration and fail startup if a production project ref/URL is supplied.

## 3. Environment configuration matrix

No actual secrets are included here. Values must be created separately at implementation time.

| Variable                              | Angular staging                   | Node staging API                                | Supabase staging                              | Sensitivity                                  |
| ------------------------------------- | --------------------------------- | ----------------------------------------------- | --------------------------------------------- | -------------------------------------------- |
| `API_BASE_URL` / Angular `apiBaseUrl` | Staging API HTTPS URL only        | —                                               | —                                             | Public config                                |
| `developmentFixtures`                 | `false`                           | —                                               | —                                             | Public config                                |
| `SUPABASE_URL`                        | —                                 | Staging project HTTPS URL                       | Project endpoint                              | Public endpoint                              |
| `SUPABASE_PUBLISHABLE_KEY`            | —                                 | Staging publishable key                         | Publishable key                               | Public/publishable; still environment-scoped |
| `WEB_ORIGIN`                          | —                                 | Exact Angular staging origin, no trailing slash | Auth site URL/redirects configured separately | Public config                                |
| `PORT`                                | —                                 | Render-provided port; server defaults to 10000  | —                                             | Non-secret                                   |
| `NODE_VERSION`                        | Angular CI currently uses 26.15.0 | Backend README specifies Node 22                | —                                             | Non-secret                                   |
| `SUPABASE_SERVICE_ROLE_KEY`           | **Must not exist**                | **Must not be supplied**                        | Never expose                                  | Privileged secret                            |
| Database password / direct DB URL     | **Must not exist**                | **Must not be supplied to this API**            | Dashboard/CLI only, restricted                | Privileged secret                            |

The Angular application must not embed Supabase service-role keys, direct database credentials, or other privileged secrets. If future server-side privileged operations are required, design a separate restricted server-side capability and obtain approval first.

## 4. Existing Node.js backend compatibility

**Source repository:** `HunSokheng/Cambodia-Trip-Booking-App`  
**Source branch:** `feature/supabase-backend`  
**API source:** `hosting/server.mjs`  
**Entrypoint:** `hosting/start.mjs`

| Area                 | Source finding                                                                                           | Staging proposal                                                                         |
| -------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Runtime              | Backend README specifies Node 22                                                                         | Pin a tested Node 22 LTS patch for first staging release                                 |
| Package dependencies | No third-party runtime packages in the API; Node built-ins and global fetch                              | No `npm install` required for the API service                                            |
| Build/validation     | `node --test hosting/server.test.mjs`; `node --check hosting/server.mjs`                                 | Use syntax checks and API tests as build gate                                            |
| Start                | `node hosting/start.mjs`                                                                                 | Use as Render start command                                                              |
| Bind                 | Reads `PORT` default 10000 and binds `0.0.0.0`                                                           | Render-compatible                                                                        |
| Required env         | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `WEB_ORIGIN`; Render supplies `PORT`                         | Separate staging-only values                                                             |
| HTTPS validation     | API startup requires HTTPS Supabase URL ending in `.supabase.co` and `sb_publishable_` key               | Good fail-fast guard; add explicit staging project-ref allowlist                         |
| CORS                 | Exact `WEB_ORIGIN` comparison; allows Authorization and Content-Type; GET/POST/PATCH/DELETE/HEAD/OPTIONS | Test exact origin and reject all other origins                                           |
| Health               | `GET /health/live` process liveness; `GET /health/ready` catalog read                                    | Verify both against staging                                                              |
| Timeouts             | Request/headers timeouts and 7-second upstream timeout                                                   | Retain and monitor                                                                       |
| Body validation      | JSON content-type and bounded body size; catalog payload validation for admin routes                     | Add runtime response validation in Angular; keep server validation                       |
| Supabase access      | Uses publishable key and forwards user bearer JWT for authenticated routes                               | No service-role key required by current API source                                       |
| Auth                 | Supabase Auth password login/register/refresh/logout; API returns access and refresh tokens in JSON      | Browser token persistence is an unresolved security design gate                          |
| Migrations           | Four checked-in SQL files, local Supabase CI; no staging history verified                                | Replay only on approved isolated staging after migration review                          |
| Roles                | traveller, admin, owner; private user_roles table; admin policy includes owner/admin                     | No Operator role or granular admin permission model                                      |
| Rate limiting        | No application-level rate limiter identified in inspected server source                                  | Add ingress/API rate-limit proposal before exposing registration/login to public traffic |

### Proposed Render service configuration (not applied)

- Service name: `cambodia-trip-booking-api-staging`
- Source repo: `HunSokheng/Cambodia-Trip-Booking-App`
- Branch: `feature/supabase-backend`
- Region: Singapore
- Runtime: Node
- Instance: Starter ($7/month) for always-on shared testing
- Build command: `node --check hosting/server.mjs && node --check hosting/start.mjs && node --test hosting/server.test.mjs`
- Start command: `node hosting/start.mjs`
- Health check: `/health/live`
- Environment: staging-only values from the matrix above
- Auto-deploy: disabled initially; explicit manual deploy after review
- No pre-deploy migration command. Migrations must never run implicitly on deploy.
- No attached persistent disk is required by the inspected API source.

## 5. API contract inventory

The following routes are source-verified in `hosting/server.mjs`. They have not all been runtime-verified against a dedicated staging backend.

| Method and path                           | Purpose                                          | Current integration status                                    |
| ----------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------- |
| GET `/health/live`                        | Process liveness                                 | Read-only test candidate                                      |
| GET `/health/ready`                       | Supabase catalog readiness                       | Read-only test candidate                                      |
| GET `/v1/destinations`                    | Published destination list                       | Read-only candidate; no pagination/search                     |
| GET `/v1/trips`                           | Published trips joined to published destinations | Read-only candidate; no pagination/search/departure inventory |
| POST `/v1/register`                       | Supabase Auth signup                             | Staging Auth test only                                        |
| POST `/v1/login`                          | Password login                                   | Staging Auth test only                                        |
| POST `/v1/refresh`                        | Refresh session                                  | Staging Auth test only                                        |
| POST `/v1/logout`                         | Revoke current session                           | Staging Auth test only                                        |
| GET/POST `/v1/profile`                    | Read/save traveller profile                      | Staging only; POST writes                                     |
| GET `/v1/me/role`                         | Current role                                     | Staging only                                                  |
| GET `/v1/bookings`                        | Customer bookings                                | Staging only; ownership/RLS tests required                    |
| POST `/v1/bookings`                       | Create booking request                           | Transactional; disabled pending approval                      |
| POST `/v1/bookings/cancel`                | Cancel booking                                   | Transactional; disabled pending approval                      |
| POST `/v1/bookings/payment`               | Submit ABA KHQR reference                        | Financial workflow; disabled pending approval                 |
| GET `/v1/admin/bookings`                  | Admin booking list                               | Privileged; disabled pending approval                         |
| POST `/v1/admin/bookings/payment`         | Approve/reject payment                           | Financial/privileged; disabled pending approval               |
| GET/POST `/v1/admin/destinations`         | Admin destination list/create                    | Privileged CRUD; disabled pending approval                    |
| PATCH/DELETE `/v1/admin/destinations/:id` | Admin destination update/delete                  | Privileged CRUD; disabled pending approval                    |
| GET/POST `/v1/admin/trips`                | Admin trip list/create                           | Privileged CRUD; disabled pending approval                    |
| PATCH/DELETE `/v1/admin/trips/:id`        | Admin trip update/delete                         | Privileged CRUD; disabled pending approval                    |

Catalog constraints:

- Public API returns published rows only.
- No public detail-by-ID route was found.
- No query contract for search, filtering, sorting or pagination was found.
- No departure schedule, remaining capacity or availability endpoint was found.
- An empty catalog is valid; readiness must not require a non-empty catalog.
- Existing Node health readiness checks a Supabase catalog read; it does not validate every authenticated route.

## 6. Database migration reconciliation report

### Repository migration inventory

| Migration                                     | Purpose                                                                         | Key observations                                                                                                                      |
| --------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `20261218000100_create_trip_booking_core.sql` | Core profiles, destinations, trips, booking_requests, favorites                 | Enables RLS; initial policies; USD/KHR schema values; empty schedules mean no weekday restriction only after migration 003 correction |
| `20261218000200_harden_access.sql`            | Grants, profile contact fields, catalog publication, booking RPC and FK indexes | File header says proposed only; adds `request_trip`, `cancel_trip_request`; one open request per user/trip/date                       |
| `20261218000300_admin_aba_khqr_payments.sql`  | Owner/Admin RBAC, booking payment metadata, ABA reference and review functions  | Creates private role table and functions; adds multiple role-aware policies; preserves manual review                                  |
| `20261218000400_current_user_role.sql`        | RLS-scoped role discovery                                                       | Adds own-role select policy and invoker function defaulting to traveller                                                              |

Other facts:

- `supabase/config.toml` targets Postgres major version 17.
- Local seed file is intentionally empty; it explicitly prohibits publishing mock inventory.
- Local Supabase CI starts the stack, runs `supabase db reset`, checks migration history and runs database tests.
- Migration filenames are timestamped `20261218...`; source comments say local-first/proposed and must not be treated as evidence of remote deployment.

### Remote reconciliation result

The current connected Supabase account exposes a project named `Cambodia-Trip-Booking-Web` (Singapore, ACTIVE_HEALTHY). Read-only inspection found zero public application tables, zero remote migration records and no Supabase branches. It has a public `rls_auto_enable()` event-trigger function with SECURITY DEFINER and EXECUTE grants for PUBLIC/anon/authenticated. Its purpose is to enable RLS on newly created public tables. No migration was applied.

A second visible project, `HengHengFixing`, contains unrelated workspace/repair tables and is not the Cambodia Trip Booking database. It must not be used for this project or treated as evidence of Cambodia Trip Booking schema state.

Therefore, the correct production project reference and its remote migration history are **not identified by current account metadata**. The earlier report that four migrations existed remotely cannot be reconciled against the current project named `Cambodia-Trip-Booking-Web`, whose remote migration list is empty. Do not infer that the four migrations are deployed. Obtain the owner-confirmed project reference and read-only migration history before any future staging replay or production comparison.

### Migration risks to resolve before staging replay

1. Confirm whether all four files are intended as a single ordered baseline and whether the current branch is authoritative.
2. Compare migration file hashes, remote `schema_migrations` history, schema dump, functions, grants, policies and indexes on the owner-confirmed project.
3. Review migration 002's SECURITY DEFINER booking functions and verify migration 003 replaces public entrypoints with SECURITY INVOKER wrappers and private definer cores.
4. Verify migration 003's policy/grant behavior after migration 002; UPDATE policies need both USING and WITH CHECK and the correct column grants.
5. Review the unique open-booking constraint and idempotency behavior against business rules.
6. Confirm the service fee calculation: existing 5% rounded to whole USD; preserve it.
7. Do not run `db push`, `db reset`, `migration repair`, `apply_migration`, or any SQL DDL against a remote project as part of this proposal.

## 7. Supabase security remediation proposal

### Correct project scope

The current project named `Cambodia-Trip-Booking-Web` has no public application tables, so RLS policy and foreign-key advisories for the booking schema cannot yet be evaluated there. The unrelated `HengHengFixing` project currently reports multiple security/performance findings; those findings are not attributed to Cambodia Trip Booking.

### Current `Cambodia-Trip-Booking-Web` project finding

| Finding                                     | Root cause/evidence                                                                                                                                      | Impact                                                                                                                                                          | Proposed remediation                                                                                                                                       | Flutter compatibility                                                    | Change/test/rollback                                                                                                                                        |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rls_auto_enable()` callable grant advisory | SECURITY DEFINER event-trigger function in public schema; ACL includes PUBLIC, anon, authenticated; function enables RLS for newly created public tables | Overbroad EXECUTE ACL is flagged by advisor. Function returns event_trigger, so verify PostgREST exposure and event-trigger attachment; do not drop it casually | Preserve event trigger/function but revoke unnecessary EXECUTE from PUBLIC/anon/authenticated if confirmed safe; keep owner/event trigger operation intact | No expected client API dependency; verify Flutter does not call this RPC | Staging-only grant test, create a test table and confirm event trigger still enables RLS; rollback by restoring prior grants if DDL trigger behavior breaks |

### Migration-derived risks requiring staging advisor checks

| Finding                                                                                                   | Likely source-level cause                                                                                                                                                    | Impact                                                                                       | Recommended review/remediation                                                                                                                                          | Compatibility and tests                                                                                                                                             |
| --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Leaked-password protection disabled (previously reported, not currently confirmed on the correct project) | Supabase Auth setting; official docs state feature is available on Pro and above                                                                                             | Compromised passwords may be accepted                                                        | On the owner-confirmed staging project, enable in Auth settings if plan supports it; do not change production Auth                                                      | Flutter and Angular use same Auth service; test signup/password update with known synthetic compromised-password test cases without recording actual user passwords |
| Multiple permissive RLS policies                                                                          | Migration 003 adds admin SELECT policies alongside owner/public SELECT policies for profiles, booking_requests, destinations and trips                                       | PostgreSQL permissive policies combine with OR; an unintended broad policy can expand access | Do not consolidate automatically. Document each role/action and prove policy OR semantics; consider a single combined policy only if behavior is identical and reviewed | Two-user tests, anonymous catalog tests, Admin/Owner tests, hidden destination/trip tests                                                                           |
| Unindexed foreign keys                                                                                    | Migration 003 adds `booking_requests.payment_verified_by` and `private.user_roles.granted_by` FKs without explicit indexes; other core FKs are indexed in migrations 001/002 | Slower joins/deletes and referential checks under growth                                     | Add indexes only after query/constraint workload review and staging EXPLAIN/ANALYZE; preserve existing indexes                                                          | No API contract change; validate index plans and migration rollback                                                                                                 |
| Unused indexes                                                                                            | No current target usage stats available; migration set creates multiple partial, unique and owner-history indexes                                                            | Removing an index prematurely can degrade filtering, uniqueness or FK operations             | Keep all indexes until representative staging workload and pg_stat_user_indexes evidence exist over a meaningful period; do not drop solely to clear an advisory        | Compare query plans, uniqueness tests, FK delete/update checks, rollback by recreating exact index                                                                  |

**Important:** Current account advisors on the empty Cambodia-Trip-Booking-Web project reported the event-trigger function grant finding, not the previous leaked-password/multiple-policy/index findings. The latter remain source-derived or previously reported and require revalidation on the correct project. No production policy, function, Auth setting, index or table has been modified.

## 8. Angular catalog integration readiness

### Changes prepared on `develop`

The inactive read-only adapter now has a runtime parser and DTO-to-domain mapper:

- `src/app/core/api/existing-catalog.mapper.ts`
- `src/app/core/api/existing-catalog-api.service.ts`
- `src/app/core/api/existing-catalog-api.service.spec.ts`\n- `src/app/core/api/existing-catalog.facade.ts`\n- `src/app/core/api/existing-catalog.facade.spec.ts`

The adapter:

- requests only GET destinations and trips;
- validates required field types, bounds, category/currency/status enums, weekday arrays and itinerary shape;
- maps API DTOs into separate catalog domain models;
- throws shared `ApiError` with `API_RESPONSE_INVALID` for malformed payloads;
- accepts an empty array as a real empty catalog;
- does not create fallback inventory, prices, Khmer translations or availability;
- supports request cancellation through Angular HttpClient observable unsubscription.\n- exposes lazy loading/loaded/empty/error states through a catalog facade, with manual retry and cancellation methods.

Existing code already contains a centralized `apiErrorInterceptor`, `ApiError`, `ctb-loading-state` and `ctb-empty-state`. Retry can be implemented by resubscribing to the cold HttpClient observable. The facade and reusable UI states are prepared but are not yet connected to public pages; no request is made until a page explicitly calls a load method.

### Not activated

- `API_BASE_URL` remains empty in development and production environments.
- Production fixtures remain disabled.
- Existing public pages still show their existing development fixture preview only when the development fixture flag is true; no live API is activated.
- No production API URL is configured.
- No customer/auth/admin API calls are enabled.
- Detail routes, search, filtering, pagination and availability remain unavailable from the current public API contracts.
- The new Angular mapper/facade tests have been committed but have **not been executed in this environment**.

### Remaining Angular work after staging API approval

1. Add a dedicated Angular staging environment configuration with API URL allowlist and fixtures disabled.
2. Add a catalog facade exposing loading/loaded/empty/error state and retry action.
3. Connect public list pages to the facade only after runtime contract tests pass against staging.
4. Keep detail pages unavailable until detail endpoints are added and approved.
5. Add contract fixtures from sanitized synthetic staging responses; never copy production customer data.
6. Execute Angular typecheck, lint, unit tests, production build and Playwright in CI.

## 9. Staging test plan

### Currently executable without new infrastructure

| Test                            | Method                                                     | Result status                    |
| ------------------------------- | ---------------------------------------------------------- | -------------------------------- |
| Source contract inspection      | Read backend routes and Angular DTOs                       | PASS (source inspection only)    |
| Local backend API unit tests    | `node --test hosting/server.test.mjs` with mocked upstream | Not executed in this preparation |
| Local Supabase migration replay | Supabase CLI local stack + `supabase db reset`             | Not executed in this preparation |
| Database SQL tests              | `supabase test db` on local stack                          | Not executed in this preparation |
| Angular mapper tests            | ExistingCatalogApi unit tests with HttpTestingController   | Committed; not executed          |
| Typecheck/lint/production build | Angular CI scripts                                         | Not executed for new commits     |
| Static code security scans      | Existing GitHub security workflow                          | Not executed for new commits     |

### Requires an approved staging endpoint/project

| Test                        | Procedure                                                          | Expected result                                                          |
| --------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| DNS                         | Resolve staging frontend/API hostnames                             | Correct DNS records; no production alias                                 |
| HTTPS/TLS                   | Verify certificate chain, hostname and protocol                    | Valid TLS, no downgrade                                                  |
| GET /health/live            | Anonymous request                                                  | HTTP 200 and `{status:"alive"}`                                          |
| GET /health/ready           | Anonymous request                                                  | HTTP 200 when Supabase read succeeds; empty catalog still valid          |
| GET /v1/destinations        | Anonymous request                                                  | Valid array; empty array accepted                                        |
| GET /v1/trips               | Anonymous request                                                  | Valid array; no fabricated availability                                  |
| CORS preflight              | OPTIONS with exact staging Origin and Authorization/Content-Type   | 204, exact Access-Control-Allow-Origin, expected methods/headers         |
| Wrong-origin CORS           | OPTIONS/request from unapproved Origin                             | 403; no allow-origin header                                              |
| Runtime schema              | Feed valid and malformed synthetic payloads through Angular mapper | Valid payload maps; malformed payload becomes API_RESPONSE_INVALID       |
| Signup/login/refresh/logout | Dedicated synthetic users only                                     | Correct Auth lifecycle; token rotation; logout revocation                |
| Profile ownership           | Two synthetic customers                                            | User A cannot read/update user B                                         |
| Booking ownership           | Two synthetic customers                                            | Cross-account booking access denied                                      |
| RBAC                        | Traveller/Admin/Owner/Operator synthetic identities                | Server-side deny-by-default; no privilege escalation                     |
| Booking lifecycle           | Approved staging-only test data                                    | Status transitions follow verified rules                                 |
| Concurrent booking          | Parallel requests for same user/trip/date                          | Idempotency/unique constraint behavior verified; capacity not oversold   |
| ABA KHQR                    | Synthetic payment references only                                  | Pending state; Admin review only; never auto-verified                    |
| Flutter compatibility       | Existing Flutter client against staging only                       | Auth/catalog/profile behavior unchanged; no Flutter source modifications |

### Explicitly blocked or unsupported

- Production endpoint probing and production customer data tests.
- Real booking writes or financial transactions.
- Availability/capacity tests until departure inventory exists.
- Refunds, webhooks and automated ABA verification.
- Operator assigned-trip tests until server-side Operator role/assignment model exists.
- KHR transaction tests until finance approval.
- API search/filter/pagination tests until contracts are implemented.
- Browser session restoration until secure browser token/cookie design is approved.

## 10. Implementation and rollback plan

### Proposed implementation order

1. Owner confirms the intended staging Supabase project or authorizes a new project.
2. Confirm organization billing plan, available quota and cost ceiling.
3. Confirm staging frontend URL and Render region.
4. Review exact migration hashes and reconcile the correct remote project history.
5. Submit a separate DB remediation/migration change proposal; do not execute yet.
6. After approval, prepare isolated staging database and Auth configuration using synthetic data only.
7. After separate approval, create the Render staging API service with Auto-Deploy off and configure only staging secrets.
8. Verify DNS, HTTPS, health, CORS and API response schemas.
9. Deploy the Angular staging build manually with fixtures disabled and staging API URL only.
10. Execute catalog tests, then request a separate approval for auth/customer integration.
11. Keep booking, payment, admin mutations and production deployment behind later approval gates.

### Rollback

- Angular: revert the staging build to the last verified artifact; keep production API URL unset.
- Render API: disable/stop only the staging service; do not touch existing API service.
- Supabase: pause/delete only the approved staging project/branch after confirming no required synthetic test artifacts remain; export only synthetic test artifacts if needed.
- Database: do not reverse production migrations. On staging, prefer corrective forward migration; reset only disposable local/staging DBs after explicit approval and data-loss acknowledgement.
- Secrets: rotate staging credentials independently; never rotate production keys as part of staging rollback.
- DNS/CORS: remove only staging-specific records/origin entries after the staging service is stopped.
- No changes to Flutter, production Render services, production Supabase, PR #1, branch history or production deployment.

## 11. Required approval checklist

Before any staging infrastructure action, obtain explicit approval for:

- [ ] Confirm whether existing Supabase project `Cambodia-Trip-Booking-Web` is intended as staging.
- [ ] Confirm organization plan and approve any Pro upgrade or additional project compute.
- [ ] Approve Render Starter API service at $7/month, or explicitly accept Free cold-start limitations.
- [ ] Approve separate Angular staging static site or confirm reuse of the existing Angular staging candidate.
- [ ] Approve Singapore region for staging API.
- [ ] Approve staging CORS origin and Auth redirect URLs.
- [ ] Approve staging-only synthetic accounts/data plan.
- [ ] Approve staging migration replay after hash and schema review.
- [ ] Approve remediation of staging `rls_auto_enable()` grant advisory if confirmed.
- [ ] Approve any database policy/index/function changes through a separate change proposal.
- [ ] Confirm cost ceiling and who monitors usage.

## Approval request

**Recommended target:** Option B, with a dedicated Supabase Pro organization containing one staging Micro project, a Render Starter API service, and a separate Angular staging static site (or the existing Angular candidate if you confirm it is staging). Estimated recurring cost: approximately **$32/month** ($25 Supabase Pro organization with one Micro project covered by the monthly compute credit + $7 Render Starter API + $0 static site). If your current Supabase organization is already Pro and the staging project is an additional Micro project, the incremental cost is approximately **$17/month** ($10 compute + $7 Render API). Upgrading the current `E-Commerce` organization with both existing Micro projects would instead be approximately **$42/month total** including Render API, and would also change the unrelated `HengHengFixing` project's billing/plan benefits. If the Supabase project is eligible to remain on Free, the API+frontend can be approximately $7/month, but the database may pause after inactivity and leaked-password protection is not available on Free.

**Option A remains the zero-platform-cost choice** for local engineering. **Option C is a temporary preview choice**, estimated around $41.81/month for a new Pro organization, base Micro project, one always-running Micro branch and Render Starter API.

No approval to provision, configure, deploy, migrate, or modify any service is implied by this proposal. A new explicit approval must identify the selected option, confirmed Supabase project, cost ceiling, and exact resources permitted.
