# Willowbend camera tour

[Issue #4](https://github.com/JayDev-27/anime-world/issues/4) · [Exterior plan and sources](first-village.md) · [Original terrain](starter.md)

A 30-second closed camera path visits these views in order. Open the built site with the query below to freeze the camera, sun and water together. Previous and next jump to the start of a view and pause. Play resumes from there. The lens stays at a vertical 48°. Captures are from Chrome 158.0.8127.108 on a Windows GTX 1650 at 1280 × 720 and device scale factor 1.

![River approach with the watchtower, bridge and east bank](captures/view-1.png)

| Time | Query | Capture and review |
| --- | --- | --- |
| 0 s | `?view=1` | [River approach](captures/view-1.png) · The river reads between two banks. The crossing sits below the landmark, as planned from R1 and R2. |
| 5 s | `?view=2` | [Market lane](captures/view-2.png) · The continuous first eaves and lattice from R3 and R4 are visible. The shop fronts still repeat. |
| 10 s | `?view=3` | [Paper lanterns](captures/view-3.png) · Check the lantern ribs, curtain trim and the awning shadow on the timber. |
| 15 s | `?view=4` | [West crossing](captures/view-4.png) · Look along the rail toward the clearing and check that stonework stays below the planks. |
| 20 s | `?view=5` | [Watchtower](captures/view-5.png) · The spire clears the ridge. The forest still uses simplified silhouettes. |
| 25 s | `?view=6` | [Valley skyline](captures/view-6.png) · Check roof courses against the river and the extent of the fixed study area. |

## Review notes · 14 December 2026

The first pass placed trees in the channel and on the approach path. Stonework broke through the bridge deck and the turn past the lanterns accelerated abruptly. Moved the trees, lowered the stones and interpolated camera angles separately from position. Repeated the six captures and checked the controls in portrait. The route test checks the loop, direction changes and camera clearance against expanded instance bounds at 30 samples per second.

This scene is a rendering study. It uses instanced geometry, a 768 × 432 reflected view, procedural ripples and a moving directional shadow. The river ends in a rock outcrop. Distant mountains are horizon layers. Traversal, interior collision, streamed terrain and character silhouettes remain future work. Check small shadow edges in motion. The stills alone cannot establish the frame budget.
