/* Winter season layer for mrcodershub.com: snowfall, wind gusts, snow that settles on cards,
 * the menu bar and the chat buttons, headline letters
 * and the picture bubbles (touch it to wipe it off), and snowballs that can be rolled, thrown and stacked.
 * Separate from the design: it draws on one transparent layer and changes nothing on the page.
 *
 * TO SWITCH IT OFF EARLY   set enabled to false below.
 * TO REUSE IT NEXT SEASON  change starts and ends. Times are Indian Standard Time (+05:30).
 *                          js/site.js keeps the same two dates, so change them there too.
 * TO TEST OUTSIDE SEASON   add ?winter=on to any page address (?winter=off hides it).
 */
(() => {
const SEASON = {
enabled: true,
starts: '2026-12-25T00:00:00+05:30',
ends: '2027-01-01T00:00:00+05:30',   // the last snow falls at 11:59:59 pm on 31 December 2026
flakes: { phone: 38, tablet: 60, desktop: 95 },
breeze: 14,                          // everyday sideways drift, pixels a second
gust: 230,                           // extra push at the peak of a gust
gustEvery: [9, 16],                  // seconds between gusts
layer: 48,                           // above the page, below pop-ups
depth: { bar: 8, card: 12, chat: 8, pill: 7, art: 9, bot: 9, ground: 17 },   // how deep snow settles, pixels
balls: 9                             // most snowballs at one time
};

const force = new URLSearchParams(location.search).get('winter');
const inSeason = () => force === 'on' || (Date.now() >= Date.parse(SEASON.starts) && Date.now() < Date.parse(SEASON.ends));
if (!SEASON.enabled || force === 'off' || !inSeason() || window.mrchWinter) return;
const still = matchMedia('(prefers-reduced-motion: reduce)');

const rnd = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
let cv, cx, W = 0, H = 0, D = 1, flakes = [], art = null, raf = 0, last = 0, clock = 0, gust = null, nextGust = 4, side = 1, slow = 0, frames = 0, keep = 1;

/* Flakes are drawn once here, then only copied, which keeps every frame cheap.
   A faint blue edge lets white snow show on the site's white sections. */
function sprite(size, paint) {
const c = document.createElement('canvas'); c.width = c.height = size * D;
const g = c.getContext('2d'); g.scale(D, D); g.translate(size / 2, size / 2); paint(g); return c;
}
function soft(r, core) {
return sprite(r * 4, (g) => {
let f = g.createRadialGradient(0, 0, 0, 0, 0, r * 2);
f.addColorStop(0, 'rgba(150,190,228,.85)'); f.addColorStop(.3, 'rgba(140,184,226,.6)'); f.addColorStop(.6, 'rgba(140,184,226,.18)'); f.addColorStop(1, 'rgba(140,184,226,0)');
g.fillStyle = f; g.fillRect(-r * 2, -r * 2, r * 4, r * 4);
f = g.createRadialGradient(0, 0, 0, 0, 0, r * .95);
f.addColorStop(0, 'rgba(255,255,255,.8)'); f.addColorStop(core, 'rgba(255,255,255,.62)'); f.addColorStop(1, 'rgba(255,255,255,0)');
g.fillStyle = f; g.fillRect(-r * 2, -r * 2, r * 4, r * 4);
});
}
function crystal(r, kind) {
return sprite(r * 3, (g) => {
const arms = () => {
g.beginPath();
for (let i = 0; i < 6; i++) {
g.save(); g.rotate(i * TAU / 6); g.moveTo(0, 0); g.lineTo(0, -r);
for (const [at, len] of kind ? [[.42, .3], [.7, .22]] : [[.58, .34]]) { g.moveTo(-r * len, -r * (at + len * .75)); g.lineTo(0, -r * at); g.lineTo(r * len, -r * (at + len * .75)); }
g.restore();
}
g.stroke();
};
g.lineCap = g.lineJoin = 'round';
g.strokeStyle = 'rgba(92,142,194,.5)'; g.lineWidth = r * .34; g.shadowColor = 'rgba(92,142,194,.6)'; g.shadowBlur = r * .5 * D; arms();
g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = r * .16; arms();
});
}

// depth 0 is far away: small, faint, slow. depth 1 is close: larger, brighter, faster.
function make(anywhere) {
const z = Math.random() ** 1.7, star = z > .42 && Math.random() < .5, blur = !star && z > .8;
const size = star ? rnd(13, 17) + z * 9 : blur ? rnd(20, 28) : 6 + z * 13;
return { z, land: Math.random() < .6 && z > .15 && !blur, size, img: star ? art.stars[Math.random() * 2 | 0] : blur ? art.blur : art.dot, a: blur ? rnd(.35, .5) : .5 + z * .45,
x: rnd(-40, W + 40), y: anywhere ? rnd(-20, H) : rnd(-60, -20), fall: 24 + z * 58 + rnd(-6, 10), sway: rnd(6, 20), rate: rnd(.5, 1.3), ph: rnd(0, TAU), rot: rnd(0, TAU), spin: star ? rnd(-.7, .7) : 0, vx: 0 };
}
const amount = () => Math.round((W < 700 ? SEASON.flakes.phone : W < 1100 ? SEASON.flakes.tablet : SEASON.flakes.desktop) * keep);

function fit() {
const w = document.documentElement.clientWidth, h = innerHeight;
if (w === W && Math.abs(h - H) < 130) return;       // ignore the phone address bar sliding in and out
D = Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.5); W = w; H = h + (w < 700 ? 110 : 0);
cv.width = W * D; cv.height = H * D; cv.style.width = W + 'px'; cv.style.height = H + 'px';
art = { dot: soft(6, .5), blur: soft(14, .1), stars: [crystal(16, 0), crystal(16, 1)] };
flakes = Array.from({ length: amount() }, () => make(true));
ground = Object.assign(row(W, 8, SEASON.depth.ground * (w < 700 ? .75 : 1), .45), { x: 0, y: VH, kind: 'ground' });
}

/* A gust is a wide soft wave that crosses the screen; snow and streaks feel it as it passes. */
function startGust() {
side = Math.random() < .7 ? side : -side;
const reach = Math.max(W * .55, 320), dur = rnd(3.6, 5);
gust = { t: 0, dur, reach, dir: side, power: SEASON.gust * rnd(.7, 1) * (W < 700 ? .7 : 1),
lines: Array.from({ length: W < 700 ? 3 : 5 }, () => ({ y: rnd(.08, .92) * H, len: rnd(.16, .3) * Math.max(W, 700), amp: rnd(8, 22), lag: rnd(0, .28), ph: rnd(0, TAU), a: rnd(.5, 1) })) };
}
function windAt(x) {
let v = SEASON.breeze * (Math.sin(clock * .23) + .5 * Math.sin(clock * .61 + 1));
if (gust) {
const p = gust.t / gust.dur, front = -gust.reach + p * (W + gust.reach * 2), at = gust.dir > 0 ? x : W - x, q = (at - front) / gust.reach;
if (q > -1 && q < 1) v += gust.dir * gust.power * (.5 + .5 * Math.cos(q * Math.PI));
}
return v;
}
function streaks() {
const p = gust.t / gust.dur;
cx.lineCap = 'round';
for (const l of gust.lines) {
const q = (p - l.lag) / .7; if (q <= 0 || q >= 1) continue;
const head = -l.len + q * (W + l.len * 2), fade = Math.sin(q * Math.PI) * l.a, X = (v) => (gust.dir > 0 ? v : W - v);
for (const [w, c] of [[3.2, '120,165,210'], [1.4, '255,255,255']]) {
const g = cx.createLinearGradient(X(head - l.len), 0, X(head), 0), top = (w > 2 ? .2 : .75) * fade;
g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.65, `rgba(${c},${top})`); g.addColorStop(1, `rgba(${c},0)`);
cx.strokeStyle = g; cx.lineWidth = w; cx.beginPath();
for (let i = 0; i <= 14; i++) { const u = i / 14, x = X(head - l.len * (1 - u)), y = l.y + Math.sin(u * 3.4 + l.ph + gust.t) * l.amp; i ? cx.lineTo(x, y) : cx.moveTo(x, y); }
cx.stroke();
}
}
}

