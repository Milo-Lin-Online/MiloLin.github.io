# milolinonline.com

A plain website: HTML pages, CSS for the look, JavaScript for the behaviour, and pictures.
There is no build step. GitHub only hosts these files exactly as they are.

## The layout, and why

It follows the standard layout used by website templates (Start Bootstrap and others):
pages at the top, then one folder per kind of file.

```
index.html                    home page
product.html                  one file per page in the menu
motiongraphics.html
cgi.html
other-projects.html
wuthering-heights-epk.html    one file per case study
packs-studio-tool.html
way-of-boats.html
hop-or-croak.html
garden-society.html
tournament-grounds.html
crafting-flashbacks.html
404.html                      any other address: links to one role, a new case study

content/    the words        → master-text.js holds every word on the site
css/        the look         → variables.css holds every colour, font and size
js/         the behaviour    → settings.js holds the code settings
img/        the pictures     → one folder per project
video/      the hero video
fonts/      font files
tools/      check.html and lock.html, helpers for you

README.md   this file
.nojekyll   tells GitHub to serve the files as they are (don't delete)
.gitignore  tells Git to ignore Mac/Windows clutter files
```

**Why it matters:** each kind of file has exactly one home, so you always know where to look.
Every page file is the same short shell; the words come from `content/master-text.js`,
so a text change never means touching HTML. Each folder has its own README that GitHub
shows when you open the folder.

## How a page loads

1. The browser opens a page file, e.g. `cgi.html` (the address is `/cgi`; GitHub leaves off the `.html`).
2. It loads the three CSS files from `css/`.
3. It loads `content/master-text.js` (the words), then the files in `js/`.
4. `js/main.js` reads the address, picks the page, and builds it from the words and pictures.

If any of `content/`, `css/` or `js/` is missing, the page comes up blank.

## Changing the site

| To change… | Edit |
|---|---|
| any words | `content/master-text.js` |
| colours, fonts, sizes | `css/variables.css` |
| the hero video or headshot | replace the file in `video/` or `img/site/` |
| a locked case study | open `tools/lock.html` |

Push, wait about a minute, then hard-refresh (Cmd+Shift+R).

**Add a photo:** put it in the project's folder under `img/`, then add `image: file-name.webp`
under that project in the master text. Open `tools/check.html` to confirm it was found.

**Add a project or case study:** copy a `[PROJECT: …]` or `[CASE STUDY: …]` block in the master
text. Its address works straight away. For a case study, you can also copy `hop-or-croak.html`
to `new-address.html`, which gives the page its own title in link previews.

## GitHub settings (once)

Settings → Pages → Build and deployment → Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.

## Previewing on your computer

Double-click `index.html`. Everything works except YouTube videos.
