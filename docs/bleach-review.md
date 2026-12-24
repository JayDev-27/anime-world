# Soul Society pure-3D build review

Upgraded and checked on 24 December 2026 against the [study](bleach-study.md) and [plan](bleach-plan.md). Open it with `?realm=bleach`, add `&stop=gate`, `&stop=barracks`, `&stop=central46`, `&stop=kuchiki`, `&stop=academy` or `&stop=senkaimon` for a place. Nothing is committed or pushed.

![The north gate of the Seireitei looking down the grand avenue toward First Division, Senzaikyū and Sōkyoku Hill](captures/bleach/north-gate.jpg)

| Place | What stands there | Capture |
| --- | --- | --- |
| Seireitei wall & four gates | Battered Sekkiseki ashlar wall ring with pilasters, battlements & parapet coping; four twin-*yagura* gatehouses with curved *irimoya* roofs, lattice galleries, open studded doors, banners & hanging lanterns | [North gate](captures/bleach/north-gate.jpg) · [Gate & Palace](captures/bleach/gate-palace.jpg) |
| Sōkyoku Hill & Senzaikyū | Stratified rock buttresses, carved zigzag cliff stair, twin execution pillars with dais, braziers & banners, arched sky bridge, fluted white prison tower with bell-cast spire & blooming sakura terrace | [Hill & prison](captures/bleach/hill-prison.jpg) |
| Thirteen Gotei barracks | Tile-coped *tsuijibei* walls, ornate *yakuimon* gatehouses, curved two-tier halls with *engawa* decks & *shōji* bays; hero builds for Div 1 (gold roof & *karahafu*), Div 4 (herb beds), Div 6 (dark *yakisugi*) & Div 12 (octagonal observation spire) | [First Division](captures/bleach/barracks-1.jpg) · [Div 12 view](captures/bleach/barracks-12.jpg) |
| Central 46 | Tile-coped judiciary estate, eastern *yakuimon* gate, dodecagonal tiered rotunda trial chamber with solid roof soffits, cupola finial & lantern avenue | [Central 46](captures/bleach/central-46.jpg) |
| Kuchiki Manor | *Yakisugi* & white-plaster estate, gold-roofed mansion with *karahafu* porch, organic animated koi pond, lily pads, mossy boulders, vermilion moon bridge, bamboo & overhanging sakura | [Kuchiki gate](captures/bleach/kuchiki.jpg) · [Koi pond](captures/bleach/kuchiki-pond.jpg) |
| Shin'ō Academy | Three-tiered golden-ochre curved-roof hall, stone plinth & stairs, *makiwara* practice posts, brazier & lantern walkway | [Academy](captures/bleach/academy.jpg) |
| Senkaimon | Buttressed stone tower drum with grand approach stair, colossal twin bronze-collared pillars, double-tiered curved roof, ajar doors, ethereal spirit veil & sentinel lanterns | [Senkaimon](captures/bleach/senkaimon.jpg) |
| Rukongai | 80 tiered districts (20 nearest per quadrant): all 640 houses are now **solid-walled, hollow, walkable & furnished** — inner *machiya* (*doma* entryway, woven *tatami* mats, *irori* hearth & kettle, *chabudai* table, *zabuton*, *tokonoma* scroll, *tansu* chest, *futon*, lantern porch) and outer *minka* (packed earth, stone hearth, *kamado* clay stove, barrels & sleeping mat), plus solid roofed wells & cozy flickering hearth lighting indoors | [District 1](captures/bleach/rukongai.jpg) · [Doorway](captures/bleach/rukongai-door.jpg) · [Machiya](captures/bleach/rukongai-interior.jpg) · [Minka](captures/bleach/rukongai-minka.jpg) · [Approach](captures/bleach/rukongai-edge.jpg) |
| Soul King Palace | Five sculpted floating island discs with golden orbital rims & miniature temple crowns, fluted central marble spire, flying buttresses, descending white stairway & golden conical cap | [North gate](captures/bleach/gate-palace.jpg) · [Rukongai](captures/bleach/rukongai.jpg) |

## Pure-3D technical upgrades

