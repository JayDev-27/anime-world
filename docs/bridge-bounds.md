# South bridge visibility

[Frame budget #6](https://github.com/JayDev-27/anime-world/issues/6) · [District plan](leaf-districts.md) · [Water study](river-detail.md)

Travel south from (91, −1) to (91, 35), then east to (109, 35) and back. Check north-facing approach, turn, deck and east bank at eye height 1.65 m. Compare frozen light and wind with 39b918d. Measure 320 frames per pass, forward, reverse and forward again. Also run the original keyboard route with the chase camera.

The main camera averaged 2,474,050 submitted triangles on the isolated path. Each reflection added about 2,670,089. Test tighter conservative batch bounds for both cameras without changing vertex attributes, shadow settings, material layers, water resolution, collision or LOD distances. Preserve the bounds for every geometry swap and wind margin. Compare PNGs and check outlying instances before shipping.

## Measurements · Chrome 159 on Apple M2 at 2560 × 1440 High

The broad phase sometimes accepted a whole group with no member in view. Test each surviving group's individual tree spheres against the current frustum until one intersects. Cache the union of possible LOD geometries with 0.5 m wind padding. This also works for the water mirror and shadow cameras.

The four original PNG pairs were byte-identical. Links open smaller JPEG previews. Counts are submitted triangles in the sampled frame.

| View | Original | Tree bounds |
| --- | ---: | ---: |
| [Approach](captures/bridge-bounds/approach.jpg) | 2,270,185 | 2,248,865 |
| [Turn](captures/bridge-bounds/turn.jpg) | 2,477,960 | 2,455,860 |
| [Deck](captures/bridge-bounds/deck.jpg) | 2,611,110 | 2,586,084 |
| [East](captures/bridge-bounds/east.jpg) | 2,031,190 | 2,005,898 |

The initial three-pass baseline measured 16.7 / 33.2 / 83.4 ms median, p95 and peak with 133 MiB final JS heap. System load rose sharply on the next two runs (66.7 / 166.7 / 583.4 and 50 / 83.3 / 133.4 ms, both 128 MiB). These are not controlled speed comparisons.

Alternating the original and revised frustum tests in one browser (original, revised, revised, original, 160 frames each, reversing direction after every leg) reduced mean main-view triangles from 2,479,845 to 2,346,917 and mirror triangles from 2,679,196 to 2,461,541. Median / p95 / peak went from 33.3 / 50.1 / 100.0 to 33.3 / 50.0 / 66.7 ms. Neither sample had frames over 100 ms. Final JS heap samples were 131 and 132 MiB. This demonstrates less submitted geometry, not sustained 60 FPS. Windows and physical phones untested.
