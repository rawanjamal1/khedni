# Khedni V2 progress

- Milestones 1–4: `119ddbc` baseline, `6d120da` layouts, `cb12348` public redesign, `b3a930e` shared rules.
- Milestones 5–9: integration checkpoint `39e8ecf`. All 18 Stitch surfaces are reachable, including booking review as a dialog. Publishing, reservations, decisions, checkout, tickets, wallet, tracking, earnings, account and support share the same local state.
- Milestones 10–12: documented the future API boundary, refined the Stitch visuals, and verified the local release. No production backend was selected or deployed.
- Checks: 92 historical browser checks at the Milestone 2 checkpoint, 6 domain tests, 135 V2/foundation browser checks with 5 expected skips across Chrome, Edge, Firefox, and Playwright WebKit, and 6 focused landscape checks with 2 expected skips. Lint and production build passed.
- Review captures: `node_modules/.cache/khedni-v2-review/`. The V2 matrix checked all 14 requested viewport widths. Physical device tests and live map tile availability remain pending.
- V1 tests are historical coverage. Landing, About, role entry, booking and captain behavior intentionally change in V2. Keep the baseline suite at `6d120da` and verify replacement workflows with V2 acceptance tests.
- Demo assumptions: one shared browser workspace, 10-minute initial hold, 5-minute checkout hold, both capped by departure. Cash is due on ride, and simulated digital cancellation credits the demo wallet. GPS and payment are simulated, boarding codes are demo references, and Web Locks serialize concurrent writes on supported browsers.

## Visual refinement

- Baseline `b0d0f01`: captured and reviewed the 18 implemented surfaces against the Stitch exports.
- Fixed mint and gold brand palette. Appearance retains Light, Dark, and System. Old accent keys no longer affect rendering.
- Refined public typography and corridor artwork, workspace navigation, compact ride discovery, cabin states, captain summaries, fictional cards/POS, boarding pass, tracking, profile, and support.
- Visual review: before/after captures for all 18 surfaces, plus public rides and mobile/tablet samples under `node_modules/.cache/khedni-refinement/`.
- Verification: 6 reservation unit tests, 15 archived V1 checks, and 137 passes with 5 expected skips in the four-engine responsive/foundation/V2 run. Both WebKit navigation failures passed after the routing fix during a 9-pass focused rerun (1 duplicate screenshot skip). Chrome also passed 6 competing-seat stress runs. ESLint and production build passed.
- Last safe baseline: `b0d0f01`. The palette and public-pages checkpoint is `82f43bf`; use the branch tip containing this log for the complete refinement.
- Remaining verification: physical iPhone/iPad Safari and live tile checks. Production services remain outside the demo.

### Restart recovery

- Recovered `82f43bf` and its pending refinement changes without resetting the branch. The existing mobile hero capture shows the vehicle and caption occupying separate areas.
- Fresh checks passed: production build, ESLint, all 6 reservation unit tests, and 7 targeted WebKit checks covering both previously failed navigation cases, booking workflows, and emulated mobile/tablet controls.
- Final four-engine V2/foundation run: 139 passed, 5 expected skips, zero failures. The skips cover duplicate screenshot captures and Firefox's unsupported named-device emulation. Verification covered the 14 widths from 320 to 1920 CSS pixels.
- The complete verified refinement is in the commit containing this entry. Physical-device Safari and live map tiles remain unverified.
