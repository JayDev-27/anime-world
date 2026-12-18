# Enies Lobby streets and falls · local review

18 December 2026, [#58](https://github.com/JayDev-27/anime-world/issues/58). The [civic study](water-seven-civic.md), [approach](enies-approach.md) and the owner's two illustrations supplied today are the visual sources. The frontal image shows nested stone arches, teal-blue reveals, gilding, clock, narrow upper windows, fountain and varied ochre roofs. The aerial image places closely spaced terra-cotta blocks on two sides of a straight ceremonial avenue. The waterfall has an almost white curled lip, long distinct cobalt channels and broken pale veils below. Neither view documents the side entrances or individual residents. The new passages, terraces, stone designs and supporting cast are original interpretations. No reference imagery ships in the game.

## Plan

Local metres relative to x 760. Keep the north–south axis at x 0. Carve two vaulted public walks through the court wings at x ±22.75, z −145…−177. At z −186 climb to viewing galleries behind the court with two sets of steps each, retaining the through bridge. Use the same dimensions for stone and collisions. Retain existing street addresses and stop indices. Frame the main street with tile roofs, window casings, banners, pale paving and brass inlays. Give the court residents distinct shifts, clothes, props and reactions. Test doorway and stair clearance, focus, stopping distance and the routes back. Compare the same street walk, front of court and waterfall with fixed daylight at 1440p. Check the island and a close conversation separately.

## Street-level extension

The owner's aerial view establishes two straight rows of warm masonry. Recess the eight inner fronts below the first storey to create two original pedestrian routes at x ±13.35 from z −48 to −135. The upper silhouettes and all existing doors stay fixed. Local section along either frontage, in metres from the centre line

```
  9      11.50      13.35     15.25     18
 tree   |====== upper storey ==============|
        pier      walkway     counter    door
```

Use turned stone piers, brass shoes, patterned ceiling joists, office displays, recessed glass and changing awning colours. Keep the centre free while clerks and mess staff stand at the sides. Verify crossings between every pier, both longitudinal walks, a return trip and the moving time after the reporter conversation. Keep camera resolution and shadows unchanged.

## Local review

The east and west porticos run below eight offices. Curved bays have projecting sills, blue glass and metal glazing bars. The street now has compass inlays, a high clock, striped shades, painted doors and lanterns. The street and gallery shots showed a few issues during the build. The court sign extended behind two pillars, the public arcade had a blank overhead slab and the first display shelves had identical paper notices. The current version narrows and projects the sign, spans the centre with coffered bays and changes the stores by department. For example, the Chart Bureau has brass dials and rolls, Dispatch has drawers and sealed orders, and the Watch Mess has stacked plates and tea tins.

Two public arches now pass through the solid wings. Both galleries cross the drop to the Tower Promenade and have return flights to the rear plaza. The deck is at y 7.22 m with 26 risers of 18 cm per flight. Outer strips of paving follow the curved tower base. Compared with the previous [garden review](enies-gardens.md), the same half-metre sample of the local surface increases from 27,939 to 29,934.5 m². The shared movement code deducts station furniture. Flooding the resulting grid from Judicial Pier reached all 119,579 walkable samples, all 26 court destinations and 84 door approaches across 44 interiors. This checks static connectivity at 0.5 m spacing. It excludes temporary obstructions by the population. Gaps past railings, open sea, masonry and trunks remain solid boundaries.

There are 48 named outdoor residents across seven jobs. Duty schedules hold position and stride together during conversations and at route ends. A conservative visibility check skips actors behind the solid cores of street offices while retaining the open walks. Only in-view actors and nearby speakers need posing, and the next close outfit is prepared ahead of the player. The street planters use smaller spatial groups for distance selection. The 114 m fall uses a curved crest and channels that accelerate with depth. A single instanced batch adds 5,200 seeded drops with ballistic trajectories. No reference images, downloaded meshes or video appear in the scene.

### Reproduction

Run `npm run check` and start `node_modules/.bin/vite preview --port 5220 --strictPort`. In another shell run `DIR=avenue-measured node scripts/verify-avenue.mjs`. The script enters from the Main Gate, repeats the same camera stops as the baseline, approaches the reporter in East Arcade, opens conversation, asks for news, closes the exchange, crosses the gallery, runs the porticos, visits the falls and returns to the street. It checks reported browser and shader errors. The captures below stay in the ignored local references folder.

[Street](../references/sea/avenue-measured/Judicial-Avenue.jpg) · [Court](../references/sea/avenue-measured/Courthouse.jpg) · [Arcade](../references/sea/avenue-measured/East-Arcade.jpg) · [Reporter](../references/sea/avenue-measured/Reporter.jpg) · [Stairs](../references/sea/avenue-measured/Stairway.jpg) · [Gallery](../references/sea/avenue-measured/Falls-Gallery.jpg) · [Spray](../references/sea/avenue-measured/Court-Lookout.jpg) · [East walk](../references/sea/avenue-measured/East-Walk.jpg) · [West walk](../references/sea/avenue-measured/West-Walk.jpg)

### Performance

The garden baseline on Chrome 159 with Apple M2 at 2560 × 1440 measured 16.7 ms median, 16.7–16.8 ms p95 on four short route samples. Before the spatial grouping and outfit prefetch changes, one street run had 11 intervals over 100 ms, 133.3 ms p95 and 283.4 ms maximum. Load varied between runs. The cause of that outlier could not be isolated. The next expanded checks included movement after dialogue and along both porticos. An [earlier run](../references/sea/avenue-reviewed/timings.json) measured 16.7 ms median with p95 at 16.7–16.8 ms and zero intervals over 100 ms. A [subsequent pass](../references/sea/avenue-verified/timings.json) slowed down to 33.3 ms median on portions of the route, with p95 as high as 66.7 ms. The fixed sample count carried the player into the far wall on this pass. The updated test measures moving segments between landmark coordinates, samples stationary stops over 150 animation frame intervals, and measures an empty tab before and after the trip. It also records sampled JS heap usage. It cannot measure GPU memory or confirm every frame reached the display. Startup, extended play sessions, mobile and other GPUs remain unverified. The existing shared tree bundle exceeds Vite’s 500 kB advisory.

## Follow camera and cliff review

The two additional owner screenshots show boxes penetrating the inner gate drum near z −36 and oversized leaf cores beside the waterfall. Remove the box vines. Keep the emerald inset behind arched glazing and gilded trim. Give the rim small connected crowns and grounded shrubs, darkest at the root with folding leaves at the edge. Reuse the sea preview swimmer rig for exploration. Keep interaction tests at the player's feet, travel heading independent of view, and shorten the trailing camera before it intersects solid geometry. Test full-body framing, blocked movement, jumping, swimming, moving between rooms and returning to both destinations. Check the gate, the rim and moving water at the supplied 864 × 711 viewport as well as the desktop route.

### Third-person review results

The sea preview used the interaction camera for walking and only showed its passenger during swimming. The same passenger now walks, runs, jumps, enters rooms and rides the launch. The follow camera retracts near walls while the interaction camera continues to check doors and speakers from the player position. Turning the camera while stationary keeps the last travel direction. The conversation, train and panorama keep their own framing. Alex and Anya's rigs are unchanged.

At the supplied viewport the Inner Gate now shows gilded emerald panels and separate arched bays, with the protruding box vines removed. The Cliff Garden has forked branches, layered crowns with folded leaves on the underside, and lower flowering ground cover. The sea shader combines crossing swells with moving highlights, foam and distance filtering. The first swim review showed the passenger staying horizontal after returning to the harbour. The land pose now resets hip rotation, with a regression test for the height of the rendered body after a swim and after changing rooms.

With the preview running on port 5220, use `node scripts/verify-follow.mjs` for the 14 framing checks at 864 × 711, DPR 1.5. Both new destinations are in the travel menu. The route passed with no browser errors.

[Inner Gate](../references/sea/third-reviewed/Inner-Gate.jpg) · [Cliff Garden](../references/sea/third-reviewed/Cliff.jpg) · [Shrubs](../references/sea/third-reviewed/Shrubs.jpg) · [Court Lookout](../references/sea/third-perf/Court-Lookout.jpg) · [East walk](../references/sea/third-perf/East-Walk.jpg) · [Room](../references/sea/third-reviewed/Room.jpg) · [Swim](../references/sea/third-reviewed/Swim.jpg) · [Return](../references/sea/third-reviewed/Return.jpg) · [Launch](../references/sea/third-reviewed/Launch.jpg)

The [third-person route](../references/sea/third-perf/timings.json) ran with `DIR=third-perf node scripts/verify-avenue.mjs` on Chrome 159.0.8154.110, Apple M2 via ANGLE Metal, 2560 × 1440. All 14 samples had a 16.7 ms median, 16.7–16.8 ms p95, maximum 16.8 ms and no intervals above 100 ms. Sampled JS heap ranged from 80 to 106 MiB, ending at 101 MiB after returning to the avenue. Empty-tab medians were 16.7 ms before and after. These are short animation-frame samples under the conditions of this run. The earlier variability and untested devices described above remain relevant.

The full check passed 153 tests, lint and production build. The audit reported zero vulnerabilities.