/* ---------- settled snow ----------
   A ledge is the top edge of a card, the menu bar or a chat button, kept as a row of snow depths. */
const CARDS = '.card,.ft-card,.cta,.sv-b,.sv-g,.cr-card,.in-card,.ab-p,.ct-card,.ct-form,.tkt,.facts,.cr-panel,.sp-panel,.sp-card,.sp-rel,.kh-row,.form';
const PILLS = '.slide .badge,.slide .tagc,.slide .cert,.ab-vis .badge', ART = '.slide .himg,.slide .blob', TEXT = 'main h1,main h2';
const BAR = '.top .bar', CHAT = '.huby-box,.huby-back,.wa', COVER = '.top .bar,.ddc,#nav,.huby-box';
const mouse = { x: 0, y: 0, vx: 0, vy: 0, on: false, t: 0 };
let VH = innerHeight, ledges = [], ground = null, covers = [], bubbles = [], tick = 0, scanIn = 0, balls = [], powder = [], io = null;

function row(w, step, max, seed) {
const n = Math.max(3, Math.ceil(w / step) + 1), d = new Float32Array(n), a = rnd(0, 9);
for (let i = 0; i < n; i++) d[i] = max * seed * (.6 + .25 * Math.sin(i * .5 + a) + .2 * Math.sin(i * .17 + a * 2));
return { d, n, step: w / (n - 1), w, max };
}
function scan() {
for (const el of document.querySelectorAll(`${CARDS},${BAR},${CHAT}`)) {
if (el._snow || (el.parentElement && el.parentElement.closest(CARDS)) || el.closest('.hs,.mq-track')) continue;
const kind = el.matches(BAR) ? 'bar' : el.matches(CHAT) ? 'chat' : 'card';
const l = { el, kind, on: false, near: kind !== 'card', max: SEASON.depth[kind] };
el._snow = l; ledges.push(l); if (kind === 'card') io.observe(el);
}
for (const el of document.querySelectorAll(`${PILLS},${ART}`)) if (!el._snow) ledges.push(el._snow = { el, kind: el.matches(ART) ? 'art' : 'pill', on: false, near: false, max: SEASON.depth[el.matches(ART) ? 'art' : 'pill'], show: 0 }), io.observe(el);
const huby = document.querySelector('.huby-btn');     // Huby arrives a moment after the page
if (huby && !huby._snow) ledges.push(huby._snow = { el: huby, kind: 'bot', on: false, near: true, max: SEASON.depth.bot });
if (lettersReady) for (const head of document.querySelectorAll(TEXT)) letters(head);
ledges = ledges.filter((l) => l.dead ? false : l.el.isConnected || (delete l.el._snow, io.unobserve(l.el), false));
}

/* ---------- snow on headline letters and on the picture ----------
   The top outline of each word, or of a cut-out picture, is measured once; snow then sits on that outline. */
const NONE = 1e6;
let lettersReady = false, ink = null;
document.fonts.ready.then(() => { lettersReady = true; scanIn = 0; });
function outline(l, w, tops, step) {      // tops: how far down the first solid point is, per column
const n = tops.length, seen = l.d, raw = tops.slice();
if (l.kind === 'text') for (let i = 0; i < n; i++) if (raw[i] === NONE) tops[i] = Math.min(i ? raw[i - 1] : NONE, i < n - 1 ? raw[i + 1] : NONE);      // caps overhang a letter slightly
 l.w = w; l.n = n; l.step = step; l.prof = tops; l.deep = 0; for (const t of tops) if (t !== NONE && t > l.deep) l.deep = t; l.deep += 12; l.grip = new Float32Array(n);
for (let i = 0; i < n;) {
if (tops[i] === NONE) { i++; continue; }
let j = i; while (j + 1 < n && tops[j + 1] !== NONE && Math.abs(tops[j + 1] - tops[j]) <= step * 1.5) j++;
const run = (j - i + 1) * step;
if (run >= 5) for (let k = i; k <= j; k++) { const u = j === i ? 0 : (k - i) / (j - i) * 2 - 1, slope = Math.abs((tops[Math.min(k + 1, j)] - tops[Math.max(k - 1, i)]) / (2 * step)); l.grip[k] = Math.max(l.kind === 'text' ? .5 : 0, Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 4))) * Math.min(1, run / 14) * Math.max(.15, 1 - slope * .5); }
i = j + 1;
}
l.d = new Float32Array(n); for (let i = 0; i < n; i++) l.d[i] = seen ? seen[Math.min(seen.length - 1, Math.round(i / n * seen.length))] : l.max * rnd(.45, .75);
}
function firstSolid(ctx, w, h, k, cols, step) {
const px = ctx.getImageData(0, 0, w, h).data, tops = new Float32Array(cols).fill(NONE);
for (let i = 0; i < cols; i++) { const x = Math.min(w - 1, Math.round(i * step * k)); for (let y = 0; y < h; y++) if (px[(y * w + x) * 4 + 3] > 130) { tops[i] = y / k; break; } }
return { tops, px };
}
function letters(head) {
const key = head.textContent + '|' + Math.round(head.getBoundingClientRect().width); if (head._snowKey === key || !head.offsetWidth) return;
head._snowKey = key; for (const l of ledges) if (l.head === head) l.dead = true;
const walk = document.createTreeWalker(head, NodeFilter.SHOW_TEXT); let node; ink = ink || document.createElement('canvas');
while ((node = walk.nextNode())) {
const el = node.parentElement; if (el.closest('.sr')) continue;
const cs = getComputedStyle(el), size = parseFloat(cs.fontSize); if (size < 26) continue;
const own = el.closest('.w') || head, find = /\S+/g; let m;
while ((m = find.exec(node.data))) {
const range = document.createRange(); range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
const l = { el: own, head, range, kind: 'text', on: false, near: false, max: Math.max(3, Math.min(size * .12, 10)), show: 0, build() {
const o = own.getBoundingClientRect(), b = range.getBoundingClientRect(); if (b.width < 6) return false;
const step = size > 50 ? 3 : 2, k = 1.5, w = Math.ceil(b.width * k), h = Math.ceil(b.height * k); ink.width = w; ink.height = h;
const c = ink.getContext('2d', { willReadFrequently: true }); c.scale(k, k); c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ('letterSpacing' in c) c.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
let t = m0; if (cs.textTransform === 'uppercase') t = t.toUpperCase();
const mt = c.measureText(t); c.scale(b.width / (mt.width || b.width), 1); c.fillText(t, 0, mt.fontBoundingBoxAscent || size * .97);
l.ox = b.left - o.left; l.oy = b.top - o.top; l.h = b.height; outline(l, b.width, firstSolid(c, w, h, k, Math.floor(b.width / step) + 1, step).tops, step); return true;
} };
const m0 = m[0]; ledges.push(l);
}
}
if (!head._snowSeen) { head._snowSeen = true; io.observe(head); }
}
function picture(l) {
const img = l.el; if (!img.complete || !img.naturalWidth) return false;
const w = img.offsetWidth, h = img.offsetHeight, k = .6, W2 = Math.ceil(w * k), H2 = Math.ceil(h * k); if (!w) return false;
ink = ink || document.createElement('canvas'); ink.width = W2; ink.height = H2; const c = ink.getContext('2d', { willReadFrequently: true });
try { c.drawImage(img, 0, 0, W2, H2); const f = firstSolid(c, W2, H2, k, Math.floor(w / 4) + 1, 4); l.solid = (x, y) => { x = x * k | 0; y = y * k | 0; return x >= 0 && y >= 0 && x < W2 && y < H2 && f.px[(y * W2 + x) * 4 + 3] > 60; }; outline(l, w, f.tops, 4); return true; } catch { l.dead = true; return false; }
}
// words and slides fade in and out: their snow does the same, and is still there next time
function present(l) {
const own = l.kind === 'text' ? l.el : l.el, slide = l.el.closest('.slide'), word = l.el.matches('.w');
if ((slide && !slide.classList.contains('on')) || (word && !l.el.classList.contains('on'))) return false;
if (!slide && !word) return true;
if (+getComputedStyle(own).opacity < .97) return false;
return !word || Math.abs(l.el.getBoundingClientRect().top - (l.el.parentElement.getBoundingClientRect().top)) < 3;
}
/* ---------- snow on Huby ----------
   It sits on the outline of his head and hat, rides along as he floats, and falls off when he is moved. */
