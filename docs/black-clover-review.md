# Black Clover first pass review

Built and checked on 23 December 2026 against the [study](black-clover-study.md) and [plan](black-clover-plan.md). Open it with `?realm=black-clover`, add `&stop=kikka` for a place, or take the portal from another realm.

![The capital and its barrier above Kikka](captures/clover/broom.jpg)

| Place | What stands there | Capture |
| --- | --- | --- |
| Hage | Church, schoolhouse, cottages, ploughed fields, portal meadow | [Hage](captures/clover/hage.jpg) |
| Demon skull | Three sockets, horns, ribs and the first Wizard King on top | [Skull](captures/clover/skull.jpg) |
| Grimoire Tower | Open brick drum lined with shelves, drifting books | [Inside](captures/clover/grimoire.jpg) |
| Kikka and the Colosseum | Market street below the palace, arcaded arena with a sand floor | [Kikka](captures/clover/kikka.jpg) · [Arena](captures/clover/arena.jpg) |
| Royal Capital | Ring wall, gates, two rings of blue-roofed streets, barrier, two public halls | [Gate](captures/clover/capital.jpg) |
| Clover Castle | Court, fountain and three royal houses | [Day](captures/clover/castle.jpg) · [Night](captures/clover/night-castle.jpg) |
| Nean, Kiten, Raque | Twin steeples; ring wall and great tree; arcade and beach | [Kiten](captures/clover/kiten.jpg) · [Raque](captures/clover/raque.jpg) |
| Squad bases | Black Bulls hideout, Golden Dawn tower | [Bulls](captures/clover/bulls.jpg) · [Dawn](captures/clover/dawn.jpg) |

## What works

Walk, swim, or press B for a broom that flies where you look. Walls and roofs stop it, and it lands only on open ground. Twelve residents talk. About a hundred more walk the streets and nine mages patrol the sky. Everyone can be struck and returns. The Grimoire Tower gives each traveler a grimoire for the session. The atlas, round map, party, V view, touch controls and portal follow the [realm rules](realm-rules.md).

`node scripts/verify-clover.mjs` plays all of this. `test/black-clover.test.js` checks that every stop is clear and every road can be walked.

## Frame times

Five-second runs forward at each place, headed Chrome 159, WebGPU, 2560 × 1440, Apple M2 with eight cores. Milliseconds as median / p95 / worst.

| Place | Frame time | Triangles |
| --- | --- | --- |
| Hage | 16.8 / 33.7 / 35.3 | 3.4 M |
| Kikka | 16.7 / 33.4 / 35.3 | 3.0 M |
| Royal Capital | 16.7 / 33.3 / 34.9 | 2.4 M |
| Above the plain | 16.7 / 33.4 / 35.3 | 3.5 M |
| Black Bulls | 16.7 / 33.4 / 35.2 | 3.1 M |

The median meets the 16.67 ms target and the p95 does not: some frames miss a refresh while running. With the frame cap off a still view costs 14 to 17 ms, so there is almost no headroom on this machine. Two laps through every realm leave no renderer behind, and array memory settles near 300 MB.

## Known limits

- Only the Grimoire Tower can be entered. The church, squad halls and castle rooms are closed.
- Residents are original people who share the common rig. The cast of the series and their magic are not built.
- The layout between towns, the size of every place and the insides of the walls are inferred. The study lists what each picture supports.
- Trees change detail at 34, 120 and 250 m, and the change can be seen from a broom.
- Phones were tested by emulation at 844 × 390. No real phone, Windows machine or Safari has been tried.
