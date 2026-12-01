# Build roadmap

| Piece | Status |
|---|---|
| 1 — Foundation, stations, batteries | Done |
| 2 — Sign-up, approval, eligibility | Done |
| 3 — Inventory and rental | Done |
| 4 — Return | Done |
| 5 — Charging, failure, repair | Done |
| 6 — Overdue, loss, compensation, disposal | Done |

Last completed piece: 6. All six pieces implemented with Phase A smoke checks.
Remaining work: comprehensive Phase B acceptance/boundary/concurrency tests (with Manual setup probability/speed changes), editor-sandbox and published certificate verification.
Choices: TanStack Start, Lovable Cloud Auth, private Storage, PostgreSQL transactional functions. Calendar dates use KST. Advisory locks serialize business writes and exclude reset. Time refresh TR-1..TR-3 run in app_time_refresh; relocation of a Charging battery processes its pending completion first inside the same transaction.
Test artifacts: signup accounts 24102051, 24102052 from Phase A; keep or clean before final acceptance.
