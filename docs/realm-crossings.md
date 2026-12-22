# The ancient crossings

Local travel study for [#25](https://github.com/JayDev-27/anime-world/issues/25), [#46](https://github.com/JayDev-27/anime-world/issues/46), [#58](https://github.com/JayDev-27/anime-world/issues/58) and [#59](https://github.com/JayDev-27/anime-world/issues/59). Accessed 21 December 2026.

## Visual study and limits

The owner's Enies Lobby uploads show a stern-side view from the ship and a high view down the approach. They establish the silhouette of the sailor, white rigging, bright blue water, pale cliff spray and stepped civic architecture. The rescue, portal designs and continuity between realms are original staging. Use the [water study](water-seven.md), [Hidden Leaf study](hidden-leaf.md), [forest](forest-study.md), [Sand](sand-references.md) and [Swordsmith](swordsmith.md) for local perspectives.

Arxana04, [Morphora](https://github.com/Arxana04/Morphora/tree/3c266e44414ebfb5ae30fb71573de05e0d5ffc10/review), inspected 21 December 2026. [Alex](https://github.com/Arxana04/Morphora/tree/3c266e44414ebfb5ae30fb71573de05e0d5ffc10/review/alex-v2) and [Anya](https://github.com/Arxana04/Morphora/tree/3c266e44414ebfb5ae30fb71573de05e0d5ffc10/review/anya-v2) have a 0.916 m hip pivot and different limb lengths. [One Piece V2](https://github.com/Arxana04/Morphora/tree/3c266e44414ebfb5ae30fb71573de05e0d5ffc10/review/anime/one-piece/v2) contains Luffy and Lucci. The owner requested the V2 meshes in place of the earlier procedural stand-ins. The preview now loads the skinned base bodies, the two hoodies, trousers, shorts and Luffy from local GLBs. The hip and limb lengths in measurements.json only set pose and contact points. Each garment retains its own bind matrices. The game drives joint rotations, water shading and the rescue performance. Footwear is procedural. Source license is in public/licenses/morphora.txt.

| Character | Source paths at the revision above |
| --- | --- |
| Alex | `review/alex-v2/male_base_v2.glb`, `review/alex-v2/upper-r1/models/{hoodie,trousers}.glb` |
| Anya | `review/anya-v2/{female_base_v2,shorts}.glb`, `assets/clothing/female/hoodie.glb` |
| Luffy | `review/anime/one-piece/v2/Luffy.glb` |

## Plan and test route

Local coordinates in metres. Approach down −Z from 4.5 m. Set a 2.3 m aperture centre with an inner radius of 2.35 m, stone archivolts, gilded orbit marks, animated depth and suspended embers. Anchor the aperture to each map's floor. Keep the route passable. A real plane crossing through the opening, a touch action or a keyboard shortcut initiates travel. Ignore spawning, inactive scenes, unrelated teleports and crossing outside its width. Make preview travel independent of rewards, power slots and campaign persistence. Preserve the chosen traveler in URLs, even without storage. Mask realm handoff through the first rendered frame. Test cold and return visits, keyboard, pointer, reduced motion, landing in both directions and story isolation.

## Playing the preview

Choose **Realm gates** below the traveler selection. Walk forward or press Enter at the ring. Use the arrow buttons or bracket keys to change destinations. All five land gates are open. The ocean is a rescue encounter with a one-way arrival effect.

- Hidden Leaf → open sea. Swim towards Luffy and press E within 2.3 m. The handoff to the deck and the voyage take 22 seconds. E skips the current section. The three supporting deckhands are original characters.
- Water Seven → Hidden Sand. Press R in the arrival clearing to face the canyon. Run with Shift + W. The ring stays in the forest behind you.
- Hidden Sand → Swordsmith Village → Enies Lobby → Hidden Leaf. Change the destination to take a shortcut or replay the rescue.

Press M for the current map or Escape for Settings. Find the Swordsmith crossing at Wisteria Gate, the summit shrine at (−38, 32, 148). The map can take you there from the village.

A gate selection warms the destination module and outfit. Crossing masks the handoff with a short seal animation. The outgoing realm releases camera controls, render callbacks and its WebGL context before the next scene draws inside the same document. The browser retains travel history and the selected traveler. Reloading at Dock One after the voyage keeps the traveler ashore. These visits do not advance the campaign.

## Local verification

Run Vite on port 5247 or set VALLEY to the server root. Run
`node scripts/verify-realm-crossings.mjs` for Anya and
`FAST=1 TRAVELER=male node scripts/verify-realm-crossings.mjs` for Alex with reduced motion and both cinematic skips. Both completed the circuit in Chrome. The route asserts gate choices, scene changes, swimmer distance, ship progress, exact quay positions and the returning slot. Captures are optional. Set CAPTURE=1 to compare 48 × 27 pixel samples, reject duplicate views and write one JPEG per distinct checkpoint under references/. The real-time run produced 11 distinct views. The return to Leaf is checked without taking a second image.

The test checks for one game canvas and a shared document time origin after each transfer, verifies V2 binding and opens the current map and preferences. Set GC=1 to log live JavaScript heap after explicit collection outside the timing sample. These local measurements exclude most loading time. Even with module preloading, creating the destination and compiling shaders can take several seconds under the seal.

Run `node scripts/verify-realm-ui.mjs` to check direct arrivals, both map and Settings shortcuts, five preferences tabs, active panel boundaries and sample mobile layouts. The six stops passed in local Chrome. See [Hidden Leaf profiling](naruto-gate-route.md) for the camera comparison and its limits.

## Lifetime and history checks

The local production preview with Alex also followed the Hidden Sand atlas shortcut to Leaf and used browser Back to return to Sand. This shortcut keeps a gate trip separate from resuming a story expedition.

Run `node scripts/verify-realm-lifetime.mjs` against Vite for the memory regression. It repeats the five landings twice at 960 × 600 with reduced motion, forces garbage collection between stops and tracks retired renderers via weak references. Before material cleanup both Swordsmith renderers remained alive and the final Leaf heap reached 176 MB. After cleanup all ten retired renderers cleared. JavaScript heap on the first Leaf, first return and second return measured 61, 73 and 76 MB respectively, with 116, 124 and 124 MB of backing storage. These are separate from GPU allocations.
