/* =============================================================================
   MASTER TEXT READER - turns content/master-text.js into the data the pages
   are built from. You should never need to edit this file; the format it
   reads is explained at the top of master-text.js.
   ============================================================================= */

/* ---- VARIABLES ------------------------------------------------------------ */

/* The keys each block understands. Any other line in that block is text. */
var MASTER_KEYS = {
  'site': ['name', 'hero name', 'hero line', 'hello note', 'location', 'email', 'linkedin',
           'youtube', 'linktree', 'footer', 'page title', 'page description'],
  'home page': ['experience label', 'experience heading', 'skills label', 'skills heading',
                'case studies label', 'case studies heading', 'reels label', 'reel', 'empty reel',
                'connect label', 'connect heading', 'connect line', 'back to top',
                'roles shown', 'more roles', 'fewer roles',
                'work label', 'work heading', 'work'],
  'whiteboard': ['click me', 'note', 'photo caption', 'photo tip', 'currently', 'current role',
                 'credits', 'current tip', 'button', 'fish tip'],
  'buttons and labels': ['all work', 'related experience', 'reel', 'all case studies',
                         'visit live site', 'back to list', 'related work', 'tools', 'progression',
                         'locked heading', 'locked note', 'unlock', 'wrong password', 'unlocking',
                         'case studies band', 'locked missing'],
  'roles': ['id', 'role', 'org', 'short', 'when', 'location', 'mode', 'client', 'badge', 'logo',
            'pages', 'summary', 'tools', 'step', 'note'],
  'page': ['address', 'tagline', 'case studies', 'jump to', 'header image', 'header image phone', 'header wave'],
  'project': ['folder', 'image', 'video', 'stat', 'view', 'link', 'itch', 'layout'],
  'case study': ['address', 'folder', 'tags', 'client', 'role', 'year', 'link', 'cover', 'summary', 'locked',
                 'subtitle', 'card note', 'card group', 'link label'],
  'case section': ['image', 'triptych', 'video'],
};

/* Keys that may appear more than once; each one adds to a list. */
var MASTER_LIST_KEYS = ['reel', 'note', 'current role', 'button', 'step', 'image', 'video', 'stat', 'view', 'triptych', 'work', 'link', 'itch'];

/* --------------------------------------------------------------------------- */


var slugify = function (v) {
  return String(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
};
var splitParts = function (v) { return String(v).split('|').map(function (x) { return x.trim(); }); };
var splitCommas = function (v) { return String(v).split(',').map(function (x) { return x.trim(); }).filter(Boolean); };


/* Step 1: cut the text into blocks of lines. */
function readBlocks(text) {
  var blocks = [];
  var current = null;
  String(text).split(/\r?\n/).forEach(function (raw) {
    var line = raw.replace(/\s+$/, '');
    var head = /^\[([^\]:]+)(?::\s*(.*))?\]$/.exec(line.trim());
    if (head) {
      current = { kind: head[1].trim().toLowerCase(), title: (head[2] || '').trim(), lines: [] };
      blocks.push(current);
      return;
    }
    if (current) current.lines.push(line);
  });
  return blocks;
}


/* Step 2: read the lines of one block. Fields go in `fields`, text becomes
   paragraphs, and every `== Heading` opens a new entry in `groups`. */
