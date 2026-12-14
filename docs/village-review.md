# Willowbend on foot · noon and dusk review

[Verification issue #12](https://github.com/JayDev-27/anime-world/issues/12) · [Sightline plan](districts.md) · [Walking controls](walking.md) · [Windows measurements](windows-village.json)

## Reproduce the walk

Run `npm ci`, `npm run check` and `npm run verify:village` with Node 24 and Chrome. The last command builds a separate profiling entry point and writes a report and ten pairs of JPEGs under `benchmarks/<timestamp>/`. It needs several minutes. The game build excludes the profiler.

Each 255.6 m circuit starts on the east bank, enters the pottery and tea house, crosses the bridge, visits the training circle and returns to the market. It continues north around the houses, climbs the stair, crosses the residential roofs in both directions and retraces the street to the start. The distance is horizontal. The ascent adds 5.87 m from the base to the landing, then another 1.41 m to the cap.

The script uses the same collision and rendering functions as the controls. It advances at up to 3.4 m/s in 1/30 s simulation steps, turns at waypoints and checks every arrival. There are no teleports between legs. Frame intervals use elapsed browser time. The warmup walk and still captures are excluded. The browser smoke test covers switching modes, walking out of the tea room and using the lighting and place controls.

## Matched views

| Place | Noon | Dusk | Review |
| --- | --- | --- | --- |
| Market | [Street](captures/walk-market-noon.jpg) | [Lanterns](captures/walk-market-dusk.jpg) | The paving and gate lead north. The evening light picks out the open doorway. |
| Tea house | [Tea service](captures/walk-tea-noon.jpg) | [Paper screens](captures/walk-tea-dusk.jpg) | The cups, low table and bench distinguish the room from the pottery. |
| Pottery | [Glazes](captures/walk-pottery-noon.jpg) | [Lamps](captures/walk-pottery-dusk.jpg) | The displays leave a central aisle. Both shops share the same timber shell and shelf spacing. |
| Inside the tea door | [Crossing](captures/walk-door-noon.jpg) | [Crossing](captures/walk-door-dusk.jpg) | The bridge frames the yard on the far bank. |
| Bridge | [Tower](captures/walk-bridge-noon.jpg) | [Tower](captures/walk-bridge-dusk.jpg) | The upper storeys separate from the trees, with a clear river corridor to the north. |
| East bank from bridge | [Houses](captures/walk-homes-noon.jpg) | [Houses](captures/walk-homes-dusk.jpg) | Upper windows and laundry identify the residential row. |
| Yard | [Ring](captures/walk-court-noon.jpg) | [Banners](captures/walk-court-dusk.jpg) | The chalk lines and fence establish a practice space. The approach from the bridge stays open. |
| Stair | [Ascent](captures/walk-stairs-noon.jpg) | [Ascent](captures/walk-stairs-dusk.jpg) | Red rails mark the climb behind the houses. |
| Roofs | [Courses](captures/walk-roofs-noon.jpg) | [Boards](captures/walk-roofs-dusk.jpg) | A common ridge height and two wood crossings define the route. The parallel tile ribs repeat visibly. |
| Middle roof | [Court](captures/walk-overlook-noon.jpg) | [Court](captures/walk-overlook-dusk.jpg) | The tower, bridge and yard can be read together. |

## Findings and corrections

- **Scale.** One unit is one metre. The 1.6 m eye sits above the bridge rail. Both built openings clear a 2 m wide passage to 2.1 m above the shop floor. The treads rise about 18 cm each. These are play dimensions for the original layout.
- **Collision.** An early side approach to the roof boards exceeded the 24 cm step limit. Lower timber steps now allow the walker to turn back onto the crossing. Tests cover rails, banks, closed fronts, furniture, eaves, reversal and all 2,806 head positions on a circuit. The head check uses each instance's local bounding box with a 10 cm margin. A separate door test checks the built frames and aisle clearance.
- **Sightlines.** Ray checks initially hit the east bank canopy on the line to the houses and a west bank tree on the diagonal down to the court. Repositioned and shortened the trees. Rechecked eight lines against the village geometry and repeated the walk. Aligned the visible sun with the walk lighting.
- **Repetition.** The initial curtained entrances shared the same round motif. Tea bowls and jar silhouettes now identify the two open shops. Added timber trim and inset screens to the blank inside faces at the entrances. The ten lots use four roof colours and three lattice densities. The three west-bank buildings share plaster and the same basic silhouette. They would benefit from more distinct frontage in a later pass.

## Frame intervals and memory

15 December 2026 · Windows 11 (10.0.26300) · Ryzen 5 4600H · GTX 1650 via ANGLE D3D11 · headless Chrome 158.0.8127.108 · 2560 × 1440 · Standard material · 2048² shadows.

Each measured walk had 2,806 frames. Times are in milliseconds. The budget is 16.67 ms and stalls are intervals above 33.34 ms. CPU submission and GPU elapsed time overlap. The table reports them independently.

| Walk | Light | Median | p95 | Max | CPU p95 | GPU p95 | Over budget | Stalls | Collected heap (bytes) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | noon | 8.3 | 8.5 | 9.2 | 2.4 | 6.527 | 0 | 0 | 6,850,284 |
| 2 | dusk | 8.3 | 8.5 | 9.7 | 2.6 | 6.689 | 0 | 0 | 6,875,756 |
| 3 | noon | 8.3 | 8.6 | 10 | 4.5 | 9.009 | 0 | 0 | 6,888,740 |
| 4 | dusk | 8.3 | 8.6 | 9.1 | 5 | 10.037 | 0 | 0 | 6,895,396 |

All four walks returned to the market with 49 active tiles, 70 geometries, four textures, 14 programs and 2,242,292 backing-store bytes, matching warmup. Chrome reported 6,841,792 heap bytes after warmup. The net change after four walks was 52.3 KiB. The cause of the small increase is unresolved. This is a short sample and does not establish long-term memory stability or VRAM usage.

The first pass before the sightline corrections also measured 8.5 ms frame p95 on all four walks. Compare the [original bridge framing](captures/walk-bridge-before.jpg) with the [revised bridge](captures/walk-bridge-noon.jpg) and the [original curtain](captures/village-lanterns.jpg) with the [tea bowl detail](captures/tea-sign.jpg).

The timed path excludes initial load, UI, light changes, shortcuts and input latency. It tests the bounded first-person walk. Jumps, falls and third-person camera clearance remain outside this milestone. No Mac or physical touch device was tested. Vite still warns about the size of the JavaScript bundle.
