# Preview delivery

[Play Anime World](https://jaydev-27.github.io/anime-world/) · [Workflow history](https://github.com/JayDev-27/anime-world/actions/workflows/ci.yml) · [Delivery checks #29](https://github.com/JayDev-27/anime-world/issues/29)

The game renders locally in WebGL 2. Its static HTML, CSS, JavaScript, fonts and icons fit a single [GitHub Pages workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). This keeps repository access and publishing in one account. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/) and [Vercel](https://vercel.com/docs/git/vercel-for-github) also offer Git deployment. Revisit separate asset hosting when the project needs streaming media or custom caching.

1. Push a branch or open a PR. CI installs from the lockfile on Node 24, lints, runs unit tests, builds, audits dependencies and tests both entry paths in Chrome. Only the deployment job has Pages write access.
2. Merge into main or push directly to main. After verification the job adds the optional gameplay recording to the tested dist folder. The game never preloads the recording. No source studies, character files, private references or repository history belong in the Pages artifact.
3. Check the published URL with `LAUNCH_URL=https://jaydev-27.github.io/anime-world/ node scripts/verify-launch.mjs`. Confirm the title, both traveler slots, the world and map. Vite uses relative asset paths so the repository subdirectory and local preview use the same output.
4. For a bad deployment, revert the offending commit through a PR. Verify the resulting build and published URL as above. To retry publishing unchanged main, run CI manually against main. A manual run on another branch only verifies.

Episode 1 stores per-traveler checkpoints in the browser. Rollback across save versions and interrupted offline saves remain open in #29. Do a staged rehearsal with compatible and incompatible test saves before advertising progress recovery. Continue to test startup separately from GPU frame time.

## Previous main push

[Keep previous main](../.github/workflows/backup-main.yml) moves `backup-main` to the tip of `main` immediately before each push. A single push can include multiple commits. The workflow records the previous push even if the new build fails. It runs independently of the Pages deployment.

Treat this branch as a rolling pointer. Changes made directly to it will be overwritten. To inspect the last update, compare the branch SHA with the previous SHA printed in the [workflow log](https://github.com/JayDev-27/anime-world/actions/workflows/backup-main.yml). If the job fails, rerun the latest main push’s backup job. Use a reviewed revert for production recovery.
