# Deployment

## Cloudflare Pages Staging target

The connected Cloudflare Pages project `cambodia-trip-booking` is configured to build the `develop` branch. Treat this Pages deployment as **Staging** until the Production API, database, authentication, payment and release controls are independently approved.

| Setting                    | Required value                                         |
| -------------------------- | ------------------------------------------------------ |
| Project                    | `cambodia-trip-booking`                              |
| Git repository             | `HunSokheng/Cambodia-Trip-Booking-Web`               |
| Production branch in Pages | `develop`                                             |
| Root directory             | `/`                                                   |
| Node.js                    | `26.15.0` from the root `.nvmrc`                    |
| Build command              | `npm run build:staging`                               |
| Build output directory     | `dist/cambodia-trip-booking-web/browser`              |
| SPA fallback               | `public/_redirects` copied into the output directory |

Cloudflare Pages Build Image v3 supports the root `.nvmrc` file for selecting Node.js. Keep it aligned with the version used by GitHub Actions and the Render Blueprint. The package manager is pinned separately by the `packageManager` field in `package.json`.

The build uses `src/environments/environment.staging.ts`. Do not change the Pages branch to a Production release branch or expose live booking/payment flows until the Production Worker routing, backend, Supabase project, authentication, permissions, backups and release approvals are verified.

After every Pages deployment, verify the deployment status and URL, the home page, a nested Angular route and hard refresh, browser console, HTTPS, and response headers. A configured `pages.dev` hostname without a successful deployment is not proof that the website is available.

Cloudflare Pages build image reference: https://developers.cloudflare.com/pages/configuration/build-image/
Cloudflare Pages build configuration reference: https://developers.cloudflare.com/pages/configuration/build-configuration/

## Render target

This repository is an Angular single-page application. Deploy it to Render as a **Static Site**, not as a Node web service.

The repository's Render Blueprint is `/render.yaml` and currently targets the `develop` branch.

| Setting               | Value                                        |
| --------------------- | -------------------------------------------- |
| Service type          | Static site (`runtime: static`)              |
| Build command         | `npm ci && npm run build:production`         |
| Node.js build version | `26.15.0`                                    |
| Published directory   | `dist/cambodia-trip-booking-web/browser`     |
| SPA fallback          | Rewrite all unmatched paths to `/index.html` |
| Automatic deploy      | After connected Git checks pass              |

The Render Blueprint also defines HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and a restrictive Permissions-Policy. Content Security Policy remains deferred until the production asset and API origins are confirmed and browser-tested.

The Angular application uses the `@angular/build:application` builder. With the project name `cambodia-trip-booking-web`, the default browser output directory is `dist/cambodia-trip-booking-web/browser`. If `angular.json` changes its `outputPath`, update `staticPublishPath` to match.

## Create the Render service

1. Ensure the Blueprint commit is present on GitHub's `develop` branch.
2. Connect the GitHub repository to Render using Git Deployment Credentials.
3. Create a Blueprint from this repository and select `develop` and `render.yaml`.
4. Review the proposed resource plan. It should create one static site only.
5. Apply the plan after confirming the workspace, service name, and any cost implications.
6. Wait until the first deployment reports `live`.
7. Verify the home page, a nested Angular route, a hard refresh on that route, browser console, and response headers.

Render Blueprint reference: https://render.com/docs/blueprint-spec

## Environment configuration

The current production environment has an empty `apiBaseUrl`. Do not add credentials or private keys to Angular environment files: browser-delivered configuration is public.

Before connecting a backend, obtain the approved HTTPS API base URL and configure it through the application's documented build-time configuration mechanism. Confirm the API's CORS allowlist, authentication/session strategy, and production endpoints first.

No backend, database, authentication provider, or payment integration is provisioned by this frontend Blueprint.

## Release checklist

- [ ] Blueprint schema validation succeeds.
- [ ] Render has GitHub access to the private repository.
- [ ] Render workspace and proposed service plan are confirmed.
- [ ] `npm ci` and `npm run build:production` pass on the exact commit.
- [ ] GitHub required checks pass before automatic deployment.
- [ ] Render deployment reaches `live`.
- [ ] Root URL and deep-link refresh work.
- [ ] HTTPS and security response headers are verified.
- [ ] Browser console has no production errors.
- [ ] API URL, CORS, auth, RBAC, and payment integrations are verified before enabling real booking flows.
- [ ] Monitoring, rollback owner, and release approval are documented.

A successful static-site deployment does not mean the booking product is production-ready. See [the production-readiness checklist](../quality/production-readiness.md).
