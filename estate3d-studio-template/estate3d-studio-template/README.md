# Real-Estate-Project-Casa-Mandalagan — Estate3D Studio

> **Estate3D Studio** — a reusable, interactive 3D dollhouse website for selling or renting a house, condo, apartment or villa. One property config file re-skins the whole site: place, rooms, photos, price, floor plan, map and booking.

**Live site:** https://jethro0202.github.io/Real-Estate-Project-Casa-Mandalagan/
**Repo:** https://github.com/Jethro0202/Real-Estate-Project-Casa-Mandalagan

**Sample property in this repo:** Casa Mandalagan — a two-storey, 3-bedroom house on Tapulanga Street, Brgy. Mandalagan, Bacolod City 6100, Philippines (pin 10.68920° N, 122.96106° E), behind Robinsons Place Bacolod.

| Fact | Value |
|---|---|
| Price | **₱8,450,000** for sale, or **₱45,000 / month** rent |
| Floor area | 160 m² over 2 floors (10 m × 8 m footprint) |
| Lot area | 240 m² |
| Bedrooms / Bathrooms | 3 / 3 |
| Rooms | 10 (5 per floor) |
| Parking | 2 |
| Viewings | Daily, 9:00 AM – 4:00 PM |

> ⚠️ **Sample listing — placeholders.** The phone number (+63 917 123 4567), email (hello@casa-mandalagan.example), price and room photos in this repo are **sample placeholders**. Replace them in `assets/js/config.js` (and the contact links in `index.html`) with the seller's real details before publishing. The location, coordinates and landmark distances are real; the listing itself is a demonstration.

---

## What it is

A formal, single-page property website — not a portfolio. It opens with the real house photo full-screen, brand and headline on a translucent gradient so the whole house stays visible, then scrolls through the house room by room:

1. **Hero** — house photo, name, price, Book a Viewing / Walk Through the House / Call Now, key stats.
2. **The House** — introduction, highlights, private-viewing card.
3. **Interactive 3D Tour** — the dollhouse (see below).
4. **Room by Room** — every room with its photograph, description and true dimensions.
5. **Property details** — stats computed from the config.
6. **Floor plan** — drawn live from the same room configuration as the 3D model.
7. **Location** — real map with the exact house pin and routes to nearby places.
8. **Book a Viewing** — calendar, viewing times, email confirmation, `.ics` download.
9. **FAQ, Contact Us, footer** — plus a mobile Call / Book / Contact bar.

A second property is included as proof of reuse: **Lacson Sky Residence**, a 2-bedroom condo on Lacson Street (₱4,900,000). Switch properties from the selector in the 3D tour — the whole site re-skins from the same engine.

## Features

- **Real 3D dollhouse** (Three.js + OrbitControls, procedural model built to the configured measurements): drag to rotate 360°, scroll/pinch to zoom, pan, click any room in the model, floor plan or list to fly the camera to it.
- **Room dimensions that are true**: thin dimension lines aligned to the actual room geometry, units cycle m → cm → ft, areas are computed from width × length (never hardcoded), with a dimensions on/off toggle.
- **Floor switching**: All / Exploded / Ground / Second floor, plus Dollhouse / Exterior / Top views.
- **Room panels**: photo, description, width, length, floor area, floor, features — and prev/next room navigation.
- **Location map** (MapLibre): marker 1 is the exact house pin ("you are here"); markers 2–8 are nearby places. Clicking one draws the route from the house and shows road distance, drive minutes and walk minutes, with Google Maps Directions links. Clicking 1 / "Back to the house" returns to the original location.
- **Booking calendar**: past dates disabled, viewing-time slots, email confirmation via the visitor's mail app, `.ics` calendar download.
- **SEO**: full meta, Open Graph + Twitter cards, canonical URL, `robots.txt`, `sitemap.xml`, and JSON-LD (`RealEstateListing` + `House` + `BreadcrumbList` + `FAQPage`).
- **Professional 404** (`404.html`): on-brand, with a search box that filters site links and room links.
- **Responsive + accessible**: mobile layout and sticky Call/Book/Contact bar, reduced-motion support, WebGL fallback message (rooms, dimensions and floor plan keep working without WebGL).

### Rooms — Casa Mandalagan (areas computed from width × length)

