/* Winter season effect for mrcodershub.com: snowfall, a light breeze and wind gusts.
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
layer: 48                            // above the page, below pop-ups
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
return { z, size, img: star ? art.stars[Math.random() * 2 | 0] : blur ? art.blur : art.dot, a: blur ? rnd(.35, .5) : .5 + z * .45,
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

function frame(now) {
raf = requestAnimationFrame(frame);
const gap = now - last; last = now;
const dt = Math.min(gap / 1000, .05); clock += dt;
// on a slow device, use fewer flakes instead of slowing the page
if (gap < 400) { frames++; if (gap > 30) slow++; if (frames === 90) { if (slow > 40 && keep > .4) { keep *= .7; flakes.length = Math.min(flakes.length, amount()); } frames = slow = 0; if (!inSeason()) return stop(true); } }
if (gust) { if ((gust.t += dt) > gust.dur) { gust = null; nextGust = rnd(...SEASON.gustEvery); } } else if ((nextGust -= dt) < 0) startGust();

cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
for (let i = 0; i < flakes.length; i++) {
let f = flakes[i];
const wind = windAt(f.x) * (.45 + f.z * .75), push = Math.min(Math.abs(wind) / 200, 1);
f.vx += (wind - f.vx) * Math.min(1, dt * 2.6);
f.x += (f.vx + Math.sin(clock * f.rate + f.ph) * f.sway) * dt;
f.y += f.fall * (1 + push * .75) * dt;
f.rot += (f.spin + f.vx * .006) * dt;
if (f.y > H + 30) f = flakes[i] = make(false);
if (f.x > W + 50) f.x = -45; else if (f.x < -50) f.x = W + 45;
cx.globalAlpha = f.a;
if (f.spin) { const c = Math.cos(f.rot) * D, s = Math.sin(f.rot) * D; cx.setTransform(c, s, -s, c, f.x * D, f.y * D); cx.drawImage(f.img, -f.size / 2, -f.size / 2, f.size, f.size); cx.setTransform(D, 0, 0, D, 0, 0); }
else cx.drawImage(f.img, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
}
cx.globalAlpha = 1;
if (gust) streaks();
}

const run = () => { if (cv && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
const rest = () => { cancelAnimationFrame(raf); raf = 0; };
const seen = () => (document.hidden ? rest() : inSeason() ? run() : stop());
let wait = 0;
const sized = () => { clearTimeout(wait); wait = setTimeout(() => { if (cv) fit(); }, 180); };
function start() {
if (cv || still.matches) return;
cv = document.createElement('canvas'); cv.className = 'mrch-winter'; cv.setAttribute('aria-hidden', 'true');
cv.style.cssText = `position:fixed;left:0;top:0;z-index:${SEASON.layer};pointer-events:none;opacity:0;transition:opacity 1.6s`;
cx = cv.getContext('2d'); if (!cx) { cv = null; return; }
W = H = 0; fit(); document.body.append(cv);
requestAnimationFrame(() => { if (cv) cv.style.opacity = 1; });
document.addEventListener('visibilitychange', seen); addEventListener('resize', sized); run();
}
function stop(gently) {
rest(); if (!cv) return;
const old = cv; cv = null;
document.removeEventListener('visibilitychange', seen); removeEventListener('resize', sized);
old.style.opacity = 0; setTimeout(() => old.remove(), gently ? 1700 : 0);
}
still.addEventListener?.('change', () => (still.matches ? stop() : start()));
const css = document.createElement('style'); css.textContent = '@media print{.mrch-winter{display:none}}'; document.head.append(css);
window.mrchWinter = { start, stop: () => stop(true), gust: () => { if (cv) startGust(); }, info: () => ({ running: !!raf, flakes: flakes.length, gust: !!gust }) };
start();
})();
