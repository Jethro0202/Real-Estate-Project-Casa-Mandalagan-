# Design

## Design system

The whole look is driven by CSS variables at the top of `assets/css/main.css`. Change the tokens there and the entire site follows.

### Colours (light mode)

| Token | Value | Used for |
|---|---|---|
| `--paper` | `#f4efe6` | Page background |
| `--paper2` | `#ece4d4` | Secondary surfaces |
| `--ink` | `#23271f` | Headings, body text, dark buttons |
| `--muted` | `#6b6f62` | Secondary text, captions |
| `--sage` | `#4f6b55` | Brand green — links, accents, price pill |
| `--sage-d` | `#38503f` | Dark sage — link colour |
| `--clay` | `#b4643f` | Terracotta accent — brand mark, highlights |
| `--line` | `#d8cfba` | Hairline borders |
| `--card` | `#fbf8f1` | Cards, panels |
| `--chip` | `#fffdf7` | Pills, segments |
| `--radius` | `18px` | Card / panel corner radius |
| `--shadow` | `0 18px 50px rgba(35,39,31,.16)` | Card shadow |

A dark colour scheme is included in the same file (`@media (prefers-color-scheme:dark)`): paper becomes `#171a16`, ink `#ece7da`, sage `#8fb598`, clay `#d08a63`.

### Typography

- **Headings / serif:** `"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif` — weight 500, used for `h1/h2/h3`, the brand, prices and stats.
- **Body / sans:** `"Avenir Next", Avenir, system-ui, -apple-system, "Segoe UI", sans-serif`.
- No webfonts are loaded, by design: the page renders identically offline and loads fast. If you want a webfont (e.g. Fraunces or Newsreader for headings), add the font files to `assets/fonts/`, declare `@font-face` at the top of `main.css`, and update the two font stacks.
- **Measurement labels:** small, mono-spaced-feeling, minimal — thin lines with endpoint markers and a small label only. They are drawn in the 3D scene (`drawDimensions` in `app.js`), not as HTML, so they stay aligned to the room geometry.

### Layout principles

- **The house is the attraction.** The hero is a full-screen photo; the 3D stage fills its section; controls are small translucent pills at the bottom of the stage, never covering the model.
- **Formal, editorial, minimal.** One serif headline per section, a small uppercase kicker above it, generous whitespace, hairline rules, no badges, no popups, no countdowns.
- **Cards are quiet:** `#fbf8f1` background, 18 px radius, one soft shadow, 1 px line border.
- **Buttons:** dark pill (`--ink` background, paper text) for the primary action; ghost pill (transparent, ink border) for secondary actions; clay is used sparingly (brand mark, small accents) so it stays meaningful.

## Photos and design assets

### What the photos are

The photos in `assets/images/` are the **sample renders from the original Estate3D Studio build** — a stone-and-timber two-storey house exterior and one rendered interior per room. They are not photographs of a real house, and they are not claimed to be. They exist so the template looks complete out of the box.

| File | Size | Subject |
|---|---|---|
| `casa-exterior.jpg` | 915 KB, JPEG | Two-storey house, stone facade, timber windows, garden, stepping-stone path (also the hero and the Open Graph image) |
| `room-living.webp` | 79 KB, WebP | Living room render |
| `room-kitchen.jpg` | 164 KB, JPEG | Kitchen & dining render |
| `room-foyer.jpg` | 515 KB, JPEG | Foyer & stairs render |
| `room-guest.jpg` | 488 KB, JPEG | Guest bedroom render |
| `room-bath-gf.jpg` | 694 KB, JPEG | Bath & laundry render |
| `room-primary.jpg` | 243 KB, JPEG | Primary suite render |
| `room-bed2.webp` | 80 KB, WebP | Bedroom 2 render |
| `room-study.webp` | 247 KB, WebP | Study / family room render |
| `room-ensuite.jpg` | 477 KB, JPEG | Ensuite bath render |
| `room-bath-2f.jpg` | 469 KB, JPEG | Family bath render |
| `map-fallback.png` | 297 KB, PNG | Static map of Mandalagan with the house and nearby places marked |

### Replacing them with real photos

1. Photograph the property in daylight, landscape orientation, at least 1600 px wide for the exterior/hero, 1200 px for rooms.
2. Export as JPEG quality ~80 (or WebP quality ~80) and keep each file under ~500 KB where possible.
3. Drop the files into `assets/images/` with the same filenames, or update the `exteriorPhoto` / `photo` paths in `assets/js/config.js`.
4. Update the hero `alt` text in `index.html` and the Open Graph image if the exterior changes.
5. If the area changes, replace `map-fallback.png` with a fresh static map screenshot of the new area.
6. The condo sample currently reuses the house room photos — give it its own photos and point its rooms at them (see the note at the top of `config.js`).

### The design screenshot

There is no separate design mockup file in this repo — the **live site is the design reference**. Open `index.html` (or the GitHub Pages URL) and screenshot the hero, the 3D tour and the location section for any design review. If you need a static design board, capture those three states: (1) hero with the translucent brand gradient, (2) dollhouse view with a room selected and dimension lines visible, (3) location map with a route drawn.

## Changing the look

- **Colours:** edit the `:root` tokens in `assets/css/main.css` (and the dark-scheme block below them).
- **Corner radius / shadow:** `--radius` and `--shadow` in the same block.
- **Hero gradient:** the `.veil` class in `main.css` — a translucent gradient over the left of the hero photo so the brand stays readable without covering the house.
- **3D stage background:** the `.stage` gradient in `main.css` (sky → lawn) — this is the backdrop behind the dollhouse; keep it pale so the model stays the focus.
- **Map style:** the map tiles come from the MapLibre bundle; the pin/route styling is in `map.js` and `main.css` (`.pin`, `.loc-*` classes).
