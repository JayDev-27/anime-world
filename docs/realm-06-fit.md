# Tokyo High character fitting, 30 December 2026

[Issue 61](https://github.com/JayDev-27/anime-world/issues/61) requires matched views and measurements. This pass concerns cast geometry and motion only. Preserve the existing village, rewards, abilities and combat anchors.

## Source study

The owner's 29 December pack in `references/Character-References/06-jujutsu-kaisen` supplies the art. Compare each Front 01 with the saved studio fronts and heads in `references/cast-6a` and `cast-6c`. The following production committee galleries, all undated and consulted 30 December 2026, help distinguish the designs across seasons. No web assets enter the build.

- [TV production committee, season one](https://jujutsukaisen.jp/character/index_1st.php). Yuji, Panda and Gojo character portraits and standing views. Yuji's Front 02 expressions show the clipped dark hair below the short pink points. Gojo's Front 02 profile shows the wrap rising toward the nape and the high collar. Panda's Side 01 action frame supports a large belly with a short lower leg. Perspective obscures the feet.
- [TV production committee, later season](https://jujutsukaisen.jp/character/). Yuji, Panda and Yuta portraits and costume views. The pack mixes Yuji's dark zip hoodie with the red school hood. Keep the existing school colours, with the fasteners and grouped folds from the pack. Preserve Yuta's off-centre part and pale rolled sleeves. His Back 01 is strongly backlit and does not establish the case closure.
- [Film production committee, Jujutsu Kaisen 0](https://jujutsukaisen-movie.jp/character/). Yuta, Gojo and Panda cast images provide another costume comparison. Do not mix earlier hair and eye coverings into the later uniforms. The raised hand in Panda's front is a pose choice.

## Build plan and inferred views

Use the 1720 mm working rig and existing 173, 190, 178 and 200 cm scales. Keep one skin per figure, layered vertex colours and the shared expression atlas.

- Panda side concept. Move hips and knees lower, taper the belly over the thighs, overlap shoulders into a continuous dark yoke and seat the muzzle under smaller eyes. Fit pads to the ankle plane. Retain gait, add counter-motion to the paws.
- Gojo rear concept. Sweep white tufts back from a gathered band, run one long dark jacket from the shoulders to an 870 mm hem. Use violet seam accents and narrow ankle folds. Preserve uncovered and combat forms.
- Yuta rear concept. Anchor the case cap above the right shoulder and secure a strap on the same side. Shape the rolled sleeves around the elbow and keep the sword and ring on their respective hands.
- Yuji rear concept. Keep the dark taper between the spikes and hood. Model the rim and fasteners above the zipper, fit high-top straps to the shoe and make the guard asymmetric at rest.

Verify finite geometry, ground clearance, hand placement, animation recovery and triangle counts with Node. Review front, three-quarter, back, close portrait and moving side views against the same light. Browser combat checks use `REALMS=6 HEROES=panda,yuji-itadori,yuta-okkotsu,satoru-gojo node scripts/verify-cast-actions.mjs` on a running dev server. Frame timing and device checks are separate from geometry checks.

## Local review

The ignored CPU comparisons in `references/06-fit` use the same orthographic scale and light. Compare `before.png` to `fit.png`, then inspect `side.png` at rest and `run.png` in combat at 7 m/s. These are geometry diagnostics. They omit canvas-painted faces, outlines, shader lighting and shadows.

The second pass connected Panda's chest to the hips, reduced the sprint lean, corrected the splayed sole rotation, covered Yuji's bent elbow and put Yuta's gallery hand on the strap. A shallow crease remains at Panda's waist in the sprint profile. The hand releases when running and the sword pose takes precedence in combat. Gojo's lifted mask is a separate morph from the finger signs.

| Figure | Before, triangles | After, gallery | After, combat |
| --- | ---: | ---: | ---: |
| Panda | 15,044 | 17,608 | 17,608 |
| Yuji | 42,538 | 45,726 | 45,726 |
| Gojo | 42,174 | 44,050 | 44,050 |
| Yuta | 31,192 | 33,532 | 35,322 |

All 29 tests across the fit and realm route suites and the three JJK reference-cast tests passed locally. The new tests measure sole placement to within 4 mm at rest after movement, check the strap grip and verify the lift and reset of the blindfold. Browser rendering and 1440p timings were not measured in this CPU pass.

## Combat close-ups, 31 December 2026

The Gorilla Mode front and detail captures in `references/review-uncanon/actors` show a brilliant column across the far shoulder, hiding the forearm. Keep the earth lift and gauntlets, lower the column height below the shoulders, add rounded shoulder and elbow transitions on the working rig and smooth the abrupt neck triangle. Check bone contact on both sides through all seven attack tracks. Gojo's forward roots form an even row of rods. Yuji's form repeated cones. Use the supplied Front 02 studies above to fit overlapping asymmetric groups and small secondary strands to each brow, keeping the shared roots, palette and hair motion.