function measure(l, body, r) {
const shapes = [body, ...l.el.querySelectorAll('[data-p="hat"] :is(path,circle,ellipse,rect)')]
.filter((e) => e.getAttribute('fill') !== 'none' && e.getScreenCTM()).map((e) => ({ e, box: e.getBoundingClientRect(), back: e.getScreenCTM().inverse() }));
const left = Math.min(...shapes.map((q) => q.box.left)), right = Math.max(...shapes.map((q) => q.box.right)), top = Math.min(...shapes.map((q) => q.box.top));
const step = 2, tops = new Float32Array(Math.floor((right - left) / step) + 1).fill(NONE);
for (let i = 0; i < tops.length; i++) for (let y = top; y < r.top + r.height * .45; y += 1.5) {
if (shapes.some((q) => q.e.isPointInFill(new DOMPoint(left + i * step, y).matrixTransform(q.back)))) { tops[i] = y - top; break; }
}
outline(l, right - left, tops, step); l.ox = left - r.left; l.oy = top - r.top; l.bw = r.width;
}
function shake(l) {
if (!l.prof) return;
let had = 0;
for (let i = 0; i < l.n; i++) { if (l.grip[i] && l.d[i] > 1 && Math.random() < .3) puff(l.x + i * l.step, l.y + l.prof[i], 1, 0, -70); had += l.d[i]; l.d[i] = 0; }
if (had) { l.quiet = clock + 3; l.touched = true; }
l.since = null; l.frost = 0;
}
function onHuby(l) {
const box = l.el.parentElement, body = l.el.querySelector('[data-p="body"]');
if (!body || box.matches('.gone,.away') || !l.el.offsetWidth) return;
const r = body.getBoundingClientRect(), jumped = l.at && Math.hypot(r.left - l.at.left, r.top - l.at.top) > 5;
l.at = r;
if (jumped || box.classList.contains('held')) return shake(l);
if (!l.prof || Math.abs(r.width - l.bw) > 8) measure(l, body, r);
l.x = r.left + l.ox; l.y = r.top + l.oy; l.on = true;
// snow left on him for a while creeps over his visor, and he asks to be cleared
let sum = 0, cols = 0; for (let i = 0; i < l.n; i++) if (l.grip[i] > .5) { sum += l.d[i]; cols++; }
if (cols && sum / cols > l.max * .5) l.since = l.since ?? clock; else l.since = null;
l.frost = l.since == null ? 0 : clampN((clock - l.since - 5) / 3, 0, 1);
if (l.frost > .6 && clock > 17 && clock > (l.askAt || 0) && (l.asks || 0) < 3) { l.asks = (l.asks || 0) + 1; l.askAt = clock + 40; dispatchEvent(new CustomEvent('mrch:snowy')); }
}
const visor = (l) => l.el.querySelector('[data-p="visor"]').getBoundingClientRect();
function drawFrost(l) {
if (!l.frost) return;
const v = visor(l), g = cx.createLinearGradient(0, v.top, 0, v.bottom);
g.addColorStop(0, 'rgba(255,255,255,.96)'); g.addColorStop(.5, 'rgba(232,243,252,.8)'); g.addColorStop(1, 'rgba(210,230,248,.25)');
cx.save(); cx.globalAlpha = l.frost; cx.beginPath();
if (cx.roundRect) cx.roundRect(v.left, v.top, v.width, v.height, v.height * .46); else cx.rect(v.left, v.top, v.width, v.height);
cx.clip(); cx.fillStyle = g; cx.fillRect(v.left, v.top, v.width, v.height);
cx.fillStyle = '#fff';
for (let i = 0; i < 22; i++) { cx.beginPath(); cx.arc(v.left + (i * .618 % 1) * v.width, v.top + (.35 + (i * .755 % 1) * .65) * v.height, 1 + i % 3, 0, TAU); cx.fill(); }
cx.restore();
}
// the visitor brushed him: clear his visor too, and let him say thanks
function brushed(l, x, y, reach, gone) {
if (l.frost) { const v = visor(l); if (x > v.left - reach && x < v.right + reach && y > v.top - reach && y < v.bottom + reach) { for (let i = 0; i < l.n; i++) { gone += l.d[i]; l.d[i] = 0; } puff(x, y, 14, 0, -90); } }
if (!gone) return;
l.since = null; l.frost = 0; l.quiet = clock + 5; l.touched = true;
l.got = clock - (l.gotAt || 0) < 1.5 ? l.got + gone : gone; l.gotAt = clock;
if (l.got > 25 && clock > (l.thanked || 0)) { l.thanked = clock + 8; l.askAt = clock + 25; l.got = 0; dispatchEvent(new CustomEvent('mrch:cleared')); }
}
// where the page is right now: settled snow follows every scroll, hover and slide
function look() {
covers = []; bubbles = []; tick++;
for (const el of document.querySelectorAll('.slide.on .badge,.slide.on .tagc,.slide.on .cert')) { const r = el.getBoundingClientRect(); bubbles.push({ l: r.left, t: r.top, r: r.right, b: r.bottom }); }
for (const el of document.querySelectorAll(COVER)) { const r = el.getBoundingClientRect(); if (r.width && r.height && getComputedStyle(el).visibility !== 'hidden') covers.push({ el, l: r.left, t: r.top, r: r.right, b: r.bottom }); }
for (const l of ledges) {
l.on = false; if (l.kind === 'text') l.near = l.head._near; if (!l.near || l.dead) continue;
if (l.kind === 'bot') { onHuby(l); continue; }
if (!l.shown) { if (l.kind === 'card' && document.documentElement.classList.contains('js') && l.el.closest('.rv:not(.in)')) continue; l.shown = l.kind === 'card'; }
if (l.kind === 'chat' && getComputedStyle(l.el).visibility === 'hidden') { l.d = null; continue; }
if (l.show !== undefined) {
if (tick % 5 === 0 || l.here === undefined) l.here = present(l);
const here = l.here; l.show = clampN(l.show + (here ? .06 : -.16), 0, 1); if (!l.show) continue;
if (l.kind === 'text') { if (document.documentElement.classList.contains('js') && l.el.closest('.rv:not(.in)')) continue; if (!l.prof && !(here && l.build())) continue; const o = l.el.getBoundingClientRect(); l.x = o.left + l.ox; l.y = o.top + l.oy; l.on = l.y < VH + 20 && l.y + l.h > 0; continue; }
if (l.el.matches('.himg')) { const o = l.el.getBoundingClientRect(); if (o.width < 20) continue; if ((!l.prof || Math.abs(l.w - l.el.offsetWidth) > 6) && !(here && picture(l))) continue; l.x = o.left; l.y = o.top; l.on = o.top < VH && o.bottom > 0; continue; }
}
const r = l.el.getBoundingClientRect(); if (r.width < 40 || r.bottom < 0 || r.top > VH + 20) continue;
if (!l.d || Math.abs(r.width - l.w) > 6) { const old = l.d; Object.assign(l, row(r.width, 6, l.max, old ? 0 : l.show !== undefined ? .7 : .22)); if (old) for (let i = 0; i < l.n; i++) l.d[i] = old[Math.min(old.length - 1, Math.round(i / l.n * old.length))]; const cr = getComputedStyle(l.el).borderTopLeftRadius; l.rad = Math.min((parseFloat(cr) || 0) * (cr.endsWith('%') ? r.width / 100 : 1), r.height / 2, r.width / 2); }
l.x = r.left; l.y = r.top; l.on = true;
if (l.kind === 'art') { const o = l.el.parentElement.querySelector('.himg'), q = o && o._snow; l.pic = q && q.solid && q.on && q.show > .5 ? q : null; }
}
}
// rounded corners: how far the edge drops, and how little snow holds there
const curve = (l, x) => { if (l.prof) return l.prof[clampN(Math.round(x / l.step), 0, l.n - 1)]; const R = l.rad || 0, e = Math.min(x, l.w - x); return e >= R ? 0 : R - Math.sqrt(Math.max(0, R * R - (R - Math.max(e, 0)) ** 2)); };
const hold = (l, x) => { if (l.prof) return l.grip[clampN(Math.round(x / l.step), 0, l.n - 1)]; const R = l.rad || 0; if (!R) return 1; const e = (R - Math.min(x, l.w - x)) / R; return e <= 0 ? 1 : Math.max(0, 1 - (e * 1.12) ** 2); };
const at = (l, x) => clampN(Math.round((x - l.x) / l.step), 0, l.n - 1);
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
const depthAt = (l, x) => { const i = at(l, x); return l.d[i] * hold(l, i * l.step); };
const inside = (c, x, y) => x > c.l && x < c.r && y > c.t - 4 && y < c.b + 2;
const masked = (l, x, y) => {
if (l.kind === 'bar' || l.kind === 'chat' || l.kind === 'ground') return false;
if (covers.some((c) => inside(c, x, y))) return true; if (l.kind !== 'art') return false;
if (bubbles.some((c) => inside(c, x, y))) return true;
const pic = l.pic;     // the person stands in front of the circle
return !!pic && (pic.solid(x - pic.x, y - pic.y) || pic.solid(x - pic.x, y - pic.y - 5));
};
function deposit(l, x, amount, cap) {
const c = at(l, x), top = cap || l.max;
for (let k = -2; k <= 2; k++) { const i = c + k; if (i < 0 || i >= l.n) continue; const room = 1 - l.d[i] / top; if (room > 0) l.d[i] += amount * [1, .7, .3][Math.abs(k)] * Math.min(1, room * 2); }
}
let topUp = 0;
function settle(dt) {
if ((scanIn -= dt) < 0) { scanIn = 1.5; scan(); }
look();
const all = [...ledges.filter((l) => l.on), ground];
// a light dusting builds up by itself, so every page looks wintry within seconds
if ((topUp += dt) > .1) { topUp = 0; for (const l of all) if (!(l.quiet > clock)) for (let k = Math.ceil(l.w / 170); k--;) deposit(l, l.x + rnd(0, l.w), rnd(.3, .9), l.max * (l === ground ? 1 : .8)); }
for (const l of all) for (let i = 1; i < l.n; i++) { if (l.prof && (!l.grip[i] || !l.grip[i - 1] || Math.abs(l.prof[i] - l.prof[i - 1]) > l.step * 1.5)) continue; const s = l.d[i] - l.d[i - 1], lim = l.step * .42; if (Math.abs(s) > lim) { const m = (Math.abs(s) - lim) * .22 * Math.sign(s); l.d[i] -= m; l.d[i - 1] += m; } }
}
// settled snow changes slowly, so each ledge is kept as a small picture and only redrawn now and then
function showSnow(l, i) {
const same = l.pad && l.px === l.x && l.py === l.y && !l.touched && l.kept === (l.pic || null) && (l.show === undefined || l.show === 1);
if (!same || (tick + i) % 8 === 0) {
const up = l.max * 2.6 + 6, w = Math.ceil((l.w + 12) * D), h = Math.ceil((up + (l.prof ? l.deep : (l.rad || 0) + 6) + 8) * D);
if (!l.pad) l.pad = document.createElement('canvas'); if (l.pad.width !== w || l.pad.height !== h) { l.pad.width = w; l.pad.height = h; }
const main = cx, show = l.show; cx = l.pad.getContext('2d'); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, w, h); cx.setTransform(D, 0, 0, D, (6 - l.x) * D, (up - l.y) * D);
if (show !== undefined) l.show = 1; drawSnow(l); l.show = show; cx = main; l.up = up; l.px = l.x; l.py = l.y; l.touched = false; l.kept = l.pic || null;
}
cx.globalAlpha = l.show === undefined ? 1 : l.show; cx.drawImage(l.pad, l.x - 6, l.y - l.up, l.pad.width / D, l.pad.height / D); cx.globalAlpha = 1;
}
function drawSnow(l) {
const top = [], small2 = l.prof ? .8 : 1.5; cx.globalAlpha = l.show === undefined ? 1 : l.show;
const flush = () => {
if (top.length > 1) {
cx.beginPath(); cx.moveTo(top[0][0], top[0][2] + small2); cx.lineTo(top[0][0], top[0][1]);
for (let i = 1; i < top.length; i++) { const a = top[i - 1], b = top[i]; cx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
const z = top[top.length - 1]; cx.lineTo(z[0], z[1]);
for (let i = top.length - 1; i >= 0; i--) cx.lineTo(top[i][0], top[i][2] + small2);
cx.closePath(); let a = Infinity, z2 = -Infinity; for (const q of top) { if (q[1] < a) a = q[1]; if (q[2] > z2) z2 = q[2]; } const g = cx.createLinearGradient(0, l.prof ? a : l.y - l.max * 1.3, 0, l.prof ? Math.max(z2, a + l.max) + 2 : l.y + 3); if (l.kind === 'text') { g.addColorStop(0, '#cfe3f5'); g.addColorStop(.5, '#eff6fc'); g.addColorStop(1, '#fff'); } else { g.addColorStop(0, '#fcfeff'); g.addColorStop(.45, '#e6f0fa'); g.addColorStop(1, '#b7d3ec'); } cx.fillStyle = g; cx.fill();
cx.beginPath(); cx.moveTo(top[0][0], top[0][1]);
for (let i = 1; i < top.length; i++) { const a = top[i - 1], b = top[i]; cx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
cx.strokeStyle = l.kind === 'text' ? 'rgba(96,146,198,.75)' : 'rgba(104,154,204,.7)'; cx.lineWidth = 1.1; cx.stroke();
}
top.length = 0;
};
for (let i = 0; i < l.n; i++) {
const o = i * l.step, x = l.x + o, base = l.y + curve(l, o), d = l.d[i] * hold(l, o);
if (d < .35 || masked(l, x, base)) { flush(); continue; }
if (l.prof && top.length && Math.abs(base - top[top.length - 1][3]) > l.step * 1.5) flush();
const dip = l.kind === 'text' ? d * (.62 + .22 * Math.sin(o * .31 + l.w)) : l.prof ? d * .35 : 0;       // snow hangs a little over the edge of a letter
top.push([x, base - d * (l.kind === 'text' ? .78 : 1), base + dip, base]);
}
flush(); cx.globalAlpha = 1;
}
function puff(x, y, n, vx = 0, vy = -60) { for (let i = 0; i < n && powder.length < 140; i++) powder.push({ x: x + rnd(-6, 6), y: y + rnd(-4, 4), vx: vx * rnd(.2, .8) + rnd(-50, 50), vy: vy * rnd(.3, 1.2) + rnd(-30, 20), r: rnd(1, 2.8), t: rnd(.5, .9) }); }
function drawPowder(dt) {
powder = powder.filter((p) => (p.t -= dt) > 0);
for (const p of powder) { p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; cx.globalAlpha = Math.min(1, p.t * 2.4); cx.drawImage(art.dot, p.x - p.r * 2, p.y - p.r * 2, p.r * 4, p.r * 4); }
cx.globalAlpha = 1;
}
// the cursor or a finger ploughs settled snow and heaps it up in front
function wipe(x, y, reach) {
for (const l of ledges) {
if (!l.on || (l.kind !== 'text' && l.kind !== 'art' && l.kind !== 'pill' && l.kind !== 'bot') || x < l.x - reach || x > l.x + l.w + reach) continue;
let gone = 0;
for (let i = at(l, x - reach), z = at(l, x + reach); i <= z; i++) {
const o = i * l.step, X = l.x + o, b = l.y + curve(l, o), h = l.d[i] * hold(l, o); if (h < .3 || y < b - h - reach || y > b + reach * .9) continue;
l.d[i] = 0; gone += h; if (Math.random() < .35) puff(X, b - h, 1, clampN(mouse.vx, -300, 300) * .4, -40);
}
if (l.kind === 'bot') { brushed(l, x, y, reach, gone); continue; }
if (gone) { l.quiet = clock + 12; l.touched = true; }          // stays clean for a while; only falling flakes settle there again
}
}
function plough(x0, x1, y) {
for (let i = 0, n = Math.min(12, Math.ceil(Math.abs(x1 - x0) / 14) || 1); i < n; i++) wipe(x1 + (x0 - x1) * i / n, y, 15);
const dir = Math.sign(x1 - x0), far = Math.abs(x1 - x0); if (far < 1 || far > 400) return;
for (const l of [...ledges, ground]) {
if (l !== ground && (!l.on || l.show !== undefined || l.kind === 'bot')) continue;
if (x1 < l.x - 4 || x1 > l.x + l.w + 4 || masked(l, x1, l.y)) continue;
const base = l.y + curve(l, x1 - l.x), d = depthAt(l, x1); if (y < base - d - 16 || y > base + 12) continue;
const a = at(l, Math.min(x0, x1)), b = at(l, Math.max(x0, x1)); let got = 0;
for (let i = a; i <= b; i++) { const take = Math.max(0, l.d[i] - (l === ground ? Math.min(l.d[i] * .45, l.max * .2) : 0)); l.d[i] -= take; got += take; }
if (got < .4) continue; if (l !== ground) { l.quiet = clock + 8; l.touched = true; }
const ahead = x1 + dir * 20;
if (ahead > l.x + 8 && ahead < l.x + l.w - 8) { const c = at(l, ahead), cap = l.max * 2.3; let left = got; for (let k = 0; k < 9 && left > 0; k++) { const i = c + dir * k; if (i < 0 || i >= l.n) continue; const add = Math.min(left * .34, Math.max(0, cap - l.d[i])); l.d[i] += add; left -= add; } if (left > 3) puff(ahead, base - d, 2, dir * 160); }
else puff(x1, base, Math.min(6, 1 + got | 0), dir * 120, -20);
if (far > 14) puff(x1, base - d, 1, dir * far * 6, -90);
}
}

/* ---------- snowballs and snowmen ---------- */
const small = () => W < 700, maxR = () => (small() ? 34 : 46);
const floor = (x) => VH - depthAt(ground, x);
const child = (b) => balls.find((o) => o.on === b);
const base = (b) => { while (b.on) b = b.on; return b; };
const height = (b) => { let n = 1, c = base(b); while ((c = child(c))) n++; return n; };
const isMan = (b) => height(b) === 2;       // two snowballs make a snowman: body and head
function melt(b) { const c = child(b); if (c) c.on = null; puff(b.x, b.y, 14, 0, -120); b.el.remove(); balls = balls.filter((o) => o !== b); }
function makeBall(x, y, r, vx = 0, vy = 0) {
if (balls.length >= SEASON.balls) melt(balls.find((b) => !b.held && !isMan(b)) || balls[0]);
const el = document.createElement('div'); el.className = 'mrch-ball'; el.setAttribute('aria-hidden', 'true');
const b = { x, y, r, vx, vy, rot: rnd(0, TAU), on: null, held: null, lean: 0, lv: 0, el, born: clock, man: 0 };
el.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* already gone */ } grab(b, e); });
el.addEventListener('dblclick', () => { base(b).man = 0; melt(b); });
document.body.append(el); balls.push(b); hint(false); return b;
}
function grab(b, e) { if (b.on) { base(b).man = 0; b.on = null; } b.held = { id: e.pointerId, dx: b.x - e.clientX, dy: b.y - e.clientY, x: b.x, y: b.y }; b.el.classList.add('held'); }
function release(b) {
b.held = null; b.el.classList.remove('held');
// dropped near the top of another ball: line it up, so stacking is easy with a finger too
const spot = balls.filter((o) => base(o) !== b && !child(o) && height(o) + height(b) <= 2).map((o) => ({ o, dx: Math.abs(o.x - b.x), up: o.y - b.y, gap: o.r + b.r })).filter((q) => q.dx < q.gap * .9 && q.up > q.gap * .25 && q.up < q.gap * 2.4).sort((p, q) => p.dx - q.dx)[0];
if (spot) { b.x = spot.o.x; b.y = Math.min(b.y, spot.o.y - spot.gap); b.vx = 0; b.vy = Math.max(b.vy, 0); return; } b.vx = clampN(b.vx, -1300, 1300); b.vy = clampN(b.vy, -1300, 900);
}
function gather(b, moved) { // rolling through snow makes the ball grow
if (moved < .2) return;
for (const l of [ground, ...ledges]) {
if (l !== ground && (!l.on || l.show !== undefined || l.kind === 'bot' || b.x < l.x || b.x > l.x + l.w)) continue;
const y = l.y + curve(l, b.x - l.x), d = depthAt(l, b.x); if (d < 1.5 || Math.abs(b.y + b.r - (y - d)) > d + 7) continue;
if (b.r < maxR()) b.r = Math.min(maxR(), b.r + moved * .045 * Math.min(1, d / 6) * (14 / (b.r + 4)));
const a = at(l, b.x - b.r * .4), z = at(l, b.x + b.r * .4); for (let i = a; i <= z; i++) l.d[i] *= Math.max(.5, 1 - moved * .02); l.touched = true;
if (moved > 5 && Math.random() < .3) puff(b.x, b.y + b.r, 1, -b.vx * .2, -60);
break;
}
}
function stackOn(top, low) {
let l = low; while (child(l)) l = child(l);
if (l === top || base(l) === top || height(l) + height(top) > 2 || top.r > l.r * 1.6) return false;
top.on = l; top.lean = clampN((top.x - l.x) / (l.r + top.r), -.5, .5); top.lv = 0; top.vx = top.vy = 0; puff(top.x, top.y + top.r, 6, 0, -50);
const b = base(top); if (isMan(b) && !b.man) { b.man = clock; const h = child(b), big = Math.max(b.r, h.r), low2 = Math.min(b.r, h.r); b.r = Math.max(big, small() ? 24 : 30); h.r = clampN(low2, b.r * .6, b.r * .74); puff(top.x, top.y, 22, 0, -190); dispatchEvent(new CustomEvent('mrch:snowman')); }
return true;
}
function moveBalls(dt) {
const L = 66, R = W - (small() ? 142 : 164);      // resting balls keep clear of the buttons in both corners
for (const b of balls) {
if (b.on) continue;
const x0 = b.x;
if (b.held) {
const nx = clampN(b.held.x, b.r, W - b.r), ny = Math.min(b.held.y, floor(nx) - b.r * .9);
b.vx += ((nx - b.x) / Math.max(dt, .008) - b.vx) * .4; b.vy += ((ny - b.y) / Math.max(dt, .008) - b.vy) * .4; b.x = nx; b.y = ny;
} else {
b.vy += 1700 * dt; b.vx += windAt(b.x) * .12 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .45; } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .45; }
const y = floor(b.x) - b.r * .88;
if (b.y > y) { if (b.vy > 420) puff(b.x, b.y + b.r, Math.min(12, b.vy / 90 | 0), b.vx * .3, -110); b.y = y; b.vy = b.vy > 240 ? -b.vy * .24 : 0; b.vx *= Math.exp(-dt * 1.9);
if (b.x < L + b.r) b.vx += 260 * dt + (L + b.r - b.x) * 6 * dt; else if (b.x > R - b.r && R - b.r > L + b.r) b.vx -= 260 * dt + (b.x - R + b.r) * 6 * dt; else if (Math.abs(b.vx) < 5) b.vx = 0; }
}
const go = b.x - x0; b.rot += go / b.r; gather(b, Math.abs(go));
}
for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
const p = balls[i], q = balls[j]; if (base(p) === base(q)) continue;
const dx = q.x - p.x, dy = q.y - p.y, gap = p.r + q.r, dist = Math.hypot(dx, dy) || 1; if (dist > gap * .97) continue;
const up = dy < 0 ? q : p, low = up === q ? p : q;
if (!up.held && !up.on && !base(low).held && up.vy >= -40 && Math.abs(dx) < gap * .62 && low.y - up.y > gap * .5 && stackOn(up, low)) continue;
const push = (gap * .97 - dist) / 2, nx = dx / dist, P = base(p), Q = base(q), s = Math.sign(nx) || 1;
if (!P.held) P.x -= s * push * (Q.held ? 2 : 1); if (!Q.held) Q.x += s * push * (P.held ? 2 : 1);
const v = (P.vx - Q.vx) * .6; if (v * s > 0) { if (!P.held) P.vx -= v; if (!Q.held) Q.vx += v; }
}
for (let n = 0; n < 2; n++) for (const b of balls) if (b.on) {
const o = b.on; b.lv += (-b.lean * 95 - b.lv * 7 - clampN(base(b).vx, -500, 500) * .035) * dt; b.lean = clampN(b.lean + b.lv * dt, -.45, .45);
const k = (o.r + b.r) * .8, px = b.x; b.x = o.x + Math.sin(b.lean) * k; b.y = o.y - Math.cos(b.lean) * k; b.rot += (b.x - px) * .004;
}
for (const b of balls) { const s = Math.max(b.r * 2, 44); b.el.style.cssText = `width:${s}px;height:${s}px;transform:translate(${(b.x - s / 2).toFixed(1)}px,${(b.y - s / 2).toFixed(1)}px)`; }
}
function drawBalls() {
const order = [...balls].sort((a, b) => (a.on ? 1 : 0) - (b.on ? 1 : 0) || b.r - a.r);
for (const b of order) if (!b.on) { const h = Math.max(0, floor(b.x) - b.y - b.r); cx.fillStyle = `rgba(40,80,130,${.2 / (1 + h / 40)})`; cx.beginPath(); cx.ellipse(b.x, floor(b.x) + 2, b.r * .95, 4, 0, 0, TAU); cx.fill(); }
for (const b of balls) if (!b.on) { let c = b, man = b.man; const list = []; while (c) { list.push(c); c = child(c); }
if (man && list.length === 2) arms(list[0], man);
for (const o of list) snowball(o, man);
if (man && list.length === 2) dressUp(list, man); }
}
function snowball(b, man) {
const g = cx.createRadialGradient(b.x - b.r * .35, b.y - b.r * .4, b.r * .1, b.x, b.y, b.r);
g.addColorStop(0, '#fff'); g.addColorStop(.55, '#f1f7fd'); g.addColorStop(.86, '#d3e4f4'); g.addColorStop(1, '#a9c8e4');
cx.fillStyle = g; cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, TAU); cx.fill(); if (man) return;
cx.strokeStyle = 'rgba(120,164,206,.4)'; cx.lineWidth = Math.max(1, b.r * .06); cx.lineCap = 'round';
for (const [a, d, w] of [[0, .55, .5], [2.2, .35, .6], [4.1, .62, .4]]) { const t = a + b.rot, X = b.x + Math.cos(t) * b.r * d, Y = b.y + Math.sin(t) * b.r * d; cx.beginPath(); cx.arc(X, Y, b.r * .2, t, t + w * 3); cx.stroke(); }
}
const grow = (t0, wait) => { const t = clampN((clock - t0 - wait) / .45, 0, 1); return t === 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; };
function arms(b, t0) {
const k = Math.max(0, grow(t0, .15)), wave = Math.sin(clock * 3) * .12; cx.strokeStyle = '#6b4a2f'; cx.lineCap = 'round';
for (const s of [-1, 1]) { const a = -.5 + wave * s, x = b.x + s * b.r * .85, y = b.y - b.r * .25, l = b.r * .95 * k, X = x + s * Math.cos(a) * l, Y = y + Math.sin(a) * l; cx.lineWidth = Math.max(2, b.r * .085); cx.beginPath(); cx.moveTo(x, y); cx.lineTo(X, Y); cx.moveTo(x + (X - x) * .68, y + (Y - y) * .68); cx.lineTo(x + (X - x) * .82 + s * 1, y + (Y - y) * .75 - l * .24); cx.stroke(); }
}
function dressUp([low, head], t0) {
const h = head.r, k = Math.max(0, grow(t0, .3)), q = (x, y, r, c) => { cx.fillStyle = c; cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fill(); };
for (const v of [-.32, .05, .42]) q(low.x, low.y + low.r * v, Math.max(1.8, low.r * .085) * k, '#22304a');
cx.save(); cx.translate(head.x, head.y); cx.rotate(head.lean * .6); cx.scale(k, k);
cx.strokeStyle = '#f7860a'; cx.lineWidth = h * .34; cx.beginPath(); cx.moveTo(-h * .72, h * .74); cx.quadraticCurveTo(0, h * 1.1, h * .72, h * .74); cx.stroke();
cx.lineWidth = h * .3; cx.beginPath(); cx.moveTo(h * .42, h * .92); cx.lineTo(h * .56, h * 1.62); cx.stroke();
q(-h * .33, -h * .18, h * .12, '#16213a'); q(h * .33, -h * .18, h * .12, '#16213a');
for (const a of [-.62, -.22, .22, .62]) q(Math.sin(a) * h * .55, h * .06 + Math.cos(a) * h * .42, h * .055, '#16213a');
cx.fillStyle = '#ff8a1f'; cx.beginPath(); cx.moveTo(0, -h * .04); cx.lineTo(h * .78, h * .13); cx.lineTo(0, h * .2); cx.closePath(); cx.fill();
cx.shadowColor = 'rgba(190,220,250,.95)'; cx.shadowBlur = 5 * D; cx.fillStyle = '#16325c'; cx.beginPath(); cx.ellipse(0, -h * .7, h * 1.02, h * .17, 0, 0, TAU); cx.fill(); cx.fillRect(-h * .62, -h * 1.62, h * 1.24, h * .95); cx.shadowBlur = 0;
cx.fillStyle = '#f7860a'; cx.fillRect(-h * .62, -h * 1, h * 1.24, h * .2); cx.restore();
}

