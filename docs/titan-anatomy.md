# Titan anatomy

23 December 2026. This study covers the sculpted body in `src/world/attack-on-titan/character/`. It continues [Annie and the Market Street impact](annie-strike.md), whose rig, timing and stage bounds are unchanged.

## References

Reviewed on 23 December 2026. Pages without a date are marked undated.

| Source | View | Supports |
| --- | --- | --- |
| Owner's supplied opening, 36.4 s | Low front | Primary. Center part, narrow brow, cheek lines, pale tendon bands on dark red, rim light, steam |
| Official site, episodes [17](https://www.shingeki.tv/season1/story/episode_17.php), [24](https://www.shingeki.tv/season1/story/episode_24.php), [25](https://www.shingeki.tv/season1/story/episode_25.php), undated | Running oblique, low face, street | Silhouette, dark cheeks, swept hair |
| [Attack on Titan Wiki, Female Titan](https://attackontitan.fandom.com/wiki/Female_Titan), community, undated | Text | 14 m height, human proportions, feminine build |
| [Otapedia](https://www.otakumode.com/otapedia/anime/attack_on_titan/female_titan), undated | Text | Exposed muscle over most of the body |
| [Irrogix explainer](https://irrogix.pages.dev/posts/attack-on-titan-the-female-titan-explained), undated | Text | Same build, agile stance |
| [Revoltech NR156 listing](https://www.bigbadtoystore.com/product/attack-titan-amazing-yamaguchi-revoltech-nr156-female-titan-annie-leonhart-action-figure-2nd-reissue-199725), undated | Product text | Firm muscular lines and fibrous texture |
| [Maximatic statue listing](https://www.entertainmentearth.com/product/attack-on-titan-female-titan-maximatic-statue/san90114), undated | Product text | Same |

No web imagery ships.

**Inferred.** The sources do not describe where each muscle starts and ends, the nape or the soles of the feet. Those follow ordinary human anatomy. The stage keeps the smaller scale of the earlier rescue, not 14 m.

## Build

| Part | Layers |
| --- | --- |
| Torso | Pectorals, deltoids, serratus, abdominals, obliques, trapezius, latissimus, erector pair, glutes |
| Limbs | Named muscle paths with pale tendon ends, kneecaps, elbows, shin edge |
| Hands and feet | Separate jointed digits with nails, one open hand and one fist |
| Head | Skull, cheek and jaw muscle, lips, nose, lids, irises, layered hair |

Each muscle is a path that swells a base surface. Neighbours blend into a dark seam. A `fibre` attribute carries the direction of the strands, and `muscleLight()` turns it into fine ridges, wet shine and a warm rim. The rig still moves the same joints, so `movement` is untouched. Coarse pointers use 62 percent of the rows and columns. Later Titans reuse the first one's surfaces.

## Checks

`test/titan.test.js` checks finite geometry, normals, reuse and the triangle budget. The body has about 358,000 triangles, against 102,000 before. It is built once, when the scene loads.
