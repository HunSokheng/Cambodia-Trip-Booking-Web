# Requirements Traceability Matrix

**Baseline:** `develop` initial audit at `2cd8cafbcc7cb2541b5ded65ee63cc0dc4ff7a70`  
**Evidence policy:** A source file or successful build does not prove a business workflow works. Tests must exercise the requirement and its relevant failure/authorization paths.

## Status definitions

- **PASS:** Executed against the stated acceptance criteria with recorded evidence.
- **FAIL:** Executed and did not meet criteria.
- **BLOCKED:** Cannot be executed because a required decision, service, contract or environment is unavailable.
- **SKIPPED:** Deliberately not run under an agreed condition.
- **NOT EXECUTED:** No execution evidence is available.

## Baseline traceability

| Requirement IDs  | Acceptance area                     | Test / evidence reference                          | Baseline status            | Notes                                                                          |
| ---------------- | ----------------------------------- | -------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------ |
| FND-ANG-01       | Angular app starts/builds           | CI workflow; production build job                  | PASS on push run           | Latest push CI run for baseline commit passed; PR event run differs            |
| FND-API-01       | API transport and normalized errors | `api-client.service.spec.ts`, interceptor source   | NOT EXECUTED in this audit | Source exists; no new test execution performed                                 |
| FND-AUTH-01      | Session state and role guard UX     | `auth-session.store.spec.ts`, `role.guard.ts`      | NOT EXECUTED in this audit | Not production authentication or server authorization                          |
| FND-UI-01        | Theme switching and persistence     | `theme.service.spec.ts`, `e2e/public-home.spec.ts` | PASS on latest push CI     | Theme E2E included in public home suite                                        |
| PUB-001          | Public home page                    | `e2e/public-home.spec.ts`                          | PASS on latest push CI     | Landing page only                                                              |
| NFR-RESP-01      | Landing page mobile overflow        | `e2e/public-home.spec.ts`                          | PASS on latest push CI     | One 390px viewport; not full responsive coverage                               |
| NFR-A11Y-01      | Landing page automated axe checks   | `e2e/public-home.spec.ts`                          | PASS on latest push CI     | Automated check only; manual review not done                                   |
| PUB-002..PUB-008 | Public catalog and content pages    | No corresponding routes/tests found                | NOT EXECUTED               | Missing implementation                                                         |
| CUS-001..CUS-011 | Customer portal and workflows       | No corresponding routes/API tests found            | BLOCKED                    | Identity and backend contracts not approved                                    |
| ADM-001..ADM-013 | Admin operations                    | Placeholder `/admin`; no CRUD API/tests            | BLOCKED                    | No verified backend or permission contract                                     |
| BOOK-*           | Booking/availability/cancellation   | No booking domain/API/tests found                  | BLOCKED                    | Business lifecycle and backend missing                                         |
| PAY-*            | Payment/refunds                     | No payment integration/tests found                 | BLOCKED                    | Provider and backend webhook contract missing                                  |
| SEC-01           | Server RBAC/CORS/CSRF/rate limiting | No backend available                               | BLOCKED                    | Cannot validate from Angular source                                            |
| PERF-01          | Lighthouse/Core Web Vitals          | No measurement artifact provided                   | NOT EXECUTED               | Requires preview/live measurement environment                                  |
| SEC-SCAN-01      | Dependency/SAST/secret scans        | GitHub Actions Security Scans                      | PASS on latest push CI     | Latest push security workflow reports success; does not prove runtime security |

## Latest CI observation at initial audit

For commit `2cd8cafbcc7cb2541b5ded65ee63cc0dc4ff7a70`:

- Push-triggered Angular CI: **PASS**.
- Push-triggered Security Scans: **PASS**.
- Pull-request-triggered Security Scans: **PASS**.
- Pull-request-triggered Angular CI: **FAIL** at the browser/accessibility test step; subsequent production build, publish-directory verification and dependency audit steps were skipped by workflow failure handling.
- Earlier commit `401d83ca19fc91e75f0a06ee3560bd256fc9d462` had successful PR Angular CI and Security Scans.

The PR-specific failure must be diagnosed from its job logs before the CI baseline is considered fully green. Do not infer a failure cause from the push run.

## Planned test register

