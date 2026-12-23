# Enies Lobby waterfront · #58

18 December 2026. Continue the [street and aerial study](water-seven-civic.md) and [owner's approach illustrations](enies-approach.md). The aerial view places the town inside the waterfall. Only the outer sea and the seaward ends of the approach are at water level. Preserve that drop. The timber piers, planting, tide gauges and harbour staff are original additions for gameplay. The source images do not establish their dimensions.

## Plan and scale

Local metres relative to x 760. Dry paving and plank tops are at 2.54 m and the undisturbed sea is at zero.

    −382   rear shore of the oval keep
    −128   centre of waterfall, radius 150
     +27   walks leave gate gardens at ±29
     +56   transverse piers from ±16 to ±48
     +72   walks rejoin station
     +93   platform ends before active railway

Use the same extents for timber piles, walking, ocean entry and climbing. Preserve the gate sightline. Layer salt-darkened planks, brass caps, mooring hardware, striped awnings, shade trees and clothing details. Check running and jumping into the sea, a swim to another landing, the rear shore, blocked rail traffic and return to the train. Inspect all destinations from third person and repeat the timed avenue route at 1440p.

## Under the decks, 23 December 2026

The owner found invisible walls in the water. Whole piers, the railway, the Bridge of Hesitation, Water Seven's jetties and wide boxes round its anchored ships used to block swimmers. `src/world/one-piece/maps/shallows.js` now lists what stands in the water: quays, posts, columns, brick pillars and hulls. Swimmers pass under everything else and duck below the rails. Nobody climbs up through boards. The sea no longer draws a shoreline round a timber deck, which had filled the water below it with white foam. `test/sea-tide.test.js` swims these routes. The launch keeps out of the decks and the railway.

At Water Seven the quay beams cleared the canals by 1.8 m and a Yagara Bull stands 3.36 m to its crest. The Grand Canal and West Canal now leave the city under arches, and a rider can sail out and back. The Grand Canal opening grew from 8 m to 15 m. The East Canal still ends at the low railway. Mooring posts no longer stand up through the bridges at z 5 and z 69.

`src/world/one-piece/maps/saddle.js` holds the riding rules. Lane, loose, moored and ridden bulls keep 2.3 m between body centers, so none passes through another. F leaps from the bank into the saddle and back. In the water F climbs onto a bull within reach, or calls one that surfaces alongside. Far from land F slips over the side, and the bull waits until its rider is 45 m away. This replaces the old jumps back to the harbour. A commuter whose bull is taken rides along on the back seat. The railway now starts at x = 10, clear of the arch. An arriving engine still fits on it.

The Enies Lobby portal moved from the avenue to the open corner of the pier east of the station, (783, 83.5), and faces the main gate.

## Traversal review

The sea preview used both a station check that disabled diving at Enies Lobby and a navigation circle that stopped short of the station. The two ocean regions now overlap. Outside the falls the launch and swimmer share the same geography, with more hull clearance for the boat. Building foundations, bridge piers and the drop below the falls still block movement. The new east and west walks connect the station and gardens. The sheltered side basins have their own climb points. The crossing through the deep water passes around the east end of the railway. The launch can return to Water Seven or the passenger can dive and climb onto Enies Lobby.

Choose Sunrise Pier, Sunset Pier or Keep Shore. Run off an open edge, jump with Space while moving, or use R to dive. Swim with the movement controls and climb near shore with E or Space. E in open water returns to the departure point. Touch users have a separate jump control.

The 0.5 m connectivity test now reaches 30,779.75 m² of walkable samples from Judicial Pier, compared with 29,934.5 m² before these walks. All 84 door approaches across 44 interiors remain connected. The shoreline sweep found two invalid return positions near the keep. The revised landing search checks farther inland, avoids pier planters and found dry exits for all 4,541 qualifying samples. Moving residents are checked separately from this static test.

Run `npm run check`, start `node_modules/.bin/vite preview --port 5220 --strictPort`, then run `node scripts/verify-tide.mjs`. The Chrome route uses the actual destination menu and controls to check 30 locations, including Judicial Pier. It enters one room for each of the ten departments, returns to the street, swims from all three coastal stops and climbs onto another landing. The route uses 1180 × 784. The test covers a sample of movement from each stop, with exhaustive door coverage in the simulation tests. The initial return shot revealed an obstructed landing next to a tree. The follow camera now rises near a wall when swimming. Shore exits move off the planter axis, and near foliage clears the line of sight during camera retraction.

### Frame times

Run `DIR=tidal-final node scripts/verify-avenue.mjs` against the same production preview. Chrome 159.0.8154.110, Apple M2 via ANGLE Metal, 2560 × 1440. The final 14 samples covered the main avenue, courthouse, lookout, a conversation followed by running, stairs, both porticos, Falls Gallery and the return. Thirteen had median 16.7 ms. Falls Gallery measured 33.4 ms median and 50.1 ms p95. Across sections p95 ranged from 16.8 to 50.1 ms, maximum 66.7 ms, zero intervals over 100 ms. Sampled JS heap ranged from 85 to 104 MiB, ending at 88 MiB. Empty-tab median was 16.7 ms before and after.

The previous run reached 66.6 ms median and two stalls over 100 ms at Falls Gallery. The final build separates smaller groups of nearby architectural details for culling, and uses asynchronous GPU visibility checks to skip redundant mirror passes behind opaque walls. Other load varied and the difference cannot be attributed solely to those changes. Sustained 60 fps at the gallery, longer sessions, GPU memory, Windows and physical mobile devices are unverified. The production build still reports the shared trees chunk over Vite's advisory threshold.

Local captures are under the ignored references directory. [Swimming](../references/sea/tidal-camera/Keep-Shore-splash.jpg) · [Landing](../references/sea/tidal-camera/Sunrise-Pier-return.jpg) · [Reporter](../references/sea/tidal-final/Reporter.jpg) · [Frames](../references/sea/tidal-final/timings.json)
