# Production readiness checklist

The current repository is an application foundation, not a production booking system. Use this checklist before any live launch.

## Engineering

- [ ] Commit and review package-lock.json; use npm ci in CI and deployment.
- [ ] Strict TypeScript and Angular template compilation pass.
- [ ] ESLint and Prettier checks pass.
- [ ] Unit, integration, and Playwright E2E suites pass.
- [ ] Bundle budgets and Core Web Vitals targets are met.
- [ ] No critical/high dependency vulnerabilities remain without documented acceptance.

## Backend and identity

- [ ] API owner, OpenAPI contract, staging URL, and production URL are approved.
- [ ] Authentication provider, session lifecycle, logout, revocation, and MFA policy are verified.
- [ ] Server-side RBAC and resource ownership checks are tested.
- [ ] CORS, CSRF, rate limiting, validation, audit logging, and error handling are verified.
- [ ] No production mock data or demo booking code is enabled.

## Payments and privacy

- [ ] Payment provider and hosted/tokenized checkout are approved.
- [ ] Payment status is verified server-side using signed provider callbacks/webhooks.
- [ ] Privacy notice, retention, deletion, and data access requirements are reviewed.
- [ ] Logs and analytics exclude secrets, credentials, payment data, and unnecessary personal data.

## Operations

- [ ] TLS, security headers, CSP, cache policy, and SPA route fallback are verified.
- [ ] Monitoring, error reporting, alerting, backup/restore responsibilities, and rollback are documented.
- [ ] Staging smoke tests and production release approval are complete.
- [ ] Deployment uses immutable build artifacts and protected secrets.
