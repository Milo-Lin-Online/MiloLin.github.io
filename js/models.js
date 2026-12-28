/* =============================================================================
   MODELS - small classes that wrap the data from the master text so the page
   builder can ask simple questions: "what dates does this role show?",
   "which roles belong on this page?".
   ============================================================================= */

/* ---- VARIABLES ------------------------------------------------------------ */
var PRESENT_WORD = 'Present';   /* shown when a role has no end date */
var NOW_WORD     = 'now';       /* the small "· now" after a current role */
/* --------------------------------------------------------------------------- */


class Experience {
  constructor(d) {
    this.id = d.id;
    this.role = d.role || '';
    this.org = d.org || '';
    this.orgShort = d.orgShort || d.org || '';
    this.start = d.start || '';
    this.end = d.end === undefined ? null : d.end;
    this.location = d.location || '';
    this.mode = d.mode || '';
    this.client = d.client || '';
    this.summary = d.summary || '';
    this.bullets = d.bullets || [];
    this.tools = d.tools || [];
    this.lanes = d.lanes || [];
    this.logo = d.logo || null;
    this.kindLabel = (d.badge || 'Role').toUpperCase();
    this.progression = d.progression || [];
  }
  get isCurrent() { return this.end === null; }
  get hasProgression() { return this.progression.length > 1; }
  get period() { return this.start ? this.start + ' \u2014 ' + (this.end || PRESENT_WORD) : ''; }
  get initials() {
    var words = this.orgShort.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/)
      .reduce(function (a, w) { return a.concat(w.split(/(?=[A-Z][a-z])/)); }, []).filter(Boolean);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return (words[0] || '\u00b7\u00b7').slice(0, 2).toUpperCase();
  }
  get contextLine() {
    if (this.client) return ['Client: ' + this.client, this.mode].filter(Boolean).join(' \u00b7 ');
    return [this.location, this.mode].filter(Boolean).join(' \u00b7 ');
  }
  belongsTo(key) { return this.lanes.indexOf(key) >= 0; }
}

class ExperienceGroup {
  constructor(g) { this.key = g.key; this.label = g.label; this.note = g.note || ''; this.items = g.items || []; }
  forLane(key) { return this.items.filter(function (e) { return e.belongsTo(key); }); }
}

class Lane {
  constructor(p) {
    this.key = p.key;
    this.label = p.label;
    this.tagline = p.tagline;
    this.intro = p.intro || [];
    this.showsCaseStudies = p.showsCaseStudies;
    this.jumpTo = p.jumpTo || [];
    this.headerImage = p.headerImage || '';
    this.headerImagePhone = p.headerImagePhone || this.headerImage;
    this.headerWave = p.headerWave || '';
    this.projects = p.projects || [];
  }
}

class Portfolio {
  constructor(data) {
    this.data = data;
    this.lanes = data.pages.map(function (p) { return new Lane(p); });
    var lanes = this.lanes;
    /* A role's "pages:" line names pages by their menu name or address. */
    var keyFor = function (name) {
      var n = String(name).toLowerCase();
      var hit = lanes.find(function (l) { return l.label.toLowerCase() === n || l.key === n; });
      return hit ? hit.key : null;
    };
    this.groups = data.roleGroups.map(function (g) {
      return new ExperienceGroup({
        key: g.key, label: g.label, note: g.note,
        items: g.items.map(function (r) {
          r.lanes = (r.pagesNamed || []).map(keyFor).filter(Boolean);
          return new Experience(r);
        }),
      });
    });
    this.caseStudies = data.caseStudies;
  }
  lane(key) { return this.lanes.find(function (l) { return l.key === key; }) || null; }
  groupsForLane(key) {
    return this.groups
      .map(function (g) { return new ExperienceGroup({ key: g.key, label: g.label, note: g.note, items: g.forLane(key) }); })
      .filter(function (g) { return g.items.length > 0; });
  }
  get allImages() {
    var out = [];
    this.lanes.forEach(function (l) { l.projects.forEach(function (p) {
      out = out.concat(p.images);
      (p.parts || []).forEach(function (pt) { out = out.concat(pt.images); });
    }); });
    return out;
  }
}
