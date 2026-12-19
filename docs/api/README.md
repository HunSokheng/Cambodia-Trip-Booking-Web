# Existing API integration

**Status: Staging integration in progress.** The Angular staging build targets the isolated Render API at `https://cambodia-trip-booking-staging-api.onrender.com`. Production continues to use an empty API base URL until a separate production integration approval and security review.

## Verified API routes

| Domain | Method and path | Purpose |
|---|---|---|
| Health | GET `/health/live`, GET `/health/ready` | Service health checks |
| Public catalog | GET `/v1/destinations`, GET `/v1/trips` | Published destinations and trips |
| Authentication | POST `/v1/login`, POST `/v1/register`, POST `/v1/refresh`, POST `/v1/logout` | Supabase Auth password sessions |
| Password recovery | POST `/v1/password/recovery`, POST `/v1/password/update` | Send reset link and update password |
| Profile | GET `/v1/profile`, POST `/v1/profile` | Current user's profile |
| Role | GET `/v1/me/role` | Server-managed current role |
| Customer bookings | GET `/v1/bookings`, POST `/v1/bookings`, POST `/v1/bookings/cancel` | Own booking requests and cancellation |
| Customer payments | POST `/v1/bookings/payment` | Submit ABA KHQR payment reference |
| Admin bookings | GET `/v1/admin/bookings`, POST `/v1/admin/bookings/payment` | Read bookings and review submitted payment references |
| Admin catalog | GET/POST `/v1/admin/destinations`, PATCH/DELETE `/v1/admin/destinations/:id` | Destination management |
| Admin catalog | GET/POST `/v1/admin/trips`, PATCH/DELETE `/v1/admin/trips/:id` | Trip management |

## Role mapping

The API returns server-managed roles. Angular maps `traveller` to `customer`, `admin` to `admin`, and `owner` to `super_admin`. The frontend never accepts a role from registration form data or editable user metadata. Operator is not yet a backend role and is not granted by the frontend.

Angular guards are navigation controls only. The API and Supabase RLS remain responsible for authorization and row ownership.

## Security boundaries

- Access tokens remain in application memory and are attached only to requests for the configured API base URL.
- No access token, refresh token, password, service-role key, or payment secret is written to browser storage.
- Sessions are cleared on logout and when identity/role/profile validation fails.
- Password recovery redirects only to the configured staging web origin.
- Password updates require a bearer token from the recovery link.
- Admin payment review and catalog writes rely on backend role checks and RLS; frontend role guards are not security boundaries.
- Payment status is not inferred from a browser redirect. ABA KHQR verification remains a manual backend-admin workflow.

## Not yet implemented by the current API

The current backend does not expose separate APIs for notifications, support tickets, refunds, user/role administration, reports, audit-log browsing, trip departure instances, or inventory availability. The Angular UI must keep these features clearly unavailable until approved backend contracts and server-side permission checks exist.

## Staging and production

- Staging frontend URL: `https://cambodia-trip-booking-staging-web.onrender.com`
- Staging API URL: `https://cambodia-trip-booking-staging-api.onrender.com`
- Staging Supabase project: `qhgbofzxbemoojbkpllb`
- Production API base URL remains unset. Do not point staging tests or sample data at production.
- Render Auto-Deploy and Blueprint Auto-Sync remain disabled; deployments are manual.
