# Module and Page Inventory

**Baseline:** `develop` at `2cd8cafbcc7cb2541b5ded65ee63cc0dc4ff7a70`  
**Status:** Inventory verified against baseline source; proposed routes are not implemented unless explicitly marked.

Status key: **Implemented** = verified page/function exists; **Partial** = a foundation or static representation exists; **Missing** = no implementation found; **Blocked** = requires an approved external contract or business decision.

## Public website

| Proposed page / capability | Baseline status | Current evidence / gap                                              |
| -------------------------- | --------------- | ------------------------------------------------------------------- |
| Home                       | Implemented     | `/`, static landing page, theme toggle and static destination cards |
| Destination listing        | Partial         | Home has featured static cards; no catalog route or data service    |
| Destination details        | Missing         | No route or detail component                                        |
| Tour package listing       | Missing         | No package domain or route                                          |
| Trip details               | Missing         | No trip domain or route                                             |
| Search and filtering       | Missing         | No query/filter UI or API                                           |
| About us                   | Partial         | Home anchor section only; no standalone content page                |
| Contact us                 | Missing         | No route or contact workflow                                        |
| FAQ                        | Missing         | No page/content model                                               |
| Terms and conditions       | Missing         | No page; legal content needs approval                               |
| Privacy policy             | Missing         | No page; legal/privacy review needed                                |

## Customer portal

| Proposed page / capability   | Baseline status      | Current evidence / gap                                             |
| ---------------------------- | -------------------- | ------------------------------------------------------------------ |
| Registration                 | Missing / Blocked    | No identity provider or registration flow                          |
| Login                        | Setup only / Blocked | `/auth/sign-in` explicitly states authentication is not configured |
| Forgot password              | Missing / Blocked    | Depends on identity provider                                       |
| Customer dashboard           | Missing / Blocked    | No customer route or real profile/booking API                      |
| Customer profile             | Missing / Blocked    | No profile domain or API                                           |
| Saved destinations and trips | Missing / Blocked    | No persistence contract                                            |
| Booking management           | Missing / Blocked    | No booking API or lifecycle                                        |
| Booking history              | Missing / Blocked    | No booking API                                                     |
| Payment history              | Missing / Blocked    | No payment provider/API                                            |
| Notifications                | Missing / Blocked    | No notification contract                                           |
| Customer support             | Missing / Partial    | No ticket/contact workflow                                         |

## Administration portal

| Proposed page / capability     | Baseline status    | Current evidence / gap                                                                           |
| ------------------------------ | ------------------ | ------------------------------------------------------------------------------------------------ |
| Dashboard and analytics        | Setup only         | `/admin` is a backend-required placeholder with no metrics                                       |
| Destination management         | Missing            | Disabled sidebar item only                                                                       |
| Tour package management        | Missing            | No page or CRUD                                                                                  |
| Trip schedule management       | Missing            | Disabled Trips navigation only                                                                   |
| Availability management        | Missing            | No inventory model/API                                                                           |
| Booking management             | Missing            | Disabled navigation only                                                                         |
| Customer management            | Missing            | Disabled navigation only                                                                         |
| Payment and refund management  | Missing / Blocked  | No provider or finance workflow                                                                  |
| User management                | Missing            | No user administration                                                                           |
| Role and permission management | Partial foundation | Role names and client-side guard only; no permission management or server authorization evidence |
| Reports                        | Missing            | No report module                                                                                 |
| Audit logs                     | Missing / Blocked  | No backend audit event source                                                                    |
| System settings                | Missing            | Disabled navigation only                                                                         |

## Existing shared foundations

| Capability                     | Status                                     | Notes                                                                                       |
| ------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Angular standalone app         | Implemented                                | Lazy component routes                                                                       |
| Typed API transport            | Implemented                                | Generic GET/POST/PUT/DELETE boundary; base URL intentionally empty                          |
| API error normalization        | Implemented                                | Converts HTTP errors to a typed API error                                                   |
| In-memory session store        | Partial                                    | UI boundary only; no real login, refresh, revocation or persistence                         |
| Client-side role guard         | Partial                                    | Redirects based on in-memory roles; backend authorization remains mandatory                 |
| Theme service                  | Implemented                                | Light/dark signal and local preference                                                      |
| Shared loading/empty/status UI | Implemented                                | Initial reusable primitives only                                                            |
| Public/customer/admin layouts  | Missing                                    | No dedicated layout folders/components in source tree                                       |
| Design system                  | Partial                                    | Global tokens and page-specific SCSS; no complete shared component library                  |
| Unit/integration tests         | Partial                                    | Tests for foundation services and components                                                |
| Playwright E2E                 | Partial                                    | Landing-page theme, mobile overflow and axe checks only                                     |
| CI and security automation     | Implemented with latest PR-check exception | Push checks passed on baseline; PR check has a browser test failure requiring investigation |

