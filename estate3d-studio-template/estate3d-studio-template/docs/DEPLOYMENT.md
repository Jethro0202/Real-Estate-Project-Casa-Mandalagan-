# Deployment

## Target

- **Repo:** https://github.com/Jethro0202/Real-Estate-Project-Casa-Mandalagan
- **Live URL:** https://jethro0202.github.io/Real-Estate-Project-Casa-Mandalagan/
- **Project name:** Real-Estate-Project-Casa-Mandalagan / Estate3D Studio — Casa Mandalagan

## GitHub Pages (recommended — already wired up)

1. **Push the files.** From this folder:
   ```bash
   git init
   git add .
   git commit -m "Estate3D Studio — Casa Mandalagan template"
   git branch -M main
   git remote add origin https://github.com/Jethro0202/Real-Estate-Project-Casa-Mandalagan.git
   git push -u origin main
   ```
   If the repo already exists and has content, clone it first and copy these files in instead of `git init`.
2. **Enable Pages.** In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. **Wait for the workflow.** `.github/workflows/pages.yml` runs on every push to `main` (or manually via **Actions → Deploy to GitHub Pages → Run workflow**). The first deploy takes a minute or two; later pushes redeploy automatically.
4. **Check the live URL** above. If you see a 404, wait a minute and hard-refresh; if it persists, check **Actions** for a failed run and **Settings → Pages** for the source setting.
5. **Branch note:** the workflow triggers on `main`. If the repo's default branch is `master`, change `branches: [main]` in `.github/workflows/pages.yml` to `branches: [master]`.

### Custom domain (optional)

1. In **Settings → Pages → Custom domain**, enter your domain (e.g. `casamandalagan.com`).
2. At your DNS provider, add a `CNAME` record pointing to `jethro0202.github.io` (apex domains need `A` records to GitHub Pages' IPs — see GitHub's docs).
3. Tick **Enforce HTTPS** once the certificate is issued.
4. The `sitemap.xml` and canonical URLs in `index.html` still point at the `github.io` address — update them to the custom domain when you switch.

## Local preview

No install needed:

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

Or, if you have Node.js: `npm run dev` does the same thing. Validate the JavaScript with `npm run check`.

## Other hosts

The site is plain static files — it works on any static host with no build step:

| Host | How |
|---|---|
| Netlify | Drag the folder into Netlify Drop, or connect the repo (build command: none, publish directory: `.`) |
| Cloudflare Pages | Connect the repo, framework preset: None, build command: none, output directory: `.` |
| Vercel | Import the repo, framework preset: Other, build command: none, output directory: `.` |
| Any web server / VPS | Copy the files to the web root. Add the security headers listed in `docs/SECURITY.md` if you can. |

Note: on hosts other than GitHub Pages, the canonical URL, Open Graph URLs, `sitemap.xml` and `robots.txt` still point at the GitHub Pages address — update them to the new domain.

## What the workflow does

`.github/workflows/pages.yml`: on push to `main` it checks out the repo, configures Pages, uploads the whole repo root as the Pages artifact (`.nojekyll` stops Jekyll processing), and deploys. Permissions are minimal (`contents: read`, `pages: write`, `id-token: write`). There is no build, no test and no secret in the workflow — if you add tests later, add a job before the deploy job and make deploy depend on it.

## Rollback

Every deploy is a git commit. To roll back, revert the commit on `main` and push — Pages redeploys the previous version automatically.
