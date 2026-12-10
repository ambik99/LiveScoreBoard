# Caesar School — Annual Sports Meet Live Scoreboard

A self-contained, single-page live digital scoreboard and event scoring management system built for **Caesar School, Mal (Malbazar)**'s Annual Sports Meet.

## Features
- **Unified 4-House Live Scoreboard**: Displays **Red**, **Blue**, **Green**, and **Yellow** Houses side-by-side in a single responsive template with automatic rank badges (`1ST PLACE`, `2ND`, `3RD`, `4TH`), animated roll-up point counters, category breakdowns (`Sub Junior`, `Junior`, `Senior`), and medal tallies.
- **Standardized Point System**:
  - **1st Position**: `5 points`
  - **2nd Position**: `3 points`
  - **3rd Position**: `1 point`
- **Discipline Points (0–10 per House)**: Dedicated sliders, steppers, and notes for each house that automatically feed into the Grand Total.
- **Three Display Modes**:
  - **Live Scoreboard**: Full-bleed projector / LED wall / TV display mode with fullscreen toggle.
  - **Scorer Panel**: Result entry, event management, discipline scoring, CSV import/export, and reset controls.
  - **Split View**: Side-by-side scoreboard and scorer controls for laptops and tablets.
- **Responsive Across All Screens**: Adapts smoothly from mobile phones (2×2 unified quadrant layout) to widescreen projectors and LED walls (4-column full-bleed layout).
- **Continuous Marquee Ticker**: Scrolling *Latest Updates* bar with play/pause control and hover/touch pause.
- **Offline Ready & GitHub Pages Compatible**: Zero build step required—runs directly in any modern browser and saves state automatically in `localStorage`.

## Files Included
- `index.html` — Complete standalone scoreboard web application (with embedded Caesar School crest).
- `logo.png` — Caesar School official crest image.
- `events_template.csv` — Sample CSV event schedule template for bulk event uploads.
- `README.md` — Project overview and GitHub Pages deployment guide.

## Deploying on GitHub Pages
1. Create a new repository on GitHub (e.g., `caesar-sports-scoreboard`).
2. Upload `index.html`, `logo.png`, `events_template.csv`, and `README.md` to the root of the repository.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
5. Your live scoreboard will be accessible at `https://<your-username>.github.io/caesar-sports-scoreboard/`.

---
*Concept Designed and Developed by Ambik Mojumder*
