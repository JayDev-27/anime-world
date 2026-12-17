# Realm 02 · Water Seven and the sea railway

[Expansion #58](https://github.com/JayDev-27/anime-world/issues/58) · 18 December 2026 · Free-roam study before the storm. The original sailing proposal gives way to the owner's railway route. Keep the campaign save and realm-2 reward untouched.

## Reference register

Consulted 18 December 2026. Episode listings establish story context. Secondary imagery is indexed by subject and caption, with uncertain artwork credits and no surveyed dimensions. No reference image becomes a game texture.

| Source and credit | View and use | Limits |
| --- | --- | --- |
| [Episode 229](https://one-piece.com/anime/229/) · ONE PIECE.com, 17 April 2005 | Sea approach, steam railway between islands | No route length |
| [Episode 230](https://one-piece.com/anime/230/index.html) · ONE PIECE.com, 24 April 2005 | Waterborne city access and shipbuilding | District spacing uncertain |
| [Episode 252](https://one-piece.com/anime/252/index.html) · ONE PIECE.com, 4 December 2005 | Departure to Enies Lobby | Our clear daylight return service is an adaptation |
| [Water 7 panorama](https://poggers.com/blogs/anime/one-piece-water-7-saga-summary-recap-review) · Poggers, artist/date unverified | Concentric stone walls, tiled roofs, fountain crown | Height ratios estimated |
| [Canal](https://gamek.vn/bo-sung-kien-thuc-30-dia-danh-trong-one-piece-ton-tai-that-ngoai-doi-viet-nam-cung-co-ten-20171117154120854.chn) · GameK, 2017 | Canal-level light masonry, arch and domes | Not a continuous street survey |
| [Steam engine](https://opwiki.org/wiki?filetimestamp=20111204164633&title=Datei%3APuffingTom.png) · OPwiki, 2011 revision | Green engine, smoke, low sea rails | Original vehicle proportions |
| [Blue Station](https://www.grandlinearchives.com/locations/enies-lobby) · Grand Line Archives, date unknown | Station naming and route | Secondary account |
| [Gate approach](https://gear5world.com/en/blogs/one-piece-actualites-tops-analyses/10-raisons-de-regarder-one-piece) · Gear5World, date unknown | White and green judicial gateway, flags and gold trim | Landing only in this build |

## Concept plan · estimates in metres

North is negative Z. These are invented connecting angles and coordinates for continuous traversal.

```
          crown (0,−116)      spillways
      Dock 1    |  canal  |    residences
                + bridges +
     western quay         market             gate (760,14)
          main walk (0,84)                    causeway
         Blue Station (40,90) ==== ocean ==== landing (760,90)
```

Use terraced cylindrical retaining walls, bands of shops, tile pitches, inset joinery and striped canvas, with a shared stone paving surface, animated water, spray and brass-trimmed ironwork. Walkable quays meet bridges at the same height. Keep building, water and track limits in the route model. Board only from a platform. Check dock to station, both directions, return after reload, touch and keyboard views, 1440p skyline, street, locomotive and landing. The upper city and judicial interior remain later districts. No hero or ring changes.

## First playable district · 18 December 2026

[Canal](captures/water-seven/start.jpg) · [Panorama](captures/water-seven/panorama.jpg) · [Platform](captures/water-seven/platform.jpg) · [Sea crossing](captures/water-seven/ride1.jpg) · [Arrival](captures/water-seven/arrival1.jpg) · [Gate](captures/water-seven/gate.jpg) · [Portrait](captures/water-seven/mobile.jpg)

Launch with `?realm=water-seven`. Drag or use arrow keys to look, WASD to walk, Shift to run, Space to jump. Cross the first bridge east, turn south and follow the waterfront to Blue Station. The Destinations menu also moves directly to any local stop. Press E or tap to board. The 720 m crossing takes 27 simulation seconds. The current tab remembers the last completed arrival, including on reload during a crossing. Closing the tab ends this separate trip.

For a repeat check run `npm run build`, serve with `npx vite preview --port 5219` and run `SEA=http://localhost:5219/ node scripts/verify-sea.mjs`. Set CAPTURE_DIR to save previews. The keyboard test walks from the canal to the train, checks both directions, reloads at the judicial pier, walks toward the gate and uses local travel. Unit tests cover pier edges, bridge height, furniture and crossings.

Chrome 159.0.8154.107 on Apple M2, default settings, 1280 × 720 at device scale 2. The 90-frame samples at the canal and during each ride all measured 16.7 ms median, 16.7 ms p95 and 16.8 ms peak. No sampled interval exceeded 100 ms. JS heap samples were 15, 18 and 15 MiB, with a reload between trips. These short samples do not cover every frame or sustained memory use. Portrait used an emulated viewport. Windows and physical phones remain untested.

The route uses a first-person camera and a roof view during rail travel. Only the lower canal, quays and station are open in Water Seven. Dock One is a facade. Enies Lobby ends at the approach gate. Upper districts, interiors, NPCs, missions, ring rewards and campaign travel remain open. No external models, captures or new music are loaded by the region.
