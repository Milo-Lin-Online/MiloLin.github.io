# js/ — what the site does

Every page loads these in this order:

1. **`settings.js`** — code settings: hero video, headshot, stars, on/off switches.
2. **`master-text-reader.js`** — reads `content/master-text.js`.
3. **`models.js`** — turns roles, pages and case studies into objects the page builder uses.
4. **`effects/`** — the moving parts: fish cursor, click splash, scroll reveal, whiteboard drag, hover tips.
5. **`components.js`** — builds the HTML for each piece: nav, whiteboard, roles, case studies, charts.
6. **`main.js`** — decides which page to show, draws it, and handles clicks. Always last.

Each file starts with a **VARIABLES** block for the settings you might change.
