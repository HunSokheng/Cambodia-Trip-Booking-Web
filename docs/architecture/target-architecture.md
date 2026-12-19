# Target System Architecture

**Status:** Proposed target architecture. Existing Node.js REST API + Supabase PostgreSQL/Auth were subsequently verified as the preferred reuse candidate; integration remains gated and no new backend is authorized.  
**Frontend baseline:** Angular standalone application in this repository.

## 1. Architecture principles

- Preserve the existing Angular application and its core API, theme, session and shared UI boundaries.
- Keep features domain-oriented and lazy-loaded.
- Keep presentation components free of direct HTTP calls; data-access services own API communication.
- Use Angular Signals for local/derived UI state and RxJS for asynchronous transport/cancellation.
- Treat the backend as authoritative for identity, roles, ownership, prices, inventory, bookings, payments and refunds.
- Keep development fixtures behind explicit development-only providers and ensure production cannot import them.
- Avoid introducing a global state library until cross-route state complexity demonstrates a need.
- Keep infrastructure selection separate from frontend architecture and subject to owner approval.

## 2. Logical component model

```text
Browser
  Angular application
    Public layout / Customer layout / Admin layout
    Feature pages and feature-level routes
    Shared accessible UI primitives
    Core API client + error normalization
    Core auth/session adapter (future provider integration)
    Core theme/configuration
           |
           | HTTPS, versioned API contract
           v
Approved backend / API gateway (not currently verified)
    Identity/session service
    Catalog service
    Availability and booking service
    Payment orchestration service
    Customer/support service
    Administration/reporting service
           |
           +-- Relational persistence (technology TBD)
           +-- Payment provider (TBD; hosted/tokenized checkout)
           +-- Email/notification provider (TBD)
           +-- Audit/observability platform (TBD)
```

## 3. Angular target structure

```text
src/app/
  core/
    api/                 typed transport, errors, API tokens
    auth/                provider adapter, session model, UX guards
    config/              runtime configuration and environment validation
    theme/               global theme state
  layouts/
    public/
    customer/
    admin/
  shared/
    ui/                  buttons, fields, tables, dialogs, status, loading, empty, error
    directives/
    pipes/
    pages/                forbidden and not-found
  features/
    home/
    destinations/
    trips/
    auth/
    customer/
      dashboard/
      profile/
      saved/
      bookings/
      payments/
      notifications/
      support/
    admin/
      dashboard/
      destinations/
      packages/
      schedules/
      availability/
      bookings/
      customers/
      payments/
      users/
      roles/
      reports/
      audit/
      settings/
  testing/
    fixtures/             development/test-only data adapters
```

Only add a feature folder when its approved scope and data contract are ready. Keep the existing route components working during incremental migration.

## 4. Authentication and authorization boundary

- Select identity provider only after owner approval.
- Prefer a backend-for-frontend with Secure, HttpOnly, SameSite cookies when compatible with the approved deployment and identity architecture.
- Define CSRF token strategy for cookie-authenticated mutations.
- Define refresh rotation, session expiry, revocation, logout-all, password reset and MFA.
- Do not store long-lived bearer tokens in localStorage/sessionStorage.
- Angular guards improve navigation UX only; every backend operation validates session and action/resource permission.
- Derive customer ownership and actor identity from verified server context, never client-supplied IDs.

## 5. API integration

Use a versioned HTTPS API and approved OpenAPI contract. The existing generic `ApiClient` is a transport primitive, not a domain API. Add feature-specific data-access services and typed DTOs only after schemas are approved. The API must document:

- Request/response schemas and validation.
- Stable error envelope and correlation ID.
- Pagination, filtering and sort allowlists.
- UTC timestamp and timezone handling.
- Currency and decimal precision.
- Timeout, retry, rate-limit and conflict behavior.
- Idempotency keys for booking/payment/refund mutations.
- CORS allowlist and CSRF requirements.

## 6. Data consistency and transactions

- Inventory reservation, booking creation and payment association must be coordinated server-side.
- Use optimistic concurrency/version fields or database transaction isolation for competing inventory updates.
- Idempotency keys must be persisted and scoped to actor + operation.
- Provider webhooks must be signature-verified, deduplicated and reconciled against booking amount/currency.
- UI success states are based on authoritative server state, never a browser redirect alone.

## 7. Security and privacy

Threat-model public catalog, customer PII, admin operations and payment state separately. Require server validation, output encoding, least privilege, audit logging, rate limiting, safe errors, secure headers, dependency/secret scanning and data minimization. CSP must be designed from observed/approved origins and browser-tested; do not enable a guessed policy. Current landing page references Unsplash image origins, which must be included in CSP evaluation if retained.

## 8. Observability and operations

Define correlation IDs across browser/API/provider events, privacy-safe error telemetry, service health, booking/payment reconciliation alerts, log retention and incident ownership. Do not log credentials, tokens, payment secrets or unnecessary PII.

