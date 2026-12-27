const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../render.js');
const data = require('../portfolio.json');
test('sample data is valid and renders', () => {
  assert.deepEqual(F.validate(data), []);
  const html = F.render(data); assert.match(html, /<h1>Faijas Thacharakkal<\/h1>/); assert.equal((html.match(/class="proj[" ]/g) || []).length, data.projects.length);
  assert.deepEqual(F.tags(data), ['business', 'games', 'gulf', 'language', 'learning', 'media', 'productivity']); assert.equal(F.initials('Faijas Thacharakkal'), 'FT');
  assert.ok(!/mailto:|@/.test(JSON.stringify(data)), 'sample data has no email address');
});
test('escapes and blocks bad links', () => {
  const html = F.render({ name: '<img src=x onerror=alert(1)>', links: [{ label: 'x', url: 'javascript:alert(1)' }], projects: [{ name: 'P', url: 'https://a.com/"><script>' }] });
  assert.ok(!/<img|<script|javascript:/i.test(html), html);
  assert.equal(F.safeUrl('mailto:me@example.com'), 'mailto:me@example.com'); assert.equal(F.safeUrl('http://insecure.com'), '');
  assert.deepEqual(F.validate({ links: [{ url: 'ftp://x' }], projects: [{ url: 'http://x' }] }), ['Add your "name".', 'Link 1 needs a URL that starts with https:// or mailto:.', 'Project 1 needs a "name".', 'Project 1 has a URL that is not https.']);
});
test('new sections, nav, sorting, search', () => {
  const d = { name: 'A B', accent: '#ff8800', location: 'Sohar, Oman', available: true, stats: [{ label: 'projects', value: '100' }], services: [{ name: 'Web tools', text: 'x', icon: '🛠' }], skills: ['JS'], projects: [{ name: 'Old', year: 2020, tags: ['x'] }, { name: 'New', year: 2026, featured: true, demo: 'https://a.io', url: 'https://g.io' }, { name: 'Mid', year: 2023 }], education: [{ when: '2015', what: 'BSc' }], certifications: [{ name: 'Cert', by: 'Org', url: 'https://c.io' }], languages: ['English', { name: 'Arabic', level: 'basic' }], email: 'me@example.com' };
  assert.deepEqual(F.validate(d), []); const h = F.render(d);
  assert.match(h, /--blue:#ff8800/); assert.match(h, /<nav class="secnav"/); assert.match(h, /href="#contact"/); assert.match(h, /Open to work/); assert.match(h, /class="proj feat"/); assert.match(h, /Live demo/); assert.match(h, /Arabic · basic/);
  assert.deepEqual(F.sortProjects(d.projects, 'year').map(p => p.name), ['New', 'Mid', 'Old']); assert.deepEqual(F.sortProjects(d.projects, 'name').map(p => p.name), ['New', 'Mid', 'Old']); assert.deepEqual(F.sortProjects(d.projects).map(p => p.name), ['New', 'Old', 'Mid']);
  assert.ok(F.matches(d.projects[0], 'x')); assert.ok(!F.matches(d.projects[0], 'zzz'));
  assert.deepEqual(F.nav({ name: 'x', about: 'a' }).map(x => x.id), ['about']);
});
test('json-ld, mailto, new checks', () => {
  const j = JSON.parse(F.jsonLd({ name: 'A', title: 'Dev', links: [{ url: 'https://github.com/a' }, { url: 'mailto:a@b.c' }], skills: ['JS'] })); assert.equal(j['@type'], 'Person'); assert.deepEqual(j.sameAs, ['https://github.com/a']);
  assert.ok(!/<\/script/i.test(F.jsonLd({ name: '</script><script>alert(1)' })));
  assert.equal(F.mailto('a@b.co', 'Hi there', 'x&y'), 'mailto:a@b.co?subject=Hi%20there&body=x%26y'); assert.equal(F.mailto('bad'), '');
  assert.deepEqual(F.validate({ name: 'x', accent: 'red', photo: 'http://x', email: 'nope', projects: [{ name: 'p', demo: 'javascript:x', image: 'http://i' }] }).length, 5);
  assert.ok(!/onerror|javascript/i.test(F.render({ name: 'x', photo: 'https://x.io/"onerror="alert(1)', projects: [{ name: 'p', image: 'https://i.io/" onload="x' }] })));
});
