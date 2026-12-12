# How Estate3D Studio works

This is the guided tour of the template: what happens when the page loads, how the 3D tour, dimensions, floors, map and booking work, and how to add another property.

## Page load (in order)

1. `index.html` loads `assets/css/maplibre.css` and `assets/css/main.css`, then the page body.
2. At the end of the body, scripts load in this order:
   - `assets/js/vendor/hatch-maps.js` — HatchMaps, the MapLibre-based map bundle.
   - `assets/js/vendor/map-helpers.js` — `MapHelpers`: `mountMap`, `selectPlace`, `mapsDirectionsUrl`.
   - `assets/js/vendor/three.js` — Three.js + OrbitControls.
   - `assets/js/config.js` — the `PROPERTIES` array (all property data) plus a global error handler.
   - `assets/js/map.js` — location-map functions (`renderLocation`, `selectLoc`, `mountLocMap`, `dirUrl`).
   - `assets/js/app.js` — everything else: state, formatting, the 3D engine, room panels, floor plan, stats, booking calendar, contact forms — and the boot sequence at the bottom.
3. The boot sequence paints the UI first (`renderHeader`, `renderPanel`, `renderPlan`, `renderStats`, `renderLocation`, `renderRoomStops`, `initBooking`), then starts WebGL after `load` (`bootGL` → `initGL` → `buildProperty`). If WebGL fails, an error box explains it and the rooms, dimensions, floor plan, map and booking keep working — the site never goes blank.

## The scroll tour

The page is one long formal website. The hero shows the real house photo full-screen with the brand on a translucent gradient. Scrolling proceeds through The House, the 3D tour, room-by-room sections (`#roomStops`, generated from the config), property details, floor plan, location, booking, FAQ and contact. `onScroll` in `app.js` tracks which section is in view. Nothing is hidden behind the 3D canvas — the tour is one section of a normal page, so the content is readable and indexable without JavaScript.

## The 3D dollhouse

`buildProperty()` in `app.js` builds the house procedurally from the active property's `footprint` and `rooms`:

- Each room is a rectangle (`x`, `z`, `w`, `d` in metres, from the back-left corner of the footprint). Walls are built to that rectangle with real thickness; floors get a material per room type (oak for living/bedrooms, stone for kitchen/bath, etc.).
- `furnish()` adds furniture per room type: sofas, chairs, beds, side tables, wardrobes, kitchen island, dining table, bath tubs, plants, lamps, rugs and wall art — all simple boxes/cylinders/spheres at realistic proportions, with canvas-generated wood-grain and fabric textures (`canvasTex`, `grain`).
- `buildLandscape()` adds the lawn, stepping-stone path, trees, shrubs, fence and garden so the exterior reads as a real plot, not a floating model.
- Lighting: a directional sun with soft shadows plus ambient light; materials are `MeshStandardMaterial` with roughness/metalness set per surface. No real-time global illumination — the look comes from the materials, the sun and the sky-gradient stage background.

### Camera and controls

- OrbitControls (vendored with Three.js): drag to rotate 360°, scroll/pinch to zoom, right-drag / two-finger drag to pan.
- The camera starts in an elevated, angled bird's-eye dollhouse view (`wholeHouseCam`).
- **Room selection:** clicking a room mesh (`pickRoom`, raycasting against `pickMeshes`) highlights it subtly, flies the camera to it (`flyTo` + `focusRoom`), and renders its panel (`renderPanel` + `selectRoom`). The same selection works from the room list, the floor plan and the prev/next buttons — all three call `selectRoom`.
- **Views:** Dollhouse (cutaway, roof off), Exterior (roof on, eye-level-ish orbit) and Top view (straight down, `topView`). `applyView` switches between them.
- **Floor modes:** All (both floors, second floor slightly raised in Exploded mode), Ground only, Second only (`applyFloorMode`, `buildFloor`). The floor selector, the floor-plan segment and the room panel stay in sync through `state.floorMode`.
- **Reduced motion:** if the visitor prefers reduced motion, camera fly-to animations are skipped and the camera jumps straight to the target.
- **Disposal:** `disposeGroup` disposes geometries/materials when a property is rebuilt (e.g. switching from the house to the condo sample), so switching properties does not leak GPU memory.

## Dimensions

Dimension lines are drawn in 3D (`drawDimensions`) from the selected room's actual `w` and `d`:

- One thin line along the width, one along the length, with small endpoint markers and a small label each.
- Labels come from `fmtLen` / `fmtArea`: metric by default (`6.00 m`, `24.00 m²`), cycling m → cm → ft with the Units button (`fmtLen` converts to cm or feet, `fmtArea` to ft²).
- Area is always `roomArea(r) = r.w * r.d` — computed, never typed in. The same function feeds the room panel, the floor plan and the details stats, so the three can never disagree.
- The Dimensions button toggles the lines off for a clean view.

