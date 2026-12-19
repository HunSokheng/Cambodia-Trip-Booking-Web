# Functional Requirements Document

**Product:** Cambodia Trip Booking Web  
**Repository:** `HunSokheng/Cambodia-Trip-Booking-Web`  
**Baseline:** `develop` at `2cd8cafbcc7cb2541b5ded65ee63cc0dc4ff7a70`  
**Status:** Draft — business scope and external integrations require owner confirmation  
**Last reviewed:** 2026-12-19

## 1. Purpose and scope

This document defines the proposed business capabilities for an enterprise travel discovery and booking platform focused on Cambodia. It is a requirements baseline, not evidence that the capabilities exist. The existing Angular application is a frontend foundation with a static public landing page, shared UI primitives, theme state, an in-memory session boundary, a client-side role guard, and a typed API transport boundary.

The product must remain an Angular application in this repository. Work is restricted to the `develop` branch. The Flutter application is out of scope. PR #1 must remain unmerged. Render Auto-Deploy and Blueprint Auto-Sync must remain OFF. No production deployment, infrastructure plan, paid service, backend provisioning, or repository-protection change is authorized by this document.

## 2. Verified baseline and constraints

### 2.1 Verified in source

- Standalone-first Angular application with lazy-loaded page components.
- Feature-oriented source organization and strict TypeScript configuration.
- Public landing page with static destination presentation.
- SCSS design tokens and persisted light/dark theme preference.
- Typed generic API client and normalized HTTP error handling.
- In-memory session store and route guard for navigation UX.
- Shared empty, loading, and status UI primitives.
- Vitest unit tests and Playwright browser tests, including axe checks on the public landing page.
- GitHub Actions CI and security scan workflows.
- Render Blueprint currently describes a static site and has `autoDeployTrigger: off`.

### 2.2 Explicitly not available / not verified

- No verified production API base URL or OpenAPI contract.
- No verified backend, database, identity provider, or payment provider contract.
- No production authentication/session lifecycle.
- No real customer, booking, cancellation, payment, refund, or administration transactions.
- No evidence that frontend route guards enforce server authorization.
- No verified operational metrics or real business data.

### 2.3 Mandatory product principles

1. Never represent fixture data as live inventory, customer information, bookings, payment state, or analytics.
2. Keep development fixtures isolated from production builds and production data-access paths.
3. Do not invent API endpoints or call illustrative endpoint paths.
4. The server is authoritative for identity, authorization, price, inventory, booking state, payment state, and refund decisions.
5. Preserve verified working functionality and current architecture.
6. Use accessible, responsive interfaces and maintain theme parity.
7. Fail safely when a required backend capability is not configured.

## 3. Stakeholders and proposed actors

| Actor                   | Purpose                                                         | Status                    |
| ----------------------- | --------------------------------------------------------------- | ------------------------- |
| Visitor                 | Discover destinations and trips without an account              | Proposed core             |
| Customer                | Manage own profile, saved items, bookings, payments and support | Proposed; approval needed |
| Operator / travel agent | Manage assigned trips, schedules and booking operations         | Proposed; approval needed |
| Content manager         | Maintain public destination and package content                 | Proposed; approval needed |
| Finance operator        | Review payment reconciliation and authorized refunds            | Proposed; approval needed |
| Administrator           | Manage operational records and user access                      | Proposed; approval needed |
| Super administrator     | Manage privileged platform configuration and role assignments   | Proposed; approval needed |
| Support agent           | Respond to customer inquiries within assigned scope             | Proposed; approval needed |

Role names currently represented in the Angular session model are `customer`, `operator`, `admin`, and `super_admin`. These are frontend model values only; the business must confirm the final role taxonomy and permission boundaries.

## 4. Functional requirements

Priority meanings: **P0** = prerequisite / essential; **P1** = core release capability; **P2** = subsequent capability; **P3** = optional enhancement. Priorities are provisional until business approval.

### 4.1 Public website

