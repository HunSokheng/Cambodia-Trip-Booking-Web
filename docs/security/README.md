# Security baseline

## Current implementation limits

- The session store is an in-memory UI boundary only. It is not a production identity provider, token manager, or verified session lifecycle.
- The route guard is navigation UX only. The backend must authorize every protected operation and enforce resource ownership.
- `src/environments/environment.prod.ts` configures a public Cloudflare Worker API edge URL. This identifies the frontend API entry point only; the Worker destination, dedicated Production backend, Production Supabase project, authentication issuer, and payment-provider contract have not been independently verified. Do not treat the edge URL as proof that Production is ready.
- Do not simulate login, booking transactions, payment processing, or privileged administration behavior.

## Repository controls

- GitHub Actions runs Gitleaks secret detection, Semgrep security rules, and a full npm dependency audit.
- CI uses a committed lockfile and `npm ci`; dependency validation is not bypassed with `--force` or `--legacy-peer-deps`.
- Workflow actions are pinned to immutable commit SHAs.
- Dependabot is configured for weekly npm and GitHub Actions updates.
- CODEOWNERS and pull request / issue templates are committed.
- Branch protection and repository security settings have not been changed; owner approval is required before applying them.

## Frontend security requirements

- Do not store passwords, service-role keys, database secrets, or payment secrets in browser storage or source control.
- Use HTTPS for every production API request.
- Keep authentication tokens out of logs, URLs, analytics, and error messages.
- Validate all user input on both client and server; encode untrusted output.
- Use strict CORS allowlists, rate limiting, and server-side validation.
- Apply CSRF protection when cookie-based authentication is used.
- Enforce RBAC and customer/resource ownership checks on the backend.
- Add backend audit logging for authentication, booking, payment, and administrative actions.
- Use provider-hosted/tokenized payment checkout. Never handle raw card numbers or CVV in this application.

## Render response headers

The Render Blueprint defines HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and a restrictive Permissions-Policy for all paths.

Content Security Policy is intentionally not enabled yet. It must be designed against the real application asset, font, image, analytics, and API origins, then validated in a browser to avoid silently breaking the application. The current public page loads images from Unsplash, which must be accounted for in any future `img-src` policy.

## Backend controls blocked pending contract

CORS, CSRF, rate limiting, session issuance/refresh/revocation, audit logging, server-side RBAC, and payment webhook verification must be implemented and tested by the actual backend. The Angular repository alone cannot provide or verify these server-side controls.
