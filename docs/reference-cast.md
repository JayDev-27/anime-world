# Realm cast and model studies

[Campaign continuity #25](https://github.com/JayDev-27/anime-world/issues/25) · [Costume and rig conventions](cast-plan.md) · [Gameplay rules](realm-rules.md)

The owner supplied `references/Character-References/` on 29 December 2026. The index lists 122 character folders and 1,173 images. Character study order goes from realm 15 back to 01. The 13 existing Demon Slayer figures have no new reference folders. A character's identity is independent of the traveler, campaign bonds, quest checks, ring IDs and the four retained powers. Keep both traveler models untouched.

## Construction plan

Use one metre per scene unit. Fit the anatomical crown to the height in the record, then measure the hair, horns or helmet separately. A 172 cm design uses the following approximate dimensions, in millimetres. Change shoulder width, facial structure, eye shape, length of the limbs and bulk according to each study.

```text
1720   crown           hair and headgear can extend above this
1580   eye line        aim camera here for expressions
1490   head pivot      jaw clears the raised collar
1370   shoulder        sleeve, elbow guard and wrist follow the arms
 950   hips            separate torso and leg weights at the belt
 510   knee            avoid rigid costume bridges over the joint
  90   ankle           toe rolls with the foot
   0   ground          contact at the outer sole
```

Derive the human template from [Morphora v2 and the humanoid rig](https://github.com/Arxana04/Morphora/tree/56d55796fa3a61c5bfece3b1273946a370263929), Mahi and contributors, checked 29 December 2026. Validate both skeletons, fit proportions and extract the articulation and glove geometry separately from the game travelers. Build the individual faces, hair masses, panels, trim, equipment and boots with Three.js. Use vertex colors, procedural face paint on a rounded skull, tapered locks and rigged details. Keep the source paintings and screenshots outside the game.

Review a straight front, quarter turn, profile and back in the same camera and a close portrait. Rendered reverses are modeling studies where no clear reference exists. Check idle breathing, running, shoulder and knee bends, floor contact, the outline against dark and light backgrounds and a return to the previous character. Track triangle counts, disposal and load on the existing party and realm views. Keep collision and movement with the shared controller. Keep previews separate from any new playable slots until each playable kit meets the gameplay rules.

## 15 · My Hero Academia

Use the school-era hero outfits in the owner's design sheets. Measurements come from the anime production committee's profiles, accessed 29 December 2026, publication dates unspecified. Image attribution, gallery file URLs, dates and fallback angles are recorded in the owner's local `SOURCES.csv` and individual profiles. Studio artists are uncredited where unspecified. Read the reference filenames as suggestions and verify the actual framing.

| Design and height | Supplied views | Shape and materials | Inference |
| --- | --- | --- | --- |
| [Izuku Midoriya](https://heroaca.com/character/chara_group01/01-01/) · 166 cm | Beta front and rear, training sheet, Air Force close-up, face | Freckled round eyes, green and black broken curls, dark green suit, silver mouth guard, utility boxes, red high-tops | Combine the visible face and reinforced glove version |
| [Katsuki Bakugo](https://heroaca.com/character/chara_group01/01-02/) · 172 cm | Hero front and rear, costume expressions | Pale pointed mane and black eye mask, orange X harness, vents, grenade bracers and metal kneecaps | Depth of shell plating |
| [Shoto Todoroki](https://heroaca.com/character/chara_group01/01-05/) · 176 cm | Side, back, expression and full body | Red hair and scar on his left, white on his right, dark suit, five raised bars, white boots and tan pouches | Wear on boot plates |
| [Ochaco Uraraka](https://heroaca.com/character/chara_group01/01-03/) · 156 cm | Turnaround with headgear and uncovered face | Chestnut bob with front curls, rose cheeks, dark undersuit and round pale gauntlets, flared white and rose boots | Inside seam of the cuffs |
| [Tenya Ida](https://heroaca.com/character/chara_group01/01-04/) · 179 cm | White armor rotation, unmasked head and helmet | Angular dark hair, glasses, high white throat guard, dark slotted plating, shoulder fins and calf engines | Show the glasses in the unhelmeted version |
| [All Might](https://heroaca.com/character/chara_group04/04-01/) · 220 cm | Hero front, back, profile and expression | Massive shoulders, blond antenna locks, dark eye sockets, broad grin and a layered red, white, blue and gold suit | Use the muscular hero silhouette |
| [Shota Aizawa](https://heroaca.com/character/chara_group04/04-02/) · 183 cm | Adult rotation and close expression | Heavy black waves, tired eyes, stubble, loose dark clothing and overlapping gray binding cloth | Keep adult and student designs distinct |
| [Tsuyu Asui](https://heroaca.com/character/chara_group01/01-06/) · 150 cm | Hero front and rear, face and gear | Green looped tail, wide eyes, gold goggle rims, cream gloves, green flippers | Infer the tied hair's hidden inner curve |

## 14 · Frieren

The official [Frieren](https://frieren-anime.jp/character/chara_group1/1-1/), [Fern](https://frieren-anime.jp/character/chara2.html), [Stark](https://frieren-anime.jp/character/chara_group1/1-6/), [Eisen](https://frieren-anime.jp/character/chara_group1/1-4/) and [Heiter](https://frieren-anime.jp/character/chara5.html) profiles and [design announcement](https://frieren-anime.jp/news/230807_1/) by the anime production committee, viewed 29 December 2026, establish their roles and era. The announcement dates to 7 August 2023. The character pages are undated. The owner’s front, rear, side and equipment folders include character turnarounds and group size comparisons. Some files tagged face or side depict other people. Use the corresponding full figure for those details. No direct measurement chart was available for all eight, so the centimetre values are working scale choices.

| Character | cm | Supplied reference and design |
| --- | ---: | --- |
| [Frieren](https://frieren.fandom.com/wiki/Frieren) | 150 | Front staff plate and rear layout. Silver twin tails, sideways ears, red drops, black stockings, gold edging and orb staff |
| [Fern](https://frieren.fandom.com/wiki/Fern) | 162 | Robe turnaround and staff sketch. Straight violet fringe, gathered half ponytail, charcoal coat over a cream pleated dress |
| [Stark](https://frieren.fandom.com/wiki/Stark) | 174 | Jacket turnaround and axe profiles. Red overshirt with a white cuff, wrist wraps, wide black axe strapped diagonally |
| [Himmel](https://frieren.fandom.com/wiki/Himmel) | 172 | Younger blue-haired frontal and sword sheets. Blue tunic, raised white piping, ivory cloak and sword at hip |
| [Heiter](https://frieren.fandom.com/wiki/Heiter) | 185 | Younger side and back. Green swept hair, narrow glasses, long black gown edged in gold |
| [Eisen](https://frieren.fandom.com/wiki/Eisen) | 137 | Helmet profile and seated axe sheet. Broad heavy frame, metal horns, long ochre beard and rust cape |
| [Sein](https://frieren.fandom.com/wiki/Sein) | 180 | Facial and three-quarter robe sheets. Tied hair, short beard, tall collar, gold motifs on a navy stole |
| [Flamme](https://frieren.fandom.com/wiki/Flamme) | 171 | Full length side view and expressions. Swept ginger bangs and long braided hair, cinched ivory wrap, bronze cuff |

Fit each lower garment around the waist at 950 mm working height. Let both knees drive the hem across their respective sides, with gradual weights near the middle. Attach the cloak at the shoulder, with follow-through when accelerating. The underside of the cape, fastener backs, lengths of the weapons and assignment of a few less visible colors are inferred. Check the gait from both sides as well as with the standard portrait camera.

## 13 · Tensura

The production committee’s official [Benimaru](https://www.ten-sura.com/character/benimaru), [Veldora](https://www.ten-sura.com/character/veldora) and [Ranga](https://www.ten-sura.com/character/ranga) profiles and [cast guide](https://www.ten-sura.com/character), all undated, reviewed 29 December 2026, support identities and forms. Use the owner’s model sheets for the shapes. Height choices are working estimates.

The owner’s reference profiles cover [Rimuru Tempest (tensura.fandom.com)](https://tensura.fandom.com/wiki/Rimuru_Tempest), [Veldora Tempest (tensura.fandom.com)](https://tensura.fandom.com/wiki/Veldora_Tempest), [Shion (tensura.fandom.com)](https://tensura.fandom.com/wiki/Shion), [Benimaru (tensura.fandom.com)](https://tensura.fandom.com/wiki/Benimaru), [Shuna (tensura.fandom.com)](https://tensura.fandom.com/wiki/Shuna), [Milim Nava (tensura.fandom.com)](https://tensura.fandom.com/wiki/Milim_Nava), [Ranga (tensura.fandom.com)](https://tensura.fandom.com/wiki/Ranga), [Diablo (tensura.fandom.com)](https://tensura.fandom.com/wiki/Diablo).

Use the colored blue-coat rear and weapon sheets for Rimuru’s human form. Include the blue slime. Use Veldora’s blond human profile with the dark mantle from the front sketch. The pink-haired Shuna sheet shows white horns and a divided red hem. Shion’s lavender ponytail sits behind a single dark horn. Benimaru’s reverse sheet shows a broad yellow cape stripe and the sheathed blade. Use Milim’s full purple armor, pink tails and the membranes from the side equipment still. Diablo wears the black tailcoat with pale waistcoat and red hair accents. Compare collar shapes and side seams in motion. Ranga needs his own four-legged stance, gait and tail. Use the side and front wolf chart with the ear tips near 1,650 mm on the working scale and center the camera at the eyes forward of the shoulders. The reverse side of the wings, detail inside the sheath and exact pattern of leg fur are estimates.

## 12 · Fullmetal Alchemist

The official [Brotherhood cast](https://fullmetalalchemistusa.com/character/) and [Japanese anime sheets](https://www.hagaren.jp/fa/characters/index01.html) by the production teams were checked on 29 December 2026. Publication dates are unspecified. Use the younger Brotherhood cast and the provided period outfits. Heights are modeling estimates where the production page does not give measurements.

The owner’s reference profiles cover [Edward Elric (fma.fandom.com)](https://fma.fandom.com/wiki/Edward_Elric), [Alphonse Elric (fma.fandom.com)](https://fma.fandom.com/wiki/Alphonse_Elric), [Winry Rockbell (fma.fandom.com)](https://fma.fandom.com/wiki/Winry_Rockbell), [Roy Mustang (fma.fandom.com)](https://fma.fandom.com/wiki/Roy_Mustang), [Riza Hawkeye (fma.fandom.com)](https://fma.fandom.com/wiki/Riza_Hawkeye), [Scar (fma.fandom.com)](https://fma.fandom.com/wiki/Scar), [Ling Yao (fma.fandom.com)](https://fma.fandom.com/wiki/Ling_Yao), [Alex Louis Armstrong (fma.fandom.com)](https://fma.fandom.com/wiki/Alex_Louis_Armstrong).

Edward’s rear sheet sets the braid, red coat and black insignia. His close mechanical drawing belongs to the right arm. Alphonse uses the plated armor front, rear, helmet and shoulder plates instead of the human figure in the side folder. Winry wears the tied hair, short brown jacket and case shown in the side study. Roy, Riza and Alex use the military high-collar rotation with different epaulettes, gloves and shoulder cords. Scar uses the arm study and sleeveless light tunic. Ling uses the gold coat and tied black hair. Keep the plates separate at the elbow and knee. Check the 950 mm waist seam and the armor silhouette on a running turn. Marks on the far side of the bracer, case catches, boot detail and the backs of the small badges are inferred.

## 11 · Tokyo Ghoul

Marvelous and the original anime production team publish the [first series front sheets](https://www.marv.jp/special/tokyoghoul/first/chara.html) and [later cast](https://www.marv.jp/special/tokyoghoul/chara.html). Both are undated, checked 29 December 2026. The outfits span several periods. Treat the supplied color charts as the primary guide to age and palette.

The owner’s reference profiles cover [Ken Kaneki (tokyoghoul.fandom.com)](https://tokyoghoul.fandom.com/wiki/Ken_Kaneki), [Touka Kirishima (tokyoghoul.fandom.com)](https://tokyoghoul.fandom.com/wiki/Touka_Kirishima), [Hideyoshi Nagachika (tokyoghoul.fandom.com)](https://tokyoghoul.fandom.com/wiki/Hideyoshi_Nagachika), [Shuu Tsukiyama (tokyoghoul.fandom.com)](https://tokyoghoul.fandom.com/wiki/Shuu_Tsukiyama), [Koutarou Amon (tokyoghoul.fandom.com)](https://tokyoghoul.fandom.com/wiki/Koutarou_Amon), [Juuzou Suzuya (tokyoghoul.fandom.com)](https://tokyoghoul.fandom.com/wiki/Juuzou_Suzuya), [Hinami Fueguchi (tokyoghoul.fandom.com)](https://tokyoghoul.fandom.com/wiki/Hinami_Fueguchi), [Rize Kamishiro (tokyoghoul.fandom.com)](https://tokyoghoul.fandom.com/wiki/Rize_Kamishiro).

Use Ken’s black suit and four back tendrils from the equipment panel, with a separate early, dark-haired sweater form. Attach the four arcs above the hips so they change pitch independently during a run. Touka has a diagonal eye-covering fringe, blue jacket and side panels. Hide has a dark crown, yellow sleeves, orange headphones and green cropped trousers. Use Shuu’s wine shirt and purple arm armor. Amon carries an investigator case, Juuzou has bright braces, red hair pins, stitches and cropped trousers. Keep Hinami’s rosette collar, bob, tights and book. Use Rize’s indigo sleeves, white dress and glasses. Verify the hair across the eyes, tendril clearance, stitch placement and shoes in the close and running views. The back references sometimes show a different person. Infer the reverse side of those outfits from the matching front chart and treat height and prop length as estimates.

## 10 · Attack on Titan

The [first-season dossiers](https://www.shingeki.tv/season1/character/) and [equipment glossary](https://www.shingeki.tv/season1/yougo/) by the anime team are undated. Kodansha lists Hajime Isayama’s [Character Encyclopedia](https://kodansha.us/book/attack-on-titan-character-encyclopedia/) released 10 July 2018. Reviewed 29 December 2026 for period and equipment context. The working heights refer to the early uniform period. The owner’s later portraits show different ages.

The owner’s reference profiles cover [Eren Yeager (attackontitan.fandom.com)](https://attackontitan.fandom.com/wiki/Eren_Yeager), [Mikasa Ackerman (attackontitan.fandom.com)](https://attackontitan.fandom.com/wiki/Mikasa_Ackerman), [Armin Arlert (attackontitan.fandom.com)](https://attackontitan.fandom.com/wiki/Armin_Arlert), [Levi Ackerman (attackontitan.fandom.com)](https://attackontitan.fandom.com/wiki/Levi_Ackerman), [Erwin Smith (attackontitan.fandom.com)](https://attackontitan.fandom.com/wiki/Erwin_Smith), [Hange Zoë (attackontitan.fandom.com)](https://attackontitan.fandom.com/wiki/Hange_Zo%C3%AB), [Jean Kirstein (attackontitan.fandom.com)](https://attackontitan.fandom.com/wiki/Jean_Kirstein), [Reiner Braun (attackontitan.fandom.com)](https://attackontitan.fandom.com/wiki/Reiner_Braun), [Annie Leonhart (attackontitan.fandom.com)](https://attackontitan.fandom.com/wiki/Annie_Leonhart).

Use Jean’s enlarged uniform front and side as a group construction sheet. The jacket ends at the ribs, the belt, hip wrap and harness overlap between 860 and 1,010 mm. Anchor cable drums behind the hip and half-metre blade racks beside the upper thighs. Keep hands outside the racks while running. Check the short cape from the back, gas bottle ports from the side and the silver snaps at camera distance. Infer the valve layout and small stitch pattern. Compare Eren’s early cut with a later loose-hair coat form. Mikasa has a scarf and cheek line. Armin’s round fringe and large blue eyes, Levi’s center part and cravat, Erwin’s strong brow, Hange’s glasses, Jean’s close sides, Reiner’s broad shoulders and Annie’s tied hair need separate shapes. Keep the existing party slot independent of Annie’s new study.

## 09 · Dragon Ball

The Dragon Ball Official Site editorial staff’s series covers [Gohan](https://en.dragon-ball-official.com/news/01_1166.html), [Trunks](https://en.dragon-ball-official.com/news/01_2350.html), [Vegeta](https://en.dragon-ball-official.com/news/01_3929.html) and [Bulma](https://en.dragon-ball-official.com/news/01_3933.html). Reviewed on 29 December 2026 for age and equipment variants. Some articles concern earlier arcs than the supplied color sheets.

The owner’s reference profiles cover [Goku (dragonball.fandom.com)](https://dragonball.fandom.com/wiki/Goku), [Vegeta (dragonball.fandom.com)](https://dragonball.fandom.com/wiki/Vegeta), [Gohan (dragonball.fandom.com)](https://dragonball.fandom.com/wiki/Gohan), [Piccolo (dragonball.fandom.com)](https://dragonball.fandom.com/wiki/Piccolo), [Future Trunks (dragonball.fandom.com)](https://dragonball.fandom.com/wiki/Future_Trunks), [Krillin (dragonball.fandom.com)](https://dragonball.fandom.com/wiki/Krillin), [Bulma (dragonball.fandom.com)](https://dragonball.fandom.com/wiki/Bulma), [Frieza (dragonball.fandom.com)](https://dragonball.fandom.com/wiki/Frieza).

Follow the adult front drawings. Goku’s hair has broad lateral spikes and a curved high tip. Vegeta’s fans vertically above a widow’s peak. His armor uses segmented gold ribs. Gohan’s purple uniform, spectacles and high tuft differ from the younger shoulder-armor sheets. Piccolo gets high mantle tips, wrapped turban, green ears and ribbed arm patches. Trunks uses the cropped jacket, cross-body strap and rear sword. Include the six marks on Krillin’s forehead. Use the mechanic coveralls and bob for Bulma. Frieza needs an articulated tail, purple crown and three visible toes. Inspect in profile for the folded tops of boots, changing arm radius, sheath clearance and head shape. The measurements for Frieza, which varies with form, and the length of the tail and sword are working estimates.

## 08 · Chainsaw Man

The anime production team’s [television character lineup](https://www.chainsawman.dog/tvseries/character/) and [Reze Arc characters](https://www.chainsawman.dog/movie_reze/character/) give period context and identify the Public Safety team. Both checked on 29 December 2026, publication date unspecified.

The owner’s reference profiles cover [Denji (chainsaw-man.fandom.com)](https://chainsaw-man.fandom.com/wiki/Denji), [Makima (chainsaw-man.fandom.com)](https://chainsaw-man.fandom.com/wiki/Makima), [Power (chainsaw-man.fandom.com)](https://chainsaw-man.fandom.com/wiki/Power), [Aki Hayakawa (chainsaw-man.fandom.com)](https://chainsaw-man.fandom.com/wiki/Aki_Hayakawa), [Pochita (chainsaw-man.fandom.com)](https://chainsaw-man.fandom.com/wiki/Pochita), [Kobeni Higashiyama (chainsaw-man.fandom.com)](https://chainsaw-man.fandom.com/wiki/Kobeni_Higashiyama), [Himeno (chainsaw-man.fandom.com)](https://chainsaw-man.fandom.com/wiki/Himeno), [Kishibe (chainsaw-man.fandom.com)](https://chainsaw-man.fandom.com/wiki/Kishibe).

Use Denji’s two untucked-sleeve views for the shirt and sneakers and the illustrated transformed equipment panel for the alternate head and arms. Makima’s amber concentric irises and braid contrast with Power’s cross pupils, red horns and loose navy coat. Aki has the back scabbard and short high knot. Use Pochita’s two colored front and running side drawings for the barrel-shaped body, handle, pull ring and small face. Separate the four paws, align the saw on the centerline and test him by Denji at ground level. Preserve Kobeni’s hair pins, Himeno’s eye patch and Kishibe’s scar and long coat. Use relative scale for unknown heights. Rear seams, saw fasteners and unpictured sides of the straps are inferred.

## 07 · Solo Leveling

The television production team’s undated character profiles for [Cha Hae-In](https://sololeveling-anime.net/character/?chara=shizuku) and [the guild leader](https://sololeveling-anime.net/1st/character/?chara=shin) use localized names. Reviewed on 29 December 2026. Keep the names from the supplied folders.

The owner’s reference profiles cover [Sung Jinwoo (solo-leveling.fandom.com)](https://solo-leveling.fandom.com/wiki/Sung_Jinwoo), [Cha Hae-In (solo-leveling.fandom.com)](https://solo-leveling.fandom.com/wiki/Cha_Hae-In), [Yoo Jinho (solo-leveling.fandom.com)](https://solo-leveling.fandom.com/wiki/Yoo_Jinho), [Igris (solo-leveling.fandom.com)](https://solo-leveling.fandom.com/wiki/Igris), [Beru (solo-leveling.fandom.com)](https://solo-leveling.fandom.com/wiki/Beru), [Go Gunhee (solo-leveling.fandom.com)](https://solo-leveling.fandom.com/wiki/Go_Gunhee), [Choi Jong-In (solo-leveling.fandom.com)](https://solo-leveling.fandom.com/wiki/Choi_Jong-In), [Thomas Andre (solo-leveling.fandom.com)](https://solo-leveling.fandom.com/wiki/Thomas_Andre).

Use Sung Jinwoo’s long indigo jacket, white inset shirt, dark trousers and curved dagger from the colored outfit view, and retain his earlier blue-hoodie form. Cha wears articulated red, gold and white plates with long split tabs and a bob. Yoo has a different gold and white harness, brown torso and sheathed sword. Check the Igris close study for the crimson streaming crest and blue visor, and Beru’s enlarged wing silhouette for four independent luminous blades. Anchor them to his back and test front, rear and moving views. Use the chairman’s older, gray-bearded look in a dark suit. Choi’s two illustrated suits give the red and white variants, forehead sweep and glasses. Thomas uses the long blond hair and angular black markings on the front sheet with the casual blue outfit from the rear study. Shadow heights, wing length and far-side tattoo shapes are approximations.

## 06 · Jujutsu Kaisen

Reviewed the official anime team’s undated [first series roster](https://jujutsukaisen.jp/character/index_1st.php) and [Shibuya roster](https://jujutsukaisen.jp/character/shibuyajihen.php) on 29 December 2026. Use the owner’s full-body charts for specific outfits and compare ages on the face and back sheets.

The owner’s reference profiles cover [Yuji Itadori (jujutsu-kaisen.fandom.com)](https://jujutsu-kaisen.fandom.com/wiki/Yuji_Itadori), [Megumi Fushiguro (jujutsu-kaisen.fandom.com)](https://jujutsu-kaisen.fandom.com/wiki/Megumi_Fushiguro), [Nobara Kugisaki (jujutsu-kaisen.fandom.com)](https://jujutsu-kaisen.fandom.com/wiki/Nobara_Kugisaki), [Satoru Gojo (jujutsu-kaisen.fandom.com)](https://jujutsu-kaisen.fandom.com/wiki/Satoru_Gojo), [Sukuna (jujutsu-kaisen.fandom.com)](https://jujutsu-kaisen.fandom.com/wiki/Sukuna), [Yuta Okkotsu (jujutsu-kaisen.fandom.com)](https://jujutsu-kaisen.fandom.com/wiki/Yuta_Okkotsu), [Maki Zenin (jujutsu-kaisen.fandom.com)](https://jujutsu-kaisen.fandom.com/wiki/Maki_Zenin), [Kento Nanami (jujutsu-kaisen.fandom.com)](https://jujutsu-kaisen.fandom.com/wiki/Kento_Nanami), [Toge Inumaki (jujutsu-kaisen.fandom.com)](https://jujutsu-kaisen.fandom.com/wiki/Toge_Inumaki), [Panda (jujutsu-kaisen.fandom.com)](https://jujutsu-kaisen.fandom.com/wiki/Panda).

Use Yuji’s close crop and red shoes, Megumi’s radial spikes and offset brass closure, Nobara’s cropped uniform and hammer, and both of Gojo’s blindfold and uncovered profiles. Follow the enlarged second front image for Sukuna’s two-arm white robe. Retain the facial markings visible in his close-ups and use the side view to place his raised hairline. Yuta carries a long dark scabbard against his white jacket. Maki uses the short cut, scars, cape and polearm. Nanami has an olive patterned tie, round glasses and wrapped blade. Toge’s collar has separate covered and speaking forms. Build Panda around a rounded barrel and shortened legs with independent paws. Check the bottom of the coat and steps in the running view. Distances between scars, back fastenings and the reach of Nanami’s blade are estimates.
