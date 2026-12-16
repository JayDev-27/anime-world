# Hidden Leaf Village · district review

16 December 2026 · [Issue #46](https://github.com/JayDev-27/anime-world/issues/46) · [District study](leaf-districts.md) · [Costume and motion plan](leaf-forms.md) · [First avenue](leaf-review.md) · [Browser checks](captures/districts/checks.json)

## Explore the build

Start at the overlook, open **M** and search for any building. Select the name to approach it from the street. Use **Door** to go directly to the entrance. **E** enters and leaves. **Space** targets a nearby roof in the direction of view. Walk the upper deck, turn toward another building to continue or press **X** to return to the current building's door. The fixed elevated views return to street level on movement.

| Area | Route and landmarks | Evidence |
| --- | --- | --- |
| Central avenue | Forest gate, side streets, Ichiraku, flowers, shops and hot springs | [Street](captures/districts/market.jpg) · [Counter](captures/districts/inside-ichiraku.jpg) · [Flowers](captures/districts/inside-yamanaka.jpg) |
| North | Residence, Academy and swing, hospital, aviary and archives | [School](captures/districts/inside-academy.jpg) · [Ward](captures/districts/inside-hospital.jpg) · [Office](captures/districts/inside-tower.jpg) |
| West | Apartment, Training Ground 3, Memorial Stone, cemetery, Hyūga estate and dojo | [Apartment](captures/districts/apartment.jpg) · [Memorial](captures/districts/memorial.jpg) · [Posts](captures/districts/field.jpg) |
| East | Three river crossings, police headquarters, Uchiha home, Naka Shrine and exam arena | [River](captures/districts/river.jpg) · [Shrine](captures/districts/shrine.jpg) · [Arena](captures/districts/arena.jpg) |
| Heights | Five portrait reliefs and playable decks | [Panorama](captures/districts/monument.jpg) · [Hospital](captures/districts/roof-hospital.jpg) · [Tower](captures/districts/roof-tower.jpg) |

The [map](captures/districts/map.jpg) covers 372 × 177 m of traversal bounds. There are 35 numbered sites, including outdoor destinations, and 92 enterable lots. The lists overlap. Each lot has one furnished room loaded at entry. Ground and exteriors stay resident while a room is active. Leaving disposes its instance buffers and room-specific lettering and preserves the village's shared surface maps. Views of distant buildings are scenery. The Forest of Death stop ends at its gate. The parcel grid, most connecting lanes, roof access, room sizes and furniture are artistic choices. This remains a stylized reconstruction with repeated buildings and rooms.

## Comparison at fixed views

| View | Earlier | Current | Findings |
| --- | --- | --- | --- |
| Overlook | [Avenue](captures/skyline.jpg) | [Districts](captures/districts/skyline.jpg) | The civic axis now has legible school and hospital silhouettes on either side. Smaller blocks repeat. |
| Market | [Avenue](captures/market.jpg) | [Districts](captures/districts/market.jpg) | Cross streets interrupt the line of storefronts. The short, worn road leads to a much wider regular grid. |
| Shop | [Avenue](captures/shop.jpg) | [Districts](captures/districts/shop.jpg) | Human-height scale and tiled eaves retained. In strong contrast, fine ribs and shop text can shimmer. |
| Automatic walk | [Avenue](captures/walk-2.jpg) | [Early](captures/districts/walk-1.jpg) · [Middle](captures/districts/walk-2.jpg) · [Late](captures/districts/walk-3.jpg) | Compare roof joins, street shadows and the changing sightline toward the tower. |

The first skyline showed generic faces. The supplied 2172 × 724 panorama now drives individual stone contours, brow and jaw planes, forehead plates, hair, helmet segments and beard. A second pass softened the grain on dressed surfaces, adjusted the mouth lines and extended the necks and canopy. Key **7** shows all five together. The street beneath looks up at a steeper angle and crops the outer faces. Only the frontal outlines can be compared directly. The side profiles, carving depth, landscaping and lighting are inferred. No source picture is loaded in the renderer.

The early market approach for Ichiraku placed the player near the entrance across the street. Moving all 14 market arrivals closer to the avenue centre removed the stray prompts. Verified each in Chrome and captured the corrected [ramen shop](captures/districts/ichiraku.jpg).

The room comparison found placeholder chalk marks and repeated shelving in early captures. The current classroom has a chalk diagram, lettering and desk rows. The ward uses partition curtains. The ramen shop has cooking pots, signs, prepared bowls and counter seating. Rooms use their own warm lighting. The doors transition between scenes, and the upper stories behind most windows remain inaccessible.

## Traversal and form checks

At the foot of the monument press **E** for the [summit trail](captures/districts/summit.jpg), or jump to view **8**. This upper walk spans 178 m, with its own edge collision and a return to the trailhead. The first reverse view exposed open sky underneath the southern forest. The lower terrain now extends past the canopy. The cap over the reliefs shares its first row of vertices with the cliff.

**V** selects one of five original costumes on a shared courier rig. **C** opens the form and animation selector. **B** faces the mask toward the camera, **G** triggers a brief gesture and **0** restores first person. The front view is for inspection. The ordinary protagonists are untouched. These are preview controls. They have no power rewards, timer, save file, or cross-session persistence.

| View | Checks |
| --- | --- |
| [Reed](captures/districts/form-reed.jpg) · [Ember](captures/districts/form-ember.jpg) · [Tide](captures/districts/form-tide.jpg) · [Gale](captures/districts/form-gale.jpg) · [Eclipse](captures/districts/form-eclipse.jpg) | Compare front crests, mask, cuff trim and silhouette on the same market background. |
| [Sprint](captures/districts/sprint.jpg) · [Gesture](captures/districts/gesture.jpg) · [Roof](captures/districts/form-on-roof.jpg) | Check ankle position, moving cloth and pose transitions. Earlier steps were too short at running speed. Foot reach now follows velocity and the door collision stays at the player's feet. |
| [Tank clearance](captures/districts/roof-camera.jpg) · [Walkthrough video](captures/districts/walkthrough.mp4) | The first recording showed a tank obscuring the player. The follow camera now shortens against the deck's obstacle bounds and returns to first person in very tight spaces. |

The outfits and motions are authored in JavaScript. The five requested cast members remain outside this prototype. The referenced external viewer does not supply any shipped assets. The optional GLB picker reads a local file in the browser and uses a model's named animation clips. A generated test triangle verifies binary loading, motion, switching and rejection of a damaged pack. Full character packs, compression extensions, root motion and retargeting were not tested. No model files were committed.

## Reproduction

1. Run `npm ci`, `npm run check` and `npm audit --audit-level=high` on Node 24. The 15 automated tests include a gate flood fill to every entrance, three river crossings, a reversible roof route for all 92 lots, summit boundaries, articulated motion and GLB playback. The public approach test also checks for prompts belonging to neighboring lots.
2. Run `npm run verify:leaf -- --profile --capture` in Chrome. It times three 39 s round trips along the avenue at 4 m/s after startup. It also exercises the fixed cameras, controls, light switch and portrait viewport.
3. Run `npm run verify:districts -- --capture` for the directory, 92 door round trips, 35 named destinations, summit return, five live roof tests, forms, local model handling and a 390 × 844 map interaction. [Recorded IDs and browser errors](captures/districts/checks.json). The 1440 × 900 screenshots from this route are separate from the timed run.

## Rendering budget

Measured on macOS, Apple M2 with ANGLE Metal, headless Chrome 159.0.8154.107. The 2560 × 1440 WebGL drawing buffer uses four-sample antialiasing, a cached 4096² shadow map and a full-screen contact-shadow pass. These are browser animation frame intervals on the automatic avenue route. They include browser scheduling. They do not measure isolated GPU time, startup, the character camera, every district or room loading.

| Build and run | Median | p95 | Slowest | Frames over 33.34 ms | JS heap after each return |
| --- | ---: | ---: | ---: | ---: | --- |
| [Summit build](captures/districts/profile-darwin.json) | 33.3 ms | 66.6 ms | 100 ms | 1,364 / 3,588 | 35.11, 35.49, 35.36 MB |
| [Earlier district build](captures/districts/profile-darwin-before-summit.json) | 16.7 ms | 16.8 ms | 16.8 ms | 0 / 7,021 | 34.66, 34.83, 35.40 MB |

The 16.67 ms target is **unmet**. The summit build showed frequent stalls. System load and storage pressure increased during the later test, including long delays outside Chrome. The measurements cannot separate renderer cost from host contention. The earlier run preceded the summit geometry and directory refinements. The last change to market arrival positions does not alter the timed path. The JS heap samples cover JavaScript allocations only.

Retest on an idle Mac with adequate disk space and on a Windows PC before drawing performance conclusions. Compare distant crowns, material overdraw, multisampling and the full-screen filter separately. Actual phone and tablet hardware remain untested. Vite reports a main bundle over 500 kB. Traversal near decorative props, fast jumps over intervening roofs, cloth intersections and arbitrary external rigs need further manual review.
