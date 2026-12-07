# Wedding Invitation Template

Standalone HTML/CSS/JS recreation of the **Kalyana Mandapam** multi-scene wedding invitation experience, driven by a single configuration file (`invite.config.js`).

## Files
- `index.html` — Page structure for all 7 scenes + Entry Gate + Music Bell
- `invite.config.js` — **Edit this file** to change couple names, parents, dates, venue, events ("flow"), verse, music, photos, and RSVP endpoint
- `styles.css` — All visual styling, animations, parallax, and reduced-motion rules
- `app.js` — Scene engine (hydrates HTML from config, builds the dynamic S-curve SVG footprint trail for any number of events, runs countdown, RSVP, `.ics` calendar export, Web Share, and music bell)

## How to Change Names & Flow
Open `invite.config.js` and edit:
1. **Couple & Families:** `groom`, `bride`, `footer.familyOne`, `footer.familyTwo`, `venue`, `dateRangeShort`, `dateRangeHero`, `countdown.target`.
2. **Event Flow (`events` array):** Add, remove, or reorder event objects. `app.js` automatically recalculates:
   - The S-curve SVG path height & anchor points
   - Alternating left/right event cards and walking footprints along the curve
   - `.ics` calendar events
   - RSVP celebration toggle pills
3. **Media (optional):** Drop photos/video/audio into an `assets/` folder and set their paths in `groom.photo`, `bride.photo`, `media.heroVideoMp4`, and `media.music`.
4. **RSVP Backend:** Set `rsvpEndpoint` (e.g. `/api/rsvp` or a Formspree endpoint). When left empty (`""`), RSVPs save locally in `localStorage` for offline testing.

## Preview Locally
You can open `index.html` directly in a browser, or run any static server inside this folder:
```bash
npx serve .
```
