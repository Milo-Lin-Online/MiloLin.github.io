# img/ — pictures

```
img/site/                 your headshot
img/logos/                company logos for the roles
img/cgi/<project>/        pictures for each CGI project
img/case-studies/<study>/ pictures for each case study
```

A project's folder is named on its `folder:` line in `content/master-text.js`.
Adding a picture takes two steps: put the file in the folder, then add an `image:` line
for it in the master text. Export pictures as `.webp` or `.jpg`, no wider than 2000px.

The two password-protected case studies keep their text and slides encrypted in
`locked-study.js` inside their folder. Change those with `tools/lock.html`.
