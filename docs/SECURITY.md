# Security

This template is a **static site with no backend**. That is a security advantage — there is no server to hack, no database to leak, no admin panel. The risks that remain are all in the browser, and they are handled as follows.

## What this site does NOT do

- **No secrets in the frontend.** There are no API keys, tokens, passwords or private credentials anywhere in this repo. The map uses OpenStreetMap tiles through the vendored MapLibre bundle — no map API key is needed or present. If you ever add a service that needs a key, keep it server-side; never put it in `config.js`, `app.js` or any file served to visitors.
- **No backend, no database, no cookies, no tracking.** The site sets no cookies and runs no analytics by default. If you add analytics, disclose it in the footer/privacy note and respect Do Not Track.
- **No user accounts, no uploads.** Visitors cannot upload files or create accounts.
- **No data is sent anywhere by default.** Booking and contact work through `mailto:` links and `.ics` downloads — the visitor's own email app sends the message, and only when they press send there. Nothing is posted to a server.

## What is handled, and how

| Risk | Handling in this template |
|---|---|
| Cross-site scripting (XSS) via room/property text | All config-driven text inserted into the page goes through `esc()` in `app.js` (HTML-escaping) before it is added to the DOM. Never insert config text with raw `innerHTML` without escaping. |
| `mailto:` / form injection | Booking and contact fields are placed into a `mailto:` body with `encodeURIComponent`. Newlines and special characters cannot break out of the message body. Still, treat every incoming email as untrusted — never click links or open attachments from a viewing request without checking. |
| Malicious links | All external links use `target="_blank" rel="noopener"`. |
| Clickjacking / MIME sniffing | These are server-header concerns. On GitHub Pages you cannot set custom headers; the risk is low for a static marketing page with no sensitive actions. If you self-host, add `Content-Security-Policy`, `X-Content-Type-Options: nosniff` and `X-Frame-Options: SAMEORIGIN` (see below). |
| Mixed content | All assets are relative paths served over HTTPS on GitHub Pages. Do not add `http://` resources — they will be blocked or will warn visitors. |
| Dependency risk | The three vendor libraries (`three.js`, `hatch-maps.js`, `map-helpers.js`) are vendored in `assets/js/vendor/` and pinned to the versions that shipped with the template. No CDN scripts load at runtime, so a compromised CDN cannot inject code into your page. When upgrading a vendor file, replace the whole file, re-run `npm run check`, and test the tour and map. |
| Personal data in the repo | The phone number, email and price in this repo are **sample placeholders**. Never commit a real seller's phone, email or address beyond the public listing address. `.gitignore` excludes `.env` files — but this template needs no `.env` at all; if you add a backend later, keep its keys out of git (see `DATABASE.md`). |
| Map data | Landmark coordinates and distances are public place data. Do not publish a private address (e.g. the seller's home) — only the listing address. |

## If you self-host (headers you should add)

GitHub Pages does not let you set custom headers. If you move to a host that does (Netlify, Cloudflare Pages, a VPS), add:

```
Content-Security-Policy: default-src 'self'; img-src 'self' data: https://*.tile.openstreetmap.org; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://*.tile.openstreetmap.org; frame-ancestors 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

Note: `style-src 'unsafe-inline'` is needed only because MapLibre injects a small inline style for the map; if you remove the map, tighten it. Test the map and tour after adding a CSP — a too-strict policy breaks the map tiles first.

## Reporting a security issue

Open a private issue or email the maintainer (see `CONTRIBUTING.md`) — do not post exploit details publicly. Include what you found, which file, and how to reproduce it.
