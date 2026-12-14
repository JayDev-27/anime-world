# The Windcrest trail

[Issue #8](https://github.com/JayDev-27/anime-world/issues/8) · [Route plan](valley.md)

![The north gate and river trail](captures/station-2.jpg)

Select **Ridge trail** to leave the market. Play follows the trail at 10 m/s, turns for two seconds at the crest, and returns along the same path. Drag the slider to inspect the outward route. The arrows pause at the next or previous landmark. **Village tour** restores the original camera path in the same scene.

| Frozen view | Distance from market | Capture |
| --- | ---: | --- |
| `?trail=1` | 0 m | [Market](captures/station-1.jpg) |
| `?trail=2` | 26.0 m | [North gate approach](captures/station-2.jpg) |
| `?trail=3` | 57.3 m | [River bend](captures/station-3.jpg) |
| `?trail=4` | 105.3 m | [Pine hollow](captures/station-4.jpg) |
| `?trail=5` | 169.1 m | [High pass](captures/station-5.jpg) |
| `?trail=6` | 200.7 m | [Windcrest, looking west](captures/station-6.jpg) |

The centreline is sampled at 0.25 m northing intervals. Its 3D arc length is 200.66 m one way. One full loop including both turns takes 44.13 seconds. Distances are in-game measurements. This is a guided path with a prescribed camera height. It does not yet support free traversal.

## Streaming and ownership

- `valley.js` defines the river, path and slope with seed 824. The bridge remains at the origin. The village footprint stays level while the trail climbs from 1.5 m to 28 m above the water. `forest.js` uses world cells to place trees, boulders and grass independently of tile load order.
- `terrain.js` samples 32 m tiles on a 1 m grid nearby, 2 m in the middle and 4 m at the perimeter. Every edge retains 33 vertices. Boundary triangles fan out to those vertices, including corners. Shared samples use identical positions, world-space derivatives and vertex colours.
- `stream.js` keeps a 7 × 7 window. Each forecast uses the same trail clock at +0.2 s and +1.5 s. The short forecast catches the brief intermediate cell near the pass. Up to two additional groups are prepared per update. A change of direction discards stale requests. A jump builds missing groups immediately and may cost more than a continuous frame.
- The visible window and two forecast windows bound the live set. Each tile owns its terrain geometry and instance buffers. Leaving all three windows detaches and disposes those resources. Shared meshes' source geometries and materials live until stream disposal. No textures are allocated per tile. Water, sky, lighting and village buildings belong to the scene.

## Visual checks

Compared the [original bridge view](captures/view-1.png) with the [streamed valley](captures/bridge.jpg). The river now continues through the forest. An early summit capture was blocked by a rock and the plateau. Cleared the immediate sightline and cut the west slope back. Reframed the gate approach so the lintel is visible. Repeated all six captures in Chrome 158 on Windows with a GTX 1650 at 1280 × 720.

`npm run check` exercises shared triangle edges at all detail combinations, stable generation, the mapped route, sprint prefetch, reversal, teleportation, disposal and browser controls. The [ten-trip check](https://github.com/JayDev-27/anime-world/issues/9) covers frame timing and memory.
