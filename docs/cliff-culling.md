# Hidden Leaf cliff visibility

[Frame budget #6](https://github.com/JayDev-27/anime-world/issues/6) · [Monument layout](leaf-districts.md)

The terrain behind the portraits spans 656 m, from X −328 to 328. Its 820 × 110 cells submit 180,400 triangles as one object even from a side street. Keep its samples, UVs and normals unchanged. Partition only the index buffer so each strip can be culled by the camera and shadow frusta. Check complete triangle coverage, shared attributes, bounds and the summit sightline. Compare the same north-facing High views as the [foliage check](leaf-index.md).

## 17 December 2026 measurements

Chrome 159 on Apple M2, High at 2560 × 1440. Baseline 15c0cca and the isolated cliff change used the same camera positions, frozen lighting, wind and film clock. PNGs matched byte for byte in each pair. Counts below cover the full scene and postprocessing. Each strip shares positions, colors, UVs and normals. Rendering the additional visible strips costs three to five extra draw calls in these views.

| View | Triangles before | Triangles after | Calls before / after | Median / p95 after (ms) |
| --- | ---: | ---: | ---: | ---: |
| [Training Ground 3](captures/leaf-index/field.jpg) | 2,403,803 | 2,331,643 | 280 / 285 | 16.7 / 16.8 |
| [Hyūga lane](captures/leaf-index/hyuga.jpg) | 1,361,045 | 1,252,805 | 198 / 201 | 16.7 / 16.7 |
| [Academy approach](captures/leaf-index/academy.jpg) | 1,097,643 | 989,403 | 148 / 151 | 16.7 / 16.7 |
| [Market](captures/leaf-index/market.jpg) | 3,082,653 | 3,010,493 | 387 / 392 | 16.7 / 33.3 |

The four fixed cameras establish visibility and geometry costs. They cannot establish a sustained rate during play. The longest sampled interval was 33.4 ms. Reported JS heap at the final view was 144 MiB. Windows and physical mobile devices remain untested.
