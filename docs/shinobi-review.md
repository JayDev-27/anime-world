# Shinobi and movement review

16 December 2026 · [#14](https://github.com/JayDev-27/anime-world/issues/14) · [#15](https://github.com/JayDev-27/anime-world/issues/15) · [#16](https://github.com/JayDev-27/anime-world/issues/16) · [Five-model study](shinobi-study.md) · [Movement plan](movement-plan.md)

[In-game recording](captures/motion/shinobi.mp4) · [Street with HUD](captures/motion/arrival.jpg) · [Front comparison](captures/motion/lineup.jpg) · [Rear comparison](captures/motion/rear.jpg) · [Portrait touch](captures/motion/mobile.jpg) · [Landscape touch](captures/motion/handheld.jpg)

## Character review

Start on the avenue as Naruto. Tap a portrait or press V. B faces the camera and N frames the head. Move to return to chase view. Y or the lower centre button cycles the available special forms, then returns to base. Each special lasts 30 seconds of elapsed time. C offers direct selection and animation previews. G performs a short gesture while stationary. Press 0 to travel in first person.

| Base view | Face | Special views |
| --- | --- | --- |
| [Naruto](captures/motion/naruto.jpg) | [Cheek marks and plate](captures/motion/naruto-portrait.jpg) | [Sage Mode](captures/motion/naruto-1.jpg) · [Kurama Chakra Mode](captures/motion/naruto-2.jpg) |
| [Sasuke](captures/motion/sasuke.jpg) | [Fringe and eye shape](captures/motion/sasuke-portrait.jpg) | [Eternal Mangekyō Sharingan](captures/motion/sasuke-1.jpg) · [Susanoo](captures/motion/sasuke-2.jpg) |
| [Kakashi](captures/motion/kakashi.jpg) | [Mask and protector](captures/motion/kakashi-portrait.jpg) | [Dual Mangekyō Sharingan](captures/motion/kakashi-1.jpg) |
| [Sakura](captures/motion/sakura.jpg) | [Forehead diamond and bob](captures/motion/sakura-portrait.jpg) | [Strength of a Hundred](captures/motion/sakura-1.jpg) |
| [Itachi](captures/motion/itachi.jpg) | [Scratched plate and eyes](captures/motion/itachi-portrait.jpg) | [Mangekyō Sharingan](captures/motion/itachi-1.jpg) · [Susanoo](captures/motion/itachi-2.jpg) |

The side-by-side renders use a common orthographic lens and light. The individual captures use the live market at midday. The first comparison exposed intersections at Sakura’s knees and Sasuke’s forearms, a visible second eye under Kakashi’s slanted protector, cropped large forms and overlapping hand effects. Revised the garment boundaries, covered the eye, moved the inspection camera out for Susanoo and adjusted the release poses. Close views still show stylized hair clumps, simplified hands and angular features. Cloth follows the thigh angles and forward motion. Extreme turns and folded poses can intersect the hem or shift a cloud motif.

The game uses individually generated joint meshes, real-time posing, shape-specific details and a shader for the golden cloak. The local GLBs were inspected from three angles. Their meshes and texture files remain outside the repository. The quick portraits render from the same rig. The five earlier courier looks and the optional local model preview remain in the character dialog. A static GLB loaded through that preview still needs animation clips to move its limbs.

## Travel checks

Space gives a free jump. Q and X explicitly request a roof transfer or descent. Before this change Space searched for roofs and each roof boundary always stopped the motor. The new motor integrates acceleration and gravity in steps of at most 1/120 second. Continued pressure at a deck edge looks for a clear street landing outside the eaves. The summit keeps its trail exit. The first recording caught a cropped torso beside a roof tank. The camera now rises as obstructions shorten the boom, while keeping the player’s heading. A regression test checks framing at seven distances. The stance solver uses horizontal speed and separate rise, fall and compression phases.

[Walking](captures/motion/walk.jpg) · [Sprinting](captures/motion/sprint.jpg) · [Airborne](captures/motion/jump.jpg) · [Roof](captures/motion/hospital-roof.jpg) · [Street landing](captures/motion/land.jpg) · [Balconies](captures/motion/balcony.jpg) · [Distant terrain](captures/motion/highlands.jpg) · [Skyline](captures/motion/skyline.jpg)

The previous [skyline](captures/forest/skyline.jpg) used repeated terrain bands. The new view uses three ridges with seeded erosion, trees, longer fog distance and finer surface grain. The district footprint stays the same. The first mobile run let the canvas expand the layout to 600 CSS pixels on a 390-pixel display and miss taps. Fixing the canvas to the viewport restored the expected 780-pixel drawing width at 2× density.

## Evidence and limits

Node 24 passed npm ci, npm run check with 39 tests and npm audit --audit-level=high with zero vulnerabilities. The production build succeeds with a Vite warning about the main chunk exceeding 500 kB.

- [Movement results](captures/motion/motion.json) cover first-person jumping, five midair steering checks, a roof walk-off, travel interruption and touch ascent and descent. [Form results](captures/motion/cast.json) cover the five characters, eight special forms, switching midair, simulated timer expiry over a roof, reload and a touch room round trip. The expiry test advances the browser clock to simulate a suspended tab.
- [District results](captures/motion/checks.json) record the entrance, landmark and return routes. The browser checks use Chrome on macOS with mobile emulation. Physical phones, Windows and other GPUs remain untested.
- [Three avenue round trips](captures/motion/profile-darwin.json) as Naruto in Chrome 159.0.8154.107 on Apple M2, ANGLE Metal, 2560 × 1440. Across 3,511 frame intervals the median was 33.3 ms, p95 was 33.4 ms and the longest interval was 33.5 ms. No pause above 50 ms appeared on that route. This misses the 16.67 ms target. JavaScript heap after successive trips measured 70.24, 70.82 and 70.96 MB. The run preceded final mobile sizing, effect and rooftop camera adjustments. GPU allocation and first-use shader stalls remain unmeasured.
- These are playable visual forms. The gestures have no damage or combat logic. Special expiry returns to the selected base character. Switching and ordinary reloads clear the active timer. The collaborator’s protagonists, saved progression, defeat, ring recovery and the four-power selection system remain separate work. The prototype does not complete all acceptance criteria of #14–16.
