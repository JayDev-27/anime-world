# First launch review

This phase prepares the two traveler slots for [#13](https://github.com/JayDev-27/anime-world/issues/13) and deploys a browser preview for [#29](https://github.com/JayDev-27/anime-world/issues/29). The existing market camera, characters and map remain unchanged. No additional region, traveler mesh, rig, collision or film is part of this pass.

## Screen plan

Use a fixed title camera. Draw an original twilight landscape in normalized screen space, with stars above 45%, luminous clouds at 50%, overlapping ridges at 60–85% and the nearest trees at the edges. Keep the center clear for the ten-ring crest. Draw the illustration once per size, then animate only light and wind layers. Avoid loading the world on every animation frame.

```
     loading                 selection                preview
  0% sky                  0% crest
 35% mark                15% heading
 50% wordmark            25% male | female
 75% valley              74% end portraits
 90% load state          85% confirm                  Market Street
```

Use two temporary ink profiles with stable IDs. Keep the cinematic reference private and the collaborator's slots independent of the preview cast. Separate the entry flow from world controls. Verify keyboard and touch, reduced motion, network failure and retry, reload, existing camera links and the first rendered frame on desktop and narrow screens. Record real gameplay separately from the eventual film. Check the production subpath in Chrome before promoting the build.

## Review evidence

[Loading](captures/launch/loading.jpg) · [Selection](captures/launch/selection.jpg) · [Portrait](captures/launch/mobile.jpg) · [Landscape](captures/launch/landscape.jpg) · [Launch and gameplay](captures/launch/preview.mp4)

Chrome 159 on an Apple M2 with ANGLE Metal displayed the title and both options at 1600 × 900. At 390 × 844 and 844 × 390 the checkmark, labels and confirmation stayed visible. The temporary profiles face inward and use different hair outlines, a gold frame and a diamond check so color is optional. The 42.83 second silent recording joins the live entry flow to the [earlier village route](river-review.md) at 1280 × 720, 30 fps. Cuts skip travel. Physical phones, Windows and additional GPUs still need review.

Run `npm run verify:launch -- --capture` with Google Chrome installed. A delayed module request holds the loading screen for inspection. Arrow keys and Enter select the first slot. Touch selects the second with reduced motion. M is ignored during selection and opens the map after entry. A separate failed module request recovers on retry. A 64 × 64 WebGL readback returned over 1,800 distinct colors in each tested layout and one on a deliberately blank control. The test rejects that control. See the previous [settled gameplay measurements](river-review.md) for 1440p timing and memory. These measurements exclude startup and transitions.

## Collaborator handoff

Keep the stable IDs `male` and `female` in [portraits.js](../src/entry/portraits.js). Either slot accepts a project-authored portrait function returning trusted inline SVG in place of the fallback. Read `document.body.dataset.traveler` when binding the future player rig after entry. The selection survives reload in the same tab if session storage is available. This is an appearance preference, separate from campaign saves. The current preview starts both choices as Naruto. The hooded figure belongs only in the future film and is absent from these assets.
