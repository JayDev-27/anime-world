# Swordsmith Village architectural study

[Realm 03 · #59](https://github.com/JayDev-27/anime-world/issues/59) | Before the attack, late daylight through dusk

## Views inspected

- [Overhead lane](https://static.wikia.nocookie.net/kimetsu-no-yaiba/images/4/4b/Swordsmith_Village_%28Anime%29.png/revision/latest/scale-to-width-down/1200?cb=20230411022237), ufotable, 2023, still indexed on [the community wiki](https://kimetsu-no-yaiba.fandom.com/wiki/Swordsmith_Village). Several two- and three-storey buildings border a narrow street between steep, sunlit rocks. The road ends at a broad timber gallery. The rows have pitched charcoal roofs, cream gables with small vents, narrow lower eaves, vertical bars and square pane windows. Roof heights vary. The opposite slope is outside this view.
- [Arrival and outdoor bath](https://kimetsu.com/anime/katanakajinosatohen/story/?id=ep01), ufotable, episode 1, April 2023, official stills 4–5. Warm sandstone and boulders frame the approach and spring. These views do not establish the position of the bathhouse.
- [Interior and doorway](https://kimetsu.com/anime/katanakajinosatohen/story/?id=ep03), ufotable, episode 3, April 2023, official stills 3–4. Thin timber divides cream screens into nearly square panes. Sliding panels have solid plank kickboards below. Exterior use of this treatment is an inference.

## Construction plan

Work in metres with local +Z facing the street. The parent layout supplies each footprint and rotation. Allow 0.35 m for the raised sill, 3.2 m per storey, a 2.1 m tall sliding entrance, 0.8 m roof overhangs and a ridge rise near 0.4 times the run. Keep display objects and covered decks within the parent's solid rectangle. Only eaves, hanging signs and lights should extend overhead. Collisions stay independent of individual trim pieces. Infer the rear elevations, lantern positions, guild crests, forge equipment and the spring inn from the architectural vocabulary. These are design choices.

Layer stone, dark cypress, chalk plaster, ribbed fired tile, latticed paper and dyed fabric. Instance repeated details by material. Warm the paper as daylight fades and animate forge coals independently. Inspect at pedestrian height along the row, above the lane looking down on both pitches, and opposite the forge at dusk. Check door scale, ground contact, roof joins, window visibility at night, deterministic placement and geometry bounds. Keep the source views under ignored references/swordsmith-architecture.

## Village artisans

The fourth and fifth stills of [episode 2](https://kimetsu.com/anime/katanakajinosatohen/story/?id=ep02) and the first of [episode 3](https://kimetsu.com/anime/katanakajinosatohen/story/?id=ep03) by ufotable, April 2023, show cloth wraps, masks and a clearing. Use original carved masks with painted brows and cheek markings, worker coats, waist ties, gaiters and sandals. Place a smith at each anvil facing local +X with the forge floor 0.36 m up. Other artisans follow looping street routes. Approximate height 1.7 m, shoulder 1.35 m above floor and arm lengths 0.28 m each. Check mask and hammer from the lane and test gait return. Artisans are decorative.

## Isolated checks

In Chrome, inspected the buildings alone from the lane, above the roofs, in front of the inn and looking toward the east anvil. The original hammer passed 49 cm in front of the anvil. Moved each smith back to align the striking face with the blade at impact, relocated the hanging lamp outside the swing and rechecked the same view. These four camera checks isolate exterior geometry and animation. They do not measure full-scene performance. The building batches account for ten draws and the artisans for four before shadow passes.

## Door and roof study

Reviewed on 20 December 2026. The [official English episode 3 stills](https://demonslayer-anime.com/sva/story/03.html) from ufotable, April 2023, include a straight-on view of the pale paper grid and an oblique doorway with dark jambs and wood kick panels. [Episode 1](https://demonslayer-anime.com/sva/story/01.html) includes a high corner view of screen spacing and a wood floor. Rechecking the village overhead above shows dark narrow vents, the occasional raised clerestory and a street well shaded below the eaves. The number of workshops and the shape of the rear gables are uncertain.

Use paired sliding leaves with recessed pulls on the local positive Z face at depth/2 minus 1.05 m. Keep empty space behind them visually dark for the transition to the inside. Use separate wood, paper and hardware instances on the existing batches. Shift them along the building's local X axis only during the transition. Test the closed and open frames at each yaw and verify the previous doorway closes on switching. Vary upper lattices, awnings, flue covers, carved ridge ends and clerestories by building role and stable lot. The ornament, door tracks and signs are interpretations.

Checked all 27 openings by changing the target each frame. Every sliding piece stayed on its own wall plane and the complete set of transforms returned exactly to the initial state when cleared. Reviewed isolated Chrome captures of the inn with open and closed leaves and the front gable. There are eleven building batches including the plaster shading pass. Door transitions use a dark backing plane. The room beyond is a separate scene.

## Mountain weather studies

Reviewed 20 December 2026. The [official opening episode stills](https://demonslayer-anime.com/risshihen/story/01.html), ufotable, April 2019, show a close snowy cedar slope from ground height, diffused blue shadows and fine flakes in front of the trunks. The [village finale](https://demonslayer-anime.com/sva/story/11.html), ufotable, June 2023, still 5, shows a low forested skyline in blue haze, broken cumulus and a bright sky. No rain pattern or exact solar direction follows from these frames.

Use procedural drifting cloud layers and a camera-relative horizon, with directional sky lighting, cool haze at altitude, a luminous dusk moon and wet-weather contrast. Let snow replace windblown rain on cold heights. Rain and sunset transitions are authored variations. Check shadows near the doors, dry and storm frames on the village and summit routes, proper particle wrapping far from the origin and moon visibility.
