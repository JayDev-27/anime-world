# Avenue visibility from the river

[Frame budget #6](https://github.com/JayDev-27/anime-world/issues/6) · [District study](leaf-districts.md) · [Cameras and captures](bridge-bounds.md)

The 20 × 115 m surface at X ±10 and Z −60 to 55 has 83,200 triangles. Its bounding sphere intersects a north-facing camera on the south bridge, even when the actual road lies offscreen. Check the road box in world coordinates for each camera independently. Preserve surface samples, materials, lighting, walk height, shadows and camera controls. Test both a view toward the road and one facing away, including a transformed parent. Repeat the four north-facing comparisons against 1ab25aa, followed by the keyboard walk.

## Chrome 159 · Apple M2 · 2560 × 1440 High

All four frozen PNGs matched the [previous images](bridge-bounds.md) byte for byte. The turn went from 2,455,860 to 2,372,660 triangles and the deck from 2,586,084 to 2,502,884, saving one draw and 83,200 triangles in each. Approach and east bank were unchanged. No new sections, buffers or draw calls were added.

The three-pass moving camera test submitted 2,297,621 triangles per main view on average. The run showed 33.4 ms median, 283.4 ms p95, 600 ms maximum, 156 intervals over 100 ms and 132 MiB final JS heap. All long intervals followed frames that included a reflection. The mirror timer itself depends on frame time, so correlation alone does not identify the cause. Browser load varied between runs. Windows and physical mobile hardware untested.
