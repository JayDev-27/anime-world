# Twin wards · local arena study

[Issue 46](https://github.com/JayDev-27/anime-world/issues/46) · [Previous pass](leaf-tempest.md) · [Village scale](leaf-districts.md)

Sampled twelve frames per post by @andyautomates. Dates are UTC from post metadata. Camera and colour observations are visual. Numerical damage, timings, arena architecture and creature anatomy are original design decisions.

- [20 Dec 2026 overview](https://x.com/andyautomates/status/2134520338373300403) shows first-person hand effects, a row of distinct technique icons and expanding spheres. Individual key labels are difficult to resolve.
- [20 Dec leap](https://x.com/andyautomates/status/2134521171995406845) shows frontal and profile summon views, a raised silhouette, then debris on landing.
- [20 Dec extra techniques](https://x.com/andyautomates/status/2134521659407397242) shows an elevated view of ejected masonry, warm flashes and curling blue streaks. Fragment collision is unclear.
- [20 Dec storm](https://x.com/andyautomates/status/2134537577034141803) shows fire rising, cloud, ice and lightning. The caption describes charging lightning from a fire-created cloud.
- [19 Dec progress](https://x.com/andyautomates/status/2134183955553296667) shows a low summon reveal, lateral fire, water confinement and a wide district view. The footage does not specify enemy AI.

## Plan and inferred reverse view

Use the existing 18.6 m clear radius centred at (150,13). Local top-down diagram in metres, camera looking north.

    z -6     west ward (-5,-6)   east ward (5,-6)
    z -3                warden (0,-3)
    z  8                player (0,8)
    z 14                chase lens

Build tiled roofs, lit lattice windows, plaster panels, timber supports, dust and falling debris from procedural geometry. Solid footprints release on collapse. Keep the fight reversible and the travel camera intact. Use a locked third-person shot, a low summon insert and a finishing angle. Test damage, defence, input, elemental timing, collision, defeat, retry, return, movement and reduced motion. Match arena and forest captures. Baseline in Chrome 159 on M2 at 2560 × 1440 was 16.7 ms median and 16.8 ms p95 in 90 idle frames.

## Play and review

Open `/?view=market` and select **Duel** or press **Z**. The fight borrows the displayed procedural rig. It leaves exploration in place and the camera returns there on exit. Select a different party member before entering to change the first technique and guardian. User-loaded GLBs have no joint contract for these casts.

| Input | Action |
| --- | --- |
| 1 | Use the selected form's technique. |
| 2 | Firestorm creates six seconds of storm charge on impact. |
| 3 | Skybolt spends the charge to arc through both guardhouses, interrupt the enemy and break its guard. |
| 4 | Call the Scarab for impact and 15 armor or the Kite for impact and a four-second burn. |
| Tab | Cycle through the Warden and standing wards. |
| WASD, arrows, touch pad | Move relative to the lock direction. Leave the red disk before it fills. |
| Space | Jump over a timed hit. |
| Escape | Pause in settings. |
| R, Z | Rematch after a result, or leave at any time. |

The Warden closes distance, marks a bolt, rushes the last marked location and charges a larger quake. Below half health the interval shortens. Each standing guardhouse absorbs 31% of boss damage. Casting locks the four slots through recovery. The ring under a target and the text under the player bar show the lock. The low summon insert yields to movement, enemy warnings and reduced motion.

| Existing form | Original slot 1 | Effect | Guardian |
| --- | --- | --- | --- |
| Reed | Jade gust | Push | Scarab |
| Naruto | Cyclone | Push | Kite |
| Sasuke | Arc lance | Additional direct damage | Scarab |
| Kakashi | Thunder fang | Chains through structures | Kite |
| Sakura | Fault line | Ground spikes, stun and recovery | Scarab |
| Itachi | Night pyre | Burn and storm charge | Kite |

### Iterations

1. The baseline exam arena had a sand surface and bleachers. Added two layered structures, boss, attacks, health, victory and rematch. First exit check opened shared settings. Assigned Z to return as well as entry.
2. Added cherry sprays to nearby flowering trees and framed the arena with flowering branches and windblown petals. Broken roofs and walls now settle into rubble. Checked [defeat](captures/leaf-siege/duel-defeat.jpg), rematch, a west ward dropping from 58 to 32 HP, tap casting, pause and return. The first compact bars inherited the loading screen track width. Dedicated health bars now fit their text.
3. The scene cache holds distant scenery only while the camera is stationary. Fighters, debris, guardian, ward geometry and arena blossoms stay live. Added a ground glow for contact and branched lightning. Shifted the camera after the centered close shot obscured the opponent.

The duel is an optional encounter in the exam arena. Replaying restores the buildings. Rubble is visual after collapse and does not block travel. There are no civilian casualties, permanent village damage or campaign rewards. The summons perform one attack each and are not rideable. The video is a silent gameplay capture.

### Evidence

[Gameplay at 1280 × 720](captures/leaf-siege/duel.mp4) · [Baseline](captures/leaf-siege/baseline-arena.jpg) · [Shoulder view](captures/leaf-siege/final-stage.jpg) · [Charge](captures/leaf-siege/final-fire.jpg) · [Chain strike](captures/leaf-siege/final-bolt.jpg) · [Collapse](captures/leaf-siege/final-smash.jpg) · [Summon](captures/leaf-siege/final-guardian.jpg) · [Victory](captures/leaf-siege/duel-win.jpg) · [Village return](captures/leaf-siege/final-exit.jpg) · [844 × 390 layout](captures/leaf-siege/final-small.jpg)

Each ward has 577 instanced pieces in five batches. Fragments follow seeded ballistic paths, then stop updating once the rubble settles. The moving actors can cross the debris. The camera tests the intact ward footprints, but leaves and flying debris may still cross the lens. The dense fire core briefly obscures its target.

Chrome 159.0.8154.110, ANGLE Metal on Apple M2, 2560 × 1440 drawing buffer. Animation frame intervals in milliseconds, measured separately from the video.

| Route | Samples | Median | p95 | Max |
| --- | ---: | ---: | ---: | ---: |
| First combat run without caching | 311 | 33.3 | 50.0 | 133.3 |
| First cached fight | 583 | 16.7 | 33.3 | 50.0 |
| Final shoulder view, fire, lightning, summon and repeated slot 1 through victory | 580 | 16.7 | 33.3 | 66.7 |
| Final lateral movement and jump | 183 | 16.7 | 33.3 | 33.4 |

The final fight had one interval above 50 ms. The 16.67 ms target remains unmet at p95. JavaScript heap on four returns was 147.9, 164.4, 164.9 and 152.0 MB. This excludes GPU memory. These short runs exclude initial compilation time. Physical touch, Windows and discrete GPUs are untested. The compact viewport was tested in desktop Chrome.

Local checks include npm ci, npm run check and npm audit --audit-level=high. [Simulation and geometry tests](../test/leaf-siege.test.js) cover timings, target cycling, immunity windows from jumping, loss, victory, replay, guardian effects and flower normals.
