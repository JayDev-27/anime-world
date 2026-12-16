# Forms and motion study

[Movement #16](https://github.com/JayDev-27/anime-world/issues/16) · 16 December 2026

This is a visual prototype for the traveler's transformation system. The two human protagonists belong to the collaborator. The owner provided [a character viewer](https://fchapoulliep.github.io/narutodex3d/) as a reference and has no character files to attach. Keep external characters and assets out of this build. Use an original masked courier with five costume states for movement and form testing. Keep first person available. The states are cosmetic, independent of power slots, quests and saves.

## Observations

The Metropolitan Museum of Art, Japanese makers unlisted, accessed 16 December 2026. Images for study stay in ignored references/courier.

| Source and view | Observed | Inferred or unknown |
| --- | --- | --- |
| [Man's Jacket (Haori), 1978.286](https://www.metmuseum.org/art/collection/search/70630), 19th century, exterior front 214291 and lining 1978_286_O1 | Straight hanging sleeves, paired contrasting chest marks, strong contrast between lining and exterior. Detail d1 shows ink and a seal. | These are flat textile views. Shortening the garment for travel and splitting the skirt are design choices. |
| [Noh mask, 22.121](https://www.metmuseum.org/art/collection/search/60222), 18th century, front 22_121_F | Small eye openings and a carved brow plane, 19.4 × 16.2 cm | Use proportions only. Projected depth, gold seams, crest and enclosed hood are original. |
| [Noh Mask, C.I.46.9.110](https://www.metmuseum.org/art/collection/search/78886), 18th century, catalogue dimensions | 20.6 × 13.3 × 8.3 cm | No photograph. Constrains depth only. |

## Original concept and rig plan

```text
 Metres   Front               Side              Back
 1.78     hood + crest        mask →            hood and cord
 1.55       collar            scarf             hanging tails
 1.44    sleeve  sleeve       elbow hinge       enamel medallion
 1.07      sash               forearm wrap      knot
 0.94    split coat           hip pivot         split hem
 0.52      knees              knee hinge        wrapped calves
 0.10      boots              ankle             heel
 0.00   ─────────────     ground contact      ───────────────
```

Build the body with curved, tapered cross sections, overlapping rig joints and independently lit textile, enamel and metal. Give each state a different crest and color arrangement. Blend idle, stride, sprint, airborne tuck and a gesture. Phase the feet against travel, flex the knees, counter-rotate the chest and animate the trailing cloth. Keep collision at the existing player position and shorten the follow camera at walls. Inspect front and back, run, leap, enter a room, switch and return to first person. Also test user-local binary glTF files, animation names, an invalid pack and resource cleanup. No binary models ship with the village.
