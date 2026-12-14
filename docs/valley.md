# Willowbend to Windcrest

[Issue #7](https://github.com/JayDev-27/anime-world/issues/7) · [Village origin and scale](first-village.md) · 14 December 2026

![Scale map of the proposed river, forest and ridge trail](valley.svg)

One unit is one metre. The bridge centre at (0, 0) and watchtower at (−16, −16) anchor this plan to Willowbend. North is −Z, east is +X and water is Y = 0. One grid square is a 32 m terrain tile. The six trail points, contours, river bends and all travel distances are **inferred design estimates**. The map depicts an original area. No real-world place is reproduced at scale.

| Station | X, Z (m) | Horizontal distance from previous station | Sightline and terrain |
| --- | --- | ---: | --- |
| Market | 10, −4 | Start | Follow the lane between the water and the awnings. |
| North gate | 10, −30 | 26.0 m | The last shop gives way to the open bank. |
| River bend | 18, −60 | 31.0 m | Keep a view across the gravel bar to the far trees. |
| Pine hollow | 42, −100 | 46.6 m | Close the canopy and keep the earth trail readable. |
| High pass | 76, −150 | 60.5 m | Thin the trees as the slope opens onto rock. |
| Windcrest | 64, −178 | 30.5 m | Look west across the valley from a clear crest. |

Each leg uses the straight-line distance between its X,Z endpoints. The total of about 195 m is a lower bound. The curved centreline and climb will add distance. These targets deliberately compress the transition to allow frequent round trips. Revisit path width, grade and sightlines with a player rig.

## Reference study

Checked on 14 December 2026. Dates refer to publication where available. Online views are for study only. Reference photography stays out of the game.

| View and source | Supported observation | Uncertainty |
| --- | --- | --- |
| [Aerial view of the bridge basin](https://www.kamikochi.org/nature/kamikochi-above-the-clouds-and-beyond), Kamikochi official site, images shared by Tokusawa-en, 28 March 2013 | The level river corridor occupies a small part of the mountain basin. Give the ridge an uninterrupted view back into the narrow valley. | Winter conditions obscure tree and path detail. |
| [Bridge and riverside walk](https://www.japan.travel/en/spot/1357/), Japan National Tourism Organization, undated | The mountain skyline is visible over a bright river with woodland on the valley floor. | No reliable camera height or cross-section. |
| [Walking routes](https://www.kamikochi.org/thingstodo/walking), Kamikochi official site, undated | The route guide puts the first marsh 500 m from Kappa Bridge and describes both riverside and forest sections. | That distance belongs to the real walk. Our first river bend is only about 57 m from the start. |
| [Approach and ridge views](https://www.kamikochi.org/thingstodo/trekking), Kamikochi official site, undated | Grove, climb and open rocky ridgeline give distinct silhouettes. | Our slopes and tree line are invented for a short sprint. |

## Construction and verification

- Extend the original village ground into a continuous height field. Keep foundations level and the river below its banks. Blend gravel, grass, a worn earth path and exposed rock. Instance trees and stones from stable world coordinates. Leave a clear corridor around the camera.
- Use the same world sample for each side of a tile edge, including normals and colour. Keep the boundary spacing fixed when the interior simplifies. Build ahead of travel and drop stale requests on reversal or a jump. Bound resident tiles and release all resources that leave the working set.
- Place the eye above the trail and follow its tangent. Check the bank, forest floor and crest at the same light phase in both directions. The path supplies camera height only. Wall collision and free movement belong to the traversal milestone.
- Compare all four tile edges at matching and mixed detail levels. Test negative coordinates, diagonal transitions, fast travel, reversals and disposal. For [#9](https://github.com/JayDev-27/anime-world/issues/9), take ten complete out-and-back trips at a proposed 10 m/s. Record cracks, visible holes, callback and GPU timing, stalls and retained resources at a repeatable endpoint.
