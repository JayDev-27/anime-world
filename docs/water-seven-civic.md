# Inside the port and the courts

18 December 2026 · [#58](https://github.com/JayDev-27/anime-world/issues/58) · local study. Baseline views and timings in [passage review](water-seven-passage.md). Research files stay in ignored references/sea/civic. Several hosts reuse frames or crops. Credits are for the animation by Toei Animation, based on Eiichiro Oda's work. Gallery upload dates and individual frame artists are unknown unless noted. Dates here are viewing dates.

## Frame register, 18 December 2026
- [jv28 · www.imdb.com](https://www.imdb.com/title/tt1038852/) Front approach from a sail. A jagged grass lip overhangs faceted rock, rust roofs flank green panels and successive arched portals.
- [jviews8 · alfabetajuega.com](https://alfabetajuega.com/one-piece/one-piece-podria-haber-revelado-por-fin-el-secreto-de-enies-lobby) Oblique rear, extraordinary tower thickness and enclosed passage toward the far gate. Illustration source uncertain.
- [jv210 · www.newton.com.tw](https://www.newton.com.tw/wiki/%E8%89%BE%E5%B0%BC%E6%84%9B%E6%96%AF%E5%A4%A7%E5%BB%B3) Plan from above. Relative order only.
- [jv33 · www.pinterest.com](https://www.pinterest.com/pin/31384528648084931/) Upward from the causeway. Ivory recessed surrounds, high panel spacing and gold beading beneath the upper inscription. Repost, uncertain crop.
- [jv38 · www.dailymotion.com](https://www.dailymotion.com/video/x6f10kp) High interior angle, cool tiled hall with bright lattice windows, low sofa, pedestal and vitrines. Repost, exact room unknown.
- [wv34 · tv.apple.com](https://tv.apple.com/de/episode/der-plan-fur-ein-neues-schiff/umc.cmc.44pjdxggws7eowpoz3058e8kl?l=en&showId=umc.cmc.7a4utct2qupmtwjpcvpy89aa3) Drawing desk in profile, checked mat with a vessel in elevation, blue adjustable task lamp and curtained sash.
- [wv36 · watch.plex.tv](https://watch.plex.tv/pt-BR/show/one-piece/season/8) Above the office table. Upholstery, rounded timber, red carpet.
- [wv20 · tcatmon.com](https://tcatmon.com/wiki/%EB%B8%94%EB%A3%A8%EB%85%B8) Straight at counter, washcloth, apron, glassware and hanging cups. Repost.
- [wv21 · www.tvmaze.com](https://www.tvmaze.com/episodes/256353/one-piece-2005-04-17-running-sea-train-the-city-of-water-water-7) Episode 229, 17 April 2005. Waterline, shaded arch footings, cobalt beneath the reflections and foam at the hull.

## Build plan and concept sections
These sketches fill missing angles. Door spacing, use, occupants and floor plans are original adaptations. Metres, local x relative to 760.

    front    z  15   gate → stepped green edge → −42 avenue
             −58…−124    x ±18, ±39, ±60    public buildings
            −161   courthouse passage → −206 bridge → −247 tower
    section   window | fixtures | open central lane | fixtures | lattice
    elevation        sign & cornice
                   arch over double door
                 threshold → player at 1.65 m

Reuse the room cache and derive footprints from room plans. Keep the central aisle open. Test every doorway from the street, central aisle and return. Maintain existing station and through routes. Match facial ink, eye direction, garment folds, ceramics, timber, and tools in the same shop close-ups as before. Vary the crown profile and branching by seed. Split shallow-water colour, foam, reflections and spray. Compare the shopkeeper and carpenter, the avenue, a judicial hall, crossing, a low water view and high panorama. Measure the preview separately from screenshots.

## Rear crossing study
Additional views checked 18 December 2026, Toei animation. [Episode 308 via Wakaba](https://wakaba001.blog99.fc2.com/blog-entry-425.html) shows a long paved crossing and low curbs framed by an arch, in a fire sequence. [Episode 284 via Plex](https://watch.plex.tv/show/one-piece/season/9/episode/284) shows the tower balcony from below, diamond windows, lettering on ivory and a high green inset. The direct, unbroken 62 m crossing from tower exit z −256 to the guard line at −318 compresses the route for local traversal. Its connections, daylight condition, stone ribs and patrol positions are design choices. Test the outer edge, turn and return from the end line.

## Local review

All 24 civic blocks open from either street face. High Court and Records Hall open inside the courthouse passage. Tower Council and Signal Office are inside the tower. Each department has a destination facing the door. These 28 rooms cover ten functions. They share modular parts. Their layouts and the people who work there are original. The clifftop path and rear bridge stay open around the clock. The barrier at the Gates of Justice marks the playable limit.

- Run `node --test test/sea-civic.test.js` to trace a half-metre walking grid from Judicial Pier to 52 door thresholds and the gate barrier. The test checks furniture clearance, the path to the desk, and exit coordinates for each room.
- Run `CIVIC=1 SEA=http://localhost:5220/ CAPTURE_DIR=references/sea/civic-check node scripts/review-passage.mjs` against the preview with Chrome. The test sets the stop in a fresh tab, uses the destinations, checks street returns, talks to the clerk, walks through the tower, follows the bridge to its end and back, and captures the island skyline. Omit CIVIC for the full two-way railway check from Water Seven.
- At Dock One, walk toward the left side of the hull and press F near the apprentice. In shops, nearby customers and apprentices take priority when in sight. The selected speaker holds focus until dismissal. The owner remains the default by the entrance. In the café, look for stacked cups, polished brass, the boiler valve and rising steam.

The first interior pass showed the same centered desk and floor runner behind every furniture set. The revision separates timber workrooms from tiled offices, breaks up the aisle and sets taller windows behind the council, charts and telescopes. It also shows the tower balcony, corrected cable sag and guard line. The original lipped rock at the lookout still obscured the edge in this pass. Its highest vertex has since been lowered. The Dock One check includes the curved hull, an open repair bay and a speaking apprentice.

### Measurement notes
Chrome 159.0.8154.107, ANGLE Metal Apple M2, 2560 × 1440 framebuffer. Local production preview. Separate 90-frame Water Seven and 120-frame Enies Lobby samples. Heap values are from performance.memory, without forced collection. Screenshots outside the timed intervals.

| Sample | Median ms | p95 ms | Max ms | JS heap MiB |
| --- | ---: | ---: | ---: | ---: |
| Grand Canal swim | 16.7 | 16.7 | 16.8 | 60 |
| Café | 16.7 | 16.7 | 16.8 | 55 |
| Shopkeeper dialogue | 16.7 | 16.8 | 16.8 | 62 |
| Shipwright Street | 16.7 | 16.8 | 16.8 | 72 |
| After three café and terrace returns | 16.7 | 16.7 | 16.8 | 71 |
| Judicial Avenue walk | 16.7 | 16.7 | 16.8 | 56 |
| Bridge of Hesitation walk | 16.7 | 16.8 | 16.8 | 73 |

No interval over 100 ms in these samples. Water Seven measurements preceded the final apprentice, valve and hull refinements. Enies Lobby samples preceded the final lookout correction. These checks do not cover cold room creation, GPU allocation, sustained load or every travel transition. Physical phones, Windows, non-Apple GPUs and other browsers remain untested. The existing shared trees bundle still trips the 500 kB Vite warning. The selected gameplay captures are included below. Raw studies remain local.

[18 selected views](captures/water-seven/civic/port-and-courts.jpg) · [latest lookout](captures/water-seven/civic/17-lookout-f0682de6d435.jpg). The railway pass captured 20 different views and made the round trip without a page error. At the corrected lookout, the camera clears the rock and sees the moving water across the rim. The second Dock One pass confirmed continuous strakes behind the apprentice.

## Street and terrace follow-up

[Shipwright Street after the display pass](captures/water-seven/civic/Shipwright-Street.jpg) · [Market Terrace](captures/water-seven/civic/Market-Terrace.jpg) · [Grand Canal](captures/water-seven/civic/Grand-Canal.jpg)

Shop signs, stock and hanging symbols now come from the address directory. The displays are assembled after registration to preserve seeded placements. On backtracking, check that the shop sign matches the trade inside and that pedestrians can still use the pavement.

The new visibility test skips whole batches only when their projected bounds fit inside an opaque terrace. Reflections use a separate eye position. A local frozen-time comparison with terrace occlusion enabled and disabled found zero differing RGB pixels at 2560 × 1440 on Shipwright Street, Market Terrace, Grand Canal and Crown Walk. This checks those four camera positions only. Instrumenting WebGL draw calls separately gave these approximate triangle counts per frame including intermittent reflection work. The first sample used 120 frames and the last used 12. The change includes both the geometry and visibility passes.

| View | Earlier min–max | With displays and visibility min–max |
| --- | ---: | ---: |
| Shipwright Street | 2.37–3.79 M | 2.31–3.23 M |
| Market Terrace | 1.24–1.75 M | 0.93–1.41 M |

Chrome 159.0.8154.110, ANGLE Metal on Apple M2, 2560 × 1440 production preview. Run `SEA=http://localhost:5220/ node scripts/verify-port-pacing.mjs` and repeat with `--unpaced` for the separate diagnostic process. Each game sample measures 120 animation frame intervals. The blank tab measures 45. The walk uses the same input for a fixed frame count and covers different distances.

| Sample | [Default](captures/water-seven/civic/default.json) median / p95 ms | [Unpaced](captures/water-seven/civic/unpaced.json) median / p95 ms | Default JS heap MiB |
| --- | ---: | ---: | ---: |
| Blank tab | 33.3 / 33.4 | 17.6 / 17.8 | 10 |
| Shipwright Street | 33.3 / 33.4 | 5.3 / 8.8 | 70 |
| Market Terrace | 33.3 / 33.4 | 3.8 / 5.0 | 51 |
| Grand Canal | 33.3 / 33.4 | 5.6 / 10.5 | 61 |
| Return to street and walk | 33.3 / 33.4 | 5.0 / 11.1 | 57 |

No sampled interval exceeded 100 ms. The default run was paced at roughly 30 FPS even on the blank tab. The reason for the difference from the earlier browser run remains unresolved. Disabling the frame limiter and GPU vsync in the diagnostic process measures scheduling headroom only. Sustained 60 FPS with normal settings remains unverified.
