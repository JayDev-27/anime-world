# Cherry trees in the Hidden Leaf

23 December 2026. The owner asked for the Leaf's cherries to reach the detail of the ones in the Swordsmith realm. The code is `src/world/naruto/maps/sakura.js`.

## References

Reviewed on 23 December 2026. All pages are undated text descriptions of Prunus × yedoensis, Somei Yoshino.

| Source | Supports |
| --- | --- |
| [NC State Extension](https://plants.ces.ncsu.edu/plants/prunus-x-yedoensis/common-name/yoshino-cherry/) | Flowers before the leaves, pale pink fading to white |
| [Royal Horticultural Society](https://www.rhs.org.uk/plants/14055/prunus-x-yedoensis-somei-yoshino/details) | Broad spreading habit |
| [University of Connecticut](https://plantdatabase.uconn.edu/detail.php?pid=364) | Gray bark with horizontal lenticels |
| [University of Florida IFAS](https://ask.ifas.ufl.edu/publication/ST523) | Horizontal branching, single five-petal flowers in clusters |

**Inferred.** The notch at each petal tip is general botanical knowledge and was not stated in these pages. The crown is pinker than a real Yoshino, to match the other realm. No reference places these trees in the village. They stand on lots that already had flowering trees.

## Plan

    h 10 m  crown, umbrella shaped, wider than it is tall
      2.6   nine limbs leave the fork, low ones almost flat
      0     fluted trunk, nine surface roots, fallen petals to 6 m

| Distance | Triangles per tree | Flower |
| --- | --- | --- |
| Under 24 m | about 173,000 | 20-point outline with notched petals |
| 24 to 74 m | about 58,000 | 10 points |
| Beyond 74 m | about 24,000 | 5 points, fewer and larger |

All levels share one random stream, so the branches do not move when the level changes. Two seeds are planted with different turns. The breeze moves blossoms and twigs, and 210 loose petals fall from the three closest trees. The duel yard uses the same trees. The other species keep their positions and shapes.

## Checks

`test/sakura.test.js` covers finite geometry, the budget, matching silhouettes and level changes. Collision keeps using the existing trunk positions.
