# Realm 08 · Café and riverfront cast

30 December 2026 · [Realm 08](realm-08.md) has no open issue listed in the [roadmap](roadmap.md). Use the [character acceptance checks](realm-rules.md) for this local milestone. The owner supplied the designs in the ignored Character-References/08-chainsaw-man folder. No reference pixels enter the build.

## Evidence

| Source and credit | View | Use and limits |
| --- | --- | --- |
| [Movie character guide](https://chainsawman.dog/movie_reze/character/), Chainsaw Man production committee, MAPPA, 2025 film, page undated | Character profiles | Denji's contract and three saws, everyday meeting with Reze. No frame timings. |
| [Official IMAX news](https://chainsawman.dog/news/250826_01/), production committee, 26 August 2025 | Action poster and sound description | Engine against explosive impacts. No specific combo names. |
| [Film key visuals](https://chainsawman.dog/movie_reze/), production committee, 2025, individual dates unknown | Ensemble and profile staging | Contrast a quiet meeting with opposing midair silhouettes. |
| [Denji pack index source](https://chainsaw-man.fandom.com/wiki/Denji), supplied 01 Denji/Front 01 and Weapon 02, MAPPA artwork via community archive, retrieved 29 December 2026 | Front and low three-quarter view | Wheat fringe, exposed forearms, tired eyes, square belt plate, high-top seams, saw casing. Rear vent spacing inferred. |
| [Makima](https://chainsaw-man.fandom.com/wiki/Makima) Back 02 and [Kishibe](https://chainsaw-man.fandom.com/wiki/Kishibe) Outfit 02 from supplied pack, MAPPA film still and poster, retrieved 29 December 2026 | Reze turning in alley and posterior three-quarter clash | Swept violet fringe, jade eyes, tied nape, short-sleeve pale polo, choker, dark gauntlets. Lower uniform and footwear obscured. |
| [Aki](https://chainsaw-man.fandom.com/wiki/Aki_Hayakawa) Back 01 from supplied pack, manga by Tatsuki Fujimoto via community archive, retrieved 29 December 2026 | Bomb side elevation | Ovoid nose, fins, exposed teeth and segmented waist. Color comes from the supplied film poster. |

## Build plan and inferred reverse views

On a 1720 mm rig, retain Denji at 173 cm and estimate Reze at 164 cm. Use the shared shoulder, wrist, shoe and hip joints and their original contact points. Keep collision independent of moving teeth, hair and armor. Denji's human form fights barehanded. Keep his existing saw kit separate. Use a slightly crooked grin, messy tapered locks and tailored shoulder and pocket folds.

Reze's concept section at eye height, rear to front in millimetres, is a fin at −245, collar at −145, skull at 0, mouth at +126 and curved nose at +239. The unseen back uses paired fins and a bound low knot. Layer a navy skirt, opaque tights and loafers under a cool white polo. Keep clothing in place as the shell and gauntlets unfold on the four powers. The gallery can also hold the full Bomb pose. Build the attacks as original motion and sound combinations using the shared stage, with close recoil, projectile, thrust, rising kick and radial detonation cues.

Check front portrait, side profile, running rear and low attack views. Test the alternate and human meshes independently, check the morph in costume and ink, interrupt moves, restore poses and dispose. Browser checks and 1440p frame timing belong to the serial integration pass.

## Local checks

The three focused checks in `test/chainsaw-forms.test.js` pass, including all combo beats, timing through impact, valid effect placement, matching shell and outline weights, cancellation and both Denji loadouts. ESLint and git diff whitespace checks passed for this change. Both gallery and combat bodies fit the 81,000 triangle target. The field meshes measured 51,180 triangles for human Denji and 31,244 for Reze. This check uses the local library and supplied form IDs directly. The shared list and switch still need the integration checks.

A local CPU geometry study in ignored `references/chainsaw-study/mesh.png` shows the fringe, choker, helmet profile, combed nape and skirt length. It excludes the painted face atlas, final shaders and later saw vent and tooth refinements. Compare live against the supplied stills, especially the wrist and skirt during high kicks, the choker below the chin and the short shell transition. Browser motion, close clipping, 1440p timings, memory, GPU and other devices remain unmeasured in this pass.
