# Local frontend security audit

This repository includes a dependency-free Node.js heuristic audit for the Angular frontend.

## Run locally

Use Node.js 22 or newer from the repository root:

```bash
npm run security:audit:self-test
npm run security:audit
```

The self-test checks that each configured detector can identify its representative test input. The audit scans text files under `src/` and `public/`, selected root build/configuration files, and common root `.env*` files when present. It skips dependency, build, and generated output directories.

## Detectors

- SEC001: possible hard-coded credentials
- SEC002: private-key PEM material
- SEC003: AWS access-key identifiers
- SEC004: unsafe HTML injection APIs
- SEC005: Angular security-bypass APIs
- SEC006: dynamic code execution
- SEC007: possible authentication data in browser storage
- SEC008: disabled Node.js TLS verification
- SEC009: new-tab links without `noopener`
- SEC010: non-local HTTP URL literals

High and critical findings make the audit command exit non-zero. Medium findings are reported for review.

## Important limitations

This is a lightweight static heuristic, not a complete SAST product or penetration test. It can produce false positives and false negatives. It does not prove that the application is secure.

The current tool scans the **frontend repository only**. It does not inspect the backend repository, deployed API, Supabase policies/RLS, Cloudflare Worker configuration, Render environment variables, authentication/session behavior, authorization boundaries, payment flows, rate limiting, or production infrastructure. Those require a separate backend and runtime security assessment.

Never paste secret values into issue comments or chat. If a real credential is reported, revoke/rotate it and inspect repository history; deleting the current line alone does not remove it from Git history.
