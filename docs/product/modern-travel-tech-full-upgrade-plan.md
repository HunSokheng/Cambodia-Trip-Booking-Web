<!-- prettier-ignore-start -->

# Modern Travel Tech — Full Website Upgrade Plan

**Product:** Cambodia Trip Booking Web  
**Repository:** `HunSokheng/Cambodia-Trip-Booking-Web`  
**Implementation branch:** `feat/modern-travel-tech-upgrade-20261221`  
**Baseline:** `develop` at `33cee12d974de0aabb14e82fb2e54eed33574e8f`  
**Selected direction:** Design B — Modern Travel Tech  
**Scope:** Full upgrade of the existing website and its connected customer/admin journeys  
**Release policy:** Preview/staging first; no direct Production deployment or database mutation

## 1. Objective

Upgrade the existing Cambodia Trip Booking Web into a polished, trustworthy, mobile-first travel platform for discovering Cambodian destinations, exploring trips, submitting booking requests, managing customer accounts, and operating the service through an administration workspace.

This is an incremental upgrade of the current Angular application. It is not a rebuild, framework migration, replacement backend, or data reset.

## 2. Non-negotiable preservation rules

1. Keep the existing Angular standalone application, TypeScript configuration, routing, feature boundaries, Signals/RxJS patterns, and package manager.
2. Preserve every existing route, localization string, theme behavior, API contract, component behavior, and working feature unless a tested replacement is approved.
3. Do not delete, truncate, reseed, rename, or migrate production customer, booking, payment, destination, trip, profile, or favorites data as part of a UI upgrade.
4. Do not create a second backend or Supabase project. Assess and reuse the existing Node API and Supabase integration only through verified contracts.
5. Never place service-role keys, secret keys, or payment credentials in browser code, repository files, screenshots, logs, or generated documentation.
6. Do not represent fixtures, empty states, or unverified data as live inventory, reviews, availability, revenue, or successful payments.
7. Keep manual ABA KHQR/reference submission and administrator review clearly labelled as the current payment flow unless a separately approved provider integration is implemented.
8. No Production deploy, infrastructure setting change, destructive SQL, migration push, or paid service activation is included in this branch.

## 3. Design system — Modern Travel Tech

Use a modern editorial travel aesthetic: confident typography, clear hierarchy, high-quality destination photography, precise spacing, responsive layouts, restrained motion, and functional data-rich workspaces.

### Brand and visual rules

- Preserve the current brand palette already present in the application: red for primary actions, gold for selective highlights, and chrome/neutral greys for supporting surfaces.
- Build on the existing Geist-inspired tokens rather than replacing the brand with an unrelated palette.
- Light theme: clean white and soft-neutral surfaces with high-contrast charcoal text.
- Dark theme: near-black page surfaces, layered charcoal cards, readable muted text, and accessible red/gold accents.
- Use Geist/Inter for Latin text and a legible Khmer-capable font stack with verified Khmer rendering.
- Use a consistent spacing scale, clear content widths, responsive grids, restrained borders, and moderate corner radii.
- Avoid excessive gradients, neon, heavy shadows, decorative animation, fake counters, and unnecessary card nesting.
- Respect reduced-motion preferences and maintain keyboard focus visibility.

### Shared components

Create or refine reusable primitives for buttons, form fields, selects, date/guest inputs, destination and trip cards, breadcrumbs, tabs, tables, status badges, dialogs, alerts, pagination, skeletons, empty states, error/retry states, and responsive navigation.

All components must support English/Khmer, light/dark themes, accessible labels, keyboard operation, and consistent loading/disabled/error states.

## 4. Scope and delivery phases

### Phase 0 — Baseline and safety (first gate)

- Record current branch, commit, routes, build scripts, CI results, environment configuration names, API contracts, and existing feature inventory.
- Review current public, customer, and admin screens against the actual source; reconcile older documentation that may describe a prior baseline.
- Establish preview/staging-only validation and a rollback reference.
- Add route-level and core journey regression tests before changing shared UI.

**Gate:** no unresolved destructive change; baseline build, tests, and security scan recorded.

### Phase 1 — Design system and application shell

- Refine global tokens, typography, responsive container rules, buttons, inputs, tables, status states, and motion.
- Improve public header/footer, mobile navigation, account/admin navigation, active states, page titles, and breadcrumbs.
- Verify light/dark parity and English/Khmer text wrapping.

**Gate:** all existing routes still render; keyboard, mobile, contrast, and theme checks pass.

### Phase 2 — Public travel discovery

- Refine home page hero, destination discovery, trip/package discovery, search/filter/sort, and detail pages.
- Improve image ratios, image fallbacks, location/context information, itinerary hierarchy, and related content.
- Keep catalog data API-driven when configured; provide honest empty/error states when there is no published inventory.
- Preserve current destination media, including the existing Angkor Wat asset.