| Test ID    | Requirement coverage                | Test type     | Planned verification                                   |
| ---------- | ----------------------------------- | ------------- | ------------------------------------------------------ |
| T-UNIT-001 | Domain validators and formatters    | Unit          | Boundary and invalid input cases                       |
| T-UNIT-002 | Booking state transition rules      | Unit          | Allowed/denied transitions, concurrency conflicts      |
| T-INT-001  | API error and pagination contracts  | Integration   | HTTP testing backend; success and error envelopes      |
| T-INT-002  | Session expiry and refresh          | Integration   | Approved identity test environment                     |
| T-E2E-001  | Public destination search/details   | E2E           | Empty/loading/error/valid result                       |
| T-E2E-002  | Registration/sign-in/reset          | E2E           | Approved identity provider sandbox                     |
| T-E2E-003  | Customer booking lifecycle          | E2E           | Backend test data, ownership and cancellation          |
| T-E2E-004  | Hosted checkout/refund              | E2E           | Payment sandbox and verified webhooks                  |
| T-E2E-005  | Admin permissions                   | E2E           | Positive/negative role and resource-scope matrix       |
| T-A11Y-001 | WCAG 2.2 AA automated checks        | Accessibility | Axe on every route and both themes                     |
| T-A11Y-002 | Keyboard/screen reader/reflow       | Manual        | Documented manual checklist and findings               |
| T-PERF-001 | Lighthouse/Core Web Vitals          | Performance   | Mobile/desktop measurement on stable preview           |
| T-SEC-001  | Auth/session/API security           | Security      | Server-side integration tests and configuration review |
| T-SEC-002  | Dependency/SAST/secrets             | Security      | CI scans with results retained                         |
| T-REL-001  | Production build and SPA deep links | Release       | Exact artifact and route refresh verification          |

## Execution record template

For every test run, record: test ID, commit SHA, environment, timestamp, command/workflow run URL, expected result, actual result, status, evidence/artifact, defect reference and retest result. Never change BLOCKED, SKIPPED or NOT EXECUTED to PASS without new evidence.

## Owner decisions and new evidence — 2026-12-19

Confirmed requirements baseline:

- Direct travel booking business model.
- USD and KHR support; conversion and rounding rules remain unapproved.
- Khmer and English support; default locale/fallback remains unapproved.
- Four roles only: Customer, Operator, Admin and Super Admin.
- Investigate existing backend/payment services before selecting or provisioning replacements.

Read-only Flutter repository assessment: the accessible mobile app documents itself as a prototype using bundled sample catalog data and device-local demo bookings, makes no network requests, and does not process payments. A Dio client and remote-repository abstractions exist as client scaffolding only. No deployed backend, database migration/schema, production API contract or payment-provider integration was verified. This is not evidence that an external service cannot exist outside the inspected repository.

| Requirement IDs | Acceptance area                                | Updated status             | Evidence / next action                                                                                             |
| --------------- | ---------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| BIZ-001         | Direct booking business model                  | PASS (decision recorded)   | Owner confirmation 2026-12-19                                                                                      |
| LOC-001         | Khmer and English                              | APPROVED / NOT IMPLEMENTED | Add centralized translations and locale persistence; test both locales                                             |
| CUR-001         | USD and KHR                                    | APPROVED / NOT IMPLEMENTED | Add locale-aware formatting only; conversion/rounding blocked                                                      |
| IAM-001         | Four application roles                         | APPROVED / NOT IMPLEMENTED | Customer, Operator, Admin, Super Admin; backend policy still required                                              |
| API-REUSE-001   | Reuse existing backend if verified             | NOT VERIFIED / BLOCKED     | No deployed backend found in inspected Flutter repository; inventory external services and obtain staging contract |
| PAY-REUSE-001   | Reuse existing payment integration if verified | NOT VERIFIED / BLOCKED     | Mobile checkout is demo-only; no provider contract found                                                           |

Do not change blocked transactional requirements to PASS based on UI fixtures or client abstractions. Record new test evidence against the exact commit SHA and environment.

## Phase 1 retest evidence — 2026-12-19

Validated commit: `620a15a50b930f0d2a3cbf6dc9a5750aa55bbe4e`.

