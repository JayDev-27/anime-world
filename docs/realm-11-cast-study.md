# Realm 11 · Kaneki and Kamishiro

30 December 2026. Follow [#13](https://github.com/JayDev-27/anime-world/issues/13) for front, profile, close detail and motion planning. This pass is confined to two existing free-roam designs. No traveler, progression or campaign form changes.

## Evidence

The owner supplied the design material in the 01 and 08 folders of the local Tokyo Ghoul character archive, retrieved 29 December per their profiles. Both list Tokyo Ghoul Wiki contributors as the source, with original image dates uncertain.

- [Ken Kaneki](https://tokyoghoul.fandom.com/wiki/Ken_Kaneki), Outfit 01. A frontal battle suit with exposed face, single dark sclera on viewer right, pale ragged fringe extending between the eyes, high collar, double wrist stripes, ribs marked with three chevrons per side. Side 01 shows a different masked state, useful for the sweep at the nape only.
- [Rize Kamishiro](https://tokyoghoul.fandom.com/wiki/Rize_Kamishiro), Front 02. Front and rear views show a gathered side fall on viewer left, pale ribbon, narrow glasses, dark camisole, tiered shoulders, belt with paired gold plates and a long white skirt. Weapon 02 has four fine curved arms, with tips obscured in parts.

Multiple web views consulted for cross-checks only. Individual artists and publication dates unverified. The wiki blocked direct access, so the observations above come from the local files.

| Publisher and view | Use and limits |
| --- | --- |
| [VHV](https://www.vhv.rs/viewpic/hbxJiTi_img-0765-kaneki-ken-tokyo-ghoul-season-2/), Kaneki front and rear | Confirms different costume and hair states exist. Uncertain season label. |
| [Zefirka](https://zefirka.club/wallpapers/2445-kaneki-ken-gul-na-avu.html), Kaneki close view | Eye readability check. Stylized colour treatment. |
| [Crank-in](https://www.crank-in.net/gallery/news/31075/4), Rize front and rear | Corroborates paired views on the supplied design sheet. No profile. |
| [Shikimori](https://shikimori.one/characters/103409-rize-kamishiro), Rize portrait | Glasses and fringe visibility. Cropped, no evidence of hem or back. |

## Build plan and original concept sections

Use the shared 1720 mm bind scale, crown heights 169 and 164 cm. Unseen profile depths, garment folds and tendon structure are estimates. Baseline meshes have 37,672 and 41,110 triangles. Keep each below 81,000 and in the shared skin.

```
Profile concept in mm       rear        centre        front (+Z)
Ken, eye level 1580         nape -125   eye origin    bang 115
Ken, waist 1040             roots -84   spine         seam 100
Rize, shoulder 1360         twist -110  neck          ribbon 115
Rize, waist 1000            skirt -127  pelvis        belt 135
Rize, lower calf 365        lining      shin          fold
```

Keep Ken's four original contact endpoints, use smooth swept sections with ridges on both faces, integrate a lowered gaze and offset arm tension. Keep the student untouched. Gather Rize's hair above the shoulder and carry the tied locks around to the front. Shape thin overlapping flounces over blue sleeves and fit gold plates on a continuous belt. Keep the café pose unarmed and use slender extensions only with her field kit. Use shared shadow, facial animation, footwear contact and cloth weights. Cosmetic appendages never change collision or attack timing.

Test field and gallery creation, endpoint placement, finite poses, floor clearance, return to idle and disposal. Compare frontal, profile, close and moving rear views under the same street lighting by Anteiku. Check face visibility through the glasses, ribbon contact, calf clipping, tail clearance during sprints and camera return. Measure native 1440p separately before visual sign-off.

## Local checks

The combat builds measure 49,400 triangles for Ken and 53,048 for Rize. Six targeted Node checks passed on 30 December 2026, including real skinned vertex distances under 2 mm from the four combat sockets through idle, sprint, leap and return. ESLint passed on the edited files. CPU geometry projections in the ignored realm-cast folder exposed blue sleeve breakthrough and a low hand. The second pass showed clear flounces. The hand height and rear neckline were adjusted after that projection and still need visual review. The projections omit the canvas faces, outline and final shading. Browser motion, contact shadows, GPU timings, stalls and memory remain unverified on all devices.

With Vite running locally, use the following for matched views.

```sh
REALMS=11 HEROES=ken-kaneki,rize-kamishiro SLOTS=0 VIEWS=front,detail,profile,back SHOTS=references/cast-actions/ghoul node scripts/verify-cast-actions.mjs
```
