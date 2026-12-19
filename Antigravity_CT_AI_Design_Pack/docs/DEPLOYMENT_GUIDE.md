# CT Quest — Static Deployment Guide (Root & Subdirectory)

CT Quest builds to a self-contained static directory (`Antigravity_CT_AI_Design_Pack/dist/`). It requires **no application backend, no Node server at runtime, no database, no server-side rewrite rules, and no environment secrets**.

Because Vite builds with `base: './'` and the app uses React Router `HashRouter` (`/#/…`), the exact same `dist/` folder deploys unchanged to **either a root domain (`/`) or any subdirectory (e.g., `/twau/` or `/ct-quest/`)**.

> **Approval Gate:** Do **not** publish CT Quest to a live public host without explicit stakeholder approval. After approval and publication, record the live URL, release version, and verification date in Section 6 below.

---

## 1. GitHub Pages (Subdirectory or Custom Domain)

### Option A: Automated GitHub Actions (Recommended)
1. In GitHub repository settings (`https://github.com/sachinmait/twau/settings/pages`), set **Build and deployment -> Source** to **GitHub Actions**.
2. Add `.github/workflows/deploy-pages.yml` when ready to publish:
   ```yaml
   name: Deploy CT Quest Static Site
   on:
     workflow_dispatch:
   permissions:
     contents: read
     pages: write
     id-token: write
   jobs:
     build-and-deploy:
       environment:
         name: github-pages
         url: ${{ steps.deployment.outputs.page_url }}
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with:
             node-version: 22
             cache: npm
             cache-dependency-path: Antigravity_CT_AI_Design_Pack/package-lock.json
         - working-directory: Antigravity_CT_AI_Design_Pack
           run: npm ci && npm run typecheck && npm run test && npm run build
         - uses: actions/upload-pages-artifact@v3
           with:
             path: Antigravity_CT_AI_Design_Pack/dist
         - id: deployment
           uses: actions/deploy-pages@v4
   ```
3. Works seamlessly at `https://<user>.github.io/twau/` (subdirectory) or any custom domain because all asset links are relative (`./assets/...`) and routes use `#/...`.

---

## 2. Cloudflare Pages

1. Connect the repository in **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages**.
2. Configure build settings:
   - **Root directory:** `Antigravity_CT_AI_Design_Pack`
   - **Build command:** `npm ci && npm run build`
   - **Build output directory:** `dist`
3. No custom `_redirects` or Cloudflare Functions are needed (`HashRouter` handles direct loads and browser reloads natively on static files).
4. Recommended security headers (`public/_headers` if desired):
   ```text
   /*
     X-Content-Type-Options: nosniff
     Referrer-Policy: no-referrer
     Permissions-Policy: camera=(), microphone=(), geolocation=()
     Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'
   ```

---

## 3. Institutional School Web Server (Nginx / Apache / School LAN)

Extract `release/ct-quest-v1.0.0-dist.tar.gz` into your web root (e.g., `/var/www/html/ct-quest/`).

### Nginx Example (Subdirectory `/ct-quest/`)
```nginx
location /ct-quest/ {
    alias /var/www/html/ct-quest/;
    index index.html;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer" always;
}
```

### Apache Example (Subdirectory `/ct-quest/`)
Copy the extracted files into `<DocumentRoot>/ct-quest/`. Ensure `DirectoryIndex index.html` is enabled. No `.htaccess` rewrite rules are required.

> **School LAN HTTPS Note:** Core CT Quest gameplay and `localStorage` work over plain HTTP on a school LAN with external internet completely blocked. Opt-in PWA offline caching (`public/sw.js`) requires HTTPS or `localhost`/`127.0.0.1` per browser security rules.

---

## 4. Basic Static Web Hosting (Netlify Drop, S3/GCS Static Bucket, Surge, Static ZIP)

1. Run `npm run build` inside `Antigravity_CT_AI_Design_Pack/` (or unpack `release/ct-quest-v1.0.0-dist.tar.gz`).
2. Upload the contents of `dist/` directly to the bucket or static host folder.
3. Set index document to `index.html`. Do **not** configure server-side scripts or third-party analytics injections.

---

## 5. Pre- and Post-Deployment Verification Checklist

Run these checks on every deployed URL (already verified locally for root `/` and `/ct-quest/` in `e2e/phase8-release-qa.spec.ts`):

- [ ] Home loads cleanly at `<BASE_URL>/` with zero HTTP 404s in DevTools Network tab.
- [ ] Direct route navigation (`<BASE_URL>/#/mission/G5-U3-M2` and `<BASE_URL>/#/mission/G6-U4-M2`) and hard browser reload render cleanly without 404s.
- [ ] DevTools Network tab confirms **zero third-party requests** (all JS, CSS, Fredoka/Nunito/Atkinson fonts, and SVGs load from the same origin).
- [ ] Local progress saves on reload and resets cleanly via **Settings -> Clear Local Data**.
- [ ] If hosted over HTTPS: **Settings -> Prepare Offline Mode** reports `Offline status: ready`, and toggling DevTools **Network -> Offline** allows reloading `/#/settings` and opening missions cleanly.

---

## 6. Live Deployment Record (Complete After Explicit Approval)

| Field | Value |
|---|---|
| **Deployment Approved By** | *(Pending stakeholder approval)* |
| **Live Production URL** | *(Not deployed yet)* |
| **Release Version** | `v1.0.0-rc1` |
| **Release Date** | *(Pending approval)* |
| **Post-Deploy Verification Status** | *(Pending live verification)* |
