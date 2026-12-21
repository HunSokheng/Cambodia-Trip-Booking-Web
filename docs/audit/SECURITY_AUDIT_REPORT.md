# Security Audit Report

**Date:** 2026-12-22  
**Scope:** Angular frontend, Node API, Cloudflare Worker source, connected staging Supabase project, Render and Cloudflare configuration metadata.

## Automated scans

| Tool                 | Result                             | Scope / limitation                               |
| -------------------- | ---------------------------------- | ------------------------------------------------ |
| Gitleaks             | Passed; no leaks reported          | Frontend and backend repositories                |
| Semgrep              | Passed; 0 findings                 | Frontend and backend security rules              |
| npm audit            | Passed; 0 vulnerabilities reported | Frontend dependency tree                         |
| CodeQL               | Not run                            | No configured CodeQL workflow found              |
| OWASP ZAP            | Not run                            | No authenticated ZAP staging workflow configured |
| Trivy                | Not run                            | No Trivy workflow configured                     |
| SonarQube/SonarCloud | Not configured                     | No verified project/token integration            |

No scan is described as passed unless the workflow completed successfully.

## Supabase findings and remediation

Connected staging project: `qhgbofzxbemoojbkpllb`.

- RLS is enabled on the inspected public/private tables: profiles, destinations, trips, booking_requests, favorites, and user_roles.
- The private schema is not included in the repository's exposed PostgREST schemas (public and graphql_public).
- Payment review metadata UPDATE privileges were too broad for authenticated users.
- Applied migration `20261221170921_restrict_payment_review_columns` to revoke direct customer updates to status/payment-verification metadata.
- Applied migration `20261221171019_isolate_admin_payment_review_privilege`. The public RPC is SECURITY INVOKER; the private helper is SECURITY DEFINER with an explicit admin-role check, fixed empty search_path, and no anonymous EXECUTE permission.
- Verified: authenticated users cannot directly UPDATE status, payment_verified_at, payment_verified_by, or payment_review_note; anonymous users cannot execute the private helper; authenticated users can execute the public RPC.
- Transaction-scoped role checks confirmed a non-admin request is rejected and the admin path passes authorization without modifying any booking row.

Supabase advisor after the changes:

- Security: one warning remains — leaked-password protection is disabled.
- Performance: five multiple-permissive-policy warnings and eight unused-index warnings.
- Health: no advisor health issues returned.
- The exposed public SECURITY DEFINER warning for payment review no longer appears after moving the privileged helper to private.

## Authentication and authorization

- Frontend route guards are not treated as the security boundary; API role checks and database RLS remain required.
- Staging role tests: administrator denied customer-only route; customer denied administrator route.
- Operator and Super Admin test cases were skipped due missing dedicated credentials.
- Access token is stored in sessionStorage. Refresh token is returned by the API but is not used by the Angular client. This is a session reliability and token-lifecycle gap.
- No cookie-based session or CSRF-token flow was observed; API calls use bearer authorization headers.
- No production role or password was changed.

## Secrets and API routing

- Cloudflare Worker source uses the Supabase publishable key and bearer tokens; no service-role key is included in Worker source.
- The updated Worker proxies only administrator customer list/invitation operations to the fixed Render API hostname.
- Production Render API is missing `SUPABASE_SERVICE_ROLE_KEY`. It must be configured only in the Render server-side environment.
- The updated Worker requires non-secret `ADMIN_API_ORIGIN` set to `https://cambodia-trip-booking-production-api.onrender.com` before deployment.
- Render `WEB_ORIGIN` / `WEB_ORIGINS` values are masked and must be checked to ensure the exact production frontend origin is allowed.
- Production Render `SUPABASE_URL` is masked; production database identity remains unverified.

## Additional security gaps

- No Content-Security-Policy is present in the checked-in Render static-site header configuration. External edge headers were not independently verified.
- No application-level rate limiter was found in the inspected Worker/API source; Cloudflare WAF rate-limit configuration was not verified.
- Supabase leaked-password protection must be enabled through Auth settings; the connected tools do not expose an Auth-settings update operation.
- No ZAP, CodeQL, Trivy, or Sonar result is available.

