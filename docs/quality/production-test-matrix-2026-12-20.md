# Production test matrix — 2026-12-20

## Release under test

- Frontend: `https://cambodia-trip-booking-web-2fqq.onrender.com`
- API proxy: `https://cambodia-trip-booking-prod-api-edge.hunsokheng676.workers.dev`
- Backend origin: `https://cambodia-trip-booking-production-api.onrender.com`
- Supabase project: `qhgbofzxbemoojbkpllb`
- Frontend source: `HunSokheng/Cambodia-Trip-Booking-Web`, branch `develop`
- Backend source: `HunSokheng/Cambodia-Trip-Booking-App`, branch `feature/supabase-backend`

## Evidence and limitations

- Previous frontend CI revision passed TypeScript, ESLint, Prettier, 82 unit/integration tests, 19 public browser tests, 2 mocked authenticated portal page tests, production build, and Lighthouse (Performance 100, Accessibility 100, Best Practices 96, SEO 100).
- The two portal page tests use synthetic JWTs and mocked API responses. They verify frontend route rendering and mobile layout, not live customer records, production sign-in, or write operations.
- Separate staging authentication tests previously passed real staging sign-in and role checks. They do not prove production credentials.
- Production logs for the user's recent attempt show Supabase `invalid_credentials` for the admin password login and `user_repeated_signup` for a repeated registration email. A password recovery request was accepted and a recovery email was logged as sent; a later verification request returned `One-time token not found`.
- The attempted admin account has an `admin` role assignment. Its role is not the cause of the observed password-login failure.
- The production database originally had 3 Auth users and 0 profiles. Migration `auth_profile_bootstrap_and_admin_customer_rpc` was applied. Verification after migration: 3 Auth users, 3 profiles, 1 assigned elevated role, signup profile trigger present, and admin customer RPC returned 2 customer rows under the existing admin identity.
- No production customer credentials or passwords were used or changed by this test pass. No production customer account was created as a test fixture.
- Production catalogue and booking tables contain no real inventory at the time of this audit. Do not create fictional public trips or payment records to make tests appear to pass.

## Automated test cases

