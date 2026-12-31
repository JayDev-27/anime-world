# Water Seven landmarks

[Expansion #58](https://github.com/JayDev-27/anime-world/issues/58) · 30 December 2026. This pass covers the open shipyard, district interiors and residents check. Dock One already had two gantries, a wooden gate, a standard drydock shop and upper bunkroom. The separate Keelhouse remains a shipbreaker's home.

## Web study

Viewed 30 December 2026. Animation credited to Toei Animation, based on Eiichiro Oda's work. Individual frame artists and exact widths are unknown.

* [Galley-La Company, One Piece Wiki contributors](https://onepiece.fandom.com/wiki/Galley-La_Company), undated, oblique uphill exterior. Pink arcades, pale fluted trim, red central dome, pointed corner roofs, a checkered mid-band and central emblem. The near terrace hides the doors.
* [Franky House, Polish One Piece Wiki contributors](https://pl.onepiece.wikia.com/wiki/water_7), undated, low frontal exterior. Yellow boards and flared orange roof, a row of dark round windows, oversized red lettering, bright stars, palm silhouettes, scrap and a sea-facing gate. Back rooms unseen.
* [Episode 231, Toei via IMDb gallery](https://www.imdb.com/title/tt1017182/mediaindex/), May 2005, high harbour view. Many vessels, gangways, equipment, stacked shop façades and a deep basin. [ONE PIECE.com 231](https://one-piece.com/anime/231/index.html) places the party at Dock One. The gate proportions are invented.
* [Water Seven civic study](water-seven-civic.md) records side and overhead views of drawing furniture, lamps and carpet. The exact office and furniture placement are uncertain. The [Inven character card](https://game.inven.co.kr/dataninfo/data_detail.php?c=930&d=84) is game art and provides no reliable room dimensions.

## Concept sections and build plan

All dimensions below are proposed game metres. The two unused outer lots face the approaches to the circular promenade. Their east and west assignments, interior sightlines and heights are original.

    Fountain side, z -12
    office (-102) > -96   …   ring / canal   …   +96 < house (+102)
    double doors · 12 deep × 16 wide · paving y 2.54
    quay z 77     crane | Dock 1 (-44) | crane     station
                        ↓ z 88    moored ship

Use the existing instanced timber, metal and stucco mesh batches. Model the office around a chart desk and brass-trimmed reception seating. Fit the salvage hall with a drinks counter, salvaged machinery and bunks overhead. Keep stairs accessible on the right. Match the existing doorway walk, furniture rectangles, daylight, room cache and contact pass. Keep the radius 242 pedestrian circuit clear. Compare street, approach, room, return, day lighting and repeated visits from map stops in Chrome. Check all doors, both storeys and resident routes by flood and collision tests.

## Local verification

Under `?realm=water-seven`, choose **Franky House**, **Dock One** or **Iceburg’s Office** from the routes menu. Walk forward to the entrance, press F to enter, T to speak, Escape to dismiss. Walk right then forward to the staircase and use F on both landings. Move away and press F to leave.

The first Chrome pass showed empty lots behind the -80 and +80 approach coordinates and a blank gate beneath the old sign. For these two empty baseline views only, the test routed the existing menu to those viewpoints. The updated office approach tilts higher to include more of the cupola. A live reload reset the first combined walk between buildings. The repeat check ignores live reloads and asserts the arrival coordinates.

Local evidence in ignored `references/sea/landmarks/{before,after}/` includes report.json and named JPEGs, keyed by 523 Dock One, 525 office and 526 Franky House. The after run uses the actual menu, keyboard and on-screen prompts. Reproduce with `CHROME="<Chrome executable>" SEA="http://127.0.0.1:5174/" node scripts/verify-water-landmarks.mjs`. The focused tests in sea-landmarks, sea-life and sea-chart cover the marked routes, door frames, solid furniture, staff routes and connected streets for 590 doors and 527 households.

Chrome for Testing 160.0.8195.19, Apple M2, WebGPU, 2560 × 1440 drawing buffer, 30 requestAnimationFrame intervals per view. Times in milliseconds. Samples are short and include heavy concurrent browser activity. Do not attribute the before/after difference to geometry alone.

| View | Before median / p95 | After median / p95 | After frames over 100 ms |
| --- | --- | --- | --- |
| Dock One approach | 16.7 / 33.4 | 100.1 / 233.3 | 16 |
| Dock One room | 16.7 / 16.7 | 16.7 / 33.4 | 0 |
| Office approach | 16.7 / 16.7 | 33.3 / 50.0 | 0 |
| Office room | — | 16.7 / 33.4 | 0 |
| Franky House approach | 16.7 / 16.7 | 33.3 / 50.1 | 0 |
| Franky House room | — | 16.7 / 16.7 | 0 |

The exterior missed the 16.67 ms budget, with pronounced stalls under contention. The entrance view crops the upper shipyard cornice and framing may cut the dome. The close view still shows the Dock 1 sign and the working entrance. The room camera shows only part of the port-side hull from the spawn. The upstairs study, bunks and staircase transitions use the existing room system. Windows and the office skyline are modeled backdrops. Windows PCs, physical mobile devices and a long isolated soak remain untested.

The repeat walkthrough passed all 18 views with no page exceptions. The browser reported roughly 311, 288 and 332 MiB used JavaScript heap on successive returns from Franky House, Dock One and the office. This metric excludes GPU memory.
