/* MR Coders Hub — Theme Manager, page side. Loaded only while a theme is live.
   Places falling shapes, sparkles and fireworks (all moved by CSS), and runs the
   announcement, the popup and the pause button. */
(() => {
'use strict';
const root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const rnd = (a, b) => a + Math.random() * (b - a);
const store = {
  get(k, s = localStorage) { try { return s.getItem(k); } catch (e) { return null; } },
  set(k, v, s = localStorage) { try { v === null ? s.removeItem(k) : s.setItem(k, v); } catch (e) { /* private window */ } },
};
let D = JSON.parse($('#th-data').textContent);
let watch = null;

function piece(cls, vars) {
  const i = document.createElement('i');
  i.className = cls;
  for (const k in vars) i.style.setProperty('--' + k, vars[k]);
  return i;
}

function effects() {
  document.querySelectorAll('.th-fx.page,.th-fxbtn').forEach((x) => x.remove());
  if (watch) { watch.disconnect(); watch = null; }
  const hero = $('#th-hero .th-fx');
  if (hero) hero.replaceChildren();
  const fx = D.fx;
  if (!fx || calm.matches || !(fx.fall || fx.sparkle || fx.fireworks)) return;
  if (!hero && fx.scope !== 'page') return;      // article pages have no banner to decorate
  const small = innerWidth < 700;
  if (fx.fall) {
    let box = hero;
    if (fx.scope === 'page') { box = document.createElement('div'); box.className = 'th-fx page'; box.setAttribute('aria-hidden', 'true'); document.body.append(box); }
    if (box) {
      const n = Math.round({ low: 14, medium: 28, high: 48 }[fx.density] * (small ? 0.45 : 1));
      const [a, b] = { slow: [15, 26], normal: [10, 17], fast: [6, 10] }[fx.speed];
      const tall = (box.offsetHeight || innerHeight) + 10;
      const f = document.createDocumentFragment();
      for (let i = 0; i < n; i++) {
        const near = Math.random();
        const t = rnd(a, b) * (1.25 - near * 0.4);
        f.append(piece('th-p' + (fx.spin ? ' r' : ''), { x: ((i + Math.random()) / n * 100).toFixed(1) + '%', z: Math.round((fx.big ? 1.5 : 1) * (8 + near * (small ? 12 : 18))) + 'px', o: (0.45 + near * 0.5).toFixed(2),
          t: t.toFixed(1) + 's', w: (-Math.random() * t).toFixed(1) + 's', dx: Math.round(rnd(-70, 70)) + 'px', h: tall + 'px' }));
      }
      box.append(f);
    }
  }
  if (hero && fx.sparkle) for (let i = 0; i < (small ? 7 : 16); i++) hero.append(piece('th-s', { x: rnd(2, 97).toFixed(1) + '%', y: rnd(6, 72).toFixed(1) + '%', z: Math.round(rnd(10, 26)) + 'px', t: rnd(4, 9).toFixed(1) + 's', w: (-rnd(0, 9)).toFixed(1) + 's' }));
  if (hero && fx.fireworks) (small ? [[86, 12, 110], [12, 8, 90]] : [[5, 30, 200], [54, 24, 170], [95, 24, 260], [49, 58, 130]]).forEach(([x, y, z], i) => hero.append(piece('th-w w' + i % 3, { x: x + '%', y: y + '%', z: z + 'px', t: (7 + i * 1.7) + 's', w: (i * 1.9).toFixed(1) + 's' })));
  // Nothing animates while the banner is off screen.
  if (hero && 'IntersectionObserver' in window) { watch = new IntersectionObserver(([e]) => $('#th-hero')?.classList.toggle('th-off', !e.isIntersecting)); watch.observe($('#th-hero')); }
  pauseButton();
}

function pauseButton() {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'th-fxbtn';
  const paint = () => {
    const still = root.classList.contains('th-still');
    b.setAttribute('aria-label', still ? 'Play decorative animations' : 'Pause decorative animations'); b.title = still ? 'Play animations' : 'Pause animations';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + (still ? 'M8 5v14l11-7z' : 'M7 5h4v14H7zM13 5h4v14h-4z') + '"/></svg>';
  };
  b.addEventListener('click', () => { const s = root.classList.toggle('th-still'); store.set('th-still', s ? '1' : null); paint(); });
  paint(); document.body.append(b);
}

/* ---------- popup */
let popTimer = null, back = null;
function closePop() {
  const p = $('#th-pop'); if (!p || p.hidden) return;
  p.hidden = true; document.removeEventListener('keydown', popKeys); back && back.focus && back.focus();
}
function popKeys(e) {
  if (e.key === 'Escape') return closePop();
  if (e.key !== 'Tab') return;
  const f = [...$('#th-pop').querySelectorAll('a,button')]; const a = document.activeElement;
  if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
}
function openPop() {
  const p = $('#th-pop'); if (!p) return;
  const typing = document.activeElement;
  if (!D.preview && typing && /^(INPUT|TEXTAREA|SELECT)$/.test(typing.tagName)) { popTimer = setTimeout(openPop, 8000); return; }   // never interrupt a form
  back = typing; p.hidden = false; document.addEventListener('keydown', popKeys); $('.th-x', p).focus({ preventScroll: true });
  store.set('th-pop', D.key + '|' + Date.now()); store.set('th-pop', D.key, sessionStorage);
}
function popup() {
  clearTimeout(popTimer);
  const p = $('#th-pop'); if (!p || !D.pop || D.preview) return;
  const [key, at] = (store.get('th-pop') || '').split('|');
  if (store.get('th-pop', sessionStorage) === D.key) return;
  if (key === D.key && (D.pop.every === 'once' || (D.pop.every === 'week' && Date.now() - at < 7 * 864e5))) return;
  popTimer = setTimeout(openPop, D.pop.delay * 1000);
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-th]')?.dataset.th;
  if (a === 'bar-close') { root.classList.add('th-nobar'); if (!D.preview) store.set('th-bar', D.key); }
  if (a === 'pop-close' || e.target.id === 'th-pop') closePop();
});
let w = innerWidth, rt;
addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(rt); rt = setTimeout(effects, 300); });
calm.addEventListener && calm.addEventListener('change', effects);

