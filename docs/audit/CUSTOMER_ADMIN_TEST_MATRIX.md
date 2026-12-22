# Customer and Administrator Test Matrix

**Evidence:** PR local browser tests, staging role tests, API/Worker unit tests, and connected staging DB inspection.

## Customer portal

| Workflow               | Implementation observed               | Verification                                                           | Status / gap                                                          |
| ---------------------- | ------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Registration           | Supabase Auth via API                 | API tests; email confirmation response test                            | Automated path covered; live email delivery not independently tested  |
| Login/logout           | Supabase Auth bearer session          | Staging customer/admin sign-in and role separation                     | Passed                                                                |
| Email verification     | Supabase Auth confirmation            | API contract test                                                      | Live mail delivery unverified                                         |
| Password reset/update  | Recovery and update endpoints         | API tests for auth requirement and safe response                       | Passed at API contract level                                          |
| Profile                | Read/update profile API and RLS       | Static review; profile backfill verified                               | Profile rows repaired in staging                                      |
| Destination browsing   | Public catalogue                      | Public route matrix                                                    | Passed                                                                |
| Trip browsing/details  | Public catalogue and detail routes    | Public route matrix                                                    | Passed; no trips in connected staging database                        |
| Search/filter          | Public catalogue controls             | UI route tests                                                         | Public UI coverage; no production data volume test                    |
| Favorites              | Customer saved page and favorites API | Staging GET /v1/favorites returned 200; Worker has 13 regression tests | Staging read passed; Worker fix not deployed                          |
| Booking history        | GET /v1/bookings                      | Staging GET returned 200                                               | Passed; empty dataset                                                 |
| Booking creation       | Booking request RPC                   | API/SQL contract tests                                                 | No live staging creation: zero trips                                  |
| Availability           | Trip schedule fields                  | Static review                                                          | No inventory/capacity reservation model verified                      |
| Cancellation           | Customer cancellation RPC             | SQL/API tests                                                          | No live booking to cancel                                             |
| Payment                | ABA/KHQR reference submission         | Contract/SQL tests only                                                | No real payment attempted; manual review, no payment gateway verified |
| Notifications          | Portal route shell                    | Static review                                                          | No verified notification API                                          |
| Support                | Portal route shell                    | Static review                                                          | No verified support/ticket API                                        |
| Session expiry/refresh | Access token in sessionStorage        | Static review                                                          | Refresh token is ignored; re-login required after expiry              |

## Administrator portal

| Workflow               | Implementation observed        | Verification                                    | Status / gap                                                                       |
| ---------------------- | ------------------------------ | ----------------------------------------------- | ---------------------------------------------------------------------------------- |
| Dashboard              | Summary from API data          | Portal shell test; API contract tests           | Partial                                                                            |
| Customer directory     | GET /v1/admin/customers        | Staging GET returned 200                        | Passed                                                                             |
| Customer invitation    | POST /v1/admin/customers       | API regression tests                            | Production blocked by missing service-role secret and Worker routing configuration |
| User management        | Route shell                    | Static review                                   | Not implemented as full workflow                                                   |
| Roles/permissions      | Backend role checks exist      | Admin/customer negative access tests            | Basic separation passed; role-management UI absent                                 |
| Destinations CRUD      | Worker/Node API catalogue CRUD | Worker and API regression tests                 | API contract covered; no full live CRUD matrix                                     |
| Trips/packages CRUD    | Worker/Node API catalogue CRUD | Worker and API regression tests                 | API contract covered; staging has no trip data                                     |
| Booking management     | Admin booking list             | API tests                                       | No live booking rows                                                               |
| Payment review         | Admin payment review RPC       | SQL permission tests and migration verification | Staging DB permission boundary repaired; no live payment row to review             |
| Refunds                | Route shell                    | Static review                                   | No refund API/provider workflow                                                    |
| Reports                | Summary page                   | Static review                                   | No full report/export workflow verified                                            |
| Audit logs             | Route shell                    | Static review                                   | No audit-log workflow verified                                                     |
| Settings               | Route shell                    | Static review                                   | No settings API verified                                                           |
| Schedules/availability | Route shells                   | Static review                                   | No full workflow verified                                                          |

## Authorization results

- Administrator sign-in succeeded; customer-only route was denied.
- Customer sign-in succeeded; administrator route was denied.
- Operator and Super Admin staging tests were skipped because dedicated test credentials are not configured.
- Database RLS and API role checks remain the authoritative controls; frontend guards alone are not sufficient.

## Not performed

- No real payment or refund.
- No production CRUD.
- No customer invitation against production.
- No booking creation against staging because the trip catalogue is empty.
- No destructive tests against production data.

## Continuation update — 2026-12-22

Customer notifications now support listing and marking an owned notification as read. Customer support now supports submitting and listing owned tickets. The admin support queue supports staff status and reply updates. A separate Operator-only support route has been added. These UI and API changes have regression tests, but their latest CI run remains pending.

A rollback-only staging database test passed booking request creation, cancellation, ticket ownership, denial of customer ticket updates, support-staff reply, notification creation/read and cross-customer isolation. The test used existing staging identities only for authorization and rolled back all created records. No Auth users were created and no credentials were changed.

The QA destination and trip are clearly labeled staging fixtures. Full Operator and Super Admin browser testing still requires dedicated login accounts provisioned through an authorized Auth invitation mechanism.

## Latest frontend verification — 2026-12-22

Frontend support/notification, admin support queue and session refresh tests now pass in Angular CI. The run passed 113 unit/integration tests, 19 browser/accessibility tests and 2 portal-shell tests. Staging browser tests passed 3 public and 2 authenticated role tests; 2 Operator/Super Admin cases remain skipped. Full role browser testing remains blocked by missing dedicated test accounts.

## Latest backend verification — 2026-12-22

Customer support, notifications, session refresh and admin support UI are verified by frontend CI. Backend API/Worker CI passed 22 Node and 16 Worker tests, staging Worker HTTP smoke passed, and local Supabase CI passed 47 pgTAP assertions. Full Operator and Super Admin browser testing remains blocked by unavailable dedicated login accounts. Refund, schedule/availability, user/role, audit-log and settings workflows remain incomplete and are not represented as passed.
