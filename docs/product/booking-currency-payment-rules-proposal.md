# Booking, Currency and Payment Business Rules Proposal

**Status:** Proposed rules for review. Existing production financial and booking behavior remains unchanged. No exchange rate or new payment provider is assumed.

## Existing backend behavior (source-verified)

- Booking requests are created through `POST /v1/bookings` → `rpc/request_trip`.
- The reviewed booking RPC accepts USD only and requires whole-unit per-person price.
- The current booking RPC snapshots the trip price, checks future date, group size and configured departure weekdays, and applies a 5% service fee rounded to a whole USD unit in the later migration implementation.
- A partial unique index prevents duplicate open requests for the same customer, trip and departure date. This is not a seat inventory ledger or an availability hold.
- Cancellation only permits a customer's own future booking request while status is `requested`; no refund is executed.
- Payment submission is manual ABA KHQR reference only. Status changes from unpaid/rejected to pending. Owner/Admin review changes pending to verified/rejected.
- No automated ABA verification, webhook, evidence upload, refund endpoint or refund ledger was verified.

## Proposed booking lifecycle (approval required)

Suggested states: `draft` → `requested` → `awaiting_payment` → `payment_pending_review` → `confirmed`; alternate terminal states `expired`, `cancelled`, `rejected`, `completed`. This is a proposal and must not be treated as the current backend enum.

### Capacity and concurrency

- Capacity belongs to a specific departure instance, not only a reusable trip template.
- Hold seats atomically in a database transaction with row-level locking or equivalent conditional update.
- Validate requested passenger count against remaining capacity and active holds.
- Make holds expire at an approved deadline and release capacity exactly once.
- Enforce idempotency keys scoped to customer + operation; retries return the original result.
- Use version/conflict responses for concurrent updates; never trust client-side availability.
- Confirmation requires server-side payment state and inventory reservation checks.

### Cancellation and expiration

- Approve customer cancellation cut-off by trip/departure and local Asia/Phnom_Penh time.
- Define operator/admin exception permissions and reason codes.
- Expire unpaid requests at a defined deadline; release held capacity transactionally.
- Separate cancellation request from cancellation completion where staff review is required.
- Define whether a cancellation incurs a fee and how partial/multiple passenger cancellations work.

## Currency and price rules

- Product currencies approved: USD and KHR.
- Existing booking RPC is USD-only. Do not send KHR booking requests until backend support is approved and tested.
- Decide whether each trip has one native price currency or dual independently maintained prices.
- Define decimal precision, storage type, rounding mode and display rules separately for USD and KHR.
- Decide whether the current 5% service fee remains, changes, or is removed; it is not assumed approved.
- If conversion is ever required, approve source, rate owner, effective timestamp, quote validity, rounding and settlement currency. No exchange rate is invented or used.
- Define discount eligibility, stackability, cap, tax/fee ordering and immutable booking price snapshots.

## Payment proposal — manual ABA KHQR first candidate

1. Show only approved instructions and the exact server-returned amount/currency.
2. Customer submits a transaction reference; no client-side claim of payment success.
3. Backend validates ownership, format, duplicate references and eligible booking state.
4. Payment enters `pending`; customer sees “Awaiting manual verification”.
5. Authorized finance reviewer checks the ABA Merchant App and records approve/reject plus reason.
6. Backend records reviewer identity and timestamp in an immutable audit trail.
7. Booking is confirmed only after approved payment and capacity checks.
8. Reconciliation compares booking ID, amount, currency, reference and settlement evidence.

Current backend only implements reference submission and Owner/Admin review. Evidence uploads, automated provider checks, webhook and refunds are not present. Keep those controls disabled until approved and secured.

## Refund policy decisions

Approve refundable states, cutoff, full/partial refund formula, fees, payment reversal method, SLA, customer notification, dual approval threshold, currency of refund, failed refund retry and ledger/reconciliation. No refund should be shown as completed until the provider or finance process confirms it.

## Decisions required

Finance: USD/KHR price model, precision/rounding, service fee, discounts, tax, settlement and refund accounting. Operations: departure schedule, capacity, holds, cancellation cutoff, operator assignment. Business owner: lifecycle states, expiration/payment deadline and ABA KHQR policy. Security: idempotency, evidence retention, audit and dual control.