| Room | Floor | Width × Length | Area |
|---|---|---|---|
| Living Room | Ground | 4.80 × 4.20 m | 20.16 m² |
| Kitchen & Dining | Ground | 5.20 × 4.20 m | 21.84 m² |
| Foyer & Stairs | Ground | 3.00 × 3.80 m | 11.40 m² |
| Guest Bedroom | Ground | 4.20 × 3.80 m | 15.96 m² |
| Bath & Laundry | Ground | 2.80 × 3.80 m | 10.64 m² |
| Primary Suite | Second | 5.40 × 4.20 m | 22.68 m² |
| Bedroom 2 | Second | 4.60 × 4.20 m | 19.32 m² |
| Study / Family Room | Second | 3.60 × 3.80 m | 13.68 m² |
| Ensuite Bath | Second | 3.00 × 3.80 m | 11.40 m² |
| Family Bath | Second | 3.40 × 3.80 m | 12.92 m² |
| **Total** | | | **160.00 m²** |

### Nearby — distances from the house (road, checked 12 Dec 2026; traffic varies)

| # | Place | Category | Direction | Drive | Walk |
|---|---|---|---|---|---|
| 1 | Casa Mandalagan (the house) | You are here | — | — | — |
| 2 | Robinsons Place Bacolod | Mall & supermarket | north-west | 1.71 km · 6 min | 20 min |
| 3 | Lopue's Mandalagan | Market & grocery | north | 2.04 km · 6 min | 29 min |
| 4 | St. Scholastica's Academy | School | south-east | 2.19 km · 6 min | 20 min |
| 5 | University of St. La Salle | University | south | 2.21 km · 7 min | 26 min |
| 6 | Riverside Medical Center | Hospital | south-west | 1.73 km · 6 min | 24 min |
| 7 | Capitol Park & Lagoon | Park | south-west | 2.41 km · 7 min | 35 min |
| 8 | SM City Bacolod | Mall | south-west | 4.21 km · 13 min | 61 min |

## Design

- **Palette (light):** paper `#f4efe6`, paper-2 `#ece4d4`, ink `#23271f`, muted `#6b6f62`, sage `#4f6b55` / sage-dark `#38503f`, clay `#b4643f`, line `#d8cfba`, card `#fbf8f1`. A dark colour scheme is included in the CSS.
- **Typography:** system serif for headings ("Iowan Old Style", Palatino, Georgia) and system sans for body ("Avenir Next", Avenir, system-ui) — no webfont download, so the page stays fast offline.
- **Photos:** the house exterior and room photos in `assets/images/` are the sample renders from the original build. Replace them with real photos of the property (same filenames, or update the paths in `config.js`). See `docs/DESIGN.md`.
- **Tone:** minimal, editorial, formal. The 3D house is the main attraction; controls are small pills and segments, never covering the model.

## How it works

See [`docs/HOW_IT_WORKS.md`](docs/HOW_IT_WORKS.md) for the full walkthrough, and [`docs/COMPONENTS.md`](docs/COMPONENTS.md) for every component.

In short: `index.html` is the page. `assets/js/config.js` holds a `PROPERTIES` array — one object per property, each with rooms (id, floor, type, x/z/w/d in metres, photo, description, features), landmarks with coordinates and road distances, price, and floor plan data. `assets/js/app.js` builds the Three.js dollhouse from those room rectangles (walls, floors, furniture, dimension lines), renders the room panels, floor plan, stats and booking calendar. `assets/js/map.js` mounts the MapLibre map and the landmark routes. `assets/js/vendor/` holds the vendored libraries (Three.js + OrbitControls, HatchMaps/MapLibre, MapHelpers) so the site works without a CDN.

## How it was made

- **Stack:** plain HTML + CSS + JavaScript. No framework, no build step, no backend by default.
- **3D:** Three.js (vendored in `assets/js/vendor/three.js`, includes OrbitControls). The house is built procedurally in `app.js` from the room rectangles in `config.js` — walls, floors, windows, doors, furniture (sofa, beds, tables, wardrobes, plants, lamps), landscape (lawn, path, trees, fence) and canvas-generated textures. Lighting is baked into the materials plus a directional sun with soft shadows. A Blender-made `.glb` model can replace the procedural house later — see `docs/HOW_IT_WORKS.md`.
- **Map:** MapLibre (via the vendored HatchMaps bundle) with OpenStreetMap tiles, plus a stored static-map fallback image (`assets/images/map-fallback.png`) for browsers where the interactive map cannot load.
- **Booking/contact:** no server. Booking confirmation opens the visitor's email app (`mailto:`) and offers an `.ics` download; contact works the same way. Nothing is sent until the visitor presses send. See `docs/DATABASE.md` for how to add a real backend later.
- **Source:** built from the Estate3D Studio single-file export by splitting it into this multi-file template — CSS, vendor libraries, config, map and app code separated, base64 photos extracted to `assets/images/`.

