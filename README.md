# Campus Canteen Ordering System (PWA)

A mobile-first Progressive Web App for ordering food at a college canteen. Built with plain HTML, CSS and JavaScript. No frameworks, no backend. Orders and cart are saved in `localStorage`.

## Features
- Sticky header, tabs (Menu, Cart, Orders) and an online/offline badge
- 8 Indian canteen items with category filters (All, Breakfast, Lunch, Snacks, Beverages), priced in ₹
- Cart with add, remove, quantity controls, live total, Name/Roll No field and toast notifications
- Order history with Order ID, student name, timestamp, items, total and "Preparing" status
- Installable (`manifest.json`, standalone display, theme `#ff6b35`) with a custom **Install app** button
- Offline support: `sw.js` caches core assets and removes old caches on activate

## Files
`index.html` · `style.css` · `app.js` · `manifest.json` · `sw.js`

## Run locally
Service workers need `http://localhost` or HTTPS (not `file://`).
```bash
cd campus-canteen-pwa
python3 -m http.server 8080   # or: npx serve .
```
Open http://localhost:8080. To test offline mode, load the page once, then tick "Offline" in DevTools > Application > Service Workers.

## Deploy on GitHub Pages
1. Create a repo and push these files to the root of the `main` branch.
2. Go to **Settings > Pages**, set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Open `https://<your-username>.github.io/<repo-name>/`. All paths are relative, so it works under a repo subpath.

## Notes
- After changing cached files, bump `CACHE` in `sw.js` (e.g. `campus-canteen-v2`) so users get the update.
- The app icon is an inline SVG in the manifest. For the widest install support, add 192×192 and 512×512 PNG icons.
