# Infinity Castle review

Built and checked on 24 December 2026 against the [study](infinity-castle-study.md) and [plan](infinity-castle-plan.md). Walk into the torn banner in the ruined hall near Wisteria Hollow, or open `?realm=infinity-castle`.

![The Lotus Temple across its pond](captures/infinity-castle/lotus.jpg)

| Place | What stands there | Capture |
| --- | --- | --- |
| Threshold Room | Tatami, screen walls, the red gate back to the forest | [View](captures/infinity-castle/threshold.jpg) |
| Hall of Pillars | Dark columns lit blue and orange, nested doorways up the stair | [View](captures/infinity-castle/pillars.jpg) |
| Lantern Cube Hall | Ranks of lantern boxes overhead and around | [View](captures/infinity-castle/lanterns.jpg) |
| Lotus Pond Pier | Red twin-tower palace on stilts, blazing crimson stair, lotus pond and reflections | [View](captures/infinity-castle/lotus.jpg) |
| Doma's Lotus Hall | Walkable 44 × 44 m arena, crimson pillars, frost crystals, lotus throne & mandala halo | [View](captures/infinity-castle/doma-interior.jpg) |
| Crimson Hall | Red posts and walls, square ceiling lamps and hanging lanterns | [View](captures/infinity-castle/crimson.jpg) |
| Lattice Bridge | Tall fences, overhead cross-beams and post lanterns | [View](captures/infinity-castle/bridge.jpg) |
| Stacked Court | A ring of lit storeys round a tower | [View](captures/infinity-castle/court.jpg) |
| Open Deck | Wide boards under glowing hanging lamps | [View](captures/infinity-castle/deck.jpg) |
| Biwa Chamber | Curved roof, screen walls, the biwa, coffers and crimson runner | [View](captures/infinity-castle/biwa.jpg) |
| Endless Corridor | Equal bays with floor lamps, no end | [View](captures/infinity-castle/corridor.jpg) |