/* ---------- mouse, touch and the two buttons ---------- */
const BUSY = 'a,button,input,textarea,select,label,summary,video,iframe,[role=tab],[contenteditable],.mrch-ball,.mrch-dock,.huby';
const snowHere = (x, y) => [ground, ...ledges].find((l) => (l === ground || (l.on && l.show === undefined)) && x > l.x && x < l.x + l.w && depthAt(l, x) > 2 && y > l.y + curve(l, x - l.x) - depthAt(l, x) - 5 && y < l.y + curve(l, x - l.x) + 3);
function track(x, y, t) {
const gap = t - mouse.t; if (mouse.on && gap > 0 && gap < 120) { const s = 1000 / Math.max(gap, 8); mouse.vx = clampN(mouse.vx * .6 + (x - mouse.x) * s * .4, -1500, 1500); mouse.vy = clampN(mouse.vy * .6 + (y - mouse.y) * s * .4, -1500, 1500); }
if (!balls.some((b) => b.held)) { if (mouse.on && gap < 500) plough(mouse.x, x, y); else wipe(x, y, 15); }
mouse.x = x; mouse.y = y; mouse.t = t; mouse.on = true;
}
let finger = false;
const acts = {
pointermove(e) { const b = balls.find((o) => o.held && o.held.id === e.pointerId); if (b) { b.held.x = e.clientX + b.held.dx; b.held.y = e.clientY + b.held.dy; } if (e.pointerType !== 'touch') track(e.clientX, e.clientY, e.timeStamp); },
touchmove(e) { const t = e.touches[0]; track(t.clientX, t.clientY, e.timeStamp); },
touchend() { mouse.on = false; },
pointerup(e) { const b = balls.find((o) => o.held && o.held.id === e.pointerId); if (b) release(b); },
pointercancel(e) { acts.pointerup(e); },
pointerdown(e) { finger = e.pointerType === 'touch'; wipe(e.clientX, e.clientY, finger ? 26 : 20); if (e.pointerType === 'touch' || e.button || e.target.closest(BUSY) || !snowHere(e.clientX, e.clientY)) return; grab(makeBall(e.clientX, e.clientY - 6, 9), e); },
mousedown(e) { if (balls.some((b) => b.held)) e.preventDefault(); },          // no text selection while rolling
click(e) { if (finger && !e.target.closest(BUSY) && snowHere(e.clientX, e.clientY)) makeBall(e.clientX, e.clientY - 24, 17, rnd(-60, 60), -380); },
blur() { balls.forEach((b) => b.held && release(b)); }
};
const passive = { passive: true }, wire = (how) => { for (const k in acts) (k === 'blur' ? window : document)[how](k, acts[k], k === 'mousedown' ? undefined : passive); };

