# Cambodia Trip Booking — Enterprise Web

Enterprise Angular frontend foundation for the Cambodia Trip Booking platform.

## Technology baseline

- Angular 22.3.3 framework packages (standalone-first)
- Angular CLI and build tooling 22.3.2
- Angular compiler CLI 22.3.3
- TypeScript 6.0.3 (strict mode)
- RxJS 7.8.2
- Node.js 26.15.0 and npm 11.x
- Vitest for unit tests and Playwright for browser end-to-end tests
- SCSS design tokens with a Geist-inspired visual language

The pinned Node.js version is recorded in `.nvmrc`, GitHub Actions, and the Render Blueprint. Angular package peer ranges and Node engine constraints are recorded in `package-lock.json`.

## Project status

The Angular application contains a **Staging integration** with the companion Supabase-backed API. Implemented flows include:

- Public destination and trip catalogue reads.
- Customer registration, sign-in, session restoration, profile read/update, booking-request history, future booking cancellation, and ABA KHQR reference submission.
- Admin booking-request listing, manual ABA payment-reference review, destination/trip catalogue CRUD, customer directory, and customer invitations. Invitations require `SUPABASE_SERVICE_ROLE_KEY` configured only in the backend Render API environment; never expose it to the frontend.
- Role-based customer/admin route guards, with backend RLS and API authorization as the security boundary.

The Staging browser validation currently verifies public-page smoke tests, sign-in, and customer/admin route separation. It does not yet prove every booking, profile, payment-review, or catalogue write against live test accounts. These are **booking requests**, not confirmed operator reservations. ABA KHQR references are reviewed manually; payment is not automatically verified and refunds are not supported.

The following portal areas are still placeholders because the current backend does not provide the required data model, endpoints, or permission contract:

- Customer saved items, notifications, and support.
- Admin schedules, availability, refunds, user/role management, reports, audit logs, and settings.
- A separate Operator workspace and assignment-scoped Operator permissions.

**Production is not ready.** `src/environments/environment.prod.ts` currently configures the public Cloudflare Worker API edge URL. This confirms only the frontend's configured API entry point; it does **not** prove that the Worker routes to a dedicated Production backend or that the backend uses a separate Production Supabase database. The Render API environment and database target must be verified independently before any live data operation. The currently verified Supabase project is used for Staging, and no approved Production API/database pair or payment-provider workflow has been confirmed. Do not enable live bookings/payments or point Production at Staging until the Production routing, database, role permissions, data, security settings, backups, and release gates are approved.

## Requirements

- Node.js 26.15.0 (see `.nvmrc`)
- npm 11.x
- Git

## Getting started

Install dependencies and start the development server:

```bash
npm ci
npm start
```

Open http://localhost:4200.

The default server uses local fixtures. Run `npm run start:staging` to read trips and destinations from the staging API. The companion backend accepts one exact `WEB_ORIGIN` value. For local testing with a dedicated backend, use `http://localhost:4200`. For deployed staging, use the staging site origin. A 403 response with `Origin denied` indicates that the backend rejected that origin.

For Production builds, the Angular frontend uses the public Cloudflare Worker API edge URL configured in `src/environments/environment.prod.ts`. This URL identifies the frontend's API entry point only. Verify that the Worker routes to the approved Production backend and that the backend uses the intended Production Supabase project before enabling live operations. Never place service-role keys or other server secrets in Angular environment files.

## Quality checks

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run test:e2e
npm run build:production
npm audit --audit-level=high
```

## Documentation

- [Product requirements package](docs/product/README.md)
- [Target system architecture](docs/architecture/target-architecture.md)
- [Database design proposal](docs/api/database-design-proposal.md)
- [Requirements traceability matrix](docs/quality/requirements-traceability.md)
- [Initial audit and production readiness](docs/quality/initial-audit-and-readiness.md)
- [Implementation progress report](docs/quality/implementation-progress.md)
- [Architecture](docs/architecture/README.md)
- [Implementation plan](docs/architecture/implementation-plan.md)
- [Installation guide](docs/installation/README.md)
- [API integration boundary](docs/api/README.md)
- [Security baseline](docs/security/README.md)
- [Testing strategy](docs/testing/README.md)
- [Production readiness checklist](docs/quality/production-readiness.md)
- [Deployment guide](docs/deployment/README.md)

## Environment and secrets

Only public, non-secret configuration belongs in `src/environments`. Never commit API keys, service-role keys, database passwords, payment credentials, or private signing keys. Browser-delivered Angular configuration is public.