| ID      | Requirement                                                                           | Priority | Acceptance criteria                                                                                                                                              |
| ------- | ------------------------------------------------------------------------------------- | -------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PUB-001 | Provide a public home page describing the service and featured Cambodia destinations. |       P0 | Page renders without authentication; content is responsive; links navigate to implemented destinations; no unsupported claims or fabricated live counts.         |
| PUB-002 | List published destinations.                                                          |       P1 | Results come from an approved API or clearly marked development fixture; unpublished destinations are not exposed; loading, empty, error and retry states exist. |
| PUB-003 | Show destination details.                                                             |       P1 | Detail page displays approved localized content, media, location, highlights and related trips; invalid IDs return a safe not-found state.                       |
| PUB-004 | List published tour packages / trips.                                                 |       P1 | Filters and pagination are URL-addressable where useful; price/currency and publication state are explicit.                                                      |
| PUB-005 | Show trip details and itinerary.                                                      |       P1 | Displays dates, duration, inclusions/exclusions, meeting details, terms and availability freshness; no inferred availability.                                    |
| PUB-006 | Search and filter destinations/trips.                                                 |       P1 | Supports only business-approved filters; validates inputs; handles no-results and API errors; query state can be shared where appropriate.                       |
| PUB-007 | Provide About, Contact, FAQ, Terms and Privacy pages.                                 |       P1 | Business-approved content and contact channels are published; legal text is reviewed by the owner before release.                                                |
| PUB-008 | Support language/localization.                                                        |       P2 | Supported languages, default language, translation owner and fallback rules are approved; dates, numbers and currency are locale-aware.                          |

### 4.2 Customer portal

| ID      | Requirement                    | Priority | Acceptance criteria                                                                                                                         |
| ------- | ------------------------------ | -------: | ------------------------------------------------------------------------------------------------------------------------------------------- |
| CUS-001 | Customer registration.         |       P1 | Uses approved identity-provider flow; validates server-side; handles verification and duplicate/invalid states without account enumeration. |
| CUS-002 | Customer sign-in and sign-out. |       P0 | Uses approved provider; session state comes from verified server response; logout/revocation semantics are defined; no local mock login.    |
| CUS-003 | Forgot/reset password.         |       P1 | Uses provider-controlled secure reset flow; responses do not disclose account existence.                                                    |
| CUS-004 | Customer dashboard.            |       P1 | Shows only authenticated customer's authorized summary; empty/error/loading states are present.                                             |
| CUS-005 | Profile and preferences.       |       P1 | Customer can view/update only permitted fields; server derives identity from session; changes are validated and audited where required.     |
| CUS-006 | Save destinations and trips.   |       P2 | Saved state is persisted by the approved backend; duplicate and removed states are handled.                                                 |
| CUS-007 | Booking management and detail. |       P1 | Customer sees only owned bookings; status and price reflect server-confirmed state; pagination and filters are supported.                   |
| CUS-008 | Booking history.               |       P1 | Shows immutable booking references, dates, status history and relevant payment summary.                                                     |
| CUS-009 | Payment history.               |       P1 | Displays provider/server-confirmed transactions and refunds; no card secrets or full card data are exposed.                                 |
| CUS-010 | Notifications.                 |       P2 | Displays delivery status and preferences according to approved channels/consent.                                                            |
| CUS-011 | Customer support.              |       P2 | Provides approved support contact or ticket flow; customer data is scoped to the owner and support authorization.                           |

### 4.3 Administration portal