## Floor plan

`renderPlan()` draws an SVG plan from the same `rooms` array: one rectangle per room, labelled, with width × length; baths are marked. Clicking a room on the plan calls `selectRoom` and flies the 3D camera to it. The plan floor segment (`buildFloorSeg`) switches between Ground and Second floor. Because plan and model share the config, the plan and the dollhouse always agree.

## Location map

`renderLocation()` (map.js) builds the landmark cards (markers 1–8) from the active property's `landmarks`. Marker 1 is the house itself ("you are here", `coords` in the config). `selectLoc(i)` highlights a card and calls `mountLocMap()`, which mounts the MapLibre map (via `MapHelpers.mountMap`) centred on the house with numbered pins and a dashed route line to the selected place. `dirUrl(dest, mode)` builds a Google Maps Directions URL from the house to the destination (driving / walking). Distances and times (`driveKm`, `driveMin`, `walkMin`) are stored per landmark in the config — they are road distances checked on 12 Dec 2026, not straight-line distances, and the page says traffic varies. If the interactive map cannot load, `fallback()` shows the stored static map image (`assets/images/map-fallback.png`) instead.

## Booking calendar

`initBooking()` + `renderCalendar()` build a month calendar: past dates are disabled/struck through, future dates are selectable, and `BK_TIMES` offers viewing-time slots (9:00 AM – 4:00 PM). `renderBookSummary()` shows the chosen date/time; `bkDetails()` collects name/phone/email/type/message. Confirming opens the visitor's email app with a pre-filled message (`openMail`, `mailto:`), and "Add to Calendar (.ics)" downloads an `.ics` file (`bkText`). No data leaves the browser until the visitor presses send in their own mail app, and nothing is stored on a server. See `DATABASE.md` for the optional localStorage / backend upgrade path.

## Contact form

Same pattern as booking: the form builds a `mailto:` message and opens the visitor's email app. The note under the form says so plainly.

## How photos are used

Photos are plain files in `assets/images/`, referenced by path in `config.js` (`exteriorPhoto` for the hero, `photo` per room). The hero `<img>` in `index.html` uses `assets/images/casa-exterior.jpg`. The map fallback is `assets/images/map-fallback.png`. To use real photos, replace the files (same filenames) or update the paths — see `DESIGN.md` for sizes and formats.

## Adding a property

Edit **only** `assets/js/config.js`. Copy one whole object from the `PROPERTIES` array and change it:

```js
{
  id: "my-villa", name: "My Villa", type: "Villa for sale",
  tagline: "One line that sells it.",
  location: "Street, Barangay, City",
  coords: { lat: 10.00000, lng: 122.00000 },
  landmarks: [
    { name: "Nearest Mall", cat: "Mall", note: "Why it matters.",
      lat: 10.00100, lng: 122.00100, dir: "north",
      driveKm: 1.2, driveMin: 4, walkMin: 15 },
    // … up to 7 landmarks; marker 1 is always the house itself
  ],
  price: 7500000, rent: null, currency: "PHP", lotArea: 200,
  bedrooms: 3, bathrooms: 2, parking: 1,
  footprint: { w: 10, d: 8 },
  exteriorPhoto: "assets/images/my-villa-exterior.jpg",
  description: "Two or three sentences about the property.",
  floors: [{ id: "ground", label: "Ground floor" }, { id: "second", label: "Second floor" }],
  rooms: [
    { id: "living", name: "Living Room", floor: "ground", type: "living",
      x: 0, z: 3.8, w: 4.8, d: 4.2, photo: "assets/images/my-living.jpg",
      description: "One or two sentences.",
      features: ["Feature one", "Feature two"] },
    // … one object per room. x,z = metres from the back-left corner.
    // w = width (left-right), d = length (front-back). Areas are computed.
  ]
}
```

Then add the property to the in-page property switcher (it is rendered from `PROPERTIES` automatically — see `renderHeader` in `app.js`). The 3D model, floor plan, stats, room panels, dimension lines, map and booking all rebuild from that object. If the property has one floor, give it one entry in `floors` and put all rooms on it; if it is a condo, use `type: "Condo unit for sale"` and a single floor like the Lacson Sky sample.

### Replacing the procedural house with a Blender model

The procedural builder is the default because it guarantees the model always matches the config. To use a real Blender model instead: export it as `.glb` (Draco-compressed, textures ≤ 2048 px), put it in `assets/models/`, load it with `THREE.GLTFLoader` in `buildProperty()`, and name one mesh per room `room_<id>` (matching the room `id` in `config.js`) so clicking still selects rooms, plus a mesh named `roof` if the Exterior view should hide it. Keep the room rectangles in `config.js` — the floor plan, panels and dimension lines still use them.
