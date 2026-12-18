# Testing strategy

- Unit tests: components, pure domain functions, validators, and state transitions.
- Integration tests: API adapters, auth boundaries, route guards, and error handling.
- End-to-end tests: destination discovery, booking journey, customer portal, and admin permissions after real API contracts are available.
- Quality gates: strict typecheck, lint, unit tests, production build, accessibility checks, responsive viewport checks, and dependency/security scans.

Never treat a successful frontend build as proof that authentication, booking, or payment works against a real backend.
