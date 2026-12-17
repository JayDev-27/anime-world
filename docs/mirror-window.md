# Middle bridge reflection visibility

[Frame budget #6](https://github.com/JayDev-27/anime-world/issues/6) · [Water study](river-detail.md) · [Offscreen baseline](water-visibility.md)

Follow the police district from (148, −70) to (126, −38), then move from (110, −37) down the east bank to (110, −1) and across to (92, −1). Check the river on both sides, a centered deck view, ripple margins and restoration after a mirror pass. Keep the 640 × 360 target, camera, lighting, water shader, walk height and refresh interval unchanged. Test the reflected sampling region before submitting static scenery. Compare matching High frames and the full keyboard route.

## Chrome 159 on Apple M2 · 2560 × 1440 High

If only one channel is visible and its entire wave envelope lies on one side of the mirror's centerline, keep that half plus a margin for distortion and filtering. Use the full mirror on the deck. A new splash widens the sample region immediately. Restore visibility and the old target even when rendering fails.

Original and revised frozen PNGs matched byte for byte with fresh reflections on every view. Reduced previews show [police HQ](captures/middle/police.jpg), [east bank](captures/middle/east.jpg), [deck](captures/middle/middle.jpg) and [west bank](captures/middle/west.jpg).

Isolated bridge timing varied from 33.3 ms median before to 100.1 ms in an early culling trial. Even the police leg without reflections slowed from 16.7 to 50 ms. To compare under similar load, alternate the mirror optimization in one browser, then reverse the order. Each row below covers four 80-frame crossings per mode. The baseline disables the window in the same build. Timing includes instrumentation. JS submission time is not GPU execution time.

| Order | Mean mirror triangles before → after | Calls | Mean mirror submission ms | Median / p95 / peak ms | Over 100 ms | Last heap MiB |
| --- | --- | --- | --- | --- | --- | --- |
| Original first | 2,249,064 → 2,107,261 | 300 → 262 | 4.5 → 4.1 | 33.4 / 66.6 / 66.8 → 49.9 / 50.1 / 116.7 | 0 → 1 | 152 → 139 |
| Revised first | 2,236,357 → 2,113,726 | 295 → 265 | 4.9 → 4.0 | 50 / 66.7 / 83.4 → 49.9 / 66.5 / 83.3 | 0 → 0 | 140 → 128 |

The reduction in mirror work repeated. Timing was mixed and the 16.67 ms goal remains open. Windows and physical phones untested.
