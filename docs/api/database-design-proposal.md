# Proposed Database Design

**Status:** Conceptual proposal only. No database technology, schema, migration or service has been selected, provisioned or deployed.

## 1. Design goals

- Preserve referential integrity across destinations, trips, departures, bookings and payments.
- Enforce customer ownership and administrative permissions in the backend.
- Support concurrent inventory reservation without overselling.
- Keep payment-provider events auditable and idempotent.
- Minimize personal data, define retention and support access/deletion obligations.
- Store all timestamps in UTC and retain explicit timezone identifiers for trip-local schedules.
- Store monetary values as exact decimal/minor-unit values with ISO currency codes; never use floating-point arithmetic for money.

## 2. Proposed entities

| Domain    | Entity                       | Key fields (conceptual)                                                             | Notes                                              |
| --------- | ---------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------- |
| Identity  | User                         | id, provider_subject, email, status, created_at                                     | Identity provider remains source of authentication |
| Identity  | Role / Permission            | id, key, description                                                                | Action/resource permissions                        |
| Identity  | UserRole / RolePermission    | user_id, role_id / role_id, permission_id                                           | Audited assignments                                |
| Customer  | CustomerProfile              | user_id, display_name, contact fields, locale                                       | Store only approved profile attributes             |
| Customer  | CustomerPreference           | user_id, key, value                                                                 | Allowlisted preferences                            |
| Catalog   | Destination                  | id, slug, status, country_code, location                                            | Public only when published                         |
| Catalog   | DestinationTranslation       | destination_id, locale, name, description                                           | Unique destination + locale                        |
| Catalog   | MediaAsset                   | id, owner_type, owner_id, storage_key, alt_text                                     | Approved storage provider and media policy         |
| Product   | TourPackage                  | id, slug, status, base_currency                                                     | Product definition and content                     |
| Product   | Trip                         | id, package_id, status, duration, terms_version                                     | Trip product                                       |
| Product   | ItineraryItem                | trip_id, sequence, title, description                                               | Ordered itinerary                                  |
| Schedule  | TripDeparture                | id, trip_id, starts_at_utc, timezone, capacity, status                              | Published departure                                |
| Inventory | Availability / InventoryHold | departure_id, held_quantity, expires_at, version                                    | Atomic server-side capacity handling               |
| Booking   | Booking                      | id, booking_reference, customer_id, status, currency, total_amount, idempotency_key | Customer-owned transaction                         |
| Booking   | BookingItem / BookingGuest   | booking_id, departure_id, quantity / guest attributes                               | Store minimal necessary guest data                 |
| Booking   | BookingStatusEvent           | booking_id, from_status, to_status, actor_id, reason, occurred_at                   | Append-only lifecycle history                      |
| Booking   | CancellationRequest          | booking_id, requested_by, reason, decision, penalty_amount                          | Policy-controlled                                  |
| Payment   | Payment                      | booking_id, provider, provider_reference, amount, currency, status                  | No raw card data                                   |
| Payment   | PaymentAttempt               | payment_id, idempotency_key, provider_status, timestamps                            | Retry and dedupe                                   |
| Payment   | Refund                       | payment_id, amount, currency, status, approved_by                                   | Authorization and reconciliation                   |
| Payment   | ProviderWebhookEvent         | provider_event_id, signature_valid, processed_at, result                            | Unique provider event ID                           |
| Platform  | Notification                 | recipient_id, channel, template, status, sent_at                                    | Consent/preferences                                |
| Platform  | SupportCase                  | customer_id, assigned_to, status, priority                                          | Restricted support access                          |
| Platform  | AuditEvent                   | actor_id, action, resource_type, resource_id, occurred_at, correlation_id           | Append-only, secret-free                           |
| Platform  | SystemSetting                | key, value, updated_by, updated_at                                                  | Strict allowlist and audit                         |

## 3. Relationships and integrity

- User has one optional CustomerProfile; a user can have multiple role assignments.
- Destination can relate to multiple TourPackages; a package can contain multiple Trips.
- Trip has many ItineraryItems and TripDepartures.
- TripDeparture is the inventory unit for a scheduled departure.
- Booking belongs to one customer and references one or more booking items/departures according to the approved business model.
- Payment belongs to a booking; one booking may have multiple payment attempts and partial/full refunds if policy permits.
- BookingStatusEvent and AuditEvent are append-only histories.
- ProviderWebhookEvent has a unique constraint on provider + provider event ID.
- Booking idempotency key is unique within the agreed actor/operation scope.

## 4. Important constraints to define

1. Stable primary key strategy and public identifier/slug policy.
2. Unique constraints for user identity, translation locale, booking reference and provider event IDs.
3. Foreign keys and delete behavior (restrict, soft-delete, anonymize or cascade only where legally safe).
4. Check constraints for non-negative quantities and amounts, valid status enums and currency codes.
5. Capacity invariant: confirmed quantity + active unexpired holds must never exceed departure capacity.
6. Booking/payment invariant: provider-confirmed amount and currency must match the booking obligation.
7. Refund invariant: cumulative completed refunds cannot exceed captured/settled amount.
8. State transitions must be validated by backend domain logic, not direct client updates.

