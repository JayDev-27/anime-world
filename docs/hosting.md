# Cloudflare release plan

The browser generates geometry and renders frames on the player's GPU. Hosting affects startup and streaming. Profile CPU and GPU separately from transfer time.

1. Run npm ci and npm run check on the release commit. Deploy only dist/ to a staging project using [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/). Keep references, source studies and secrets out of the upload.
2. Start with static hosting alone. When music or large region datasets arrive, upload cleared files to a dedicated [R2 custom domain](https://developers.cloudflare.com/r2/data-access/public-buckets/). Keep private studies separate. Allow GET and HEAD from the game origin via CORS. Verify audio range requests, MIME types and cache headers.
3. Upload versioned content first. Cache content-hashed files long term and revalidate HTML and manifests. Fetch only the starting region, then prefetch neighboring data. Provide silent fallback if audio fails.
4. Test a cold start, slow network, interrupted fetch, save restore and return trip on PC and Mac. Record transfer sizes and frame times. Initial starter JS measured about 132 KB gzip with Vite.
5. Promote the same tested build after review. Keep the previous build and its matching objects available. Roll back by restoring that build and manifest together. Verify a saved game still loads.

No automatic production publishing is enabled. Choose an account and domain before staging. Check [asset limits](https://developers.cloudflare.com/workers/platform/limits/) and [R2 pricing](https://developers.cloudflare.com/r2/pricing/) before release.
