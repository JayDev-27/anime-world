# From the village study to the first ring

[Campaign brief](campaign.md) · [Planning issue #43](https://github.com/JayDev-27/anime-world/issues/43) · [Live status](https://github.com/JayDev-27/anime-world/issues)

Milestones group work by discipline. Their numbers do not specify realm order. GitHub issues carry the full task descriptions and track completion.

**First route through the backlog** — Study the village (#2), plan its scale (#10), lock camera positions (#4) and build one street (#11). Profile that street (#5–6) and review it (#12) before adding districts. Terrain and movement work can proceed from the approved layout. After the [avenue review](leaf-review.md), the owner requested the [district expansion](leaf-district-review.md) and a new monument based on their supplied panorama. The collaborator owns both human protagonists.

## Ten Great Realms

Realm numbers identify campaign settings. The numbered engineering milestones below track development work separately. [Issue #25](https://github.com/JayDev-27/anime-world/issues/25) coordinates ring IDs and restoration.

| Realm | Setting | Map focus | GitHub issue |
| --- | --- | --- | --- |
| 01 | Naruto Shippuden | Hidden Leaf Village and Training Ground 44 | [#46](https://github.com/JayDev-27/anime-world/issues/46) |
| 02 | One Piece | Island chains and ports | [#58](https://github.com/JayDev-27/anime-world/issues/58) |
| 03 | Demon Slayer | Mountain trails and lantern towns | [#59](https://github.com/JayDev-27/anime-world/issues/59) |
| 04 | Hunter × Hunter | Ruins and auction city | [#60](https://github.com/JayDev-27/anime-world/issues/60) |
| 05 | Jujutsu Kaisen | Rural village | [#61](https://github.com/JayDev-27/anime-world/issues/61) |
| 06 | Dragon Ball | Valleys and floating sanctuaries | [#62](https://github.com/JayDev-27/anime-world/issues/62) |
| 07 | Bleach | Traditional districts and spirit realms | [#63](https://github.com/JayDev-27/anime-world/issues/63) |
| 08 | Black Clover | Border villages and castles | [#64](https://github.com/JayDev-27/anime-world/issues/64) |
| 09 | Solo Leveling | City gates and shifting dungeons | [#65](https://github.com/JayDev-27/anime-world/issues/65) |
| 10 | Attack on Titan | Walled district and outer approaches | [#66](https://github.com/JayDev-27/anime-world/issues/66) |

Naruto is playable through the first ring. One Piece is next in the plan. Attack on Titan is the confirmed tenth realm. Future map routes are proposals until their studies establish the locations and scale.

## [01 · Foundation and village research](https://github.com/JayDev-27/anime-world/milestone/1)

Establish a reproducible build and an evidence-based brief for the Naruto realm.

- [#1 · Record the starter baseline](https://github.com/JayDev-27/anime-world/issues/1) — Document npm ci, check and audit results with the exact commit and any hardware gaps.
- [#2 · Study the Hidden Leaf Village from multiple views](https://github.com/JayDev-27/anime-world/issues/2) — Publish a register under docs/ with URLs, authors, dates, viewpoints, confidence and conflicts. Separate observations, estimates and labeled concepts. Keep images in ignored references/. No implementation in this issue.
- [#3 · Reproduce the WebGL build independently](https://github.com/JayDev-27/anime-world/issues/3) — A fresh checkout passes CI and shows terrain in portrait and landscape. Record browser and renderer. Verify a blank canvas fails.

## [02 · Lighting and performance](https://github.com/JayDev-27/anime-world/milestone/2)

Establish a repeatable visual comparison for the first village.

- [#4 · Define a matched village camera route](https://github.com/JayDev-27/anime-world/issues/4) — Repeat street, skyline, roof detail and moving views in identical light with a documented scale reference.
- [#5 · Profile realistic daylight and surface detail](https://github.com/JayDev-27/anime-world/issues/5) — Attach matched images and CPU/GPU timings with settings. Explain which distant work can be reduced while preserving close detail.
- [#6 · Verify the village frame budget on PC and Mac](https://github.com/JayDev-27/anime-world/issues/6) — Report browser, hardware, median and p95 versus 16.67 ms, stalls and memory after repeated trips. Flag missing runs and track regressions.

## [03 · Terrain and streaming](https://github.com/JayDev-27/anime-world/milestone/3)

Keep the first village and its approaches continuous during travel.

- [#7 · Map village elevations and tile boundaries](https://github.com/JayDev-27/anime-world/issues/7) — Show adjoining tile edges and landmark heights on one scale diagram with a repeatable travel path.
- [#8 · Stream deterministic terrain around the player](https://github.com/JayDev-27/anime-world/issues/8) — Automate edge and seed checks. Confirm unload and reload preserve terrain and collision at several detail levels.
- [#9 · Stress-test travel and backtracking](https://github.com/JayDev-27/anime-world/issues/9) — Record seams, missing collision, stalls and memory by lap. Investigate persistent growth and repeat after fixes.

## [04 · Naruto realm · Hidden Leaf Village](https://github.com/JayDev-27/anime-world/milestone/4)

Make one street and its skyline convincing before expanding the village.

- [#10 · Plan the village layout and first camera views](https://github.com/JayDev-27/anime-world/issues/10) — Publish a scale diagram, landmark coordinates, material layers, collision boundaries, camera poses and tests. Label guesses and resolve conflicting viewpoints.
- [#11 · Build one detailed village street in Three.js](https://github.com/JayDev-27/anime-world/issues/11) — Show human-scale close-ups and a moving approach with collision and shadows. No prebuilt models, sprites or generated imagery in runtime. Hold district expansion for #12.
- [#12 · Review the first street against the study](https://github.com/JayDev-27/anime-world/issues/12) — Attach before and after captures, motion evidence, #6 timings and unresolved discrepancies. Require visual review before expanding.

- [#46 · Review village-wide traversal](https://github.com/JayDev-27/anime-world/issues/46) — Check the expanded streets, 92 doors, map, river, playable roofs and summit against the [district evidence](leaf-district-review.md).

## [05 · The traveler and transformations](https://github.com/JayDev-27/anime-world/milestone/5)

Keep one human identity through temporary changes of form.

- [#13 · Design the human traveler and a temporary form](https://github.com/JayDev-27/anime-world/issues/13) — Publish front, profile and close studies with provenance and a rig plan covering shared and form-specific motion.
- [#14 · Rig the traveler and implement timed transformation](https://github.com/JayDev-27/anime-world/issues/14) — Demonstrate automatic reversion to the traveler with the same progression, rings and up to four powers.
- [#15 · Test form changes during movement and reload](https://github.com/JayDev-27/anime-world/issues/15) — Verify control, camera, collision and costume continuity. Repeated reloads cannot extend a timer or duplicate a reward.

## [06 · Traversal and discovery](https://github.com/JayDev-27/anime-world/milestone/6)

Let players investigate changes to familiar routes on foot and above the street.

- [#16 · Implement third-person movement and camera](https://github.com/JayDev-27/anime-world/issues/16) — Test narrow alleys, walls and roof edges with both forms. Verify consistent movement across frame rates.
- [#17 · Connect a street and rooftop investigation route](https://github.com/JayDev-27/anime-world/issues/17) — Both routes expose a usable clue without requiring anime knowledge. Document sightlines and recovery points.
- [#18 · Verify exploration and checkpoint recovery](https://github.com/JayDev-27/anime-world/issues/18) — Return to safe ground with clue state intact and no soft locks or duplicate triggers.

## [07 · Absorption and progression](https://github.com/JayDev-27/anime-world/milestone/7)

Turn enemy encounters into meaningful choices within a four-power limit.

- [#19 · Specify absorption and progression rules](https://github.com/JayDev-27/anime-world/issues/19) — Show a worked progression example from zero to four powers, including explicit replacement and cancellation. Define temporary form interactions.
- [#20 · Build combat and the four-power selection flow](https://github.com/JayDev-27/anime-world/issues/20) — Win, absorb, replace and decline in a playable encounter. No fifth retained power or silent loss. Persist rank and cooldown state.
- [#21 · Test reward integrity and power limits](https://github.com/JayDev-27/anime-world/issues/21) — Automated tests enforce zero to four distinct retained powers, one reward per eligible grant and consistent experience after reload.

## [08 · The Sage and the first ring](https://github.com/JayDev-27/anime-world/milestone/8)

Make changed history discoverable during the first ring quest.

- [#22 · Write the Sage encounter and timeline fork](https://github.com/JayDev-27/anime-world/issues/22) — Record quest states, clues and outcomes. A newcomer can detect the trap and a fan can recover from a wrong assumption.
- [#23 · Implement the village investigation and first ring](https://github.com/JayDev-27/anime-world/issues/23) — Both investigation paths reach a recoverable confrontation. Award one unique ring, update the boundary and show progress from 0/10 to 1/10.
- [#24 · Verify both histories and quest persistence](https://github.com/JayDev-27/anime-world/issues/24) — Verify coherent dialogue, clues and world changes. Replaying the encounter cannot grant the first ring or its experience twice.

## [09 · Realm continuity and sound](https://github.com/JayDev-27/anime-world/milestone/9)

Carry progress across realm boundaries and define the ten-ring ending.

- [#25 · Define ten realm slots and restoration rules](https://github.com/JayDev-27/anime-world/issues/25) — Simulate out-of-order collection, duplicate IDs and partial recovery. Only ten distinct valid rings restore all boundaries.
- [#26 · Persist travel state and regional music](https://github.com/JayDev-27/anime-world/issues/26) — Return to the village with state intact. Test mute, transitions, missing audio and interrupted writes without blocking travel.
- [#27 · Verify migration and the ten-ring ending](https://github.com/JayDev-27/anime-world/issues/27) — Verify 9/10 stays incomplete, 10/10 resolves once and a reload preserves the ending. Distinguish fixture coverage from playable worlds.

## [10 · First playable release](https://github.com/JayDev-27/anime-world/milestone/10)

Validate the opening village and first ring as a single-player browser experience.

- [#28 · Rehearse the opening through ring one](https://github.com/JayDev-27/anime-world/issues/28) — Publish route captures, hardware, frame percentiles and memory alongside known gaps. Separate visual sign-off from CI results.
- [#29 · Test staged delivery and rollback](https://github.com/JayDev-27/anime-world/issues/29) — Record deployed versions and prove the previous build can recover compatible saves. Document incompatible cases.
- [#30 · Review first playable release evidence](https://github.com/JayDev-27/anime-world/issues/30) — Publish a go or hold decision with known issues and supported devices. Describe the playable scope accurately and distinguish the playable Naruto preview from the nine planned realms.

## Previous pull requests

Reviewed against [#43](https://github.com/JayDev-27/anime-world/issues/43). The [archive tag](https://github.com/JayDev-27/anime-world/tree/archive/willowbend-2026-12-16) preserves all twelve retired branch tips.

| PRs | Decision and reason |
| --- | --- |
| [#31](https://github.com/JayDev-27/anime-world/pull/31) | Closed. The original starter capture is preserved in the archive. |
| [#32](https://github.com/JayDev-27/anime-world/pull/32) | Closed. The Willowbend study uses a different town and an invented layout. |
| [#33](https://github.com/JayDev-27/anime-world/pull/33) | Closed. The [launch test](../scripts/verify-launch.mjs) checks production Chrome rendering against the current game. |
| [#34](https://github.com/JayDev-27/anime-world/pull/34), [#35](https://github.com/JayDev-27/anime-world/pull/35), [#36](https://github.com/JayDev-27/anime-world/pull/36) | Closed. The tour and measurements depend on Willowbend. Reuse profiling ideas and collect fresh evidence. |
| [#37](https://github.com/JayDev-27/anime-world/pull/37), [#38](https://github.com/JayDev-27/anime-world/pull/38), [#39](https://github.com/JayDev-27/anime-world/pull/39) | Closed. The map, streaming route and sprint checks assume Windcrest terrain. |
| [#40](https://github.com/JayDev-27/anime-world/pull/40), [#41](https://github.com/JayDev-27/anime-world/pull/41), [#42](https://github.com/JayDev-27/anime-world/pull/42) | Closed. The district design, shops, rooftops and review build on the retired scene. |
