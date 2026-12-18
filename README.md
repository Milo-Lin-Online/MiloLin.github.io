# milolinonline.com

Plain HTML, CSS and JavaScript. No build step and nothing to install. GitHub only hosts the files.

## What's where

```
index.html                 the home page
product/ motiongraphics/   one folder per page, each with a small index.html
cgi/ other-projects/
hop-or-croak/ ...          one folder per case study
404.html                   shows any address that has no folder (new case studies, links to a role)

content/master-text.js     EVERY WORD ON THE SITE. Edit this one.
content/unused-text.txt    old text that never showed on the site, kept so nothing is lost

css/variables.css          colours, fonts, text sizes, spacing (edit these)
css/style.css              the look
css/responsive.css         how the layout changes for phones and tablets

js/settings.js             code settings: hero video, headshot, stars, on/off switches
js/master-text-reader.js   reads the master text
js/models.js               roles, pages and case studies as objects
js/components.js           builds the HTML for each piece of the page
js/main.js                 page switching, clicks, effects
js/effects/                fish cursor, click splash, scroll reveal, whiteboard drag, hover tips

img/site/                  your headshot
img/logos/                 company logos
img/<page>/<project>/      pictures for each project, e.g. img/cgi/2-24-hour-animation-challenge/
img/case-studies/<study>/  pictures for each case study
video/hero.mp4             the video behind your name
fonts/                     your own font files, if you add any
tools/check.html           checks every picture and video the site uses
```

Every code file starts with a **VARIABLES** block. The settings you're likely to change are there.

## Changing the site

| To change… | Edit |
|---|---|
| any words | `content/master-text.js` |
| colours, fonts, sizes | `css/variables.css` |
| the hero video or headshot | replace the file, or the path in `js/settings.js` |

Push, and it's live in about a minute. Hard-refresh (Cmd+Shift+R) if you still see the old version.

### Add a photo

1. Export it as `.webp` or `.jpg`, no wider than 2000px.
2. Put it in the project's folder under `img/`. The folder is named on the project's `folder:` line in the master text.
3. Add a line under that project or case-study section: `image: 05-new-shot.webp`
4. Open `tools/check.html` to confirm it was found.

The site can't see inside folders on its own, so step 3 is what makes a photo appear. The checker's **Look for unused pictures** button lists photos sitting in `img/` that no line uses yet.

### Add a project, case study or page

Copy an existing `[PROJECT: …]`, `[CASE STUDY: …]` or `[PAGE: …]` block in the master text and change it. Order on the site follows the order in the file. A new case study works at `/its-address` straight away. Making a folder with its own `index.html` is optional; it only gives the page its own title in link previews.

## Previewing before you push

Double-click `index.html`. Everything works from your computer except the YouTube players.

## GitHub settings (once)

Settings → Pages → Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.

## Password-protected case studies

Two case studies (NPE Tournament Grounds, Crafting Flashbacks) sit behind a password.
Their title, client and summary are public lines in the master text. Their text and slides are
encrypted inside `locked-study.js` in each study's folder, so the repo never contains them readable.

To change one, open `tools/lock.html`. Type the address and password, choose the current
`locked-study.js`, press **Open**, edit, then **Lock and download**. Put the new file back in the
same folder and push. To lock a new study, add `locked: yes` to its block in the master text and
make its `locked-study.js` with the same tool.
