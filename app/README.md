# Soham Lodh's portfolio

The public site uses Vite, React, TypeScript, Tailwind and Motion. Run `npm ci` and `npm run dev` in this directory. For a local backend set `VITE_API_BASE_URL=http://localhost:4000/api` in `.env.local`. Without an override, the site uses the public API, including for form submissions.

## How it works

- The hero renders immediately. Drag the trefoil or focus it and use arrow keys. The WebGL renderer draws on demand. A static rendering covers first paint and browsers without WebGL 2.
- `npm run build` type-checks the site, bundles it, generates signature assets and prerenders the public project snapshot. The client revalidates the snapshot, keeping it visible on request failure. Without a snapshot the loading shelf reveals the fetched books.
- The bookshelf supports swiping, arrow keys, Home, End and Escape. Filter by domain and search titles, descriptions and technologies. Saved project IDs and the color theme stay in this browser. They never go to the API.
- The contact button follows the actual POST request. A failed delivery leaves the draft intact.
- The separate admin site requires a continuous 1.2-second press to delete a project or message. Hold a pointer, Space or Enter. Release early, move outside, blur the window or press Escape to cancel.

## Browser checks

Build both frontends and run their Vite previews in separate terminals. The test intercepts API requests with fixtures, including contact submissions and admin deletes. It uses Chromium through the existing playwright-core dependency.

```sh
# In app
npm ci && npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort

# In frontend-admin
npm ci && npm run build && npm run preview -- --host 127.0.0.1 --port 4174 --strictPort

# In app, with a local Chromium executable
CHROMIUM_PATH=/path/to/chromium node tests/interactions.mjs
```
