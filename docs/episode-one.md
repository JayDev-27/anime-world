# The Collision of Worlds

17 December 2026 · [Opening rehearsal #28](https://github.com/JayDev-27/anime-world/issues/28) · [Campaign](campaign.md) · [Village](leaf-districts.md) · [Rescue](annie-strike.md)

## Study and scope

The owner's Episode 1 attachment supersedes the three-scene draft. Dialogue is authored, including the interruption. The head of the village gives a new assignment after the ending. The prior rescue uses a shop customer with a fixed crouch. During questioning all three heads bob on the same axis and their lips never open.

The [supplied five-model study](shinobi-study.md) records the owners, sources and front, side and rear views for the returning cast. The [owner's opening](annie-strike.md) supplies the Titan. No likeness reference was supplied for the witness, the Hokage or the exhausted human survivor. Use original costumes and faces for those speaking roles. The ordinary travelers stay with the collaborator. The existing shared action double represents the player during combat.

Additional study accessed 17 December 2026

- The Met, Japanese maker unlisted, [nineteenth-century jacket](https://www.metmuseum.org/art/collection/search/70630), exterior and reversed views recorded in [the costume register](leaf-forms.md). Contrast the facings and turn back cuffs. Fit, proportions and palette are inferred.
- The Met, Japanese maker unlisted, [eighteenth-century mask](https://www.metmuseum.org/art/collection/search/60222), frontal brow and cheek planes. Expression timing is an original choice.
- Three.js contributors, [skinning and expression study](https://threejs.org/examples/webgl_animation_skinning_morph.html), undated, rotating animated subject. Separate expression and body timing. Use procedural joints here. No new web assets in the game.

## Plan and inferred angles

    role           front                 side and rear
    witness        teal split lapels     tied copper strands / long sash
    commander      brocade shoulders    high silver knot / dark mantle
    survivor       ochre field coat     windblown cropped fringe
    messenger      plated vest          neck wrap / running lean
    eyes at 1.62 m · head pivot 1.51 · shoulder 1.39 · planted ankle 0.10

Animate brows, gaze, eyelids, speaking and reaction poses separately from the walking cycle. Check the witness from the rescue camera and a close testimony angle. Keep shoulders and faces above subtitles. Use the existing market lane for the tutorial and the road beyond the gate for the nonlethal duel. Keep the player inside each open corridor, show hit timing, provide keyboard and touch controls, checkpoint retries and release stage-owned meshes. The briefing leads to outdoor clues and one local ring. Count distinct IDs only. Test legacy saves, interruptions, dual unlock, cooldown, dialogue order, combat, replays and the ten-ring limit. Recheck the unchanged skyline against [the route study](leaf-district-review.md) and profile the matched rescue at 1440p.

## Playable route

The 47 dialogue lines from the supplied episode run in the game. The last two lines are new dialogue for the owner's post-episode assignment. The title leads to the briefing. The opening film is unchanged. When loading a pre-episode exploration save, keep the existing forms and choose Continue Episode 1 to join the expanded interrogation. Returning players retain earned ranks. New story saves use version 2, separate per traveler.

1. [Run through the market](captures/episode/wake.jpg), see the [witness react](captures/episode/rescue-reaction.jpg) and [intercept the strike](captures/episode/intercept.jpg). Compared with the [previous contact](captures/strike/contact.jpg), the witness moves out of the strike path and lands in a crouch. The approach now has three fleeing townspeople.
2. [Channel chakra](captures/episode/sage-0.jpg) and turn to [Naruto](captures/episode/question-0.jpg), [Sakura](captures/episode/question-2.jpg) and [Kakashi](captures/episode/question-4.jpg). A [messenger](captures/episode/question-8.jpg) interrupts. The [witness](captures/episode/witness.jpg) enters and nods. Speech drives facial motion from the visible line and punctuation. This is silent dialogue, with no phoneme track.
3. [Fight two demons](captures/episode/training.jpg) with Naruto. Guard or move out of the lane. Use short attack chains to replenish chakra, then spend it on a ranged attack. [Regroup](captures/episode/meeting-1.jpg), take the forest road and fight [Annie](captures/episode/duel.jpg). Watch for the [wrist opening](captures/episode/duel-strike.jpg). Defeat retries the current battle. The player breaks her resolve. [Annie emerges](captures/episode/titan-5.jpg) and the [two Bookmarks unlock](captures/episode/unlocks.jpg).
4. After [the title](captures/episode/title.jpg), [meet the Hokage](captures/episode/request-0.jpg). Inspect a gold trace at the Memorial Stone or the Naka River. Both lead to the [lost ring](captures/episode/ring.jpg) south of the gate. Recovering it removes the local anomaly markers and records 1/10. The other nine realms remain unbuilt.

### Progression choices

| Unlock | Requirement in a new story save |
| --- | --- |
| Naruto and Annie | Resolve the duel and finish the conversation |
| Sakura | Retrieve the [field kit](captures/episode/kit.jpg) at Training Ground 3 |
| Kakashi | Check the evacuation route by the Academy swing |
| Sasuke | Recover the Uchiha district patrol scroll |
| Itachi | Complete the scroll assignment, then trace the crow seal in the cemetery |

The four village errands are original short pickup objectives. [The journal](captures/episode/missions.jpg) shows the prerequisites. Conversation can introduce an ally or raise an earned bond to 3/3. It cannot grant 2/3. [Annie](captures/episode/annie-form.jpg) and [Naruto](captures/episode/bookmark.jpg) each provide four temporary traversal and sensing commands on keys 1–4, with shared movement mechanics. These are not four unique combat attacks per character. The ten-second cooldown and expiry survive reload. Free roam remains separate.

### Visual checks and limits

Chrome tested the full Alex route, including the dialogue strings, checkpoints, combat, first ring, field kit, both timed forms and expiry after reload. An additional route checked the river, swing, clan and cemetery objectives. Chrome touch emulation checked Anya's [portrait testimony](captures/episode/touch-witness.jpg) at 390 × 844 and [landscape tutorial](captures/episode/touch-battle.jpg) at 844 × 390. The initial boss HUD covered the face. It now sits at upper left. Advancing too quickly once left the survivor undersized, so her full scale is restored on the next line. The I key handles inspection so R still toggles walking.

Run `npm run check`, `node scripts/verify-story.mjs` and `node scripts/profile-strike.mjs`. The latter samples the same 3.55-second moving rescue twice without screenshots. Chrome 159.0.8154.107 on Apple M2 via Metal, 2560 × 1440 drawing buffer. [Before](captures/episode/before.json) and [after](captures/episode/after.json) on the same day.

| Version | Frames | Median ms | p95 ms | Longest ms | JS heap MB |
| --- | ---: | ---: | ---: | ---: | ---: |
| Before 1 | 106 | 33.3 | 33.4 | 33.5 | 172.7 |
| Before 2 | 106 | 33.3 | 33.4 | 33.4 | 352.8 |
| After 1 | 106 | 33.3 | 33.4 | 33.4 | 163.2 |
| After 2 | 106 | 33.3 | 33.4 | 33.4 | 391.6 |

Both versions ran near 30 FPS during this measurement, short of 60 FPS and slower than the earlier [strike study](annie-strike.md). No sampled pause exceeded 33.5 ms. The second heap sample grew in both runs. These short reloads cannot establish a memory plateau. Physical mobile devices, Windows and discrete GPUs are untested. The main bundle still triggers Vite's large chunk warning.
