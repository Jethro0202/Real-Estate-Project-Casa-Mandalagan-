# Components

Every component in the template, where it lives, and what it does. If you change a component, check the "depends on" column first.

## Page structure — `index.html`

| Component | Element / id | What it does | Depends on |
|---|---|---|---|
| Top navigation | `header.site-nav` `#siteNav` | Brand (house SVG + name), links to The House / 3D Tour / Rooms / Floor Plan / Location / Contact Us, Call Now, Book Now, mobile menu button `#menuBtn` | `main.css` |
| Hero | `section.hero` `#home` | Full-screen house photo (`assets/images/casa-exterior.jpg`), translucent gradient veil, headline, lede, price, Book a Viewing / Walk Through / Call Now, stats strip (beds, baths, floor/lot area, parking, floors) | `config.js` (price, stats are rendered from the active property) |
| The House | `section#house` | Intro copy, highlight list, private-viewing agent card with Book / Call / Contact | `config.js` (address, viewing hours) |
| 3D tour header | `div#tour` | Kicker + heading + instructions for the tour | — |
| 3D stage | `div.stage` `#stage`, `#gl` | The WebGL canvas container. `#gl` is where Three.js mounts. Includes stage title (`#stageLoc`, `#stageName`, `#stageTag`), drag hint, error box `#errBox` | `app.js` (`initGL`, `buildProperty`) |
| Tour controls | `div.controls` `#controls` | View segment `#viewSeg` (Dollhouse / Exterior / Top), floor segment `#floorSeg` (built by `buildFloorSeg`), units button `#unitBtn`, dimensions toggle `#dimBtn`, reset `#resetBtn` | `app.js` (`applyView`, `applyFloorMode`) |
| Room panel | `aside.panel` `#panel` | Selected room: photo, name, description, width/length/area, floor, features, prev/next room | `app.js` (`renderPanel`, `selectRoom`) |
| Room-by-room | `div#roomStops` | One section per room, generated from the config: photo, description, true dimensions | `app.js` (`renderRoomStops`) |
| Property details | `section#details` `#detailsTitle`, `#detailsSub`, `#statRow` | Stats computed from the config (total area, rooms, floors) | `app.js` (`renderStats`, `totalArea`) |
| Floor plan | `section#plan`, `#planSeg`, `#planBox` | SVG plan drawn from the config; click a room to fly the camera to it | `app.js` (`renderPlan`) |
| Location | `section#location`, `#locSub`, `#realMap`, `#mapFallback`, `#locCards`, `#routeInfo` | Interactive map, numbered landmark cards 1–8, route info (km, drive/walk minutes, Directions links) | `map.js`, `config.js` (`landmarks`) |
| Booking | `section#book` | Calendar (`#calPrev`, `#calTitle`, `#calNext`, `#calGrid`), time slots `#slotRow`, summary `#bookSummary`, form `#bkName/#bkPhone/#bkEmail/#bkType/#bkMsg`, Confirm by Email `#bkEmailBtn`, `.ics` `#bkIcsBtn`, Call Now | `app.js` (`initBooking`, `renderCalendar`) |
| FAQ | `section.faq` `#faq` | Five `<details>` questions (price, size, location, booking, video tour) — also the source of the FAQPage JSON-LD | `index.html` head (JSON-LD must match) |
| Contact | `section#contact` | Address + call/email/hours card, contact form (`#ctName/#ctPhone/#ctTopic/#ctMsg`, `#ctSendBtn`) | — (mailto only) |
| CTA band | `div.cta-band` | "See it in person." + Book / Call / Contact | — |
| Footer | `footer.site-footer` | Explore / Book & Contact / Visit columns, sample-placeholder notice, `#footNote` | `app.js` (footnote) |
| Mobile bar | `nav.mobile-bar` | Sticky Call Now / Book Now / Contact Us on small screens | `main.css` |

## JavaScript — `assets/js/`

