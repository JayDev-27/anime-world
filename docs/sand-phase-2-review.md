# Sand expansion review

[Milestone 46](https://github.com/JayDev-27/anime-world/issues/46) · [Reference evidence](sand-references.md) · [Plan](sand-plan.md) · [Controls](sand-interactions.md) · [Timings](sand-performance.md)

## Inventory

| Measure | Previous | Current |
|---|---|---|
| Settlement | 118 × 125 m | Irregular basin roughly 1.2 km across in 3 × 3 km terrain |
| Approach | About 110 m | 260 m |
| Buildings | 43 | 391 including 336 ward plots, 12 civic sites and the old town |
| Open buildings | 43 | 103 including 48 ward interiors and all 12 new landmarks |
| Districts | 8 service areas | 12 outer wards around the existing service areas |
| Architectural families | Old town variants | 26 outer design indices, several with related silhouettes |
| Friendly population | 78 | 174 including 152 scheduled residents |
| Roof access | 30 flat old town roofs | 42 flat landing targets plus the residence deck |
| Atlas | 47 stops | 113 stops including six desert sites |

There are 60 new interactive entrances and five distinct seal objects. Those 65 interaction points exclude NPCs, the older cave cache, building-wide actions and stairs. The two major landmarks have 24 named side rooms between them. The 58 other new interiors are single-room variants. Object counts do not imply unique quests.

## Evidence and remaining work

| Requirement | Status | Evidence and scope |
|---|---|---|
| Basin, cliffs and pass | Implemented and verified | [Previous layout](captures/phase2/before.jpg), [new overview](captures/sand/phase2.jpg), [pass](captures/phase2/pass.jpg), [approach](captures/phase2/canyon.jpg). Different panorama framing follows the scale change. |
| Architecture and districts | Partially implemented | [Inventory](sand-architecture.md), [routes](sand-districts.md). Terrain, street spacing and silhouettes vary. Shops, landscape dressing and civic room plans still repeat. |
| Dome defect | Implemented and verified | [Striping](captures/phase2/dome-before.jpg) and [corrected plaster](captures/phase2/dome-0.jpg) at identical pose. [Medium](captures/phase2/dome-1.jpg) and [far](captures/phase2/dome-2.jpg) checks. Shared shader cache no longer aliases the tile program. |
| Hospital and residence | Implemented and verified for entry, stairs, middle rooms and return | [Hospital](captures/phase2/hospital.jpg), [corridor](captures/phase2/hospital-entry.jpg), [critical care](captures/phase2/critical.jpg), [residence](captures/phase2/residence.jpg), [office](captures/phase2/office.jpg), [roof](captures/phase2/terrace.jpg). [Floor plans and limits](sand-interiors.md). |
| Other landmark and home entries | Implemented and verified | Chrome entered and exited every new address via the atlas. [Aviary](captures/phase2/site-2.jpg), [nursery](captures/phase2/site-3.jpg), [puppet workshop](captures/phase2/site-4.jpg), [classroom](captures/phase2/site-5.jpg), [home](captures/phase2/site-12.jpg). [Coordinates](sand-landmarks.md). |
| NPCs, commerce and missions | Partially implemented | Full-day collision sampling, [market](captures/sand/market.jpg), [pursuit](captures/sand/pursuit.jpg) and mission reload. Distant street schedules use short paths. Clinic staff are static. |
| Aerial encounter and seven phases | Partially implemented | [Tracking](captures/phase2/air.jpg), [shield](captures/phase2/shield.jpg), [aftermath](captures/phase2/aftermath.jpg). [Assisted interception](sand-aerial-combat.md) and [phase controls](sand-world-states.md) are testable. Threat response, evacuation and damage are limited. |
| Desert | Partially implemented | [Ruins](captures/phase2/ruins.jpg), [cave](captures/phase2/cave.jpg), [night](captures/phase2/night.jpg), [well](captures/phase2/dunes.jpg). [Surfing](sand-desert.md) has controller tests. Full cross-country traversal is unverified. |
| Expedition | Implemented and verified for the puzzle and traversal | [Seals](captures/phase2/ravine.jpg), [ritual hall](captures/phase2/ritual.jpg), [arena](captures/phase2/arena.jpg). Walked through all gates, exited and reloaded. [Dungeon scope](sand-hideout.md). |
| Hundred-puppet encounter | Partially implemented | Batched formation, no autonomous combat or destructible cover. |
| Streaming and persistence | Partially implemented | Synchronous approach-based room loading and disposal, address continuity, version 1 fallback and saved seals. Full terrain streaming and long-session GPU retention remain unverified. |
| New roof landings | Implemented but unverified in full | Twelve added landing sites. The old staircase tests and browser roof return pass. |
| Connected elevated routes, climbable cliffs and underground workshop network | Planned | Existing street shortcuts and a separate dungeon cover only part of these routes. |
| Story treatment, final battle and campaign rewards | Blocked | Await timeline and reward decisions. Original combat staging only. No recognizable character models, exact scene recreations or ring changes. |
| Complete visual checklist | Partially implemented | [Browser captures](captures/phase2/). Some views show the same room type. Dedicated full ward, council and subterranean storage coverage remains incomplete. |

## Reproduction

Serve the worktree on port 5194. Run the following scripts with Node and installed Chrome. Use separate runs for timing.

- scripts/sand-flight.mjs phase2 measures the overhead view and checks return from flight.
- scripts/verify-sand.mjs checks the courier route, repeated trips, roof and reload.
- scripts/sand-districts.mjs completes the investigation.
- scripts/sand-capital.mjs checks upper floors, terrace and shield.
- scripts/sand-interiors.mjs visits both hero floors and all other public addresses.
- scripts/sand-expedition.mjs releases five seals and tests persistence.
- scripts/sand-survey.mjs records terrain, roof distances, weather and defense.

The regression runs covered 15 Hidden Leaf camera views plus movement, lighting and resize, and the Water Seven production preview. A development-server Water Seven run timed out before the successful preview retry. The route checks use travel shortcuts. The walking-grid test separately checks old town connectivity to all new civic and residential stops.
