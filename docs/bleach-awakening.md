# Ichigo • Final Getsuga Tenshō

Realm 05 · [Issue 63](https://github.com/JayDev-27/anime-world/issues/63) · 31 December 2026 · [Cast plan](cast-plan.md)

## Study

- The owner supplied nine local views under Character-References/05-bleach/01 Ichigo Kurosaki. The front and three face angles show the pointed chin, narrow eyes and swept fringe. The rear image shows a ragged, windblown edge. The side, outfit and weapon pictures show the white tie, full trousers, wrapped handle, and cleaver. Artists and dates are unverified. These are different costumes, so the final form requires interpretation.
- [Bandai, Figuarts ZERO](https://tamashiiweb.com/item/1641/?wovn=en), [standing product photograph](https://tamashiiweb.com/storage/images/products/imported/item_0000001641_03.jpg), consulted 31 December 2026, photographer and photo date unlisted. Front view with long dark hair, high grey wrappings and strands sweeping away from the arms. A collectible freezes one pose. The back, layered construction and motion below are inferred.
- [Tite Kubo, Shueisha, TV Tokyo, dentsu and Pierrot, episode 309](https://tv.apple.com/us/episode/bleach-309/umc.cmc.vkvl7eyy511r778fmekn09fc?showId=umc.cmc.4r3on444y1qa08tr1wo38xekh), 2011, episode synopsis. Supports the climactic release after preparation. It does not establish attack timings or a playable move list. No frame, external model or image is used in play.

## Plan

Use the mounted 181 cm fighter with the existing 172 cm bind rig, +Z forward. In millimetres the hips are at 950, shoulders at 1367 and eyes at 1580. Keep the original painted face, hands and moving pleats. Build overlapping grey wraps with raised hems, a blue-black cap, pointed fringe and long locks following the head, chest and trailing hair bones. Let loose ends respond to the five attack phases. Preserve the two existing skin passes and hand sockets, hide the weapon and restore both passes on removal. Check activation while posed, skin weights, idle and attack motion, disposal and reactivation. Review front, side and rear views at rest and on release in the coordinated browser pass.

## Local checks

The transformed skin uses 73,832 triangles shared by Costume and Ink. The CPU geometry preview at references/review-uncanon/bleach-landing/awaken-05.png covers front, side and rear. After the first pass I separated coincident banks of locks and added ankle wraps beneath frayed hems. The preview excludes the face atlas and runtime lighting. Browser motion, clipping under attacks, activation cost and GPU frame time still need the integrated run. The dedicated Node regression passed on two activation cycles, including a placed and rotated fighter at height, all five attack slots, skin weight checks, blade removal, original geometry restoration and repeated disposal. Targeted lint passed.