| ID      | Requirement                     | Priority | Acceptance criteria                                                                                                                                 |
| ------- | ------------------------------- | -------: | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| ADM-001 | Dashboard and analytics.        |       P1 | Metrics come only from authorized backend reports; date range, timezone and metric definitions are clear; no fixture metrics in production.         |
| ADM-002 | Destination management.         |       P1 | Authorized staff can create/read/update/archive destinations; validation, preview, publish state and audit trail are supported.                     |
| ADM-003 | Tour package / trip management. |       P1 | Authorized staff can maintain descriptions, itinerary, price components, inclusions and publication state.                                          |
| ADM-004 | Trip schedules.                 |       P1 | Staff can manage scheduled departures, timezone, capacity and schedule state under defined business rules.                                          |
| ADM-005 | Availability management.        |       P1 | Capacity and holds are server-authoritative; concurrent changes return explicit conflict outcomes.                                                  |
| ADM-006 | Booking operations.             |       P1 | Staff can search and inspect bookings and perform only allowed lifecycle transitions; all mutations are audited.                                    |
| ADM-007 | Customer management.            |       P2 | Access is permission-scoped; sensitive fields are minimized and access is auditable.                                                                |
| ADM-008 | Payment/refund operations.      |       P1 | Finance permissions are separate; refund eligibility and completion are confirmed by backend/provider; idempotency and reconciliation are enforced. |
| ADM-009 | User management.                |       P1 | Authorized administrators can invite, disable or update users within approved policy; privileged actions require audit.                             |
| ADM-010 | Role and permission management. |       P1 | Least privilege; assignment constraints; no self-escalation; server validates every permission change.                                              |
| ADM-011 | Reports and exports.            |       P2 | Reports are permission-scoped, paginated and bounded; exports redact unnecessary personal data.                                                     |
| ADM-012 | Audit logs.                     |       P1 | Immutable server-side events record actor, action, target, timestamp, outcome and correlation reference without secrets.                            |
| ADM-013 | System settings.                |       P2 | Settings are explicitly allowlisted, validated and audited; dangerous changes require confirmation and elevated permission.                         |

### 4.4 Cross-cutting requirements

| ID      | Requirement       | Priority | Acceptance criteria                                                                                                                                        |
| ------- | ----------------- | -------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-001 | Accessibility     |       P0 | Target WCAG 2.2 AA; keyboard, focus, screen reader, contrast, zoom/reflow and reduced-motion reviews completed.                                            |
| NFR-002 | Responsive UI     |       P0 | Key flows work at 320px mobile through wide desktop without unintended horizontal overflow.                                                                |
| NFR-003 | Theme consistency |       P1 | Every implemented route supports light/dark mode, readable contrast and persisted preference.                                                              |
| NFR-004 | Security          |       P0 | Server-side authorization, safe session handling, input validation, CORS/CSRF/rate limiting as applicable, secure headers and audit controls are verified. |
| NFR-005 | Performance       |       P1 | Lazy route boundaries, optimized images, measured bundle budgets and Core Web Vitals targets are agreed and tested.                                        |
| NFR-006 | Reliability       |       P1 | API timeout, bounded retry, cancellation, idempotency and conflict semantics are documented and tested.                                                    |
| NFR-007 | Observability     |       P1 | Correlation IDs, privacy-safe logs, error reporting and operational alert ownership are defined.                                                           |
| NFR-008 | Privacy           |       P0 | Data minimization, retention, deletion/export, consent and privacy notice are approved before personal data is processed.                                  |
| NFR-009 | Localization      |       P2 | Text, number, date, timezone and currency formats follow approved locale rules.                                                                            |

## 5. Proposed business workflows

### 5.1 Discovery

Visitor opens home → browses/searches destinations and trips → views destination/trip details → reviews terms and availability freshness → chooses to continue to booking when enabled.

### 5.2 Booking (proposed; blocked pending backend and policy approval)

Customer authenticates → selects a trip departure → server rechecks price/capacity → customer submits booking request with idempotency key → server creates a pending/confirmed state according to approved payment policy → UI renders only server-confirmed result.

### 5.3 Cancellation and refund (proposed; blocked pending policy)

Customer or authorized operator requests cancellation → server evaluates cutoff, penalties, status and inventory policy → server records cancellation decision → refund request is initiated only when eligible → provider webhook/reconciliation confirms final refund state → customer and staff see authoritative status.

### 5.4 Administration

Staff authenticates → backend resolves permissions → staff performs an authorized action → server validates state transition and data → audit event is persisted → UI refreshes from authoritative response.

## 6. Proposed business rules requiring confirmation

