# Episode 1 dialogue and mission HUD

[Opening rehearsal #28](https://github.com/JayDev-27/anime-world/issues/28) · 17 December 2026 · Chrome 159 on Apple M2

Alex started with a clean save at 1440 × 810. The [story check](../scripts/verify-story.mjs) advanced through 49 dialogue lines, reloaded during the Sage conversation, completed both fights, recovered the first ring and checked mission rewards. Annie and Naruto Bookmarks survived reload and expired. The separate opening check sampled playback and the ending, replay, settings persistence and missing-video fallback.

Anya resumed at the unlock checkpoint in an isolated touch profile. The [layout check](../scripts/verify-story-layout.mjs) checks the unlock screen at 1440 × 810, 390 × 844, 568 × 320 and 844 × 390, then continues at 844 × 390.

| Check | Before | After |
| --- | --- | --- |
| [Two Bookmarks](captures/story-layout/unlocks.jpg) | The reward panel obscured the heading on short screens. | Panels stack in flow. Short screens omit the redundant heading. |
| [Last line](captures/story-layout/bookmark-2.jpg) | The fade covered the dialogue and Continue button. | Both remain readable after the backdrop exceeds 90% opacity. |
| [First objective](captures/story-layout/free.jpg) | The settings gear covered the end of the objective. | The objective sits below the controls and returns after closing the journal. |

Run `npm run build`, then `node scripts/verify-opening.mjs`, `node scripts/verify-story.mjs` and `node scripts/verify-story-layout.mjs --capture`. Each uses a separate browser profile. The checks used the local development server through LAUNCH_URL. Touch was emulated. Windows, physical phones, frame percentiles and memory remain untested in this pass.

## Start Story transition

The launch check recorded a visible exploration HUD and no mission when the selection screen started fading. The launch screen now stays opaque until the selected campaign draws, with keyboard input blocked through the transition. The check observes the start of the fade, verifies the wake mission and hidden exploration HUD, and samples the WebGL frame after selection. It covers Alex with keyboard input and Anya with touch and reduced motion. Explicit exploration URLs still open directly.
