# Prioritized Implementation Backlog

**Status:** Draft sequencing based on the verified repository baseline. Estimates are not provided until the owner confirms scope and delivery constraints.

## Priority 0 — Preserve and verify foundation

| ID     | Work item                                                      | Dependency              | Exit criteria                                                                               |
| ------ | -------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------- |
| FND-01 | Investigate latest PR #1 browser E2E failure                   | CI logs / test evidence | Root cause identified; no change to PR #1 merge state                                       |
| FND-02 | Re-run/verify full CI on exact develop head after any fix      | FND-01                  | Typecheck, lint, format, unit/integration, E2E, build and audit results recorded separately |
| FND-03 | Verify Render deployment settings remain OFF                   | Render read access      | Auto-deploy OFF and Blueprint Auto-Sync OFF verified; no plan/deploy initiated              |
| FND-04 | Establish baseline test register and requirements traceability | FRS                     | Each requirement linked to test ID or explicit blocked/not executed status                  |
| FND-05 | Review current design tokens and reusable primitives           | UI audit                | Token/component gaps documented; no unnecessary redesign of working landing page            |

## Priority 1 — Public discovery experience

| ID     | Work item                                                                  | Dependency                                    | Exit criteria                                         |
| ------ | -------------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------- |
| PUB-01 | Confirm public MVP scope, languages and content owner                      | Business approval                             | Signed-off public page list and content source        |
| PUB-02 | Create public layout/navigation and reusable page shell                    | PUB-01                                        | Desktop/tablet/mobile; keyboard and theme parity      |
| PUB-03 | Define typed destination/trip view models and development fixture boundary | API contract decision                         | Fixtures isolated from production build/data services |
| PUB-04 | Destination listing and details                                            | Approved read API or development-only fixture | Loading/empty/error/not-found states and tests        |
| PUB-05 | Tour/trip listing and details                                              | Approved read API or development-only fixture | Search/filter/pagination behavior tested              |
| PUB-06 | About/contact/FAQ/legal pages                                              | Approved content                              | Owner-approved content and accessible forms/pages     |

## Priority 1 — Identity and customer foundation (blocked)

| ID     | Work item                                         | Dependency              | Exit criteria                                                               |
| ------ | ------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------- |
| ID-01  | Select identity provider and session architecture | Owner approval          | Issuer, cookie/token, refresh, revocation, MFA and reset contracts approved |
| ID-02  | Implement real sign-in/sign-out/reset             | ID-01 + backend staging | Server-confirmed session; negative and expiry tests                         |
| CUS-01 | Customer portal layout and profile                | ID-01 + profile API     | Ownership enforcement and privacy tests                                     |
| CUS-02 | Customer booking list/detail                      | Booking API             | Only own bookings visible; status server-confirmed                          |
| CUS-03 | Saved items/notifications/support                 | Business scope + APIs   | Persistence and access rules tested                                         |

## Priority 1 — Booking and administration (blocked)

| ID      | Work item                                   | Dependency                   | Exit criteria                                                                 |
| ------- | ------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------- |
| BOOK-01 | Approve booking/inventory/pricing lifecycle | Business approval            | State diagram, capacity, expiry, concurrency and idempotency rules signed off |
| BOOK-02 | Implement availability and booking request  | BOOK-01 + backend API        | Atomic server inventory handling; duplicate submission test                   |
| BOOK-03 | Implement cancellation request and policy   | Cancellation/refund approval | Eligibility, cutoff and state transition tests                                |
| ADM-01  | Approve admin roles/permission matrix       | Business/security approval   | Resource/action matrix signed off                                             |
| ADM-02  | Admin shell and navigation                  | ADM-01                       | Route guards for UX plus backend permission checks                            |
| ADM-03  | Destination/trip/schedule CRUD              | API + audit                  | Server validation, permission and audit tests                                 |
| ADM-04  | Booking/customer operations                 | API + role policy            | Scope-limited access and state-transition tests                               |
| ADM-05  | Reports/audit/settings                      | Data contracts and policy    | Pagination, redaction, access and retention verified                          |

