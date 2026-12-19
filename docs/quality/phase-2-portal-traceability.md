# Phase 2 Portal Traceability Addendum

**Implementation commit:** 831dcaff2b41ad897ebe86472e6b108af923c84b  
**Starting baseline:** c9f77bbc2f2fdfb854c9a5af23eaa8239d1cad20

| Requirement                 | Result                     | Evidence / next gate                                                                                |
| --------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------- |
| Locale-aware browser titles | Implemented; CI pending    | localized-title.service.ts; Khmer title E2E added                                                   |
| Customer routes             | Frontend shell implemented | customer-portal.page.ts; auth and account route tests added                                         |
| Admin modules               | Frontend shell implemented | admin-portal.page.ts; all 14 module routes present                                                  |
| Route authorization UX      | Implemented                | Existing roleGuard protects account/admin route trees; backend authorization remains required       |
| Existing API contracts      | Source verified            | existing-backend.contracts.ts and integration proposal                                              |
| Typed catalog adapter       | Prepared                   | ExistingCatalogApi uses read-only catalog DTOs; no page calls it and API base URL remains empty     |
| Role mapping                | BLOCKED                    | Backend traveller/owner/admin does not match approved product roles                                 |
| Booking/currency            | BLOCKED                    | Existing RPC USD-only; inventory, lifecycle and KHR rules require approval                          |
| Manual ABA KHQR             | PARTIAL                    | Reference submission/review source exists; no evidence upload, automated verification or refund API |
| Live API/CORS               | NOT EXECUTED               | External DNS unavailable; staging verification required                                             |
| Manual accessibility        | NOT EXECUTED               | Keyboard, Khmer typography and screen-reader review pending                                         |

The implementation commit's CI must complete before new portal tests can be marked PASS. No UI fixture is production data. Angular guards are UX only, not server authorization.
