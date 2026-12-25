# Installation and local development

## Prerequisites

- Node.js 26.15.0 (pinned in `.nvmrc`; Angular 22 also supports the documented Node 22 and 24 ranges).
- npm 11.x (the version bundled with the pinned Node.js release).
- Git and a current VS Code installation (Angular Language Service recommended).

## Setup

```bash
git clone https://github.com/HunSokheng/Cambodia-Trip-Booking-Web.git
cd Cambodia-Trip-Booking-Web
git switch develop
npm ci
npm start
```

Open http://localhost:4200.

## Useful commands

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build:production
npm audit --omit=dev --audit-level=high
```

## Environment configuration

Edit the appropriate environment file only with public configuration:

- Development: `src/environments/environment.ts`
- Production: `src/environments/environment.prod.ts`

Set `apiBaseUrl` only after the backend URL and API contract have been confirmed. An empty value intentionally prevents accidental requests to an unverified API.

Never put service-role keys, database passwords, private API credentials, payment secrets, or signing keys in Angular environment files. Browser-delivered configuration is public.

## Troubleshooting

- Run `node --version` and `npm --version`; use the pinned Node/npm toolchain.
- Run `npm ls @angular/core @angular/cli @angular/build @angular/compiler-cli typescript rxjs` to inspect dependency resolution.
- Do not use `--force` or `--legacy-peer-deps` to hide peer dependency conflicts.
- After changing dependencies, update and review `package-lock.json` with a supported npm version, then validate with a clean `npm ci`.
