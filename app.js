(function () {
  'use strict';
  var F = window.Folio, $ = function (id) { return document.getElementById(id); };
  function setTheme(t) { document.documentElement.dataset.theme = t; $('theme').setAttribute('aria-pressed', String(t === 'dark')); $('theme').textContent = t === 'dark' ? 'Light mode' : 'Dark mode'; try { localStorage.setItem('folio-theme', t); } catch (e) {} }
  var saved = null; try { saved = localStorage.getItem('folio-theme'); } catch (e) {}
  setTheme(saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('theme').onclick = function () { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); };
  $('print').onclick = function () { window.print(); };
  function show(d) {
    var errs = F.validate(d); if (errs.length) { $('errors').hidden = false; $('errors').textContent = 'Please fix portfolio.json: ' + errs.join(' '); }
    $('app').innerHTML = F.render(d); if (d.name) document.title = d.name + ' — portfolio';
    var btns = document.querySelectorAll('.filters button');
    Array.prototype.forEach.call(btns, function (b) { b.onclick = function () { var t = b.dataset.tag; Array.prototype.forEach.call(btns, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); Array.prototype.forEach.call(document.querySelectorAll('.proj'), function (p) { p.hidden = !!t && p.dataset.tags.split(' ').indexOf(t) < 0; }); }; });
  }
  window.Folio.show = show;
  if (window.PORTFOLIO) { show(window.PORTFOLIO); return; }
  fetch('portfolio.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(show).catch(function () { $('app').textContent = ''; $('errors').hidden = false; $('errors').textContent = 'Could not load portfolio.json. Check that it is valid JSON (try jsonlint.com) and that you opened the page through a web server or GitHub Pages.'; });
})();
