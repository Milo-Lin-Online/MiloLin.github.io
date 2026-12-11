# Case studies

Each case study is one folder. The site reads the folder and builds the page.

```
content/
  casestudy1/
    info.txt              the title, client, role, year, summary
    cover.jpg             the picture on the index card   (optional)

    01_The brief.txt      a section — the name after the number is the heading
    01_hero.jpg           images with the same number sit under that section
    01_context.jpg

    02_What I did.txt
    02_process-a.jpg
    02_process-b.jpg

    03_Outcome.txt
```

## info.txt

One `key: value` per line. Only `title` is required.

```
title: Way of Boats
client: Personal project
role: Design, build and game economy
year: 2025
summary: One sentence, shown on the index card.
tags: Supabase, Web build, Game design
link: https://example.com/the-live-thing
```

`link:` adds a "Visit the live site" button under the summary. Leave it out
and no button appears.

## Video

Two ways, both tied to a section number:

```
05_Demo.txt           the section, same as any other
05_video.txt          paste a YouTube or Vimeo link on one line
05_demo.mp4           or drop a video file instead
```

A file wins over a link for the same section. Lines starting with `#` in
`NN_video.txt` are comments, so the placeholder shows nothing until you paste
a real link in.

## The rules

- **Numbers set the order.** `10_` comes after `9_`, because they're compared
  as numbers, not as text.
- **The filename is the heading.** `01_The-brief.txt` and `01_The brief.txt`
  both read "The brief".
- **A blank line starts a new paragraph.**
- **Text only, images only, or both.** A section with just a `.txt` is prose.
  A section with just images is a gallery. Mix them however you like.
- **One image runs full width**; two or more share a row.
- **Add a study** by copying a folder and renaming it `casestudy3`.
- **Remove one** by deleting its folder. Nothing else to change.

Images: `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.avif`. Run anything off
your phone through `tools/convert_photo.py` first — iPhone exports are
Display P3 and look washed out otherwise.
