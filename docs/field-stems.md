# Training Ground 3 branch visibility

[Budget #6](https://github.com/JayDev-27/anime-world/issues/6) · [Tree study](forest-study.md) · [Cameras](water-visibility.md)

Sample the approach from (−96, 1.65, 16) toward (−150, 1.65, 27), facing west and north twice at 96 frames per leg. The 72 m batches of tapered stems averaged 481,779 triangles in 14 draws across these views. Compare smaller trunk batches while retaining positions, bark, curves, shadows, wind, collision and every LOD distance. Check the four frozen views, submitted triangles, draw counts and keyboard traversal.

## Results · Chrome 159 · Apple M2 · 2560 × 1440 High

A global 24 m split lowered submitted branch geometry but raised draw counts by 117 looking west across town. Restricting it to four original cells saved only 20,924 branch triangles per sample for roughly seven extra calls. Retain the old grouping and test the world-space box enclosing every rotated limb after the sphere passes. The bark shader changes shading only. No additional draws or per-frame allocations are needed.

The box test reduced the mean stem count from 481,779 to 422,031 triangles and about 14 to 12 draws on the moving approach. The four frozen PNGs matched byte for byte. Links open the corresponding JPEG previews.

| View | Whole frame triangles before → after | Calls before → after |
| --- | ---: | ---: |
| [Field](captures/visibility/field.jpg) | 1,870,415 → 1,853,775 | 281 → 277 |
| [Approach](captures/visibility/lane.jpg) | 1,209,323 → 1,199,211 | 261 → 258 |
| [Bridge deck](captures/visibility/deck.jpg) | 2,502,884 → 2,472,932 | 365 → 360 |
| [West from river](captures/visibility/away.jpg) | 6,113,735 → 5,826,247 | 1,033 → 1,029 |

Isolated samples varied from 16.7 ms baseline median to 33.4 ms after, so we repeated in one Chrome session. Each pair ran west then north, with bounds disabled, enabled twice, then disabled. 192 frames per direction per implementation. Times include the profiling instrumentation. No paired interval exceeded 100 ms.

| View | Original median / p95 / max ms | Box median / p95 / max ms | Last JS heap MiB before → after |
| --- | --- | --- | --- |
| West | 49.9 / 66.7 / 83.4 | 50 / 66.6 / 66.7 | 119 → 120 |
| North | 49.9 / 66.7 / 66.8 | 33.4 / 50 / 66.7 | 119 → 131 |

Frame time remains load-sensitive. The previously observed 300 ms stall did not reproduce on the isolated baseline, so its root cause remains unverified. Windows and physical mobile devices untested.