- **Custom WebGPU/TSL shaders** ([nodes.js](../src/world/bleach/maps/nodes.js)): world-space procedural `sekkiseki`, `shikkui`, `mikage`, `timber`, `yakisugi`, curved `kawara` & `goldTile` roof tiles, glowing `shoji` lattice panes, `cliff` strata, staggered limestone flagstones & avenues (`soulLand`), procedural sky dome with drifting clouds & sun halo (`soulSky`), subtle shimmering `shakonmaku` barrier dome, animated multi-wave `soulWater` pond shader, and layered distant mountain ridges (`horizonRange`).
- **Architectural kit** ([arch.js](../src/world/bleach/maps/arch.js)): concave curved upturned *irimoya* roofs with exposed rafters, proportional *onigawara* finials, *karahafu* bell-curved porches, *tokyō* bracket clusters, paneled *shōji* bays, battered *ishigaki* plinths, tile-coped compound walls, *yakuimon* gatehouses, *tōrō* lanterns, tripod braziers, moon bridges, and roofed pulley wells.
- **Pure-3D branching flora** ([trees.js](../src/world/bleach/maps/trees.js)): instanced curving branching sakura trees with alpha-cutout blossom sprays on both near and far LODs, lush multi-tiered Japanese *kuromatsu* black pines, bamboo groves, and drifting sakura petals (zero blob spheres or opaque square leaf quads).
- **Dense city & outer horizon** ([city.js](../src/world/bleach/maps/city.js), [houses.js](../src/world/bleach/maps/houses.js)): concentric rings of white-walled Seireitei officer residences & mansions filling the open city sectors, plus outer Rukongai backdrop hamlets fading smoothly into pine-forested hills.
- **Interactive Field Atlas (`M` key)** ([atlas.js](../src/world/bleach/maps/atlas.js), [game.js](../src/world/bleach/game.js)): full-screen `folio()` map with 16 numbered fast-travel pins (all 4 gates, Sōkyoku Hill, Senzaikyū, Senkaimon, Div 1/4/6/12, Central 46, Kuchiki Manor, Shin'ō Academy, and Rukongai NE/SW), keyboard `M`/`Esc`/`Tab` handling, and pause-while-open behavior.
- **Glitch & sky fixes** ([landmarks.js](../src/world/bleach/maps/landmarks.js), [arch.js](../src/world/bleach/maps/arch.js), [nodes.js](../src/world/bleach/maps/nodes.js), [souls.js](../src/world/bleach/character/souls.js)): fixed `camera.far` (`5200`) and camera-centered sky dome so the far horizon no longer clips into a milky circle behind Soul King Palace, fixed WGSL `smoothstep` edge ordering on the Shakonmaku barrier with additive rim blending, fixed `gableEnd` backing walls against sky leaks, moved the Kuchiki noblewoman onto the dry garden path, cleared the moon bridge boulder, replaced Sōkyoku's dark vertical blocks & protruding stair with a cohesive curved cliff wall & flush stone stair, and fixed `stop` camera headings with texel-snapped directional shadows.

## Verification & frame times

- `npm run check` (TypeScript, ESLint, 505 unit tests including `test/bleach.test.js` verifying all 640 Rukongai houses' solid walls/doorways/floors, 80 solid wells, and all Seireitei residential blocks; Vite production build): passed.
- `node scripts/verify-bleach.mjs` against Chrome at 1600 × 900 on Apple M2 (dev server): **zero console or page errors**, **66 draw calls**, **~4.43M triangles**, **median 16.7 ms**, **p95 16.7 ms**, verified walking forward through the north gate, pressing **`M`** to open the Field Atlas & fast-travel, walking through a Rukongai *machiya* doorway onto the raised *doma*/*tatami* floor, and confirming walking into a solid side wall is blocked.

## Known limits

- Seireitei halls (Gotei barracks, Central 46, Kuchiki Manor, Academy) are solid exteriors for now; all 640 Rukongai houses outside the great gates have walkable furnished interiors.
- Rukongai covers the nearest 20 playable districts per quadrant (80 total) plus scenic outer backdrop hamlets; the Soul King Palace is skyline-only.
- No Bleach reference image files are stored locally in `references/` (the build follows [bleach-study.md](bleach-study.md) and [bleach-plan.md](bleach-plan.md)).
- 1440p production-build frame times and phone/other-browser tests have not yet been measured.
