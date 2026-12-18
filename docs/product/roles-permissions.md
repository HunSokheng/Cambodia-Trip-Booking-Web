# Proposed User Roles and Permission Matrix

**Status:** Draft for business/security approval. This is not an authorization implementation.  
**Baseline roles in code:** `customer`, `operator`, `admin`, `super_admin`.

## 1. Proposed roles

| Role             | Intended scope                                                                   | Approval needed                          |
| ---------------- | -------------------------------------------------------------------------------- | ---------------------------------------- |
| Visitor          | Read public published content; submit approved public contact form               | Confirm                                  |
| Customer         | Own profile, saved items, own bookings, own payment/notification/support records | Confirm                                  |
| Operator         | Assigned departures, operational availability and bookings within assigned scope | Confirm                                  |
| Content manager  | Destination/package/trip content authoring and publishing                        | Decide whether separate role is required |
| Support agent    | Assigned customer support cases and limited booking read access                  | Decide whether separate role is required |
| Finance operator | Payment reconciliation and policy-approved refund operations                     | Decide whether separate role is required |
| Admin            | Operational administration, user management within delegated scope, reports      | Confirm                                  |
| Super admin      | Privileged role/configuration management and exceptional actions                 | Confirm; require stronger controls       |

If separate Content Manager, Support Agent or Finance Operator roles are not approved, use action/resource-scoped permissions rather than silently overloading the existing `operator` role.

## 2. Permission matrix (proposed)

Legend: **R** = read; **C** = create; **U** = update; **A** = archive/disable; **X** = execute sensitive action; **—** = no access by default. All permissions are subject to resource scope, assignment, policy and server validation.

| Resource / action            | Visitor |     Customer (own) | Operator (assigned) | Content manager | Support agent (assigned) | Finance operator |             Admin | Super admin |
| ---------------------------- | ------: | -----------------: | ------------------: | --------------: | -----------------------: | ---------------: | ----------------: | ----------: |
| Published destinations/trips |       R |                  R |                   R |               R |                        R |                R |                 R |           R |
| Customer profile             |       — |                R/U |                   — |               — |                R limited |                — |         R limited |   R limited |
| Saved items                  |       — |            R/C/U/A |                   — |               — |                        — |                — |                 — |           — |
| Own bookings                 |       — | R/C/cancel request |        R/U assigned |               — |                R limited |        R limited |                 R |           R |
| Assigned trip operations     |       — |                  — |                 R/U |               R |                R limited |                — |               R/U |         R/U |
| Destination/package content  |       — |                  — |           R limited |         R/C/U/A |                        R |                — |           R/C/U/A |     R/C/U/A |
| Availability/capacity        |       — |                  — |        R/U assigned |               — |                R limited |                — |               R/U |         R/U |
| Customer support cases       |       — |            C/R own |                   — |               — |           R/C/U assigned |                — |                 R |           R |
| Payment records              |       — |              R own |           R limited |               — |                R limited |                R |         R limited |           R |
| Refund execution             |       — |       request only |                   — |               — |                        — |  X within limits |    X if delegated |           X |
| User accounts                |       — |                  — |                   — |               — |                        — |                — | R/C/U/A delegated |     R/C/U/A |
| Role/permission assignment   |       — |                  — |                   — |               — |                        — |                — | limited/delegated |           X |
| Reports                      |       — |                  — |            R scoped | content reports |          support reports |  finance reports |                 R |           R |
| Audit logs                   |       — |                  — |                   — |               — |                   scoped |   finance scoped |          R scoped |           R |
| System settings              |       — |                  — |                   — |               — |                        — |   finance scoped |           limited |           X |

## 3. Mandatory authorization rules

- Authorization is enforced by the backend on every request; Angular route guards and hidden controls are only user-experience measures.
- The server derives the actor from the verified session. Never trust a client-provided user ID, role, owner ID or permission list.
- Customer resources are scoped to the authenticated customer. Cross-customer IDs must return a safe denial/not-found response without leaking existence.
- Operator access is limited to assigned trips/departures and operational actions.
- Finance permissions are separated from content and customer support permissions.
- Refund execution is bounded by server-side policy, amount limits, approval thresholds and idempotency.
- No user may grant themselves additional privileges. Privileged role assignment requires an independent permission and an audit event.
- Super-admin operations should require MFA or step-up authentication if supported by the selected identity provider.
- Every sensitive create/update/archive, role assignment, booking state change, payment/refund action and settings mutation is audited server-side.
- Audit events must not contain passwords, access tokens, full payment card data or unnecessary personal data.
- Deny by default. Unknown roles, unknown permissions and missing policy data must not grant access.

## 4. Approval decisions

1. Confirm whether the four current code roles are sufficient or whether content, support and finance roles must be separate.
2. Confirm who can publish destination/trip content.
3. Confirm whether operators can change booking status or only request operational changes.
4. Confirm refund thresholds, maker-checker approval and who can issue full/partial refunds.
5. Confirm who can view customer personal data and which fields are masked.
6. Confirm privileged MFA/step-up requirements and emergency access policy.
7. Confirm audit retention, access and export rules.

## 5. Implementation gate

Do not implement production role assignment, privileged controls or operational CRUD until the role matrix is approved and matching server-side authorization policies are available for integration testing.

## Owner-confirmed role taxonomy — 2026-12-19

The approved role set is exactly **Customer, Operator, Admin and Super Admin**. This decision supersedes the earlier proposal to create separate Content Manager, Finance Operator and Support Agent roles. Those duties, if required, must be expressed as granular permissions within the four approved roles; do not add additional role identifiers without further owner approval.

The current Angular role model contains `customer`, `operator`, `admin` and `super_admin`. UI guards remain navigation aids only. Before protected features are enabled, the backend must enforce action-level permissions and resource ownership. A detailed assignment of content publishing, refund approval, customer-data access, report export and system-setting permissions still requires owner approval and a matching server-side policy contract.

## Existing backend role mismatch — 2026-12-19

The approved Angular role taxonomy remains Customer, Operator, Admin and Super Admin. The existing Supabase backend currently stores elevated assignments as `owner` and `admin`, while `current_user_role()` returns `traveller` for other users. No approved mapping exists between those values and the four owner-approved roles. Do not infer that `owner` equals Super Admin or that `traveller` equals Customer without approval. Server-side policies and the Angular role model must be aligned before protected customer or administration actions are enabled.