/* ---------- dashboard preview: swaps the design in place while an admin edits */
if (D.preview) {
  const make = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild; };
  const home = /(^|\/)(index\.html)?$/.test(location.pathname);
  window.MRCHTheme = {
    apply(o) {
      const keep = [...root.classList].filter((c) => !/^th(-|$)/.test(c));
      root.className = [...keep, ...o.cls.split(' ')].join(' ');
      $('#th-vars').textContent = o.css;
      ['bar', 'hero', 'promo', 'foot', 'pop'].forEach((k) => $('#th-' + k)?.remove());
      const P = o.parts, main = $('main'), first = $('main>section:first-child');
      if (P.bar) document.body.prepend(make(P.bar));
      if (P.hero && first) first.prepend(make(P.hero));
      if (P.promo && (home || o.place === 'all')) { const m = $('.marq'); home && o.place === 'home' && m ? m.after(make(P.promo)) : main.append(make(P.promo)); }
      if (P.foot) $('footer.ft')?.before(make(P.foot));
      if (P.pop) document.body.append(make(P.pop));
      D = Object.assign({}, o.data, { preview: D.preview }); effects();
    },
    show(part) {
      const p = $('#th-pop'); if (part !== 'popup') { if (p) p.hidden = true; }
      if (part === 'popup' && p) { p.hidden = false; return; }
      const el = { bar: $('#th-bar'), promo: $('#th-promo'), footer: $('.ft'), sections: $('.dark,.sp-proc'), buttons: $('.bento,.sp-grid,.grid') }[part];
      if (el) { const y = el.getBoundingClientRect().top + scrollY - (part === 'footer' ? 160 : 110); scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); } else scrollTo({ top: 0, behavior: 'smooth' });
    },
  };
  // Stay in the preview while clicking around the site.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || a.target === '_blank') return;
    const u = new URL(a.href, location.href);
    if (u.origin === location.origin && u.pathname !== location.pathname && /(\.html|\/)$/.test(u.pathname)) { e.preventDefault(); u.searchParams.set('theme_preview', new URLSearchParams(location.search).get('theme_preview')); location.href = u.href; }
  });
  if (window.top === window) { const r = document.createElement('div'); r.className = 'th-ribbon'; r.textContent = 'Preview: ' + D.preview + '. Only you can see this.'; document.body.append(r); }
}
effects(); popup();
})();
