# Enies Lobby garden routes

18 December 2026 · [Realm 02, #58](https://github.com/JayDev-27/anime-world/issues/58) · local pass

See the [frame register](water-seven-civic.md), [gate studies](water-seven-passage.md) and [two owner-supplied views](enies-approach.md). In the frontal illustration the stairway winds between broad yellow-green crowns and darker undergrowth with an almost continuous low border. The overhead illustration shows green margins around the pier, approaches and final island. The specific species and paths behind the towers are uncertain. Use asymmetric coastal trees, wind-bent blades, layered shrubs and small wildflowers as an interpretation. Retain the blue door and the port's daylight.

## Plan

    z +72 to +20   open both causeway verges, clear the rail at the pavement
    z +20 to −14   walk around either side of the main gate via the wings
    z −14 to −42   twin garden routes around the second gate
    z −256 to −318 retain the rear bridge with an open centre between bollards
    z −318 to −381 open the keeper's island, entry arch, east and west lawns

Use the same local ground plan for grass and foot placement. Preserve the paved avenue at 2.54 m. Keep the gate pillars, trunks, footings and precipices solid. Use local coordinates with a 760 m world offset on X. Near grass blades are geometry with a fixed root, tips carried by a common wind field, and lower work at distance. Verify approaches in both directions, reachability from the pier, a direct walk past the former end, room and rail returns, camera-height views, a panorama and measured walks. Baseline with the same lighting in [the gatehouse capture](captures/enies/gatehouse.jpg) and [panorama](captures/enies/panorama.jpg).

## Local results

The release at 772b22e restricted the approach to the central pavement and stopped the bridge at z −317.62. Sampling the local walking function on the same half-metre grid (x ±123, z −384…94 inclusive) gives 21,630.5 m² for that revision and 27,939 m² here, about 29% more exterior ground. This estimates collision area before shared train-station furniture checks. The independent flood fill using the full walking function starts at Judicial Pier and reaches every destination and all 84 thresholds.

The two side routes pass the round towers at x ±34. Walk along either side of the Tower of Justice to the Bridge of Hesitation. The former chain is gone. A vaulted corridor crosses the keeper island from the landing to the seaward lawn. The new promenade and four garden destinations use the existing movement controller. The sea, cliff drops, solid masonry, planted trunks and building interiors outside the marked doors remain separate from the walking surface.

There are 74 branching trees including the avenue plantings. The first run exposed non-finite branches on the west side, where negative seeds indexed outside the canopy widths. The revised generator converts those seeds to unsigned integers. The geometry test checks all generated branches, crown placements, grass matrices and visibility after returning from a distant view. Foliage uses smaller spatial batches near the gate. The reflection keeps tree silhouettes and excludes the short grass. Blades fade with distance as the coloured ground takes over.

### Verification

Run `SEA=http://localhost:5220/ CAPTURE_DIR=references/sea/gardens-reviewed node scripts/verify-gardens.mjs` against the production preview. The script uses the direct entry, walks onto the east verge, follows the promenade, crosses the former end, goes through the keep to z −369 and returns to the bridge. It checks console and page errors, then verifies the return to the gate. [Gate](../references/sea/gardens-reviewed/gatehouse.jpg) · [Grass](../references/sea/gardens-reviewed/grass.jpg) · [Orchard](../references/sea/gardens-reviewed/orchard.jpg) · [Seaward garden](../references/sea/gardens-reviewed/lawn.jpg) · [Timings](../references/sea/gardens-reviewed/report.json). These captures stay local.

Chrome 159.0.8154.110 on Apple M2, ANGLE Metal, 2560 × 1440. The final two 120-interval walks both measured 16.7 ms median, 16.7 ms p95, 16.8 ms maximum, zero intervals over 100 ms and 75 / 76 MiB JS heap (verge / keep). The initial verge run before tuning measured 50 ms median and 66.7 ms p95. An intermediate pass still showed two stalls above 100 ms. Scheduling and system load varied across runs. These samples cannot establish sustained 60 FPS, cold-start performance or results on other GPUs or phones. The shared tree bundle still exceeds the Vite warning threshold.
