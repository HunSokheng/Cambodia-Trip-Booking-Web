# Role and Permission Compatibility Proposal

**Status:** Draft only. No production role, RLS policy or authorization rule was changed.

## Existing backend role facts

The inspected Supabase schema stores `owner` and `admin` in `private.user_roles`. The `current_user_role()` function returns `traveller` when there is no elevated assignment. Only the server-managed service role can change assignments in the reviewed migration. The API payment-review and admin catalog paths rely on backend Owner/Admin checks and Supabase RLS.

The Angular application models `customer`, `operator`, `admin`, and `super_admin`. These are not currently interchangeable with the backend values.

## Proposed mapping (approval required)

| Approved product role | Existing backend candidate | Proposed permissions                                                      | Compatibility                                                                        |
| --------------------- | -------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Customer              | `traveller`                | Own profile, own favorites, own booking requests, own payment references  | Partial; normalize claim name and verify ownership policies                          |
| Operator              | No existing role           | Assigned trip schedule/availability and scoped booking operations         | Missing; new server-side role/assignment model required                              |
| Admin                 | `admin`                    | Approved operational management and payment review, delegated scope       | Partial; current role may have broader Owner/Admin-style powers than least privilege |
| Super Admin           | `owner` candidate only     | Global privileged administration, role delegation and audited break-glass | Not approved; do not assume equivalence                                              |

## Proposed resource permissions

| Resource/action                   | Customer        | Operator                   | Admin                              | Super Admin                 |
| --------------------------------- | --------------- | -------------------------- | ---------------------------------- | --------------------------- |
| Published destinations/trips read | Yes             | Yes                        | Yes                                | Yes                         |
| Own profile read/update           | Own only        | No                         | Limited, audited                   | Limited, audited            |
| Own favorites                     | Own only        | No                         | No by default                      | No by default               |
| Own bookings                      | Own only        | Assigned trips only        | Scoped read/manage                 | Global read/manage          |
| Trip schedules/availability       | No              | Assigned scope             | Manage                             | Manage                      |
| Destination/package content       | No              | Read                       | Manage                             | Manage                      |
| Customer directory                | No              | Assigned only, minimum PII | Scoped                             | Global, audited             |
| Payment review                    | Own status only | No by default              | Explicit finance permission        | Explicit finance permission |
| Refund execution                  | Request only    | No                         | Dual-approved                      | Dual-approved               |
| User administration               | No              | No                         | Delegated, no privilege escalation | Full, MFA + audit           |
| Role assignment                   | No              | No                         | No by default                      | Audited server-side         |
| Reports                           | Own records     | Assigned scope             | Scoped                             | Global                      |
| Audit logs                        | No              | No                         | Read scoped                        | Read all; immutable         |

## Security requirements

- Backend derives identity from validated access token; never trust client-supplied user IDs.
- Every resource/action checks role, permission, ownership, assignment and tenant scope on server.
- Angular route guards are UX only, not authorization.
- Operator assignments require effective-dated scope and revocation.
- Admin and Super Admin require MFA, short sessions, re-authentication for sensitive actions and immutable audit events.
- Payment verification/refunds require separation of duties and dual approval thresholds defined by finance.
- Prevent privilege escalation through self-service role updates; use trusted server-side administration only.
- Test both positive and negative authorization cases for every API route and RLS policy.

## Migration plan (not executed)

1. Inventory current Auth users, profile rows and Owner/Admin role assignments.
2. Approve exact role semantics, permission scopes, Super Admin bootstrap and emergency recovery.
3. Design additive role/permission tables and compatibility mapping in a reviewed migration.
4. Back up and test on a staging clone; rehearse forward migration and rollback.
5. Map current default `traveller` to product `customer`; explicitly review every `owner` and `admin` account; do not auto-promote any user.
6. Create Operator only after assignment model and operator roster are approved.
7. Add server-side authorization tests, RLS tests, audit logging and MFA checks.
8. Run production migration only after explicit approval and verified backup/rollback plan.

## Decisions needed

Business owner: Operator scope and Customer naming; whether owner maps to Super Admin; whether Admin may review payment/refunds; who grants roles; break-glass process. Security owner: MFA/session policy, privilege separation, audit retention. Database owner: migration order, compatibility window and rollback.


## Owner-approved role-name mapping — 2026-12-20

The owner approved the product-role name compatibility mapping used by Angular:

- `traveller` -> `customer`
- `owner` -> `super_admin`
- `admin` -> `admin`
- `operator` -> `operator` only when the backend explicitly returns it
- `super_admin` -> `super_admin` as a forward-compatible backend value

The Angular session grants the `admin` navigation role alongside `super_admin` so existing administration pages remain reachable. Unknown backend role values continue to fail closed and clear the session.

This approval is for role-name compatibility, not a grant of new backend privileges. The existing database still permits only `owner` and `admin` in `private.user_roles`, has no Operator assignment model, and uses one `private.is_admin()` predicate for both Owner and Admin. No Supabase schema, RLS policy, role assignment, production API URL, or deployment was changed by this frontend mapping. A separate backend migration and authorization test plan is required before the four-role model is fully operational.
