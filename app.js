(function () {
  'use strict';
  var F = window.Folio, $ = function (id) { return document.getElementById(id); };
  function setTheme(t) { document.documentElement.dataset.theme = t; $('theme').setAttribute('aria-pressed', String(t === 'dark')); $('theme').textContent = t === 'dark' ? 'Light mode' : 'Dark mode'; try { localStorage.setItem('folio-theme', t); } catch (e) {} }
  var saved = null; try { saved = localStorage.getItem('folio-theme'); } catch (e) {}
  setTheme(saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('theme').onclick = function () { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); };
  $('print').onclick = function () { window.print(); };
  var current = null, original = null, tag = '';
  function applyFilter() { var q = (document.querySelector('.psearch') || {}).value || '', d = current; Array.prototype.forEach.call(document.querySelectorAll('.proj'), function (p) { var data = (d.projects || []).filter(function (x) { return x.name === p.dataset.name; })[0] || {}; p.hidden = (!!tag && p.dataset.tags.split(' ').indexOf(tag) < 0) || !F.matches(data, q); }); }
  function show(d) {
    current = d; if (!original) original = JSON.parse(JSON.stringify(d));
    var errs = F.validate(d); $('errors').hidden = !errs.length; $('errors').textContent = errs.length ? 'Please fix portfolio.json: ' + errs.join(' ') : '';
    $('app').innerHTML = F.render(d); if (d.name) document.title = d.name + ' — portfolio'; tag = '';
    var ld = document.getElementById('ld'); if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'ld'; document.head.appendChild(ld); } ld.textContent = F.jsonLd(d);
    var btns = document.querySelectorAll('.filters button');
    Array.prototype.forEach.call(btns, function (b) { b.onclick = function () { tag = b.dataset.tag; Array.prototype.forEach.call(btns, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); applyFilter(); }; });
    var ps = document.querySelector('.psearch'); if (ps) ps.oninput = applyFilter;
    var so = document.querySelector('.psort'); if (so) so.onchange = function () { var grid = document.querySelector('.pgrid'), cards = Array.prototype.slice.call(grid.children), order = F.sortProjects(d.projects, so.value).map(function (p) { return p.name; }); cards.sort(function (a, b) { return order.indexOf(a.dataset.name) - order.indexOf(b.dataset.name); }).forEach(function (c) { grid.appendChild(c); }); };
    var cf = document.querySelector('form.contact'); if (cf) cf.onsubmit = function (e) { e.preventDefault(); var n = cf.elements.n.value.trim(), m = cf.elements.m.value.trim(), url = F.mailto(cf.dataset.email, 'Hello from ' + n, m + '\n\n' + n); if (url) location.href = url; };
    if (!$('editor').hidden && document.activeElement !== $('json')) $('json').value = JSON.stringify(d, null, 2);
  }
  $('editB').onclick = function () { var open = $('editor').hidden; $('editor').hidden = !open; $('editB').setAttribute('aria-expanded', String(open)); if (open && current) { $('json').value = JSON.stringify(current, null, 2); $('json').focus(); } };
  $('json').oninput = function () { try { var d = JSON.parse($('json').value); show(d); $('jmsg').textContent = F.validate(d).length ? 'The page updated, but see the notes at the top.' : 'Looks good.'; } catch (e) { $('jmsg').textContent = 'Not valid JSON yet: ' + e.message.replace(/^JSON\.parse: /, '') + '. Check commas and quotes.'; } };
  $('dlJson').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(current, null, 2) + '\n'], { type: 'application/json' })); a.download = 'portfolio.json'; document.body.appendChild(a); a.click(); a.remove(); };
  $('addProj').onclick = function () { var d = JSON.parse(JSON.stringify(current)); d.projects = (d.projects || []).concat([{ name: 'New project', text: 'What it does, in one line.', url: 'https://github.com/you/new-project', tags: ['web'], year: new Date().getFullYear() }]); show(d); $('json').value = JSON.stringify(d, null, 2); $('jmsg').textContent = 'Project added at the end. Edit its name and links above.'; };
  $('resetJson').onclick = function () { if (original) { show(JSON.parse(JSON.stringify(original))); $('json').value = JSON.stringify(original, null, 2); $('jmsg').textContent = 'Back to the original file.'; } };
  window.addEventListener('scroll', function () { $('toTop').hidden = window.scrollY < 600; });
  window.Folio.show = show;
  if (window.PORTFOLIO) { show(window.PORTFOLIO); return; }
  fetch('portfolio.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(show).catch(function () { $('app').textContent = ''; $('errors').hidden = false; $('errors').textContent = 'Could not load portfolio.json. Check that it is valid JSON (try jsonlint.com) and that you opened the page through a web server or GitHub Pages.'; });
})();
