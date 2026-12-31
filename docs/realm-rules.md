# Rules for characters and realms

These rules keep a new character or a new map from breaking what players already rely on. `npm test` checks the parts marked with a test name. The rest needs a look in the browser.

## A new playable character

| Rule | Where | Check |
| --- | --- | --- |
| Five attacks of their own: a quick one that chains on the mouse, and four powers on Q, E, Z and X | `src/shared/combat/kits.js` | `combat.test.js` |
| Each attack has a unique ID, its own icon and color, a name and a one-line note | `kits.js` | `combat.test.js` |
| Each attack has a body animation that lasts at least until the hit | `poses.js` | `combat.test.js` |
| Each attack has an effect and two existing sounds, one for the release and one for the hit | `effects.js`, `foley.js` | `combat.test.js` |
| Anything held in the hand is listed as a prop | `props.js` | `combat.test.js` |
| The character is in the roster, so the party, the portraits and the Characters page find them | `src/shared/allies.js` | `allies.test.js` |
| Research comes first. Record sources and mark what is a guess | [character-kits.md](character-kits.md) | Review |

A resident with powers follows the same rows for attacks, poses, effects and props, but is listed under `shows` in `kits.js` and never in the roster. `showing()` plays the powers without harm. `combat.test.js` and `black-clover.test.js` check both.

Alex, Anya and the nine valley fighters who use a sword carry one on the hip. Each has a blade of their own colour. Everybody else fights in their own way.

## A new realm

Ten campaign worlds and five additional exploration worlds currently share these rules. The README, world roster and directory test must agree on all fifteen. Extra map entries do not grant campaign rings.

| Rule | Shared code | Check |
| --- | --- | --- |
| The attacks work on the same keys and buttons: click, Q, E, Z and X. No other feature may use those keys while the attacks are shown. F interacts | `combat()` | `realm-rules.test.js` |
| Residents can be hit, fall, leave and come back. Call `folk.begin` right before drawing the crowd. The Infinity Castle is the one exception: nobody lives there | `bystanders()` | `realm-rules.test.js`, `bystanders.test.js` |
| On open routes, double-tap Space to fly. Hold Space to climb or C to descend. Keep the camera on the traveler through takeoff, V, free fall and landing. A map jump clears flight input | `flightGesture()`, `flightOrbit()` | `flight-gesture.test.js`, `flight-camera.test.js`, `verify-flight.mjs` |
| V changes between third and first person. No other feature may use V | `eyeView()` | `realm-rules.test.js` |
| Show one plain white control hint at bottom centre. Change it with locomotion, respect the hint preference and step aside for dialogue, maps and menus | `controlGuide()` | `realm-rules.test.js`, `verify-control-guide.mjs` |
| The round map, heading strip and party rail are in the same place | `explorer()` | `realm-rules.test.js` |
| Touch controls cover everything the keyboard can do, in landscape | `touchControls()` | `realm-rules.test.js`, `scripts/verify-mobile.mjs` |
| The mouse hides during play, and Tab, Esc or Alt shows it | `captureMouse()` | `realm-rules.test.js` |
| A traveler leaves a portal with their back to it | `emerge()` | `realm-rules.test.js`, `emerge.test.js` |
| The camera glides around corners and never jumps | `glideBoom()` | `renderer.test.js` |
| Anything that carries the camera, such as a ship or a train, is passed to `frames.screen.submit` as a subject. Otherwise it shakes | `timeline()` | Browser |
| An open dialog pauses the simulation. Closing it must not depend on the simulation running | `timeline()` | Browser |
| Jumping into water and climbing out both play an animation and only happen on Jump | `mantle.js` | Browser |

Phones play in landscape only. `rotation()` in `src/entry/touch.js` opens a dialog while a phone is upright, which pauses any realm. Do not add a way around it. `verify-mobile.mjs` checks this.

Everyone in the roster is free to play outside the story. `unlocked` in `allies.js` holds people back only while an episode plays, and `allies.test.js` checks both cases. A realm must not add locks of its own.

Every person or thing that rides on something moving goes in the list passed to `frames.screen.submit`. Anything left out of the list shakes against what carries it. `voyage.test.js` checks this for Luffy on the Merry.

Phones hold a party of two and computers a party of four. `partySize` in `allies.js` decides this once for every realm.

### Free-roam cast techniques

A player can equip an unlocked gallery fighter without changing the story bonds, party limit or retained powers. Each fighter's realm owns the attack names, binding order and special effects in its character folder. Shared combat resolves motion, timing, controls and contact. The same ally cannot stand at their resident post and occupy the active slot simultaneously.

Pass the attack to the resident strike resolver after the hit origin. Standard hits use the slot damage above. A move with `hold` reduces damage to at most 30 and pins a conscious resident for that many seconds. A restorative `mend` pulse only helps residents within reach, including someone still on the ground. It cannot summon an absent character or trigger a reward. Sparring uses the encounter's own hit rules. See `test/bystanders.test.js` and `test/field-cast.test.js`.

### Character identity

There is one playable Sasuke Uchiha, `sasuke-uchiha`. Keep the river visitor, errand, legacy parties and Bookmark saves compatible with `sasuke`. Resolve that ID at the boundary between campaign and playable characters. Both references hide the visitor while the same hero is on screen. A second outfit uses the alternate appearance within the same character.
