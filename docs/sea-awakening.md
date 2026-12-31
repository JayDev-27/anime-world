# Water Seven · Gear 5

31 December 2026 · [#58](https://github.com/JayDev-27/anime-world/issues/58) · [Original fitting and archive credits](one-piece-captain.md)

## Study

ONE PIECE.com editorial catalogue and Toei Animation episode synopses, consulted 31 December 2026. Only the owner's local Luffy.glb via its existing captain fit and cast rig supplies model data.

* [WA-MAXIMUM](https://one-piece.com/figure/62727/index.html), date unverified. The action figure description supports the white costume, cheerful expression and springy limbs. The exact shading and back are uncertain.
* [ALL ABOARD](https://one-piece.com/figure/76020/index.html), [release note](https://one-piece.com/news/75384/index.html), 24 October 2025. Seated collectible with sculpted clouds. Its exaggerated scale is unsuitable for measuring the traveler.
* [Episode 1072](https://one-piece.com/anime/62948/index.html), 2023. Rebounding movement, Gigant and the return from white hair to black as strength ebbs.
* [Episode 1074](https://one-piece.com/anime/63232/index.html) and [1075](https://one-piece.com/anime/63686/index.html), 2023. Lightning from above, then the descending Bajrang Gun. These motivate increasingly high crests on attack. Clip timing is a gameplay decision.

## Fit plan and inferred views

Use the existing 1.72 m bind pose scaled to 174 cm, with eyes at 1.58 and chest pivot at 0.95. In front view keep the neckline and X scar clear within ±0.14 m. Roll the mantle out over each shoulder to ±0.42 m. Tilt the original straw hat against the upper back. In profile keep cloud lobes behind the cheeks. Raise swept, asymmetric white locks above the existing hairline and curl the brow ends. Preserve the pink-red eye, blink and jaw panels. Inferred back view, the smoke loops around the hanging brim without obscuring the purple sash. Keep the same collision, joints and wrist sockets.

Use the existing material for woven white cloth, shift shadows to lavender and retain the chest scar, sandal and button colors. Test gallery and field instances, movement, every slot, rapid re-entry, isolation from another actor, full disposal and restoration of source geometry and atlas. Browser checks belong to the coordinator.

## Implementation review

`gearFive(actor)` accepts the gallery group, a mounted traveler root or the model object. It returns `undefined` for an unrelated actor. Call `update(elapsed, dt, slot, phase)` with seconds and normalized phase, then `dispose()` on form exit, including a party switch. A second call for the same actor retires the previous form. Both skin passes share the replacement geometry. The original face canvas remains available for restoration.

The added crown and mirrored shoulder wisps use three draws, two unique geometries and 14,100 triangles. The initial prototype merged separate tubes. The revision sweeps rings along each curve and shares the two mantle halves. A local Node run of 20 fittings measured 37.76 ms cold, 4.41 ms median and 11.31 ms p95, excluding browser face painting, rendering and GPU uploads. Cold activation can exceed a frame. These are setup costs, not frame rates.

The sea, captain and voyage tests passed 106 checks. New coverage includes both rigs, the straw brim and all 608 vertices of the brim stitching moving with the chest, jacket and sash color, unchanged scar, slot and idle movement, re-entry with a stale handle and disposal. The canvas panels, transitions, clipping and actual GPU frame cost require the coordinating browser pass.
