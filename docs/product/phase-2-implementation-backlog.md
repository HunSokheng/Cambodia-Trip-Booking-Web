# Phase 2 Implementation Backlog Addendum

1. Correct Prettier formatting on the portal implementation commit and rerun the complete push/PR CI gates.
2. Verify all new customer/admin E2E routes and localized browser titles on the resulting commit.
3. Perform manual Khmer typography, keyboard and screen-reader review.
4. Verify live API health, CORS and response schemas from an approved staging origin.
5. Obtain decisions on role mapping, session security, USD/KHR financial rules, booking inventory, cancellation and ABA KHQR controls.
6. Enable only the approved read-only catalog integration first; do not enable customer/admin mutations until server contracts and authorization tests pass.

The existing Node API/Supabase remain the preferred integration candidate. No replacement backend, production migration, paid payment service, Render configuration change, merge or deployment is authorized.
