# Renderer and interface review

22 December 2026 · Local review for [daylight #5](https://github.com/JayDev-27/anime-world/issues/5), [performance #6](https://github.com/JayDev-27/anime-world/issues/6), [camera #16](https://github.com/JayDev-27/anime-world/issues/16) and [opening #28](https://github.com/JayDev-27/anime-world/issues/28). See the [reference study and plan](realm-light.md), [Leaf notes](realm-light-01.md), [water notes](realm-light-02.md), [mountain notes](realm-light-03.md) and [controls](playing.md).

## Visual review

The files below are local captures of the game. The external studies stay in the ignored reference folder. The two ordinary travelers use the existing outfits and animation controls. The seated traveler on the bank follows the selected save. The UI uses original glyphs and wordmark styling. No source artwork from the studies ships.

| Scene | Desktop | Small screen or second view |
| --- | --- | --- |
| Opening | [Loading](captures/realm-light/launch/boot-909.jpg) · [Captions](captures/realm-light/launch/film-caption.jpg) | [Play or read](captures/realm-light/launch/film-options.jpg) · [Text version](captures/realm-light/launch/film-summary.jpg) |
| Meadow | [Alex](captures/realm-light/title.jpg) | [Anya](captures/realm-light/title-alternate.jpg) · [Portrait](captures/realm-light/title-mobile.jpg) |
| Traveler | [Menu](captures/realm-light/traveler-menu.jpg) · [Journal](captures/realm-light/journal.jpg) | [Portrait](captures/realm-light/traveler-mobile.jpg) |
| Crossings | [Six gates](captures/realm-light/destinations.jpg) | [Portal loading](captures/realm-light/gate-smith-load.jpg) |
| Story | [Dialogue](captures/realm-light/line-1.jpg) · [Log](captures/realm-light/dialogue-log.jpg) | [Portrait](captures/realm-light/dialogue-mobile.jpg) · [Landscape](captures/realm-light/dialogue-landscape.jpg) |
| Navigation | [Leaf map](captures/realm-light/map.jpg) | [Portrait](captures/realm-light/map-mobile.jpg) |
| Display | [Settings](captures/realm-light/settings.jpg) · [Photo mode](captures/realm-light/photo.jpg) | [Portrait](captures/realm-light/settings-mobile.jpg) |

[Neutral](captures/realm-light/neutral.jpg) keeps the red roofs and green foliage distinct in the skyline. [AgX](captures/realm-light/agx.jpg) compresses the bright roof highlights and [ACES](captures/realm-light/aces.jpg) lightens the plaster. These comparisons use the same camera, starting light and view. Neutral is the default. The grade follows tone mapping and precedes display encoding, spatial AA and fine grain.

## Browser verification

See the [selected check output](captures/realm-light/checks.txt) for build, movement, episode, lifetime, audio and pixel checks. The local machine is an Apple M2 MacBook Air with 16 GB. The production runs used headless Chrome 159.0.8154.113 with GPU acceleration. The WebGPU implementation uses Metal. The WebGL 2 path was checked both by forcing it with `backend=webgl2` and by making WebGPU unavailable before startup. The two interfaces share the same materials and post-processing. WebGPU computes contact particles into a storage buffer. WebGL evaluates the same motion in the vertex stage.

- The [native interface report](captures/realm-light/interface-webgpu.json) and [fallback report](captures/realm-light/interface-webgl2.json) cover 17 states each. The checks exercise keyboard focus, paging at enlarged dialogue sizes, map search, journal, gate restrictions, auto, skip, returning to the game, settings persistence and a 1440 × 810 PNG readback. The axe run covers its automated WCAG A and AA rules through 2.2. This does not establish full accessibility conformance. Physical phone testing, manual screen-reader testing and playtesting with disabled players remain open.
- The opening check exercises a 45.04-second film with 16 timed English cues, the reading alternative, replay, mute and failure recovery. The interrupted world-module test retries the load and checks the live frame behind the HUD.
- The episode route checked 49 lines, both encounters, the first ring, mission rewards and timed form expiry after reload. The motion suite exercised steering, jumping, a roof edge and touch travel. The crossing check returned through the six destinations with the selected traveler. No save data from a live browser profile was used.
- The shelf check covered four approaches, a close pass, camera recovery, the trip over the ridge and the return. The two runs sampled 788 WebGL 2 and 787 WebGPU frames. Collision coverage is route-specific.
- A development build used weak references and forced collection after ten in-page transfers. All ten departed renderers became collectible. The last visit reported 85 MB JS heap and 132 MB of backing storage. This is a separate test from the production timings.

## Measuring performance

The browser harness checks the backend and actual drawing buffer on every visit. It records one browser timeline timestamp per submitted composition and excludes loading and screenshot readback from the warm interval. The first visible second, route loading time, submitted geometry, compute work, camera travel and memory are recorded separately. A stationary camera, a moving camera and a cold crossing are different tests. Browser frame timestamps cannot measure display scan-out. The GPU total is Three's tracked resource estimate. JS heap, backing storage and that estimate may overlap.

The 1080p requirement is 33.33 ms per frame on Ultra. The project stretch target at 1440p is 16.67 ms. Neither is a general performance guarantee. This laptop ran on battery with other applications active. Its power settings and other applications were left alone.

Early changes to the renderer, geometry and light make the following historical results unsuitable for a final-build claim. A [lighter-load pass](captures/realm-light/trim-headroom.json) averaged 54.24 FPS at the gate and 34.32 in the forest. A [low-power run](captures/realm-light/stable-trim.json) averaged 14.76 and 10.67 at the same locations. The [daylight pass](captures/realm-light/daylight-pilot.json) averaged 42.38 and 23.83 respectively.

### Integrated scene before the visibility revision

[Production sample](captures/realm-light/explore-integrated.json) · Native WebGPU, 1920 × 1080 Ultra, five seconds per view. Low Power Mode was off. The one-minute load average ranged from 11.45 to 17.57 across the samples. The forest, portal, Water Seven, Swordsmith Village, dunes and street samples include movement. The river and skyline cameras are fixed.

| View | FPS | Worst 1 s | Median ms | p95 ms | Max ms | >50.1 ms | JS after GC, MB | GPU, MB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Forest road](captures/realm-light/explore-integrated-forest.jpg) | 19.6 | 14.29 | 50 | 83.4 | 116.6 | 35 | 42.27 | 199.02 |
| [Gate](captures/realm-light/explore-integrated-landing.jpg) | 24.12 | 22 | 33.4 | 50.1 | 83.4 | 10 | 45.11 | 207.56 |
| [River](captures/realm-light/explore-integrated-canal.jpg) | 24.15 | 22.62 | 33.4 | 50.1 | 100 | 8 | 44.26 | 207.7 |
| [Water Seven](captures/realm-light/explore-integrated-canals.jpg) | 35.41 | 32.46 | 33.3 | 33.4 | 50.1 | 3 | 44 | 268.18 |
| [Swordsmith](captures/realm-light/explore-integrated-village.jpg) | 18.81 | 15.48 | 50 | 83.3 | 100 | 36 | 69.1 | 192.79 |
| [Dunes](captures/realm-light/explore-integrated-dunes.jpg) | 46.65 | 33 | 16.7 | 33.4 | 50.1 | 1 | 31.64 | 232.35 |
| [Skyline](captures/realm-light/explore-integrated-skyline.jpg) | 38.07 | 34 | 33.3 | 33.4 | 33.4 | 0 | 41.63 | 211.55 |
| [Street](captures/realm-light/explore-integrated-street.jpg) | 25.69 | 19.67 | 33.4 | 50.1 | 100 | 17 | 44.52 | 220.68 |

