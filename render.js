/* Portfolio data checks and HTML rendering (every value escaped, only https and mailto links). Browser: window.Folio. Node: require('./render.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Folio = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function safeUrl(u) { u = String(u || '').trim(); return /^(https:\/\/|mailto:)[^\s"'<>]+$/i.test(u) ? u : ''; }
  /** list of human-readable problems in the data file */
  function validate(d) {
    var e = []; if (!d || typeof d !== 'object') return ['The file is not a JSON object.'];
    if (!d.name) e.push('Add your "name".');
    (d.links || []).forEach(function (l, i) { if (!safeUrl(l.url)) e.push('Link ' + (i + 1) + ' needs a URL that starts with https:// or mailto:.'); });
    (d.projects || []).forEach(function (p, i) { if (!p.name) e.push('Project ' + (i + 1) + ' needs a "name".'); if (p.url && !safeUrl(p.url)) e.push('Project ' + (i + 1) + ' has a URL that is not https.'); if (p.tags && !Array.isArray(p.tags)) e.push('Project ' + (i + 1) + ' "tags" should be a list.'); });
    if (d.skills && !Array.isArray(d.skills)) e.push('"skills" should be a list.');
    if (d.accent && !/^#[0-9a-f]{6}$/i.test(d.accent)) e.push('"accent" should be a colour like #1e9fe6.');
    if (d.photo && !/^https:\/\//i.test(d.photo)) e.push('"photo" needs a URL that starts with https://.');
    if (d.email && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(d.email)) e.push('"email" does not look like an email address.');
    (d.projects || []).forEach(function (p, i) { if (p.demo && !safeUrl(p.demo)) e.push('Project ' + (i + 1) + ' "demo" needs an https:// URL.'); if (p.image && !/^https:\/\//i.test(p.image)) e.push('Project ' + (i + 1) + ' "image" needs an https:// URL.'); });
    return e;
  }
  function tags(d) { var s = {}; (d.projects || []).forEach(function (p) { (p.tags || []).forEach(function (t) { s[t] = 1; }); }); return Object.keys(s).sort(); }
  function link(url, text, cls) { var u = safeUrl(url); return u ? '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(u) + '"' + (/^https/i.test(u) ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(text) + '</a>' : esc(text); }
  function initials(name) { return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join(''); }
  var SECTIONS = [['about', 'About'], ['stats', 'In numbers'], ['services', 'What I do'], ['skills', 'Skills'], ['projects', 'Projects'], ['experience', 'Experience'], ['education', 'Education'], ['certifications', 'Certificates'], ['languages', 'Languages'], ['contact', 'Contact']];
  function has(d, k) { if (k === 'contact') return !!d.email; var v = d[k]; return Array.isArray(v) ? v.length > 0 : !!v; }
  /** sections present, for the page menu */
  function nav(d) { return SECTIONS.filter(function (x) { return has(d, x[0]); }).map(function (x) { return { id: x[0], label: x[1] }; }); }
  /** featured first, then by sort mode: 'year' (newest), 'name' */
  function sortProjects(list, mode) { return (list || []).map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) { if (!!b.p.featured - !!a.p.featured) return !!b.p.featured - !!a.p.featured; if (mode === 'year') return (+b.p.year || 0) - (+a.p.year || 0) || a.i - b.i; if (mode === 'name') return String(a.p.name).localeCompare(String(b.p.name)); return a.i - b.i; }).map(function (x) { return x.p; }); }
  function matches(p, q) { q = String(q || '').trim().toLowerCase(); return !q || [p.name, p.text, (p.tags || []).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0; }
  /** schema.org Person data for search engines */
  function jsonLd(d) { var o = { '@context': 'https://schema.org', '@type': 'Person', name: d.name || '' }; if (d.title) o.jobTitle = d.title; if (d.about) o.description = d.about; var same = (d.links || []).map(function (l) { return safeUrl(l.url); }).filter(function (u) { return /^https/.test(u); }); if (same.length) o.sameAs = same; if (d.skills && d.skills.length) o.knowsAbout = d.skills; return JSON.stringify(o).replace(/</g, '\\u003c'); }
  /** mailto link with subject and body */
  function mailto(email, subject, body) { if (!email || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) return ''; return 'mailto:' + email + '?subject=' + encodeURIComponent(subject || '') + '&body=' + encodeURIComponent(body || ''); }
  function render(d) {
    var h = [], nv = nav(d);
    if (d.accent && /^#[0-9a-f]{6}$/i.test(d.accent)) h.push('<style>:root{--blue:' + d.accent + '}</style>');
    if (nv.length > 2) h.push('<nav class="secnav" aria-label="Sections">' + nv.map(function (x) { return '<a href="#' + x.id + '">' + esc(x.label) + '</a>'; }).join('') + '</nav>');
    h.push('<section class="hero">' + (d.photo && /^https:\/\/[^\s"'<>]+$/i.test(d.photo) ? '<img class="avatar photo" src="' + esc(d.photo) + '" alt="' + esc(d.name) + '">' : '<div class="avatar" aria-hidden="true">' + esc(initials(d.name)) + '</div>') + '<div><h1>' + esc(d.name) + '</h1>' + (d.title ? '<p class="lead">' + esc(d.title) + '</p>' : '') + '<p class="links">' + (d.links || []).map(function (l) { return link(l.url, l.label || l.url, 'pill'); }).join(' ') + '</p></div></section>');
    if (d.location || d.available) h.push('<p class="meta">' + (d.location ? '📍 ' + esc(d.location) : '') + (d.location && d.available ? ' · ' : '') + (d.available ? '<span class="avail">' + esc(d.available === true ? 'Open to work' : d.available) + '</span>' : '') + '</p>');
    if (d.about) h.push('<section id="about"><h2>About</h2><p>' + esc(d.about) + '</p></section>');
    if (d.stats && d.stats.length) h.push('<section id="stats"><h2 class="sr">In numbers</h2><div class="stats">' + d.stats.map(function (x) { return '<div><b>' + esc(x.value) + '</b>' + esc(x.label) + '</div>'; }).join('') + '</div></section>');
    if (d.services && d.services.length) h.push('<section id="services"><h2>What I do</h2><div class="grid">' + d.services.map(function (x) { return '<article class="svc"><h3>' + esc(x.icon ? x.icon + ' ' : '') + esc(x.name) + '</h3>' + (x.text ? '<p>' + esc(x.text) + '</p>' : '') + '</article>'; }).join('') + '</div></section>');
    if (d.skills && d.skills.length) h.push('<section id="skills"><h2>Skills</h2><ul class="skills">' + d.skills.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>');
    if (d.projects && d.projects.length) {
      var t = tags(d);
      h.push('<section id="projects"><h2>Projects</h2><div class="ptools"><input type="search" class="psearch" placeholder="Search projects" aria-label="Search projects"><select class="psort" aria-label="Sort projects"><option value="">My order</option><option value="year">Newest</option><option value="name">A to Z</option></select></div>' + (t.length ? '<div class="filters" role="group" aria-label="Filter projects"><button type="button" data-tag="" aria-pressed="true">All</button>' + t.map(function (x) { return '<button type="button" data-tag="' + esc(x) + '" aria-pressed="false">' + esc(x) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="grid pgrid">' + sortProjects(d.projects).map(function (p) { return '<article class="proj' + (p.featured ? ' feat' : '') + '" data-tags="' + esc((p.tags || []).join(' ')) + '" data-name="' + esc(p.name) + '" data-year="' + esc(p.year || '') + '">' + (p.image && /^https:\/\/[^\s"'<>]+$/i.test(p.image) ? '<img src="' + esc(p.image) + '" alt="" loading="lazy">' : '') + '<h3>' + link(p.url, p.name) + (p.featured ? ' <span class="star" title="Featured">★</span>' : '') + '</h3>' + (p.year ? '<p class="yr">' + esc(p.year) + '</p>' : '') + (p.text ? '<p>' + esc(p.text) + '</p>' : '') + (safeUrl(p.demo) ? '<p class="plinks">' + link(p.demo, 'Live demo', 'pill') + (safeUrl(p.url) ? ' ' + link(p.url, 'Source', 'pill') : '') + '</p>' : '') + (p.tags && p.tags.length ? '<p class="tags">' + p.tags.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p>' : '') + '</article>'; }).join('') + '</div></section>');
    }
    if (d.experience && d.experience.length) h.push('<section id="experience"><h2>Experience</h2><ol class="xp">' + d.experience.map(function (x) { return '<li><span class="when">' + esc(x.when) + '</span><div><strong>' + esc(x.what) + '</strong>' + (x.where ? ' · ' + esc(x.where) : '') + (x.text ? '<p>' + esc(x.text) + '</p>' : '') + '</div></li>'; }).join('') + '</ol></section>');
    if (d.education && d.education.length) h.push('<section id="education"><h2>Education</h2><ol class="xp">' + d.education.map(function (x) { return '<li><span class="when">' + esc(x.when) + '</span><div><strong>' + esc(x.what) + '</strong>' + (x.where ? ' · ' + esc(x.where) : '') + '</div></li>'; }).join('') + '</ol></section>');
    if (d.certifications && d.certifications.length) h.push('<section id="certifications"><h2>Certificates</h2><ul class="certs">' + d.certifications.map(function (x) { return '<li>' + (x.url ? link(x.url, x.name) : esc(x.name)) + (x.by ? ' · ' + esc(x.by) : '') + (x.year ? ' · ' + esc(x.year) : '') + '</li>'; }).join('') + '</ul></section>');
    if (d.languages && d.languages.length) h.push('<section id="languages"><h2>Languages</h2><ul class="skills">' + d.languages.map(function (x) { return '<li>' + esc(typeof x === 'string' ? x : x.name + (x.level ? ' · ' + x.level : '')) + '</li>'; }).join('') + '</ul></section>');
    if (d.email && mailto(d.email)) h.push('<section id="contact"><h2>Contact</h2><form class="contact" data-email="' + esc(d.email) + '"><label class="field">Your name<input name="n" required maxlength="80"></label><label class="field">Message<textarea name="m" rows="4" required maxlength="2000"></textarea></label><button class="primary" type="submit">Write an email</button><p class="note">This opens your email app with the message ready to send.</p></form></section>');
    return h.join('\n');
  }
  return { SECTIONS: SECTIONS, nav: nav, sortProjects: sortProjects, matches: matches, jsonLd: jsonLd, mailto: mailto, esc: esc, safeUrl: safeUrl, validate: validate, tags: tags, render: render, initials: initials };
});