## Priority 1 — Payments (blocked)

| ID     | Work item                                    | Dependency                   | Exit criteria                                                                  |
| ------ | -------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------ |
| PAY-01 | Select payment provider and settlement model | Owner approval               | Provider, currencies, fees, hosted checkout and sandbox confirmed              |
| PAY-02 | Define webhook, payment and refund contract  | PAY-01 + backend             | Signature validation, deduplication, idempotency and reconciliation documented |
| PAY-03 | Integrate hosted/tokenized checkout          | PAY-02                       | No raw card data in Angular; success only after server confirmation            |
| PAY-04 | Refund and payment operations                | PAY-02 + finance permissions | Policy enforcement, audit and reconciliation tests                             |

## Priority 2 — Quality and operations

| ID     | Work item                                          | Dependency                 | Exit criteria                                                                   |
| ------ | -------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------- |
| QA-01  | Expand unit/integration coverage by feature        | Feature implementation     | Business rules, validators, API errors and state transitions covered            |
| QA-02  | Expand Playwright E2E flows                        | Stable APIs/test env       | Public, identity, booking and admin flows covered without fake production state |
| QA-03  | Manual accessibility review                        | UI complete                | Keyboard, screen reader, focus, contrast, zoom/reflow documented                |
| QA-04  | Performance and Core Web Vitals baseline           | Stable preview environment | Lighthouse and field metrics recorded; budgets agreed                           |
| SEC-01 | Security review against real deployment/API        | Backend contract           | CSP, CORS, CSRF, RBAC, rate limiting, session and headers validated             |
| OPS-01 | Monitoring, backup, incident and rollback runbooks | Operational ownership      | Owners and tested procedures documented                                         |

## Explicitly blocked pending approval

- Selecting/provisioning backend, database, identity or payment technology.
- Adding paid third-party services or infrastructure.
- Applying Render Blueprint plans or changing service settings.
- Enabling real login, booking, cancellation, payments, refunds or privileged administration without a verified backend contract.
- Production deployment.
- Repository protection changes or merging PR #1.

## Delivery gates

A backlog item cannot be marked complete based only on code compilation. It requires its acceptance criteria, tests, access-control behavior, accessibility review and traceability evidence. Blocked and not-executed work remains explicitly labelled.

## Owner-confirmed decisions — 2026-12-19

- Direct travel booking platform.
- USD and KHR supported; currency conversion, pricing precision and rounding remain undecided.
- Khmer and English required; default locale/fallback remains undecided.
- Four roles only: Customer, Operator, Admin and Super Admin.
- Existing backend/payment services must be investigated first. No new backend, database, identity or payment provider may be selected or provisioned until evidence review and owner approval.

## Updated dependency gate

Read-only review of the accessible Flutter repository found bundled sample catalog data, local demo bookings, an API client scaffold and demo-only payment choices, but no verified deployed backend, database, production API contract or payment provider. The first integration backlog item is therefore to inventory any independently hosted services and obtain an approved staging contract; do not start transactional integration by guessing endpoints or creating a duplicate backend.

Public discovery pages, reusable layouts, localization infrastructure and USD/KHR formatters can proceed independently with clearly labelled fixtures. Booking, inventory, identity, customer transactions, payment/refunds and administration mutations remain blocked by the approval gates in the Functional Requirements Document.

## Updated backend dependency gate — 2026-12-19

A live Node API and an existing Supabase project have now been verified. Reuse these services rather than creating a duplicate backend/database. The API is on the mobile repository's `feature/supabase-backend` branch and is deployed on Render; the current Supabase project has five RLS-enabled application tables but no destination, trip or booking data.

Angular public discovery can continue with development-only fixtures and a production empty state. Before connecting Angular to the existing API, resolve the approved four-role mapping, USD/KHR booking support, booking/availability lifecycle, manual ABA KHQR versus other payment choices, refund policy, exact CORS origin and migration-history mismatch. Review Supabase security warnings and the Render Auto-Deploy conflict before any production integration. No backend or production service was changed. See [the backend reuse assessment](../architecture/backend-and-payment-reuse-assessment.md).

