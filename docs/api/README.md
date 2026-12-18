# API integration contract

**Status: not connected.** The companion Flutter project's checked-in API and architecture documentation describes sample catalog data, locally stored demo bookings, and no existing backend API. The Angular frontend must not assume a production API or reuse unverified credentials.

## Planned resource boundary

- `GET /v1/destinations`
- `GET /v1/trips`
- `GET /v1/trips/{tripId}`
- `POST /v1/bookings`
- `GET /v1/bookings/{bookingId}`
- `POST /v1/bookings/{bookingId}/cancel`

These are proposed contracts only, not confirmed live endpoints.

## Required before production integration

1. Confirm backend ownership, base URL, environments, and API version.
2. Document request/response schemas, pagination, error envelope, and idempotency.
3. Confirm authentication issuer, token lifetime, refresh/revocation strategy, and role claims.
4. Define server-enforced authorization and tenant/customer data boundaries.
5. Confirm payment provider's hosted/tokenized checkout flow.
6. Add contract tests against a non-production environment.

Never store payment card data or privileged service-role credentials in the browser.
