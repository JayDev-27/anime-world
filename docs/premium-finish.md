# Premium finish: rendering, character detail, trees, HUD and settings

Milestone: owner request of 17 December 2026 to raise the whole game to a premium,
AAA-style presentation, using the reference film below, and to fix characters that look
bland at middle distance and then snap to full detail up close.

## Reference study

| Field | Value |
| --- | --- |
| URL | https://x.com/EHuanglu/status/2132033447434895560 |
| Author | el.cine (@EHuanglu) |
| Date | 13 December 2026, 14:12 |
| Format | 60 s, 1920×1080, labelled "Made with AI" on the post |
| Viewpoints | Monument flyover (0–8 s), lantern street and red bridge (8–14 s), canal bridges and boats (14–21 s, 43–49 s), ramen stand exterior and interior (22–37 s), ground-level props and a cracked plaster wall (38–42 s), tower and monument push-in (50–60 s) |

Each second of the film was reviewed as a contact sheet in the browser. The frames were not
saved to the repository.

**Observed (what it supports)**

- Strong aerial perspective. Distant cliffs, hills and rooftops turn pale blue-white while
  the foreground keeps full saturation.
- Warm, filmic grading. Highlights roll off softly (sky and white plaster never clip hard),
  the shadows lean teal and the sunlight leans amber.
- Light bloom around paper lanterns and sunlit edges.
- Tree crowns read as dense, rounded volumes with sunlight scattering through the leaf edges.
  Their silhouettes stay full at every distance.
- Close-ups use a shallow depth of field. Exploration shots keep the background sharp.

**Uncertain / not applicable**

- The film is AI-generated and is used only as a target look. Its geometry and scale are not
  measurements.
- It contains no characters, HUD or menus. The HUD and settings below are original designs
  and do not reproduce any shipped game's interface.
- Depth of field was left out of exploration because it hurts readability while moving.

## What changed

### Rendering (`src/world/naruto/maps/finish.js`)

- The scene now renders into a multisampled half-float (HDR) buffer instead of 8-bit sRGB,
  so lantern and sky highlights keep their energy.
- Bloom uses a six-level dual-filter pyramid with a soft-knee threshold. The previous
  in-shader glow was a single short smear.
- Aerial haze is exponential height fog evaluated along the view ray. It is tinted by the
  scene's fog colour and brightens toward the sun, and it is disabled indoors where there
  is no fog.
- The established warm grade is kept, now with a soft highlight shoulder, four grading looks
  (Natural, Cinematic, Vivid, Warm dusk), exposure, an edge-limited sharpen, vignette and
  optional animated grain.
- The contact-shadow ambient occlusion is unchanged and can be turned off.

### Character detail (`src/world/naruto/character/residents.js`, `src/world/naruto/character/resident.js`)

The cause of the issue was three hard tiers: the full rig under 12 m, faces and hair only
under 16 m, and a bare capsule body beyond that. Each tier switched in a single frame.

- Full rigs now reach 13 / 22 / 32 / 46 m on Low / Medium / High / Ultra. The nearest
  6 / 10 / 16 / 24 walkers get them. Face, hair and sleeve details on the simple bodies
  reach 22 / 34 / 48 / 64 m.
- The simple body and the detailed rig cross-fade with complementary screen-door dither
  thresholds, so every pixel is covered exactly once. Each walker's blend eases over about
  half a second, and a soft band at the edge of the radius stops budget swaps from popping.
- Each detailed rig stays bound to one walker, so its stride never jumps when the nearby
  set changes.

### Trees (`src/world/naruto/maps/trees.js`, `src/world/naruto/maps/surfaces.js`, `src/world/naruto/maps/build.js`)

- Every crown has seven closed lobes instead of five. Leaf counts rise at each level of
  detail (near 34×58, middle 30×38, far 21×22, sparse 12×10, bush 14×40).
- The leaf shader adds sunlight scattered through leaves seen against the sun, a soft rim,
  darker inner foliage, a colour shift for each plant, and layered sway with a gust
  envelope and leaf flutter.
- Level-of-detail switch distances for crowns, bushes, grass, ferns and flowers scale with
  the new Detail distance and Foliage settings. On High, close crowns reach about 1.4× their
  former distance.

