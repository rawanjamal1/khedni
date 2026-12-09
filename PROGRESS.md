# Khedni V2 progress

- Milestones 1–4: `119ddbc` baseline, `6d120da` layouts, `cb12348` public redesign, `b3a930e` shared rules.
- Milestones 5–9: integration checkpoint `39e8ecf`. All 18 Stitch surfaces are reachable, including booking review as a dialog. Publishing, reservations, decisions, checkout, tickets, wallet, tracking, earnings, account and support share the same local state.
- Milestones 10–12: documented the future API boundary, refined the Stitch visuals, and verified the local release. No production backend was selected or deployed.
- Checks: 92 historical browser checks at the Milestone 2 checkpoint, 6 domain tests, 135 V2/foundation browser checks with 5 expected skips across Chrome, Edge, Firefox, and Playwright WebKit, and 6 focused landscape checks with 2 expected skips. Lint and production build passed.
- Review captures: `node_modules/.cache/khedni-v2-review/`. The V2 matrix checked all 14 requested viewport widths. Physical device tests and live map tile availability remain pending.
- V1 tests are historical coverage. Landing, About, role entry, booking and captain behavior intentionally change in V2. Keep the baseline suite at `6d120da` and verify replacement workflows with V2 acceptance tests.
- Demo assumptions: one shared browser workspace, 10-minute initial hold, 5-minute checkout hold, both capped by departure. Cash is due on ride, and simulated digital cancellation credits the demo wallet. GPS and payment are simulated, boarding codes are demo references, and Web Locks serialize concurrent writes on supported browsers.
