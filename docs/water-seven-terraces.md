# Water Seven • vertical district study

18 December 2026 • [#58](https://github.com/JayDev-27/anime-world/issues/58) • [Campaign](campaign.md) • [Original study and episode credits](water-seven.md)

## Visual evidence

Downloaded for inspection under ignored references/sea. No stills go into the game. Dates refer to host publication or revision when known. Frame artists and dimensions are unverified.

| Host and date | View | Visible cues and limits |
| --- | --- | --- |
| [Poggers](https://poggers.com/blogs/anime/one-piece-water-7-saga-summary-recap-review), undated | Offshore front | Numbered limestone gates, cranes, radial racing channels, dense terracotta roofs, three separated fountain bowls. Far side unseen. |
| [Gear5World](https://gear5world.com/it/blogs/one-piece-actualites-tops-analyses/15-plus-beaux-paysages-de-one-piece), undated | Looking up at the spillway | Stair beside a walled slope, white lip, ragged whitewater, two different drops. Slope estimated. |
| [GameK](https://gamek.vn/bo-sung-kien-thuc-30-dia-danh-trong-one-piece-ton-tai-that-ngoai-doi-viet-nam-cung-co-ten-20171117154120854.chn), 2017 | Canal at water level | Stone balusters, arched bridge, pale vertical walls with curved red roofs. |
| [Pinterest repost](https://br.pinterest.com/pin/640566747024534233/), author and date unknown | Elevated canal | Continuous quays, small launches for scale. Secondary image only. |
| [OPwiki](https://opwiki.org/wiki?filetimestamp=20111204164633&title=Datei%3APuffingTom.png), 4 December 2011 revision | Train in profile | Green boiler and coaches, paired arches, cowcatcher and flared stack. Wheels obscured by spray. |

## Concept study and build plan

Unseen rear elevation and connections are design estimates. Repeat the front channel section every 30 degrees. Heights in metres.

    geyser
    small bowl     190
    middle bowl    150
    crown basin    110       centre (0, -248)
    ring streets   94 to 22  radius 66 to 210 every 24
    paired stairs    / /     central spillway to the forecourt
    lower quays    2.54      three parallel waterways with crossing bridges
    railway        z 96      40 to 760

Use the same radial profile for physics and instanced stone treads. Block house plots, ramp edges and open water. Provide a canal-level boat route. Layer masonry, relief trim, arched openings, roof tiles and painted stucco. Shape falling water as curved meshes with moving streaks and spray. Keep the existing station and campaign state. Check front, skyline, upper walk, water level and side train shots in daylight. Test ascents, circular streets, boat exit, train return, mobile menu and 1440p timings locally.

## Local implementation review

The old stack ended at a radius of 100 m. The new retaining wall has a radius of 215 m and the perimeter street runs at 242 m. The generator places 360 houses on the slope, 88 around the harbour and 63 in the lower streets. Each of the seven circular walks crosses twelve radial channels. Adjacent levels differ by 12 m. There are stairs on both sides of each channel, including the approach from sea level. The game models exteriors only. The lower canals each have their own launch lane. The upper channels are spillways.

- **Grand Canal** shows the crown, open bowls and descending water behind two rows of canal shops. The central watercourse and paired stairway now continue up the slope.
- **Panorama** allows rotation and zoom to check the rear harbour. The station district projects beyond the circular wall to retain the existing rail alignment. Its footprint and the rear blocks are reconstructed.
- **Shipwright Street** has second entrances, awnings, projecting signs and market stalls on the former plain back walls. Repeating bays remain noticeable along long sightlines.
- **East Canal** allows a launch ride under stone bridges. The bow and gunwales were corrected after the first water-level review. Disembarking selects an open spot on the starting bank.
- **Engine View** shows the extended front grille, flared stack, brasswork and running gear. The route to the existing Judicial Pier is unchanged.

## Reproduction

Run the preview on a local port after building. Set SEA to its origin and CAPTURE_DIR to an ignored folder under references/sea when running `node scripts/verify-sea.mjs`. The browser test starts at the Grand Canal, walks to Blue Station, travels to the Judicial Pier, reloads, returns, pilots a launch, climbs continuously from Spillway Steps and switches to a narrow viewport. Timing windows contain 90 successive animation-frame intervals. The heap samples cover JavaScript only. They exclude GPU allocations.

`node --test test/sea-route.test.js` also checks both stair flights at every angle, 3,600 points per circular route, all three launch lanes and the cross-town alignment. A failed early ascent check caught an abrupt rise at the outer landing. Heights now follow each flight's straight axis.

### Performance pass

Chrome 159.0.8154.107, ANGLE Metal on Apple M2, 2560 × 1440 drawing buffer. During the first two return approaches the 95th percentile reached 33.4 and 33.3 ms. Batches now retain the full instance buffer but skip small fittings and use simpler curved geometry beyond 205 m from their bounding sphere. A test repeats the approach three times and checks the restored count, geometry identity and instance data. The skyline, roofs, falling water and closed tree crowns remain visible in the matched return view.

Local captures are under `references/sea/last`. The ignored folder stays on the development machine. Frame timing covers sampled windows, not a sustained minimum. Other GPUs and physical phones remain untested. The narrow viewport is a layout check.

| View | Median ms | p95 ms | Longest ms | JS heap MiB |
| --- | ---: | ---: | ---: | ---: |
| Grand Canal | 16.7 | 16.7 | 16.8 | 44 |
| Outbound train | 16.7 | 16.8 | 16.8 | 41 |
| Return train | 16.7 | 16.7 | 16.8 | 48 |
| Climbing | 16.7 | 16.7 | 16.8 | 45 |
| Market after return | 16.7 | 16.7 | 16.8 | 24 |

No sampled interval exceeded 100 ms in this final run. Browser error collection was empty. Heap readings include a page reload at the far terminus. Longer sessions still need memory testing.