### Visibility and repeated-frame checks

The original paired screenshots reused a graded image within one animation frame on Ultra. That invalidated the earliest claim of identical water pixels. The revised checks use the r188 render-frame API with zero elapsed simulation time. Rotating the lens must change more than 5% of the measured green samples. The test reports the first comparison. If there is any difference above one code value, it captures two more pairs at the same moment. Each channel's median must match within one code value at **every** pixel. A unit test deliberately removes one pixel to verify that this catches a repeatable discrepancy.

The native rendering experiment at 1920 × 1080 exposed edge instability when changing the count and order of opaque trunks and canopy clusters. Enabling sample coverage consistently across the opaque batches and ground preserved the visible edges at the tested forest angles. Fully opaque surfaces write every covered sample. The WebGPU descriptor enables alpha-to-coverage only on multisampled targets. The folded leaf mask, distant silhouettes and wind remain intact. Instance data for reflections and shadow draws is restored in a finalizer. See the [r188 multisample setup](https://github.com/mrdoob/three.js/blob/r188/src/renderers/webgpu/utils/WebGPUPipelineUtils.js) and [render frame API](https://github.com/mrdoob/three.js/blob/r188/src/renderers/common/Renderer.js).

The final WebGPU and WebGL 2 runs each passed five 2560 × 1440 gate angles on High and five 1440 × 810 river angles on Ultra. The largest gate difference on WebGPU was one code value. All other pairs agreed exactly on their first comparison. The water scissor retained 49.6% to 67.6% of the original target area while keeping the original resolution and updates on camera turns. The gate and river tests include a deliberate camera turn to check that the result actually updates.

### Forest and approach after instance culling

The [1920 × 1080 Ultra pass](captures/realm-light/batch-coverage.json) tested four seconds per view on WebGPU. The forest road's straight-ahead comparison submitted 3,674,358 triangles in place of 5,871,370. At the gate the front view dropped from 6,028,886 to 1,267,726. These are fixed-angle counts recorded separately from the timings. The machine load and path over time differed between runs, so the frame rates cannot isolate the benefit of the change.

| View | FPS | Worst 1 s | Median ms | p95 ms | Max ms | >50.1 ms | JS after GC, MB | GPU, MB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Forest road | 25.75 | 20.32 | 33.4 | 50.1 | 66.6 | 8 | 43.19 | 200.25 |
| Gate | 36.25 | 26 | 33.3 | 33.4 | 183.3 | 1 | 45.65 | 210.65 |
| Street | 26.67 | 22.62 | 33.3 | 50.1 | 116.7 | 9 | 45.28 | 223.1 |
| River | 26.11 | 23.23 | 33.4 | 50.1 | 83.4 | 7 | 45.06 | 208.31 |

### Two trips through all six gates

[Production capture](captures/realm-light/portals-1080.json) · Chrome 159.0.8154.113, Apple M2 Metal, WebGPU, 1920 × 1080 Ultra at 100% scale, four seconds per visit. Low Power Mode was off. The one-minute load average ranged from 23.34 to 46.14. One street launch and twelve in-page transfers completed without a browser error or warning. Travel ranged from 3.83 to 8.35 m per visit. The first visible scene took 7.48 s from launch. Transfers took 5.15 to 9.71 s including loading and preparation. These are local headless timings on a busy laptop.

| View | FPS | Worst 1 s | Median ms | p95 ms | Max ms | >50.1 ms | JS after GC, MB | GPU, MB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Street](captures/realm-light/portals-1080-street.jpg) 1 | 15.83 | 12 | 66.7 | 100.1 | 166.7 | 70 | 46.31 | 223.27 |
| [Water Seven](captures/realm-light/portals-1080-water.jpg) 1 | 23.59 | 21 | 33.4 | 66.7 | 66.8 | 26 | 51 | 284.87 |
| [Swordsmith](captures/realm-light/portals-1080-swordsmith.jpg) 1 | 30 | 30 | 33.3 | 33.4 | 33.4 | 0 | 73.98 | 160.52 |
| [Hidden Sand](captures/realm-light/portals-1080-sand.jpg) 1 | 30 | 30 | 33.3 | 33.4 | 33.5 | 0 | 39.68 | 158.94 |
| [Enies](captures/realm-light/portals-1080-enies.jpg) 1 | 15.6 | 15 | 66.7 | 66.7 | 66.8 | 60 | 58.51 | 220.9 |
| [Open sea](captures/realm-light/portals-1080-ocean.jpg) 1 | 30 | 30 | 33.3 | 33.4 | 33.4 | 0 | 48.99 | 176 |
| [Leaf](captures/realm-light/portals-1080-leaf.jpg) 1 | 29.04 | 27 | 33.3 | 33.4 | 66.7 | 4 | 56.68 | 210.67 |
| [Water Seven](captures/realm-light/portals-1080-water.jpg) 2 | 20.77 | 16.45 | 33.4 | 66.7 | 66.7 | 40 | 58.38 | 285.41 |
| [Swordsmith](captures/realm-light/portals-1080-swordsmith.jpg) 2 | 30 | 30 | 33.3 | 33.4 | 33.5 | 0 | 78.14 | 160.52 |
| [Hidden Sand](captures/realm-light/portals-1080-sand.jpg) 2 | 30 | 30 | 33.3 | 33.4 | 33.5 | 0 | 42.17 | 158.94 |
| [Enies](captures/realm-light/portals-1080-enies.jpg) 2 | 14.17 | 13.33 | 66.7 | 100 | 100.1 | 60 | 60.59 | 220.9 |
| [Open sea](captures/realm-light/portals-1080-ocean.jpg) 2 | 30 | 30 | 33.3 | 33.4 | 33.4 | 0 | 50.51 | 176 |
| [Leaf](captures/realm-light/portals-1080-leaf.jpg) 2 | 28.91 | 25.58 | 33.3 | 33.5 | 66.7 | 4 | 57.51 | 210.7 |

