# From the village study to the first ring

[Campaign brief](campaign.md) · [Planning issue #43](https://github.com/JayDev-27/anime-world/issues/43) · [Live status](https://github.com/JayDev-27/anime-world/issues)

**17 December 2026 · [Public preview](https://anime-world.brawlverse-rooms.workers.dev/)** — 8 of 41 issues are closed. Foundation is complete. The other nine [engineering milestones](https://github.com/JayDev-27/anime-world/milestones) remain open. Check individual issues for current status.

**Playable now** — [Episode 1](episode-one.md) covers the rescue, Sage, interrogation, combat, Bookmark and the first ring. The [expanded village route](river-detail.md) includes 45 destinations and 151 room round trips. The collaborator owns both traveler rigs.

**Next checks** — Review the village route by hand, repeat the [performance measurements](episode-cast.md) on Windows and rehearse [rollback with saved progress](hosting.md). The four retained powers, branching investigation and final restoration still need work. Explore the [Water Seven railway preview](water-seven.md) separately from the campaign.

## Ten Great Realms

Realm numbers identify campaign settings. The numbered engineering milestones below track development work separately. [Issue #25](https://github.com/JayDev-27/anime-world/issues/25) coordinates ring IDs and restoration.

| Realm | Setting | Map focus | GitHub issue |
| --- | --- | --- | --- |
| 01 | Naruto Shippuden | Hidden Leaf Village and Training Ground 44 | [#46](https://github.com/JayDev-27/anime-world/issues/46) |
| 02 | One Piece | Water Seven → sea train → Enies Lobby landing | [#58](https://github.com/JayDev-27/anime-world/issues/58) |
| 03 | Demon Slayer | [Swordsmith Village and the mountain trail](swordsmith.md) · standalone preview · [Infinity Castle](infinity-castle-review.md) inside it | [#59](https://github.com/JayDev-27/anime-world/issues/59) |
| 04 | Black Clover | [Clover Kingdom, Hage to Raque](black-clover-study.md) · playable preview | [#64](https://github.com/JayDev-27/anime-world/issues/64) |
| 05 | Bleach | [Soul Society, first pass](bleach-review.md) · no interiors yet | [#63](https://github.com/JayDev-27/anime-world/issues/63) |
| 06 | Jujutsu Kaisen | Rural village | [#61](https://github.com/JayDev-27/anime-world/issues/61) |
| 07 | Solo Leveling | City gates and shifting dungeons | [#65](https://github.com/JayDev-27/anime-world/issues/65) |
| 08 | Chainsaw Man | Devil-haunted city districts | Issue to be opened |
| 09 | Dragon Ball | Valleys and floating sanctuaries | [#62](https://github.com/JayDev-27/anime-world/issues/62) |
| 10 | Attack on Titan | Walled district and outer approaches | [#66](https://github.com/JayDev-27/anime-world/issues/66) |

Naruto is playable through the first ring. One Piece, Demon Slayer and Black Clover are playable previews. Bleach (realm 05) is a first Soul Society pass with no interiors yet. Jujutsu Kaisen is next. On 23 December 2026 the owner set this order, replaced Hunter × Hunter with Chainsaw Man and kept Attack on Titan last. Issue #60 still describes the dropped realm. Future map routes are proposals until their studies establish the locations and scale.

## [01 · Foundation and village research](https://github.com/JayDev-27/anime-world/milestone/1)

**Complete** — The baseline, village reference study, independent WebGL build and campaign alignment are recorded in #1–3 and #43. Use #6 for current hardware measurements.

- [x] [#1 · Record the starter baseline](https://github.com/JayDev-27/anime-world/issues/1) — Document npm ci, check and audit results with the exact commit and any hardware gaps.
- [x] [#2 · Study the Hidden Leaf Village from multiple views](https://github.com/JayDev-27/anime-world/issues/2) — Publish a register under docs/ with URLs, authors, dates, viewpoints, confidence and conflicts. Separate observations, estimates and labeled concepts. Keep images in ignored references/. No implementation in this issue.
- [x] [#3 · Reproduce the WebGL build independently](https://github.com/JayDev-27/anime-world/issues/3) — A fresh checkout passes CI and shows terrain in portrait and landscape. Record browser and renderer. Verify a blank canvas fails.
- [x] [#43 · Align the campaign and backlog](https://github.com/JayDev-27/anime-world/issues/43) — Record the ten-ring premise and retire the previous prototype branches.

## [02 · Lighting and performance](https://github.com/JayDev-27/anime-world/milestone/2)

**In progress** — The matched camera route is complete. Separate CPU and GPU costs in #5 and repeat the full 1440p route on Windows and Mac in #6.

- [x] [#4 · Define a matched village camera route](https://github.com/JayDev-27/anime-world/issues/4) — Repeat street, skyline, roof detail and moving views in identical light with a documented scale reference.
- [ ] [#5 · Profile realistic daylight and surface detail](https://github.com/JayDev-27/anime-world/issues/5) — Attach matched images and CPU/GPU timings with settings. Explain which distant work can be reduced while preserving close detail.
- [ ] [#6 · Verify the village frame budget on PC and Mac](https://github.com/JayDev-27/anime-world/issues/6) — Report browser, hardware, median and p95 versus 16.67 ms, stalls and memory after repeated trips. Flag missing runs and track regressions.

## [03 · Terrain and streaming](https://github.com/JayDev-27/anime-world/milestone/3)

**In progress** — The village, river and forest connect. Finish the shared elevation diagram, verify tile unloading and run ten travel loops with memory and collision checks in #7–9.

- [ ] [#7 · Map village elevations and tile boundaries](https://github.com/JayDev-27/anime-world/issues/7) — Show adjoining tile edges and landmark heights on one scale diagram with a repeatable travel path.
- [ ] [#8 · Stream deterministic terrain around the player](https://github.com/JayDev-27/anime-world/issues/8) — Automate edge and seed checks. Confirm unload and reload preserve terrain and collision at several detail levels.
- [ ] [#9 · Stress-test travel and backtracking](https://github.com/JayDev-27/anime-world/issues/9) — Record seams, missing collision, stalls and memory by lap. Investigate persistent growth and repeat after fixes.

## [04 · Naruto · Hidden Leaf Village and Ground 44](https://github.com/JayDev-27/anime-world/milestone/4)

**Playable preview** — The avenue review is complete. The expanded route covers 45 destinations and 151 room round trips. The [923 m district route and roof review](roof-clearance.md) covers gates, pedestrians, three bridges and four rooftop cameras. Manual play review remains in #46.

- [x] [#10 · Plan the village layout and first camera views](https://github.com/JayDev-27/anime-world/issues/10) — Publish a scale diagram, landmark coordinates, material layers, collision boundaries, camera poses and tests. Label guesses and resolve conflicting viewpoints.
- [x] [#11 · Build one detailed village street in Three.js](https://github.com/JayDev-27/anime-world/issues/11) — Show human-scale close-ups and a moving approach with collision and shadows. No prebuilt models, sprites or generated imagery in runtime. Hold district expansion for #12.
- [x] [#12 · Review the first street against the study](https://github.com/JayDev-27/anime-world/issues/12) — Attach before and after captures, motion evidence, #6 timings and unresolved discrepancies. Require visual review before expanding.

- [ ] [#46 · Review village-wide traversal](https://github.com/JayDev-27/anime-world/issues/46) — Repeat the [continuous route](roof-clearance.md) by hand to check camera comfort, timing and navigation without waypoint guidance.

## [05 · Travelers and Bookmark forms](https://github.com/JayDev-27/anime-world/milestone/5)

**In progress** — Alex and Anya have separate save slots. Timed Bookmarks work. Coordinate the final traveler rigs and test reversion during combat, movement and reloads in #13–15.

- [ ] [#13 · Design the human traveler and a temporary form](https://github.com/JayDev-27/anime-world/issues/13) — Publish front, profile and close studies with provenance and a rig plan covering shared and form-specific motion.
- [ ] [#14 · Rig the traveler and implement timed transformation](https://github.com/JayDev-27/anime-world/issues/14) — Demonstrate automatic reversion to the traveler with the same progression, rings and up to four powers.
- [ ] [#15 · Test form changes during movement and reload](https://github.com/JayDev-27/anime-world/issues/15) — Verify control, camera, collision and costume continuity. Repeated reloads cannot extend a timer or duplicate a reward.

## [06 · Traversal and discovery](https://github.com/JayDev-27/anime-world/milestone/6)

**In progress** — Jumping and roof travel work. Finish control and camera checks, connect rooftop and street clues and test safe recovery in #16–18.

- [ ] [#16 · Implement third-person movement and camera](https://github.com/JayDev-27/anime-world/issues/16) — Test narrow alleys, walls and roof edges with both forms. Verify consistent movement across frame rates.
- [ ] [#17 · Connect a street and rooftop investigation route](https://github.com/JayDev-27/anime-world/issues/17) — Both routes expose a usable clue without requiring anime knowledge. Document sightlines and recovery points.
- [ ] [#18 · Verify exploration and checkpoint recovery](https://github.com/JayDev-27/anime-world/issues/18) — Return to safe ground with clue state intact and no soft locks or duplicate triggers.

## [07 · Absorption and progression](https://github.com/JayDev-27/anime-world/milestone/7)

**In progress** — Combat and affinity rewards are playable. Define permanent power slots, XP and rank rules, then implement and test fifth-offer replacement and decline in #19–21.

- [ ] [#19 · Specify absorption and progression rules](https://github.com/JayDev-27/anime-world/issues/19) — Show a worked progression example from zero to four powers, including explicit replacement and cancellation. Define temporary form interactions.
- [ ] [#20 · Build combat and the four-power selection flow](https://github.com/JayDev-27/anime-world/issues/20) — Win, absorb, replace and decline in a playable encounter. No fifth retained power or silent loss. Persist rank and cooldown state.
- [ ] [#21 · Test reward integrity and power limits](https://github.com/JayDev-27/anime-world/issues/21) — Automated tests enforce zero to four distinct retained powers, one reward per eligible grant and consistent experience after reload.

## [08 · Episode 1 · The Sage and the first ring](https://github.com/JayDev-27/anime-world/milestone/8)

**Playable preview** — Both leads reach a single Leaf ring. Complete the timeline fork, visible boundary response and replay-safe outcomes in #22–24.

- [ ] [#22 · Write the Sage encounter and timeline fork](https://github.com/JayDev-27/anime-world/issues/22) — Record quest states, clues and outcomes. A newcomer can detect the trap and a fan can recover from a wrong assumption.
- [ ] [#23 · Implement the village investigation and first ring](https://github.com/JayDev-27/anime-world/issues/23) — Both investigation paths reach a recoverable confrontation. Award one unique ring, update the boundary and show progress from 0/10 to 1/10.
- [ ] [#24 · Verify both histories and quest persistence](https://github.com/JayDev-27/anime-world/issues/24) — Verify coherent dialogue, clues and world changes. Replaying the encounter cannot grant the first ring or its experience twice.

## [09 · Realm expansion, continuity and sound](https://github.com/JayDev-27/anime-world/milestone/9)

**Planned expansion** — The ten settings are confirmed. Naruto is playable. One Piece is next and Attack on Titan is tenth. Coordinate travel, music and the ending in #25–27. Map studies and route checks are tracked in #58–66.

- [ ] [#25 · Define ten realm slots and restoration rules](https://github.com/JayDev-27/anime-world/issues/25) — Simulate out-of-order collection, duplicate IDs and partial recovery. Only ten distinct valid rings restore all boundaries.
- [ ] [#26 · Persist travel state and regional music](https://github.com/JayDev-27/anime-world/issues/26) — Return to the village with state intact. Test mute, transitions, missing audio and interrupted writes without blocking travel.
- [ ] [#27 · Verify migration and the ten-ring ending](https://github.com/JayDev-27/anime-world/issues/27) — Verify 9/10 stays incomplete, 10/10 resolves once and a reload preserves the ending. Distinguish fixture coverage from playable worlds.

## [10 · Public preview and release verification](https://github.com/JayDev-27/anime-world/milestone/10)

**In review** — The Naruto preview is live. Verify the Windows route and rehearse save recovery against the rolling backup before broader release sign-off in #28–30.

- [ ] [#28 · Rehearse the opening through ring one](https://github.com/JayDev-27/anime-world/issues/28) — Publish route captures, hardware, frame percentiles and memory alongside known gaps. Separate visual sign-off from CI results.
- [ ] [#29 · Test staged delivery and rollback](https://github.com/JayDev-27/anime-world/issues/29) — Record deployed versions and prove the previous build can recover compatible saves. Document incompatible cases.
- [ ] [#30 · Review first playable release evidence](https://github.com/JayDev-27/anime-world/issues/30) — Publish a go or hold decision with known issues and supported devices. Describe the playable scope accurately and distinguish the playable Naruto preview from the nine planned realms.

## Retired prototype pull requests

Reviewed against [#43](https://github.com/JayDev-27/anime-world/issues/43). The [archive tag](https://github.com/JayDev-27/anime-world/tree/archive/willowbend-2026-12-16) preserves all twelve retired branch tips.

| PRs | Decision and reason |
| --- | --- |
| [#31](https://github.com/JayDev-27/anime-world/pull/31) | Closed. The original starter capture is preserved in the archive. |
| [#32](https://github.com/JayDev-27/anime-world/pull/32) | Closed. The Willowbend study uses a different town and an invented layout. |
| [#33](https://github.com/JayDev-27/anime-world/pull/33) | Closed. The [launch test](../scripts/verify-launch.mjs) checks production Chrome rendering against the current game. |
| [#34](https://github.com/JayDev-27/anime-world/pull/34), [#35](https://github.com/JayDev-27/anime-world/pull/35), [#36](https://github.com/JayDev-27/anime-world/pull/36) | Closed. The tour and measurements depend on Willowbend. Reuse profiling ideas and collect fresh evidence. |
| [#37](https://github.com/JayDev-27/anime-world/pull/37), [#38](https://github.com/JayDev-27/anime-world/pull/38), [#39](https://github.com/JayDev-27/anime-world/pull/39) | Closed. The map, streaming route and sprint checks assume Windcrest terrain. |
| [#40](https://github.com/JayDev-27/anime-world/pull/40), [#41](https://github.com/JayDev-27/anime-world/pull/41), [#42](https://github.com/JayDev-27/anime-world/pull/42) | Closed. The district design, shops, rooftops and review build on the retired scene. |
