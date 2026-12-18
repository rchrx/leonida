# GTA VI Interactive Map

A React and Vite fan guide to Leonida. The map, fonts, and location index are included locally. No API key or account is required.

## Run

Use Node.js 22.12+ or Node.js 24.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a static deployment run `npm run build` and serve the contents of `dist/` at the web root. The included build can be served directly. Use an HTTP server, since the browser needs to load modules and map tiles.

## Explore

- Use **Fit full map** in the lower right to see the entire state. Drag to pan, use the wheel or pinch to zoom, or focus the map and use the arrow and +/- keys.
- Default filters show 974 locations across 15 categories. **Show all** enables 4,866 records in 26 categories. The map prioritizes well-spaced markers at low zoom. Zoom in, use a marker's nearby button, or open the location count at the bottom of the sidebar to access overlapping records.
- Press / to search. Search includes all categories, including hidden ones, except when you are browsing Saved. Saved bookmarks use local storage in the current browser.
- The Midnight theme uses detailed daytime tiles recolored for this project. Sunset and Daylight use simplified vector roads. The scale bar is approximate.

## Data

This is a snapshot of community data from GTAVIMap by jeanropke, GTADB.ORG and contributors, Leonida Atlas and BragaTy. See [credits and licenses](public/credits.txt). Data can be incomplete and the nearest district is an estimate. This project is independent of Rockstar Games and Take-Two.

`src/locations.json` holds rows of category key, X, Y, location name and subtype. Both axes are in game meters, positive east and north. Append new rows to preserve local bookmark indices. Category definitions are in `src/data.js`. The vector geography is delta-encoded in `src/basemap.json`. The optional `scripts/atlas.cjs` regenerates the included night tiles from a local copy of the credited GTADB day tile directory, levels 3 and 4.

## Browser tests

With the app running, use `npm test`. The test uses system Chromium at /usr/bin/chromium when available. Alternatively set CHROME_PATH or install the Playwright browser with `npx playwright install chromium`. APP_URL can point to another local preview.

## PS5 cheats

Open Cheats in the sidebar to search 62 Story Mode D-pad codes and unlock requirements. Filter by category or tried status. The checklist records your own progress in this browser and has no connection to your console. Sequences cross-checked with GTA BOOM and GTA6Cheats. See credits for links.

## Radio

Open Radio in the map toolbar. Search by song or artist and choose a station. Seven station samples stream from Rockstar. The community catalog also includes trailer and album music. Individual tracks use YouTube's embedded player where available. Video matches may be inaccurate, unavailable or restricted by region. Local file plays audio directly on your device. Closing the panel stops playback. Music is not bundled.