## Decision

No confirmed Critical/High exploitable finding was reported by the executed Gitleaks, Semgrep, or dependency scans. That does not establish absence of vulnerabilities. Production remains NO-GO because of the missing server-side secret, unverified production database target, undeployed Worker routing repair, and outstanding security configuration/tooling gaps.

## Continuation update — 2026-12-22

The frontend PR adds session-scoped refresh-token storage, proactive renewal before access-token expiry, refresh-token rotation, refresh on session restoration, and session clearing after refresh failure. Tests cover refresh rotation and rejected refresh tokens. The latest code has not yet completed CI.

The Render static-site configuration now includes a restrictive Content Security Policy with self-only scripts, no objects, no framing, self-only base/form actions, and explicit application connect, image and font origins. Inline scripts and eval are not allowed. A static validator is included in Angular CI. The policy has not yet been deployed or browser-verified.

The staging Worker has Cloudflare Rate Limiting bindings configured for 10 authentication-sensitive requests and 120 general API requests per minute per Cloudflare location. It fails closed when a binding or client IP is missing. Production Worker and WAF configuration remain unchanged and unverified.

Staging support-ticket and notification tables are RLS-protected. A rollback-only transaction verified customer ownership, staff updates, notification generation/read, and cross-customer isolation. No test rows persisted. The live HTTP Worker smoke and new CI runs are pending.

## Latest frontend verification — 2026-12-22

Frontend Angular CI now passes on branch head ff1c21b, including the refresh/session tests, customer support and notification page tests, admin support queue test, and CSP validator. Gitleaks, Semgrep and npm audit passed in the frontend security workflow. Lighthouse reported Performance 100, Accessibility 100, Best Practices 96 and SEO 100. The backend staging Worker smoke is still pending and production CSP has not been deployed.

## Latest backend verification — 2026-12-22

Backend Security Scans passed on code head db9fa735, including Gitleaks, Semgrep and dependency checks. The Gitleaks exception is limited to one verified local preference storage identifier in a Flutter file; it is not a credential and no broad detector rule was disabled. Backend API CI passed 22 Node and 16 Worker tests, and Supabase Local Database CI passed 47 pgTAP assertions. Staging Worker HTTP smoke passed. Supabase advisor still reports leaked-password protection disabled; production configuration remains unverified.

 
## Current security verification — 2026-12-22

Frontend Security Scans run 50874467564 passed on PR #51 head `6e0b666491f677ce565e109715fa0e00dcf539ad`. Angular CI run 50874467527 also passed the restrictive Render CSP static validator and dependency audit (0 vulnerabilities). Backend Security Scans run 50872662387 passed on backend code head `45074d731889b8f2ed142a0f9ea50019289094f9`. The backend API/Worker suites and staging Worker smoke passed; local Supabase CI passed 47 pgTAP assertions.

The staging Worker has two Cloudflare rate-limit bindings: 10 auth-sensitive and 120 general API requests per minute per Cloudflare location. The Worker fails closed if a required binding or client IP is missing or if the limiter errors. These settings are staging-only; production Worker/WAF behavior remains unverified and unchanged.

The Render static-site CSP is present in `render.yaml` and passes the CI validator. It disallows unsafe script execution, objects, framing, non-self base/form actions, and restricts connect/image/font origins. Inline styles remain permitted for the current Angular presentation. The policy has not been deployed or browser-verified on production.

Supabase security issues still include leaked-password protection disabled (one warning). Performance advisories include multiple permissive policies and unused-index warnings; policy changes were not made without equivalence tests. CodeQL, OWASP ZAP, Trivy, and Sonar are not verified as executed/configured.

Operator and Super Admin test accounts remain unavailable. The connected Supabase tools do not expose an authorized Auth-user invitation/creation action; no direct `auth.users` SQL insertion or credential fabrication was attempted. Production service-role secret and production database identity remain unverified. No production secrets or data were changed.
