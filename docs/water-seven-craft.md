# Water Seven • working waterfront

[Local study for #58](https://github.com/JayDev-27/anime-world/issues/58), 18 December 2026. Builds on [household measurements](water-seven-households.md). The first layouts varied by measurement but shared an entrance axis. Faces used ellipsoids, rod brows and stacked cylinders for clothing. Keep the campaign travelers untouched.

## View register

Local study frames are in ignored references/sea/study2 and references/sea/tavern. Original series animation by Toei Animation. Individual frame credits and exact measurements are unknown. Dates below are broadcast dates where available. Other undated galleries were studied 18 December 2026. All people and shop designs here are original interpretations.

| Source | Observed | Uncertainty |
| --- | --- | --- |
| [TVmaze 230](https://www.tvmaze.com/episodes/256354/one-piece-2005-04-24-the-adventure-in-the-city-of-water-aim-for-the-giant-shipyard), 24 April 2005, 0 | Low angle crew, shoulder and height contrasts, wrapped waists, boots | Foreshortening |
| [Plex 232](https://watch.plex.tv/show/one-piece/season/8/episode/232), 8 May 2005, 1 | Bench in profile, tool grip, downward gaze, timber bracing, floor opening | No complete building footprint |
| [ABEMA 231](https://abema.tv/video/episode/5-38_s10_p231), 1 May 2005, 7 | Seated exchange inspection over a table | Head angle and lens exaggerate eyes |
| [Plex season gallery](https://watch.plex.tv/show/one-piece/season/8), undated, 11 | Exchange seen from above, sofas facing each other around low wood table | Entry position unknown |
| [Apple TV](https://tv.apple.com/de/episode/der-plan-fur-ein-neues-schiff/umc.cmc.44pjdxggws7eowpoz3058e8kl), undated, 10 | Side desk, task lamp and plans at a bank of windows, low seating elsewhere | Use as a drawing room reference only |
| [Crunchyroll](https://www.crunchyroll.com/watch/G6NQJW836/eternal-farewell-nico-robin-the-woman-who-draws-darkness), undated, tavern 1 | Low counter view, wood ribs, loose printed shirt and hanging chain | View cropped |

## Concept sections and construction plan

Use an adult eye line around 1.68 m with individual stature, a tapered jaw, a narrower head around one seventh of standing height, fitted fabric over shoulders and waist, folded collars, shaped sleeves, tapered trousers and inked eyes. Hold tools relative to wrists. Alternate pauses, prop handling, weight transfer, work and conversation. Draw near rigs in shared batches. Keep far geometry economical.

    café       tiled floor • corner bar • stools and settees
    yard       keel cradle to port • open trestles • loft tackle
    exchange   meeting carpet • facing sofas • safe
    apartment  window desk, sleeping nook or bunk bay • personal effects

Use metres. Keep the entrance at (0, 3.06) and the landing at (2.38, -1.06). Reserve clear travel lanes and derive collisions from occupied furniture. Vary depth and composition by trade. Compare identical entrance, conversation, upstairs, street and walking cameras with references/sea/showcase. Recheck every route and both stair directions, pose continuity, mobile interaction and 1440p frame times.

## Review findings

The original entry at z 3.06 cropped the bartender and hid most of the hull. Start at z equal to depth minus 0.87 m, capped at 5.78 m. The stair landing stays put. Tests check each entrance, footprint, service point, keeper aisle and both landings. Aisle checks exposed chart desks touching counters and display racks in front of side counters. The layout now separates those fixtures. One side bar has three stools with gaps for service.

The final set uses ten ground-floor arrangements and four upstairs arrangements. Inspect the comparison sheet at references/sea/port-life/trades.jpg. Each row follows the trade list in groups of four. The last row shows the bunkhouse, atelier, study and loft. All frames use actual address plans. Only the template comparison uses a fixed standalone camera. The remaining screenshots come from play.

- Compare the entrance and the first greeting at Canal Café with Dock One. Look at the jaw, eyelids, hair clumps, turned collar, eye highlights and cloth band. Compare the side bar, occupied booth and tiled floor with the yard's keel, timber stock and open trestles. Compare the arcaded staircase with the workshop rail and exchange stone steps.
- Wait through the two workstations, then use Destinations to move through lunch, evening and the night watch. Café guests take turns speaking, reading and drinking before leaving at night. Their gestures are ambient. The owner is the conversation target. Street workers pause on their existing routes. Tasks are authored cycles and tool poses, without persistent production or sales.
- The room uses procedural lighting aligned with the window spacing, soft contact shadows from furniture footprints and additional sleeping area details. Rooms remain separate scenes. Windows, household clutter and the skyline outside the glass are decorative. The buildings share joinery, component meshes and a common stair location.

Use npm run check and run scripts/verify-households.mjs with SEA set to the local production preview URL and CAPTURE_DIR set to references/sea/port-life. Results on Chrome 159.0.8154.107, Apple M2 via ANGLE Metal at 2560 × 1440, 90 animation frame intervals per window. Heap is the browser's JS estimate.

| Local play sample | Median ms | p95 ms | Maximum ms | Heap MiB |
| --- | ---: | ---: | ---: | ---: |
| Café | 16.7 | 16.7 | 16.8 | 52 |
| Conversation | 16.7 | 16.8 | 16.8 | 57 |
| Street after speaking | 16.7 | 16.7 | 16.8 | 51 |
| Three repeat visits | 16.7 | 16.8 | 16.8 | 49 |

The independent outdoor route before the final stair trim measured 16.7 ms median and 16.7–16.8 ms p95 on Shipwright Street, the walk, Market Terrace and Grand Canal. No intervals above 100 ms occurred in the timing windows. The final household route completed without page or console errors, including the 390 × 844 conversation check. These are short samples after arrival. Scene construction, sustained frame rate, hardware phones, other GPUs and GPU memory have no measured guarantee. The shared trees chunk is still above the Vite warning threshold.

The automated suite passed all 119 tests, including the sixteen occupation pairs, break priority, conversation override, occupied floor rectangles and worker paths. A generated plan differs in measured placement and fixtures. The test cannot judge whether two interiors feel distinct.