| File | Contents | Key functions |
|---|---|---|
| `config.js` | Global error handler, `REDUCED` (prefers-reduced-motion), `PROPERTIES` array (Casa Mandalagan + Lacson Sky Residence). **This is the file to edit for a new property.** | — (data only) |
| `map.js` | Location map | `renderLocation()` (cards), `selectLoc(i)` (pick a landmark), `mountLocMap()` (mount MapLibre map + pins + route), `dirUrl(dest, mode)` (Google Maps Directions URL), nested `fallback()` (static map image) |
| `app.js` | Everything else | Formatting: `fmtLen`, `fmtArea`, `fmtMoney`, `roomArea`, `totalArea`, `floorLabel`, `$`, `esc`. 3D: `initGL`, `resize`, `animate`, `flyTo`, `roomCenter`, `floorY`, `buildWalls`, `buildFloor`, `buildShell`, `buildLandscape`, `tree`, `buildProperty`, `disposeGroup`, `labelSprite`, `drawDimensions`, `applyFloorMode`, `wholeHouseCam`, `applyView`, `topView`, `focusRoom`, `pickRoom`. Materials/furniture: `canvasTex`, `grain`, `std`, `floorMat`, `box`, `cyl`, `sph`, `furnish`, `rug`, `plant`, `lampStand`, `sofa`, `chair`, `bed`, `sideTable`, `wardrobe`, `art`. UI: `roomsListHTML`, `renderPanel`, `selectRoom`, `renderPlan`, `go`, `renderStats`, `renderHeader`, `buildFloorSeg`, `renderRoomStops`, `onScroll`. Booking: `bkMonthDate`, `bkDateLabel`, `renderCalendar`, `bkDetails`, `renderBookSummary`, `openMail`, `bkReady`, `bkText`, `initBooking`. Boot: `bootGL` |
| `vendor/three.js` | Three.js + OrbitControls (vendored). Do not edit; replace the whole file to upgrade. | `THREE.*`, `OrbitControls` |
| `vendor/hatch-maps.js` | HatchMaps — MapLibre-based map bundle (vendored). Do not edit. | `HatchMaps.mountMap` |
| `vendor/map-helpers.js` | Map helpers (vendored). | `MapHelpers.mountMap`, `MapHelpers.selectPlace`, `MapHelpers.mapsDirectionsUrl` |

## CSS — `assets/css/`

| File | Contents |
|---|---|
| `main.css` | All site styles and design tokens (`:root` variables, light + dark colour schemes, nav, hero, stage, controls, panel, plan, location, booking, FAQ, contact, footer, mobile bar, responsive breakpoints, reduced-motion rules) |
| `maplibre.css` | Vendored MapLibre stylesheet (map controls, markers, popups). Do not edit; replace with the matching version if you upgrade the map bundle. |

## Images — `assets/images/`

| File | Used by |
|---|---|
| `casa-exterior.jpg` (915 KB) | Hero background, Open Graph / Twitter image, JSON-LD image |
| `room-living.webp`, `room-kitchen.jpg`, `room-foyer.jpg`, `room-guest.jpg`, `room-bath-gf.jpg`, `room-primary.jpg`, `room-bed2.webp`, `room-study.webp`, `room-ensuite.jpg`, `room-bath-2f.jpg` | Room photos in the 3D panel, room-by-room sections and floor-plan tooltips. The condo sample reuses these files (see `config.js` note). |
| `map-fallback.png` (297 KB) | Static map shown if the interactive map cannot load |
| `favicon.svg` | Browser tab / bookmark icon |

## SEO / infrastructure files

| File | Purpose |
|---|---|
| `robots.txt` | Allows all crawlers; points to the sitemap |
| `sitemap.xml` | Home page (priority 1.0) + 404 page (0.1) |
| `404.html` | Professional 404: brand nav, search box filtering site links, room links with dimensions |
| `.nojekyll` | Tells GitHub Pages to serve files as-is (no Jekyll processing) |
| `.github/workflows/pages.yml` | GitHub Actions deploy to Pages on push to `main` |
| `.gitignore` | Ignores OS files, `node_modules`, logs, `.env` files |
| `package.json` | `npm run dev` (local preview) and `npm run check` (Node syntax check). No dependencies, no build step. |
