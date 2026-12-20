# Hidden Leaf · first playable avenue

[Layout #10](https://github.com/JayDev-27/anime-world/issues/10) · [Cameras #4](https://github.com/JayDev-27/anime-world/issues/4) · [Street #11](https://github.com/JayDev-27/anime-world/issues/11) · [Source register](hidden-leaf.md)

The persistent silhouette runs from the forest gate along a market street to a circular red hall below a carved bluff. Dimensions are design estimates. One world unit is a metre. North is negative Z for this plan. The axis is X = 0. Only the first corridor is walkable. Beyond the shop lots, lower-detail buildings provide depth.

![Estimated plan and inferred elevations](leaf-plan.svg)

| Feature | X, Z in metres | Vertical target | Evidence or inference |
| --- | --- | --- | --- |
| Ridge | −220 to 220, around −150 | 65–85 m | g3, g30. Original stone guardians, individual forms invented. |
| Red hall | 0, −66 | about 30 m | w27. Tiered drum frames the vanishing point. |
| Market fronts | ±6, −40 to 42 | 6–12 m | a2. Allow eaves, lanterns and a narrow drainage strip within the setback. |
| Roof districts | up to ±145, −116 to 50 | 6–20 m | g30, w15. Break the grid with trees and staggered round towers. |
| Gate | 0, 54 | about 13 m | w31. Invent the hidden structure and reverse face. |

## Materials and movement

Use seeded timber grain, dirt at plaster edges, dark reveal under eaves, roof courses, fluted metal caps, rough stone, broken road colour, grasses and sunlit canopies. Ground-level doors are around 2.2 m. Leave room for a 1.65 m viewpoint. Use a conservative collision envelope inside the shop and lantern line, stop before the civic plinth, and bound the entrance trail. No interior or roof locomotion in this pass. No character rigs.

## Repeatable cameras

Start with a 48° vertical lens, warm daylight and a second low sun for inspection. Tune after the first comparison. Record final poses in the route module. Compare from the same pose and lighting before and after fixes.

| View | Approximate eye XYZ | Target |
| --- | --- | --- |
| Overview | 5, 22, 49 | Layered skyline, hall below the stone crest |
| Gate | 0, 1.65, 69 | Entrance looking along the open road |
| Market | 0, 1.65, 32 | Shop scale, eaves, wires and ridge |
| Detail | −2, 1.65, 24 | West stall at a three-quarter angle |
| Plaza | 0, 1.65, −33 | Lower hall and crest |
| Moving | Z 43 to −35 and back | 4 m/s, same daylight, near centre |

Verify deterministic generation, collision at both ends, camera switching and frame-rate independence. Record browser, GPU, 1440p median and p95, worst frame and memory during repeat journeys. Compare direct light at noon and dusk. Publish gaps before starting another district.

## Implemented camera adjustments

Final presets are defined in [route.js](../src/world/naruto/maps/route.js) with the 48° lens. The overview moved west to (−21, 28, 71) to show both sides of the street. The gate eye moved out to Z 75 to fit the lintel. The plaza moved back to −25 to avoid cropping the sign. A sixth inspection pose at (1.9, 13.8, 41) looks across the west roof seam. The remaining two positions match the draft. Press 1–6 for the matching view or use the view ID, for example `?view=shop&clean`. Append `&dusk` for low sun.

Navigation is deliberately constrained to X ±3.61 and Z −43.15 through 77. The conservative buffer clears hanging fabric and the first step. Manual speed is 4 m/s, or 9 m/s with Shift. The route reverses at the far stop while the camera continues to face the tower. Side lots are outside the walkable boundary.
