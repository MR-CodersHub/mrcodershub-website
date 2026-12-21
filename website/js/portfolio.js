/* Portfolio page: category filters and project detail dialog */
(function () {
  var grid = document.getElementById('pf2-grid'); if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll('.pf2-card'));
  var btns = [].slice.call(document.querySelectorAll('.pf2-f'));
  var empty = document.getElementById('pf2-empty');
  var data = {}; try { data = JSON.parse(document.getElementById('pf2-data').textContent); } catch (e) {}
  btns.forEach(function (b) {
    var k = b.dataset.f;
    if (k !== 'all') { var n = cards.filter(function (c) { return c.dataset.cat.split(' ').indexOf(k) > -1; }).length; b.setAttribute('data-n', n); }
  });
  function filter(k) {
    var shown = 0;
    cards.forEach(function (c) { var ok = k === 'all' || c.dataset.cat.split(' ').indexOf(k) > -1; c.hidden = !ok; if (ok) shown++; });
    btns.forEach(function (b) { var on = b.dataset.f === k; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    if (empty) empty.hidden = shown > 0;
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { filter(b.dataset.f); }); });

  var dlg, last;
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function link(cls, href, txt, ext) { var a = el('a', cls, txt); a.href = href; if (ext) { a.target = '_blank'; a.rel = 'noopener'; } return a; }
  function list(items) { var u = el('ul'); items.forEach(function (i) { u.appendChild(el('li', null, i)); }); return u; }
  function open(id) {
    var d = data[id]; if (!d) return;
    if (!dlg) {
      dlg = el('dialog', 'pf2-dlg'); dlg.setAttribute('aria-labelledby', 'pf2-t');
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', function () { if (location.hash === '#' + dlg.dataset.id) history.replaceState(null, '', location.pathname + location.search); if (last) last.focus(); });
      document.body.appendChild(dlg);
    }
    dlg.dataset.id = id; dlg.textContent = '';
    var x = el('button', 'pf2-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', function () { dlg.close(); });
    var wrap = el('div', 'pf2-d'), im = el('div', 'pf2-d-img'), img = el('img'); img.src = d.img; img.alt = 'Screenshot of the ' + d.title + ' website'; img.width = 800; img.height = 500; im.appendChild(img);
    var b = el('div', 'pf2-d-body');
    var badge = el('span', 'pf2-badge ' + (d.live ? 'is-live' : 'is-concept'), d.type); badge.style.alignSelf = 'flex-start';
    var k = el('span', 'kicker', d.sector), h = el('h2', null, d.title); h.id = 'pf2-t';
    b.append(badge, k, h, el('p', null, d.long), el('h4', null, d.live ? 'Key features' : 'Features in this demo'), list(d.feats));
    if (d.extras) { b.append(el('h4', null, 'Can be added for your business'), list(d.extras)); }
    if (d.stack) { b.append(el('h4', null, 'Built with'), el('p', null, d.stack)); }
    var cta = el('div', 'pf2-d-cta');
    if (d.live) cta.appendChild(link('btn btn-stu', d.live, 'View project ↗', true));
    else if (d.repo) cta.appendChild(link('btn btn-line', d.repo, 'View code on GitHub ↗', true));
    cta.appendChild(link(d.live ? 'btn btn-line' : 'btn btn-stu', d.wa, 'Discuss a similar project', true));
    b.appendChild(cta); wrap.append(im, b); dlg.append(x, wrap);
    if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
    history.replaceState(null, '', '#' + id);
    x.focus();
  }
  grid.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open]'); if (!t) return; last = t; open(t.dataset.open);
  });
  if (location.hash && data[location.hash.slice(1)]) open(location.hash.slice(1));
})();
