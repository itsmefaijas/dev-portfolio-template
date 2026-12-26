const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../render.js');
const data = require('../portfolio.json');
test('sample data is valid and renders', () => {
  assert.deepEqual(F.validate(data), []);
  const html = F.render(data); assert.match(html, /<h1>Faijas Thacharakkal<\/h1>/); assert.equal((html.match(/class="proj"/g) || []).length, data.projects.length);
  assert.deepEqual(F.tags(data), ['business', 'games', 'gulf', 'language', 'learning', 'media']); assert.equal(F.initials('Faijas Thacharakkal'), 'FT');
  assert.ok(!/mailto:|@/.test(JSON.stringify(data)), 'sample data has no email address');
});
test('escapes and blocks bad links', () => {
  const html = F.render({ name: '<img src=x onerror=alert(1)>', links: [{ label: 'x', url: 'javascript:alert(1)' }], projects: [{ name: 'P', url: 'https://a.com/"><script>' }] });
  assert.ok(!/<img|<script|javascript:/i.test(html), html);
  assert.equal(F.safeUrl('mailto:me@example.com'), 'mailto:me@example.com'); assert.equal(F.safeUrl('http://insecure.com'), '');
  assert.deepEqual(F.validate({ links: [{ url: 'ftp://x' }], projects: [{ url: 'http://x' }] }), ['Add your "name".', 'Link 1 needs a URL that starts with https:// or mailto:.', 'Project 1 needs a "name".', 'Project 1 has a URL that is not https.']);
});
