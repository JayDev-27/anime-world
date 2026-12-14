# Willowbend · 1440p capture review

[Issue #6](https://github.com/JayDev-27/anime-world/issues/6) · [First run and method](profiling.md) · [Second run JSON](windows-capture-run.json) · 14 December 2026

## Windows results

On the same Windows 11 laptop, Chrome 158.0.8127.108 used the GeForce GTX 1650 (ANGLE D3D11) at 2560 × 1440 offscreen. Each row gives **median / p95 in milliseconds** over two laps and 1,800 samples per metric. The budget is 16.67 ms.

| Material | Shadow map | Frame | CPU submission | GPU | Max frame |
| --- | ---: | ---: | ---: | ---: | ---: |
| Standard | 2048² | 8.30 / 8.50 | 0.70 / 1.00 | 6.226 / 10.082 | 8.80 |
| Standard | 1024² | 8.30 / 8.60 | 0.60 / 0.90 | 6.906 / 9.365 | 9.90 |
| Lambert | 2048² | 8.30 / 8.60 | 0.70 / 1.00 | 6.918 / 9.882 | 9.50 |
| Lambert | 1024² | 8.30 / 8.60 | 0.60 / 0.90 | 7.127 / 9.465 | 10.20 |

Both runs stayed within budget on this machine. Frame p95 for the default changed from 8.60 to 8.50 ms. GPU p95 changed from 9.128 to 10.082 ms, enough to reverse the order of the materials at 2048². The smaller shadow map reduced GPU p95 for both materials in both runs. The frame interval stayed close to the 120 Hz refresh interval throughout.

The second run had no stalls over 33.34 ms. The default scene kept 13 geometries and four textures from warmup through lap two. Reported JS heap went from 6.32 MB to 7.97 MB to 7.26 MB. This test does not measure VRAM or cover a long play session.

## Matched views

The profiler now saves four JPEGs per configuration after timing finishes. It reuses the same renderer, camera clock and lighting. The selected frames below use Standard with a 2048² shadow map unless otherwise labelled.

| Time | Full-resolution capture | What to compare |
| --- | --- | --- |
| 5 s | [Street](captures/standard-2048-street.jpg) | Shadows stretch from the trees across the lane. The repeating shop modules still stand out. |
| 10 s | [Lanterns](captures/standard-2048-lanterns.jpg) · [1024² shadows](captures/standard-1024-lanterns.jpg) · [Lambert at 2048²](captures/lambert-2048-lanterns.jpg) | Check the awning shadow, lantern ribs and lattice against the pale plaster. The smaller map softens the shadow edges. |
| 17.5 s | [Between the crossing and tower](captures/standard-2048-crossing.jpg) | The camera clears the blossom canopy. The spire remains visible above the treeline. |
| 25 s | [Skyline](captures/standard-2048-skyline.jpg) | The river separates the roof rows and the bridge has a visible reflection. |

## Outstanding verification

A Mac and a high-end PC are still untested. On each target, run `npm ci` and `npm run profile` at this revision. Compare the four times above using the same settings. Include the hardware, OS, revision, Chrome version and the timestamped report with the captures. Flag missing GPU timer data explicitly. The cross-platform milestone remains open.