## 5. Transaction and concurrency requirements

- Reserve inventory and create the pending booking in one server-side transaction or equivalent atomic workflow.
- Use row locking, conditional updates or version checks for capacity changes.
- Expire/release abandoned holds through a reliable scheduled process.
- Persist idempotency request/result records so client retries do not create duplicate bookings or charges.
- Verify payment webhooks cryptographically, persist event identity before processing, and process events idempotently.
- Reconcile provider state with local payment/booking state and expose mismatches to authorized finance operators.

## 6. Privacy and security

- Never store card number, CVV, payment secret or provider private key in the application database.
- Minimize passport/identity and guest data; collect only if the approved travel service requires it.
- Define data classification, purpose, retention, deletion/anonymization and export rules.
- Encrypt sensitive data at rest and in transit using the selected platform's supported controls.
- Apply tenant/customer/resource scoping in backend queries and test for IDOR/BOLA.
- Keep audit records append-only and restrict read/export permissions.
- Exclude passwords, session tokens and secrets from logs and audit payloads.

## 7. Migration and operational requirements

Before schema creation, approve the backend/database platform, migration owner, backup/restore plan, environment strategy, migration rollback approach, retention policy and operational monitoring. Migrations must be reviewed, tested against disposable/staging data and explicitly approved before production application.

## 8. Decisions requiring owner approval

- Backend/database technology and hosting.
- Customer and guest data fields.
- Booking cardinality (single departure vs multi-item itinerary).
- Inventory/hold model and expiry duration.
- Price, tax, fee, discount and currency representation.
- Cancellation/refund policy and approval thresholds.
- Audit retention and privacy deletion/anonymization policy.

## 9. Owner-confirmed business decisions — 2026-12-19

The business model is direct travel booking. USD and KHR are the supported currencies, and Khmer and English are the required languages. The approved application roles are Customer, Operator, Admin and Super Admin only. The owner requires existing backend/payment services to be investigated before selecting any new technology. This conceptual schema remains unapproved and must not be migrated or provisioned.

## 10. Backend evidence and unresolved design choices

Read-only inspection of the accessible Flutter app repository found only bundled sample catalog data, device-local demo bookings, a client-side HTTP scaffold and demo payment-method choices. The repository documentation states that the app makes no network requests and has no real accounts, reservations or payment processing. No deployed backend, database schema/migration or payment-provider contract was verified. A separate hosted service may exist outside the inspected repositories and must be inventoried before any schema decision.

Before database design is finalized, approve currency storage and rounding, exchange-rate policy (if conversion is permitted), price/tax/fee rules, booking cardinality, guest data, inventory holds and expiry, booking state transitions, cancellation/refund policy, audit retention, privacy deletion/anonymization, locale defaults and content translation ownership.

## 11. Existing database discovery — 2026-12-19

This document remains a conceptual gap/design proposal, not approval to create a new database. A Supabase project already exists with `profiles`, `destinations`, `trips`, `booking_requests` and `favorites` tables and RLS enabled. The database has four recorded migrations. At assessment time there were no destination, trip, booking-request or favorite records.

Reuse and extend this existing schema only after the role, currency, price, inventory, booking lifecycle, cancellation and refund rules are approved. The current booking RPC is USD-only and applies an unapproved 5% service fee rounded to whole USD units. Do not apply the conceptual schema as a duplicate migration. See [the backend reuse assessment](../architecture/backend-and-payment-reuse-assessment.md).


## 8. Existing database assessment — not a new database proposal (2026-12-19)

A read-only assessment verified that the existing Supabase project Cambodia-Trip-Booking-App is active and healthy (PostgreSQL 17). It already has application tables profiles, destinations, trips, booking_requests, favorites and private.user_roles, with Supabase Auth. Four migrations are recorded. No Edge Functions are deployed. This document remains a conceptual proposal for gaps/evolution of that existing database; it is not authorization to create a second database or apply migrations.

Current reviewed row counts: 2 Auth users, 1 profile, 1 role assignment, 0 destinations, 0 trips, 0 booking requests and 0 favorites. Do not seed or modify production data as part of frontend implementation.

The existing schema has USD/KHR checks on some trip and booking currency columns, but the booking RPC currently rejects KHR and applies a 5% service fee rounded to whole USD units. This is not an approved business rule and must not be carried into Angular pricing. Define exact monetary precision, price ownership, tax/fee rules, settlement currency and KHR rounding with the owner before transactional integration.

Existing private.user_roles permits only owner and admin; the current API role function also returns traveller for standard users. This does not implement the approved four-role model. Role mapping and server-side policy changes require explicit approval and a reviewed migration plan. Existing migration timestamps differ between checked-in filenames and remote history; reconcile before any future migration push. No migration was applied during this assessment.