const dock = document.createElement('div'); dock.className = 'mrch-dock';
dock.innerHTML = `<button type="button" class="mrch-make" aria-label="Make a snowball" title="Make a snowball"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="#fff" stroke="#6fa3d4" stroke-width="1.8"/><path d="M8 10.5c.6-1.6 1.8-2.6 3.4-2.9M14.5 15.8c-1 .7-2 .9-3.200.8" fill="none" stroke="#9cc3e6" stroke-width="1.8" stroke-linecap="round"/><path d="M19 3v4M17 5h4" stroke="#0063a8" stroke-width="2" stroke-linecap="round"/></svg></button><button type="button" class="mrch-flip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.500v19M3.800 7.250l16.400 9.500M20.200 7.250l-16.400 9.500M9.500 4 12 6.200 14.500 4M9.500 20l2.500-2.200 2.500 2.200M4 11l3-1.300L6.500 6.500M20 13l-3 1.300.5 3.200M20 11l-3-1.300.5-3.200M4 13l3 1.300-.5 3.200"/><path class="mrch-no" d="M3 21 21 3" stroke="#d64545" stroke-width="2.400"/></svg></button><p role="status"></p>`;
const mk = dock.querySelector('.mrch-make'), sw = dock.querySelector('.mrch-flip'), tip = dock.querySelector('p');
let tipOff = 0;
function hint(text) { clearTimeout(tipOff); dock.classList.toggle('tell', !!text); if (text) { tip.textContent = text; tipOff = setTimeout(() => dock.classList.remove('tell'), 7000); } }
mk.addEventListener('click', (e) => {
if (!cv) return;
const last = balls.filter((b) => !child(b) && !isMan(b) && !base(b).held).pop(), n = balls.filter((b) => !isMan(b)).length % 2, r = (small() ? [29, 20] : [37, 26])[n];
if (e.detail === 0 && last) return void makeBall(last.x, last.y - last.r - r - 70, r);     // from the keyboard, balls stack by themselves
makeBall(64, VH - 120, r, small() ? 120 + n * 70 : 260 + n * 150, -260);
});
const mark = (on) => { sw.setAttribute('aria-pressed', String(on)); sw.setAttribute('aria-label', on ? 'Turn the snow off' : 'Turn the snow on'); sw.title = on ? 'Turn the snow off' : 'Turn the snow on'; mk.hidden = !on; };
sw.addEventListener('click', () => { const on = !cv; on ? start(true) : stop(true); mark(on); hint(false); try { localStorage.setItem('mrchWinter', on ? 'on' : 'off'); } catch { /* private mode */ } });
const tuck = () => dock.classList.toggle('away', innerWidth < 700 && scrollY > 200 && innerHeight + scrollY > document.documentElement.scrollHeight - 110);

