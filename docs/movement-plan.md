# Movement, camera and terrain detail

[Movement #16](https://github.com/JayDev-27/anime-world/issues/16) · [Village #46](https://github.com/JayDev-27/anime-world/issues/46) · 16 December 2026

## Current build and reference views

On c57515d, Space only runs a targeted roof transfer. Every roof is an isolated patch bounded by collision, with X as the sole route down. The animation uses a constant forward stride even when an inspection pose is selected, measures vertical displacement as speed and resets facing at rest. The [skyline](captures/forest/skyline.jpg), [summit](captures/forest/summit.jpg) and [roof](captures/forest/roof-exam-tower.jpg) show desaturated distant detail. Fog obscures much of the view and three uniform vertical rings represent the distant hills. The canvas uses one drawing pixel per CSS pixel on high density screens.

Rechecked 16 December 2026. See the [reference register](hidden-leaf.md) for image links and the [rig study](leaf-forms.md) for original costume proportions. Keep local studies in ignored references/konoha.

| View | Authorship and date | Evidence and uncertainty |
| --- | --- | --- |
| [The New Target](https://naruto-official.com/en/anime/naruto2/list/01_477), a17, low rear angle | Kishimoto / Shueisha / TV Tokyo / Pierrot, posting date unspecified | Body inclines on acceleration with the trailing hand lower than the shoulder. A still does not establish timing. |
| [Formation! New Team Kakashi](https://naruto-official.com/en/anime/naruto2/list/01_478), a22, across roofs | Same official credits, posting date unspecified | Blue tile seams reach across the roof, with an uneven green band below the upper buildings. Perspective and motion obscure depth. |
| [Homecoming](https://naruto-official.com/en/anime/naruto2/list/01_445), a2, centre lane | Same official credits, posting date unspecified | Warm dirt, distinct overhead pipe runs and awnings, variation between neighboring shops. No hard scale. |
| [g3 across the basin](https://wallpapers.com/images/high/hidden-leaf-village-6iv0vpgtdtb32qgj.jpg) and [w15 across roofs](https://wallpapers.com/images/high/hidden-leaf-village-i6525k8zjwoxpnt8.jpg) | Secondary uploads, original creators and dates unknown | Distinct layering, uneven wooded ridge and warm ochre stone against the sky. Shape and vegetation outside the village are inferred. |

## Concept sections

Metres. Use existing world coordinates and the original rig. Hip to knee 0.443, knee to ankle 0.444, ankle to sole 0.103. Ground jumps are ballistic. Allow horizontal controls while airborne. Keep a separate explicit travel action for the taller guided leaps, plus a safe descent. When moving off a deck project the landing into the street beyond the wall, check clearance and keep a door fallback. Preserve the summit rail and prevent walking into the river.

```text
    Market, looking north                     Summit, facing south
  +14  eave  ─ deck     roof ─              +150    distant peaks
   +9     |            /     |               +83    trail  \
   +4     |           /      |               +40            \  treetops
   +1     |    ╭─╮   /       |               +14               roofs
    0     | ───┘ └──↓────────|                 0    -149   0    181    340 Z
          -6    0   4        6 X
```

Use continuous gait phases, knees solved from sole positions, opposing shoulder rotation, independent upward, falling and landing poses, and a camera that contracts on obstruction and recovers gradually. Stop a preview when movement begins. Keep ground and actor art separate. Use physical drawing-buffer resolution on high-density displays within a finite pixel budget, angled texture filtering, layered soil and fractured slopes. Preserve close material and edge quality. Compare fixed daylight summit, market, forest and movement captures. Test checkpoints at 30, 60 and 120 updates per second, standstill jumps, lateral steering, obstruction, roof departure, landing, door and fast travel cancellation. Inspect both first person and original forms. Compare 1440p frame time with the previous measurements. Keep untested desktop and mobile hardware explicit.
