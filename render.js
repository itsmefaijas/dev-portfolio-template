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
    return e;
  }
  function tags(d) { var s = {}; (d.projects || []).forEach(function (p) { (p.tags || []).forEach(function (t) { s[t] = 1; }); }); return Object.keys(s).sort(); }
  function link(url, text, cls) { var u = safeUrl(url); return u ? '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(u) + '"' + (/^https/i.test(u) ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(text) + '</a>' : esc(text); }
  function initials(name) { return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join(''); }
  function render(d) {
    var h = [];
    h.push('<section class="hero"><div class="avatar" aria-hidden="true">' + esc(initials(d.name)) + '</div><div><h1>' + esc(d.name) + '</h1>' + (d.title ? '<p class="lead">' + esc(d.title) + '</p>' : '') + '<p class="links">' + (d.links || []).map(function (l) { return link(l.url, l.label || l.url, 'pill'); }).join(' ') + '</p></div></section>');
    if (d.about) h.push('<section><h2>About</h2><p>' + esc(d.about) + '</p></section>');
    if (d.skills && d.skills.length) h.push('<section><h2>Skills</h2><ul class="skills">' + d.skills.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>');
    if (d.projects && d.projects.length) {
      var t = tags(d);
      h.push('<section><h2>Projects</h2>' + (t.length ? '<div class="filters" role="group" aria-label="Filter projects"><button type="button" data-tag="" aria-pressed="true">All</button>' + t.map(function (x) { return '<button type="button" data-tag="' + esc(x) + '" aria-pressed="false">' + esc(x) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="grid">' + d.projects.map(function (p) { return '<article class="proj" data-tags="' + esc((p.tags || []).join(' ')) + '"><h3>' + link(p.url, p.name) + '</h3>' + (p.text ? '<p>' + esc(p.text) + '</p>' : '') + (p.tags && p.tags.length ? '<p class="tags">' + p.tags.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p>' : '') + '</article>'; }).join('') + '</div></section>');
    }
    if (d.experience && d.experience.length) h.push('<section><h2>Experience</h2><ol class="xp">' + d.experience.map(function (x) { return '<li><span class="when">' + esc(x.when) + '</span><div><strong>' + esc(x.what) + '</strong>' + (x.where ? ' · ' + esc(x.where) : '') + (x.text ? '<p>' + esc(x.text) + '</p>' : '') + '</div></li>'; }).join('') + '</ol></section>');
    return h.join('\n');
  }
  return { esc: esc, safeUrl: safeUrl, validate: validate, tags: tags, render: render, initials: initials };
});
