# Kid-Friendly Rubik's Cube Helper

Static, free-to-host web app where kids tap colors on a 3D cube and get step-by-step moves to solve it. Uses Three.js for the 3D cube and cubejs for the solver (loaded from a CDN).

## Run locally
1. Open `index.html` in a browser (double-click or use a simple static server).
2. Drag to rotate the cube, pick a color, tap stickers, and press **Show my steps**.
3. The 3D engine (`three.module.js`) and controls are already in `./libs/` and work offline. The solver (`cubejs`) still loads from CDN; if it can’t load, the page will tell you and the UI will still render.

### Optional: add offline solver
If you want the solver offline, place `cube.min.js` in `libs/` and include it before the module script (the page already has the script tag). A working URL (requires internet to fetch once):
```sh
curl -L https://cdn.jsdelivr.net/npm/cubejs@2.3.0/lib/cube.min.js -o libs/cube.min.js
```

## Free hosting (GitHub Pages)
1. Create a new GitHub repository and add `index.html`, `styles.css`, and `app.js`.
2. Commit and push to the `main` branch.
3. In the repo settings, enable **Pages** (Source: `Deploy from a branch`, Branch: `main` / `/root`).
4. Your site will be live at `https://<your-username>.github.io/<repo-name>/`.

## Notes
- Centers are locked to match a standard cube: Up=White, Right=Red, Front=Green, Down=Yellow, Left=Orange, Back=Blue.
- The solver script loads from `cdn.jsdelivr.net`; keep an internet connection when the page loads.
