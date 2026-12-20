# Sand art pass · #46

Use the [existing views](sand-references.md), [radial survey](sand-radial.md) and [Bandai Namco stage description](https://en.bandainamcoent.eu/naruto/news/join-the-battle-naruto-to-boruto-shinobi-strikers-open-beta-playstation-4-from-february-23rd) (publisher, 20 February 2018, player perspective, supports vertical movement only). Treatments and heights below are design choices.

Keep 450 surveyed sites and all centerlines fixed. Work from canyon at Z 250 to gate at 53 to court at −500. Layer warm plaster, cool occlusion, timber and eroded sand. Keep the 74 m observation deck. Fit stepped overlooks between streets, sharing their elevation with movement. Test radial routes, roof links, interiors, and the existing Chrome survey plus 1440p travel.

## Review

The pre-pass and post-pass surveys hash identically for building IDs, positions, radii, heights, bearings, road centerlines and widths. The 3 km terrain and 1.2 km basin are unchanged. Twelve clear sites contain open-air stair and ramp terraces from 2.8 to 16 metres high. The avenues and neighborhoods retain their existing street grades, so scheduled ground routes, doors and the entrance canyon still meet the same floor. The eight-step central approach rises 1.28 metres. Twelve ward guards now cover roof crossings, with two other street patrols per ward. The 21 residential crossings remain local connections.

The first Chrome pass showed a regular row of spires. Clustering the outcrops and lowering the shoulders made the rim less uniform. The [updated survey](captures/radial.jpg) shows the crest and a clear sightline from each near approach, shaded market and central galleries. The long view from the entrance still frames the street under the gate cloth. The plan retains open sand between wards. No concept imagery or reference textures were added.

## Measurement

Chrome 159.0.8154.110 with Apple M3 via ANGLE Metal at 2560 × 1440. For 100 samples the Records Office approach measured 16.6 ms median, 18.4 ms p95, 19.2 ms peak. Moving after three travel circuits measured 16.6 ms median, 18.4 ms p95 and 19.7 ms peak. The earlier move measured 16.7 / 27.6 / 43.1 ms. These are short runs sensitive to load. The tail still exceeds the 16.67 ms budget. JS heap after travel circuits was 69.6, 74.5 and 79.3 MB and fell to 62.1 MB after movement. No forced collection or long-run memory conclusion. Other devices, full storm performance and aerial frame times remain unmeasured.
