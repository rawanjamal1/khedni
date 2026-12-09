# Khedni V2 progress

- Milestones 1–4: `119ddbc` baseline, `6d120da` layouts, `cb12348` public redesign, `b3a930e` shared rules.
- Connected checkpoint: all 18 Stitch surfaces are reachable, including booking review as a dialog. Chrome ran 35 foundation/V2 checks successfully, and reservation unit tests passed.
- Current: refine vehicle imagery, tablet density and workflow details, then run the full applicable cross-engine suite.
- V1 tests are historical coverage. Landing, About, role entry, booking and captain behavior intentionally change in V2. Keep the baseline suite at `6d120da` and verify replacement workflows with V2 acceptance tests.
- Demo assumptions: one shared browser workspace, 10-minute initial hold, 5-minute checkout hold, both capped by departure. Cash is due on ride, while simulated digital cancellation credits the demo wallet. Physical-device verification remains pending.
