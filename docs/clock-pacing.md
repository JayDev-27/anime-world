# World Clock frame pacing

29 December 2026 · [Daylight #5](https://github.com/JayDev-27/anime-world/issues/5) · [Frame budget #6](https://github.com/JayDev-27/anime-world/issues/6) · [Clock interaction study](world-clock.md)

## Plan

Use each authored arrival camera at the 19 realm gates and the nine expedition starts. Use Auto at a 2560 × 1440 drawing buffer with scale 1. Keep the authored distance, foliage, shadow resolution, multisampling, postprocessing, moving characters and atmosphere. The goal is a new image every 16.67 ms through sunset and dawn.

1. Compare normal play with a wait until midnight and a wait back to noon. Open the Traveler menu with Shift + Backquote, select the clock with Up and Enter, click the dial and confirm. Check the actual light phases, startup hour, buffer size, errors and return to play.
2. Record presentation intervals from the game’s completed render events. A menu intentionally holds one frame. Report first submission latency and frames after the wait separately. Compare CPU and GPU work on a separate instrumented run. GPU timestamps measure rendering work and cannot establish display cadence by themselves.
3. Check the village gate along the avenue, across the wall and into the forest with matched cameras, sun angles and a fixed wind phase. A light refresh must include off-camera casters. Verify that a turn, water reflection, return trip or interrupted render restores the full view.
4. Check shadow edges, leaf shapes, sky detail, grading and the traveler at full size. Retain the same material layers, traversal, collision, clock duration and camera paths. Run the tests again on the release bundle.

## Reproduction

Run a production preview and set `ORIGIN` to its URL. Run `node scripts/verify-clock-pacing.mjs --shots --strict` with Chrome installed. Use `TEST_BROWSER` for a specific Chromium executable, `REALMS=leaf,solo,bleach-outer` for a subset, `LAPS=2` for repeated cycles or `--gl` for the fallback. Set `SHOTS` to choose the output folder. The default report and optional screenshots go under ignored `references/clock-pacing/`.

The report retains every transition interval. The strict check permits 0.2 ms of timestamp rounding around a 60 Hz refresh. One missed refresh fails the route even when the median and 95th percentile are within budget. The script also fails on errors, missing transitions, a lower drawing buffer or an unexpected renderer.

## Village daylight

A moving sun formerly disabled all camera occlusion for the village. The camera can continue to use its compact instance buffers if the renderer restores the original buffers when the directional shadow camera starts and reinstates the view immediately afterwards. During a single-view wait, the light also excludes static cells beyond the frustum extended towards the sun. This volume includes samples along atmospheric rays. Padding covers the PCF footprint, depth bias and small lens changes. A different camera or water mirror can force the full map back.

In the Vite development server run `VALLEY=http://127.0.0.1:5174/ node scripts/verify-leaf-sightline.mjs --clock` and repeat with `BACKEND=webgl2`. The test freezes wind, camera and time during each pair and requires a visibly different turned view after the comparison. On 29 December, Chrome 160.0.8195.19 on Apple M2 gave identical pixel values for every pair in both backends. Counts below include all WebGPU passes at 2560 × 1440.

| Yaw offset, radians | Dusk / darkness | Full triangles | Screened triangles |
| ---: | ---: | ---: | ---: |
| 0 | 0 / 0 | 21,572,689 | 11,762,527 |
| 0.60 | 0.43 / 0 | 20,158,657 | 16,066,145 |
| −0.65 | 1 / 0.32 | 21,867,185 | 14,126,019 |
| 1.37 | 0.34 / 0.91 | 19,816,941 | 7,339,299 |
| 3.08 | 0 / 1 | 20,910,445 | 6,953,929 |

Separate WebGPU instrumentation timed a draw from simulation to submission on the CPU and from the first to last pass on the GPU. On the entrance view, the median shadow pass fell from 18.22 to 10.75 ms on the way to midnight. Total GPU p95 went from 41.35 to 37.22 ms, CPU p95 from 18.8 to 23.9 ms. The morning GPU p95 fell from 41.81 to 36.37 ms. The additional CPU cost includes visibility checks. These GPU times include overlapping passes. Individual pass timings cannot be added. The village remains above the 16.67 ms target. Windows and real phones are untested.

## Production replay on 29 December 2026

Release 0396dc0 on the Apple M2 in Chrome for Testing 160.0.8195.19, WebGPU, Auto, 2560 × 1440. One full night and morning pair per stop. Every clock control and phase assertion passed. Six stops kept all sampled frames and the first five frames after each wait within a refresh interval. The strict frame budget check failed on the other 22. Power briefly switched to battery at the outer Swordsmith, Clover and Bleach stops. The machine was on mains at all other stops when visits began. Low power mode was off. The local raw samples are in `references/clock-production-ac/report.json`.

| Stop | Night FPS | Day FPS | Night median / p95 ms | Day median / p95 ms | Worst ms | Missed vsyncs¹ | JS heap MB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| leaf | 34.29 | 34.37 | 33.3 / 33.5 | 33.3 / 50 | 83.4 | 85 | 80 |
| ocean | 60.01 | 60 | 16.7 / 16.8 | 16.7 / 16.7 | 16.8 | 0 | 70 |
| water | 60 | 60 | 16.7 / 16.7 | 16.7 / 16.7 | 16.8 | 0 | 122 |
| sand | 60 | 60 | 16.7 / 16.7 | 16.7 / 16.7 | 16.8 | 0 | 50 |
| swordsmith | 35.88 | 33.79 | 33.3 / 33.4 | 33.3 / 33.4 | 50 | 95 | 105 |
| clover | 39.41 | 38.24 | 33.2 / 33.4 | 33.3 / 33.4 | 33.4 | 79 | 72 |
| bleach | 43.37 | 45.15 | 16.7 / 33.4 | 16.7 / 33.4 | 33.4 | 58 | 57 |
| jjk | 59.3 | 55.89 | 16.7 / 16.8 | 16.7 / 33.3 | 33.4 | 10 | 45 |
| solo | 40.19 | 44.12 | 16.8 / 33.4 | 16.7 / 33.4 | 33.4 | 66 | 49 |
| chainsaw | 50.1 | 49.41 | 16.7 / 33.4 | 16.7 / 33.4 | 33.4 | 37 | 34 |
| dragon | 59.41 | 52.94 | 16.7 / 16.8 | 16.7 / 33.3 | 33.4 | 15 | 38 |
| titan | 48.83 | 45.75 | 16.7 / 33.4 | 16.7 / 33.4 | 33.4 | 47 | 88 |
| ghoul | 50.5 | 48.24 | 16.7 / 33.3 | 16.7 / 33.4 | 33.4 | 39 | 52 |
| alchemy | 60 | 58.22 | 16.7 / 16.7 | 16.7 / 16.8 | 33.4 | 4 | 40 |
| tempest | 51.76 | 51.68 | 16.7 / 33.4 | 16.7 / 33.3 | 33.4 | 30 | 33 |
| frieren | 55.25 | 54.06 | 16.7 / 33.3 | 16.7 / 33.3 | 33.4 | 21 | 72 |
| academy | 52.43 | 51.69 | 16.7 / 33.4 | 16.7 / 33.4 | 33.4 | 30 | 60 |
| castle | 58.24 | 51.68 | 16.7 / 16.8 | 16.7 / 33.3 | 33.4 | 19 | 55 |
| enies | 40 | 38.83 | 16.8 / 33.4 | 33.2 / 33.4 | 33.4 | 82 | 144 |
| leaf-outer | 60 | 60 | 16.7 / 16.8 | 16.7 / 16.7 | 16.8 | 0 | 74 |
| water-outer | 47.06 | 43.53 | 16.7 / 33.4 | 16.7 / 33.4 | 33.4 | 55 | 43 |
| swordsmith-outer | 50.59 | 47.53 | 16.7 / 33.4 | 16.7 / 33.4 | 33.4 | 41 | 47 |
| clover-outer | 55.3 | 52.28 | 16.7 / 33.3 | 16.7 / 33.3 | 33.4 | 24 | 61 |
| bleach-outer | 59.42 | 60 | 16.7 / 16.8 | 16.7 / 16.8 | 33.3 | 1 | 50 |
| jjk-outer | 59.42 | 60 | 16.7 / 16.8 | 16.7 / 16.7 | 33.3 | 1 | 32 |
| solo-outer | 60 | 60 | 16.7 / 16.8 | 16.7 / 16.7 | 16.8 | 0 | 61 |
| dragon-outer | 60 | 60 | 16.7 / 16.7 | 16.7 / 16.7 | 16.8 | 0 | 58 |
| titan-outer | 60 | 58.81 | 16.7 / 16.7 | 16.7 / 16.8 | 33.4 | 3 | 45 |

¹ Counts intervals over the budget, including both resumptions. One long frame counts once. FPS and percentiles apply to the transitions only. Heap samples are per visit and exclude textures and other GPU allocations.
