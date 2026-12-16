# Anime World

[![CI](https://github.com/JayDev-27/anime-world/actions/workflows/ci.yml/badge.svg)](https://github.com/JayDev-27/anime-world/actions/workflows/ci.yml) · [Milestones](https://github.com/JayDev-27/anime-world/milestones) · [Tasks](https://github.com/JayDev-27/anime-world/issues) · [MIT](LICENSE)

An ordinary human wakes in a world they recognize. A familiar shortcut should lead to safety. This time, someone is waiting there.

**Anime World** is a planned single-player, open-world isekai RPG for browsers, built in JavaScript and Three.js. The Sage who watches over the Ten Great Realms dropped his staff into the mortal world while he slept. The ten rings that held the realms apart scattered. As the worlds merge, villains who could never have met are working together.

Recover all ten rings to restore the boundaries. Use memories of the original stories to find leads, then check them against the world in front of you. Absorb abilities, keep up to four powers, transform temporarily into characters and grow stronger through levels and ranks.

## Where development stands

![Naruto, Sasuke, Kakashi, Sakura and Itachi in the same camera and light](docs/captures/motion/lineup.jpg)

Start on Market Street as Naruto. Use the portraits at the right to switch between five playable characters. Each has a base outfit and one or two temporary special forms. See the [animation reel](docs/captures/motion/shinobi.mp4), [reference study](docs/shinobi-study.md) and [playtest results](docs/shinobi-review.md).

[Explore the village on video](docs/captures/forest/route.mp4) · [Village map](docs/captures/forest/village-map.jpg) · [Hokage Rock](docs/captures/river/panorama.jpg) · [Ichiraku](docs/captures/forest/ichiraku.jpg) · [Forest of Death](docs/captures/forest/forest-map.jpg)

The village prototype has **41 marked destinations** and **93 buildings with enterable rooms**. Follow the market to the civic quarter, take a side street into the residential districts or cross the Naka River. Outside the wall, walk through the north gate of Training Ground 44. From there, you can reach the central tower, enter the exam hall and explore three stream crossings. The [district review](docs/leaf-district-review.md) and [forest review](docs/forest-review.md) cover the inferred street plan, the compressed forest, repeated rooms and remaining visual work.

At the **Hokage Residence**, walk straight up the steps and through the sliding doors. E also guides you through the entrance. Use the map to try **Forest road** beyond the village wall or **Naka River** at the water’s edge. Walk into the current to wade and swim. Wet clothes dry over 22 seconds. See the [route, images and performance results](docs/river-review.md).

To talk to a visitor, play as a different hero and walk up to them. Naruto is by Ichiraku, Sasuke by the Naka, Kakashi at the Academy, Sakura outside the hospital and Itachi at the Uchiha family home.

| Controls | Action |
| --- | --- |
| WASD or arrows, Shift | Walk or run. Moving from a fixed elevated view starts at the market. |
| Drag | Look around. Use the movement pad on touchscreens. |
| M or map | Switch between Village and Ground 44 or search both. Choose the name for the approach or **Door** for the entrance. |
| E or the doorway prompt | Talk to a visitor, enter or leave a room, or take the trail at Hokage Rock. |
| Space | Jump freely and steer in the air. Walk off a roof to drop to the street. |
| Q, X | Leap to a roof in view or descend to its door. |
| V or a portrait | Switch between Naruto, Sasuke, Kakashi, Sakura and Itachi. |
| Y or the special form button | Cycle through each character’s 30-second forms and return to base. |
| G | Perform the character’s signature gesture while standing still. |
| B, N, 0 | Show the front, inspect the face or return to first person. Movement cancels inspection. |
| C | Select a form or animation. Optionally open a self-contained local GLB pack. |
| 1–8 or the on-screen arrows | Overlook, gate, market, tea house, square, terrace, monument panorama and summit trail |
| R or footsteps | Follow the avenue and backtrack. Move to take control. |
| T, H, F | Toggle dusk, hide controls or toggle fullscreen. |

Use `?site=tower&hero=naruto`, `?site=forest-road&hero=naruto`, `?site=woods`, `?site=exam-tower`, `?site=ichiraku&door`, `?site=river` or `?view=monument&clean` on the development URL to start at a specific location. The [village study](docs/hidden-leaf.md), [district plan](docs/leaf-districts.md), [forest study](docs/forest-study.md) and [motion study](docs/leaf-forms.md) distinguish observed features from original design. The five stone reliefs use geometric measurements from the owner's panorama. The [five shinobi](docs/shinobi-study.md) use new procedural geometry based on the supplied turnarounds. Try `?hero=itachi&form=2` or `?hero=sakura&portrait`. The original courier costumes remain available in C under Local character files. The two ordinary protagonists remain with the collaborator. The special forms are visual and time-limited. Campaign abilities, saved progression and quests remain planned.

The [campaign brief](docs/campaign.md) explains the story and open decisions. The [roadmap](docs/roadmap.md) connects the build sequence to GitHub acceptance checks. The first playable goal ends with ring one.

## Run locally

Use Node.js 24 and npm. From a fresh checkout run

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Run `npm run check` for lint, tests and a production build in `dist/`. Run `npm audit --audit-level=high` to reproduce the dependency check in CI.

With Chrome installed, run `npm run verify:leaf` for the browser smoke test. Add `-- --movement --profile --capture` to measure three round trips as Naruto and refresh evidence in `docs/captures/motion/`. Use `npm run verify:motion -- --capture` for jumps, steering and touch. Run `npm run verify:cast -- --capture` for the five characters and eight special forms. Run `npm run verify:districts -- --movement --expansion --capture` for the doors, landmark routes, rooftop transitions, form playback and portrait check. Run `npm run verify:water -- --capture` for gate crossings, the office walk, the outer track, swimming, visitor dialogue and three 1440p routes. The browser tooling is a development dependency. Three.js is the only game library.

## Development guidelines for GPT 6.3 Astra

Read [AGENTS.md](AGENTS.md) before each task. Start with a sourced reference study and a written construction plan. Generate study images only to resolve missing views. Build the visible scene entirely in Three.js code. Compare fixed camera captures to the study, fix discrepancies and record remaining gaps.

Use original heroes first. Later character adaptations require source material supplied by the user. Keep web and generated images outside runtime assets. Local GLB previews stay in the current tab and clear on reload. Track rights and credits for music and any supplied material separately.

## Delivery

Use [Cloudflare Workers Static Assets and R2](docs/hosting.md) for staged delivery once a build is ready for testing. CI validates changes without publishing them. Open a branch per issue and include test results in the pull request.

## License

[MIT](LICENSE) covers original project code. Third-party dependencies retain their licenses. Anime names identify creative references. No rights to external artwork, characters, brands or music are granted here.
