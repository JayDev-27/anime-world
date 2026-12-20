# Opening missions · #22, #14, #24

17 December 2026. The owner's three-scene script controls the dialogue. Rechecked [Homecoming](https://naruto-official.com/en/anime/naruto2/list/01_445) for street scale and [Formation](https://naruto-official.com/en/anime/naruto2/list/01_478) for roof overlap. Both are Naruto Official Site, Kishimoto / Shueisha / TV Tokyo / Pierrot, posting dates and frame artists unknown. The [village register](hidden-leaf.md) and [owner-supplied cast views](shinobi-study.md) cover prior angles. The original street capture in [Market](captures/detail/market.jpg) is the daylight baseline. No claim of canonical damage placement.

## Concept and build plan

One unit is one metre. The traveler explores in third person. The original masked courier stands in until the collaborator delivers the final mesh ([map-camera.md](map-camera.md)). Face north on the existing street. Layer fractured masonry, collapsed timber, ember light, drifting smoke and moving dust over the original road. Use the [updated rescue blocking](street-rescue.md) for the visible cast. Use the script's recognition as the contradiction to the mistaken invasion memory.

    z +32 wake → +23 inspect debris → +15 rescue → wall impact
    void +10 → +3 Sage → gather chakra → receive Bookmark
    chair +3 → Kakashi at center, Sakura and Naruto on either side → title

Constrain walking to the open corridor, steer with keys or touch and require proximity. Use an eye-height camera arc and fade on impact. Animate a robed elder with a staff and ten orbital rings. Use seated eye height and focus on each speaking rig during questioning. Return to the street after the reveal. Keep free exploration available separately. Persist checkpoints by traveler, validate saves and test restore, idempotent unlocks, affinity gates, clock expiry, key and touch input and distinct camera views. The prologue awards no ring.

## Playtest

[Ruined street](captures/arrival/wake.jpg) · [The Sage](captures/arrival/sage-0.jpg) · [Interrogation](captures/arrival/question-0.jpg) · [Sakura speaking](captures/arrival/question-2.jpg) · [Title](captures/arrival/title.jpg) · [Bookmark](captures/arrival/bookmark.jpg)

Run `npm run check` and then `node scripts/verify-story.mjs --capture`. The browser route checks all 22 lines against the script, reloads mid-conversation, travels to Ichiraku, approaches Naruto, earns affinity, assumes his form and reloads during the timer. It waits for automatic reversion. The unit suite tests every checkpoint, slot isolation, migration, failed writes, cooldown, repeated rewards and ability reset. The browser stores a single versioned record per slot. Free roam and deep links bypass it.

The initial interrogation angle put Sakura on the edge during her line. Reversed the yaw target and tied speaker framing to the saved line. The Sage's rotating ring display is an explanation of the ten realms. The player collects no quest rings here. The prologue returns to the existing intact exploration map after the title.

Bookmarked forms borrow movement modifiers. Chakra Step boosts speed and jump height for four seconds with a twelve-second activation interval. Affinity starts at one for the three interrogators and zero for the other two visitors. Finishing a conversation adds one point up to three, including repeat conversations. A single borrowed form lasts 30 seconds at two points or 45 at three with greater movement boosts and a special appearance. A ten-second cooldown follows. This is a traversal implementation. No combat moves or retained power inventory are awarded.

The protagonist remains first-person, with a seated view of the restraints. The rescue cuts to a wide shot with the supplied film’s Female Titan, a civilian and a stunt double. The film plays before selection. Quest dialogue remains text.

## Chrome measurements

[Raw samples](captures/arrival/profile.json) cover three fresh loads per checkpoint at 2560 × 1440 on an Apple M2 in Chrome 159. Each samples 45 frames after a 1.5 second warmup. The launch test overlapped part of this run. The ruined street missed the 16.67 ms budget, with median times of 33.3, 16.7 and 16.7 ms and p95 of 33.4, 33.3 and 33.4 ms. The void and interrogation each measured 16.7 ms median and 16.7–16.8 ms p95. The longest sampled frame was 33.4 ms. These samples exclude loading and scene changes. Peak reported JS heap per round was 422, 141 and 152 MB. Fresh loads cannot establish long-session memory stability. Physical phones and other GPUs remain untested.
