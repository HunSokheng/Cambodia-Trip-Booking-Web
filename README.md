# Cambodia Trip Booking — Enterprise Web

Enterprise web frontend for the Cambodia Trip Booking platform.

## Technology baseline

- Angular 22.3.3 framework packages (standalone-first); CLI/build 22.3.2
- TypeScript 6.0.x (strict mode)
- RxJS 7.x
- Angular Router
- SCSS design tokens with a Geist-inspired visual language
- Vitest for unit tests; Playwright planned for end-to-end tests

## Project status

This repository is being initialized. The first implementation phase establishes the Angular application shell, architecture documentation, quality checks, and an API boundary.

**Backend integration is intentionally not enabled yet.** The companion Flutter repository documents that it currently uses sample data and local demo bookings and does not yet provide a production API. Do not add production credentials, point this app at an unverified service, or enable real bookings/payments until the backend contract and environment are confirmed.

## Requirements

- Node.js 22.22.3 or a newer compatible Node 22 LTS release
- npm 10+
- Angular CLI 22.3.4

## Getting started

Install dependencies and start the development server:

```bash
npm install
npm start
```

Open http://localhost:4200.

## Quality checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Documentation

- [Architecture](docs/architecture/README.md)
- [Implementation plan](docs/architecture/implementation-plan.md)
- [Installation guide](docs/installation/README.md)
- [API integration boundary](docs/api/README.md)
- [Security baseline](docs/security/README.md)
- [Testing strategy](docs/testing/README.md)
- [Production readiness checklist](docs/quality/production-readiness.md)
- [Deployment guide](docs/deployment/README.md)

## Environment and secrets

Only public, non-secret configuration belongs in `src/environments`. Never commit API keys, service-role keys, database passwords, payment credentials, or private signing keys.
