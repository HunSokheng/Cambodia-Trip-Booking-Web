# Bug Register

Audit snapshot: 2026-12-22. Statuses distinguish source fixes from changes that are actually deployed.

| ID | Severity | Module / route | Finding and root cause | Fix / verification | Status |
|---|---|---|---|---|---|
| BUG-001 | P2 | Public layout unit tests | RouterLink navigation completed after fixture injector teardown, causing NG0205. | Real test route added; test awaits router stability. Unit suite passes. | Fixed in PR branch |
| BUG-002 | P2 | Public home navigation | Brand link had an accessible name that did not match its visible text. | Removed incorrect aria-label; public-route axe tests pass. | Fixed in PR branch |
| BUG-003 | P2 | About page | Numbered value text used a pale border token, reducing contrast. | Changed to the gold foreground token; browser/accessibility suite passes. | Fixed in PR branch |
| BUG-004 | P2 | Booking payment review / Supabase | Authenticated users had direct UPDATE grants on status and payment-verification metadata. | Applied column restrictions and a private SECURITY DEFINER helper behind a SECURITY INVOKER public RPC. Verified grants and helper permissions. | Fixed in connected staging DB; migrations committed |
| BUG-005 | P2 | Customer profiles / Supabase | 3 of 4 Auth users lacked profile rows despite the profile trigger being enabled. | Re-ran the existing idempotent bootstrap backfill; verified 4/4 profiles. | Fixed in connected staging DB |
| BUG-006 | P1 | Production API edge: /v1/favorites, /v1/admin/customers | Checked-in production Worker route implementation lacked favorites and admin-customer routes while production Angular points to the Worker. | Worker branch now implements RLS-scoped favorites and proxies admin customer routes to a fixed Render API host; 13 Worker tests pass. Requires ADMIN_API_ORIGIN and deployment approval. | Code fixed; production deployment pending |
| BUG-007 | P1 | Admin customer invitation | Production Render API environment lacks SUPABASE_SERVICE_ROLE_KEY; server correctly fails closed without it. | No secret copied or exposed. Add the secret securely in Render production API settings, then test invitation with a dedicated test address. | Open external configuration blocker |
| BUG-008 | P1 | Production API/database | Render masks SUPABASE_URL value, so the production API's actual Supabase project cannot be confirmed. | No database changes made. Verify the target project securely in Render. | Open verification blocker |
| BUG-009 | P1 | Staging trip catalogue | Connected staging database has 4 published destinations but 0 trips, preventing real booking-flow validation. | No business content invented or seeded. Add owner-approved test trips in an isolated staging dataset. | Open data blocker |
| BUG-010 | P2 | Admin portal | Schedules, availability, refunds, users, roles, audit logs, and settings are route shells/placeholders without complete backend workflows. | Inventory documented; no fake CRUD behavior added. | Open product/API scope gap |
| BUG-011 | P2 | Customer portal | Notifications and support pages do not have verified API-backed workflows. | Documented as placeholders; requires approved backend contracts and delivery integration. | Open product/API scope gap |
| BUG-012 | P2 | Public contact page | Contact form is intentionally disabled and displays a delivery-not-configured notice; submit handler does not send a message. | Kept disabled rather than pretending to deliver. Requires authorized email/ticket integration. | Externally blocked |
| BUG-013 | P2 | Authentication/session | Angular stores the access token in sessionStorage but ignores the refresh token returned by the API. Expired sessions require sign-in again. | No refresh-token persistence added because it would increase the impact of XSS without an approved session architecture. | Open reliability/security design gap |
| BUG-014 | P2 | Render health checks | Production API health check uses /health/live; staging uses /health/ready. Liveness does not prove database readiness. | Liveness/readiness semantics documented; production setting not changed. | Open operational decision |
| BUG-015 | P2 | Supabase Auth | Supabase advisor reports leaked-password protection disabled. | No Auth settings update tool is available in the connected integration. Enable in Supabase Auth settings and rerun advisor. | Open configuration blocker |
| BUG-016 | P2 | Supabase migrations | Remote migration history and repository filenames/timestamps diverged. A remote FK-index migration was missing from the repository; an older local payment-review migration remains extra. | Added the remote FK-index migration and recorded the two applied security migrations. Formal history reconciliation remains. | Partially corrected; open |
| BUG-017 | P2 | Staging authorization | Operator and Super Admin staging tests are skipped because dedicated credentials are absent. | Admin/customer role separation is tested; request dedicated least-privilege test accounts for remaining roles. | Blocked on test credentials |
| BUG-018 | P2 | Frontend security headers | Checked-in Render static-site headers omit Content-Security-Policy. External edge policy was not independently verified. | No untested restrictive CSP added; define and validate an allowlist before release. | Open |
| BUG-019 | P2 | Abuse protection | No application-level rate-limiting implementation was verified in the Worker/API source; Cloudflare WAF rules were not inspected end-to-end. | Supabase platform defaults remain; configure and test edge/API rate limits. | Open verification/configuration gap |
| BUG-020 | P2 | Security tooling | CodeQL, ZAP, Trivy, and Sonar were not run or configured. | Gitleaks, Semgrep, and npm audit did run successfully. | Open security-coverage gap |
| BUG-021 | P3 | Supabase RLS | Advisor reports multiple permissive policies on several tables. Current predicates have different ownership/admin semantics; merging without equivalence tests could broaden access. | Reviewed and left unchanged; optimization candidate only. | Accepted pending policy-by-policy review |
| BUG-022 | P3 | Supabase indexes | Advisor reports 8 unused indexes, including foreign-key indexes. | Kept; do not drop FK indexes solely from low-traffic usage statistics. | Accepted pending workload evidence |

## Severity totals

- P0: 0
- P1: 4 (one source fix awaiting deployment; three external/data verification blockers)
- P2: 16 (five repaired; eleven open)
- P3: 2 (reviewed, not removed)

**Total register entries: 22.** Five are fully repaired in the relevant branch/staging environment; one additional P1 code repair is committed but not deployed. This register is not a claim that all defects are fixed.
