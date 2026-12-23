# Black Clover review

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

## Rooms

Every one of the 531 houses and all the landmarks have a door that opens as you come near, and a furnished room behind it, 546 rooms in all.

| Room | Capture |
| --- | --- |
| Hage church and schoolhouse | [Church](captures/clover/room-church.jpg) · [School](captures/clover/room-school.jpg) |
| Castle throne room | [Throne](captures/clover/room-throne.jpg) |
| Magic Parliament and Knights' hall | [Parliament](captures/clover/room-parliament.jpg) · [Knights](captures/clover/room-knights-hall.jpg) |
| Nean cathedral, Golden Dawn hall | [Cathedral](captures/clover/room-cathedral.jpg) · [Dawn](captures/clover/room-dawn-hall.jpg) |
| Black Bulls: common room, dining hall, bath, kitchen, beast room, Asta's room | [Common room](captures/clover/room-common.jpg) |

## What works

Walk, swim, or press B for a broom that flies where you look. Walls and roofs stop it, and it lands only on open ground. The Black Bulls live at their base, and Hage, the castle and the other squads have their own people. About a hundred walk the streets, 800 are indoors and nine mages patrol the sky. Everyone but the passers-by can be talked to. Anyone can be struck, and returns. The Grimoire Tower gives each traveler a grimoire for the session. The atlas, round map, party, V view, touch controls and portal follow the [realm rules](realm-rules.md).

`node scripts/verify-clover.mjs` plays all of this. It walks in and out of eight landmarks and one house of each style, and knocks a trader down and waits for them to stand again. `test/black-clover.test.js` checks every door for collision, the landmark doors for walls drawn across them from either side, the join between land and ranges, and that nothing grows indoors.

## Reported faults, now fixed

- A brick wall seemed to fill the doorway from inside the church. It was the back of the porch. Porches now open on both faces.
- Sky showed between the coast and the mountains. The [ranges](captures/clover/coast.jpg) now continue from the edge of the land and the sea reaches the whole shore.
- People who had been knocked down came back tilted or sunk. Their whole pose is now set on every frame.
- The castle hill was paved up its cliffs.

## Frame times

Four-second runs forward at each place, headed Chrome, WebGPU, 2560 × 1440, Apple M2 with eight cores. Milliseconds as mean / median / p95 / worst.

| Place | Frame time | Triangles |
| --- | --- | --- |
| Hage | 18.8 / 16.7 / 33.3 / 33.4 | 2.7 M |
| Kikka | 23.9 / 16.7 / 33.4 / 33.5 | 2.4 M |
| Royal Capital | 20.0 / 16.7 / 33.4 / 33.4 | 2.1 M |
| Above the plain | 21.1 / 16.7 / 33.4 / 33.5 | 3.1 M |
| Black Bulls | 26.1 / 33.3 / 33.4 / 50.0 | 2.2 M |

The median meets the 16.67 ms target everywhere but the Black Bulls forest, which gave 16.7 in one run and 33.3 in the next. The p95 misses it everywhere. There is no headroom on this machine.

## Known limits

- Only ground floors can be entered. Stairs are scenery.
- The cast share the common rig and do not use their magic.
- The layout between towns, the size of every place and the insides of the walls are inferred. The study lists what each picture supports.
- Trees change detail at 30, 72 and 190 m, and the change can be seen from a broom.
- Phones were tested by emulation at 844 × 390. No real phone, Windows machine or Safari has been tried.
