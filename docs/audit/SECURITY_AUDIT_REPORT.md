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

### Session lifecycle
The frontend PR now stores the refresh token in sessionStorage (same tab/session scope as the existing access token), refreshes before the access token expires, rotates the returned refresh token, attempts refresh during session restoration when the access token is near expiry, and clears the session on refresh failure. Unit tests were added for rotation and clearing. The updated tests have not yet run in CI; refresh tokens remain exposed to same-origin script execution, so the CSP and XSS controls remain important.

### Content Security Policy
The Render static-site configuration now defines `default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`, and explicit connect/image/font origins for the application. Inline styles are allowed for Angular's runtime component-style insertion; inline scripts and eval are not allowed. A static policy validator is included in Angular CI. The policy is not yet deployed or browser-verified.

### Worker rate limiting
The staging Worker now has Cloudflare Rate Limiting bindings and fails closed if the bindings or client IP are missing. It applies 10 authentication-sensitive requests/minute and 120 general API requests/minute per Cloudflare location. This is a staging deployment only. Production Worker and WAF configuration remain unchanged and unverified.

### Support and notifications
The staging database now has RLS-protected support tickets and notifications. A rollback-only transaction verified booking request/cancellation, support ticket ownership, staff reply, notification creation/read, and cross-customer isolation. The transaction left no persistent bookings, support tickets or notifications. API/Worker CI and browser HTTP smoke are still pending.
