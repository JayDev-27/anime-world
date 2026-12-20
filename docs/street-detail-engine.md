# Street detail • [district traversal #46](https://github.com/JayDev-27/anime-world/issues/46)

Keep all 433 signed-off footprints. Start at (0,22), check the gate at Z 49 and the crown at (0,−562). Compare 1.65 m street and 330 m drone views. Protect the 2.8 m doors, rear stairs, service walks and bridge landings. Test seeded repeats, interaction state, blocked steps, paging and GPU cleanup.

| System | Existing implementation | Extension |
|---|---|---|
| Props | Three geometry kit | shared instanced clusters |
| Attachments | capital and hall shells | local wall frames |
| Routines | ward and service routes | reserve work positions |
| Ground | basin lanes | threshold wear |
| Interaction | E and dispatch | proximity and inspection |
| Streaming | room stream | independent street cells |
| Lighting | weather sky | lanterns |
| Audio | wind | local work sounds |

The realm adapter reads the current lot radius and yaw, including reversed storefront counters and flat connected roofs. The shared engine in src/world/streetDetail takes a height sampler, clearance predicate and category policy. A slot key combines the existing lot ID and role. Rejected slots never move later lots. The 5 m collision grid is independent of rendering. Each solid must pass four additional terrain samples, an overlap check, route reservations and entry tests. Wall fittings, roof trim and sand patches carry no new collision. Existing walkable roofs and stair treads retain their collision.

The renderer queries 32 m chunks when the camera crosses a 6 m horizontal or 8 m vertical cell or an activity band changes. Fine detail falls away at 35 m, fittings at 80 m and large clusters at 145 m. Buffers double on demand and remain pooled across jumps. Replacement buffers are disposed and teardown releases the root, geometries and materials. Local shaders use the weather clock for fabric, wind-blown foliage and hanging tags. Joint motion and circling birds have separate pivots. No shadow-casting point lights are added.

Use the drone bracket keys for 25 repeatable angles. Run node scripts/sand-streets.mjs with before, slice or after against port 5194. The baseline bypasses street rendering and activity assignments on the same map. See [results](sand-phase-3-review.md).
