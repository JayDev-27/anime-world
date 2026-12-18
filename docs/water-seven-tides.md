# Water Seven • harbour and shop life

Local study for #58, 18 December 2026. Stills by Toei Animation, consulted on the following pages. The local study copies in references/sea/lagoon are excluded from the game.

- [Episode 229, TVmaze](https://www.tvmaze.com/episodes/256353/one-piece-2005-04-17-running-sea-train-the-city-of-water-water-7), 17 April 2005. From beneath the bridge, turquoise foreground, cobalt channel and pale arches frame passing boats.
- [Episode 230, Plex](https://watch.plex.tv/show/one-piece/season/8/episode/230), 24 April 2005. Bank angle with diverging white wakes over blue and cyan.
- [Episode 252, Bandai Channel](https://www.b-ch.com/titles/3314/024), listing undated. Low night view, sharp broken white crests.
- [RENOTE gallery](https://renote.net/tags/28457) and [Sportskeeda portrait](https://wiki.sportskeeda.com/one-piece/who-is-paulie-one-piece), undated. Three-quarter hat profile with temple and eye hatching, close portrait with heavy expressive brows, irregular hair tips and facial hair. These are styling cues for original residents. Screen colours and sizes vary between shots.

## Build plan and inferred sections

Proposed sections in game metres, inferred from the level, not measured from the show.

    bank y2.54     bridge or quay deck     bank y2.54
             |   eye ~0.6 m                  |
    sea y0   ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
           x -60, 0, +60      z 77–93 → sea

Keep walking and swimming collision separate. Check clearance under crossings, launches, exits and return trips. Layer moving cyan shallows, cobalt depths, reflection, foam and passing wakes. Preserve the existing adult skeleton, vary hair masses, facial lines, workwear and hand timing. Choose customer and helper positions from each shop's collision plan. Check all floor plans, compare close portraits, street and counter views with the craft study, cross a canal, swim to sea and back, and sample desktop frame times and memory.

## Local implementation

From Grand Canal use **R** or **Dive in**. Turn by dragging. Swim with the stick or WASD, with Shift for a faster stroke. **E** climbs onto a nearby bank or returns to the departure point in deep water. The launch can also be left this way. This is first-person surface swimming. It has no underwater camera or third-person stroke rig.

- The western and central canals pass under the quay. The train sleepers sit too low for a swimmer, so the eastern canal turns west between z 82.4 and 87.6 into the central channel. A grate closes the end below the tracks. The new routes and nine outer jetties between radii 248 and 262 are original additions.
- The booth visitors are joined by an assistant and shopper in every storefront. The shopper crosses from the merchandise to the desk, places an order and returns. Work uses the trade's shift and tools. Conversations with the player still belong to the proprietor. The crowd follows repeating routines and shares rigs.
- All 524 plans were checked over an order cycle. The first route hit the staircase in an oar workshop. Routing by the physical layout fixed it. The rooms still share construction parts, some floor plans and the stair position.
- Compared the previous port-life captures with the new tides gallery. The barista's fringe now curves across the hairline. The shipwright has a close beard shadow, goggles and glints. The office silhouettes now include postal sorting cubbies, navigation charts or a suspended coin display. The sail loft and ropewalk differ overhead. Small features are most legible in conversations.
- The first moving sample at the main bridge measured 33.3 ms median and 49.9 ms p95. Disabling reflections alone in the diagnostic browser left the median at 33.3 ms. Smaller quayside batches now allow more geometry outside the camera view to be skipped. Distant rounded pieces use simpler meshes and the mirror uses its own detail distances. Main-view materials and the drawing buffer resolution are unchanged.

## Check route

1. Open the Water Seven realm at Grand Canal, dive and swim backwards under the first crossing. Continue to z 85, then z 104. Swim north again to z 73.4, turn west and climb onto the opposite bank. Use Harbour Launch, dive off the boat, then use Outer Jetty and return. Repeat a dive at 390 × 844.
2. Visit Canal Café, speak to the barista, change shifts, check the private floor, then repeat at Dock One. Speak with a pedestrian and repeat the café to Market Terrace trip three times. Check the conversation controls at 390 × 844.
3. Use scripts/verify-swim.mjs and scripts/verify-households.mjs with SEA set to the local production preview root and CAPTURE_DIR set to references/sea/tides. The captures are local and ignored.

Chrome 159.0.8154.107 on Apple M2 via ANGLE Metal. Desktop drawing buffer 2560 × 1440. Each window spans 90 animation frame intervals. Heap is the browser's JavaScript estimate.

| Sample | Median ms | p95 ms | Max ms | Heap MiB |
| --- | ---: | ---: | ---: | ---: |
| Moving swim | 16.7 | 33.3 | 33.4 | 51 |
| Canal café | 16.7 | 16.7 | 16.8 | 59 |
| Conversation | 16.7 | 16.7 | 16.8 | 39 |
| Shipwright Street | 16.7 | 33.4 | 33.4 | 55 |
| Three return trips | 16.7 | 16.7 | 16.8 | 54 |

Both routes completed without console or page errors. No sampled interval exceeded 100 ms. The street and moving swim still miss some 60 Hz frames. These short samples exclude loading and do not establish sustained performance on other GPUs or physical phones. GPU memory was not measured. All 122 tests passed, the high severity audit found no vulnerabilities and Vite still warns about the shared 679 kB trees bundle.
