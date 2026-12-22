# Grand Line nautical chart · [#58](https://github.com/JayDev-27/anime-world/issues/58)

The [Water Seven study](water-seven.md), [Enies approach](enies-approach.md), [gardens](enies-gardens.md) and [rescue](sea-rescue.md) describe the existing environment. This local chart takes its coordinates from the playable route, with illustrative roof shading, wave marks and depth contours. It is a navigation aid, not a survey of navigable depths.

North is −Z. Each chart uses a single pixels-per-metre scale for both axes.

    x 0, z −248    terrace centre           x 760, z −347   rear island
    x −23, z 81    tide clock               x 754, z 46     tribunal
    x 40, z 96     Blue Station  -------    x 760, z 96     judicial pier
    x −19, z 377   ocean arch

Use game coordinates for location and landing separately. Portals land on the approach. Keep the chart read-only during the ocean sequence, train, climbs, lift, swimming, interiors and boating. Test world projection, safe landing and heading, visit and return, Escape ownership, narrow touch layout and paused travel in the existing preview.

## Controls and review · 21 December 2026

Open with M or Map. Left and right switch charts. Up and down select a landmark. Enter confirms a visit from the chart or search field. Drag to pan and use plus, minus, the wheel or pinch to zoom. The target button centres the traveler. M or Escape closes the chart. M types normally in search. Return restores the last pre-visit position, camera yaw and pitch in this session.

Chrome 159.0.8154.110 on the local 5247 preview, using Playwright with touch emulation. The [initial desktop capture](captures/sea-chart.jpg) shows the rail label under the controls. The final layout reserves the controls and moves the default framing north on screen. No second capture was taken.

- Keyboard from the Water Seven portal reached Courthouse at (760, −128) and returned to (−23, 85.5). Touch reached the Enies portal at (754, 50.5). A pin tap and typed search selected Market Terrace (7, −110), followed by a successful return.
- The first search confirmation at the Enies portal also fired the underlying gate. Deactivating the gate when opening the chart and consuming the chart key fixed this. The repeat visit reached Blue Station and E boarded the train. Normalized rail progress stayed at 0.02333 for 950 ms with the chart open and advanced to 0.04370 on resume.
- Map and Settings opened separately. The first Escape closed the map, the second opened Settings. The gear remained clear in viewport checks from 320 × 568 to 1440 × 900, including 844 × 390 landscape. Narrow screens scroll the destination strip horizontally.
- Opening the chart during swimming, boarding and sailing only allowed resuming. E and Space did not advance the paused voyage. The sailor and traveler reached the Water Seven gate after resuming and skipping.
- The Enies canopy now uses a cooler shaded underside, warmer upper leaves and an asymmetric bend at leaf tips. Geometry tests cover all three levels. Dedicated tree close-ups, physical touch, Windows, GPU timings, frame percentiles and repeated-trip memory were not measured.
- Focused ESLint and 81 tests passed with node --test test/sea-*.test.js test/water.test.js.
