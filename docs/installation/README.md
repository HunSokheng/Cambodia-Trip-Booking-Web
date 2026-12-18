# Installation and local development

## Prerequisites

- Node.js 22.22.3 or a newer Angular 22-compatible Node release.
- npm 10 or newer.
- Git and a current VS Code installation (Angular Language Service recommended).

## Setup

```bash
git clone https://github.com/HunSokheng/Cambodia-Trip-Booking-Web.git
cd Cambodia-Trip-Booking-Web
git switch develop
npm install
npm start
```

Open http://localhost:4200.

## Useful commands

```bash
npm run typecheck
npm run lint
npm test
npm run build:production
npm run format
npm run format:check
```

## Environment configuration

Edit the appropriate environment file only with public configuration:

- Development: `src/environments/environment.ts`
- Production: `src/environments/environment.prod.ts`

Set `apiBaseUrl` only after the backend URL and API contract have been confirmed. An empty value intentionally prevents accidental requests to an unverified API.

Never put service-role keys, database passwords, private API credentials, payment secrets, or signing keys in Angular environment files. Browser-delivered configuration is public.

## Troubleshooting

- Run `node --version` and confirm the Angular-compatible Node version.
- Run `npm ls @angular/core @angular/cli @angular/build @angular/compiler-cli typescript rxjs` to inspect dependency resolution.
- Do not use `--force` or `--legacy-peer-deps` to hide peer dependency conflicts.
- Remove `node_modules` and reinstall only after checking the lockfile and dependency changes.