## Proposed route map

Routes below are recommendations, not a commitment to expose all modules in the first release.

```text
/
 /destinations
 /destinations/:slug
 /trips
 /trips/:tripId
 /about
 /contact
 /faq
 /terms
 /privacy
 /auth/sign-in
 /auth/register
 /auth/forgot-password
 /account
 /account/profile
 /account/saved
 /account/bookings
 /account/bookings/:bookingId
 /account/payments
 /account/notifications
 /account/support
 /admin
 /admin/destinations
 /admin/packages
 /admin/trips
 /admin/availability
 /admin/bookings
 /admin/customers
 /admin/payments
 /admin/users
 /admin/roles
 /admin/reports
 /admin/audit
 /admin/settings
 /forbidden
 /not-found
```

## Implementation order

1. Confirm business scope and page content ownership.
2. Build public navigation/layout and reusable accessible UI states.
3. Implement public destination/trip read views using approved API contracts or isolated development fixtures.
4. Complete backend/identity decision and implement real authentication only after approval.
5. Build customer workspace against server-enforced ownership and session contracts.
6. Implement booking lifecycle and availability only after inventory and cancellation rules are signed off.
7. Build administration by permission domain, with server-side authorization and audit coverage.
8. Integrate payment/refunds only after provider, webhook, reconciliation and refund policies are approved.

## Owner-confirmed product baseline — 2026-12-19

- Business model: direct travel booking.
- Public and future portal languages: Khmer and English.
- Supported currencies: USD and KHR; formatting may be implemented, but conversion and financial rounding rules are not yet approved.
- Application roles: Customer, Operator, Admin and Super Admin only. Proposed separate content/support/finance roles are not approved.
- Existing backend/payment services must be investigated before selecting replacements.

The public scope remains Home, Destinations, Destination Details, Tour Packages, Trip Details, Search/Filtering, About, Contact, FAQ, Terms, Privacy and Not Found. These are frontend discovery/content routes only until a verified catalog API is available. Development fixtures must be visibly identified and isolated from production providers. Customer and administration transaction routes remain non-operational placeholders until identity, authorization and API contracts are approved.

## Current implementation status — 2026-12-19

The baseline tables above describe the original repository snapshot. The following status supersedes the public-page and shared-foundation baseline rows for the current `develop` branch.

### Public website

- **Implemented routes:** Home, Destinations, Destination Details, Tour Packages, Trip Details, Search/Filtering, About, Contact, FAQ, Terms, Privacy and Not Found.
- **Development data:** Destination and trip discovery/detail pages use visibly labelled development-only fixtures.
- **Production behavior:** The live catalog is not connected to Angular. Production hides fixtures and displays an unavailable-catalog state rather than inventing live inventory or prices.
- **Content limitations:** About and FAQ use static bilingual content. Contact has an explicit pending state because verified contact details and a submission endpoint are unavailable. Terms and Privacy routes exist but remain placeholders pending approved legal content.
- **Trip details:** Display preview information and a price-pending notice; they do not confirm availability, accept a booking or process payment.

### Shared UI and localization

- Public layout, responsive desktop/mobile navigation, footer, breadcrumbs, destination/trip cards, pagination, status badges, empty states and image fallbacks are implemented.
- Language and theme switches persist preferences. Khmer and English translation resources and USD/KHR display formatters are centralized.
- Loading skeleton primitives exist, but there is no live catalog request to drive loading/error states yet. A complete reusable error-state/form-control/button library remains partial.

### Customer and administration portals

- The sign-in and admin pages remain non-operational placeholders. The existing Node API exposes some identity/profile/booking and admin catalog/payment-review endpoints, but Angular has not integrated them.
- Registration, customer dashboard, saved trips, booking/payment history, notifications, support, admin dashboard, availability, user/role management, reports and audit UI remain unimplemented or blocked.
- Do not claim authentication, CRUD, booking, payment or refund functionality until the real API contract and server-side permissions are integrated and tested.

### Quality coverage

