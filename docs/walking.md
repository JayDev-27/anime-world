# Walking Willowbend

[Issue #11](https://github.com/JayDev-27/anime-world/issues/11) · [Plan and sources](districts.md) · [Noon and dusk review](village-review.md)

![The tea room lights at dusk and walking controls](captures/walk-controls.jpg)

## Finding the districts

Choose **Explore** or open `/?walk`. Use WASD to move at 3.4 m/s. Hold the left and right arrows to turn or drag the scenery to look around. On a touch screen, drag the left stick to move and drag elsewhere on the scene to look. The red compass tip points north. The light button switches between noon and dusk without moving the camera.

- Take the east bank north. The pottery has a teal curtain, the tea house a red one. Walk through the centre of either opening to reach its furnished ground floor.
- Stand at the tea house threshold and face west. Cross the bridge to the training circle. Look north from the bridge for the watchtower.
- Follow the east bank past three houses with laundry hanging under the upper windows. Turn right around the last house before the north gate. Climb south up the back stair. Turn onto the middle roof and follow the ridge cap to cross either set of boards.
- Choose **Places** for seven independent starts. Use `/?walk=market`, `tea`, `pottery`, `bridge`, `court`, `stairs` or `roofs` as the walk parameter. Append `&dusk` for evening light. **Village tour** and **Ridge trail** switch back to guided views.

## Construction

`districts.js` keys the plaster, roof, curtain, trim and lattice choices to the lot coordinates. The same room layout drives furniture and collision. `shops.js` builds instanced bays, overlapping roof courses, rounded tile ribs and street details. `streets.js` adds the court, stone paths, 32 stair treads and stepped roof crossings. The sky, hills, river reflections, sunlight, windows and lamps respond to time of day. Only original geometry and code ship in the scene.

`walk.js` uses bounded walkable surfaces with height checks and solid furniture footprints. Moves are divided into steps of at most 8 cm per axis. Sliding along a wall keeps the free axis available. The camera is 1.6 m above the surface with a 64° vertical field of view. The 48° tours are unchanged in framing. `controls.js` handles keyboard, touch, pointer capture and the place picker separately.

The walk is confined to the village and three linked residential roofs. The shop upper floors, closed houses and tower are scenery. Edges stop movement, stairs have discrete rises and the walker has no jump, fall or hero rig. The two lighting presets are fixed. Point lights approximate local illumination without separate lamp shadows. Walk position is temporary. There is no save-format change.

## Matched tour review

15 December 2026 · Windows 11 · Chrome 158.0.8127.108 · GTX 1650 via ANGLE D3D11 · 2560 × 1440 · Standard material · 2048² shadows.

| Camera | Earlier [profiling build](verification.md) | Current | Observation |
| --- | --- | --- | --- |
| 5 s | [Market](captures/standard-2048-street.jpg) | [Market](captures/village-street.jpg) | Paving continues toward the gate. Doorways and cloth colours break up the previous row of grilles. |
| 10 s | [Lanterns](captures/standard-2048-lanterns.jpg) | [Lanterns](captures/village-lanterns.jpg) | From the same position the tea bench and rear screen are visible. |
| 25 s | [River](captures/standard-2048-skyline.jpg) | [River](captures/village-skyline.jpg) | The west court and two roof crossings are visible. The gate and longer valley arrived with streaming. |

The existing tour profiler under Vite recorded 1,800 frames after 90 warmup callbacks over two laps. Frame intervals had a median of 8.3 ms, p95 of 8.5 ms and maximum of 10 ms. CPU submission p95 was 4.2 ms and GPU p95 was 9.977 ms. Geometry and texture counts held at 50 and 4. The uncollected JS heap rose from 17.2 to 21.1 MB. See [the earlier baseline](windows-profile.json) for the pre-streaming scene. The fixed tour excludes walk controls and time-of-day changes. Issue #12 covers the walk itself.

Run `npm run check` to cover the walk surfaces, furniture, 2.1 m door clearance against the built meshes, browser controls and the existing tours. The production bundle exceeds Vite's 500 kB warning threshold. Mac and physical touch devices remain untested.