### HUD (`src/entry/hud.css`, `src/entry/hud.js`, `index.html`)

- A heading compass at the top centre and an optional performance overlay that shows FPS,
  median and p95 frame time.
- The minimap has a bezel with tick marks. The scene controls are faceted glass keys. The
  location card uses Cinzel with a gold rule. The party roster uses glow on its active
  member. The ability button is a faceted bar, and hints and prompts use keycaps.
- HUD scale, compass, control hints and compact mode are now settings.

### Settings (`src/entry/options.js`, `src/entry/settings.js`)

- Tabs: Graphics, Display, Interface, Controls and Audio. Q and E switch tabs, and arrow keys
  step the selectors. The scene keeps rendering behind the menu, so graphics changes preview
  live.
- Graphics: Quality preset (Low/Medium/High/Ultra/Custom), render resolution, anti-aliasing
  (Off, MSAA ×2/×4/×8), shadow quality (Off to Ultra), ambient occlusion, bloom, atmospheric
  haze, detail distance, character detail, foliage quality and sharpening.
- Display: brightness, colour grading, field of view, vignette, film grain and the
  performance overlay.
- Preferences are saved as version 2 under `aw:preferences:2`. Version 1 records migrate
  their controls, and torn or invalid records fall back one field at a time.
  `test/options.test.js` covers migration, interrupted writes, preset/custom switching and
  the crowd cross-fade.

## Comparison captures

Captures are in `docs/captures/finish/` at 2560×1440, downscaled to 1600 px wide. They were
taken from fixed viewpoints under matched daylight, before (the original `main`) and after
(High):

| View | Notes after the change |
| --- | --- |
| skyline | Monument and far roofs pick up layered haze, as in the reference flyover. Crowns are fuller and backlit. The near roofs keep full saturation. |
| market | Walkers 20–35 m down the street have full rigs. Lanterns glow. Shadows are deeper and the street reads warmer. |
| plaza | The tower keeps its silhouette and colour. Contrast is higher and highlights roll off instead of clipping. |
| shop, gate | Same framing with a softer highlight shoulder and vignette. Nothing regressed in close detail. |

`after-low-*` and `after-ultra-*` show the range between presets.

## Benchmark

`node scripts/profile-finish.mjs` measures 90 frames per view. Each run covers five views,
twice, at 2560×1440.

- Machine: Apple M2, ANGLE Metal
- Browser: Chrome 159.0.8154.107
- Page: `?play&clean`, film grain off

| Build | Median frame | p95 frame | Heap after second trip |
| --- | --- | --- | --- |
| Original `main` (rerun) | 16.7 ms on every view | 16.7–16.8 ms | 127–750 MB, mostly garbage-collection swings |
| New, Low | 16.7 ms | 16.7–16.8 ms | 109–127 MB |
| New, Medium | 16.7 ms (two 33.3 ms on trip 1) | 16.7–50.1 ms | 111–134 MB |
| New, High | 16.7 ms | 16.7–33.4 ms | 121–135 MB |
| New, Ultra | 16.7 ms | 16.7–33.4 ms | 121–140 MB |

- The very first baseline run measured 33–50 ms medians on every view. The rerun measured
  16.7 ms, so that first run was a cold start. Both files are kept (`before.json`,
  `before-rerun.json`).
- The occasional 33 ms p95 frames also appeared when cheaper settings were isolated
  (lower foliage, no bloom, no MSAA), and on Medium more than High. On this busy machine
  they behave like scheduling noise, not like the cost of one feature.
- Frames are vsync-capped at 60 Hz, so the GPU headroom below 16.7 ms is not visible here.
- Not tested: Windows, Linux, discrete NVIDIA or AMD GPUs, Safari, Firefox and phones. Use
  Low or Medium there until they are measured.

## Verification

- `npm run check` passes: lint, 66 tests and the build.
- `scripts/verify-opening.mjs` passes; it now opens the Controls tab before toggling Invert.
- `scripts/verify-launch.mjs`, `scripts/verify-cast.mjs` and `scripts/verify-story.mjs`
  pass.