## Current public frontend delivery status — 2026-12-19

**Implemented on `develop`:** the required public route set, responsive public shell/navigation, destination and trip discovery/detail views, client-side search/filter/pagination over development fixtures, bilingual locale switching, theme persistence, USD/KHR display formatting, and explicit pending states for contact/legal content and unconnected production catalog data.

**Verified on `479a25abb87a3177077a5eb503bbc3ee91b24b82`:** standard push and PR CI pass. This includes 10 unit/integration tests, 12 Playwright tests, all 12 public routes in English and Khmer, 24 axe scans across both themes, 70 responsive checks across both locales, production build, Lighthouse and security scans. Lighthouse scores are Performance 94, Accessibility 100, Best Practices 96 and SEO 100.

**Remaining public work:** add reusable button/form/error-state primitives, complete all-route Khmer copy review and manual accessibility review, and provide development-only customer/admin portal previews.

**Blocked integration work:** connect Angular to the existing Node API/Supabase only after confirming CORS, API contract, approved role mapping, USD/KHR pricing/fee rules, inventory/booking lifecycle, migration reconciliation and security findings. Do not create a duplicate backend or database.

**Not implemented:** functional customer and admin portals, live CRUD, real authentication, booking confirmation, availability holds, payment processing and refunds. The current manual ABA KHQR review flow is not an automated payment gateway.

## Current backlog reconciliation — 2026-12-19

The PR-specific CI failure is diagnosed and corrected. The failing job was caused by
Prettier formatting in the requirements traceability document; TypeScript and ESLint passed.

Push and pull-request Angular CI and Security Scans passed on commit
b49e22afa8979b95f22f0f3fa97118ab8cb7e932. The public discovery routes, fixture-backed
catalog/search/detail pages, Khmer/English locale persistence and USD/KHR display
formatting are implemented. The display formatting does not perform currency conversion.

The documentation reconciliation commit 121e7f7826e71ed4a17caa189770f124ab1fd335 passed push and PR Angular CI and Security Scans. Next tasks are manual accessibility review, locale-aware browser page titles, portal UI scaffolding with clearly marked development fixtures, and the approved API compatibility proposal.

Real Angular authentication, booking, payment, refunds and administration remain blocked
by the existing backend role mismatch, USD-only booking calculation, incomplete inventory
and refund workflows, manual ABA KHQR verification, CORS approval and outstanding
business rules. No replacement backend, migration, paid payment service, deployment,
Render configuration change or PR merge is authorized by this backlog.


## Customer/Admin portal continuation — 2026-12-19

1. **Implemented frontend shells:** customer portal routes and registration/password-reset placeholders; responsive admin shell with all 14 requested modules. All account/administrative data states are empty until a verified API is connected. Mutating actions remain unavailable.
2. **Public UX improvement:** locale-aware document titles now follow English/Khmer selection. Existing legal pages remain publication placeholders; contact form delivery is not configured.
3. **Integration contract:** added typed source-level DTO/endpoint declarations and a separate integration proposal. Source was reviewed from the existing Node API branch. Live HTTP/CORS verification was not possible from this environment and remains NOT EXECUTED.
4. **Role proposal:** Customer may map to existing `traveller`; Operator needs a new scoped server-side permission model; Admin is a candidate for existing `admin`; Super Admin may map to `owner` only after explicit approval. No role migration was made.
5. **Financial/booking proposal:** preserve current USD-only booking RPC and 5% whole-USD fee behavior. No KHR booking, capacity hold, cancellation/refund policy or exchange rate is implemented by Angular.
6. **Next gates:** pass new Playwright and full CI on the implementation SHA; approve OpenAPI/CORS/session/role/currency/inventory/ABA rules; validate on staging before activating read-only catalog integration.
