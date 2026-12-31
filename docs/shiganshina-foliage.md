# Shiganshina foliage · #66

Follow the [district study and camera route](realm-10.md) and the owner's supplied Black Clover [branch geometry](../src/world/black-clover/maps/trees.js) and [leaf patterns](../src/world/black-clover/maps/leafage.js). This is a material and crown revision. The same garden, road, stream cell and trunk coordinates remain authoritative.

At one metre per unit keep 5–10 m garden trees, the tapered roadside firs and the 96 m grove cells. Fit folded sprays around the existing twig endpoints, retaining crown dimensions, ground shadows, bark, collisions, wind and track removal. Use broad leaves for ivy and shrubs, conifer needles for the firs, and the rounded Clover clusters for broadleaf silhouettes. Keep individual light, hue and cutout coverage through the mip chain. Preserve the existing 30–89 m quality thresholds and 956 m far limit.

Check garden shrubs and wall ivy at walking height, exit the gate at (0, 154), pass the first roadside trees around Z 178 and fly over the grove boundary at Z 768. Reverse the route and check contact, crown density and silhouette changes from the parapet at Y 50. Test the folded geometry, opacity, needle detail and repeatability in Node. Measure frame time and inspect motion in the integrated browser run.

## Local checks

All 19 focused tests passed and scoped ESLint passed. A Node probe with canvas drawing stubbed placed 100 trees at 12 m, 80 m and 12 m at quality 2. All four species returned with identical counts. Broadleaf models now have 3,706 triangles including bark, up from 3,368. Firs have 6,266, up from 5,752. Distant trees retain two triangles apiece and the existing draw batches. The texture mip levels from 512 to 8 pixels retain 33.5% to 32.8% broadleaf coverage and 30.2% to 29.7% needle coverage. First atlas generation and conversion took about 299 ms in a standalone Node run. This excludes browser drawing and GPU costs. Visual transitions, shadows, frame timings and memory need browser verification.
