# Realm folders

The [campaign order](../../docs/roadmap.md#ten-great-realms) defines the ten world directories. Keep the map layout, structures, navigation, local lighting and environmental art for each realm in its own `maps/` folder. Its `character/` folder owns local NPCs, cast, costumes and behaviors. Empty folders reserve planned work only.

- [Naruto](naruto/main.js) loads the Hidden Leaf campaign. Keep its entry named `main.js` for the production launch and recovery checks.
- [One Piece](one-piece/game.js) loads Water Seven and Enies Lobby via `?realm=water-seven`.
- [Demon Slayer](demon-slayer/maps/) contains the Swordsmith Village study and preview implementation, and the [Infinity Castle](demon-slayer/maps/infinity-castle/) behind its ruined hall (`?realm=infinity-castle`, entry `demon-slayer/infinity-castle.js`).

- [Bleach](bleach/game.js) is the realm 05 slot. It loads the first Soul Society pass, via `?realm=bleach`, with [study](../../docs/bleach-study.md), [plan](../../docs/bleach-plan.md) and [review](../../docs/bleach-review.md).

Keep launch selection in `src/entry/` and campaign continuity in `src/story/`. Shared low-level geometry, procedural surface functions and the independent preview traveler live in `src/shared/`. A world can import those helpers without loading another world. Keep runtime references local to the source tree and keep external studies in `references/`.

Run `npm run check` after moving modules. Exercise the launch and recovery paths with `npm run verify:launch`. To check the One Piece preview, run a Vite server and point `SEA` at its base URL when running `node scripts/verify-follow.mjs`.

## Scope of each chat

All ten local project chats use this same checkout. The realm folder is the boundary for its maps and character work. Coordinate shared changes before editing the same file in two chats.

| Realm | Map code and assets | Character code and assets |
| --- | --- | --- |
| 01 Naruto | [maps](naruto/maps/) | [character](naruto/character/) |
| 02 One Piece | [maps](one-piece/maps/) | [character](one-piece/character/) |
| 03 Demon Slayer | [maps](demon-slayer/maps/) | [character](demon-slayer/character/) |
| 04 Black Clover | [maps](black-clover/maps/) | [character](black-clover/character/) |
| 05 Bleach | [maps](bleach/maps/) | [character](bleach/character/) |
| 06 Jujutsu Kaisen | [maps](jujutsu-kaisen/maps/) | [character](jujutsu-kaisen/character/) |
| 07 Solo Leveling | [maps](solo-leveling/maps/) | [character](solo-leveling/character/) |
| 08 Chainsaw Man | [maps](chainsaw-man/maps/) | [character](chainsaw-man/character/) |
| 09 Dragon Ball | [maps](dragon-ball/maps/) | [character](dragon-ball/character/) |
| 10 Attack on Titan | [maps](attack-on-titan/maps/) | [character](attack-on-titan/character/) |

The Naruto rescue imports the Titan animator from Attack on Titan. Cross-realm actors reuse the existing ensemble rig. The shared intro film and license texts remain in public. A folder can exist before its realm is playable.
