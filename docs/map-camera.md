# Map screen, third-person camera and settings icon

This pass follows the owner's request of 17 December 2026. It covers three things:

- an AAA open-world map screen;
- a settings button that reads as settings;
- exploration in third person, not first person.

The owner referred to reference images. None reached this session, so the map follows common open-world conventions rather than any one game's art. All shapes, icons and text are original.

## Third-person exploration

The campaign called `follow.assume(null)` when the opening ended. That left the player in first person whenever no hero form was borrowed.

`forms.js` now draws a body for the traveler in that case:
- **Body:** the original masked courier from `courier.js`, look 0, "Reed". It is a temporary stand-in. The traveler meshes for Alex and Anya stay with the collaborator.
- **Camera:** the existing third-person boom, with wall contraction and roof framing.
- **Borrowed forms:** these still replace the stand-in body.
- **Bare camera:** clean capture URLs (`?clean`) keep the old bodiless camera for matched captures.
- **Labels:** the form menu's "First person" entry is now "Traveler".

This replaces the earlier note in `arrival.md`, "Keep the first-person traveler while the collaborator owns the final mesh".

## Map screen

The map is a full-screen dialog. The painted chart fills the screen. Glass panels float over it:

| Area | Contents |
| --- | --- |
| Top left | Crest, region name and a count of marked places. |
| Top centre | Region tabs: Hidden Leaf and Ground 44. |
| Top right | Close button. |
| Left | Location index with search, category filters and a list with icons. List rows still travel on click, and Door enters. |
| Right | Pin card, shown when you select a pin: category, name, description, distance from you, region, Travel (F) and Enter. |
| Bottom right | Zoom rail with a level bar, fit-region and centre-on-you buttons, and key hints. |
| Phone | The index becomes a bottom sheet. The pin card sits above it, and the zoom rail hides while the card is open. |

**Pins**
- Waypoints are lit diamonds. Other places are teardrop pins in one of six categories, each with its own icon. The categories are defined in `src/world/naruto/maps/legend.js`.
- Pins and district labels keep a constant size on screen at every zoom.
- Southern pins draw over northern ones.

**Player marker:** a gold arrow on a dark disc, with a pulse ring and a view cone that turns with the camera.

**Map camera** (`cartography.js`):
- It fits each 608 by 288 region into the area the panels leave open.
- It zooms from 1× to 6× and keeps the view over the region.
- It supports wheel, drag and two-finger pinch.

**Chart:** stippled grass, a hatched cliff, a shaded river with a highlight, and soft building shadows. Their patterns sit in an always-rendered `#atlas-defs` SVG, so the minimap can use them while the map dialog is closed.

## Settings icon

The settings button now shows an eight-tooth gear instead of sliders.

## Captures

`docs/captures/map/`, at 1600 by 900 unless noted:
- `third.jpg`: market street in third person.
- `map-open.jpg`, `map-card.jpg`, `map-zoom.jpg` and `map-forest.jpg`.
- `map-phone.jpg`: 390 by 844.

## Tests

`test/atlas.test.js` checks:
- every place kind has a category, an icon and its own description;
- the map framing on desktop and phone;
- the map controls in the markup;
- the gear icon.

Browser checks that pass on this build: `verify-leaf`, `verify-opening`, `verify-story`, `verify-motion` and `districts`.

Script updates:
- `scripts/districts.mjs` now reads the map's view box from `#atlas-map`.
- `verify-motion` and `districts` now wait on the game's own `hidden` flag for the Jump, Leap and Drop buttons. The HUD hides those buttons with CSS unless the screen is a touch screen.

## Risks

- The stand-in body is a placeholder until the collaborator's traveler meshes arrive.
- Category descriptions are generic for each kind, not written for each place.
- Tested only in Chrome on this Mac, and with phone width emulation.
