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

The current implementation provides the public landing page, shared UI foundations, an in-memory session boundary, a client-side role guard, a typed API transport boundary, and initial quality/security automation.

**This is not yet a production booking application.** No verified production API, identity provider, or payment-provider contract is configured. Customer registration/login, real booking and cancellation, payment processing, customer account data, and administration CRUD are not enabled. The sign-in and administration screens intentionally disclose their setup state rather than simulating production operations.

Do not add production credentials, point this app at an unverified service, or enable real bookings/payments until the backend contract and environment are confirmed.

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

The default server uses local fixtures. Run `npm run start:staging` to read trips and destinations from the staging API. The companion backend accepts one exact `WEB_ORIGIN` value. For local testing with a dedicated backend, use `http://localhost:4200`. For deployed staging, use the staging site origin. A 403 response with `Origin denied` indicates that the backend rejected that origin. Production has no API URL configured.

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
