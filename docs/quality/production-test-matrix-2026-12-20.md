# Production test matrix — 2026-12-20

## Release under test

- Frontend: `https://cambodia-trip-booking-web-2fqq.onrender.com`
- API proxy: `https://cambodia-trip-booking-prod-api-edge.hunsokheng676.workers.dev`
- Backend origin: `https://cambodia-trip-booking-production-api.onrender.com`
- Supabase project: `qhgbofzxbemoojbkpllb`
- Frontend source: `HunSokheng/Cambodia-Trip-Booking-Web`, branch `develop`
- Backend source: `HunSokheng/Cambodia-Trip-Booking-App`, branch `feature/supabase-backend`

## Evidence and limitations

- Earlier frontend CI passed TypeScript, ESLint, Prettier, 82 unit/integration tests,
  19 public browser tests, 2 mocked authenticated portal tests, and production build.
- Earlier Lighthouse scores were Performance 100, Accessibility 100,
  Best Practices 96, and SEO 100.
- The two portal page tests use synthetic JWTs and mocked API responses.
  They verify frontend routing and responsive layout, not live production data,
  real sign-in, or database writes.
- Separate staging authentication tests previously passed real staging sign-in
  and role checks. They do not prove production credentials.
- Production logs show an `invalid_credentials` result for the attempted admin
  password login and `user_repeated_signup` for a repeated registration email.
- A password recovery request was accepted and a recovery email was logged as sent.
  A later verification request returned `One-time token not found`.
- The attempted admin account has an `admin` role assignment. The observed
  password-login failure is not caused by a missing admin role.
- Before the profile migration, production had 3 Auth users and 0 profiles.
  Migration `auth_profile_bootstrap_and_admin_customer_rpc` was applied.
- After migration, verification showed 3 Auth users, 3 profiles, 1 elevated
  role assignment, and the new Auth signup profile trigger.
- The admin customer RPC returned 2 customer rows under the existing admin identity.
- No production passwords were read or changed. No production test customer
  was created as a fixture.
- Production destination, trip, booking, and favorite tables have no real
  inventory or transaction rows at the time of this audit.
- Do not create fictional public trips or payment records to make tests appear
  to pass.
- Current Frontend PR head `e70a80126a630d9ca2fe5e4544eaab4f15087ca2` passed Angular CI:
  83 unit/integration tests across 18 files, 19 public browser tests, and 2
  mocked authenticated portal page tests.
- Current staging authentication validation passed both real staging tests:
  Admin sign-in with customer-only route denied, and Customer sign-in with
  admin route denied.
- Current Backend API CI passed 15 API regression tests and 9 Cloudflare
  Worker regression tests.
- Current Supabase Local Database CI passed the migration rebuild and all
  32 database security assertions, including profile-trigger and customer-RPC tests.
- Current Lighthouse results: Performance 100, Accessibility 100,
  Best Practices 96, SEO 100; FCP 0.6s, LCP 0.6s, TBT 30ms, CLS 0.

## Automated test cases

### Public website

- [PASS — previous CI] PUB-01: Open the home page on desktop and mobile.
- [PASS — previous CI] PUB-02: Open destination catalogue and detail routes.
- [PASS — previous CI] PUB-03: Open tour package routes.
- [PASS — previous CI] PUB-04: Open search and verify the page renders.
- [PASS — previous CI] PUB-05: Open About, Contact, FAQ, Terms, and Privacy.
- [PASS — previous CI] MOB-01: Check responsive layout at 360px and 390px.
- [LIMITED] Public catalogue routes render, but production inventory is empty.

### Authentication

- [FAIL — production credentials] AUTH-01: The attempted admin password login
  returned Supabase `invalid_credentials`.
- [PASS — database] AUTH-02: The attempted account has an `admin` role.
- [PENDING — real account action] AUTH-03: Reset the admin password using a
  newly requested recovery email, then sign in with the new password.
- [PASS — database] AUTH-04: Profile creation trigger is installed for new Auth users.
- [PASS — production logs] AUTH-05: Repeated signup was detected for an already
  registered email; a second account was not created.
- [PASS — frontend CI] AUTH-06: Registration guidance now explains how to
  proceed with a new email or an existing account.
