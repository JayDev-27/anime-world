# Water Seven • households and shifts

Local review for [#58](https://github.com/JayDev-27/anime-world/issues/58), 18 December 2026. Continue the [inhabited streets study](water-seven-life.md) and its locally inspected front, canal, dockworker and street views. Campaign saves and traveler meshes stay unchanged.

## Evidence

- [ONE PIECE.com, 230](https://one-piece.com/anime/230/index.html), 24 April 2005. Canal arrival, food stalls and transport. Scale uncertain.
- [ONE PIECE.com, 231](https://one-piece.com/anime/231/index.html), 1 May 2005. Exchange and entrance to Dock One. Supports currency and carpentry trades. Floor plans unseen.
- [ONE PIECE.com, 232](https://one-piece.com/anime/232/index.html), 15 May 2005. Shipyard workers, timber cutting and rigging specialities. No work timetable.
- [TVmaze still for 230](https://www.tvmaze.com/episodes/256354/one-piece-2005-04-24-the-adventure-in-the-city-of-water-aim-for-the-giant-shipyard), broadcast 24 April 2005, frame artist unknown. Low angle, large hands and shoulders, bandanas, open workwear. Use original inhabitants and original dialogue.

## Concept study and plan

The previous counter was identical for every address and one bedroom served the entire port. Generate each storey on demand using its building ID. Give both entrances the same household. Evict old rooms and dispose of GPU resources. Keep a clear path from the door to the stairs and derive collision from the furniture placed.

    north     trade equipment • keeper aisle • stair
    middle    workbench / display            • path
    south     seating / stock   entrance     • path

Dimensions are design estimates in metres. Vary wall spans, bays, window positions, furniture footprints, material palettes, family belongings and trade tools. Use layered timber, metal, pottery, bedding and fabric. Use original adult rigs with head, eye, jaw, arm, wrist, knee and foot motion. Blend distance-based detail, turns, gestures and conversations. Tie work, breaks and errands to a local port clock.

Check all 524 plans twice, both storeys, shared doors and walkable paths. Capture café, yard, bedroom and conversation closeups. Walk, sail, ride the train and repeat the 1440p timing route.

## Local review route

From Destinations, select Canal Café, enter with E and talk with F or tap the interaction prompt. Ask about work, the household, or the street. Choose a response by number or tap it. Escape closes the exchange and a second greeting recalls the last topic for this visit to the game. Take the right staircase to see the object the owner described. Use Destinations to wait for lunch, evening or night. The port clock advances one hour every twenty seconds of play.

Take the same view from Dock One. Walk straight to the large timber door, enter and compare the hull, overhead blocks, oars, porthole and bunks with the café. For moving conversations, head along Shipwright Street until someone is approaching. The walker pauses for the conversation and then resumes their route.

The first comparison caught repeated shelving, buttons covering dialogue, and the settings shortcut capturing Escape. The second pass replaced sections of the shelving with appropriate equipment, moved replies into their own layout, and gave conversation first use of Escape. The wait control also exposed a missed interaction input during the first frame after the menu closed.

The generation key is the address plus the storey. Both doors share an owner. Five recently used interiors stay warm. Tests check disposal of evicted instances, rebuilding after a visit, sixteen trades, 917 unique full names, both directions of the exterior access network and 1,048 distinct floor signatures. The signature uses fixture types and their footprints rounded to decimetres. It excludes names, colours and IDs. Furniture positions drive collision. Small goods are decorative.

The port is a designed interpretation. Reusable building parts, trade-specific sets, six household interests and shared occupational lines provide variation. Routines use authored routes and timed actions, with no inventory or income simulation. Shopkeepers remain available through the night. Passengers on moving launches are scenery. Conversation history lasts until reload. Counts describe the entire map, with residents drawn near the player and one shopkeeper active in the current interior.

## Measurements and limitations

Chrome 159.0.8154.107 on Apple M2 with ANGLE Metal. Local production build, 2560 × 1440 drawing buffer. Each row uses 90 consecutive animation frame intervals after arrival. The first four measurements come from scripts/verify-households.mjs. The last four are an independent repeat with the same frame sampler on a fresh page. The repeat starts at Shipwright Street and walks forward for 90 frames before visiting the terrace and canal.

| View | Median ms | p95 ms | Max ms | JS heap MiB |
| --- | ---: | ---: | ---: | ---: |
| Café | 16.7 | 16.8 | 16.8 | 46 |
| Barista conversation | 16.7 | 16.7 | 16.8 | 49 |
| Street after talking | 16.7 | 16.8 | 16.8 | 50 |
| Market after three café returns | 16.7 | 16.7 | 16.8 | 46 |
| Shipwright Street | 16.7 | 16.7 | 16.8 | 63 |
| Walking | 16.7 | 16.8 | 16.8 | 56 |
| Market Terrace | 16.7 | 16.8 | 16.8 | 45 |
| Grand Canal | 16.7 | 16.7 | 16.8 | 38 |

The full railway, canal, stair and terrace smoke test passed. A concurrent browser run reached 50 ms p95 at the market. An earlier single-browser street test saw 33.4 ms p95. Updated the crowd to skip offscreen joint work while retaining route progression. The latest separate runs recorded no intervals above 100 ms and no console errors. These short samples exclude loading and scene transitions. They do not establish a sustained minimum. Actual phones, other GPUs, long-session memory and GPU memory remain unmeasured. The 390 × 844 check uses desktop Chrome emulation.

Local comparison images are under references/sea/showcase. The route verifies both shop addresses, the café keepsake, dialogue during street movement, two upper floors, three repeat visits, shift changes and narrow-screen replies. The full application check passes 118 tests. The build still prints a shared chunk size warning.
