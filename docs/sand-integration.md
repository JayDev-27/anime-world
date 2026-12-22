# Hidden Sand · realm 01 connection

[PR 86 by Mahi](https://github.com/JayDev-27/anime-world/pull/86) · [Issue 46](https://github.com/JayDev-27/anime-world/issues/46) · [Reference register](sand-references.md) · [Street study](sand-street-pass.md) · [Original plan](sand-plan.md)

The contributor's 20 December 2026 radial and street studies provide the residential scale, market frontage and occupied doors. The [official retrospective](https://naruto-official.com/en/news/01_1308) supports the rescue and aerial threat. [Episode synopsis](https://naruto-official.com/en/anime/naruto2/list/01_854) supports hazardous wind. Naruto official team, publication dates uncertain. The additional camera, navigation and wayfinding treatments are inferred. No reference images enter the game.

## Local build plan

Preserve the surveyed coordinates and original first-person inspection option. Use shared seeded math and crowns, a Sand-only instancing kit and its existing surface shaders. No Water Seven dependency. Preserve unrelated realm launchers. Keep the slot-specific dispatch and Leaf journal separate.

    North  z -500   radial basin, eight avenues
           z  -21   plaza
           z   10   market
           z   49   gate
    South  z  362   desert arrival, rear lens up to 4.2 m farther south

Use the original courier for outdoor scale. Contract the camera against terrain, walls and street props. Keep indoor, expedition and flight cameras independent. Add a two-way atlas connection, responsive travel controls, a return route for saved travelers and a search across both destination lists. Check both realms, interrupted trips, roofs, menus, weather, market, flight, settings, existing duel and local 1440p performance. Compare with the baseline pass, which opens with a bare first-person desert view.

## Local review

Open `?realm=sand` or choose Hidden Sand in the free-roam Leaf atlas. Saved campaigns use the journal dispatch. The return button in the Sand atlas restores the selected campaign or takes free-roam players to Leaf market. This crosses a page load. Use C to set a checkpoint before leaving Sand. The outdoor camera follows the courier, with I for first person and F for flight. M opens the atlas and D switches lists. Search spans both lists.

[Arrival](captures/sand-integration/arrival.jpg) · [Market](captures/sand-integration/market.jpg) · [Moving](captures/sand-integration/walk.jpg) · [Dust storm](captures/sand-integration/weather.jpg) · [Atlas](captures/sand-integration/map.jpg)

Verified in Chrome 159.0.8154.110 on Apple M2 via ANGLE Metal at 2560 × 1440, DPR 1. Each sample covers 90 animation frames in a development build. Other applications were active. Times exclude loading and fast travel.

| Route | Median ms | p95 ms | Max ms | JS heap MB |
| --- | ---: | ---: | ---: | ---: |
| Arrival | 16.7 | 33.3 | 33.4 | 72.4 |
| Gate → market → plaza → gate → market | 16.7 | 33.4 | 33.4 | 69.5 |
| Walking north from market | 16.7 | 33.4 | 33.5 | 89.2 |

Some frames took two refresh intervals. The 16.67 ms target is not sustained. Heap samples do not measure GPU memory or establish long-session stability. Mobile, other GPUs and sustained flight remain untested.

Checked gate and courier prompts, flight, weather, time change, map centering, both camera modes, return to Leaf, starting and leaving the Ember Warden fight, then travel back to Sand. Run `node scripts/sand-travel.mjs http://127.0.0.1:5218/` against Vite for a clean Chrome profile check of search, clearing a failed query, gate travel and campaign return. The local upgrades are separate from the [published PR and snapshot correction](https://github.com/JayDev-27/anime-world/actions/runs/50671057569).
