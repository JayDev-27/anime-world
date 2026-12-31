# Clover broom flight · [#64](https://github.com/JayDev-27/anime-world/issues/64)

Use the existing [study](black-clover-study.md), [kingdom plan](black-clover-plan.md) and [flight review](black-clover-review.md). The scope is a movement repair with the existing broom and rider. The local Hage hover capture shows both hands open beside the handle. The scene submits an unmoving container while the camera interpolates. At 34 m/s the rider and broom can lead that camera by 57 cm during one 60 Hz step.

## Repair plan

Keep the existing birch twigs, binding rings, wood and brass. Measure offsets in metres from the moving rider root. The hips sit near +0.875 y. Place the shaft 0.075 below them and follow the same rotation while banking. The handle extends 1.23 forward and the longest twig about 1.6 aft. Use a 1.65 m swept turning radius for walls, roofs, takeoff and touchdown. Respect the existing 210 m ceiling. Clear input and bank on map travel.

Test the roof line, dry ground, a landing interrupted by drift, diagonal speed, the ceiling, and rider alignment at several frame fractions. For a browser pass start at Hage, double tap Space, climb, reverse, check V twice, descend and land. At Kikka (0, −386) repeat using B, then fly south from (60, −200) at y 62 into the capital wall. Return through the atlas and check the next takeoff.

## Checks on 31 December 2026

The moving root and broom now share presentation timing with the camera. The local profile capture shows the shaft under the seat and fingers curled at the handle. The wall and Kikka views keep the rider in frame. Brought the broom down on Kikka street, flew into the capital wall, used the atlas while airborne, returned via the castle to Hage, mounted again and landed. The renderer reported 306,230,061 bytes at the end of that 1600 × 900 route. This was one return trip.

The Hage route in `scripts/verify-flight.mjs` passed with double Space, a reversal, C, pitch, both V views and landing. At 2560 × 1440 in Headless Chrome 160 on Apple Metal 3 with WebGPU, movement took 17.2 ms median, 18.8 ms p95 and 36.8 ms maximum across 320 frames. The longest interval cost about two frames at 60 Hz. The median missed 16.67 ms. Renderer memory was 317,158,996 bytes and the JS heap was 335,600,823 bytes. The browser reported no script errors. Local evidence is in `references/c5-clover2/` including `clover.json`, `clover-pitch.jpg`, `clover-broom.jpg` and `clover-wall.jpg`. Only the male traveler was checked in Chrome. Other outfits, other browsers, phones and Windows remain unverified.