- Booking model: per person, per room, per group, or per package.
- Inventory model: fixed seats, capacity per departure, request-to-book, or external supplier inventory.
- Price composition: taxes, service fees, discounts, child rates, deposits and currency conversion.
- Booking expiry and payment deadline.
- Whether a booking is confirmed before payment or only after verified payment.
- Cancellation cutoffs, partial cancellation, no-show and penalty schedule.
- Refund eligibility, method, timing, partial refunds and approval limits.
- Schedule changes, trip cancellation by operator and customer notification.
- Minimum/maximum party size and age/child rules.
- Customer identity verification and account deletion/retention.
- Supported currencies, languages, timezone and date conventions.
- Admin/operator separation, approval workflow and privileged MFA.
- Support channels, service hours and escalation policy.

## 7. Data domains and proposed entities

Proposed only; not a deployed schema:

- User, Role, Permission, UserRole, RolePermission, Session
- CustomerProfile, CustomerPreference, SavedItem, Notification, SupportCase
- Destination, DestinationTranslation, MediaAsset
- TourPackage, Trip, TripDeparture, ItineraryItem, Availability, InventoryHold
- Booking, BookingItem, BookingGuest, BookingStatusEvent, CancellationRequest
- Payment, PaymentAttempt, Refund, ProviderWebhookEvent
- AuditEvent, ReportDefinition, SystemSetting

The database proposal must define keys, constraints, foreign keys, indexes, privacy classifications, retention and transaction boundaries before implementation.

## 8. Approval gates

The following decisions must be approved before corresponding production behavior is built:

1. Confirm business model and whether this is direct-to-consumer, agency, marketplace, or a hybrid.
2. Confirm launch scope and priority of public, customer and admin modules.
3. Confirm role taxonomy, permissions and operator/support responsibilities.
4. Confirm booking lifecycle, capacity/hold rules, price model and cancellation/refund policy.
5. Confirm currencies, languages, timezone and content ownership.
6. Name the backend owner and provide an approved OpenAPI contract, non-production URL and environment lifecycle.
7. Select/approve identity provider and session strategy.
8. Select/approve payment provider and hosted checkout/refund/webhook workflow.
9. Approve privacy, retention, support and legal content.
10. Approve any new paid service, infrastructure provisioning or deployment action separately.

## 9. Definition of done

A requirement is complete only when:

- Its business rule and acceptance criteria are approved.
- UI states and permissions are implemented.
- Backend contract and server enforcement exist where required.
- Unit/integration/E2E tests cover positive, negative and boundary cases.
- Accessibility and responsive checks are completed.
- Security and privacy implications are reviewed.
- Traceability matrix links the requirement to test evidence.
- Production readiness is not claimed while a dependency remains blocked.

## 10. Current disposition

At baseline commit, only the public landing-page journey and frontend foundation are implemented. The rest of the module list is proposed or blocked. No production booking, payment, customer or administrative operation is enabled. See the module inventory, role matrix, backlog, API proposal and traceability matrix in this directory.

## 10. Owner-confirmed business decisions — 2026-12-19

The owner has confirmed the following product baseline. These decisions supersede conflicting proposals elsewhere in this draft:

- **Business model:** direct travel booking platform.
- **Currencies:** USD and KHR are supported display/transaction currencies. No exchange rate, conversion source, conversion timing, settlement currency or rounding rule is implied.
- **Languages:** Khmer and English are required across public and future authenticated interfaces. The default language and fallback behavior remain to be approved.
- **Roles:** exactly four application roles are in scope: Customer, Operator, Admin and Super Admin. Content Manager, Support Agent and Finance Operator are not separate roles in the approved role taxonomy; their permissions must be allocated within the four roles unless the owner later approves a change.
- **Backend/payment approach:** investigate existing services and contracts first. Do not select, provision or configure a replacement backend, database, identity provider or payment provider until that investigation is complete and a proposal is approved.

## 11. Backend reuse assessment — read-only evidence

The accessible Flutter repository `HunSokheng/Cambodia-Trip-Booking-App` was inspected read-only. Its README and API documentation explicitly describe a prototype: catalog data is bundled sample data; bookings are local demo records; no network requests are made by the app; and no real account, reservation or payment is processed. The inspected API client and repository implementations are client-side integration scaffolding, not a deployed backend. The app's payment screen presents demo payment-method choices only. No backend service, database schema/migration, production API contract or payment-provider integration was verified in that repository.

