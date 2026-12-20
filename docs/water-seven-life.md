# Water Seven • inhabited streets and access

[Expansion #58](https://github.com/JayDev-27/anime-world/issues/58) • 18 December 2026 • [Terrace plan](water-seven-terraces.md)

## Study

Local copies and thumbnails are in ignored references/sea/study. The gallery is a study only. Individual frame artists are unverified.

| Credit and date | Angle and evidence | Uncertainty |
| --- | --- | --- |
| [ONE PIECE.com, episode 230](https://one-piece.com/anime/230/index.html), 24 April 2005 | Food, gold exchange, water lift, Yagara transport and shipbuilding | No population count |
| [TVmaze, episode 229](https://www.tvmaze.com/episodes/256353/one-piece-2005-04-17-running-sea-train-the-city-of-water-water-7), aired 17 April 2005 | Canal edge looking beneath a stone arch, crowded craft, narrow railings, pale arcades | 1.jpg, perspective only |
| [TVmaze, episode 230](https://www.tvmaze.com/episodes/256354/one-piece-2005-04-24-the-adventure-in-the-city-of-water-aim-for-the-giant-shipyard), aired 24 April 2005 | 0.jpg, dockworkers from below, broad shoulders, work trousers, sleeveless shirts, bandanas, wood and metal tools | No named characters reproduced |
| [Rurubu](https://kids.rurubu.jp/article/53261/), 2021 | 6.jpg, covered market bridge compared with Venice, flags, umbrellas, waterside stalls | Comparison, not a scale plan |
| [Atmoph](https://atmoph.com/ja/products/eps/opep1), date unknown | 15.jpg, reference artwork down the promenade. Three lanterns, striped moorings, potted foliage, spreading trees | Licensed interpretation, not an episode frame |
| [SIMKL](https://simkl.com/anime/38636/one-piece/episode-229/screenshots/), episode from 2005 | 17.jpg, steep channels, tall vertical arches, rim crossing | Bridge depth estimated |
| [Universo Animanga](https://universoanimanga.blogspot.com/2013/05/geografia-e-lista-de-lugares-de-one.html), May 2013 | 8.jpg, low view of yard headquarters and crowd | Night view, daytime colours inferred |
| [Water 7 community guide](https://onepiece.fandom.com/wiki/Water_7), various authors, undated | Rental quay, trade, station crowds, docks | Secondary source, no census assumed |

## Concept study and plan

    r 248     quay houses facing inward, entry on promenade
    r 210–90  houses on inside of each circular route
    z 5/38/69 lower bridges at x 0 and ±60, stalls along both sides
    z 93      south quay, access to open sea clear of the railway

Reconstruct unseen interiors as reusable furnished shop and apartment plans with walkable aisles. Derive door coordinates from actual house transforms. Keep the entrance position and heading for return. Check the two sides of lower lots, yard, upper slope and reversed outer door. Separate the room scene from the outdoor camera. Keep the campaign untouched.

Use original adult residents around 1.6–2.1 m, jointed arm and leg swings, work aprons, shirts, caps, porters and merchants. Batch moving parts. Test patrols against player collision and swimming boundaries. Use tapered branches, multi-tone leaf clusters, stone balusters, cornices and metal lantern cages. Inspect the canal, walk across town, climb, enter and leave shops, sail and compare frame samples at 1440p.

## Implemented access and review route

The map used to test broad bands of permitted coordinates while the scenery was built independently. The outer houses also faced the sea. The new door directory reads each building's placement matrix, including reverse entrances. A half-metre flood test from Grand Canal reaches a usable action point for all 587 doors. They correspond to 511 houses, 12 customs halls and Dock One. The original eight shared downstairs arrangements and shared upstairs plan were replaced in the [household pass](water-seven-households.md). The exterior door action changes scenes. Windows are decorative. Roofs remain outside the street network.

| Local destination | Check |
| --- | --- |
| Grand Canal | Look north for street traffic, the covered market crossing and the crown. The open arches at each end of the canal keep the water route clear. |
| Canal Café | Use E or tap the action, cross to the right stair, change floors and return. E away from the stair returns to the original entrance. |
| Harbour Launch | Board at the signed south berth. Sail west of the railway and north around the city. E returns to the launch point. There is a sailing limit at radius 655 m. |
| East Canal | Ride beneath the arches. A and D steer within the inner lane. Two passenger launches use the outer lanes. |
| Rear Promenade | Walk along the seaward ring and approach an inward-facing entrance. |
| Spillway Steps | Walk continuously to the Crown Walk. The chutes themselves carry water. |

The population is an authored crowd budget. 393 moving residents use five occupational silhouettes. The renderer reuses articulated bodies and updates visible batches within 94 m and 35 m in elevation. Distant NPCs and the panorama omit people. Six canal launches carry seated passengers. The [household pass](water-seven-households.md) adds animated staff, shift changes and conversations. Boat passengers retain seated poses. There is no simulated economy. The upper trees share a closed canopy at distance, with folded leaf surfaces and twigs close up. The open-water shader displaces waves away from the calm canals. The controlled launch follows the same swell.

Automated checks are in `test/sea-life.test.js` and `scripts/verify-sea.mjs`. Artwork stays in the ignored study folder. The reference sources do not establish house counts, street dimensions or interior arrangements.

## Local measurements

18 December 2026. Chrome 159.0.8154.107 on Apple M2, ANGLE Metal, 2560 × 1440 drawing buffer. Each row samples 90 animation frame intervals. The captures are stored locally in references/sea/inhabited.

| Sample | Median ms | p95 ms | Max ms | JS heap MiB |
| --- | ---: | ---: | ---: | ---: |
| Grand Canal | 16.7 | 16.8 | 16.8 | 52 |
| Outbound railway | 16.7 | 16.7 | 16.8 | 44 |
| Return railway | 16.7 | 16.7 | 16.8 | 40 |
| Climbing | 16.7 | 16.7 | 16.8 | 38 |
| Market Terrace | 16.7 | 16.8 | 16.8 | 39 |

The route included a reload, train return, shop and apartment round trip, harbour launch, East Canal ride, continuous climb and a 390 × 844 layout check. No browser errors or intervals above 100 ms were recorded in the samples. These are short measurements, with no sustained frame rate guarantee. Physical phones, other GPUs, GPU memory and long-session growth are untested. The upstairs entry camera was then turned toward the room and the indoor route repeated separately.
