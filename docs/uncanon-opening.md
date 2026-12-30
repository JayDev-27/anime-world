# Uncanon · The opening

30 December 2026 · [First journey #28](https://github.com/JayDev-27/anime-world/issues/28) · [Delivery #29](https://github.com/JayDev-27/anime-world/issues/29)

## Direction

Keep the owner's full fifty-second story. The title and the ten medallions in the supplied film set the visual identity. Follow the warm metal and crystal against ink-blue skies from the first paint through the selection screen. The line under the title reads “This wasn’t supposed to happen.” Retain the meadow, seated traveler, handoff to the village, realm grid, saved profiles and old storage keys.

## Cut and mix plan

| Frames at 24 fps | Continuity | Listening check |
| --- | --- | --- |
| 0–287 | Moonlit bedroom, reflected screen, then the fractured staff | Keep the room tone and heartbeats. Introduce a continuous original instrumental cue. |
| 288–551 | Open the fracture into the coast. Match the direction of the intervening changes of city, light and weather. | Carry one acceleration through the cut points. Use air, glass and low impacts to pick out the breaks. |
| 552–839 | The last golden gate goes into free fall, then a portal into ash and rubble. | Stagger the arrivals of the wind, thud, breathing and fire. |
| 840–1007 | Pass the embers through the footfall. Stay with the Titan, reaction, and the overhead golden halo. | Keep the low steps and a single musical climax. |
| 1008–1199 | Carry the halo into the title. Preserve the top medallion falling to the lower socket. | Use the original game's bell transient at 43.794 s on the new contact around 46.4 s. Leave room for the decay. |

## Sources and checks

Use the owner's supplied 1280 × 720 H.264 film, the existing opening from the checkout at c3eec5e for the click, and an original Sound instrumental written for the fifty-second sequence. This is a one-shot opening, with no loop. No sampled theme song. Keep edit intermediates and source audio separate from the web build. Inspect frames on both sides of every splice. Measure loudness, true peak, duration, frame count, the media range table and the 25 MiB hosting limit. Exercise loading, manual playback, autoplay restrictions, captions and summary, replay, skip, keyboard and touch, unavailable media, traveler selection, settings and realm return.

## Title study · 30 December 2026

| Source and date | View and observation | Creative choice |
| --- | --- | --- |
| [The Metropolitan Museum of Art, X.11, object 21811](https://www.metmuseum.org/art/collection/search/21811), Japanese, probably 19th-century blade and 19th-century mounting. [Open blade and fittings](https://collectionapi.metmuseum.org/api/collection/v1/iiif/21811/59468/main-image) and [assembled profile](https://collectionapi.metmuseum.org/api/collection/v1/iiif/21811/59467/main-image). | The 70.2 cm edge bows 2.1 cm. The dismantled view shows a close iron guard, copper collar, ridged steel, and a dark hilt over pale diamonds. The side view shows how little the guard projects. | Use 3% curvature, model the reflection bands, braid the wrap and tie a red silk cord. The cord movement and broken-ring guard ornament are inventions. |
| [Japan National Tourism Organization, Arakurayama Sengen Park](https://www.japan.travel/en/spot/1334/), publication date not stated, viewed 30 December 2026. | Looking down past the tiered pagoda from under a canopy, a long blue atmospheric gap separates the roofs and snow peak. | Keep the game's arch and sea. Use a flowering branch to frame the upper edge, with cloud rims and reflected dusk below. The scene is fictional. |
| Owner, supplied Uncanon opening, 30 December 2026 | The tenth ring breaks the orbit above the gilt title, then falls into a second socket below. | Reduce the symbol to a cut ring with an offset stroke that recalls the katana. Keep the lettering as text. |

### Build plan and camera

Use the existing 46° camera at (0, 3.65, 8). At 16:9 the arch frames the light at the left fifth, the blade meets the grass near (−2.67, verge, 1.32), the traveler remains on the right and the pagoda sits at (16.85, 1.25, −23). Reserve the central third for actions and the top third for the title. Keep the base of the katana planted. Animate its silk from a fixed knot, let the edge catch a moving highlight and freeze motion for reduced motion. Layer patterned steel, edge, collar, braided grip, fittings and cord in Three.js. Keep these decorative assets out of gameplay and dispose them with the meadow. Recheck 2560 × 1440, 1600 × 900, portrait, small landscape, the realm grid and first paint. Test WebGPU and WebGL 2, including real frame timing apart from the movie's 24 fps.

The original desktop baseline in Chrome for Testing 160.0.8195.19 on Apple Metal 3 at 2560 × 1440 over 300 animation frames after warmup was 16.7 ms median and 16.8 ms p95. No intervals exceeded 25 ms. This measures browser presentation cadence.

## Film delivery

The input is a 1280 × 720, 24 fps owner-supplied film. The web edition keeps all 1,200 presentation frames and their original cadence. It uses a filtered upscale to 1920 × 1080 with BT.709 output, H.264 High Profile, stereo AAC at 48 kHz and a front-loaded MP4 index. The master is 50.00 seconds and the shipped file is 25,213,897 bytes. The media worker answers range requests even when the page uses the versioned URL.

A continuous original Sound instrumental carries across the changes of location. The effects use the supplied films, including the previous opening's ring strike. The strike at 43.793896 s in the earlier mix now lands at 46.416667 s, frame 1114. After AAC encoding, comparison of the two high-frequency transients above 1.8 kHz measured a 0 ms offset and 0.966 correlation. The web export measured −17.1 LUFS integrated and −1.7 dBTP. These measurements apply to the media file before the player's volume control.

This is one stereo mix for the opening, separate from the looped realm scores. Master volume applies to the entire film. Autoplay falls back to silent playback with an explicit sound control when a browser blocks audible playback. A muted music preference starts the film silently. Reduced motion or disabled flashes wait for an explicit play command. English captions and a written synopsis remain available without starting the movie.
