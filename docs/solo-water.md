# Realm 07 · Han and offshore swimming

[Issue 65](https://github.com/JayDev-27/anime-world/issues/65) covers return trips and matched camera checks. This correction concerns the existing free-roam map only. The [Jeju coastline study](realm-07.md) and [shore and aerial studies](solo-depth.md) establish the green ledges and turquoise water. The owner reported whitening near a border. A code inspection identified two ways this could happen here. The transparent plane admitted up to 24% of the bright daytime sky beyond the finite terrain. A sharp change of weather region could also turn distant sea spray into snow across a single step.

## Build plan

Keep the existing world-space waves, Fresnel response, lighting, fog and station cutout. Fade transmission as the sightline through water approaches the edge of the submerged mesh. Compute the hit on the flat bottom at Y −4 from the water surface at Y −0.68, accounting for the camera's low height when swimming. Preserve full shallow-water detail on the Han and near the banks. Attenuate weather particles offshore before their preset changes. Keep the 4 m terrain grid, floor interpolation, bridge clearance and swimming depth unchanged. No new draws or textures.

| Centre X, Z (m) | Mesh half-width (m) | Outward swim |
| --- | ---: | --- |
| Seoul 0, 0 | 228 | X 218 to 242 at Z 110 |
| Dungeon −600, 0 | 196 | X −786 to −860 |
| Snowfield 600, 0 | 216 | X 806 to 860 |
| Castle 0, −600 | 208 | Z −798 to −860 |
| Jeju 0, 600 | 216 | Z 806 to 860 |

Reverse each path. Check side and corner crossings, water level, paddle state and return position with the shared motion controller. Compare a low view facing outward, a low view facing the island, and a high downward view. Repeat at day and night in each graphics mode. Check the weather transition at X 300, Z 0 and confirm no white flakes beyond the snowfield. Check the river beneath the span at X 0, Z 110 and the dry underground station at X 22, Z −114. Browser captures and frame timings belong to the integrated pass.

## Shared ocean check

Eternal Rest uses the common province mesh. Its visible ocean fades over the outer 64 m of a 512 m half-width mesh. At sea level −2 and a camera 0.36 m above it, even a surface point only 4 m ahead projects nearly 89 m farther on a −10 m bottom. Extend the existing fade through this ray footprint, using the terrain's lowest elevation to include deeper island settings. Preserve raised canal and pool rendering. Swim from 470 to 530 on each axis and back, crossing both the atlas and the geometry edge. Check the same route on a diagonal.

## CPU verification

All 113 tests passed with `node --test test/solo-*.test.js test/*outer.test.js test/province*.test.js`. Scoped ESLint passed. Forty side and corner swims across the five main seabeds and sixteen more in Eternal Rest and the outer islands maintained swimming state and height and returned to their starting positions. The shared material graph includes the measured bed depth and opaque cutoff only on the ocean. The climate check confirms neutral fog and absent local particles at the Seoul and snowfield transition by day and night. These CPU checks do not verify the final pixel color, shader compilation on a device, frame time or memory.