- [PENDING — user-controlled email] AUTH-07: Complete a real registration with
  a unique email, confirm it, and sign in. This was not attempted because it
  would create a production account and send an email.
- [LIMITED] Password recovery email was sent, but an observed verification
  token was invalid or already consumed. A fresh link must be requested and
  opened once.

### Customer portal

- [PASS — previous CI, mocked API] CUST-01: Customer dashboard and 7 portal routes
  render and navigate without mobile horizontal overflow.
- [PASS — database] CUST-02: Existing Auth users now have matching profile rows.
- [PASS — database RPC] CUST-03: Admin customer directory excludes elevated roles.
- [PENDING — real session] CUST-04: Sign in as a customer and edit profile.
- [PENDING — real session and inventory] CUST-05: Add, list, and remove favorites.
- [BLOCKED — empty inventory] CUST-06: Create, list, and cancel a real booking.
- [LIMITED — manual payment] CUST-07: Submit an ABA reference. Payment remains
  pending until verified by an admin in ABA Merchant App.
- [NOT IMPLEMENTED] CUST-08: Notifications and support tickets need backend APIs.

### Admin portal

- [PASS — previous CI, mocked API] ADM-01: Admin shell and 14 routes render
  and navigate without mobile horizontal overflow.
- [PASS — database RPC] ADM-02: Customer directory is protected by an admin check.
- [PASS — API regression tests] ADM-03: Destination CRUD request validation
  and fixed PostgREST paths.
- [PASS — API regression tests] ADM-04: Trip CRUD request validation and
  fixed PostgREST paths.
- [LIMITED — no production inventory] ADM-05: Real destination and trip CRUD
  has not been run against production data.
- [LIMITED — no booking records] ADM-06: Real booking and payment review
  cannot be end-to-end tested until a real booking exists.
- [NOT IMPLEMENTED] ADM-07: Schedule and availability APIs.
- [NOT IMPLEMENTED] ADM-08: Refund workflow and payment-provider integration.
- [NOT IMPLEMENTED] ADM-09: Admin user creation and role assignment workflow.
- [NOT IMPLEMENTED] ADM-10: Reports and immutable audit-log APIs.

### Security and performance

- [PASS — previous CI] SEC-01: Guest access to protected routes redirects to sign-in.
- [PASS — previous staging tests] SEC-02: Staging role authorization checks.
- [PASS — previous CI] SEC-03: Security scans and dependency audit.
- [PASS — previous CI] PERF-01: Lighthouse Performance 100, Accessibility 100,
  Best Practices 96, SEO 100.
- [PENDING] SEC-04: Live production cross-account authorization tests require
  separate real customer sessions.

## Manual production recovery steps

1. Open the production sign-in page.
2. Choose **Forgot password?** and request a new reset email for the admin account.
3. Open only the newest reset email. Use its link once; older or already-used
   links return an invalid or expired token error.
4. Set a new password of at least 8 characters.
5. Return to sign-in and use the same admin email with the new password.
6. To create a new customer, use an email address that has never been registered
   in this Supabase project.
7. Check inbox and spam for the confirmation link.
8. Confirm the email, sign in as that customer, and verify the profile is present.

## Known production feature gaps

The current backend has endpoints for authentication, profiles, public destinations
and trips, customer favorites, booking requests, payment-reference submission,
admin customer listing, admin bookings, admin destination/trip CRUD, and admin
payment review.

Notifications, support tickets, schedules, availability, refunds, admin user/role
management, reports, and immutable audit logs do not yet have complete backend
contracts. Keep these features clearly unavailable or read-only until their
backend APIs, authorization, and tests are implemented.

## Release gate

Do not mark all features production-ready until:

- [PASS] Backend API CI and Supabase local migration/security CI passed on the new commit.
- [PASS] Frontend CI passed on the registration-guidance change.
- [PENDING] A real production admin login succeeds after password recovery.
- A unique customer email completes registration, email confirmation, sign-in,
  and profile creation.
- At least one reviewed real destination and trip is published before booking
  and payment end-to-end tests are run.
- The backend feature gaps listed above are implemented with tests.