Accordingly, there is currently **no verified existing backend/API/database/payment service available to reuse** based on the repositories inspected. This is a bounded finding, not proof that no independently hosted service exists outside these repositories. A service inventory, owner-provided endpoint/console access and a staging API contract are required before integration selection.

## 12. Remaining approval gates before transactional implementation

- Default locale, locale fallback, language-switch behavior and translated legal-content owner.
- Catalog source, destination/package publishing workflow and approved public content/images.
- Price ownership, price validity periods, taxes, fees, discounts and price-change handling.
- Whether each booking covers one departure or multiple trip items; guest data and minimum/maximum traveller rules.
- Inventory capacity, concurrent holds, hold expiry, booking confirmation and overbooking policy.
- Booking status lifecycle, customer/operator cancellation windows and cancellation penalties.
- Refund eligibility, partial/full refund rules, approval thresholds and reconciliation ownership.
- USD/KHR price storage, accepted currency per product, exchange-rate source/timestamp if conversion is ever allowed, KHR rounding and settlement currency.
- Payment provider, supported payment methods, hosted checkout, webhook ownership and sandbox credentials.
- Trip timezone policy (recommend storing UTC plus an explicit trip-local timezone), customer contact/notification channels and privacy retention/deletion rules.
- Terms, privacy notice, consumer disclosures and legal review.

Until these are approved and a real backend contract is verified, public pages may use clearly labelled development fixtures, but no transactional success, live availability, real authentication or payment processing may be claimed.

## 13. Superseding backend evidence — 2026-12-19

The preliminary backend note in section 11 is superseded by the deeper read-only assessment in [Existing Backend and Payment Reuse Assessment](../architecture/backend-and-payment-reuse-assessment.md). An existing Node API is deployed on Render and connects to an existing Supabase project. Reuse is preferred over creating a duplicate backend/database.

The existing service is not yet compatible with all approved requirements: its role taxonomy differs from Customer/Operator/Admin/Super Admin; the booking RPC accepts USD only despite some schema columns allowing KHR; booking inventory, lifecycle and refunds are incomplete; and payment is manual ABA KHQR review only. The live catalog tables currently contain no destination or trip records. Angular transactional integration remains blocked until these gaps and the approval gates in section 12 are resolved.


## 14. Current implementation and service baseline — 2026-12-19

This section is authoritative where it supersedes older baseline references.

Approved business baseline: direct travel booking; USD and KHR; Khmer and English; exactly four roles (Customer, Operator, Admin, Super Admin); investigate and reuse existing backend/payment services before selecting alternatives. No exchange rate, conversion, settlement or rounding rule is approved.

The existing Angular standalone application now has routes for Home (/), Destinations, Destination Details, Tour Packages, Trip Details, Search, About, Contact, FAQ, Terms, Privacy and Not Found. The shared public shell includes responsive desktop/mobile navigation, footer, language/theme controls, destination/trip cards, breadcrumbs, pagination, badges, empty states and image fallbacks. Search/filter behavior and route-level page states use development fixtures. Fixtures are hidden from production builds; production catalog views disclose that the live catalog is not connected.

Khmer/English locale resources and persisted locale preference exist. Currency formatting supports USD and KHR without conversion. This is frontend display support, not proof of transaction pricing compatibility.

A live Node.js API is deployed from the Flutter repository's feature/supabase-backend branch and connects to the existing Supabase PostgreSQL/Auth project. Existing routes include public catalog, auth, profile, role, booking requests/cancellation, manual ABA KHQR payment submission/review and admin catalog CRUD. See the backend reuse assessment. No duplicate backend/database is authorized or required.

Transactional Angular integration remains blocked by role mismatch, USD-only booking RPC, incomplete availability/holds/lifecycle/refunds, manual payment verification, CORS and security/migration review. Remaining approvals include role permissions, operator assignment, catalog publishing, capacity/hold expiry, booking confirmation, traveller rules, price/tax/fee/discount composition, USD/KHR storage/settlement/rounding, cancellation/no-show/penalties, refunds, payment verification, timezone, privacy retention, notifications and legal content.
