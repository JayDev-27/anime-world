# Hidden Leaf Village · first street review

[Study #2](hidden-leaf.md) · [Plan #10 and cameras #4](leaf-plan.md) · [Build #11](https://github.com/JayDev-27/anime-world/issues/11) · [Review #12](https://github.com/JayDev-27/anime-world/issues/12) · 16 December 2026

## Visual comparison

| Inspection | Finding and changes | What remains |
| --- | --- | --- |
| [Early overlook](captures/first-overlook.jpg) → [current skyline](captures/skyline.jpg) | The circular hall's trim appeared in mid-air. Corrected the world origin, moved the camera west for a deeper view down the lane and sunk the sculpted surface edges into the cliff. The red hall now sits below five reliefs, surrounded by round and rectangular roofs, following g30 and w27. | The five original stone guardians use restrained expressions and share facial proportions. They are stand-ins for landmark massing. The cliff needs more variation and side views. |
| [Main gate](captures/gate.jpg) | Moved back five metres to include the lintel. Tall open teal doors, large red lettering and forest behind the wall echo w31. | The upper frame is conjectural. The wall is a straight segment here. |
| [First street](captures/first-street.jpg) → [market](captures/market.jpg) | Fixed overhead geometry, reduced uniform lantern placement, varied the goods, added shop banners and checked that the 1.65 m eye stays below awnings. More prosperous and regular than a2. | The market still has repeated nine-metre lots, a very straight axis and no pedestrians. The protagonist work belongs to the collaborator. |
| [Tea house](captures/shop.jpg) | Checked the counter, cup rims, fabric, lantern hoops, bracket depth and signs against a2 and e5. | Closed frontage behind the counter. Japanese lettering uses system fonts and may differ on another device. |
| [Tower square](captures/plaza.jpg) and [roof](captures/roof.jpg) | Adjusted the projecting fire medallion and fitted corner ribs to the three slopes of each roof. | Roof access is an inspection camera. No climb, interior or side district traversal. |
| [Dusk](captures/dusk.jpg) | Compared the same street at low sun. Adjusted the haze and lit selected windows to keep stall and roof edges readable in shadow. | Cached shadows update when the light changes. Fine foliage wind does not cast a moving shadow. |

The first and final frames show composition changes, so a pixel comparison between those two iterations would be misleading. Current presets reproduce the final framing. The HUD can be hidden with H. The mini-map is a navigation sketch. Its side blocks are illustrative.

## Route

[Approach](captures/walk-1.jpg) · [Middle](captures/walk-2.jpg) · [Toward the tower](captures/walk-3.jpg)

The three frames are consecutive samples of the camera walk. Enter with R or `?walk&clean`. The walking collision envelope includes the gate opening and ends before the hall steps. A bounded static scene keeps distant buildings resident. It does not implement regional streaming, save migration, fast travel or music.

## Performance

Run `npm ci`, then `npm run verify:leaf -- --profile --capture` with Chrome installed. The script builds and serves dist on loopback, checks the drawing buffer dimensions, warms the page, then measures requestAnimationFrame intervals over three 39-second route periods. It captures images after timing and checks camera selection, drag, keyboard, lighting and portrait resize. The timing measures frame cadence, not isolated CPU or GPU time. Heap samples are live browser JS heap readings, not GPU memory or forced garbage collection.

[Mac measurement data](captures/profile-darwin.json) · Headless Chrome 159.0.8154.107 · Apple M2, eight GPU cores, ANGLE Metal · 2560 × 1440 · 7,020 frames

| Median | p95 | Slowest | Intervals over 33.34 ms | JS heap before and after each period |
| --- | --- | --- | --- | --- |
| 16.7 ms | 16.7 ms | 33.4 ms | 1 | 54.53 → 31.74 → 31.16 → 31.52 MB |

Observed cadence is approximately 60 Hz at the precision of the browser timestamps. One interval lasted about two frames. There was no longer measured stall. This does not establish GPU headroom against the 16.67 ms budget. The run used the production build before source formatting. The formatted build passed the browser check again. Windows, physical mobile devices, Safari and other GPUs remain untested. The compressed production JavaScript is about 149 kB. Vite flags the uncompressed chunk above 500 kB.

**Review decision** — Keep the broader district expansion open for visual review. Prioritize varied street widths, evidence for secondary routes, a stronger transition from rock to foliage and testing on Windows. The scene remains stylized and the walk covers only the first avenue.
