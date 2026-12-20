# Basin integration • district traversal #46

[Prior reference study](sand-references.md). The rendering and collision audit found two independent site generators and a rectangular exception around 42 houses. The archive duplicated government massing and signs. The 42 venue IDs are distinct, including eight groups of four with daily routes, storefronts and stair approaches. The ten two-sided avenue buildings serve the market. The courier and archivist have a separate manifest quest. Secondary clinic, instruction, craft and HQ desks share dispatch stages with civic sites. Keep one save record per quest. No changes to powers, character assets or the desert expedition.

Original concept, north at top, metres

    −562   government crown
    −500   civic square and radial routes
    −440   hospital and medical precinct west
    −362   puppet precinct east
    −200   weaving, training and supply lanes
     −49   low archive west of through road
      10   two market edges
      52   inspection plaza and defensive gate
     310   canyon

Use one registry for landmarks, transferable walk-in modules, roadside lots and roof links. Keep public address indices invariant. Reserve street widths, stair returns and room approaches before infill. Compare a gate walk and aerial framing at 330 m. Check connectivity, dispatch, all room returns, NPC routes and step heights.

## Previous dense layout

The named records, site and service addresses share the city registry. The 42 original houses retain their IDs and room assignment order. The first ten storefronts remain on the gate avenue. The eight other groups moved with their workers, suppliers, staircases and local paths. See the [address table](sand-districts.md). The archive retained its desk and delivery trigger, moved to (−33, −49), lost the old crest and rotunda and now uses a low roof. The central government residence at (0, −562) alone retains the crest, upper office and observation terrace.

Of 1,550 building records, 103 are accessible. The 1,159 secondary lots are architecture, with public ground floors confined to the existing addresses. The same seeded street plan supplies the map, road surface and frontage bearings. Twelve primary routes, eight curved cross routes and 37 court or access lanes connect the basin. The median nearest footprint gap for basin buildings fell from 11.98 m to 3.59 m, comparing enclosing circles and excluding the 43 transferred addresses in both samples. The 48 links connect 96 distinct flat roofs in pairs. Streets remain open below them.

Terrain remains 3 × 3 km and the original rim footprint is unchanged. A varying height profile and 26 shorter lateral ridges break the skyline. Steep erosion cuts are scenery. The new gate towers and inspection booths have collision.

## Visual checks

* [Before](captures/urban/before.jpg) and [after](captures/urban/basin.jpg) use the same 330 m drone pose. [South approach](captures/urban/approach.jpg), [reveal](captures/urban/reveal.jpg) and [overhead](captures/urban/capital.jpg) show the gate, market and central crown.
* [Gate](captures/urban/checkpoint.jpg), [avenue before](captures/urban/gate-before.jpg), [avenue after](captures/urban/gate.jpg), [plaza](captures/urban/plaza.jpg) and [north road](captures/urban/north.jpg) cover the original dead end. [Court](captures/urban/court.jpg), [deck](captures/urban/bridge.jpg) and [atlas](captures/urban/atlas.jpg) show the new connections.

## Engineering checks

The collision tests sample street centers at intervals no greater than 0.25 m, traverse every paired bridge in both directions and check the street underneath. Additional tests cover all existing checkpoint indices, daily NPC routes, staircase ascent and descent, entrance normals, expedition seals and room disposal. The UI checks use installed Chrome against port 5194. Run scripts/sand-urban.mjs for camera checks, scripts/sand-flight.mjs ../urban/basin for the overhead benchmark and scripts/verify-sand.mjs for the courier, archive, roof and reload.

Chrome 159.0.8154.110 on Apple M3 via ANGLE Metal at 2560 × 1440 returned the following frame intervals in ms.

| Scene | Median | p95 | Max |
|---|---:|---:|---:|
| 330 m panorama | 16.6 | 18.9 | 34.4 |
| Archive approach | 16.6 | 18.1 | 19.3 |
| Walking | 16.6 | 18.2 | 19.5 |

The 16.67 ms budget is exceeded at p95. JS heap after three travel circuits measured 58.1, 63.4 and 51.3 MB without forced collection. Long-run GPU retention and other devices remain untested. The browser checks cover representative paths and public entrances. Roof movement was tested in simulation on every link. Individual wall ornaments and bridge railings have approximate or visual-only collision.

The gate walk in scripts/sand-gate.mjs started at Z 49, moved north past the market and former archive obstruction, and [continued beyond Z −93](captures/urban/through-street.jpg). The script reads back the player's progress through the drone without transferring to another stop. The view at the north end shows where the road bends. This check is separate from the fast travel tests.

## Spacing revision #46

Match the owner's open 330 m aerial reference. Preserve public lots and court coordinates, select 28 primary lots per ward across the street network and retain up to two linked roof pairs per ward. Check the same drone pose, street view, room count, routes and bridge collision.

The [revised aerial](captures/urban/open-basin.jpg) shows wider gaps along the spokes and an open approach to the crown. The [street view](captures/urban/open-street.jpg) shows the market exit. The city now has 433 buildings including 103 accessible sites and 21 roof pairs. Performance numbers above predate this change.

## House clearance #46

Keep existing lot centers and landmark scale. Grow residential radii by 8% and height by 5%. Aim for a 2.8 m clear timber opening with raised shade and a wider stair. Check off-center walks, roof links, patrols and the street and aerial drone views.

[Market](captures/urban/scaled-market.jpg) and [doorway](captures/urban/scaled-door.jpg) show the new frame and awning clearance. The [aerial](captures/urban/scaled-basin.jpg) retains all 433 centers. Four stair houses keep their previous heights for running traversal. The steps project 1.62 m to clear service lanes.
