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
