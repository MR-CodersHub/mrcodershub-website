/* MR Coders Hub — loads published CMS content into the existing page design.
The static HTML is the fallback: if the API cannot be reached, the page simply stays as it is. */
(() => {
'use strict';
const path = location.pathname.replace(/\/+$/, '/') ;
const file = path.split('/').pop() || 'index.html';
const PAGE = { '': 'home', 'index.html': 'home', 'portfolio.html': 'portfolio', 'services.html': 'services', 'blog.html': 'blog', 'internship-in-chennai.html': 'courses' }[file] || 'common';
const preview = /[?&](cms_preview|preview)=1/.test(location.search);
const base = document.querySelector('script[src*="js/cms.js"]').getAttribute('src').replace(/js\/cms\.js.*$/, '');   // "" or "../"
const url = base + 'api/public.php?page=' + PAGE + (preview ? '&preview=1' : '');
const req = fetch(url, { credentials: preview ? 'same-origin' : 'omit', headers: { Accept: 'application/json' } }).then((r) => r.ok ? r.json() : null).catch(() => null);
/* ------------------------------------------------------------ helpers */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function h(tag, a, ...kids) {
const el = document.createElement(tag);
for (const [k, v] of Object.entries(a || {})) {
if (v === null || v === undefined || v === false) continue;
if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else el.setAttribute(k, v);
}
for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) el.append(k instanceof Node ? k : document.createTextNode(String(k)));
return el;
}
const setText = (el, t) => { if (el && typeof t === 'string' && t !== '' && el.textContent !== t) el.textContent = t; };
const media = (u) => !u ? '' : /^https?:/.test(u) ? u : base + u.replace(/^\//, '');
const link = (u) => !u ? '#' : /^(https?:|mailto:|tel:|#)/.test(u) ? u : base + u.replace(/^\//, '');
const safeUrl = (u) => /^(https?:\/\/|mailto:|tel:|\/|#|[a-z0-9][\w/.-]*(\.html)?(#[\w-]*)?$)/i.test(u || '') ? u : '#';
const draft = (it) => it.draft ? h('span', { class: 'cms-draft' }, it.draft === 'unpublished' ? 'Unpublished' : 'Draft') : null;
const swap = (el, kids) => { if (el) el.replaceChildren(...kids); };
const host = (u) => String(u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
/* ------------------------------------------------------------ site-wide settings */
const DEF = { wa: '919360739559', p1: '+91 93607 39559', p2: '+91 72002 21411', mail: 'info@mrcodershub.com', addr: 'Keynes Austin, Ground Floor, New No. 6, 9th Street, Kamaraj Nagar, Avadi, Chennai 600071' };
function applySettings(s) {
if (!s) return;
const wa = s.whatsapp_digits || DEF.wa;
const tel = (p) => 'tel:' + String(p || '').replace(/[^0-9+]/g, '');
if (window.MRCH) Object.assign(window.MRCH, { wa, lead: s.email_leads || '', phone: s.phone_primary || DEF.p1 });
for (const a of $$('a[href]')) {
const href = a.getAttribute('href');
if (href.includes('wa.me/' + DEF.wa) && wa !== DEF.wa) a.setAttribute('href', href.replace('wa.me/' + DEF.wa, 'wa.me/' + wa));
else if (href === tel(DEF.p1) && s.phone_primary) a.setAttribute('href', tel(s.phone_primary));
else if (href === tel(DEF.p2)) { if (s.phone_secondary) a.setAttribute('href', tel(s.phone_secondary)); else a.hidden = true; }
else if (href.startsWith('mailto:' + DEF.mail) && s.email_primary && s.email_primary !== DEF.mail) a.setAttribute('href', href.replace(DEF.mail, s.email_primary));
else if (href.includes('google.com/maps') && s.map_url) a.setAttribute('href', s.map_url);
}
const rep = [[DEF.p1, s.phone_primary], [DEF.p2, s.phone_secondary], [DEF.mail, s.email_primary], [DEF.addr, s.address]].filter(([a, b]) => b && a !== b);
if (rep.length) {
const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
for (const n of nodes) for (const [a, b] of rep) if (n.nodeValue.includes(a)) n.nodeValue = n.nodeValue.split(a).join(b);
}
const tag = $('.ft-brand p'); setText(tag, s.tagline);
const soc = $('.ft-social');
if (soc) {
for (const [k, label] of [['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['github', 'GitHub']]) {
const a = soc.querySelector(`[aria-label="${label}"]`);
if (a) { if (s[k]) a.setAttribute('href', safeUrl(s[k])); else a.hidden = true; }
}
const extra = { facebook: ['Facebook', '<path d="M14 9h3V5h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V9a1 1 0 0 1 1-1Z"/>'], youtube: ['YouTube', '<path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-3.8 31 31 0 0 0-.4-3.8ZM10 15V9l5.2 3Z"/>'] };
for (const [k, [label, d]] of Object.entries(extra)) {
if (s[k] && !soc.querySelector(`[aria-label="${label}"]`)) soc.insertBefore(h('a', { href: safeUrl(s[k]), 'aria-label': label, target: '_blank', rel: 'noopener', html: `<svg viewBox="0 0 24 24" fill="currentColor">${d}</svg>` }), soc.lastElementChild);
}
}
if (s.ga4_id && /^G-[A-Z0-9]+$/.test(s.ga4_id) && typeof window.gtag !== 'function') {
document.head.append(h('script', { async: '', src: 'https://www.googletagmanager.com/gtag/js?id=' + s.ga4_id }));
window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
window.gtag('js', new Date()); window.gtag('config', s.ga4_id);
}
if (s.meta_pixel_id && /^\d+$/.test(s.meta_pixel_id) && typeof window.fbq !== 'function') {
const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
if (!window._fbq) window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
document.head.append(h('script', { async: '', src: 'https://connect.facebook.net/en_US/fbevents.js' }));
window.fbq('init', s.meta_pixel_id); window.fbq('track', 'PageView');
}
}
/* ------------------------------------------------------------ menu + footer service links */
function applyNav(nav) {
if (!Array.isArray(nav) || !nav.length) return;
const ddc = $('.ddm .ddc');
if (ddc) swap(ddc, ['Build', 'Grow'].map((g) => h('div', null, h('span', { class: 'ml' }, g),
nav.filter((s) => s.category === g).map((s) => h('a', { href: link(s.url) }, h('span', { class: 'mi', html: s.icon_svg }), s.title)))));
for (const p of $$('.ft-links .ft-h')) {
const g = p.textContent.trim();
if (g === 'Build' || g === 'Grow') swap(p.nextElementSibling, nav.filter((s) => s.category === g).map((s) => h('li', null, h('a', { href: link(s.url) }, s.title))));
}
}
/* ------------------------------------------------------------ shared card templates (same markup as the static pages) */
function projectCard(p, i) {
const label = p.project_url ? host(p.project_url) : p.name;
const thumb = p.thumbnail
? h('div', { class: 'thumb shot' }, h('img', { src: media(p.thumbnail), alt: `Screenshot of the ${label} website`, width: 640, height: 400, loading: 'lazy', decoding: 'async' }), h('span', null, label))
: h('div', { class: 'thumb ' + (p.project_url ? 't1' : 't3') }, h('span', null, label));
const tech = p.technologies && p.technologies.length ? h('div', { class: 'pc-tech' }, p.technologies.map((t) => h('span', null, t))) : null;
const gal = p.gallery && p.gallery.length ? h('button', { type: 'button', class: 'pc-gal', 'data-gal': i }, `View ${p.gallery.length} photo${p.gallery.length > 1 ? 's' : ''}`) : null;
const kids = [thumb, h('span', { class: 'kicker' }, p.category || ''), h('h3', null, p.name, draft(p)), h('p', null, p.description), tech, gal,
p.project_url ? h('span', { class: 'more' }, /app/i.test(p.category || '') && !/website/i.test(p.category || '') ? 'View app →' : 'Visit site →') : null];
return p.project_url ? h('a', { class: 'card pcard', href: safeUrl(p.project_url) }, kids) : h('div', { class: 'card pcard' }, kids);
}
function galleryHook(root, projects) {
root.addEventListener('click', (e) => {
const b = e.target.closest('[data-gal]'); if (!b) return;
e.preventDefault(); e.stopPropagation();
const p = projects[+b.dataset.gal]; let i = 0;
const img = h('img', { alt: p.name });
const show = () => { img.src = media(p.gallery[i]); cnt.textContent = `${i + 1} / ${p.gallery.length}`; };
const cnt = h('span');
const close = () => { box.remove(); document.removeEventListener('keydown', key); };
const key = (ev) => { if (ev.key === 'Escape') close(); if (ev.key === 'ArrowRight') { i = (i + 1) % p.gallery.length; show(); } if (ev.key === 'ArrowLeft') { i = (i - 1 + p.gallery.length) % p.gallery.length; show(); } };
const box = h('div', { class: 'cms-lb', role: 'dialog', 'aria-modal': 'true', 'aria-label': p.name + ' photos' },
h('button', { type: 'button', class: 'x', 'aria-label': 'Close' }, '×'), img,
h('div', { class: 'nav' }, h('button', { type: 'button', 'data-d': '-1', 'aria-label': 'Previous photo' }, '←'), cnt, h('button', { type: 'button', 'data-d': '1', 'aria-label': 'Next photo' }, '→')));
box.addEventListener('click', (ev) => {
if (ev.target === box || ev.target.classList.contains('x')) return close();
const d = ev.target.dataset && ev.target.dataset.d; if (d) { i = (i + +d + p.gallery.length) % p.gallery.length; show(); }
});
document.addEventListener('keydown', key); document.body.append(box); show(); box.querySelector('.x').focus();
});
}
const stars = (n) => h('span', { class: 'tm-stars', 'aria-label': `${n} out of 5 stars` }, '★'.repeat(n) + '☆'.repeat(5 - n));
/* ------------------------------------------------------------ pages */
function home(d) {
const H = d.home || {};
const hero = H.hero || {};
const chip = $('[data-cms="hero.chip"]'); if (chip && hero.chip) { chip.lastChild.nodeValue = hero.chip; }
const h1 = $('h1.hh');
if (h1 && hero.heading) { h1.firstChild.nodeValue = hero.heading + ' '; }
const slides = hero.slides || [];
const words = slides.map((s) => s.word).filter(Boolean);
if (h1 && words.length) { setText(h1.querySelector('.sr'), words.slice(0, -1).join(', ') + ' and ' + words.slice(-1)); $$('.rot .w', h1).forEach((w, i) => { if (words[i]) w.dataset.w = words[i]; }); }
setText($('[data-cms="hero.description"]'), hero.description);
for (const k of ['cta', 'cta2']) {
const a = $(`[data-cms="hero.${k}"]`);
if (a && hero[k + '_label']) { a.firstChild.nodeValue = hero[k + '_label'] + (k === 'cta' ? ' ' : ''); if (hero[k + '_url']) a.setAttribute('href', link(safeUrl(hero[k + '_url']))); }
}
$$('.show .slide').forEach((sl, i) => {
const s = slides[i]; if (!s) return;
const img = sl.querySelector('.himg');
if (img && s.image && !img.getAttribute('src').endsWith(s.image)) { img.removeAttribute('srcset'); img.src = media(s.image_url || s.image); }
const b = sl.querySelector('.badge');
if (b) { setText(b.querySelector('b'), s.badge_value); const sp = b.querySelector('span'); if (sp && s.badge_label) sp.firstChild.nodeValue = s.badge_label; setText(b.querySelector('small'), s.badge_note); }
});
$$('.cap .c').forEach((c, i) => slides[i] && setText(c, slides[i].caption));
const I = H.intro || {};
setText($('[data-cms="intro.eyebrow"]'), I.eyebrow); setText($('[data-cms="intro.heading"]'), I.heading); setText($('[data-cms="intro.text"]'), I.text);
const pts = $('[data-cms="intro.points"]'); if (pts && I.points && I.points.length) swap(pts, I.points.map((p) => h('li', null, p)));
const st = $('[data-cms="intro.stats"]');
if (st && I.stats && I.stats.length) swap(st, I.stats.map((x) => h('div', null, h('b', { 'data-count': /^\d+$/.test(x.value) ? x.value : null, 'data-suffix': x.suffix || null }, x.value + (x.suffix || '')), h('span', null, x.label))));
const SV = H.services || {};
setText($('[data-cms="services.eyebrow"]'), SV.eyebrow); setText($('[data-cms="services.heading"]'), SV.heading);
const bento = $('[data-cms="services.cards"]');
if (bento && SV.cards && SV.cards.length) swap(bento, SV.cards.map((c, i) => h('a', { class: 'card rv in ' + (i === 0 ? 'feat' : i % 2 ? 'biz' : 'stu'), href: link(c.url) },
h('span', { class: 'go' }, '→'), h('span', { class: 'ic', html: c.icon_svg }), h('h3', null, c.title), h('p', null, c.text))));
const PJ = H.projects || {};
const work = $('#work');
if (work) {
setText($('[data-cms="projects.eyebrow"]'), PJ.eyebrow); setText($('[data-cms="projects.heading"]'), PJ.heading);
const pf = work.querySelector('.pf');
if (d.projects) { swap(pf, d.projects.map(projectCard)); work.hidden = !d.projects.length; galleryHook(pf, d.projects); }
}
const TM = H.testimonials || {};
const tsec = $('#testimonials');
if (tsec && d.testimonials) {
setText($('[data-cms="testimonials.eyebrow"]'), TM.eyebrow); setText($('[data-cms="testimonials.heading"]'), TM.heading);
swap(tsec.querySelector('.tm-grid'), d.testimonials.map((t) => h('figure', { class: 'card tm' }, stars(t.rating || 5), h('blockquote', null, '“' + t.review + '”'),
h('figcaption', null, t.photo ? h('img', { src: media(t.photo), alt: '', width: 48, height: 48, loading: 'lazy' }) : h('span', { class: 'tm-ini' }, (t.customer_name || '?').trim().charAt(0)),
h('span', null, h('b', null, t.customer_name, draft(t)), h('small', null, [t.designation, t.company].filter(Boolean).join(', ')))))));
tsec.hidden = !d.testimonials.length;
}
if (d.clients) {
const tr = $('.marq .track');
if (tr && d.clients.length) swap(tr, [...d.clients.map((c) => h('span', null, c.name)), ...d.clients.map((c) => h('span', { 'aria-hidden': 'true' }, c.name))]);
}
const F = H.faq || {};
setText($('[data-cms="faq.heading"]'), F.heading); setText($('[data-cms="faq.text"]'), F.text);
const fl = $('[data-cms="faq.items"]'); if (fl && F.items && F.items.length) swap(fl, F.items.map((x) => h('details', null, h('summary', null, x.q), h('p', null, x.a))));
const C = H.cta || {};
setText($('[data-cms="cta.heading"]'), C.heading); setText($('[data-cms="cta.text"]'), C.text);
}
function portfolio(d) {
const pf = $('[data-cms="projects"]');
if (pf && d.projects) { swap(pf, d.projects.map(projectCard)); galleryHook(pf, d.projects); }
}
const NUM = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
function services(d) {
const all = d.services || []; if (!all.length) return;
const build = all.filter((s) => s.category === 'Build'), grow = all.filter((s) => s.category === 'Grow');
setText($('[data-cms="svc.count"]'), NUM[all.length] || String(all.length));
const map = $('.sv-map');
if (map) {   // replace only the icon tiles; keep the logo in the middle of the map
const tiles = [...build, ...grow].map((s, i) => h('a', { class: 'sv-tile' + (s.category === 'Grow' ? ' g' : ''), href: link(s.url), title: s.title, style: `--d:${(i * 0.12).toFixed(2)}s`, html: s.icon_svg }));
const old = $$('.sv-tile', map);
if (old.length) { old[0].before(...tiles); old.forEach((x) => x.remove()); }
}
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const bento = $('.sv-bento');
if (bento) swap(bento, build.map((s, i) => h('a', { class: 'sv-b' + (i === 0 ? ' feat' : ''), href: link(s.url) }, h('span', { class: 'sv-num' }, String(i + 1).padStart(2, '0')),
h('span', { class: 'sv-ic', html: s.icon_svg }), h('h3', null, s.title, draft(s)), h('p', null, s.description), h('span', { class: 'sv-go', html: arrow }))));
const gl = $('.sv-grow');
if (gl) swap(gl, grow.map((s) => h('a', { class: 'sv-g', href: link(s.url) }, h('span', { class: 'sv-ic', html: s.icon_svg }),
h('div', null, h('h3', null, s.title, draft(s)), h('p', null, s.description)), h('span', { class: 'sv-go', html: arrow }))));
}
function blog(d) {
const g = $('[data-cms="blogs"]'); if (!g || !d.blogs) return;
swap(g, d.blogs.map((b, i) => h('a', { class: 'card ' + (i % 2 ? 'stu' : 'biz'), href: link(b.url + (b.draft ? '?preview=1' : '')) },
b.featured_image ? h('div', { class: 'thumb shot', style: 'margin-bottom:16px' }, h('img', { src: media(b.featured_image), alt: '', width: 640, height: 400, loading: 'lazy', decoding: 'async' })) : null,
h('span', { class: 'go' }, '→'), h('span', { class: 'kicker' }, `${b.category || 'Blog'} · ${b.minutes} min read`), h('h3', null, b.title, draft(b)), h('p', null, b.excerpt), h('span', { class: 'more' }, 'Read the article →'))));
g.closest('section').hidden = !d.blogs.length;
}
function courses(d) {
const sec = $('#courses'); if (!sec || !d.courses) return;
swap(sec.querySelector('.cs-grid'), d.courses.map((c, i) => h('article', { class: 'card cs ' + (i % 2 ? 'stu' : 'biz') },
c.image ? h('img', { class: 'cs-img', src: media(c.image), alt: '', width: 640, height: 360, loading: 'lazy' }) : null,
h('h3', null, c.name, draft(c)),
h('div', { class: 'cs-meta' }, c.duration ? h('span', null, '⏱ ' + c.duration) : null, c.fees ? h('span', null, c.fees) : null),
h('p', null, c.description),
c.syllabus && c.syllabus.length ? h('details', null, h('summary', null, 'Syllabus'), h('ol', null, c.syllabus.map((t) => h('li', null, t)))) : null,
h('a', { class: 'btn btn-stu', href: link('careers.html#apply') }, 'Apply now ', h('span', { class: 'ar' }, '→')))));
sec.hidden = !d.courses.length;
}
/* ------------------------------------------------------------ run */
const ready = new Promise((r) => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r, { once: true }) : r());
Promise.all([req, ready]).then(([d]) => {
if (!d || d.error) return;
try {
applySettings(d.settings); applyNav(d.nav);
({ home, portfolio, services, blog, courses })[PAGE]?.(d);
if (d.preview) document.body.prepend(h('div', { class: 'cms-bar' }, 'Preview: drafts and unpublished items are shown with a label. Only you can see them.'));
document.documentElement.classList.add('cms-ready');
if (location.hash && PAGE !== 'common') { const t = document.getElementById(location.hash.slice(1)); if (t && !t.hidden) t.scrollIntoView(); }
} catch (e) { if (window.console) console.warn('CMS content could not be applied', e); }
});
})();