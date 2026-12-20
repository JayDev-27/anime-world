# Folded leaf geometry

[Frame budget #6](https://github.com/JayDev-27/anime-world/issues/6) · [Foliage study](forest-study.md) · [Walking route](roof-clearance.md)

The baseline at Training Ground 3 submitted 694,692 near-crown triangles and 344,876 bush triangles. Each half of a folded blade has two triangles sharing two corners. Share those corners within that half only. Keep separate normals on opposite sides of the fold, retain the closed lobes and preserve triangle order, tint, wind attributes, alpha cutouts, shadows and every distance threshold.

Check expanded attributes against the original, then compare north-facing frames at (−150, 27), (−140, −15), (−84, −53) and (0, 18) with fixed lighting and time. Keep High settings and a 2560 × 1440 drawing buffer.

## 17 December 2026 results

After expanding the index, the SHA-256 digests of the concatenated Float32 positions, normals, colors and blade attributes matched the baseline for all three detailed crown types and an additional small test crown. The close crown went from 30,204 to 20,276 stored vertices, the bush from 9,492 to 6,468 and the lookout from 25,476 to 17,124. All three still draw the original number of triangles.

Fixed-clock PNGs at full resolution matched byte for byte on both sides of the change. The links below are smaller previews. Chrome 159 on Apple M2, High, 2560 × 1440, 14 warmup frames then 75 intervals per view. Animation and film grain time held at 4.2 s. Values are median / p95 in milliseconds.

| View | Original | Indexed |
| --- | --- | --- |
| [Training Ground 3](captures/leaf-index/field.jpg) | 16.7 / 33.3 | 16.7 / 33.4 |
| [Hyūga lane](captures/leaf-index/hyuga.jpg) | 16.7 / 16.7 | 16.7 / 33.4 |
| [Academy approach](captures/leaf-index/academy.jpg) | 16.7 / 16.7 | 16.7 / 33.4 |
| [Market](captures/leaf-index/market.jpg) | 16.7 / 33.4 | 33.3 / 33.4 |

Timing varies between runs. A separate market sample overlapping the test suite reached 66.7 ms median. The measured gain here is smaller vertex storage, with no demonstrated frame-time improvement. Moving performance, repeated-trip heap and Windows still need separate measurements.
