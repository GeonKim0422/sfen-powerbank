# Verification

Environment: local running app and connected Lovable Cloud database. Published URL: NOT RUN (unpublished).
No implementation or acceptance checks have passed yet. Phase B deferred until Piece 6.

## Piece 1 — Phase A
- PASS — Local preview compiles (latest build log).
- PASS — Cloud migrations applied with explicit grants and RLS.
- PASS — Administrator sign-in with fixed initial password, five accounts initialized.
- PASS — S-10 shows exact ST-01/ST-02 seed with occupancy 4/0.
- PASS — S-05 database registration and S-12 relocation smoke; result visible on reload.
- PASS — Reset transaction restores seed, completion Toast and station list.
- PASS — Routing test (1 test).
- NOT RUN — Concurrent slot/serial requests and exhaustive transaction/history checks (Phase B).
- Resolved blocking integration issue: fixed test password rejected by leak protection; disabled that check as required by fixed initial credentials.
- Resolved non-blocking issue: hosted safety layer rejected setting update without filter; reset now uses filtered atomic update. Failed attempt left prior data intact.
- Built: Piece 1 operations and server role/session policies. Not built: Pieces 2–6. Outside piece: Cloud enabled and PDF dependency prepared.

## Piece 2 — Phase A
- PASS — Cloud migration applied; latest build log OK.
- PASS — Local sign-up with PNG and PDF, applicant sign-in and Pending status.
- PASS — Local approval of both applications removes processed row.
- PASS — Local private PNG Preview, Open File, Download; byte comparison matches original.
- PASS — Local private 2-page PDF Preview, Open File, Download; byte comparison matches original.
- PASS — Certificate endpoint denies visitor and non-owner, permits owner. Role mutation denied.
- NOT RUN — Editor sandbox/published certificate render and embedded-font/form fidelity; no published URL.
- NOT RUN — Rejection/reapply, password change, eligibility boundaries, concurrent approval, distributed upload failure cleanup (Phase B).
- Built: S-07/S-08/S-09/S-16, server approval, private byte endpoint, eligibility refresh. Not built: rental/return/maintenance/loss operations. Outside piece: working S-02 read added to connect Enter Service.

## Piece 3 — Phase A
- PASS — Rental migration applied; local rental flow completed as 23102034.
- PASS — PB-0015 removed from Available list after rental.
- PASS — Second rental rejected with exact one-rental message.
- PASS — Latest build log OK after station label typing correction.
- NOT RUN — Concurrent rental, graduation/recovery boundaries, database history invariants (Phase B).
- Built: S-02 and S-03, separate eligibility/time refresh, atomic rental. Not built: Pieces 4–6. Outside piece: none.

## Piece 4 — Phase A
- PASS — Return migration applied, latest build OK.
- PASS — Local real return of PB-0015 to ST-02, normal completion Toast, no unreturned rental.
- PASS — S-02 reads one more Charging battery at destination.
- NOT RUN — Full-slot, concurrent return, ineligible-user return boundary tests (Phase B).
- Built: S-04 and atomic R1–R5. Not built: R6–R8, Pieces 5–6. Outside piece: none.

## Pieces 5–6 — Phase A (local, after Reset to Seed)
- PASS — Migrations applied; build OK after fixing a record-cast error in Time refresh.
- PASS — S-06 shows PB-0013 (Fault during charging); PB-0016 not in collection list.
- PASS — S-13 lists PB-0016 (repair failure) and PB-0009 (long-term non-return); S-14 shows 90,000 KRW.
- PASS — S-15 lists PB-0011 as Overdue; PB-0009 absent.
- PASS — 23102034 rented PB-0015, Report Lost notice shown on S-04, confirmation Modal "no restriction", 30,000 KRW result.
- PASS — Dispose of lost PB-0015 removed row; S-06 Disposed count 2 → 3. Process Repair on PB-0013 removed it from list.
- NOT RUN — AC-5.1–5.6, AC-6.2, 6.6, 6.8 with Manual setup settings; concurrency (Phase B).

## Automated validation (local, not Phase B acceptance)
- PASS — 8 automated tests: routing plus 7 validation tests covering KST year range, ID/password, certificate size/type, charging minute arithmetic, probability boundaries, session time helper and rental-day arithmetic.
- These are unit/helper checks only; they do not prove server expiry or unimplemented charging/penalty behavior.

## Final status
Build: all six pieces implemented. Phase B acceptance: NOT RUN. Published and editor-sandbox verification: NOT RUN.
