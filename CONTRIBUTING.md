# Contributing to Real-Estate-Project-Casa-Mandalagan

Thanks for helping improve Estate3D Studio. This repo is a public template, so keep contributions reusable — a change should help the next property, not just this one listing.

## How to contribute

1. Fork the repo and create a branch from `main` (`git checkout -b fix/short-description`).
2. Keep pull requests small and focused — one feature or fix per PR.
3. Describe what you changed and how you tested it (local preview + `npm run check`).
4. Update `README.md` / `docs/` when you change behaviour, config fields or the deploy process.
5. Open the PR against `main`. A maintainer reviews, and GitHub Pages redeploys automatically once it is merged.

## Rules for this repo

- **No secrets, ever.** No API keys, tokens, passwords, private emails or phone numbers in code, config, docs or commit messages. See `docs/SECURITY.md`.
- **No real personal data.** The phone number, email and price in this repo are sample placeholders. Do not commit a real seller's details — replace placeholders locally, or only in a private fork.
- **Keep it static.** No backend, no build step, no new runtime dependency without discussion in an issue first. Vendored libraries live in `assets/js/vendor/` with a note of what they are and where they came from.
- **Config first.** New property features belong in `assets/js/config.js` (`PROPERTIES`), not hardcoded into `app.js` or `index.html`.
- **Accessibility:** keep keyboard access, labels, `aria-pressed`/`aria-live` states and reduced-motion support working when you touch the tour, map or calendar.
- **Test before you push:** `npm run check`, then preview with `python3 -m http.server 8000` and click through the 3D tour, a room, the floor switcher, a map landmark and the booking calendar on desktop and mobile widths.

## Reporting a problem

Open an issue with: what you clicked, what you expected, what happened, your browser/device, and a screenshot if the 3D view or map is involved.
