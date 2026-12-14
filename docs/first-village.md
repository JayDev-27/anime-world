# Willowbend · first village study

[Issue #2](https://github.com/JayDev-27/anime-world/issues/2) · Region ID `willowbend` · 14 December 2026

The river is the navigation cue. From the market, a player should see the bridge through a gap in the trees, then see the watchtower upstream after crossing. Willowbend is an original working layout for the forest nation. Its landmarks, name and measurements are design choices.

## Reference register

All sources were checked on 14 December 2026. The dates of the individual photographs and their photographers are unlisted. Credits below identify the publishers. The tourism association's 2010 footer is a copyright notice. No external images are bundled or fetched by the game.

| ID and view | Source and credit | What the reference supports | What remains unknown |
| --- | --- | --- | --- |
| R1 · high, looking west | [Gujo Hachiman Tourism Association, Virtual Visit, top floor of the castle](https://www.gujohachiman.com/kanko/virtual_visit_e.html) | The river separates two halves of the town. A high viewpoint makes the course of the water legible. | Perspective compresses blocks. No surveyed distance between banks. |
| R2 · river level and bridge | [Gujo Hachiman Tourism Association, Yoshida River and Shin Bashi](https://www.gujohachiman.com/kanko/virtual_visit_e.html) | A crossing and a hilltop landmark can share a sightline. The spring view places blossom trees near the water. | Seasonal water height, deck span and rail height. |
| R3 · shop fronts at walking height | [Gujo Hachiman Tourism Association, town streets and Yoshida River](https://www.gujohachiman.com/kanko/sightseeing_intown_e.html) | Workshops face the street with rooms above. Separate bridges support more than one route across town. | Room depth and access behind the workshops. |
| R4 · street and facade detail | [Hida-Takayama Historia, Sanmachi townhouses](https://www.historipedia.jp/hida/en/machinami.html) | A line of low eaves, narrow water channels and timber lattice ties neighboring shops together. | Bay width, timber sizes and roof pitch. This is a different town. |
| R5 · valley backdrop | [Japan National Tourism Organization, Gujo Hachiman](https://www.japan.travel/en/destinations/tokai/gifu/gujo/) | Forested slopes enclose the town. A hilltop building can stand clear of the lower roof line. | Slope angles, vegetation density and skyline distance. |

For each new study, give the view a stable ID, link the original page, record the credit and dates, and list observations separately from estimates. Keep any local source copies under ignored `references/`. Label invented angles as concept studies. The views above cover the exterior pass. Interiors and hidden sides need a separate study before detailing them.

## Scale and sightlines

One Three.js unit represents one metre. North is −Z, east is +X, Y is up. The origin is the crossing at water level. **All positions and dimensions below are inferred for play testing.** The plan uses a 1.7 m walker and a 2.1 m opening as scale checks.

```text
                  west             river            east
 x (m)             -16      -8       0       8       16
 z -24    N ↑     forest           ~~~~~           houses
   -16            tower            ~~~~~    lane   houses
    -8            homes            ~~~~~      |    market
     0            yard    =========+========= +    market
     8            homes            ~~~~~      |    shops
    16            grove            ~~~~~    lane   shops
    24            forest           ~~~~~           forest
```

| Landmark | Centre (X, Z) in m | Proposed envelope and test |
| --- | --- | --- |
| River and bridge (R1, R2) | (0, 0) | Water about 12 m across. Span 16 m with a 3 m deck and 1 m rails. Two walkers must pass between posts. |
| Market (R3, R4) | (16, 0) | Shops 6–8 m wide and 6 m deep. Keep the 4 m lane at X = 10 clear. Align first eaves near 2.7 m above paving. |
| Roof route (R4) | (16, −16) | Two floors, ridges 7–9 m above paving. Start with gaps under 2 m and test jumps before locking spacing. |
| Training yard | (−16, 0) | Reserve a 12 × 12 m clearing and a clear view east to the bridge. |
| Watchtower (R5) | (−16, −16) | Try a 14 m landmark. Check separation from the distant ridge from the crossing. |

## Exterior build plan

1. Shape a bank 1.5 m above water on each side. Layer stone, grass and worn paths. Keep the far forest and ridge lower in contrast than the near roofs.
2. Instance dark posts, pale plaster panels, lattice, indigo roof courses and warm cloth accents. Vary the roof height while preserving the continuous line of shop awnings. Use ripples to show the current. Move the sunlight on a repeatable clock.
3. Use a fixed 48° vertical field of view. Compare a high approach from the south, a street pass looking north along the east bank, a close shop detail and a moving crossing view at matched times. Check roof overlap, floating foundations, rail clearance, shadow shimmer and water edges after each change.
4. The profiling scene needs camera clearance only. For traversal, separate walkable roofs and deck from wall, rail and post colliders. Keep the lane and entrances clear of decorative collision. Test two-way passage, recovery below the bridge and rooftop gaps with the player rig.

Use repeated 2560 × 1440 passes on PC and Mac to compare median and p95 frame time against 16.67 ms. Record the browser, GPU, material and shadow settings, stalls and memory. Revisit the proposed dimensions after a walk test.
