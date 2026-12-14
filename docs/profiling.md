# Willowbend rendering baseline

[Issue #5](https://github.com/JayDev-27/anime-world/issues/5) · [Fixed views](route.md) · [Windows measurements](windows-profile.json)

## Reproduce

From a clean checkout with Node 24 and Google Chrome installed, run `npm ci`, then `npm run profile`. Keep the machine on the same power setting across runs. The command builds a separate production entry point in `benchmarks/build/`. It uses the same scene, route, camera, light and water as the tour. It excludes the UI and leaves the release bundle in `dist/` alone.

Each configuration gets a fresh headless Chrome page. Check the renderer string for software fallback before comparing machines. The script verifies the actual WebGL drawing buffer is 2560 × 1440 at device scale factor 1. After 90 warmup frames covering the path, it renders two laps of 900 frames each. The scene advances by 1/30 of a virtual second per animation callback so all devices sample identical positions. Elapsed wall time varies with the device.

The timestamped `results.json` under `benchmarks/` records nearest-rank median, p95 and maximum in milliseconds.

- **Frame** measures wall time between consecutive animation callbacks. This includes browser scheduling and can reflect refresh-rate limits. It does not measure display latency.
- **CPU** measures elapsed time in the scene update and draw submission, including any waits inside the renderer.
- **GPU** uses asynchronous WebGL 2 elapsed queries around the same render. Unsupported timers yield `null`. Disjoint, missing and invalid samples are dropped. Check the sample count. CPU and GPU work can overlap.
- **Stalls** count frame intervals above 33.34 ms. The report also counts frames above 16.67 ms and records geometry, texture and JS heap snapshots after warmup and each lap. Heap usage depends on garbage collection.

## Windows · 14 December 2026

Windows 11 (10.0.26300), Ryzen 5 4600H, GeForce GTX 1650, driver 32.0.16.2147, Chrome 158.0.8127.108 using ANGLE D3D11. The physical panel is 1920 × 1080 at 120 Hz. The benchmark used an offscreen 1440p buffer. Each cell is **median / p95 in ms** across 1,800 valid samples.

| Material | Shadow map | Frame | CPU | GPU | Frames over 16.67 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Standard | 2048² | 8.30 / 8.60 | 0.70 / 1.10 | 4.140 / 9.128 | 0 |
| Standard | 1024² | 8.30 / 8.60 | 0.70 / 1.00 | 3.708 / 8.655 | 0 |
| Lambert | 2048² | 8.30 / 8.50 | 0.70 / 1.00 | 6.599 / 9.707 | 0 |
| Lambert | 1024² | 8.30 / 8.50 | 0.70 / 1.00 | 6.851 / 9.415 | 0 |

Retain Standard with 2048² shadows for now. Halving the map width reduced Standard GPU p95 by 0.473 ms in this run with no change in frame p95. Lambert showed higher GPU p95 at both sizes. A single run in fixed order cannot separate those differences from changes in GPU clocks or background load.

There were no measured stalls. All four runs held 13 geometries and either four textures (Standard) or three (Lambert). Heap use fluctuated, ending at 7,154,588 bytes on the default setting. Two laps cannot establish long-term memory stability.

**Mac and high-end PC remain untested.** This result covers a bounded village scene without characters or gameplay. It cannot establish the full game's frame rate. Repeat the same command on the target machines and attach the renderer, JSON and matched captures to [#6](https://github.com/JayDev-27/anime-world/issues/6).
