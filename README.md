# Kid-Friendly Rubik's Cube Helper

Static, free-to-host web app where kids tap colors on a 3D cube and get step-by-step moves to solve it. Uses Three.js for the 3D cube and cubejs for the solver (loaded from a CDN).

## Run locally
1. Open `index.html` in a browser (double-click or use a simple static server).
2. Drag to rotate the cube, pick a color, tap stickers, and press **Show my steps**.

## Free hosting (GitHub Pages)
1. Create a new GitHub repository and add `index.html`, `styles.css`, and `app.js`.
2. Commit and push to the `main` branch.
3. In the repo settings, enable **Pages** (Source: `Deploy from a branch`, Branch: `main` / `/root`).
4. Your site will be live at `https://<your-username>.github.io/<repo-name>/`.

## Notes
- Centers are locked to match a standard cube: Up=White, Right=Red, Front=Green, Down=Yellow, Left=Orange, Back=Blue.
- The solver script loads from `cdn.jsdelivr.net`; keep an internet connection when the page loads.
