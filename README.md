# Anime World

[![CI](https://github.com/JayDev-27/anime-world/actions/workflows/ci.yml/badge.svg)](https://github.com/JayDev-27/anime-world/actions/workflows/ci.yml) · [Milestones](https://github.com/JayDev-27/anime-world/milestones) · [Tasks](https://github.com/JayDev-27/anime-world/issues) · [MIT](LICENSE)

An ordinary human wakes in a world they recognize. A familiar shortcut should lead to safety. This time, someone is waiting there.

**Anime World** is a planned single-player, open-world isekai RPG for browsers, built in JavaScript and Three.js. The Sage who watches over the Ten Great Realms dropped his staff into the mortal world while he slept. The ten rings that held the realms apart scattered. As the worlds merge, villains who could never have met are working together.

Recover all ten rings to restore the boundaries. Use memories of the original stories to find leads, then check them against the world in front of you. Absorb abilities, keep up to four powers, transform temporarily into characters and grow stronger through levels and ranks.

## Where development stands

**Playable today** — The starter renders a procedural river and hills. The repository has a terrain seam test. There is no playable village, quest or combat yet.

**Next, on the owner's start signal** — [Study the Hidden Leaf Village in the Naruto realm](https://github.com/JayDev-27/anime-world/issues/2). Establish the era and viewpoints before drawing a map. The first visual target is a detailed street with a recognizable skyline, convincing daylight and materials that hold up at walking distance.

The [campaign brief](docs/campaign.md) explains the story and open decisions. The [roadmap](docs/roadmap.md) connects the build sequence to GitHub acceptance checks. The first playable goal ends with ring one.

## Run locally

Use Node.js 24 and npm. From a fresh checkout run

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Run `npm run check` for lint, tests and a production build in `dist/`. Run `npm audit --audit-level=high` to reproduce the dependency check in CI.

## Development guidelines for GPT 6.3 Astra

Read [AGENTS.md](AGENTS.md) before each task. Start with a sourced reference study and a written construction plan. Generate study images only to resolve missing views. Build the visible scene entirely in Three.js code. Compare fixed camera captures to the study, fix discrepancies and record remaining gaps.

Use original heroes first. Later character adaptations require source material supplied by the user. Keep web and generated images outside runtime assets. Track rights and credits for music and any supplied material separately.

## Delivery

Use [Cloudflare Workers Static Assets and R2](docs/hosting.md) for staged delivery once a build is ready for testing. CI validates changes without publishing them. Open a branch per issue and include test results in the pull request.

## License

[MIT](LICENSE) covers original project code. Third-party dependencies retain their licenses. Anime names identify creative references. No rights to external artwork, characters, brands or music are granted here.
