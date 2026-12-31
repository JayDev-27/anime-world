# Combat, views and equipment review

Branch `feature/realm-cast`, base 1165eef. Follow issues [#16](https://github.com/JayDev-27/anime-world/issues/16), [#20](https://github.com/JayDev-27/anime-world/issues/20) and [#28](https://github.com/JayDev-27/anime-world/issues/28). The respective checks here cover third-person framing, basic attack and power feedback, and a playable route from launch into the worlds.

## Plan

- Play the existing build with a fresh profile, then repeat the same sequence on the changed build. Include a keyboard and mouse, pointer capture on and off, a narrow touch viewport, reduced motion and both rendering backends. Use the production preview for the final pass. Record failures as well as successes.
- For the opening encounters, use arena-local metres. The market origin is 16 m along the street and the forest road origin is 76 m. The traveler starts at (0, 4.45), faces the active target near (0, 1.65), and has two lateral dodge lanes of 1.19 m either side of the strike. Match the damage frame to the blade, line up the exposed wrist, keep allies clear of the cut, give each wave a distinct finish and reuse the equipped traveler and existing blade and attack poses. Keep rig ownership unchanged. Test guards, misses, chained swings, retries, movement and recovery.
- In open-world fights give one input handler and one HUD ownership. Check the left mouse button before and after capture, controls and rematch, the switch back to walking, the shoulder view against walls, the aim at a moving target and both sides of the ±π boundary. Keep the projected near plane clear on walls. A lamp post alone should not force the lens through the player. Verify shadows, HUD exclusions and input on return.
- Inspect the wardrobe full length, at the accessory anchor and at thumbnail scale. Reuse the actual fitted items, showing shape, colour, attachment and equipped state before saving. Keep the slot previews separate from saved characters. The clock should show current and requested time, direction and the elapsed interval with accessible controls. Test keyboard, pointer, touch, midnight and cancel.
- For character integration use the supplied references, measure imported scale and palms, keep five distinct actions per hero, and test selection, changing forms, locomotion, portraits, powers, dusk and travel. Realm studies record the reference and coordinate details. Keep shared inputs compatible with the existing maps.
- Check the story sequence from the first meeting to the ring, with recovery after reload and travel. Test both playable travelers without modifying their meshes.

## Evidence

Local captures and machine-readable logs stay in the ignored `references/review-uncanon/` directory. No video or remote image is a runtime texture.
