# Realm 01 · connected gates

[Issue 46](https://github.com/JayDev-27/anime-world/issues/46) covers continuous traversal and third-person framing. Reuse the [Leaf study](hidden-leaf.md), [forest references](forest-study.md) and [Sand approach study](sand-frontier.md). The crossover is an original concept. It is not a documented location.

    Leaf market (0,32) → cross street (0,46) → west-facing walk to (-11,46)
    Forest gate (0,391) → clearing (0,386.5) → sandstone cut (0,371)
    → caravan (0,362) → canyon (0,313 to 53) → village (0,49)

Metres, X east and Z south. Keep the center clear in both directions. Use seeded broadleaf crowns, roots, layered rock and sand over the existing ground. Verify gate approach and return at walking and sprint increments, third person on arrival, cinematic skip, map and interior suppression and unchanged direct starts.

## Using the passages

- Leaf free roam and active campaign exploration share the cross street just inside the main gates. From Market Street (3), go south 14 m and west 11 m. The ring faces east. `?play&gate=leaf` places the traveler at (-6.5, 0, 46) looking west.
- `?realm=sand&gate=sand` places the traveler at (0, 0, 386.5) looking south. Space skips the 2.45 second reveal. Reduced motion omits it. Use R to face the canyon, then Shift + W to run north along the trail. Reverse down the same path and press R in the clearing to face the ring. The Desert atlas destination remains at (0, 0, 362), 29 m southward travel from there reaches the ring.
- Use [ and ] to select a destination. Walk through or press Enter. Both scenes use the shared procedural Alex and Anya rigs. The selected slot follows the URL. Gate arrival takes priority over a saved checkpoint for the initial position only.

## Local review

The first Leaf close-up cut off the top of the arch. Raised the lens, then backed off the pitch to retain the traveler. The Sand reverse shot showed the trail passing the layered rock and caravan, then the original rope bridge. The approach test samples three parallel tracks from the forest clearing through the village gate and back at sprint increments. The shared preview was used for browser review.

Chrome 159.0.8154.110 on Apple M2 via ANGLE Metal at 2560 × 1440 recorded 16.7 ms median and p95 on each of two 90-frame walks facing the canyon. Maximum intervals were 66.6 ms outbound and 16.8 ms returning. Reported JavaScript heap went from 107.6 to 108.0 MB. This short development-server sample excludes loading, transfers and cinematics. Sustained performance, GPU memory, other devices and longer campaign progression remain unmeasured.

[Gate views and route](naruto-gate-route.jpg) from Chrome at 1280 × 720. These early captures show the prompt overlapping the traveler’s lower legs. The integrated desktop prompt now sits to the left. The repeat run confirmed Sand → Leaf with Enter and Leaf → Sand by walking, preserving the female slot through both URLs. The test browser ignored development hot reloads after a reload interrupted the first transfer test. Focused ESLint and 20 tests passed across the gate, Sand patrol and Sand route suites.

## Portal maps and Leaf performance, 21 December 2026

Press M while exploring to open the current atlas. M, Escape or the close button returns to play. While typing in search, M remains a letter. Use Escape to leave search and the map. Once back in play Escape opens Settings. Choose the gold and teal arch or search for “portal” to land 4.5 m in front of this realm’s gate. The Sand pin extends south so the Desert checkpoint stays selectable. The gate has no numeric shortcut and does not change the saved checkpoint or renumber destinations.

Chrome keyboard and pointer checks at 1440 × 900 covered Leaf and Sand, direct launches and gate arrivals, M twice, Escape, the close button, marker clicks and search. The direct route also covered leaving Sand drone mode via the portal and opening and closing Settings after the atlas. Dedicated duels keep their own input. Interior, expedition and long campaign runs still need manual review.

The Leaf wall occupies Z 54, X ±7 through ±287, Y 0 through 8.2. The main view can skip forest batches whose complete projection falls behind a solid wall segment. Bounds enclose all crown variants with wind travel included. Keep these dimensions in sync with architecture.js. Reflection and shadow refresh passes retain their own visibility. Tree crowns share identical corners including blade coordinates and normals. Branches keep 16 sides and per-pixel bark. Changing the selected graphics preset invalidates distance checks even when standing still.

### Intermediate measurements before instance visibility checks

Use a fresh Chrome profile, default High, 2560 × 1440 CSS pixels at DPR 1 on the existing development preview. Open `?play=1&gate=leaf&traveler=male`. After the travel prompt appears wait 1.3 seconds. Record animation frame timestamps while idle, hold S for 26 frames, then W for 26, then idle. Equal frame counts do not imply the same distance when frame rates differ. Measurements exclude initial loading and development hot reloads.

Chrome 159.0.8154.110 on Apple M2 via ANGLE Metal gave these results with WebGL submission counters. The initial and final idle windows contained 90 and 150 frames respectively.

| Gate view | Median | p95 | Max | Draw calls/frame | Approx. triangles/frame |
| --- | ---: | ---: | ---: | ---: | ---: |
| Before | 33.3 ms | 33.4 ms | 50.0 ms | 808 | 5.96 M |
| After | 16.7 ms | 33.4 ms | 33.4 ms | 542 | 3.22 M |

The final instrumented walk averaged 48.8 FPS backing away and 47.3 FPS returning. One intermediate run during simultaneous development hit 66.8 ms. The preview shares the machine and the frame times varied across runs.

Without WebGL counters, two back-and-forth trips gave 45.9–48.8 FPS during movement. Idle windows averaged 46.6–47.6 FPS. Median was 16.7 ms, p95 and maximum 33.4 ms across the route. 153 of 554 intervals exceeded 25 ms. Reported JS heap went from 155.8 MB to 175.3 MB to 146.3 MB. Sustained 60 FPS remains open. GPU memory, thermal behavior, other devices and pixel-level differences were not measured.

### Final portal route

The main camera now tests individual scenery bounds against the viewing frustum, solid wall sections, nearby plaster blocks and the active gate opening. The avenue and outer terrain use contiguous index ranges. Their full vertex buffers and shared normals stay intact. The main view restores all edited buffers and draw ranges. Traffic simulation and detail selection continue even when a pedestrian is hidden. Reflection and shadow refreshes get the full crowd.

Run `node scripts/verify-leaf-sightline.mjs` on the Vite preview. The route waits 1.2 seconds after reveal, samples 180 idle frames, 34 backing away, 34 walking forward and 180 idle on return. In Chrome 159.0.8154.110 on Apple M2 via ANGLE Metal, default High at 2560 × 1440, that run measured 60 FPS, median 16.7 ms, p95 at most 16.8 ms and a maximum of 16.8 ms. JS heap went from 226 to 192 MB. With scene time fixed, all five camera angles returned identical RGB values with and without the view checks. The test excludes transfers and cold loading. Other districts, sustained thermal load, GPU memory and other devices remain unverified.

A second uninstrumented run at the same resolution sampled 554 frames across two walk-away and return trips. Each segment averaged 60 FPS with p95 no higher than 16.8 ms. No interval exceeded 25 ms. A separate production cold-arrival test caught a 33.5 ms frame at the first landing. See the local logs in references/leaf-final.log, references/leaf-repeat-final.log and references/portal-build.log.