function frame(now) {
raf = requestAnimationFrame(frame);
const gap = now - last; last = now;
const dt = Math.min(gap / 1000, .05); clock += dt;
// on a slow device, use fewer flakes instead of slowing the page
if (gap < 400) { frames++; if (gap > 30) slow++; if (frames === 90) { if (slow > 40 && keep > .4) { keep *= .7; flakes.length = Math.min(flakes.length, amount()); } frames = slow = 0; if (!inSeason()) return finish(); } }
if (gust) { if ((gust.t += dt) > gust.dur) { gust = null; nextGust = rnd(...SEASON.gustEvery); } } else if ((nextGust -= dt) < 0) startGust();

cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
settle(dt); moveBalls(dt);
ledges.forEach((l, i) => { if (l.on) { if (l.kind === 'bot') drawFrost(l); showSnow(l, i); } });
drawSnow(ground);
for (let i = 0; i < flakes.length; i++) {
let f = flakes[i];
const wind = windAt(f.x) * (.45 + f.z * .75), push = Math.min(Math.abs(wind) / 200, 1);
f.vx += (wind - f.vx) * Math.min(1, dt * 2.6);
if (mouse.on) {
const mx = f.x - mouse.x, my = f.y - mouse.y, q = mx * mx + my * my;
if (q < 11000) { const k = 1 - Math.sqrt(q) / 105; f.vx += (mouse.vx * .9 + mx * 5) * k * dt * 5; f.y += (mouse.vy * .35 + my * 1.6) * k * dt; }
}
const was = f.y;
f.x += (f.vx + Math.sin(clock * f.rate + f.ph) * f.sway) * dt;
f.y += f.fall * (1 + push * .75) * dt;
f.rot += (f.spin + f.vx * .006) * dt;
if (f.y > VH - 40 && f.y > VH - depthAt(ground, f.x)) { deposit(ground, f.x, 1.1 + f.z); f = flakes[i] = make(false); }
else if (f.land) for (const l of ledges) if (l.on && f.x > l.x && f.x < l.x + l.w && hold(l, f.x - l.x) > .1) { const top = l.y + curve(l, f.x - l.x) - depthAt(l, f.x); if (was <= top + 3 && f.y >= top && !masked(l, f.x, top)) { deposit(l, f.x, 1.1 + f.z); f = flakes[i] = make(false); break; } }
if (f.x > W + 50) f.x = -45; else if (f.x < -50) f.x = W + 45;
cx.globalAlpha = f.a;
if (f.spin) { const c = Math.cos(f.rot) * D, s = Math.sin(f.rot) * D; cx.setTransform(c, s, -s, c, f.x * D, f.y * D); cx.drawImage(f.img, -f.size / 2, -f.size / 2, f.size, f.size); cx.setTransform(D, 0, 0, D, 0, 0); }
else cx.drawImage(f.img, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
}
cx.globalAlpha = 1;
if (gust) streaks();
drawBalls(); drawPowder(dt);
mouse.vx *= 1 - Math.min(1, dt * 6); mouse.vy *= 1 - Math.min(1, dt * 6);
}

const run = () => { if (cv && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
const rest = () => { cancelAnimationFrame(raf); raf = 0; };
const seen = () => (document.hidden ? rest() : inSeason() ? run() : finish());
let wait = 0;
const sized = () => { VH = innerHeight; if (ground) ground.y = VH; tuck(); clearTimeout(wait); wait = setTimeout(() => { if (cv) fit(); }, 180); };
function start(asked) {
if (cv || (still.matches && !asked)) return;
cv = document.createElement('canvas'); cv.className = 'mrch-winter'; cv.setAttribute('aria-hidden', 'true');
cv.style.cssText = `position:fixed;left:0;top:0;z-index:${SEASON.layer};pointer-events:none;opacity:0;transition:opacity 1.6s`;
cx = cv.getContext('2d'); if (!cx) { cv = null; return; }
W = H = 0; VH = innerHeight; fit(); document.body.append(cv);
io = new IntersectionObserver((list) => { for (const e of list) { if (e.target._snow) e.target._snow.near = e.isIntersecting; else e.target._near = e.isIntersecting; } }, { rootMargin: '60px' });
scanIn = 0; wire('addEventListener');
requestAnimationFrame(() => { if (cv) cv.style.opacity = 1; });
run();
}
function stop(gently) {
rest(); if (!cv) return;
const old = cv; cv = null; wire('removeEventListener'); io.disconnect();
for (const l of ledges) { delete l.el._snow; if (l.head) { delete l.head._snowKey; delete l.head._snowSeen; delete l.head._near; } } ledges = []; for (const b of balls) b.el.remove(); balls = []; powder = []; mouse.on = false;
old.style.opacity = 0; setTimeout(() => old.remove(), gently ? 1700 : 0);
}
function finish() { stop(true); dock.remove(); }        // the season is over
document.addEventListener('visibilitychange', seen); addEventListener('resize', sized); addEventListener('scroll', tuck, passive);
still.addEventListener?.('change', () => { if (still.matches) { stop(); mark(false); } });

const css = document.createElement('style');
css.textContent = `
.mrch-ball{position:fixed;left:0;top:0;z-index:${SEASON.layer};border-radius:50%;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.mrch-ball.held{cursor:grabbing}
.mrch-dock{position:fixed;left:12px;bottom:14px;z-index:${SEASON.layer + 1};display:grid;gap:8px;transition:opacity .3s,visibility .3s}
.mrch-dock.away{opacity:0;visibility:hidden}
.mrch-dock button{display:grid;place-items:center;width:44px;height:44px;padding:0;border:1px solid #cfe0f0;border-radius:50%;background:#fff;color:#0063a8;cursor:pointer;box-shadow:0 10px 24px -10px rgba(11,42,79,.5);-webkit-tap-highlight-color:transparent}
.mrch-dock button[hidden]{display:none}
.mrch-dock button:hover{background:#eef6fd}
.mrch-dock button:focus-visible{outline:3px solid #f7860a;outline-offset:2px}
.mrch-dock svg{width:25px;height:25px}
.mrch-dock .mrch-no{display:none}
.mrch-dock [aria-pressed=false]{color:#7b8a9e}
.mrch-dock [aria-pressed=false] .mrch-no{display:block}
.mrch-dock p{position:absolute;left:54px;bottom:52px;margin:0;width:max-content;max-width:min(236px,calc(100vw - 90px));padding:11px 15px;border-radius:16px 16px 16px 4px;background:#0b2a4f;color:#fff;font:500 15px/1.4 var(--b,system-ui,sans-serif);opacity:0;visibility:hidden;transform:scale(.92);transform-origin:0 100%;transition:opacity .25s,transform .3s,visibility .25s}
.mrch-dock.tell p{opacity:1;visibility:visible;transform:none}
@media(max-width:980px){.mrch-dock.lift{bottom:84px}}
@media(prefers-reduced-motion:reduce){.mrch-dock,.mrch-dock p{transition:none}}
@media print{.mrch-winter,.mrch-ball,.mrch-dock{display:none}}`;
document.head.append(css);
if (document.getElementById('tktMini')) dock.classList.add('lift');
document.body.append(dock);

let choice = null; try { choice = localStorage.getItem('mrchWinter'); } catch { /* private mode */ }
const wanted = force === 'on' || choice === 'on' || (choice !== 'off' && !still.matches);
if (wanted) start(true); mark(!!cv); tuck();
try { if (cv && !sessionStorage.getItem('mrchSnowTip')) setTimeout(() => { if (!cv || balls.length) return; sessionStorage.setItem('mrchSnowTip', '1'); hint('Tap here for a snowball. Put one on another to make a snowman!'); }, 9000); } catch { /* private mode */ }
window.mrchWinter = { start: () => start(true), stop: () => stop(true), gust: () => { if (cv) startGust(); }, info: () => ({ running: !!raf, flakes: flakes.length, gust: !!gust, ledges: ledges.filter((l) => l.on).map((l) => [l.kind + (l.range ? ':' + l.range : ''), +(l.d.reduce((a, b) => a + b, 0) / l.n).toFixed(1)]), ground: ground && [...ground.d].map((v) => +v.toFixed(1)), balls: balls.map((b) => ({ x: b.x | 0, y: b.y | 0, r: +b.r.toFixed(1), on: b.on ? balls.indexOf(b.on) : -1, man: !!b.man })) }) };
})();
