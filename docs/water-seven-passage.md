# Water routes and judicial district • #58
18 December 2026, local review. See the earlier tides study for the baseline measurements. Stills stored under ignored references/sea/passage. Dates below are episode air dates where established. Other gallery dates are unknown.

## Reference register
- [One Piece staff, episode 230](https://one-piece.com/anime/230/), 24 April 2005. The party rides Yagara toward the centre and takes a water elevator. [ABEMA](https://abema.tv/video/episode/5-38_s10_p230) and [Plex](https://watch.plex.tv/show/one-piece/season/8/episode/230), Toei frames 0-4 and 0-0, give a saddle-height and bank view. Note fins, long necks, wake, stone arcades and ledges.
- [TVmaze](https://www.tvmaze.com/episodes/256354/one-piece-2005-04-24-the-adventure-in-the-city-of-water-aim-for-the-giant-shipyard) Toei frame 1-1, low-angle group. Wide variations in shoulders, open collars, red bandaging, headgear, exposed forearms and belts. [ABEMA 231](https://abema.tv/video/episode/5-38_s10_p231), 1-4, close profile and warm brass. Original designs only.
- [Toei frames, episode 265 via Simkl](https://simkl.com/anime/38636/one-piece/episode-265/screenshots/), 3-0, low gate, white uniforms, navy trim, gold masonry bands and flags. [ABEMA 267](https://abema.tv/video/episode/5-38_s11_p267), 3-1, waterline, bright sun and storm damage.
- [Everyeye](https://anime.everyeye.it/notizie/one-piece-enies-lobby-come-lulusia-due-isole-confronto-665373.html) and [Enies Lobby, community reference](https://onepiece.fandom.com/wiki/Enies_Lobby), 2-3/2-4. Views from behind and above show layered civic blocks, green infill, bridge and a separate tower. Reposts include fan colourings and illustrations, so scale and hidden sides are estimates. Use the earlier gate study alongside these views.

## Concept plan
Measured in game metres. Adaptations for traversal, not surveyed streets.

    Water Seven x0      z69 → z5 → lift → x7 z−110
    Enies Lobby x760    z86 station → z14 outer doors → inner gate
                        → cross streets → courthouse → bridge → tower

Keep the original local character meshes under collaborator control. Animate a separate harbour swimmer from the existing port rig. Shoulder to elbow 0.315 m, shin 0.404 m. Animate recovery, roll and counter-kick, contract the chase view below stone spans. Share walk, boat and landing tests. Trade-specific rooms need changes to sightlines and reachable workstations as well as furniture. Use instanced brass, masonry, dyed fabrics and animated water. Test entry from ordinary movement, camera clearance, a lift trip, shop paths, the train, gate and return. Measure 1440p moving intervals and inspect the matching portraits and skyline.

## Local route review
Walk forward off Grand Canal into the water. R also works where the dive prompt appears. Swim under a bridge with WASD, then press E near the opposite quay to climb out. Elsewhere E returns you to your entry. Take the East Canal launch or the Fountain Quay lift with E. F starts a nearby conversation. At Blue Station use E for the train to Judicial Pier.

The café and shipwright now differ in floor, partitions, shelf placement, counter, upstairs sightlines and tools. Their conversation close-ups show different brow, hair, build, skin, costume and posture. Shops still share procedural pieces. The swimmer is a separate port rig and stays at the surface. Enies Lobby has a playable station, gate, avenues, courthouse passage and tower approach. Barracks are exteriors and the far gate is scenery.

The first reviewer could read the previous address before a destination was drawn. Wait for Dock One before approaching the shop. Each image in the passage check now has a content hash, location and label. The check compares downsampled central pixels with every previous image and rejects flagrant repeats. The contact sheet groups establishing views and conversation close-ups. This does not diagnose every earlier thumbnail in the app.

Use `SEA=http://localhost:5220/ CAPTURE_DIR=references/sea/review node scripts/review-passage.mjs` with the local production preview, Chrome and playwright-core. The full 18-view pass in [review3](../references/sea/review3/route.jpg) included both train directions, a guard conversation, the courthouse and the tower on foot. It revealed plain barrack fronts, flat gate panels and repetitive falls. The next pass added planters, shaded windows, lamp and tree spacing, a ribbed tower gallery, raised gate detail and layered spray. Captures are local and ignored by Git.

### Frame pacing
Run scripts/verify-swim.mjs and scripts/verify-households.mjs separately on the preview. Chrome 159.0.8154.107 with ANGLE Metal on Apple M2, 1280 × 720 at 2×, 2560 × 1440 framebuffer. Each sample covers 90 animation frame intervals. Screenshots outside samples.

| Sample | Median ms | p95 ms | Max ms | JS heap MiB |
| --- | ---: | ---: | ---: | ---: |
| Swimming toward harbour | 16.7 | 16.8 | 16.8 | 54 |
| Canal café | 16.7 | 16.7 | 16.8 | 54 |
| Conversation | 16.7 | 16.7 | 16.8 | 61 |
| Shipwright Street after dialogue | 16.7 | 16.7 | 16.8 | 69 |
| Market Terrace after three café trips | 16.7 | 16.7 | 16.8 | 68 |

No sampled interval exceeded 100 ms. The tests also crossed the harbour mouth, climbed out on the other side, used the jetty, checked both upstairs rooms and exercised controls at 390 × 844. No physical phone, other GPU, GPU memory, loading hitches or sustained frame times across the entire train ride measured. A short sample cannot establish a locked frame rate.

[District revision](../references/sea/latest/route.jpg) shows the new trees and street furniture. This pass caught a fixed camera radius and excessive haze in the court panorama. [Final tower and wheel zoom check](../references/sea/zoom/route.jpg) compares three camera views at the same player coordinates. The route script now includes the zoom as view 19.
