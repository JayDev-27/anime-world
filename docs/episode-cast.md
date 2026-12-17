# Episode 1 · Three supporting characters

[Opening route #28](https://github.com/JayDev-27/anime-world/issues/28) · [First performance pass](cast-performance.md) · [Stage positions](episode-one.md)

## Study and plan · 17 December 2026

The owner attached Anime-World-Reference-Set.zip with seven views per role. Reference numbers below match the archive. These are the source pages reviewed on 17 December 2026. Individual publication dates and uncredited sheet artists are unknown. Naruto animation by Studio Pierrot, Attack on Titan season one by WIT Studio. Reposted sheets have uncertain provenance. Use the stills for colour and shape when they differ. Keep the source archive and local copies out of the build.

### Hinata Hyūga

1. [Jacket and full silhouette](https://www.deviantart.com/sunakisabakuno/art/Hinata-Hyuga-15-Outfit-1-Color-979173479) — Fan turnaround by SunakiSabakuno · front, three-quarter, side and back.
2. [Hood and hair construction](https://www.pinterest.com/pin/513903007484285457/) — Reposted pencil sheet · side seams, back view and footwear.
3. [Determination](https://tv.apple.com/gb/episode/confessions/umc.cmc.2399c26o6yfnthz4gqcmd5l0h) — Apple TV · close frontal view of the eyes and fringe.
4. [Speaking profile](https://www.imdb.com/title/tt2402498/) — IMDb still · nose, ear, jaw and mouth in profile.
5. [Relaxed expression](https://www.deviantart.com/naruhinaframes/art/Hinata-Hyuga-Naruto-Shippuden-Screencaps-7-1073519499) — Reposted screencap · three-quarter view in softer light.
6. [Byakugan and collar](https://naruto-official.com/en/anime/naruto2/list/01_610) — Naruto Official · eye detail, hands and jacket lining.
7. [Kneeling in the rubble](https://naruto-official.com/en/anime/naruto2/list/01_610) — Naruto Official · profile, hair length and weight on the front knee.

### Tsunade

1. [Coat and colour keys](https://www.zerochan.net/3357537) — Zerochan archive · front and rear costume with palette swatches.
2. [Full figure and sandals](https://www.pinterest.com/pin/243053711123249375/) — Reposted drawing · side view, belt, coat length and back emblem.
3. [Head rotation and expressions](https://www.pinterest.com/pin/tsunade-senju-official-design--653655333438628361/) — Reposted colour sheet · brow, eye and hairline from several angles.
4. [Hair and dialogue poses](https://in.pinterest.com/pin/tsunade-design--14566398789224619/) — Reposted colour sheet · profile, rear view, downcast gaze and smile.
5. [Reading a report](https://www.crunchyroll.com/ar/watch/G6X041QPY/the-loser-ninja) — Crunchyroll · neutral front view, forehead mark and lapels.
6. [Calling out](https://naruto-official.com/en/anime/naruto2/list/01_606) — Naruto Official · overhead angle, coat and moving hair.
7. [Quiet reaction](https://naruto-official.com/en/anime/naruto2/list/01_663) — Naruto Official · inclined head, eyelids and cheek in low light.

### Annie Leonhart

1. [Military Police uniform](https://www.zerochan.net/3296056) — Zerochan archive · front, side and rear views with jacket, hood, straps and boots.
2. [Head construction](https://k.mandarake.co.jp/auction/item/itemInfoJa.html?index=306805) — Mandarake auction scan · both profiles, eye study, bun and angled views.
3. [Expression colour sheet](https://ca.pinterest.com/pin/art-its-expressions--6896205662200540/) — Reposted colour sheet · hair parting, eye shape and expression range.
4. [Backlit profile](https://www.shingeki.tv/season1/story/episode_23.php) — Official episode 23 · nose, jaw and loose fringe.
5. [Standing at rest](https://www.crunchyroll.com/watch/G6JQK1MER/smile---raid-on-stohess-district-1) — Crunchyroll · side stance, folded arm and uniform.
6. [Alert reaction](https://aniban.ldblog.jp/archives/32919113.html) — Reposted episode still · three-quarter view with parted lips.
7. [Laughter](https://poggers.com/blogs/anime/attack-on-titan-manga-vs-anime) — Poggers article · low angle, eyelids and open jaw.

## Proportions and construction

    Head space in metres     front                 profile / back
    y .30 crown              curved hair panels    rear locks clear collar
    y .17 forehead           fringe or seal        part and side locks
    y .11 eyes               expression pivots     nose bridge at .12–.14 z
    y .04 mouth              speech and smile      jaw to neck
    body y .43               shoulders             hood or lapels
    hip y .96 above floor    belt and thighs       coat or harness

Hinata wears the lilac jacket with cream sleeves and a neck protector, blunt bangs, long indigo hair and pale eyes. Use the activated eye detail in the rescue. Tsunade has a violet seal, centre part, low paired tails, green coat and dark sash. Annie has a side part, tied bun, hood, cropped jacket, leg harness and boots. Hidden seams, back surfaces under hair and secondary movement are inferred. Keep current skeleton, collisions, quest timing, temporary form and material wetness. Batch detail by joint.

Check front, both oblique and rear angles in neutral light. Compare the testimony, briefing, survivor, rescue and duel cameras at High 1440p. Check pose and eye state, geometry, disposal, save reloads and timed form expiry.

## Visual comparison

Run `node scripts/inspect-ensemble.mjs` with Chrome installed to capture the models under the same light. The script writes five views per actor under `/tmp/episode-poses`. The neutral frame, profile, back and two close-ups use the actual game meshes. The last close-up tests a speaking pose. The triangle counts include off-camera parts of the model submitted with the visible joints.

| Model | Pose study | Draw calls | Triangles | In the story |
| --- | --- | ---: | ---: | --- |
| Hinata | [Five views](captures/episode-cast/Hinata.jpg) | 13 | 76,263 | [Rescue](captures/episode-cast/plead.jpg) · [Testimony](captures/episode-cast/witness.jpg) |
| Tsunade | [Five views](captures/episode-cast/Tsunade.jpg) | 12 | 42,473 | [Ring assignment](captures/episode-cast/request-0.jpg) |
| Human Annie | [Five views](captures/episode-cast/Annie.jpg) | 12 | 45,354 | [After the duel](captures/episode-cast/titan-5.jpg) |

The first pass exposed trouser intersections at the front hems, a reversed coat emblem and separated hood sections. The revised costumes narrow the upper thigh under the cloth, orient the brush strokes for a rear camera and fold a continuous hood around the neck. Compare the [previous witness](captures/performances/witness.jpg), [previous commander](captures/performances/request-0.jpg) and [previous survivor](captures/performances/titan-5.jpg) at the same story steps.

Hair follows turns using a damped joint. Eyelids, gaze, brows and speech still respond to the existing story cues. The rescue activates the fine temple markings, then clears them for testimony. Annie uses the same character factory on the road and during Bookmark. The temporary form now receives the water height and drying state used by the other playable forms. Each performer shares one shader across its moving parts. The models remain stylized. Dialogue timing follows text, and fast turns or deeply bent poses can still show cloth or hair intersections.

## Frame times and limits

Local Chrome 159.0.8154.107, Apple M2, Metal via ANGLE, High, 2560 × 1440. Run `npm run build`, `node scripts/profile-performances.mjs` and `node scripts/profile-strike.mjs`. The checkpoint script measures 150 consecutive animation intervals per scene after warmup. The [baseline](captures/episode-cast/baseline.json) and [full cast pass](captures/episode-cast/first-pass.json) both averaged 60 FPS in testimony, forest dialogue, briefing, rescue and the [duel](captures/episode-cast/duel.jpg). Both measured 16.7 ms median and 16.7–16.8 ms p95. Heap readings for the revised checkpoint run ranged from 137 to 530 MB across reloads. Two [moving strikes](captures/episode-cast/impact.json) delivered 206 and 210 frames, with 16.7 ms median, 16.8 ms p95 and occasional 33.4 ms frames. The two heap readings were 165 and 164 MB.

After collar adjustments, a [concurrent run](captures/episode-cast/concurrent.json) alongside another active Chrome playthrough measured 47.9 FPS and 33.4 ms p95 in forest dialogue and 60 FPS in the briefing. These short runs exclude load time and cannot establish sustained memory use, performance on Windows or mobile, or Ultra quality performance.

The [final single-session recheck](captures/episode-cast/solo.json) of the two adjusted collars measured 60 FPS for both shots. The median was 16.7 ms. The p95 was 16.7 ms on the road and 16.8 ms in the briefing. The gameplay check traversed 49 lines, both battles, ring collection, mission rewards and timed form expiry across reloads. Windows rehearsal remains open under #28.
