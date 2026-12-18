# Security baseline

- Treat route guards as navigation UX only; authorization must be enforced by the backend.
- Do not store passwords, service-role keys, database secrets, or payment secrets in browser storage or source control.
- Use HTTPS for every production API request.
- Keep authentication tokens out of logs, URLs, analytics, and error messages.
- Validate all user input on both client and server; encode untrusted output.
- Apply least privilege, server-side role checks, rate limiting, CSRF protections where cookie sessions are used, and audit logging.
- Use provider-hosted/tokenized payment checkout. Never handle raw card numbers or CVV in this application.
- Add dependency scanning, secret scanning, and security review to CI before release.
