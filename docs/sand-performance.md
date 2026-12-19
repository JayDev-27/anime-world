# Sand performance review
Chrome 159.0.8154.110 on Apple M3 ANGLE Metal, 2560 × 1440, one device pixel per CSS pixel. Intervals use performance.now at animation callbacks. Each street sample spans 100 intervals and the drone spans 120. No samples were removed. Times are milliseconds.

| Pass | Median | p95 | Max |
|---|---:|---:|---:|
| First slice, gate walk |16.6|17.3|17.6|
| Initial drone |16.6|17.2|17.9|
| Added roof details and fabric, drone |16.7|18.2|26.7|
| Smaller cells and no MSAA, drone |16.7|17.6|22.4|
| Expanded scene, drone |16.7|17.8|18.9|
| Expanded scene, doorway |16.6|17.6|18.5|
| Expanded scene, gate walk |16.6|17.7|18.2|

The 16.67 ms target remains open. Finer distant culling, simpler pebbles and shared costumes offset some additional work. These runs cannot attribute the change to one optimization. The expanded route is slower at p95 than the first slice. An earlier expanded walk reached 24.2 ms p95 and a visible 34.3 ms worst interval. Startup and travel stalls are outside these short samples.

JS heap after three desert, market, office and gate cycles was 22.45, 23.30 and 24.06 MB, then 26.0 MB after walking. Samples grew, so a memory plateau is unverified. This excludes GPU allocation. No other GPU, browser, mobile or physical touch testing.

Start Vite on port 5194 and run the following separately.

- `node scripts/sand-flight.mjs final` checks flight, rise, Home reset and return to courier.
- `node scripts/verify-sand.mjs` records street samples, checks delivery, roof and reload.
- `node scripts/sand-districts.mjs` checks eight counters, investigation, encounter and checkpoint.
- `node scripts/sand-views.mjs` records the 1440 × 810 flyover, preset views and lighting. It also checks the cache and audio state prompts.

## Follow-up memory check
`node scripts/sand-soak.mjs` repeated four stops for 12 laps. Chrome DevTools Protocol measured V8 used heap before and after explicit garbage collection. This has a different scope from the page samples above. Each sample had 1,088 DOM nodes and 74 event listeners.

| Lap | Before collection, MB | After collection, MB |
|---|---:|---:|
|3|11.21|8.73|
|6|10.41|8.79|
|9|9.72|8.83|
|12|9.33|8.84|

Retained heap increased by 112 kB over the sampled interval. No growth in node or listener counts was observed. This short test does not exclude a slow leak or a GPU-side leak.

The worktree passed npm ci, npm run check (178 tests plus lint and production build), and npm audit --audit-level=high. Vite warns about a chunk larger than 500 kB.
