# API integration contract

**Status: not connected.** This document is an integration plan, not a description of a live API. The companion Flutter project's checked-in API and architecture documentation describes sample catalog data, locally stored demo bookings, and no existing backend API. The Angular frontend must not assume a production API, identity provider, payment integration, or unverified credentials.

No production API base URL is configured. Proposed paths below are illustrative only and must not be called until the backend owner approves a versioned contract.

## Proposed resource areas

The following route shapes are planning examples, not confirmed endpoints:

- Public catalog: `GET /v1/destinations`, `GET /v1/trips`, and `GET /v1/trips/{tripId}`.
- Customer identity: registration, login, logout, token refresh, password reset, session revocation, and optional MFA.
- Customer profile: read/update the authenticated customer's own profile and preferences.
- Bookings: create, read, list, and request cancellation of bookings.
- Payments: create a provider-hosted checkout session, receive payment status through verified server-side webhooks, and request refunds through authorized backend workflows.
- Administration: manage destinations, trips, booking operations, customer support, and role assignments through explicitly authorized administrative APIs.
- Notifications: list notifications, update preferences, and record delivery outcomes.
- Reporting and audit: paginated operational reports and access-controlled audit events.

## Contract requirements by domain

### Authentication and sessions

Before connecting login or registration, document the identity provider, credential exchange, token format, issuer and audience validation, expiry, refresh-token rotation, logout/revocation behavior, password reset flow, MFA requirements, lockout policy, and session invalidation. Define safe error responses that do not disclose whether an account exists. Do not treat frontend route guards or the in-memory session store as authentication or authorization.

### Profiles and customer data

The backend must derive the customer identity from the verified session, not from a client-supplied owner ID. Define which profile fields are readable and writable, validation rules, privacy classification, retention, deletion/export processes, and audit requirements. Enforce ownership for every profile and booking resource.

### Destinations, trips, and availability

Document stable resource identifiers, publication status, localized content, currencies, date/time zones, availability freshness, capacity rules, pricing components, and cancellation terms. Define pagination and filtering limits. The frontend must not infer availability or final prices from stale catalog data.

### Booking lifecycle

Define allowed state transitions, who may perform each transition, inventory reservation/expiry behavior, cancellation eligibility, refund linkage, and concurrency handling. Booking creation and other retryable mutations need server-enforced idempotency keys and documented conflict responses. A client success screen must be based on a confirmed backend state, not a local optimistic simulation.

### Payments and refunds

Use a provider-hosted or provider-tokenized checkout. The browser must never collect or store raw card numbers, CVV, payment secrets, or provider service credentials. The backend must verify webhook signatures, deduplicate webhook deliveries, validate amount/currency/booking association, and record auditable payment state transitions. Document refund authorization and reconciliation. A browser redirect is not proof that payment succeeded.

### Administration and authorization

Define roles and permission matrices for every administrative action. Enforce authorization and resource ownership on the server for every request; hiding a button or guarding an Angular route is not a security boundary. Require least privilege, audit sensitive changes, and protect role assignment and customer-data access.

### Notifications and reporting

Define notification channels, consent/preferences, delivery retries, deduplication, and failure handling. Reports and audit endpoints need explicit authorization, bounded date ranges, pagination, export limits, and redaction of secrets and unnecessary personal data.

## Cross-cutting HTTP contract

Before implementation, agree on:

- Versioning and environment-specific base URLs.
- Request/response schemas, required fields, field formats, and maximum payload sizes.
- A stable error envelope with machine-readable codes, safe user-facing messages, and correlation IDs.
- Pagination, sorting, filtering, and rate-limit headers.
- UTC timestamp representation and explicit currency/decimal rules.
- Timeout, retry, idempotency, and conflict semantics.
- CORS allowlists for approved frontend origins.
- CSRF protection when cookie-based sessions are used.
- Server-side validation, output encoding, abuse prevention, and audit logging.
- Data classification, retention, deletion, and incident-response ownership.

## Required before production integration

1. Confirm backend ownership, base URL, environments, API version, and deployment lifecycle.
2. Obtain an approved OpenAPI specification or equivalent contract and validate every endpoint against a non-production environment.
3. Document request/response schemas, pagination, error envelope, idempotency, and state transitions.
4. Confirm authentication issuer, token lifetime, refresh/revocation strategy, MFA, and role claims.
5. Define server-enforced authorization and customer/resource ownership boundaries.
6. Confirm payment provider, hosted/tokenized checkout, signed webhooks, refunds, and reconciliation.
7. Add contract, authorization, negative-path, and security tests against a non-production environment.
8. Complete privacy, logging, monitoring, rate-limit, CORS, CSRF, and incident-response reviews.

Never store passwords, payment card data, service-role credentials, or privileged backend secrets in browser storage or source control. Do not implement mock production authentication, booking transactions, payment processing, or privileged administration behavior while the real contract is unconfirmed.
