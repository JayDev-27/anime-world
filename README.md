# Anime World

[![CI](https://github.com/JayDev-27/anime-world/actions/workflows/ci.yml/badge.svg)](https://github.com/JayDev-27/anime-world/actions/workflows/ci.yml) · [Milestones](https://github.com/JayDev-27/anime-world/milestones) · [Tasks](https://github.com/JayDev-27/anime-world/issues) · [MIT](LICENSE)

A single-player browser RPG built with Three.js. The first release follows a player from a forest village into a nation of river valleys, mountain paths and hidden settlements. Train with villagers, cross rooftops, solve shrine puzzles and recruit original heroes through quests.

**Current build** — The [Willowbend tour](docs/route.md) and a [streamed ridge trail](docs/streaming.md) share one continuous scene. Follow the river past the north gate, through the forest and up to Windcrest. Select **Explore** to [walk Willowbend](docs/walking.md) on foot at noon or dusk. Heroes, quests and music are planned. The first performance target is 60 FPS at 2560 × 1440 on high-end PCs and Macs.

## Run locally

Use Node.js 24 with npm and a WebGL 2 browser. With access to this private repository, start in an empty parent directory.

```sh
git clone https://github.com/JayDev-27/anime-world.git
cd anime-world
node --version
npm ci
npm run dev
```

Check that Node reports `v24.x`. Open the local URL printed by Vite. Use the arrows to stop at a view and the centre button to play or pause. Append `?view=3` to start paused at the market lanterns. The tour starts paused if your device requests reduced motion. Press Ctrl+C in the terminal to stop the server.

Select **Ridge trail** or open `/?trail` for the 10 m/s round trip. Drag the distance slider to inspect any spot on the ascent. The arrows jump between six stations. Open `/?trail=3` at the river bend or `/?trail=6` for the ridge view. Select **Village tour** to return to the bridge.

Open `/?walk` for first-person exploration. Move with WASD, turn with the arrow keys or drag to look around. On touchscreens use the left stick and drag the view. **Places** jumps to a landmark. Click **Noon** to see the lanterns at dusk. Try `/?walk=tea&dusk` or take the back stair to the roofs.

## Reproduce CI

After `npm ci`, run these commands from the repository root with Google Chrome installed.

```sh
npm run check
npm audit --audit-level=high
```

The full check runs ESLint, Node tests, a production build in `dist/` and a browser smoke test. The test starts its own loopback preview, opens the build in headless Chrome and checks WebGL 2 output at two sizes. It prints the renderer when available. CI can use software rendering, so a pass says nothing about frame rate.

Without Chrome, use `npm run check:node` for the first three steps. Run `npm run smoke` after installing Chrome to test that build, or `npm run preview` to open it manually.

See the [starter capture and hardware record](docs/starter.md), [first village reference register](docs/first-village.md) and [valley scale map](docs/valley.md). When reporting a problem, include the commit from `git rev-parse HEAD`, Node and browser versions, renderer, viewport and first console error.

## Measure the tour

Run `npm run profile` with Chrome installed to compare material and shadow settings at 2560 × 1440. It writes a JSON report and matched captures to a timestamped folder under the ignored `benchmarks/` directory. See the [method](docs/profiling.md) and [Windows capture review](docs/verification.md) before comparing devices.

Run `npm run verify:terrain` for the [ten-trip streaming check](docs/terrain-verification.md). It warms the route once, then checks each crossing, records frame times and memory, and saves four 1440p comparison frames. The timed run uses a separate Chrome page and can take several minutes.

Run `npm run verify:village` for the [noon and dusk walk review](docs/village-review.md). It takes the same path through the shops, yard, stairs and roofs four times, then saves paired views with a JSON report under `benchmarks/`. Both checks use Chrome at 2560 × 1440.

## First release

Build one complete nation inspired by the Land of Fire during Naruto Shippuden. Start with a single village and a forest route to test traversal, visual quality and memory use before expanding. Let geography guide distances and document estimates when references disagree.

A village request should lead to exploration, an encounter, a return visit and a new playable hero. Save the player's roster independently of the active region. Later worlds can unlock through quests and welcome previously recruited heroes. Multiplayer comes after the single-player release.

## Development roadmap

Each milestone has three [tracked issues](https://github.com/JayDev-27/anime-world/issues). The [detailed plan](docs/roadmap.md) records the initial tasks and acceptance checks. GitHub tracks live completion.

- [01 · Project foundation](https://github.com/JayDev-27/anime-world/milestone/1) — Establish a reproducible browser build and a traceable reference workflow.
- [02 · Rendering and profiling](https://github.com/JayDev-27/anime-world/milestone/2) — Set a baseline for realistic daylight and anime silhouettes on PC and Mac.
- [03 · Terrain and streaming](https://github.com/JayDev-27/anime-world/milestone/3) — Connect a river valley, forest and ridge without a loading screen.
- [04 · First village](https://github.com/JayDev-27/anime-world/milestone/4) — Make a lived-in capital with recognizable districts and accessible interiors.
- [05 · Original heroes](https://github.com/JayDev-27/anime-world/milestone/5) — Give the player two distinct original heroes with a shared animation system.
- [06 · Traversal and discovery](https://github.com/JayDev-27/anime-world/milestone/6) — Make the trip from village to forest a playable exploration challenge.
- [07 · Action RPG combat](https://github.com/JayDev-27/anime-world/milestone/7) — Turn a training encounter into a readable boss challenge.
- [08 · Village life and quests](https://github.com/JayDev-27/anime-world/milestone/8) — Connect daily routines and relationships to the first hero unlock.
- [09 · Nation and soundtrack](https://github.com/JayDev-27/anime-world/milestone/9) — Complete the first forest nation and prepare a roster that can travel later.
- [10 · Release and performance](https://github.com/JayDev-27/anime-world/milestone/10) — Ship a stable single-player nation after a measured release rehearsal.

## World inspirations

Only the first nation is planned for launch. The remaining entries are proposals for later expansions.

| Order | Inspiration | Exploration concept |
| --- | --- | --- |
| 01 | Naruto Shippuden | Follow river paths between forest villages and rooftop training grounds. |
| 02 | One Piece | Navigate island chains and dock at coastal settlements. |
| 03 | Demon Slayer | Follow mountain trails into lantern-lit towns after sunset. |
| 04 | Hunter × Hunter | Search remote ruins for clues that lead to an auction city. |
| 05 | Jujutsu Kaisen | Investigate a rural village through local testimony and hidden paths. Confirm the intended village and scene before mapping. |
| 06 | Dragon Ball | Travel from open valleys to floating sanctuaries. |
| 07 | Bleach | Cross between traditional districts and spirit realms. |
| 08 | Black Clover | Explore magical kingdoms through border villages and castles. |
| 09 | Solo Leveling | Enter shifting dungeons through gates in a modern city. |

## Development guidelines for GPT 6.3 Astra

Read [AGENTS.md](AGENTS.md) before each task. Start with a sourced reference study and a written construction plan. Generate study images only to resolve missing views. Build the visible scene entirely in Three.js code. Compare fixed camera captures to the study, fix discrepancies and record remaining gaps.

Use original heroes first. Later character adaptations require source material supplied by the user. Keep web and generated images outside runtime assets. Track rights and credits for music and any supplied material separately.

## Delivery

Use [Cloudflare Workers Static Assets and R2](docs/hosting.md) for staged delivery once a build is ready for testing. CI validates changes without publishing them. Open a branch per issue and include test results in the pull request.

## License

[MIT](LICENSE) covers original project code. Third-party dependencies retain their licenses. Anime names identify creative references. No rights to external artwork, characters, brands or music are granted here.
