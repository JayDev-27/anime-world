# Contributing to Anime World

Start with the [player guide](docs/playing.md), [campaign brief](docs/campaign.md) and [roadmap](docs/roadmap.md). Read [AGENTS.md](AGENTS.md) for the project’s production and handoff conventions.

## Pick a change

Find a [milestone issue](https://github.com/JayDev-27/anime-world/issues) and read its acceptance checks. For a new feature, describe what changes for the player and how to test it. For a bug, include the route, game mode, browser, device and steps to reproduce. Report vulnerabilities [privately](SECURITY.md).

## Set up a checkout

Install Node.js 24, npm and Chrome. Fork the project if you need a writable remote, then clone your fork. From a checkout of the latest `main`, create a short-lived branch.

```sh
git switch -c feature/village-route
npm ci
npm run dev
```

Open the local URL printed by Vite. Use a separate browser profile for save migration or reset tests.

## Build and test

- Keep rendering, simulation, input and saves separate. Give quests, regions and characters stable IDs. Test migration, interrupted writes and repeated rewards when progress changes.
- Build runtime scenes with Three.js geometry, procedural materials and rig animation. Record sources and uncertainty in a study under `docs/`. Keep source files in the ignored `references/` folder. Confirm usage rights before submitting media.
- For a new region, document scale, landmark coordinates, collisions and review cameras before building. Match lighting and camera position in before-and-after captures.
- Profile the same traversal before and after a visual change. Report browser, GPU, resolution, graphics preset, median and p95 frame times, stalls and memory after repeated trips. The 1440p target is 16.67 ms per frame. Identify untested hardware.

Run the same local checks used for releases.

```sh
npm run check
npm audit --audit-level=high
node scripts/verify-launch.mjs
```

The first command lints, runs the tests and builds `dist/`. The browser checks use Chrome. Choose additional checks for the area you changed.

| Area | Check |
| --- | --- |
| Film and preferences | `node scripts/verify-opening.mjs` |
| Episode 1, combat, saves and rewards | `node scripts/verify-story.mjs` |
| Village and traversal | `npm run verify:leaf` and `npm run verify:motion` |
| Doors, districts and forest | `npm run verify:districts -- --movement --expansion` |
| River, gates and visitors | `npm run verify:water` |
| Character forms and animation | `npm run verify:cast` |

Use `--capture` on the relevant capture scripts only when updating evidence. Review the resulting image diff before committing.

## Add a map to the showcase

Find the realm’s reserved section in [README.md](README.md). Keep the roadmap and gallery consistent. Give each released map a compact gallery followed by one labeled cast image. Link to full-size captures, the route and the map study. Put additional angles in the study so the main page stays short. Use lowercase, hyphenated filenames under `assets/` and descriptive alt text. Preview the page at phone and desktop widths.

## Submit the pull request

Open a draft against `main`. Link the issue, summarize the player-facing change and list the checks you ran. Include relevant captures, benchmark evidence, save compatibility and remaining risks. Mark it ready for review when you have checked the result. Verified changes to `main` publish through [GitHub Pages](docs/hosting.md).

The README contributor image uses the repository’s GitHub contributor list. Use a commit email linked to your GitHub account for attribution.