**Gate:** catalog responses are schema-validated; no fake availability or review claims; route and image regression tests pass.

### Phase 3 — Customer experience

- Refine sign-in, registration, password recovery, customer dashboard, profile, saved items, booking list/detail, cancellation request, payment reference submission, notifications, and support entry points.
- Keep session restoration, expiry, refresh, and logout behavior consistent with the actual backend contract.
- Show booking/payment states from server responses only; make pending/manual-review states explicit.

**Gate:** customer data is isolated by server authorization; positive and negative ownership tests pass; no UI-only guard is treated as security.

### Phase 4 — Administration workspace

- Refine admin overview, customer directory, destinations, trips/packages, schedules, bookings, payment review, reports, roles, audit and settings pages.
- Make tables responsive and searchable, with clear filters, pagination, confirmation dialogs, validation, and action feedback.
- Show only metrics returned by verified APIs; distinguish gross verified payments from revenue and keep currencies separate unless approved conversion rules exist.
- Enforce permissions in the backend for every privileged operation.

**Gate:** admin/operator role mapping is approved; unauthorized actions are rejected by the API; audit evidence exists for privileged changes.

### Phase 5 — Backend, security and business-rule verification

- Verify the existing Node API base URLs, CORS allowlists, health endpoints, request/response schemas, auth lifecycle, and error envelopes from the approved staging origin.
- Reconcile Angular role names with the existing Supabase role model before enabling privileged workflows.
- Verify RLS policies, ownership checks, function privileges, rate limits, CSRF strategy, security headers, and secret handling.
- Confirm booking lifecycle, capacity, pricing, USD/KHR rounding, cancellation, expiry, refund, and manual ABA evidence-retention rules with the owner.
- Do not add or change database schema until an approved migration and backup/restore plan exists.

**Gate:** API contract tests, role/ownership negative tests, payment-state tests, and security review pass in isolated staging.

### Phase 6 — Quality and release readiness

- Run clean install, type-check, lint, format check, unit/integration tests, Playwright E2E, accessibility checks, production build, dependency/security scans, and route smoke tests.
- Verify at common mobile/tablet/desktop widths, Khmer/English, light/dark, slow API, empty API, and API failure conditions.
- Check performance, image loading, SEO metadata, canonical URLs, page titles, and accessibility.
- Produce a release checklist, test evidence, known limitations, and rollback steps.

**Gate:** all required checks pass; Production release remains a separate explicit approval.

## 5. Existing architecture and integration boundaries

- Frontend: existing Angular standalone app and current package lockfile.
- API: reuse the existing Node API in the Cambodia Trip Booking App repository; do not invent endpoints.
- Data/auth: reuse the existing Supabase project and its existing schema/policies only after role and staging compatibility checks.
- Hosting: retain the current Cloudflare/Pages or Worker deployment configuration; do not switch hosting during the visual upgrade.
- CI: retain and extend existing GitHub Actions workflows and Playwright coverage.

The current repository contains public routes, customer and admin shells, typed API services, a read-only catalog adapter, and booking/customer/admin API methods. The presence of a route or service is not proof that the complete live workflow is production-ready. Each workflow must be verified against the deployed API and staging data.

## 6. Known verification items before enabling live workflows

- Existing API and Supabase role vocabularies differ; approve the mapping for customer/traveller, operator, admin, and super-admin before relying on frontend role values.
- Confirm Render environment configuration and the service-role requirement for any privileged admin customer-creation path. A service-role secret must remain server-side only.
- Verify production and staging origins separately in API CORS and Supabase Auth redirect settings.
- Confirm published destination/trip records and image URLs from the actual API; empty trip inventory must remain an honest empty state.
- Recheck the current Supabase security/performance advisor findings; do not auto-apply suggested policy or index changes without reviewing query behavior and access semantics.
- Verify the actual manual ABA KHQR workflow and administrator review; do not display simulated payment success.

## 7. Definition of done

- Existing routes and working features are preserved.
- The visual system is consistent across public, customer, and admin areas.
- English/Khmer and light/dark modes work across all changed screens.
- Responsive, keyboard, contrast, and reduced-motion requirements pass.
- API-backed screens show real server data and safe empty/error states.
- Customer ownership and admin authorization are enforced and tested server-side.
- No production data or schema was destructively changed.
- CI, security, unit/integration, E2E, accessibility, and build checks pass.
- Changes are reviewed in a pull request and preview/staging before any Production release.

## 8. Execution rule

Work in small, reviewable commits on this implementation branch. Complete and validate one phase before starting the next. Stop and report blockers when a business rule, external API contract, role mapping, secret, or production-only action requires owner approval.
<!-- prettier-ignore-end -->