## Open risks

- The half-float MSAA target needs `EXT_color_buffer_float`. WebGL2 on desktop has it, but
  older mobile GPUs may not have been checked.
- Ultra shadows use the same 4096 map as High with a wider filter radius. A cascaded
  shadow map would sharpen distant shadows further.
- The trees still switch level of detail instantly. Their larger switch distances hide it
  better, but a dithered cross-fade like the one for characters would remove it.
- Story stages render through the same pipeline but were checked only through the
  scripted story flow, not screen by screen.

## Follow-up: HUD trim and summit foliage

**HUD**
- **Removed:**
  - the daylight, auto-walk and map buttons (T, R and M still work, and the minimap still opens the map);
  - the keyboard hint bar;
  - the "Control hints" setting.
- **Action buttons:** Space · Jump, Q · Roof and X · Descend now show only on touch screens, where there are no keys.
- **Settings button:**
  - pinned to the top-right corner, at the end of the control strip;
  - lives outside `#hud`, so it stays available when the story hides the HUD;
  - covered by `test/hud.test.js`.

**Summit foliage**
- **Cause:** the trail edge was backed by ridge crowns scaled to 7–10 m, which stretch each leaf to over a metre. Every leaf also pointed out from the crown centre, so it was seen edge-on as a spike.
- **Fix:**
  - **Ridge crowns:** within 95 m of the centre line, each one becomes a cluster of four mid-sized detailed crowns. The skyline row behind the trail is now groups of three detailed crowns on trunks, and a shrub-and-grass edge lines the trail.
  - **Leaves everywhere:** blades lie across the crown surface and face outward. Close-up leaves are folded ovals made of four triangles; distant levels keep one triangle.

## Follow-up: leaf, bush and bark detail

**Leaves**
- Each leaf is a card that the leaf shader cuts to an ovate blade, with:
  - a drawn-out tip and small teeth along the margin;
  - a pale midrib, paired side veins, a lighter tip and a darker rim;
  - an antialiased edge (alpha to coverage under MSAA).
- Shadows use the same outline: leaf meshes carry a matching depth material.
- **Close crowns** (`near`, `bush`, `lookout`): each leaf is folded along its midrib, both halves wound the same way.
  - Extra leaves and twigs inside the crown come from separate random streams, so trees keep their positions.
- **Middle and far crowns:** keep one uncut triangle per leaf. From 34 m out a leaf covers a few pixels, and two triangles per leaf there cost a full frame step at the summit.
- **Inner lobes:** these stay closed, so there are no see-through gaps. They are painted as a dappled field of leaves in shade.

**Bark**
- Tree limbs use a `trunk` material on a round, tapered 16-sided `stem` instead of the 8-sided building pipe.
- The shader draws:
  - furrows of uneven width that wander with height;
  - cross-cracks between bark plates;
  - moss on north- and up-facing bark;
  - a darker root.
- The bark angle is guarded at the cap centre, where it was undefined.

**Camera and tests**
- New fixed view `foliage`: the summit trail edge at walking height.
- `test/foliage.test.js` covers:
  - blade coordinates on every vertex;
  - the vertex count per level of detail;
  - the main random stream being unchanged by the extra leaves;
  - folded halves facing outward.

**Captures:** `docs/captures/finish/foliage-trail.jpg`, `foliage-leaves.jpg` and `foliage-bark.jpg`.

**Benchmark:** high preset, 1440p, local Chrome, browser pane closed.
- Method: two rounds alternating with a copy of the build that has this pass undone.

| View | Before: median / p95 | After: median / p95 |
| --- | --- | --- |
| Summit | 33.3 / 33.4 ms | 33.4 / 50 ms |
| Skyline | 16.7 / 16.8 ms | 16.7 / 33.4 ms |
| Monument, market, foliage | 16.7 ms median, unchanged | 16.7 ms median, unchanged |

**Ruled out as the cause of the slower p95:**
- the shadow cutout;
- the per-pixel leaf cut;
- the extra leaves in close crowns.

**Open risk:** the slower p95 on the summit and skyline is unexplained. Profile the bark shader and the inner-lobe pattern next. Untested on other GPUs.
