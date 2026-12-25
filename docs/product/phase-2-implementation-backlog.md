# Phase 2 Implementation Backlog Addendum

## Completed on verified commit

- Customer portal frontend shell and all requested customer routes.
- Administration shell and all 14 requested modules.
- Locale-aware browser titles for English and Khmer.
- Typed existing API contracts and read-only catalog adapter (not activated).
- Backend integration, role compatibility, booking/currency/payment proposals.
- Push and PR Angular CI, security scans, unit/integration, Playwright, production build and Lighthouse all passed.

## Remaining work and gates

1. Complete manual keyboard, Khmer typography, screen-reader and WCAG 2.2 AA review.
2. Verify live API health, CORS, response schemas, session behavior and role claims from an approved staging origin.
3. Approve Customer/Operator/Admin/Super Admin mapping and least-privilege server-side policies.
4. Approve USD/KHR calculation, fee, rounding, capacity, reservation lifecycle, cancellation, expiry and refund rules.
5. Validate manual ABA KHQR reference submission and review in staging; approve evidence retention and reconciliation.
6. Activate read-only catalog integration only after staging verification and explicit approval.
7. Implement transactional customer/admin functions only after backend contracts, authorization tests and business rules are approved.

No replacement backend, production migration, paid payment service, Render configuration change, merge or deployment is authorized.
