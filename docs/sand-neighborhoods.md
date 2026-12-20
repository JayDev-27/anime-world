# Neighborhood pass
The eight district groups now have 32 walk-in ground floors. Ten gate market addresses and the Records Office bring the original inventory to 43. See the [new locations](sand-districts.md). Roof structures and upper stories are exterior massing. The circulation plan is an original extension of the basin study.

| Main destination | Workshop | Home | Supplier |
|---|---|---|---|
| Wind Clinic | Apothecary | Healers’ House | Herb Exchange |
| Shinobi HQ | Signal Office | Guard Quarters | Armour Store |
| Puppet Works | Joint Foundry | Carvers’ House | Timber Yard |
| Academy | Reading Room | Student Lodge | Scroll Press |
| Training Hall | Practice Ring | Team House | Target Maker |
| Dune Inn | Tea Kitchen | Guest House | Bread Oven |
| Caravan Depot | Pack Station | Caravan House | Water Merchant |
| Weavers’ Court | Dye Room | Loom House | Cloth Market |

M then D opens all district addresses. Click an address or its building on the map. The eight original keyboard shortcuts stay in place. Walk round to the back of Guest House, Healers’ House, Loom House or Student Lodge for a two-flight staircase with a landing facing the rim. These routes are also tested in reverse.

## Roof regression
[Before](captures/sand/old-block-0.jpg) and [after](captures/sand/block-0.jpg) at the same close angle show the overlapping triangles disappearing. The old drum and its cornice ended at the same height. The deck is now the only top surface. The underside of the old sphere also projected down into the rooms. The new upper hemisphere has a separate collar and finial, no hidden chimney, and fixed segments. The seat, main rotunda and drum keep their outlines independently of prop detail. [Medium](captures/sand/block-1.jpg) and [distant](captures/sand/block-2.jpg) views cover the detail switch. Reproduce in drone mode with Shift and 0, 1 or 2. Shift and 3 through 9 select district inspections.

## Daily life
One local day lasts six minutes of active simulation. J advances to the midpoint of the next period. L previews dusk, night and morning. Time skips intentionally reposition residents. Each district has seven scheduled residents. Six leave home, work, visit or carry supplies and return, while one guard patrols even at night. Residents at rest are omitted from rendering. The district vendor walks around the desk before the shop opens and stops trading during a storm. Mission contacts remain available. Scheduled residents share instanced costumes with vertex-driven arm and leg motion. The older market and courier cast retain simpler poses and paths.

Test every tenth of a second with the Sand tests. The 56 daily schedules include 201,600 sampled positions and transitions. These checks cover terrain, wall and furniture bounds and continuity at shift changes. They do not guarantee avoidance between two moving people. The browser test exercises the atlas and the actual entry and exit controls. Scheduled footsteps, room names and domestic arrangements are original.

## Ground floor activities
Use P in a furnished room to begin the listed exercise or rest at home. Match the shown X, B and Z sequence in nine seconds. Incorrect inputs, timeout and leaving the room end that attempt. The first successful attempt at each address awards one local coin. Later attempts are practice. Activity completion lives in the Sand dispatch record and does not affect the Leaf ring. These are short input drills, with no separate minigame physics.

The [merchant counter in the afternoon](captures/sand/merchant.jpg) and [same counter after hours](captures/sand/after-hours.jpg) demonstrate the schedule. The eight satellite vendors share the date trade. More varied stock and a shopping interface remain open. The [district inspection script](../scripts/sand-neighborhoods.mjs) visits all 34 new entries, returns to the street, restores a checkpoint and checks trading. The [unit tests](../test/sand.test.js) check the entry sweep, stair ascent and descent, timed tasks, repeated rewards, schedule continuity and elevation. Run the [matched roof inspection](../scripts/sand-blocks.mjs) using node scripts/sand-blocks.mjs while Vite serves port 5194. The archived before images came from the earlier geometry.
