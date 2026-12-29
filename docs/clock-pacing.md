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
