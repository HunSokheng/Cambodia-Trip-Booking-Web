# Phase 2 Portal Traceability Addendum

**Verified implementation commit:** `14b6c4a94a9b75952f5aa12d24abe1f1e02d10b3`

| Requirement                           | Status                   | Evidence                                                                               |
| ------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------- |
| Locale-aware browser titles           | PASS                     | Khmer title persistence E2E; Angular CI push and PR                                    |
| Customer routes and auth placeholders | PASS                     | Playwright portal suite; no live authentication                                        |
| Admin module routes (14)              | PASS                     | Playwright protected-route coverage; no production mutations                           |
| Route authorization UX                | PASS                     | Unauthenticated routes redirect to sign-in; backend authorization still required       |
| Existing API contracts                | SOURCE VERIFIED          | Typed DTOs, endpoint map and integration proposal                                      |
| Read-only catalog adapter             | PREPARED / NOT ACTIVATED | API base URL empty; no page calls adapter                                              |
| Role mapping                          | BLOCKED                  | Backend traveller/owner/admin differs from product role set                            |
| Booking lifecycle/inventory           | BLOCKED                  | Capacity holds and complete lifecycle absent                                           |
| USD/KHR transactional rules           | BLOCKED                  | Existing booking RPC accepts USD only                                                  |
| Manual ABA KHQR                       | PARTIAL                  | Reference submission and Owner/Admin review; no evidence upload/automated verification |
| Refund workflow                       | BLOCKED                  | No refund endpoint or ledger verified                                                  |
| Live API/CORS                         | NOT EXECUTED             | DNS/network limitation; staging probe required                                         |
| Automated accessibility               | PASS                     | Browser/accessibility CI suite; not a manual WCAG certification                        |
| Manual accessibility                  | NOT EXECUTED             | Keyboard, Khmer typography and screen-reader review pending                            |

## Exact CI evidence

| Workflow       | Trigger      | Run ID      | Result |
| -------------- | ------------ | ----------- | ------ |
| Angular CI     | Push         | 50426146664 | PASS   |
| Angular CI     | Pull request | 50426152367 | PASS   |
| Security Scans | Push         | 50426146659 | PASS   |
| Security Scans | Pull request | 50426152377 | PASS   |

Unit/integration tests: 5 files, 10 tests passed. Playwright: 15 tests passed. Lighthouse: Performance 100, Accessibility 100, Best Practices 96, SEO 100. Dependency audit: zero vulnerabilities.

Angular route guards are UX only. Server-side API authorization and Supabase RLS remain authoritative. No UI fixture is production data.
