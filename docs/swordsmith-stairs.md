# Swordsmith Valley · walkable stair galleries

[Issue 59](https://github.com/JayDev-27/anime-world/issues/59) · [Interior study](swordsmith-interiors.md)

## Walking the route

Walk through the centre of the entrance. With the camera facing straight in, W enters the room, S returns to the landing, D climbs the first flight and A descends. Release to stand on a step or hold Shift to climb faster. Drag to orbit. Movement follows the camera, including on the touch pad.

For the second flight at the inn, pass through the opening at the top, follow the railing back to the other end of the gallery and turn onto the next flight. Walk back downstairs to leave through the same door. M allows fast travel from a flight. There is no stair prompt, timed climb, fade or floor change button. You can pause or reverse on the sill.

## Plan and evidence

Archived view 44 shows pendant light, plank edges and paper grids. Views 61, 63 and 69 in the [village study](swordsmith.md) support blue aerial perspective, cool roof rims and irregular sunlit grasses. The stair plan, animals and street planting are inferred.

    −Z  furnished room and central aisle
        west opening    railing       east opening
    +Z  (−3.1,d+1.1)  → 16 treads →  (3.1,d+1.1)

Room groups sit 3.2 m apart in one scene. A 2.2 m deep gallery extends beyond the south edge d of the furnished room. The 16 cedar treads run from X −2.16 to +2.16 with 27 cm run and 20 cm rise. Guards close each drop. The slope under the hips is continuous. Leg joints resolve to individual treads, with the free foot coming to rest next to the planted one. The inn uses the previous foot height to select between overlapping flights. Jumping on the stairs is disabled.

In the first Chrome pass the second flight covered the entire camera on the middle landing. The camera now checks the pitch along the whole boom. An orbit near the rail still cropped the head, so the boom can slide around the edge of a slab. Tight turns can move the camera off the requested axis. A fragment test now clips only the foreground portion of a rail between the eye and the traveler. A cut in the nearer handrail is visible from some side angles. Pendant lights can still enter the frame. Compare the [entry](captures/swordsmith/entry.jpg), [climb](captures/swordsmith/climb.jpg), [side view](captures/swordsmith/side.jpg), [middle landing](captures/swordsmith/landing-1.jpg) and [descent](captures/swordsmith/descend-1.jpg).

## Reproduction

- `node --test test/swordsmith-stairs.test.js` samples 11 points on each actual shoe sole, 100 poses per tread at three body scales in both directions. It checks the overhanging nosings and stationary support centers. The orbit sweep uses 161 positions, three lateral offsets and 72 yaw angles. It checks camera distance, not image composition.
- `node scripts/verify-swordsmith-levels.mjs` uses ordinary keyboard movement in the inn. It checks stopping and reversing on all four traversals, orbit, jump suppression and walking between flights.
- `ALL_FLOORS=1 node scripts/verify-valley-doors.mjs` places the player outside each door, walks inside, visits each floor, descends and checks the return coordinates. FIRST_DOOR is inclusive and END_DOOR is exclusive. The separate route test explores a half-metre collision grid from the village stop to each entrance.
- `node scripts/verify-swordsmith-story.mjs` checks the archive route, touch controls on the [narrow screen](captures/swordsmith/phone-climb.jpg) and travel from mid-flight.