## How to add another property

Edit **only** `assets/js/config.js`. Copy one `PROPERTIES` object, change its `id`, `name`, `type`, `tagline`, `location`, `coords`, `landmarks`, `price`, `rent`, `lotArea`, `bedrooms`, `bathrooms`, `parking`, `footprint`, `exteriorPhoto`, `description`, `floors` and `rooms`. Each room needs a unique `id`, `floor`, `type` (living / kitchen / bedroom / bath / study / foyer), `x`, `z`, `w`, `d` in metres, `photo`, `description` and `features`. The 3D model, floor plan, stats, room panels and dimension lines all rebuild from that object — nothing else needs editing. Full worked example in [`docs/HOW_IT_WORKS.md`](docs/HOW_IT_WORKS.md#adding-a-property).

## How to change photos / price / location

- **Photos:** replace the files in `assets/images/` (keep the filenames) or update the `photo` / `exteriorPhoto` paths in `config.js`. The condo sample reuses the house photos — give it its own files and point its rooms at them.
- **Price / rent / terms:** `price`, `rent`, `currency` in `config.js`; the hero, FAQ and JSON-LD in `index.html` repeat the price — update all three, or they will disagree.
- **Location:** `location`, `coords` and the `landmarks` array in `config.js`; the address text in `index.html` (hero, agent card, contact, footer) and the JSON-LD address/geo; the map fallback image if the area changes.
- **Phone / email:** the sample placeholders (`+63 917 123 4567`, `hello@casa-mandalagan.example`) appear in `index.html` (nav, hero, booking, contact, footer, mobile bar) — search-and-replace them. See [`docs/SECURITY.md`](docs/SECURITY.md).

## Deploy to GitHub Pages

1. Push this folder to the repo **Jethro0202/Real-Estate-Project-Casa-Mandalagan** (`main` branch).
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**. The workflow in `.github/workflows/pages.yml` deploys on every push to `main`.
3. The site goes live at https://jethro0202.github.io/Real-Estate-Project-Casa-Mandalagan/ (allow a minute or two after the first deploy).
4. If your default branch is `master`, change `branches: [main]` in `pages.yml` to `branches: [master]`.
5. Full deployment notes: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

Local preview (no install needed):

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

Validate the JavaScript:

```bash
npm run check   # node --check on every JS file
```

## Folder structure

```
.
├── index.html                  # the property website
├── 404.html                    # professional 404 with search
├── robots.txt                  # sitemap pointer
├── sitemap.xml                 # index + 404
├── .nojekyll                   # GitHub Pages: serve files as-is
├── .gitignore
├── package.json                # dev/preview/check scripts only — no build step, no dependencies
├── LICENSE                     # MIT — Copyright (c) 2026 Jether Movillon
├── README.md
├── CONTRIBUTING.md
├── .github/workflows/pages.yml # GitHub Pages deploy (push to main)
├── assets/
│   ├── css/
│   │   ├── main.css            # all site styles + design tokens
│   │   └── maplibre.css        # vendored MapLibre stylesheet
│   ├── js/
│   │   ├── config.js           # ★ EDIT THIS — all property data (PROPERTIES)
│   │   ├── map.js              # location map + landmark routes
│   │   ├── app.js              # 3D dollhouse, rooms, plan, booking, contact
│   │   └── vendor/
│   │       ├── three.js        # Three.js + OrbitControls (vendored)
│   │       ├── hatch-maps.js   # HatchMaps / MapLibre bundle (vendored)
│   │       └── map-helpers.js  # map mounting + directions helpers (vendored)
│   └── images/
│       ├── casa-exterior.jpg   # hero / exterior photo (sample render)
│       ├── room-*.jpg|webp     # one photo per room (sample renders)
│       ├── map-fallback.png    # static map shown if the interactive map cannot load
│       └── favicon.svg
└── docs/
    ├── HOW_IT_WORKS.md
    ├── COMPONENTS.md
    ├── DESIGN.md
    ├── SECURITY.md
    ├── DATABASE.md
    └── DEPLOYMENT.md
```

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). In short: fork, branch, small focused pull requests, no secrets or real personal data in commits, and keep sample placeholders clearly labelled until real seller details are supplied.

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 Jether Movillon.
