# Street layers • district traversal #46

Follow the [street study](sand-street-references.md) and [baseline views](sand-phase-3-review.md). The written brief has no additional image. Keep the 433 footprints, use 17 measured gaps along existing streets, keep the gate and civic square clear. Widen the surface only where clear. Market section at (0,19) runs from sand and paving through stalls, balconies, shade at 5–7 m and roof seating. Use warm lime plaster, wood, teal and clay. Reserve the center, all door approaches and roof crossing axes. Compare a 1.65 m walk, court, bridge, elevated terrace and 330 m drone. Check patrols, room access, shadow motion and frame times.

## Registry and route protection

The map now contains 450 buildings. All 17 additional sites have stable IDs under wind.court. They face the cross streets at surveyed gaps, at least 30 m from the nearest existing footprint. The original 433 IDs, centers, heights and radii are covered by a regression digest. The 3 km square, basin, canyon and landmark geometries remain as before. No new room or quest indices are consumed.

The street mesh aims for 14 m on the main spokes, 10 m on the commercial approaches, 6.8 m on residential loops and 3.68 m in alleys. It tapers against the original lots. Those dimensions describe the full street surface. The central walking strip remains separate from the frontage. Routes, stair geometry and protected approaches still drive collision. Trees and planter benches use the street collision grid. Threshold pots and roof furniture have height-sensitive bounds. All 21 bridge centerlines remain open. The service lane tests caught the initial pot locations, so the pots moved against the curved walls.

## Street composition

The current inventory has 2,805 descriptors. There are 95 curved balconies, 38 porch assemblies, three suspended market shades and 19 shade trees with masonry planters and timber seating. Existing route and role data supply commercial and residential activity. A pair of existing vendor shifts moved to the produce stalls. Nearby residents sit under the trees in the morning and take afternoon tea above the street. Supply carriers wear packs. These scheduled changes use existing bodies and a seated pose. Transitions between distant activities are instantaneous.

The roof network pairs 21 striped sun shelters with 21 drying yards and water gardens. Along the bridge route press R at the climb prompt. In drone mode use the bracket keys to cycle the inspection views. Starting at the aerial view, the first left bracket selects the elevated terrace camera. A second selects the roof camera. J advances the time of day.

Street paving receives the moving camera's cached directional shadow map. Low-detail cylindrical occluders represent distant building mass. Local soft contact shading approximates occlusion at entrances and stalls. The dome shader cache key is unchanged. Fine fitting shadows are approximate, particularly on square buildings. The supplied text guided the comparison. There was no separate ambience image to check for visual parity.

## Browser review

| View | Median | p95 | Peak | JS heap | Street parts |
|---|---:|---:|---:|---:|---:|
| [Market walk](captures/layers/avenue.jpg) | 16.6 | 18.1 | 18.7 | 72.2 MB | 2,504 |
| [Residential court](captures/layers/residential.jpg) | 16.5 | 19.1 | 21.9 | 64.1 MB | 1,375 |
| [Roof seat](captures/layers/roof.jpg) | 16.7 | 19.6 | 21.8 | 60.7 MB | 1,474 |

Chrome on Apple M3 at 2560 × 1440. Times in ms for 90 intervals after 1.1 seconds of settling per view. These samples approach 60 fps at the median, with slower frames over 16.67 ms. The earlier 433-building market median and p95 were 16.6 and 18.9 ms. This is a short sample. A cold run while developing the shadow changes spiked to 121 ms. Long-term retention and other devices were not measured in this revision.

The [merchant view](captures/layers/merchant.jpg) shows the staffed counter, sign, hanging lamp and planter. The [entrance view](captures/layers/gate.jpg) retains the sightline under the shades. The [elevated terrace](captures/layers/terrace.jpg) and [bridge](captures/layers/bridge.jpg) show the unobstructed crossing with furniture to one side. The [basin](captures/layers/basin.jpg) retains the open streets and government silhouette.

Run node scripts/sand-terraces.mjs with the game on port 5194. npm ci, npm run check (204 tests and build), npm audit --audit-level=high and the ten-view browser check passed. Vite still warns about large bundles. This run verified preserved room IDs and clear approach paths by automation. The full room-by-room browser visits belong to the previous revision.
