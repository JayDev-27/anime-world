# Chapters II and III · Build plan

30 December 2026 · [Evidence, issue scope and baseline](fallen-gods-study.md) · [Campaign rules](campaign.md) · [Realm controls](realm-rules.md)

## Progression

1. Leave both opening investigations playable. Bind the next episode to the same traveler after the first ring. The owner's Chapter II ends with no ring in hand. Respect the existing earned Leaf reward and tell the player when the seal is breached. Record the event separately from the Konoha quest. The first entry remains a historical achievement. Its ring is unavailable, including on a return to Konoha, until the thief actually loses it. Never duplicate a ring, a rescue, a relationship or a Recall.
2. Use an explicit story URL and a versioned per-traveler continuation. Check the opening save before accepting a continuation. Preview gates, casual visits to Hidden Sand and normal Shinobi Lands trips do not create or advance story data. Continue Story and the journal must find the next checkpoint. On an interrupted write use the last valid save, keep a playable retry and label any unsaved state. Keep the two original protagonists intact and retain four power slots. Dimensional Recall is a permanent contextual action with a target check. It applies only to a sufficiently weakened visitor.
3. Stage the desert collision and introductory retreat. Gaara lives. Roam, rescue, talk to the Sand residents, investigate disturbances and open the meeting only when the player accepts. Use the actual residence, then a damaged exterior and a temporary headquarters. An opening in a three-way fight introduces Recall. Separate Crocodile's water windows, Mahito's contact, transformation and domain, and Sasori's four phases. Stop before a lethal blow. Obito takes Sasori, identities are revealed, the friends regroup and Kakashi goes with the traveler at dawn.
4. Bridge the two chapters with a playable extraction of an injured Jiraiya. Examine evidence for the three factions around the village. Fight in the flooded district and a water dome, receive Itachi's help, then defeat six separate bodies. Keep the betrayal, the mask breaking, Rin, enhanced Kamui, the portal, the escape and the rescue in the scripted order. Require the player to reach Nagato. Give warning and a retry during the collapse. Insulate, seal and weaken Enel before Recall. Leave the player free to return after the conversation with Kakashi.
5. Rehearse with both travelers, mouse and keyboard, emulated touch, narrow layouts, reduced motion, muted sound, death, reload, fast travel, free-roam visits and returns. Keep the title, episode one, unrelated maps, gates and the same four combat inputs working.

## Plan views · original connecting streets

Scale is one metre per unit with north along −Z. These are construction sketches for angles absent from the reference set. Use the actual terrain and swept third-person camera.

```text
LAND OF WIND                      X            Z
    Wind Barracks / temporary HQ +172        −617
    Kazekage Residence              0        −500
    storm court / forecourt         0        −458
    Sand Hospital                −130        −440
    Puppet Works                  +93        −318
    Caravanserai                 −108        −227
    gate                            0          49
    first collision                 0         360
```

Use existing instancing, material nodes, district doors and atlas. Allow normal shops, houses, dunes and travel during the interval before the meeting. Use the story's own event state to remove the collapsing residence, its shadow, door and original collision together. Create a lower rubble mass with matching footprint. Restore the free-roam state independently.

```text
HIDDEN RAIN · projected placements in the existing Shinobi Lands
   Z     X=98          184        220       256    278       342
   45                          spire
   70                      Akatsuki base ─ refuge ─ storm platform
  110                      Six Paths court
  140                   ┌──────────┴───────────┐
  162                   │     Pressure Hall    │
  194  rescue ──────────┴──── Pipe Street ─────┴─────── flooded works
  234                         east skywalk
  271                   service lane and public quay
  301                         south harbour
  338                         mail jetty
```

Keep the tested central artery and the two ferry steps. Road level is 4 m above datum and water at −2 m. Steps rise by at most 0.4 m. A swimmer needs a low ledge, a walker at least 1.78 m headroom and 0.32 m radius. Use continuous deck collision, open door frames, the existing water plane and real stairs in both directions. Use narrow slots, branching flues, antenna tips, corroded joint bands, wet riveted metal, hanging power cables, asymmetric roof volumes, lit occupied rooms and steam. Put the principal tower above the older pressure hall viewed from the southern approach. Use a sculptural stone-and-iron face, deeply set optics, projecting gallery and a ribbed service core. Make the inner chamber and the base of the tower accessible, with a distinct escape direction. Keep surrounding land, water, sky and local weather continuous. Add small light and motion cues without additional full-screen passes.

## Performance and acting

Use local actors at human scale. Keep playable meshes and animation ownership unchanged. Time movement, gaze, pointing, casts and stagger separately. Vary the height, joint ratios, masks, armor and identifying accessories of original figures. Separate training contacts, narrative invulnerability, hostile focus, ally assistance and scripted interruption. Use instancing for the hundred puppets, rain, displaced fragments and small repeating fittings. Retain attack visibility at the normal follow distance. Share geometry and materials, release temporary resources, and hide distant fittings by distance. Avoid rain inside major interiors.

Revisit the original port, skywalk, water, roofline, rescue chamber, control hall, storm deck and desert gate in both directions. Compare low, moving, aerial and reverse views with the baseline. Test movement and battle logic deterministically at several step rates and validate shared geometry and collision. Capture browser, GPU, draw buffer, median and p95 time, long frames and memory on repeated trips. Revisit the most expensive view. Check both GPU backends, run npm ci, the complete project check and a high-severity audit. Do not publish from this branch.