Also: [Doma's staircase](captures/infinity-castle/doma-stair.jpg), the [lotus pond close-up](captures/infinity-castle/lotus-pond.jpg), the [throne dais](captures/infinity-castle/doma-dais.jpg), the [side pillars and crystals](captures/infinity-castle/doma-side.jpg), the [portal view back east](captures/infinity-castle/doma-exit.jpg), the [ruin in the forest](captures/infinity-castle/ruin.jpg), the [atlas](captures/infinity-castle/map.jpg) and a [phone](captures/infinity-castle/phone.jpg). Nine name boards in Japanese mark the rooms.

## What works

Walk every deck — including crossing the stilted lotus bridge, climbing the crimson staircase under the *shimenawa* gate, and entering Doma's 44 × 44 m Lotus Hall (`Rengeden`) and walking back out — ride the drifting and rising rooms, fall and be set back, open the atlas and travel, and change view with V. The banner leads in and the red gate leads back to it.

`test/infinity-castle.test.js` checks the plan (12/12 passing): routes (including `doma` both ways), rails, ramps (`axis: 'x'` and `'z'`), rides, the lens, hanging lanterns, the pond and the corridor. `node scripts/verify-infinity-castle.mjs` plays it in nine parts (including climbing `domaStair` up and back down and three round trips that check memory) and passed with zero errors. `npm run check` passes cleanly (`typecheck`, `eslint .`, unit tests, `vite build`).

## Faults found and fixed

- Wood and straw looked purple. The shared lens added skylight and blue ink lines indoors.
- The forest valley and the atlas failed to open after the rebuild.
- The lens could pass behind screens, and stopped dead at the low dais.
- Floors flickered where a bridge met a deck.
- An ember drifting into the lens filled it.
- Lanterns stood inside two side bridges, and the drifting room rose through the pond.
- Only three of nine moving halls appeared.
- The castle had become the valley gate's default stop.
- Doma's Temple exterior was washed out with bright orange roof tint and floating sky windows behind its spires. Fixed dual-tone crimson/icy-cyan `lacquered()` shader, cleared western sky, and rebuilt the twin 4-tier pagoda silhouette over the bioluminescent jade-emerald lotus pond.
- Doma's Lotus Hall had no walkable interior. Added `lotusWalk`, `domaStair`, and the 44 × 44 m `doma` arena with `domaColumns`, `domaDais`, arched gold-trimmed *katōmado* lotus throne, animated `mandala()` halo, translucent `crystal()` ice-lotus shards, mezzanine balconies, *koshi-ita* wainscoting, *tokyō* bracket capitals, inlaid octagonal duel ring, and hanging chandeliers.
- `domaStair` pitch sign was inverted (`-Math.sign(run)` instead of `Math.sign(run)`), tilting the stair downward toward the hall. Fixed pitch, added glowing riser uplights and pond pilings.
- Twin pagoda lower roofs (`z ± 30`) clipped inside `domaHall` walls (`z ± 22`), and mid-level `hisashi` eaves poked into the portal posts. Widened towers to `z ± 36.5` (with connecting wing galleries), narrowed/shifted `hisashi` eaves to `z ± 14.8`, shifted the *shimenawa* portal to `x = -151.5`, and mounted `蓮華殿` above the rope on the transom header.
- Replaced flat green lily pads with radial-veined `lilyPad()`, separated warm stair reflections from jade water to eliminate magenta overlap, tightened `tide` fade west so Stacked Court stays moody amber, softened Crimson Hall ceiling halos, brightened Open Deck lanterns, and moved the `Lattice Bridge` atlas label clear of marker `08`.

- Lotus Pond (`nodes.pond`) and Demon Slayer valley river / Mistwater Springs (`mountainRunoff`) upgraded from painted shader approximations to real HDR oblique-clipped planar reflections (`mirrorLens` + `waterView`, `HalfFloatType`, 5-tap filtered UV distortion, Schlick Fresnel, analytic rotated wave normals).
- `lotus` reflection pass culls non-reflecting distant rooms (`corridor`, `library`, `garden`, `pattern`, `stairs in the void`, `far lamps`). `mountainRunoff` gates reflection strictly to the active flat water plane (`y = -0.44` river for `z <= 50` or `y = -0.36` hot spring pool) and bends reflections physically with swimming wake & raindrop ripples.

## Frame times

Headless Chrome, WebGPU, 2560 × 1440, Apple M2 (dev server). Milliseconds as mean / median / p95 / worst.

| View | Timing (ms) | Draws | Triangles |
| --- | --- | --- | --- |
| Lotus Pond Pier (`lotus-1440p`, live planar reflection) | 32.4 / 33.3 / 50.0 / 50.1 | 92 | 1.02 M |
| Lotus Pond Angle (`lotus-pond-1440p`, live planar reflection) | 30.7 / 33.3 / 33.4 / 50.1 | 92 | 1.02 M |
| Doma Staircase (`doma-stair-1440p`, pre-planar baseline) | 16.7 / 16.7 / 16.8 / 16.8 | 81 | 0.88 M |
| Doma's Lotus Hall (`doma-interior-1440p`, pond culled) | 16.7 / 16.7 / 16.7 / 16.8 | 75 | 0.77 M |
| Doma Portal East (`doma-exit-1440p`, pond culled) | 17.0 / 16.7 / 16.8 / 33.4 | 183 | 1.58 M |
| Demon Slayer River (`river-bank-1440p`, live planar reflection) | 41.0 / 33.4 / 50.1 / 66.6 | 297 | 2.08 M |
| Mistwater Springs (`spring-1440p`, live planar reflection) | 35.4 / 33.3 / 50.0 / 50.1 | 416 | 2.29 M |

`verify-infinity-castle.mjs` 1440p gallery pass: `gallery` median 16.7 / p95 16.8 ms, `gate` median 16.7 / p95 33.3 ms, `loom` median 16.7 / p95 16.8 ms, `garden` median 16.7 / p95 16.7 ms.

Over three round trips between the ruin and the castle, memory stayed flat: 50–53 MB heap (193 MB backing) in the castle and 82–85 MB heap (203–204 MB backing) in the valley, with one renderer alive at a time.

## Known limits

- The far city, outer wing galleries, upper pagoda tiers and moving halls are scenery. Walkable decks include the main halls, bridges, and Doma's 44 × 44 m Lotus Hall arena.
- Live HDR planar reflections are active on Doma's Lotus Pond, the flat Demon Slayer valley river (`z <= 50`), and Mistwater Springs; lamp streaks on wooden floors remain shader-based, and upstream tilted mountain runoff (`z > 50`) uses procedural canopy/sky reflection.
- Live planar reflections currently run ~31–33 ms median at 2560 × 1440 on Apple M2 (above the 16.67 ms target), while views that cull the pond (e.g., Doma's interior) stayed at 16.7 ms median before this water change and were not re-timed after.
- There are no residents or Doma boss combat AI inside the castle yet (per `realm-rules.md` exception).
- There is no biwa music. Sound is the shared footsteps and attacks.
- The WebGL fallback, production bundle frame times, physical phones, Windows machines and other GPUs were not measured in this pass.
