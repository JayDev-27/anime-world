# Release roadmap

### [01 · Project foundation](https://github.com/JayDev-27/anime-world/milestone/1)

Establish a reproducible browser build and a traceable reference workflow.

### Tasks
- [ ] Run the starter on a clean Node 24 checkout and record the browser and GPU.
- [ ] Create a reference register for the first village with source links, scale estimates and unresolved details.

### Acceptance
- [ ] Confirm CI passes and another contributor can reproduce the build from the README.

### [02 · Rendering and profiling](https://github.com/JayDev-27/anime-world/milestone/2)

Set a baseline for realistic daylight and anime silhouettes on PC and Mac.

### Tasks
- [ ] Build a fixed camera route with foliage, water, roofs and moving shadows.
- [ ] Measure CPU and GPU frame times at 2560 × 1440 and compare material and shadow settings.

### Acceptance
- [ ] Attach captures and frame-time percentiles from both platforms against the 16.67 ms budget.

### [03 · Terrain and streaming](https://github.com/JayDev-27/anime-world/milestone/3)

Connect a river valley, forest and ridge without a loading screen.

### Tasks
- [ ] Draft a scale map using landmark positions and mark inferred distances.
- [ ] Implement deterministic terrain tiles, shared edges, distance-based detail, prefetch and resource disposal.

### Acceptance
- [ ] Cross seams at sprint speed and repeat the route ten times to check cracks, stalls and memory growth.

### [04 · First village](https://github.com/JayDev-27/anime-world/milestone/4)

Make a lived-in capital with recognizable districts and accessible interiors.

### Tasks
- [ ] Plan sightlines between the market, training ground, river and residential rooftops.
- [ ] Build modular tiled roofs, woodwork, paths, interiors and colliders with procedural variation.

### Acceptance
- [ ] Walk streets and rooftops at noon and dusk and review scale, collision and repeated patterns.

### [05 · Original heroes](https://github.com/JayDev-27/anime-world/milestone/5)

Give the player two distinct original heroes with a shared animation system.

### Tasks
- [ ] Define silhouettes, proportions, costume studies and stable hero IDs.
- [ ] Build procedural meshes, rigs, facial controls and idle, run and landing transitions.

### Acceptance
- [ ] Compare front, side and close-up views and test both rigs for clipping during transitions.

### [06 · Traversal and discovery](https://github.com/JayDev-27/anime-world/milestone/6)

Make the trip from village to forest a playable exploration challenge.

### Tasks
- [ ] Implement third-person camera, remappable movement, jumps and climbing.
- [ ] Add a rooftop route, river crossing, hidden shrine and environmental puzzle.

### Acceptance
- [ ] Complete both ground and roof routes and test safe recovery from falls and reloads.

### [07 · Action RPG combat](https://github.com/JayDev-27/anime-world/milestone/7)

Turn a training encounter into a readable boss challenge.

### Tasks
- [ ] Define ability costs, cooldowns, hit reactions and progression for both heroes.
- [ ] Implement opponent states, telegraphed attacks, dodging and a multi-phase boss.

### Acceptance
- [ ] Test victory, defeat, retry and reward rules with each hero and verify rewards cannot duplicate.

### [08 · Village life and quests](https://github.com/JayDev-27/anime-world/milestone/8)

Connect daily routines and relationships to the first hero unlock.

### Tasks
- [ ] Schedule residents, dialogue, training and relationship changes across a day.
- [ ] Build a quest from a village request through exploration and combat to recruitment.

### Acceptance
- [ ] Save and reload at each quest step and verify the second hero unlocks exactly once.

### [09 · Nation and soundtrack](https://github.com/JayDev-27/anime-world/milestone/9)

Complete the first forest nation and prepare a roster that can travel later.

### Tasks
- [ ] Inventory all planned settlements, routes and landmarks and close gaps in the regional map.
- [ ] Connect villages with quests and integrate cleared Google Flow music with region transitions and a mute control.

### Acceptance
- [ ] Travel end to end, switch heroes and reload offline save data to verify roster continuity and audio recovery.

### [10 · Release and performance](https://github.com/JayDev-27/anime-world/milestone/10)

Ship a stable single-player nation after a measured release rehearsal.

### Tasks
- [ ] Run the full quest path and profile dense districts and long journeys on high-end PC and Mac.
- [ ] Verify the staged Cloudflare build, cold loads, cache refresh, save migration and rollback.

### Acceptance
- [ ] Publish benchmark results, known issues and release notes after visual review and a successful rollback drill.
