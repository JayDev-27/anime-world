# Central plaza and avenues • #46

Use the written eight-axis brief and the [existing study](sand-references.md). Keep the 1,200 m basin and the 3 km terrain. Center the existing 28 m residence at (0, −500), within a 54 m plaza. Eight 20 m walks run out to the perimeter connectors, with the southern route following X 0 to Z 49. Keep the market, landmark rooms, roof pairs and stable travel indices. Use warm stone borders and compacted sand. Check door returns, cross-streets, schedules and aerial and eye-level browser views.

## Layout and verification

The 450 existing building IDs and dimensions remain in use. The surveyed rows in `src/sand/parcels.js` retain the original ward and asset metadata. The eight geographical sectors describe space independently of those twelve wards. The central plaza is in front of the residence on every approach. The old market plaza remains a separate local travel stop. Checkpoints use stable stop indices, so no save format change is needed.

The collision tests walk each avenue in both directions on three parallel lines and sample the plaza circuit at half-degree intervals. They also check cross-street continuity, the 152 scheduled routes and the street worker count. The browser walkthroughs covered 60 portal interiors including the hospital and residence, 34 neighborhood doors and the gate approach. The project check passed 206 tests, lint and the production build. The high-severity audit found no vulnerabilities.

[Chrome review sheet](captures/radial.jpg) combines the requested views with the atlas. The first plan view clipped the basin at the old altitude limit. The revised plan fits the rim and shows all eight routes. The residence is visible on each near approach. The gate canopy frames the distant approach. No obvious dome striping was visible in these views. Run `node scripts/sand-radial.mjs` with the development server on port 5194 to replace this one sheet. Use `?realm=sand&drone&radial` and the right bracket key for manual review.

The eight service visits, raider pursuit, checkpoint reload and Records Office delivery passed in Chrome. These bring the browser coverage to 103 interiors across the layout and camera revisions.

Chrome 159.0.8154.110 on Apple M3 via ANGLE Metal, 2560 × 1440 viewport, 100 frames per sample. The Records Office approach measured 16.7 ms median, 18.6 ms p95 and 20.2 ms maximum. Moving after three travel circuits measured 16.7 ms median, 27.6 ms p95 and 43.1 ms maximum. The movement spikes exceed the 16.67 ms budget. JS heap samples after each circuit were 57.0, 61.5 and 65.8 MB without forced collection. This short run does not establish long-term memory stability. Other devices remain untested.
