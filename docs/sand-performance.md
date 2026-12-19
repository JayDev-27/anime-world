# Sand browser measurements
Run npm run dev -- --port 5194 and node scripts/verify-sand.mjs. Chrome 159.0.8154.110, Apple M3 ANGLE Metal, 2560 × 1440, 100 requestAnimationFrame intervals per sample. Values in milliseconds.

| View | Median | p95 | Max |
|---|---:|---:|---:|
| Greybox doorway | 16.6 | 17.5 | 18.1 |
| Final doorway | 16.7 | 17.2 | 17.9 |
| Walking north from gate | 16.6 | 17.3 | 17.6 |

No long stalls in the final samples. An earlier detailed run peaked at 54.7 ms. Transitions and startup are outside these samples. JS heap after three desert, market, office and gate cycles was 21.6, 22.5 and 23.3 MB, then 19.5 MB after walking. This does not establish GPU memory stability. The 16.67 ms goal remains open. Other devices untested.

Browser verified courier pickup, office walk and delivery, [roof access](captures/sand/roof.jpg) and persisted completion after reload. npm ci, npm run check (172 tests) and npm audit --audit-level=high passed. Vite reported large chunks. Existing realms have automated coverage but no new manual browser regression pass.
