# Enies Lobby from the pier and above

18 December 2026 · [Realm 02, #58](https://github.com/JayDev-27/anime-world/issues/58) · [Street and aerial sources](water-seven-civic.md) · [Gate and sea train study](water-seven-passage.md)

The owner supplied two additional illustrations in chat on 18 December. Original artists and dates are unknown. The frontal view shows stepped white cornices, green panels edged in gold, narrow round-headed windows, dark blue doors, flags and a planted approach. The aerial view shows a much narrower front gate, dense warm rooflines, a distant white keep, a central avenue and foam continuing around the basin. These are different interpretations of the entrance. Use the first for materials and the second for the view down the avenue. Keep the full-width passage and the working train in both.

## Plan in local metres

    +86 pier → +68 frontal camera → +13 moving doors → −36 second gate
    −42 to −145 streets → −161 court → −247 tower → −318 guard line

Keep the clear 11 m opening through the original gatehouse. Stack the clock, glazed arcade, cornice, lettering and roof lantern above the moving doors. Add gold trim, slate glazing, pale stone and planted margins without narrowing the collision path. Use pitched and parapet roofs on the existing block footprints. Keep the rear crossing and place the new outer keep behind the barrier. Use the existing waterfall centre (0, −128) and 150 m lip for both the distant foam and the moving sheets.

Check the front from the centre of the causeway, the aerial view and the return to the rear crossing at the same daylight setting. Recheck entrance reachability, gate clearance, tower to barrier and back, frame times and production build. No character or image assets are imported.

## Aerial revision

The first aerial comparison showed an exposed rectangle, a flat basin floor and too much space between the front and rear landmarks. Extend the existing east and west streets along a segmented cliff from z −54 to −174, preserving the central court and the through lanes at x ±70. Add eight public addresses each side at x ±81 and ±99. Use the same strip widths for collisions and stonework. Keep room IDs 1024–1027 for the original court and tower. Check every door from the pier, both sides of the court and the new lookout. Blend airborne spray into the abyss below the island.

## Route review

[Gatehouse](captures/enies/gatehouse.jpg) · [Panorama](captures/enies/panorama.jpg) · [Court Lookout](captures/enies/lookout.jpg)

The first cliff test found too little clearance on the outer street at z −87. Widening the rim kept the buildings and their doorways clear. The original east lookout still framed rocks in front of the falls. The new 8 × 6 m platform projects over the cliff at z −123 with a clear view down the waterfall. The two sides and end stop movement. The level causeway preserves the original accessible approach instead of modelling the steps in the illustration.

The half-metre route check reaches 84 door thresholds for 44 rooms from Judicial Pier, including 16 new addresses, and reaches the rear barrier. In Chrome, the civic route test recorded the gate, the ten building uses, the court clerk, the bridge in both directions, the far guard line and the panorama. The final balcony and foam adjustment was checked separately in the production preview. Run `CIVIC=1 SEA=http://localhost:5220/ node scripts/review-passage.mjs` to repeat against Vite preview.

Chrome 159 on Apple M2, 2560 × 1440, 120 animation intervals per walk before the lookout revision. The avenue and rear bridge both measured 33.3 ms median and 33.4 ms p95, with zero intervals over 100 ms. The JS heap was 103 MiB on the avenue and 67 MiB on the bridge after visiting the rooms. The previous blank-tab check also measured 33.3 ms. Sustained 60 FPS, lower-memory devices and mobile performance remain open. The back of the keep remains scenery beyond the guard chain.