Seven of the 13 samples missed 30 FPS in at least one rolling second. Enies reached 1,103 draw calls and 4.41 million triangles across the passes on its second visit. The initial street had a visible 166.7 ms gap. The slowest Enies window reached 13.33 FPS. At the final Leaf gate JS heap after collection was 57.51 MB, up 0.83 MB from the previous arrival. Backing storage was 126.61 MB, up 0.02 MB. Three tracked 210.70 MB, up 0.03 MB. Two trips cannot establish long-session stability.

### Ultra at 1440p

[Production capture](captures/realm-light/ultra-1440.json) · Native WebGPU at 2560 × 1440, three seconds per moving view. None of these scenes met the 16.67 ms stretch target. These are direct starts, including the city bridge at Water Seven. That camera differs from Dock One on the portal route.

| View | FPS | Worst 1 s | Median ms | p95 ms | Max ms | >50.1 ms | JS after GC, MB | GPU, MB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gate](captures/realm-light/ultra-1440-landing.jpg) | 24.19 | 21 | 33.3 | 66.7 | 66.7 | 18 | 45.45 | 258.49 |
| [Forest road](captures/realm-light/ultra-1440-forest.jpg) | 18.2 | 15.74 | 50 | 66.8 | 66.8 | 20 | 43.39 | 248.34 |
| [Water Seven](captures/realm-light/ultra-1440-canals.jpg) | 26.92 | 23 | 33.3 | 66.7 | 66.8 | 9 | 42.94 | 316.29 |

### Forced WebGL 2 at 1080p

[Production capture](captures/realm-light/fallback-1080.json) · Chrome on Apple M2 via ANGLE Metal, Ultra, 1920 × 1080. Three seconds per moving view. Each tested frame used the vertex implementation of the contact effects. No browser error or warning was recorded.

| View | FPS | Worst 1 s | Median ms | p95 ms | Max ms | >50 ms | JS after GC, MB | GPU, MB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gate](captures/realm-light/fallback-1080-landing.jpg) | 24.87 | 22 | 33.4 | 66.7 | 66.7 | 16 | 47.29 | 210.31 |
| [Forest road](captures/realm-light/fallback-1080-forest.jpg) | 16.19 | 14.52 | 66.6 | 83.3 | 83.4 | 38 | 45.14 | 200.17 |
| [Water Seven](captures/realm-light/fallback-1080-canals.jpg) | 20.7 | 16 | 33.4 | 83.3 | 133.4 | 43 | 45.4 | 273.82 |

