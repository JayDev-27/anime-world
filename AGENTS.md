# GPT 6.3 Astra contributor guide

## Realm chat workflow

- In the Anime world project, route new realm tasks to the existing numbered Codex chat matching the [realm roster](src/world/README.md). Use GPT-6.3 Astra with medium reasoning effort for handoffs. The coordinating chat verifies the checkout, integrates shared work and checks the result. A receiving realm chat executes its assignment directly. Avoid duplicate dispatch or overlapping edits.
- All ten realm chats work only in `/Users/jatin/Projects/Anime world`. Verify the working directory with `pwd -P` and check the branch before writing. Do not create or use extra worktrees, clones or sibling copies. Keep generated project files here and reuse existing output paths.
- Keep changes local until the owner requests publication. Keep realm-specific maps and assets in `src/world/<realm>/maps/` and cast code and assets in `src/world/<realm>/character/`.
- Aim for maximum visual fidelity in third person. Match the reference atmosphere, light, weather and silhouette at street, interior and skyline scales. Use procedural Three.js shaders for surface and lighting detail where useful. Preserve close detail when optimizing. Check motion, clipping, contact shadows, traversal and return trips in the browser. Report visible issues and measured performance honestly.

## Campaign scope

Read [the campaign brief](docs/campaign.md) and [roadmap](docs/roadmap.md). The owner started the Naruto village on 16 December 2026. Use the [study](docs/hidden-leaf.md), [plan](docs/leaf-plan.md) and [avenue review](docs/leaf-review.md) along with the [district study](docs/leaf-districts.md), [expanded route checks](docs/leaf-district-review.md), [forest study](docs/forest-study.md) and [forest review](docs/forest-review.md) when continuing this region. Do not resume the Willowbend or Windcrest branch stack. Keep one traveler, at most four retained powers, temporary forms and ten unique rings. Treat reference studies as planning material.

## Environment ownership

The collaborator owns both ordinary human protagonists, one male and one female. Leave their meshes, rigs and character work to them unless the owner reassigns it. Focus here on large, detailed environments for each realm. Preserve recognizable landmark relationships and close material detail when extending the maps. Inspect the existing scene before changing scale. Do not treat the first avenue as a finished village.

## Rules for new characters and realms

Follow [the character and realm rules](docs/realm-rules.md). A playable character needs a mouse attack and four powers of their own (Q, E, Z, X) with icons, animations, effects and sounds. A realm must use the shared attacks, residents that return, V view, party rail, touch controls, mouse capture, portal exits and gliding camera. `test/combat.test.js`, `test/bystanders.test.js` and `test/realm-rules.test.js` enforce this. When a rule changes, change the document and its test together. Do not weaken a test to make a new realm pass.

## Before code

1. Choose a milestone issue. Read its acceptance check and inspect the current build. Preserve unrelated edits.
2. For each region or hero, research multiple web views. Record URL, author, date, viewpoint, what it supports and any uncertainty in a study under docs/. Keep reference files in the ignored references/ folder. Do not hotlink them into the game.
3. Generate missing angles as labeled concept studies. Separate observed features from guesses. For the Jujutsu Kaisen village, establish the intended scene before drawing a layout.
4. Write a build plan with a scale diagram, landmark coordinates or body proportions, material layers, collision or rig requirements, camera views and tests. Use original heroes until the user supplies relevant character material.

## Build and measure

- Use JavaScript modules and Three.js geometry, procedural surface functions, shaders and rig animation. Keep generated images and sprite substitutes out of runtime content. Character bodies may be Morphora files, as the owner asked on 23 December 2026. Follow the [cast plan](docs/cast-plan.md). Build everything else in code.
- Separate simulation, input, rendering and save data. Give heroes, regions and quests stable IDs. Version saves and test migration, interrupted writes and repeated rewards.
- Generate tiles from world coordinates and a stable seed. Share boundaries, instance repeated details and prefetch along the route. Cancel stale work and release unused geometry, materials and textures. Test fast travel and backtracking.
- Establish a fixed route and camera set. Capture street, skyline, close-up and moving views under matched light. Compare scale, silhouette, costume, seams and shadows. Save comparison notes and repeat after fixes.
- Target 16.67 ms per frame at 1440p. Report browser, GPU, resolution, median and p95 frame time, visible stalls and memory after repeated trips. Profile first. Preserve close detail by reducing distant work. Mark untested devices explicitly.
- Keep Google Flow tracks separate from visuals. Record source, usage permission, loop points and region ID. Test mute, transitions and missing audio.

## Hand off

Use a short-lived branch. Run npm ci, npm run check and npm audit --audit-level=high. Add tests for changed behavior. Link the issue, captures, benchmark evidence and unresolved risks in the PR. Never mark a visual task complete from a successful build alone.
