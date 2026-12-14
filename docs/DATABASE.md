# Database

## Current state: no database

This template has **no database and no backend**. All property data lives in one file:

```
assets/js/config.js  →  PROPERTIES array (properties, rooms, landmarks, prices)
```

The page reads it at load time and renders everything from it. Booking and contact do not store anything: the visitor's choices are turned into a `mailto:` message and an `.ics` file download, and nothing is sent until the visitor presses send in their own email app.

**Important — do not over-claim:** this template does **not** currently use `localStorage` for bookings. If you read elsewhere that demo bookings are "stored in localStorage", that is a future option described below, not the shipped behaviour. The shipped behaviour stores nothing.

## Data model

The model is the `PROPERTIES` config, plus (optionally) a bookings record. Treat this as the schema if you add a backend later.

### Property

| Field | Type | Notes |
|---|---|---|
| `id` | string, unique | URL-safe slug, e.g. `casa-mandalagan` |
| `name` | string | Display name |
| `type` | string | `House for sale`, `Condo unit for sale`, `Apartment for rent`, `Villa for sale`, … |
| `tagline` | string | One selling line |
| `location` | string | Street, barangay, city |
| `coords` | `{ lat: number, lng: number }` | WGS84, 5 decimal places |
| `landmarks[]` | array | See below |
| `price` | number \| null | Asking price in `currency` (whole units, no decimals) |
| `rent` | number \| null | Monthly rent, or `null` if not for rent |
| `currency` | string | ISO code, e.g. `PHP` |
| `lotArea` | number \| null | m², or `null` (condo) |
| `bedrooms`, `bathrooms`, `parking` | number | Counts |
| `footprint` | `{ w: number, d: number }` | Metres, matches the 3D model and floor plan |
| `exteriorPhoto` | string | Path under `assets/images/` |
| `description` | string | 2–3 sentences |
| `floors[]` | `{ id, label }` | e.g. `ground` / `second` |
| `rooms[]` | array | See below |

### Room

| Field | Type | Notes |
|---|---|---|
| `id` | string, unique within the property | Also used for the 3D mesh name (`room_<id>`) if you swap in a `.glb` model |
| `name` | string | Display name |
| `floor` | string | Must match a `floors[].id` |
| `type` | string | `living`, `kitchen`, `bedroom`, `bath`, `study`, `foyer` — drives furniture + floor material |
| `x`, `z` | number | Metres from the back-left corner of the footprint |
| `w`, `d` | number | Width (left-right) × length (front-back), metres. **Area is computed as `w × d` — never stored.** |
| `photo` | string | Path under `assets/images/` |
| `description` | string | 1–2 sentences |
| `features[]` | string[] | 3–4 short features |

### Landmark

| Field | Type | Notes |
|---|---|---|
| `name`, `cat`, `note` | string | Display name, category (School, Hospital, Market, Mall, …), one-line note |
| `lat`, `lng` | number | WGS84 |
| `dir` | string | Compass direction from the house (`north`, `south-west`, …) |
| `driveKm`, `driveMin`, `walkMin` | number | **Road** distance/times, checked on a stated date — not straight-line |

### Booking (not stored by default)

| Field | Type | Notes |
|---|---|---|
| `id` | string (UUID) | Generated server-side |
| `propertyId` | string | References `Property.id` |
| `date` | string (`YYYY-MM-DD`) | Viewing date, must be today or later |
| `time` | string | Viewing slot, e.g. `10:00 AM` |
| `name`, `phone`, `email` | string | Visitor contact — personal data, handle per privacy law |
| `type` | string | `Private viewing — buying` / `— renting` / `Video call tour` / `Price / terms inquiry` |
| `message` | string, optional | Free text |
| `status` | string | `requested` → `confirmed` / `cancelled` |
| `createdAt` | timestamp | Server timestamp, never client-supplied |

## Option A — demo only: localStorage (front-end only, no server)

If you want bookings to persist in the visitor's own browser for a demo (e.g. "my bookings" on the same device), add this to `app.js` — it is **not** in the shipped code:

```js
// Save a booking request locally (demo only — visible only on this device/browser)
function saveBookingLocal(bk) {
  var list = JSON.parse(localStorage.getItem('estate3d-bookings') || '[]');
  list.push(Object.assign({ id: 'bk-' + Date.now(), status: 'requested',
                            createdAt: new Date().toISOString() }, bk));
  localStorage.setItem('estate3d-bookings', JSON.stringify(list));
}
// Read them back: JSON.parse(localStorage.getItem('estate3d-bookings') || '[]')
```

Limitations: bookings are per-device, wiped if the visitor clears site data, and the seller never sees them. Never treat localStorage as a real booking system, and never store passwords or payment data there.

## Option B — real backend (recommended for a live listing)

Use a hosted backend so the seller actually receives bookings. Two straightforward options:

### Supabase (Postgres)

1. Create a project at Supabase, create tables `properties`, `rooms`, `landmarks`, `bookings` matching the schema above (rooms/landmarks can be `jsonb` columns on `properties` to start).
2. Enable Row Level Security: public read on `properties`, insert-only on `bookings` (visitors can create a booking, never read or list them).
3. In the site, add a small `assets/js/backend.js` that `fetch()`-POSTs to Supabase with the **publishable/anon key only**. Keep the service-role key on the server — never in the repo.
4. Put keys in environment variables in your deploy settings, never in git. `.gitignore` already excludes `.env*`.

### Firebase (Firestore)

Same shape: a `properties` collection (one document per property, rooms as a sub-collection or array field), a `bookings` collection with security rules allowing `create` only, and the web config (apiKey etc.) in the client — Firebase web keys are public by design, but lock down Firestore rules so visitors cannot read bookings or write properties.

### What to change in the site

- `initBooking()` / `bkReady()` in `app.js`: after validating the form, `POST` the booking JSON instead of (or in addition to) opening `mailto:`.
- Keep the `.ics` download and the mail fallback — if the POST fails, the visitor can still email.
- Add a privacy note near the form stating what is collected and why, and a way to request deletion.

## Backups and privacy

- If you add a backend, back it up (Supabase/Firebase both offer backups) and export bookings regularly.
- Personal data (names, phones, emails) is covered by the Philippines' Data Privacy Act of 2012 (RA 10173) when the listing targets Philippine visitors: collect only what a viewing needs, keep it only as long as needed, and delete on request.
- Never commit a database dump, `.env` file or service key to this repo.
