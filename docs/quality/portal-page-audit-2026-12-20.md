# Cambodia Trip Booking Web — Portal Page Audit

**Audit date:** 2026-12-20  
**Repository:** `HunSokheng/Cambodia-Trip-Booking-Web`  
**Branch under review:** `develop`  
**Scope:** Angular public, authentication, customer, and administration routes; existing Node API and Supabase contracts.

## Summary

The current Angular application has the route shells for all listed pages. A subset is connected to the existing API; other pages intentionally show an unavailable state because the backend does not yet provide a verified endpoint, data model, or permission workflow. A visible route is not evidence that its business feature is production-complete.

## Public pages

<!-- prettier-ignore -->
| Route | Current implementation | Validation |
|---|---|---|
| `/` | Home page and public navigation | Public browser smoke tests |
| `/destinations` | API-backed destination catalog | Unit and browser tests |
| `/destinations/:slug` | API-backed destination detail | Route-reuse regression tests |
| `/tour-packages` | API-backed trip catalog | Public browser smoke tests |
| `/trips/:slug` | API-backed trip detail | Route-reuse regression tests |
| `/search?q=...` | Catalog search | Query-parameter route-reuse regression test |
| `/about`, `/contact`, `/faq`, `/terms`, `/privacy` | Public content pages | Public browser smoke tests |

## Authentication pages

<!-- prettier-ignore -->
| Route | Current implementation | Validation |
|---|---|---|
| `/auth/sign-in` | API sign-in and session handling | Error-state E2E and Staging auth smoke test |
| `/auth/register` | Customer registration | Required-field and whitespace-only name validation |
| `/auth/forgot-password` | Password recovery request | Public browser smoke tests |
| `/auth/reset-password` | Recovery-token password update | Error-state E2E |

## Customer portal

<!-- prettier-ignore -->
| Route | Current implementation | Remaining work |
|---|---|---|
| `/account` | Profile and recent booking overview | Authenticated account-data E2E coverage |
| `/account/profile` | Read/update profile through API | Authenticated profile CRUD validation |
| `/account/saved` | API-backed saved destinations and trips; customers can view and remove favorites | Customer saved-items component/API regression tests; merged in PR #29 |
| `/account/bookings` | Booking request history | Authenticated lifecycle tests |
| `/account/bookings/cancellation` | Filters cancellable requests | Confirmation guard and component regression test |
| `/account/bookings/:id` | Filters the signed-in user's bookings by ID | Authenticated detail tests |
| `/account/payments` | Submit ABA KHQR reference for a booking | Authenticated payment-reference tests |
| `/account/notifications` | Explicit unavailable state | No verified notifications table/API |
| `/account/support` | Explicit unavailable state | No verified support-ticket table/API |

## Administration portal

<!-- prettier-ignore -->
| Route | Current implementation | Remaining work |
|---|---|---|
| `/admin` | Booking-request and pending-payment overview | Authenticated dashboard-data tests |
| `/admin/destinations` | Destination CRUD | Draft-first publishing control added; live API CRUD validation remains |
| `/admin/packages` | Trip CRUD | Draft-first status control added; live API CRUD validation remains |
| `/admin/bookings` | Read booking requests | Full reservation lifecycle is not implemented by the API |
| `/admin/payments` | Manual ABA reference review | Confirmation and optional review note added; component regression test |
| `/admin/schedules` | Explicit unavailable state | No departure-instance scheduling API |
| `/admin/availability` | Explicit unavailable state | No inventory/hold model or concurrency-safe availability API |
| `/admin/customers` | Read-only customer directory loaded through the authenticated admin API | Admin customer-directory component test; merged in PR #29 |
| `/admin/refunds` | Explicit unavailable state | No refund endpoint, ledger, or payment-provider execution flow |
| `/admin/users` | Explicit unavailable state | No user directory/invitation/disable/MFA administration API |
| `/admin/roles` | Explicit unavailable state | Role-name mapping exists; user-role assignment and scoped permissions do not |
| `/admin/reports` | Explicit unavailable state | No verified reporting endpoints or metric definitions |
| `/admin/audit-logs` | Explicit unavailable state | No immutable audit-event store/API |
| `/admin/settings` | Explicit read-only/unavailable state | No safe application settings API; infrastructure settings remain outside this UI |

## Release and safety notes

- PR #28 (booking request form), PR #29 (saved items and admin customer directory), and PR #32 (saved-item detail-action regression tests) are merged into `develop`.
- The PR #32 validation reported Angular CI #737, Security Scans #610, and Staging Browser Validation #89 as passed. These checks validate the PR head; re-check the current `develop` head before a release.
- Angular CI, Security Scans, and Staging browser validation are required for each code change.
- Staging tests do not deploy Staging or change its branch/configuration.
- Production and Staging Render Auto-Deploy remain disabled.
- Do not implement a missing financial, authorization, availability, or audit workflow by adding a frontend-only button. First define and test the backend contract, RLS policy, authorization checks, idempotency/concurrency rules, and audit behavior.
- No Production data or Supabase schema was modified during this audit.
