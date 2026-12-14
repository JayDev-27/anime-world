# Windcrest sprint verification

[Issue #9](https://github.com/JayDev-27/anime-world/issues/9) · [Streaming design](streaming.md) · [Per-trip Windows report](windows-terrain.json)

**Ten round trips, 140 crossings, zero mismatched edges.** The market-to-ridge route covered 4.013 km in game units. All 3,220 tile activations during the measured trips found prepared geometry. No measured frame exceeded 16.67 ms.

## Frame times · 14 December 2026

Windows 11 (10.0.26300), Ryzen 5 4600H, NVIDIA GeForce GTX 1650 via ANGLE D3D11, headless Chrome 158.0.8127.108, 2560 × 1440 drawing buffer, Standard village material, 2048² shadow map.

| Measured interval | Samples | Median (ms) | p95 (ms) | Max (ms) |
| --- | ---: | ---: | ---: | ---: |
| All frames | 13,240 | 8.30 | 8.60 | 10.80 |
| Frames crossing a tile boundary | 140 | 8.30 | 8.50 | 9.10 |
| CPU update and submission | 13,240 | 1.60 | 3.00 | 6.40 |
| GPU elapsed | 13,240 | 2.939 | 8.327 | 11.108 |

The frame interval includes browser scheduling and the crossing check. A stall is an interval above 33.34 ms. None occurred in the measured sample. CPU and GPU work overlap. Their times should be read separately.

## The two closest crossings

The trail briefly passes through tile (1, −5) before entering (2, −5). An early forecast jumped past that cell. The shorter second prediction let the streamer prepare those tiles before use. Both pairs below show a continuous dirt path and grass verge. The screenshots were taken outside the timing loop at the same light phase.

| Crossing on ascent | One sample before | One sample after |
| --- | --- | --- |
| Z = −128 m at 14.13 s | [Forest approach](captures/seam-5-before.jpg) | [Enter intermediate tile](captures/seam-5-after.jpg) |
| X = 64 m at 14.43 s | [Leave intermediate tile](captures/seam-6-before.jpg) | [Upper slope](captures/seam-6-after.jpg) |

On each crossing, the browser checked the 33 world-space samples on the two active edges for matching elevation, normal and colour. The Node suite checks the indexed boundary segments for all nine detail pairings on both axes. A separate test injects a 1 mm crack, an invalid normal and a missing neighbour to confirm detection.

## Retained resources

| At the market | Active tiles | Prepared tiles | Geometries | Textures | Programs | JS heap (bytes) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| After warmup | 49 | 0 | 66 | 4 | 14 | 5,466,028 |
| After trip 1 | 49 | 0 | 66 | 4 | 14 | 5,541,808 |
| After trip 5 | 49 | 0 | 66 | 4 | 14 | 5,617,760 |
| After trip 10 | 49 | 0 | 66 | 4 | 14 | 5,662,400 |

Including warmup, 3,613 tile groups were built and 3,564 released. The difference is exactly the 49 active tiles. Peak combined active and prepared residency was 93 groups. Chrome reported 2,096,948 backing-store bytes at each checkpoint.

The collected JS heap ended 196,372 bytes above warmup. Most of that increase occurred early, with an 11,324 byte net increase from trip six to ten. No tile or renderer resource accumulation was observed. These samples cannot rule out slower heap growth or establish VRAM usage.

## Independent repeat on the same laptop

A [fresh Chrome run](windows-terrain-repeat.json) covered another ten round trips. All 140 edge checks passed again, with no missed prefetches and no intervals over budget. Overall frame p95 was 8.60 ms and crossing p95 was 8.50 ms. CPU p95 was 3.20 ms and GPU p95 was 8.642 ms.

The repeat started at 5,467,252 heap bytes after warmup and ended at 5,665,648, a net increase of 198,396 bytes. The last four trips accounted for 7,524 bytes of that change. Geometry, texture, program and backing-store counts again stayed fixed at the market. The small heap increase is reproducible. Its cause is unresolved.

## Repeat the check

With Node 24 and Chrome installed, run `npm ci`, `npm run check` and `npm run verify:terrain`. The last command writes `terrain.json` and four 1440p JPEGs under `benchmarks/<timestamp>/`. It fails on a missed crossing, mismatched edge, synchronous tile miss during the sprint, unexpected active count or growth in renderer geometry or texture counts. Inspect the report for stalls and heap trends.

The production-built harness uses the scene's own trail renderer, one untimed round trip, then ten measured trips in the same page. It advances simulation by 1/30 s per animation callback, clamping the last step to the endpoint. The scripted camera moves at 10 m/s in simulation, with two seconds to turn at each end. Actual callback intervals use the wall clock. Between laps the harness drains GPU queries, requests garbage collection and samples Chrome's heap at the market.

The run excludes initial loading, slider jumps, the tour overlay and free movement. Headless measurements on this Windows machine do not verify Mac or other GPUs.
