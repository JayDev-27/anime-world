# Anime World

[![CI](https://github.com/JayDev-27/anime-world/actions/workflows/ci.yml/badge.svg)](https://github.com/JayDev-27/anime-world/actions/workflows/ci.yml) · [Milestones](https://github.com/JayDev-27/anime-world/milestones) · [Tasks](https://github.com/JayDev-27/anime-world/issues) · [MIT](LICENSE)

An ordinary human wakes in a world they recognize. A familiar shortcut should lead to safety. This time, someone is waiting there.

**Anime World** is a planned single-player, open-world isekai RPG for browsers, built in JavaScript and Three.js. The Sage who watches over the Ten Great Realms dropped his staff into the mortal world while he slept. The ten rings that held the realms apart scattered. As the worlds merge, villains who could never have met are working together.

Recover all ten rings to restore the boundaries. Use memories of the original stories to find leads, then check them against the world in front of you. Absorb abilities, keep up to four powers, transform temporarily into characters and grow stronger through levels and ranks.

## Where development stands

![Hidden Leaf Village from above](docs/captures/skyline.jpg)

Explore the first Hidden Leaf Village street, from the forest gate to the steps below the red tower. The outer districts are scenery. Interiors, rooftop traversal, characters, quests and combat are still in development.

| Controls | Action |
| --- | --- |
| 1–6 or the on-screen arrows | Jump between overlook, gate, market, tea house, tower and roof |
| WASD or arrows, Shift to run | Walk the avenue. Moving from an elevated viewpoint returns to the market. |
| Drag | Look around. Use the movement pad on touchscreens. |
| R or footsteps | Follow the camera route and backtrack. Move to take control. |
| T, H, F | Switch daylight and dusk, hide controls, toggle fullscreen |

Read the [reference register](docs/hidden-leaf.md), [scale plan](docs/leaf-plan.md) and [comparison and performance notes](docs/leaf-review.md). The village uses original procedural geometry and anonymous stone carvings. No reference images load into the scene.

The [campaign brief](docs/campaign.md) explains the story and open decisions. The [roadmap](docs/roadmap.md) connects the build sequence to GitHub acceptance checks. The first playable goal ends with ring one.

## Run locally

Use Node.js 24 and npm. From a fresh checkout run

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Run `npm run check` for lint, tests and a production build in `dist/`. Run `npm audit --audit-level=high` to reproduce the dependency check in CI.

With Chrome installed, run `npm run verify:leaf` for the browser smoke test. Add `-- --profile --capture` to measure three round trips and refresh evidence in `docs/captures/`. The browser tooling is a development dependency. Three.js is the only game library.

## Development guidelines for GPT 6.3 Astra

Read [AGENTS.md](AGENTS.md) before each task. Start with a sourced reference study and a written construction plan. Generate study images only to resolve missing views. Build the visible scene entirely in Three.js code. Compare fixed camera captures to the study, fix discrepancies and record remaining gaps.

Use original heroes first. Later character adaptations require source material supplied by the user. Keep web and generated images outside runtime assets. Track rights and credits for music and any supplied material separately.

## Delivery

Use [Cloudflare Workers Static Assets and R2](docs/hosting.md) for staged delivery once a build is ready for testing. CI validates changes without publishing them. Open a branch per issue and include test results in the pull request.

## License

[MIT](LICENSE) covers original project code. Third-party dependencies retain their licenses. Anime names identify creative references. No rights to external artwork, characters, brands or music are granted here.
