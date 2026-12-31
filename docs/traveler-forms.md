# Playable forms

Work for [#20](https://github.com/JayDev-27/anime-world/issues/20) and [#28](https://github.com/JayDev-27/anime-world/issues/28), 31 December 2026.

## Study

The owner supplied the front view `13-tensura/01 Rimuru Tempest/Front/rimuru-tempest_front_01_rimuru-slime-ln.png`, the outfit and profile sheets and the existing sculpt. The frontal reference shows a wide, low body, two short eye folds and paired white reflections. The depth, compression under a jump and combat socket positions are estimates. The official animation sites [Rimuru character profile](https://www.ten-sura.com/character/rimuru) and [Visions of Coleus](https://www.ten-sura.com/anime/coleus/character/rimuru) are undated character views from the Tensura production committee, consulted 31 December 2026. These establish identity across forms. The furnished character sheets and existing code define the in-game design. See [Chainsaw forms](chainsaw-forms.md) for Denji and Reze and [the captain study](one-piece-captain.md) for Luffy.

## Implementation plan

Keep one seat per hero. Use the same party key and migrate by identity so saved slots, unlocked states, traveler selection and campaign restrictions remain intact. Clicking an active portrait again or pressing the corresponding party key toggles form. A second action in Characters previews and equips the other form. Share cooldowns per hero. The slime has a 0.48 m crown and a 0.64 m span. Use the moving surface for attack origins at ±0.13 m and 0.20 m above the ground. Conserve volume during recoil, avoid human limb posing and test for finite transforms in all five moves. Check human Denji in street light and in a room, body and eyes in the viewer, thumb and keyboard input and the return trip.