| ID | Area | Test | Expected result | Evidence/status |
|---|---|---|---|---|
| PUB-01 | Home | Open `/` on desktop and mobile | Page loads without console-breaking error or horizontal overflow | Prior public browser suite PASS |
| PUB-02 | Destinations | Open `/destinations` and detail route | Catalogue and detail route render; empty state is honest when inventory is empty | Route/UI CI PASS; live data empty |
| PUB-03 | Packages | Open `/tour-packages` | Published package list or honest empty state | Route/UI CI PASS; live inventory empty |
| PUB-04 | Search | Open `/search` and submit filters | Search UI responds; no false inventory is fabricated | Route/UI CI PASS; live data empty |
| PUB-05 | Public content | Open `/about`, `/contact`, `/faq`, `/terms`, `/privacy` | Each route renders the correct page | Public route suite PASS |
| AUTH-01 | Sign-in | Submit invalid credentials | Safe 401 message; form returns to enabled state | Production log confirmed invalid credentials; improved API message test pending CI |
| AUTH-02 | Admin role | Check the existing account's backend role | Admin account has admin role; protected admin routes require authenticated admin | Role row verified; staging authorization tests previously PASS |
| AUTH-03 | Customer registration | Submit a unique, valid email and password | Auth account created; confirmation email required where configured; profile auto-created | Profile trigger applied; live unique-email registration not attempted to avoid creating an unsolicited production account |
| AUTH-04 | Duplicate registration | Submit an email already registered | Non-enumerating confirmation guidance; user can sign in or reset password | Production log confirmed repeated signup; UI guidance regression test added, CI pending |
| AUTH-05 | Password recovery | Request reset and open the newest email link once | New reset token accepted, password update succeeds, sign-in works | Recovery request/email send logged; observed verification token was already invalid/expired; user must request a fresh link |
| CUST-01 | Profile | Open and save customer profile | Profile row is present and owner-scoped | Backfill and trigger verified; live profile edit still needs customer session |
| CUST-02 | Favorites | Add/list/remove favorite | Only own favorites visible and mutable | API regression tests exist; live test requires customer session and published inventory |
| CUST-03 | Bookings | Create/list/cancel booking | Only valid future departures can be requested/cancelled | API and DB security tests exist; blocked by empty published trip inventory |
| CUST-04 | Payments | Submit ABA reference | Payment remains pending until an admin verifies it in ABA Merchant App | Manual-reference API/DB contract exists; no live payment provider transaction tested |
| CUST-05 | Notifications/support | Open customer notifications/support | Real backend data and actions required | Backend endpoint not implemented; not a passing test |
| ADM-01 | Dashboard | Open `/admin` | Dashboard shows only backed data | Frontend route tests PASS; production metrics endpoint not implemented |
| ADM-02 | Customers | Open `/admin/customers` | Only customer profiles returned to admin | New admin-only RPC applied; SQL role-context test returned 2 rows |
| ADM-03 | Destinations | List/create/update/delete destination | Admin-only CRUD with RLS and validation | API regression tests exist; production catalogue empty; live CRUD not run |
| ADM-04 | Trips/packages | List/create/update/delete trip | Admin-only CRUD with published destination relationship | API regression tests exist; production catalogue empty; live CRUD not run |
| ADM-05 | Bookings/payments | List bookings and review pending payment | Admin authorization and server-side payment review enforced | DB/API contract exists; no production booking records |
| ADM-06 | Schedules/availability | Create and manage departures/capacity | Persistent schedule and availability APIs required | Backend endpoints not implemented |
| ADM-07 | Refunds | Create/approve refund | Payment-provider/refund API required | Backend endpoint not implemented |
| ADM-08 | Users/roles | Create users and assign roles | Privileged server-side admin workflow with audit trail | No admin user/role management API implemented; do not assign elevated roles through public signup |
| ADM-09 | Reports/audit logs | View reports and immutable audit history | Real aggregation and append-only audit API required | Backend endpoints not implemented |
| SEC-01 | Authorization | Customer opens admin routes; guest opens protected routes | Access denied or redirected | Public browser tests and staging auth checks PASS |
| SEC-02 | RLS | Customer data isolation and admin-only operations | Cross-user access denied | Existing SQL security tests and RLS policies; live cross-account test not run |
| MOB-01 | Responsive | 360px and 390px viewport across customer/admin pages | No horizontal overflow; navigation remains usable | Prior portal browser suite PASS |
| PERF-01 | Lighthouse | Run production build audit | Performance/Accessibility/Best Practices/SEO recorded | Prior build: 100/100/96/100 |

## Manual production recovery steps

1. Open the production sign-in page.
2. Choose **Forgot password?** and request a new reset email for the existing admin account.
3. Open only the newest reset email. Use its link once; older or already-used links return an invalid/expired-token error.
4. Set a new password of at least 8 characters and return to sign-in.
5. Sign in with the same admin email and the new password. The account's admin role is already assigned.
6. For a new customer, use an email address that has never been registered in this Supabase project. Check inbox and spam for the confirmation link.
7. After confirming, sign in as that customer and verify the profile is present. The signup trigger now creates it automatically.

## Known production feature gaps

The current backend has real endpoints for authentication, profile, public destinations/trips, customer favorites, booking requests, payment-reference submission, admin customer listing, admin bookings, admin destination/trip CRUD, and admin payment review. Notifications, support tickets, schedules, availability, refunds, admin user/role management, reports, and immutable audit logs do not yet have complete backend contracts. Those features must remain clearly unavailable/read-only until implemented and tested; the UI alone is not proof of working functionality.

## Release gate

Do not mark all features production-ready until:
- API CI and Supabase local migration/security CI pass on the new backend commit.
- Frontend CI passes on the registration-guidance change.
- A real production admin login succeeds after the owner completes password recovery.
- A unique customer email completes registration, email confirmation, sign-in, and profile creation.
- At least one reviewed real destination/trip is published before booking and payment end-to-end tests are run.
- Backend gaps listed above are implemented with tests.
