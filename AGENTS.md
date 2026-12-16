# GPT 6.3 Astra contributor guide

## Campaign scope

Read [the campaign brief](docs/campaign.md) and [roadmap](docs/roadmap.md). Begin with issue #2 when the owner starts the Naruto village. Do not resume the Willowbend or Windcrest branch stack. Keep one traveler, at most four retained powers, temporary forms and ten unique rings. Treat reference studies as planning material.

## Before code

1. Choose a milestone issue. Read its acceptance check and inspect the current build. Preserve unrelated edits.
2. For each region or hero, research multiple web views. Record URL, author, date, viewpoint, what it supports and any uncertainty in a study under docs/. Keep reference files in the ignored references/ folder. Do not hotlink them into the game.
3. Generate missing angles as labeled concept studies. Separate observed features from guesses. For the Jujutsu Kaisen village, establish the intended scene before drawing a layout.
4. Write a build plan with a scale diagram, landmark coordinates or body proportions, material layers, collision or rig requirements, camera views and tests. Use original heroes until the user supplies relevant character material.

## Build and measure

- Use JavaScript modules and Three.js geometry, procedural surface functions, shaders and rig animation. Keep generated images, sprite substitutes and prebuilt models out of runtime content.
- Separate simulation, input, rendering and save data. Give heroes, regions and quests stable IDs. Version saves and test migration, interrupted writes and repeated rewards.
- Generate tiles from world coordinates and a stable seed. Share boundaries, instance repeated details and prefetch along the route. Cancel stale work and release unused geometry, materials and textures. Test fast travel and backtracking.
- Establish a fixed route and camera set. Capture street, skyline, close-up and moving views under matched light. Compare scale, silhouette, costume, seams and shadows. Save comparison notes and repeat after fixes.
- Target 16.67 ms per frame at 1440p. Report browser, GPU, resolution, median and p95 frame time, visible stalls and memory after repeated trips. Profile first. Preserve close detail by reducing distant work. Mark untested devices explicitly.
- Keep Google Flow tracks separate from visuals. Record source, usage permission, loop points and region ID. Test mute, transitions and missing audio.

## Hand off

Use a short-lived branch. Run npm ci, npm run check and npm audit --audit-level=high. Add tests for changed behavior. Link the issue, captures, benchmark evidence and unresolved risks in the PR. Never mark a visual task complete from a successful build alone.
