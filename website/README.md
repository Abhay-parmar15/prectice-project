# NEHA — A Little World of Us ❤️

A premium, romantic, interactive 6-screen birthday surprise website created with soft blush tones, editorial typography, floating rose petals, background piano music, your couple photographs, Gujarati + English love letter support, and an interactive birthday cake.

## Included Screens
1. **Secret Envelope (`#envelope`)** — 3D animated envelope with heart wax seal, peeking card, and rose petals.
2. **Birthday Hero (`#home`)** — Arched floral portrait frame, welcome message, chapter navigation, and inline music player.
3. **Our Memories (`#memories`)** — Filterable masonry Polaroid gallery with drag-and-drop photo upload, favorites, full-screen lightbox viewer, and editable captions.
4. **Our Love Story (`#story`)** — Vertical editorial timeline with editable memory chapters (no invented dates) and an add-chapter button.
5. **Love Letter (`#letter`)** — Sealed parchment experience with wax seal unfolding, **English / ગુજરાતી / Both** switcher, and live letter editor.
6. **Final Birthday Surprise (`#surprise`)** — Layered romantic cake with pink roses, 5 interactive flickering candles, smoke puffs, confetti celebration, and secret wish reveal.

Plus a subtle **Personalize Mode** (`✦` button in the header/footer) for editing headings, swapping the hero photo, and exporting/importing JSON backups.

## How to Open Locally
Because the site uses ES modules (`<script type="module">`), open it through a lightweight local server (double-clicking `index.html` over `file://` may block modules in some browsers):

```powershell
# Using Python
cd "d:\prectice project\website"
python -m http.server 8080
# Then open http://localhost:8080
```

Or with Node.js:
```powershell
npx serve "d:\prectice project\website"
```

## Assets
- **Photos (`assets/images/`)** — 16 optimized couple photographs copied from `d:\prectice project\images`.
- **Music (`assets/music/`)** — Two royalty-free romantic piano tracks by Kevin MacLeod (CC BY, sourced from Incompetech):
  - `heartwarming.mp3`
  - `there-is-romance.mp3`
  Original copies are also saved in `d:\prectice project\music`.

## Personalization Notes
All edits (captions, uploaded photos, timeline dates, love letter text, and wishes) save automatically to your browser's `localStorage`. Use **Personalize → Export JSON** to save a permanent backup anytime.