function readLines(lines, keys, groupKeys) {
  var top = { fields: {}, paragraphs: [] };
  var target = top;
  var groups = [];
  var para = [];

  function endPara() {
    if (para.length) target.paragraphs.push(para.join(' '));
    para = [];
  }

  lines.forEach(function (line) {
    var t = line.trim();
    if (!t) { endPara(); return; }
    /* "### Heading" is a small heading inside a project; "- point" is a bullet. */
    if (/^###\s/.test(t)) { endPara(); target.paragraphs.push(t); return; }
    if (t.charAt(0) === '#') return;
    if (/^-\s/.test(t) && target === top) { endPara(); target.paragraphs.push(t); return; }

    if (t.indexOf('==') === 0) {
      endPara();
      target = { heading: t.slice(2).trim(), fields: {}, paragraphs: [] };
      groups.push(target);
      return;
    }
    var m = /^([A-Za-z][A-Za-z ]*?)\s*:\s*(.*)$/.exec(t);
    var allowed = target === top ? keys : (groupKeys || keys);
    if (m && allowed.indexOf(m[1].toLowerCase().replace(/\s+/g, ' ')) >= 0) {
      endPara();
      var key = m[1].toLowerCase().replace(/\s+/g, ' ');
      if (MASTER_LIST_KEYS.indexOf(key) >= 0) {
        (target.fields[key] = target.fields[key] || []).push(m[2].trim());
      } else {
        target.fields[key] = m[2].trim();
      }
      return;
    }
    para.push(t);
  });
  endPara();
  return { top: top, groups: groups };
}


/* Turns one video line ("link | caption") into { url, title }. */
function readVideo(v) {
  var p = splitParts(v);
  return { url: p[0], title: p[1] || '' };
}

/* "6.4K" -> 6400 */
function readNumber(v) {
  var m = /^([\d.,]+)\s*([kKmM]?)/.exec(String(v).trim());
  if (!m) return 0;
  var n = parseFloat(m[1].replace(/,/g, ''));
  if (/k/i.test(m[2])) n *= 1000;
  if (/m/i.test(m[2])) n *= 1000000;
  return Math.round(n);
}

function imagePath(folder, file) {
  if (/^(https?:)?\/\//.test(file)) return file;
  return SITE_ROOT + IMAGE_FOLDER + (folder ? folder.replace(/^\/+|\/+$/g, '') + '/' : '') + file;
}

function altFromFile(file) {
  return String(file).replace(/\.[a-z0-9]+$/i, '').replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' ');
}


/* Step 3: build the site's data out of the blocks. */
function readMasterText(text) {
  var data = {
    site: {}, home: { reels: [] }, board: {}, labels: {}, skills: [],
    roleGroups: [], pages: [], caseStudies: [],
  };
  var page = null;
  var get = function (f, k, fallback) { return f[k] != null && f[k] !== '' ? f[k] : (fallback || ''); };

  readBlocks(text).forEach(function (block) {
    var kind = block.kind;

    if (kind === 'site') {
      var s = readLines(block.lines, MASTER_KEYS.site).top.fields;
      data.site = {
        name: get(s, 'name'), heroName: get(s, 'hero name', get(s, 'name')),
        heroLine: get(s, 'hero line'), helloNote: get(s, 'hello note'),
        location: get(s, 'location'), email: get(s, 'email'),
        linkedin: get(s, 'linkedin'), youtube: get(s, 'youtube'), linktree: get(s, 'linktree'),
        footer: get(s, 'footer'), pageTitle: get(s, 'page title'), pageDescription: get(s, 'page description'),
      };
    }

    else if (kind === 'home page') {
      var h = readLines(block.lines, MASTER_KEYS['home page']).top.fields;
      data.home = {
        experienceLabel: get(h, 'experience label'), experienceHeading: get(h, 'experience heading'),
        skillsLabel: get(h, 'skills label'), skillsHeading: get(h, 'skills heading'),
        casesLabel: get(h, 'case studies label'), casesHeading: get(h, 'case studies heading'),
        reelsLabel: get(h, 'reels label'), emptyReel: get(h, 'empty reel'),
        connectLabel: get(h, 'connect label'), connectHeading: get(h, 'connect heading'),
        connectLine: get(h, 'connect line'), backToTop: get(h, 'back to top'),
        rolesShown: parseInt(get(h, 'roles shown', '4'), 10),
        moreRoles: get(h, 'more roles', 'Click the jellyfish for {n} more roles'),
        fewerRoles: get(h, 'fewer roles', 'Show fewer roles'),
        workLabel: get(h, 'work label'), workHeading: get(h, 'work heading'),
        /* work: Title | picture (in img/, or a web address) | where it links */
        work: (h.work || []).map(function (w) {
          var p = splitParts(w);
          var pic = p[1] || '';
          if (pic && !/^(https?:)?\/\//.test(pic)) pic = SITE_ROOT + 'img/' + pic;
          return { title: p[0], src: pic, link: p[2] || '' };
        }),
        reels: (h.reel || []).map(function (r) {
          var p = splitParts(r);
          return { label: p[0], id: p[1] || slugify(p[0]), url: p[2] || null };
        }),
      };
    }

    else if (kind === 'whiteboard') {
      var w = readLines(block.lines, MASTER_KEYS.whiteboard).top.fields;
      data.board = {
        clickMe: get(w, 'click me'), photoCaption: get(w, 'photo caption'), photoTip: get(w, 'photo tip'),
        currently: get(w, 'currently'), credits: get(w, 'credits'), currentTip: get(w, 'current tip'),
        fishTip: get(w, 'fish tip'),
        notes: (w.note || []).map(function (n) {
          var p = splitParts(n); return { title: p[0], blurb: p[1] || '', go: p[2] || 'home' };
        }),
        currentRoles: (w['current role'] || []).map(function (r) {
          var p = splitParts(r); return { role: p[0], org: p[1] || '', when: p[2] || '' };
        }),
        buttons: (w.button || []).map(function (b) {
          var p = splitParts(b); return { label: p[0], icon: p[1] || 'file', href: p[2] || '#', tip: p[3] || '' };
        }),
      };
    }

    else if (kind === 'skills') {
      readLines(block.lines, []).groups.forEach(function (g) {
        var p = splitParts(g.heading);
        data.skills.push({ name: p[0], color: p[1] || 'ocean', items: splitCommas(g.paragraphs.join(', ')) });
      });
    }

    else if (kind === 'buttons and labels') {
      var lb = readLines(block.lines, MASTER_KEYS['buttons and labels']).top.fields;
      data.labels = {
        allWork: get(lb, 'all work'), related: get(lb, 'related experience'), reel: get(lb, 'reel'),
        allCases: get(lb, 'all case studies'), visit: get(lb, 'visit live site'),
        backToList: get(lb, 'back to list'), relatedWork: get(lb, 'related work'),
        tools: get(lb, 'tools'), progression: get(lb, 'progression'),
        casesBand: get(lb, 'case studies band', 'Case Studies:'),
        /* An empty "locked heading:" line means no heading at all. */
        lockedHeading: lb['locked heading'] != null ? lb['locked heading'] : 'This case study is password protected',
        lockedNote: get(lb, 'locked note', 'It covers confidential work.'),
        unlock: get(lb, 'unlock', 'Unlock'),
        wrongPassword: get(lb, 'wrong password', 'That password didn\u2019t work.'),
        unlocking: get(lb, 'unlocking', 'Unlocking\u2026'),
        lockedMissing: get(lb, 'locked missing', 'This case study didn\u2019t load. Check your connection and try again.'),
      };
    }

    else if (kind === 'roles') {
      data.roleGroups = readRoles(block.lines);
    }

    else if (kind === 'page') {
      var pg = readLines(block.lines, MASTER_KEYS.page).top;
      page = {
        key: get(pg.fields, 'address', slugify(block.title)),
        label: block.title,
        tagline: get(pg.fields, 'tagline'),
        intro: pg.paragraphs,
        showsCaseStudies: /^y/i.test(get(pg.fields, 'case studies')),
        jumpTo: splitCommas(get(pg.fields, 'jump to')),
        headerImage: pg.fields['header image'] ? imagePath('', pg.fields['header image']) : '',
        headerImagePhone: pg.fields['header image phone'] ? imagePath('', pg.fields['header image phone']) : '',
        headerWave: pg.fields['header wave'] ? imagePath('', pg.fields['header wave']) : '',
        projects: [],
      };
      data.pages.push(page);
    }

    else if (kind === 'project') {
      /* A "### Heading" line starts a part of the project: its own words and
         its own pictures (image: lines written under that heading). */
      var partLines = [[]];
      block.lines.forEach(function (ln) {
        if (/^\s*###\s/.test(ln)) partLines.push([ln]);
        else partLines[partLines.length - 1].push(ln);
      });
      var pj = readLines(partLines[0], MASTER_KEYS.project).top;
      var f = pj.fields;
      var folder = get(f, 'folder');
      var toImage = function (file) { return { src: imagePath(folder, file), alt: altFromFile(file), file: file }; };
      var toVideo = function (v) {
        var vid = readVideo(v);
        if (!/^(https?:)?\/\//.test(vid.url) && /\.(mp4|webm|mov)$/i.test(vid.url)) vid.url = imagePath(folder, vid.url);
        return vid;
      };
      var parts = partLines.slice(1).map(function (lines) {
        var heading = lines[0].trim().replace(/^###\s+/, '');
        var r = readLines(lines.slice(1), ['image', 'video']).top;
        return { heading: heading, description: r.paragraphs,
                 images: (r.fields.image || []).map(toImage), videos: (r.fields.video || []).map(toVideo) };
      });
      var project = {
        name: block.title,
        slug: slugify(block.title),
        description: pj.paragraphs,
        images: (f.image || []).map(toImage),
        videos: (f.video || []).map(toVideo),
        parts: parts,
        /* link: web address | button words  (as many as you like) */
        links: (f.link || []).map(function (l) { var p = splitParts(l); return { url: p[0], label: p[1] || p[0] }; }),
        /* itch: game number | game page  (the number is in the game page's "Embed" box) */
        itch: (f.itch || []).map(function (l) { var p = splitParts(l); return { id: p[0], url: p[1] || '' }; }),
        /* layout: wall  -> pictures in a click-to-enlarge wall instead of a scrolling strip */
        layout: get(f, 'layout'),
        stats: (f.stat || []).map(function (st) {
          var p = splitParts(st); return { label: p[0], value: p[1] || '', note: p[2] || '' };
        }),
        /* view: title | views | then, in any order: "mine", "109 likes", a date, a link */
        views: (f.view || []).map(function (v) {
          var p = splitParts(v);
          var row = { title: p[0], views: readNumber(p[1]), date: '', likes: 0, mine: false, link: '' };
          p.slice(2).forEach(function (part) {
            if (!part) return;
            if (/^https?:\/\//i.test(part)) row.link = part;
            else if (/^mine$/i.test(part)) row.mine = true;
            else if (/likes?$/i.test(part)) row.likes = readNumber(part);
            else row.date = part;
          });
          return row;
        }),
      };
      if (page) page.projects.push(project);
    }

    else if (kind === 'case study') {
      var cs = readLines(block.lines, MASTER_KEYS['case study'], MASTER_KEYS['case section']);
      var cf = cs.top.fields;
      var cfolder = get(cf, 'folder');
      data.caseStudies.push({
        id: get(cf, 'address', slugify(block.title)),
        title: block.title,
        client: get(cf, 'client'), role: get(cf, 'role'), year: get(cf, 'year'), link: get(cf, 'link'),
        tags: splitCommas(get(cf, 'tags')),
        summary: get(cf, 'summary'),
        subtitle: get(cf, 'subtitle'),
        cardNote: get(cf, 'card note'),
        cardGroup: get(cf, 'card group'),
        linkLabel: get(cf, 'link label'),
        cover: cf.cover ? { src: imagePath(cfolder, cf.cover), file: cf.cover } : null,
        folder: cfolder,
        /* locked: yes -> the text and slides are encrypted in locked-study.js in its folder */
        locked: /^y/i.test(get(cf, 'locked')),
        lockedSrc: imagePath(cfolder, 'locked-study.js'),
        sections: cs.groups.map(function (g) {
          var images = [];
          (g.fields.triptych || []).forEach(function (line) {
            splitCommas(line).forEach(function (file) {
              images.push({ src: imagePath(cfolder, file), alt: altFromFile(file), file: file, triptych: true });
            });
          });
          (g.fields.image || []).forEach(function (file) {
            images.push({ src: imagePath(cfolder, file), alt: altFromFile(file), file: file, triptych: false });
          });
          var vid = (g.fields.video || [])[0];
          return {
            heading: g.heading,
            body: g.paragraphs,
            images: images,
            video: vid ? { kind: 'link', src: readVideo(vid).url } : null,
          };
        }),
      });
    }
  });

  return data;
}


/* The [ROLES] block: == starts a group, id: starts a role. */
function readRoles(lines) {
  var groups = [];
  var group = null;
  var role = null;
  var keys = MASTER_KEYS.roles;

  function closeRole() {
    if (role && group && (role.role || role.org)) group.items.push(role);
    role = null;
  }

  lines.forEach(function (raw) {
    var t = raw.trim();
    if (!t || t.charAt(0) === '#') return;
    if (t.indexOf('==') === 0) {
      closeRole();
      group = { label: t.slice(2).trim(), note: '', items: [] };
      group.key = slugify(group.label);
      groups.push(group);
      return;
    }
    if (!group) return;
    if (t.indexOf('- ') === 0) { if (role) role.bullets.push(t.slice(2).trim()); return; }
    var m = /^([A-Za-z][A-Za-z ]*?)\s*:\s*(.*)$/.exec(t);
    if (!m) return;
    var key = m[1].toLowerCase().replace(/\s+/g, ' ');
    var val = m[2].trim();
    if (keys.indexOf(key) < 0) return;
    if (key === 'note' && !role) { group.note = val; return; }
    if (key === 'id') { closeRole(); role = { id: val, bullets: [], tools: [], lanes: [], progression: [] }; return; }
    if (!role) return;
    if (key === 'when') {
      var parts = val.split(/\s*[-\u2013\u2014]\s*/);
      role.start = (parts[0] || '').trim();
      var tail = (parts[1] || '').trim();
      role.end = !tail || /^(present|now)$/i.test(tail) ? null : tail;
    }
    else if (key === 'tools') role.tools = splitCommas(val);
    else if (key === 'pages') role.pagesNamed = splitCommas(val);
    else if (key === 'short') role.orgShort = val;
    else if (key === 'logo') role.logo = val ? (/[\/:]/.test(val) ? val : SITE_ROOT + LOGO_FOLDER + val) : null;
    else if (key === 'step') { var p = splitParts(val); role.progression.push({ role: p[0], note: p[1] || '' }); }
    else role[key] = val;
  });
  closeRole();
  return groups.filter(function (g) { return g.items.length; });
}
