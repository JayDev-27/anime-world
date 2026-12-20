# Swordsmith Valley · Woodland study

[Realm 03 · issue 59](https://github.com/JayDev-27/anime-world/issues/59) · 20 December 2026

The route combines points from different moments into one playable valley. The plantings and distance between sites are a design proposal. We reviewed these images for palette, growth habit and sight lines. The runtime draws its own geometry.

| View and source | Observation | Uncertainty |
| --- | --- | --- |
| [Swordsmith Village](https://kimetsu-no-yaiba.fandom.com/wiki/Swordsmith_Village), anime still attributed to ufotable, Swordsmith Village Arc, 2023, wiki upload date unknown | A high view looks over staggered roofs. Deep, saturated green wooded slopes rise above lighter broadleaf crowns beneath blue distant ridges. | Forest species and slope dimensions cannot be measured here. |
| [Mount Fujikasane](https://atworldsorigins.com/2024/06/19/demon-slayer-locations-in-real-life-from-beautiful-lavender-fields-to-chilling-yokai-festivals/), anime still attributed to ufotable, reproduced by At World’s Origins, 19 June 2024 | Looking along the path, heavy wisteria hangs in overlapping curtains on both sides. Bright lilac at head height contrasts with indigo shadows. | This is a separate location in the story. Our grove condenses the approach into one landmark. |
| [Snowy approach](https://m.ruliweb.com/family/211/board/300075/read/30627695), season one background attributed to ufotable, Ruliweb user gallery, image dated 31 January 2022 | A low view across the snow shows pale rows of narrow dark trunks becoming indistinct in cold mist. | The exact trail and the tree species are unclear. |

## Planting plan

Use metres and preserve the route builder’s reserved paths, foundations and water. Surround the western clearing around (−51, 10) with broad branching trees and hanging purple blossoms, allowing views underneath. Keep the village sight lines open with occasional maples and low grasses. Grow closely spaced darker cedars up the slopes. Separate nearby stems from one another and expose trunk radii for the movement system. Blend shadows into foliage using baked vertex colour, build articulated branches and tapered leaf sprays at close range, and retain large masses at distance. Animate growth tips coherently with a shader driven by world position.

Inspect the western grove toward the centre and the valley from the high trail in daylight and dusk. Walk through the planted margins, revisit after fast travel and compare canopy silhouettes and movement. Verify seed stability and finite bounds and measure draw calls near the grove. Monitor whole-scene frame times separately.

## Woodland checks

A standalone Chrome pass using the route terrain, a 58° camera and test daylight showed bare cylinders on the pass and pointed, icicle-like flowers at the hollow. After adding root flares, anisotropic bark markings and separate overlapping whorls of petals, the snowy and green trunks read against the ground and the blossom clusters have broken edges. The underlying crown volumes and roots are still visibly angular up close. The full lighting and frame budget need independent checks in the integrated preview.

The test in `test/swordsmith-forest.test.js` checks reproducible positions, safe arrival at each stop, finite instance bounds and a grove → summit → grove round trip. In a north-facing 58° camera count at player height, the foliage alone submitted 10 batches and about 333k triangles near the village, 9 and 576k on the ridge and 10 and 654k at the grove. These are instance counts before the shadow pass and GPU clipping. They do not measure frame times.

## Second canopy review

| Additional angle | Observation | Limits |
| --- | --- | --- |
| [Forest crossing](https://blog.sakugabooru.com/2019/08/15/kimetsu-no-yaiba-the-power-of-ufotables-harmony/), ufotable still reproduced by Sakuga Blog, 15 August 2019 | Low view across snow. Trees have widely varying trunk sizes with a clear zone beneath snow-coated limbs. | View shows little of the upper crowns. |
| [Natagumo at night](https://m.imdb.com/title/tt10433092/mediaviewer/rm826010881/), ufotable, 2019, IMDb still, upload date unknown | Night view amongst tall trees with sloping mossy footings, blue atmospheric separation, irregular side growth and exposed bark. | A different mountain. Helps with forest scale and low light only. |
| [Training glade](https://x.com/Kirinsan4567/status/2024489831951454570), still shared by Kirinsan4567, posting date uncertain | Light shafts against tall trunks and patchy, discontinuous margins in the canopy. | Precise location and tree species uncertain. |

The second pass will replace concentric cedar tiers with separate drooping limbs and sparse lower boughs, stagger the forks of the broadleaf trees and link fine leaf motion to the same wind direction regardless of tree orientation. Keep the collision and planting layout unchanged. Compare the summit descent and a low angle looking into the canopy. Check camera-facing triangle counts against the first pass.

### Second pass results

Chrome at the snowy trail and above Cedar Pass showed continuous rows of triangles after the first branch rewrite. Mirroring winding on the second side of each fan and thinning the margins with procedural stipple helped break up these silhouettes. A smoother low-frequency sway now bends the entire trunk above its base. A second, faster wave shakes individual growing tips along the same prevailing wind direction. The shadow pass still uses static, opaque geometry. Some distant outlines remain angular.

The revised close cedar has 2,402 triangles versus 1,632 originally. The distant model fell from 130 to 108. Across the current seven north-facing stops, forest submission ranged from 158,696 to 582,994 triangles before shadows. The grove fell from roughly 654k to 570k and the village from 333k to 312k. The summit travel point moved, so its current count of 541k is a new baseline. The shader now clips sparse growth along the margins, which has a fragment cost. Lower counts alone cannot establish a frame rate improvement.

## Outer mountain planting plan

Keep authored inner cells unchanged. Continue the same cedar and snow palette across the mountain terrain using deterministic 27.3 m tiles. A six-tile tree radius covers more than 160 m from each tile edge. Smaller plants use three tiles. Each tile owns its seed and shares geometry with the inner forest. Skip the existing central sources, steep faces, the river and reserved routes. Preserve the current array reference for collision checks and update it with the nearest nine tiles. Verify positive and negative coordinates, returning to the same tile, the snow transition, unchanged buffers and distant local collision footprints.

### Outer mountain checks

The mountain extension shares the inner forest’s geometry and uses snow-capped juniper shrubs in the winter zone. The root sampler reads three corners of the same metre-grid triangle as the ground callback, reusing them to reject steep surfaces. The streamed tree radius is 163.8 m. Shrubs draw to 67 m and grasses to 33 m. CPU placement for the next ring runs on each tile crossing. A distant teleport rebuilds the nearby grid synchronously, so it may cause a visible stall.

The forest tests checked growth and travel at (−520, −320), across the next 27.3 m boundary, to (318, 290) and back. All active trunk bases in the remote cells matched the terrain within 1e−8 m. The instance buffers kept their identities and valid counts. This checks repeatability and buffer reuse only. Integrated mountain images, memory pressure and frame time require a whole-game run.

## Fast travel review

[Hot spring still](https://x.com/DemiFiendRSA/status/1645206069717897217), ufotable, Swordsmith Village Arc, 2023, shared by DemiFiendRSA. A low angle catches almost black masses under the leaves and pale, irregular highlights against blue mist. The edges do not resolve individual species. The [night forest shot reproduced by TIME](https://time.com/5941594/what-is-demon-slayer-about/), ufotable, publication date of the individual frame unknown, shows layers of receding trunks with lighter gaps at ground level. Both guide canopy contrast and silhouette only.

Keep the initial nine collision tiles and the nearest ground cover synchronous. Queue remote vegetation by proximity and throw out stale work on travel. Reuse the existing geometry. Preserve an open view beneath the crowns with lighter leaf tips and irregular branch lengths. Profile a fixed sequence of five destinations and three mountain positions and verify cancellation by teleporting mid-build.