## 9. Architecture decisions requiring approval

1. Backend owner, technology, hosting and API gateway.
2. Database technology and migration ownership.
3. Identity provider, BFF/session model, MFA and account lifecycle.
4. Payment provider, currencies, settlement, webhook and refund model.
5. Notification/support providers and data retention.
6. Deployment environments, monitoring and backup ownership.

No infrastructure or paid resource is created by this proposal.

## 10. Owner-confirmed product decisions — 2026-12-19

The approved business model is direct travel booking. The product must support Khmer and English and USD and KHR. The application role taxonomy is limited to Customer, Operator, Admin and Super Admin. The owner requires an investigation of existing backend and payment services before any new technology is selected. These decisions supersede earlier illustrative options in this proposal.

## 11. Existing-service assessment

The accessible Flutter repository is a client-only prototype according to its README and API documentation: sample catalog assets are bundled locally, demo bookings are stored on-device, the app makes no network requests, and its payment selection is explicitly demo-only. Its Dio client, token store abstractions and remote-repository direction are not evidence of a deployed API or identity service. No database/migration or provider webhook contract was found in the inspected repository. No service reuse is approved until independently hosted services and staging contracts are verified.

Frontend work may implement locale state, translation resources, currency formatting and public discovery using development-only fixtures. Do not wire the Angular app to illustrative API paths, and do not implement fake booking/payment success. Transactional modules remain gated by backend ownership, API/OpenAPI contract, server-side authorization, pricing/currency, inventory and cancellation/refund decisions.

## 12. Superseding existing-service discovery — 2026-12-19

The earlier statement in section 11 that no deployed backend was verified is superseded. Read-only investigation found a live Node API on Render connected to an existing Supabase PostgreSQL/Auth project. The API exposes public catalog, profile, role, booking, payment-review and admin catalog routes and uses Supabase PostgREST/RPC with caller bearer tokens and RLS. No Edge Functions are deployed.

The target Angular architecture should evaluate this existing Node API as the BFF and reuse the existing Supabase project. Do not create a duplicate backend or database. Before integration, resolve role mapping, USD/KHR booking support, availability and booking lifecycle, payment/refund policy, exact-origin CORS, migration-version reconciliation and Supabase security-advisor findings. See [the detailed backend reuse assessment](backend-and-payment-reuse-assessment.md).

## 13. Current existing-service architecture — read-only verification (2026-12-19)

The earlier “backend not currently verified” label is superseded by the read-only service assessment. The preferred integration candidate is the existing Node.js API at https://cambodia-trip-booking-app.onrender.com, deployed from HunSokheng/Cambodia-Trip-Booking-App branch feature/supabase-backend at commit 4f8328fac5486931c61520aab8e110b3965cd3b5. It uses the existing Supabase PostgreSQL/Auth project; no Edge Functions are deployed. Do not provision a duplicate backend/database.

The Node API exposes public destination/trip reads, login/register/refresh/logout, profile and current-role endpoints, booking requests/cancellation, manual ABA KHQR payment-reference submission and admin payment review, plus admin destination/trip CRUD. The existing Angular ApiClient is only a generic transport boundary; no approved domain DTO/OpenAPI contract or Angular API integration is established yet.

The Supabase project contains application tables profiles, destinations, trips, booking_requests, favorites and private.user_roles, alongside managed Auth schemas. Four project migrations are applied. Current catalog and booking tables have no records. There are no deployed Edge Functions.

Before integration, resolve: four-role mapping versus backend owner/admin/traveller; USD-only booking RPC despite USD/KHR columns; missing complete inventory/hold and refund models; manual-only ABA KHQR; CORS allowlist; migration history timestamp mismatch; and current Supabase security/performance advisories. Use the existing service only through a verified staging contract and approved origin.

### Render release boundary

The Angular static site reports Auto-Deploy OFF and the Angular Blueprint reports Auto-Sync OFF / paused. The existing API service currently reports Auto-Deploy enabled, and the separate Flutter web service also reports Auto-Deploy enabled. Because the owner prohibits changes to Flutter source, backend infrastructure and existing production services, neither service was modified. This is a configuration conflict with the broad “Auto-Deploy disabled” requirement and needs a separate explicit decision before any change to those existing services. No deploy or Blueprint plan was initiated.


## Existing backend reuse addendum — 2026-12-19

The initial target diagram's generic backend/TBD labels are superseded by the read-only assessment: existing Node.js REST API on Render and Supabase PostgreSQL/Auth are present. Reuse is the preferred path; the API contract, exact CORS origin, session lifecycle, role mapping, USD/KHR calculation, inventory holds, refunds and security-advisor remediation are not yet approved or verified for Angular. See `angular-existing-backend-integration-proposal.md`. The Angular API base URL remains blank; no network integration is active.
