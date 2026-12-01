# Build roadmap

| Piece | Status |
|---|---|
| 1 — Foundation, stations, batteries | Done |
| 2 — Sign-up, approval, eligibility | Done |
| 3 — Inventory and rental | Done |
| 4 — Return | Done |
| 5 — Charging, failure, repair | Not started |
| 6 — Overdue, loss, compensation, disposal | Not started |

Last completed piece: 4. Execution interruption: platform requested wrap-up before Piece 5. No known foundation blocker.
Remaining work: Pieces 5–6, comprehensive Phase B, editor/published certificate verification, complete boundary and concurrency tests.
Choices: TanStack Start, Lovable Cloud Auth, private Storage, PostgreSQL transactional functions. Internal deterministic synthetic email mapping is not shown to users; no email recovery. Calendar dates use KST. Dedicated role/link records mirror User.role. Database advisory locks serialize business writes and exclude reset; auth session creation timestamps enforce the non-renewable session limit. UI: restrained evergreen, white and graphite operations workspace.

Piece 2: Added inventory read screen early to provide a working Enter Service destination. Certificate upload uses compensating cleanup across private Storage/Auth and an atomic application-row commit. Numeric input validation is shared with automated tests.

Build status: INCOMPLETE. Pieces 5–6 have not started: charge completion/faults, repair/collection, overdue/long-term transitions, penalties, loss, disposal, compensation, rental-status screens and final navigation. Time refresh currently has zero rules. Return currently performs R1–R5 only. Phase B not started. Two actual signup test accounts (24102051, 24102052) and their certificates were created for Phase A; they are test artifacts, not initial seed rows. Keep or clean them before final acceptance as appropriate.