- Push Angular CI: PASS (run #236).
- PR Angular CI: PASS (run #237).
- Push Security Scans: PASS (run #109).
- PR Security Scans: PASS (run #110).
- Typecheck, lint, formatting, 8 unit/integration tests, 3 Playwright E2E tests, production build, publish-directory check and dependency audit all passed.
- Gitleaks, Semgrep and direct/transitive dependency audit passed on both security workflow events.

The PR-only axe failure was a dark-theme normal-text contrast ratio of 4.33:1 for `.primary-action`. The dark accent token was changed to `#c62828`; the axe test and thresholds were not changed. The full retest passed. See [Phase 1 CI Stabilization Report](phase-1-ci-stabilization.md).

## Superseding backend verification — 2026-12-19

The earlier preliminary statement that no backend/API/payment service was verified is superseded by the detailed read-only review in [Existing Backend and Payment Reuse Assessment](../architecture/backend-and-payment-reuse-assessment.md).

- Existing Node API: FOUND and live on Render; API CI passed on mobile branch commit `4f8328fac5486931c61520aab8e110b3965cd3b5`.
- Existing Supabase project: FOUND; five RLS-enabled application tables, four remote migrations, no Edge Functions, no destination/trip/booking rows at assessment time.
- Payment: manual ABA KHQR reference submission and admin review only; no PayWay API, automated verification, webhook or refund workflow verified.
- Role compatibility: BLOCKED; backend uses owner/admin/traveller, not the approved Customer/Operator/Admin/Super Admin taxonomy.
- Currency compatibility: BLOCKED; booking RPC rejects KHR and applies an unapproved 5% service fee.
- Angular API integration: BLOCKED pending CORS-origin verification, contract approval, role/currency/booking decisions and security review.

No mobile source, backend infrastructure, Supabase configuration, Render service or production deployment was changed.

## Current public frontend evidence — 2026-12-19

The following implementation evidence supplements the initial-baseline matrix:

- **Public routes:** implemented in the Angular standalone router; route rendering and content completeness still require full E2E verification.
- **Destination discovery:** development fixture filtering and destination detail navigation are covered by `e2e/public-catalog.spec.ts`.
- **Tour/trip discovery:** fixture package listing and trip detail preview are covered; price remains explicitly pending and no booking is created.
- **Search:** the home search query is passed into the catalog route and covered by Playwright.
- **Localization:** Khmer language selection and persistence after reload are covered by Playwright. USD/KHR display formatting has unit coverage; no exchange-rate or transaction calculation is implemented.
- **Responsive behavior:** mobile navigation and landing-page horizontal overflow have E2E coverage.
- **Accessibility:** automated axe coverage exists for the landing page in light and dark themes. Other routes, manual accessibility and Lighthouse are NOT EXECUTED.
- **Production catalog:** BLOCKED pending approved integration with the existing Node API/Supabase. Development fixtures are not production data.

The backend reuse status is FOUND, not NOT VERIFIED: see the superseding backend verification above and the detailed backend assessment. Payment reuse is PARTIAL because only manual ABA KHQR reference review was found; no automated provider verification, webhook or refund integration was verified.

Full standard push and PR validation PASSED on exact commit `1b7fbcd02c6dab4cc3cd44aff10e5997edacaa90`: TypeScript, ESLint, Prettier, 10 unit/integration tests, 8 Playwright E2E tests, production build, publish-directory validation, Gitleaks, Semgrep and direct/transitive dependency audit. Axe coverage remains limited to the landing page in light and dark themes; manual accessibility, Lighthouse and the full responsive matrix are NOT EXECUTED.

## Current verified evidence — 2026-12-19

Verified commit: `479a25abb87a3177077a5eb503bbc3ee91b24b82`.

| Requirement area            | Current result               | Evidence                                                                                             |
| --------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| Public routes               | PASS                         | 12 routes render headings in English and Khmer                                                       |
| Localization                | PASS (public route coverage) | Locale persists; all routes report `lang=km` after Khmer selection                                   |
| Responsive layout           | PASS                         | 70 checks across 7 representative pages, 5 widths and 2 locales                                      |
| Automated accessibility     | PASS                         | 24 axe scans across 12 routes and 2 themes; zero violations                                          |
| Unit/integration            | PASS                         | 10 tests                                                                                             |
| Browser E2E                 | PASS                         | 12 Playwright tests                                                                                  |
| Production build            | PASS                         | Standard Angular CI push and PR runs                                                                 |
| Lighthouse                  | PASS                         | Performance 94, Accessibility 100, Best Practices 96, SEO 100                                        |
| Security scans              | PASS                         | Gitleaks, Semgrep and dependency audit in push and PR workflows                                      |
| Live API integration        | BLOCKED                      | Existing Node API/Supabase reuse assessment complete; owner decisions and CORS/security gates remain |
| Customer/admin transactions | NOT IMPLEMENTED              | UI previews only; no real authentication, CRUD, booking, payment or refunds                          |
| Manual accessibility        | NOT EXECUTED                 | Keyboard and screen-reader review still required                                                     |

Lighthouse metrics on the CI-served production build: FCP 2.5 s, LCP 2.5 s, TBT 60 ms, CLS 0. This is not a measurement of the live production website.

## Current traceability and CI evidence — 2026-12-19

This section supersedes the initial-baseline CI failure statement above. The confirmed failure on commit 6948be608cbacc84f283f4002649484deb31c161 was the Prettier check for docs/quality/requirements-traceability.md. The job log shows typecheck and ESLint passed; formatting exited 1 and downstream tests/build/audit were skipped. The subsequent documentation/workflow correction restored the standard formatter gate; tests were not disabled and assertions were not weakened.

Latest fully verified commit: 121e7f7826e71ed4a17caa189770f124ab1fd335.

| Check          | Push run    | Pull request run | Result |
| -------------- | ----------- | ---------------- | ------ |
| Angular CI     | 50422958983 | 50422965492      | PASS   |
| Security Scans | 50422958930 | 50422965568      | PASS   |

Angular CI details: TypeScript, ESLint and Prettier passed; 5 Vitest files / 10 tests passed; 12 Playwright tests passed; all public routes rendered; responsive checks covered 320–1440px; all public routes passed automated axe WCAG 2.2 A/AA checks in light and dark themes; Khmer locale was applied across public routes; production build and Render publish-directory check passed; production dependency audit found 0 vulnerabilities. Lighthouse scores on the latest push run: Performance 94, Accessibility 100, Best Practices 96, SEO 100. Reported FCP 2.5s, LCP 2.5s, TBT 30ms, CLS 0.

The build emitted Angular warning NG8113 because RouterLink was included but unused in PublicCatalogPage. A focused source change removed only that unused import in commit 4a048121ae363ecd376be8e0bdac227e0845ae03. Both push and PR Angular CI and Security Scans passed on that commit (runs 50422161030, 50422165368, 50422161039 and 50422165383). The warning no longer appears in the latest production build. The documentation reconciliation commit 121e7f7826e71ed4a17caa189770f124ab1fd335 also passed both triggers. Lighthouse is a CI lab measurement, not field Core Web Vitals. Manual accessibility review remains NOT EXECUTED.

The public route matrix covers Home, Destinations, Destination Details, Tour Packages, Trip Details, Search, About, Contact, FAQ, Terms, Privacy and Not Found. Automated E2E validates route headings, mobile/desktop reflow, Khmer locale and axe checks in both themes. Contact submission, legal approval, real catalog data, live availability and booking remain unverified or blocked.

Customer authentication, profile persistence, saved items, booking lifecycle, payment/refund processing, admin CRUD and server authorization remain BLOCKED for Angular integration pending approved API contracts, role mapping, USD/KHR rules, availability/refund policy, CORS and staging. The existing backend is verified; the blocker is compatibility/approval, not absence of a backend. See the backend reuse assessment.


## Portal and integration continuation — 2026-12-19

Starting source commit for this increment: `c9f77bbc2f2fdfb854c9a5af23eaa8239d1cad20`; all four push/PR Angular CI and Security Scan workflows passed on that exact SHA. The implementation commit's CI evidence must be recorded separately after Actions completes.

| Requirement IDs | Acceptance area                                                                 | Current status                           | Evidence / next gate                                                                                                |
| --------------- | ------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| PUB-TITLE-01    | Locale-aware browser titles                                                     | IMPLEMENTED / CI PENDING                 | `localized-title.service.ts`; Playwright test added for Khmer title                                                 |
| CUS-PORTAL-01   | Customer dashboard/profile/saved/bookings/payments/notifications/support routes | IMPLEMENTED AS FRONTEND SHELL            | `customer-portal.page.ts`; no real customer data or actions; protected routes tested for unauthenticated redirect   |
| CUS-AUTH-01     | Registration and forgot-password pages                                          | PLACEHOLDER IMPLEMENTED                  | `CustomerAuthPage`; no credentials collected; identity provider integration BLOCKED                                 |
| ADM-PORTAL-01   | Fourteen administration module routes                                           | IMPLEMENTED AS FRONTEND SHELL            | `admin-portal.page.ts`; no live data or mutations; role and server authorization approval BLOCKED                   |
| API-CONTRACT-01 | Typed existing Node API DTO and endpoint inventory                              | SOURCE VERIFIED / LIVE HTTP NOT EXECUTED | `existing-backend.contracts.ts`; detailed proposal documents source contract and gaps                               |
| IAM-MAP-01      | Customer/Operator/Admin/Super Admin compatibility                               | BLOCKED                                  | Existing traveller/owner/admin; owner mapping and Operator model require approval                                   |
| BOOK-RULES-01   | Inventory, reservation lifecycle, cancellation and expiry                       | BLOCKED                                  | Proposal added; existing schema lacks departure inventory/holds and complete lifecycle                              |
| CUR-RULES-01    | USD/KHR booking calculation                                                     | BLOCKED                                  | Existing booking RPC accepts USD only; keep financial behavior unchanged                                            |
| PAY-ABA-01      | Manual ABA KHQR workflow                                                        | PARTIAL / NOT ENABLED IN ANGULAR         | Reference submission and Owner/Admin review source exists; no evidence upload, automated verification or refund API |
| A11Y-MANUAL-01  | Manual keyboard, Khmer typography and screen-reader review                      | NOT EXECUTED                             | Requires manual review on a browser/device matrix                                                                   |
| API-LIVE-01     | Live CORS, response, pagination and auth probe                                  | NOT EXECUTED                             | External DNS resolution unavailable during this run; staging probe required                                         |

New Playwright coverage is added in `e2e/portal-shells.spec.ts`. Do not mark it PASS until the exact implementation commit's CI completes. No UI fixture is considered production data. Angular route guards are UX only; server-side RLS/API authorization remains mandatory.
