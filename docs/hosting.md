# Delivery

[Play Anime World](https://anime-world.brawlverse-rooms.workers.dev/) · [Workflow history](https://github.com/JayDev-27/anime-world/actions/workflows/ci.yml) · [Delivery checks #29](https://github.com/JayDev-27/anime-world/issues/29)

The game is a static site. [Cloudflare Workers static assets](https://developers.cloudflare.com/workers/static-assets/) serve the `dist` folder. [worker/media.js](../worker/media.js) runs for `/media/` alone, because Safari plays video only from a server that answers byte ranges and static files do not. It moved there from GitHub Pages on 23 December 2026. [wrangler.jsonc](../wrangler.jsonc) names the site and [public/_headers](../public/_headers) sets browser caching.

Cloudflare accepts files up to 25 MiB. The opening film is encoded at about 3.8 Mbit/s to stay below that. `test/hosting.test.js` checks every file in `public` and the cast models, so an oversized file fails before it reaches a deployment.

## Publish

1. Push a branch or open a PR. CI installs from the lockfile on Node 24, lints, runs unit tests, builds, audits dependencies and tests both entry paths in Chrome. Branches never publish.
2. Merge into main. When verification passes, the deploy job sends that same build to Cloudflare. It needs two repository secrets, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Create the token from Cloudflare's **Edit Cloudflare Workers** template and limit it to this account. Without the secrets the job prints a warning and publishes nothing.
3. To publish from a signed-in computer, run `npx wrangler login` once and then `npm run deploy`.
4. Check the live site with `LAUNCH_URL=https://anime-world.brawlverse-rooms.workers.dev/ node scripts/verify-launch.mjs`. It covers the title, both traveler slots, the world and the map.
5. For a bad deployment, run `npx wrangler rollback` to return to the previous version. Then revert the commit through a PR.

Episode 1 stores per-traveler checkpoints in the browser under the site's address. Progress saved on the old GitHub Pages address does not carry over. Rollback across save versions and interrupted offline saves remain open in #29. Rehearse with compatible and incompatible test saves before advertising progress recovery. Continue to test startup separately from GPU frame time.

## Previous main push

[Keep previous main](../.github/workflows/backup-main.yml) moves `backup-main` to the tip of `main` immediately before each push. A single push can include multiple commits. The workflow records the previous push even if the new build fails. It runs independently of the deployment.

Treat this branch as a rolling pointer. Changes made directly to it will be overwritten. To inspect the last update, compare the branch SHA with the previous SHA printed in the [workflow log](https://github.com/JayDev-27/anime-world/actions/workflows/backup-main.yml). If the job fails, rerun the latest main push’s backup job. Use a reviewed revert for production recovery.