- Playwright specs cover core public discovery, Khmer preference persistence, mobile navigation and legal placeholders. Current automated axe coverage remains focused on the landing page; every-route accessibility, manual accessibility, Lighthouse and production API integration tests remain outstanding.
- Standard Angular CI and Security Scans pass on exact commit `1b7fbcd02c6dab4cc3cd44aff10e5997edacaa90` in both push and PR workflows.

## Verified quality status — 2026-12-19

- TypeScript, ESLint and Prettier: PASS.
- Unit/integration tests: 10 PASS.
- Playwright E2E: 8 PASS.
- Automated axe: landing page checked in light and dark themes; other public routes are not yet covered by axe.
- Production build and Render static publish-directory validation: PASS.
- Gitleaks, Semgrep and direct/transitive dependency audit: PASS.
- Manual accessibility, Lighthouse and full responsive viewport matrix: NOT EXECUTED.

## Current implementation status — 2026-12-19

The baseline tables above are historical. The current Angular `develop` branch implements Home, Destinations, Destination Details, Tour Packages, Trip Details, Search, About, Contact, FAQ, Terms, Privacy and wildcard Not Found routes.

- The shared public shell includes responsive navigation and mobile menu, footer, theme and language switches.
- Reusable destination/trip cards, breadcrumbs, pagination, status badges, loading skeletons, empty states and image fallbacks are implemented.
- Khmer/English locale preference persists; USD/KHR display formatting is implemented without conversion.
- Destination and trip data are development-only fixtures. Production catalog pages show an unavailable state until the existing API is approved and integrated.
- Contact and legal routes are placeholders pending verified contact details and approved legal text.
- Customer and administration routes remain non-operational placeholders; no authentication, CRUD, booking, payment or refund operation is claimed.

### Verified quality coverage

On commit `479a25abb87a3177077a5eb503bbc3ee91b24b82`, 12 Playwright tests, 10 unit/integration tests, all-route axe checks in both themes, 70 responsive checks across both locales, production build, Lighthouse and security scans pass. Lighthouse scores: Performance 94, Accessibility 100, Best Practices 96, SEO 100. Manual accessibility review remains outstanding.

## Current source-verified inventory — 2026-12-19

This section supersedes the earlier baseline status table where it differs. Evidence: src/app/app.routes.ts, src/app/features/public/public-pages.ts, src/app/features/public/public-layout.component.ts and the current CI E2E run.

| Public page / capability | Current status | Evidence / limitation                                               |
| ------------------------ | -------------- | ------------------------------------------------------------------- |
| Home                     | Implemented    | /; responsive localized landing page                                |
| Destinations             | Implemented    | /destinations; fixture-backed development catalog and filters       |
| Destination details      | Implemented    | /destinations/:slug; safe invalid-slug state                        |
| Tour packages            | Implemented    | /tour-packages; sample trip/package preview only                    |
| Trip details             | Implemented    | /trips/:slug; no booking action or confirmed price/availability     |
| Search and filtering     | Implemented    | /search; client-side fixture search/filter, not live API search     |
| About                    | Implemented    | /about; final copy needs owner approval                             |
| Contact                  | Partial        | /contact content route; no verified ticket/email submission backend |
| FAQ                      | Implemented    | /faq; final answers need owner approval                             |
| Terms                    | Partial        | /terms route and preview text; legal approval required              |
| Privacy                  | Partial        | /privacy route and preview text; privacy/legal approval required    |
| Not Found                | Implemented    | Wildcard route                                                      |

Responsive header/navigation, mobile navigation, footer, destination/trip cards, search/category controls, breadcrumbs, pagination, badges, form-control styling, loading/empty/error presentation, image fallbacks, language switcher and theme switcher are present. English/Khmer resources and persisted locale selection are implemented. USD/KHR display formatting exists without conversion. Light/dark preference is persisted. Development fixtures are guarded from production; production catalog pages show an unavailable-service message rather than fixture inventory.

Customer registration, real login/session lifecycle, profile management, saved items, booking/payment history, notifications and support workflows remain missing or blocked. The sign-in route is a non-authenticated placeholder; the in-memory session store is not production authentication.

The /admin route is a protected frontend placeholder only. Destination/package/trip CRUD, schedules/availability, booking/payment/refund, customer/user/role management, reports, audit logs and settings are not verified as working Angular workflows. Some corresponding backend endpoints exist, but Angular integration and approved role mapping are outstanding.

Angular standalone routing, lazy public pages, typed API transport, normalized API errors, theme/localization services, fixture boundary, shared UI primitives, Vitest and Playwright CI are present. Client-side guards are UX only; backend authorization is authoritative.
