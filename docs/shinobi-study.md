# Five playable shinobi

16 December 2026 · [Rig and transformations #14](https://github.com/JayDev-27/anime-world/issues/14) · [Movement #16](https://github.com/JayDev-27/anime-world/issues/16)

## Study register

The owner supplied five GLBs on 16 December. Examined each in a local three-camera study at 0°, 63° and 180°. None contains an animation. The existing game can play embedded clips from a local file but otherwise moves a rigid pose. Use the supplied models as references for new Three.js geometry and motion. No source files, extracted meshes, image textures or fetched stills in the build. Author and license fields below describe file metadata only. No upstream publication dates in those files.

| File · SHA-256 prefix | Author · source | Observed and uncertain |
| --- | --- | --- |
| naruto_uzumaki_from_naruto_shippuden_rigged.glb · 6c736d556bc8 | [Aritro](https://sketchfab.com/3d-models/naruto-uzumaki-from-naruto-shippuden-rigged-b75a418f5b61463ca5d3bea3fb62c9d7) | Skinned. High rib collar, short jacket, thigh wrap, ties. No embedded images. |
| sasuke.glb · 1858c3d38033 | [langifoaga](https://sketchfab.com/3d-models/sasuke-eac52e1fd006488f801a914988f807c1) | Static. Open collar, sleeve length, wide dark waist panels, rope loops, back fan. |
| kakashi.glb · 2a4b69b5f090 | [Tigerar1](https://sketchfab.com/3d-models/kakashi-a72f2b6f516d48029f6fe09a842ea49b) | Static. Raised vest collar, two banks of pockets, leg straps, offset cloth. Sparse facial geometry. |
| Sakura.glb · 024f0c7239e2 | Author and date unspecified, direct owner attachment | Static. Parted bob, sleeveless tunic, side slit, shorts, pouch and tall boots. Gray in the local render. |
| itachi_free_fire_original_rig.glb · be739577735f | [rocklee.ff](https://sketchfab.com/3d-models/itachi-free-fire-original-rig-5ec9c62965e34b038c3b3fba009117e3) | Skinned. Broad cloak, flared cuff, red inner facing, three-quarter cloud and rear emblem. Crossover stylization. |

### Anime stills

Naruto Official Site, Naruto Shippuden. Kishimoto / Shueisha / TV Tokyo / Pierrot. Individual artists and original posting dates unspecified. Retrieved 16 December 2026. Image codes point to the ignored local register in references/konoha/cast. Use the earlier costumes for travel even when studying later abilities. These combinations belong to the changed timeline.

| Subject | Views | Evidence and interpretation |
| --- | --- | --- |
| Naruto | [Reunion](https://naruto-official.com/en/anime/naruto2/list/01_495) c9 high front, [Explosion! Sage Mode](https://naruto-official.com/en/anime/naruto2/list/01_607) c24 rear and c27 distant front, [Team 7, Assemble!](https://naruto-official.com/en/anime/naruto2/list/01_817) c40 | Cheek marks, Leaf plate, gold spikes, red coat, scroll, luminous outline. Infer coat inside and moving hem. |
| Sasuke | [Reunion](https://naruto-official.com/en/anime/naruto2/list/01_495) c8 high rear, c11 low front, [Danzo’s Right Arm](https://naruto-official.com/en/anime/naruto2/list/01_653) c34 | Fan between shoulders, face framing bangs, violet translucent guardian. Compress the apparition around the player to fit alleys. |
| Kakashi | [The Results of Training](https://naruto-official.com/en/anime/naruto2/list/01_447) c1 action and c2 face, [Sharingan Again](https://naruto-official.com/en/anime/naruto2/list/01_917) c48 frontal and c51 | Cloth slope, nose ridge, paired eyes, blue energy. Keep the vest from the supplied view. |
| Sakura | [Puppet Fight](https://naruto-official.com/en/anime/naruto2/list/01_470) c5 side, [Reunion](https://naruto-official.com/en/anime/naruto2/list/01_495) c10 three-quarter, [Final Valley](https://naruto-official.com/en/anime/naruto2/list/01_919) c53 | Angular pink locks, green eyes, V hairline and forehead seal. Infer travel outfit back and dynamic seal spread. |
| Itachi | [The Longest Moment](https://naruto-official.com/en/anime/naruto2/list/01_579) c12 frontal and c15 close oblique, [The End](https://naruto-official.com/en/anime/naruto2/list/01_582) c17 apparition and c19 profile, [Danzo’s Right Arm](https://naruto-official.com/en/anime/naruto2/list/01_653) c35 | Narrow eyes, pronounced cheek folds, scratched plate, crimson lining and orange-red guard. Infer lower cloak during full stride. |

## Construction plan and inferred side view

Shared proportions in local metres, forward +Z. Scale each rig uniformly around the foot plant. The shoulder frame turns independently from the hip. Keep collision, room changes, free jumps and guided travel on the existing motor. No village or protagonist edits.

```text
               front                    side, inferred
 1.83         crown                     swept tips
 1.65         eyes                      mask / plate
 1.46    o----neck----o                 collar
 1.18    o    chest   o                 elbows
 0.96    |    hips    |                 belt and panels
 0.51        o    o                     knees
 0.10        o    o                     ankle
 0.00       ===  ===                    heel____toe
```

Layer elliptical cloth rings, tailored panels, curved locks and tapered brows over an articulated skeleton. Use shaped eyes, irises and blink controls. Model emblems and seams as physical curves and patches. Batch rigid detail per joint. Fit cloth to moving legs. Keep transient aura and eye changes reversible, timed and independent of any inventory. Inspect on the avenue with fixed front, portrait, rear and moving cameras. Check switching, midair expiry, repeated selection, dialogue, touch, roofs, doors and fallback import. Benchmark repeated trips at 2560 × 1440 in Chrome. Track differences and unresolved risks in the review.
