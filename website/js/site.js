{
const CFG = window.MRCH || {};
const WA = CFG.wa || '919360739559';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
if (menu && nav) {
menu.addEventListener('click', () => {
const open = nav.classList.toggle('open');
menu.setAttribute('aria-expanded', String(open));
});
}
for (const el of document.querySelectorAll('[data-year]')) el.textContent = new Date().getFullYear();
for (const tl of document.querySelectorAll('[role=tablist]')) {
const tabs = [...tl.querySelectorAll('[role=tab]')];
tabs.forEach((t) => t.addEventListener('click', () => {
for (const o of tabs) {
const on = o === t;
o.setAttribute('aria-selected', String(on));
document.getElementById(o.getAttribute('aria-controls')).hidden = !on;
}
}));
}
const show = document.querySelector('.show');
if (show) {
const slides = [...show.querySelectorAll('.slide')];
const words = [...document.querySelectorAll('.rot .w')];
const caps = [...document.querySelectorAll('.cap .c')];
const dots = [...document.querySelectorAll('.dots button')];
let cur = 0, timer = null;
const go = (n) => {
if (n === cur) return;
words[cur].classList.remove('on'); words[cur].classList.add('out');
const prev = words[cur];
setTimeout(() => prev.classList.remove('out'), 600);
[slides, caps].forEach((a) => { a[cur].classList.remove('on'); a[n].classList.add('on'); });
words[n].classList.add('on');
dots.forEach((d, k) => d.setAttribute('aria-pressed', String(k === n)));
cur = n;
};
let userPaused = false;
const pb = document.querySelector('.hero-pause');
const start = () => { if (!reduce && !timer && !userPaused) timer = setInterval(() => go((cur + 1) % slides.length), 3000); };
const stop = () => { clearInterval(timer); timer = null; };
dots.forEach((d, k) => d.addEventListener('click', () => { stop(); go(k); start(); }));
if (pb) {
if (reduce) pb.hidden = true;
pb.addEventListener('click', () => {
userPaused = !userPaused; pb.setAttribute('aria-pressed', String(userPaused));
pb.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
userPaused ? stop() : start();
});
}
show.addEventListener('touchstart', () => { stop(); clearTimeout(show._t); show._t = setTimeout(start, 6000); }, { passive: true });
show.parentElement.addEventListener('mouseenter', stop);
show.parentElement.addEventListener('mouseleave', start);
document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
start();
}
if ('IntersectionObserver' in window && !reduce) {
document.documentElement.classList.add('js');
const io = new IntersectionObserver((entries) => {
for (const e of entries) {
if (!e.isIntersecting) continue;
e.target.classList.add('in');
io.unobserve(e.target);
}
}, { rootMargin: '0px 0px -8% 0px' });
for (const el of document.querySelectorAll('.rv')) io.observe(el);
const co = new IntersectionObserver((entries) => {
for (const e of entries) {
if (!e.isIntersecting) continue;
co.unobserve(e.target);
const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
const t0 = performance.now();
const step = (t) => {
const k = Math.min(1, (t - t0) / 1400);
el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suf;
if (k < 1) requestAnimationFrame(step);
};
requestAnimationFrame(step);
}
}, { threshold: 0.6 });
for (const el of document.querySelectorAll('[data-count]')) co.observe(el);
}
for (const form of document.querySelectorAll('form[data-wa]')) {
form.addEventListener('submit', (e) => {
e.preventDefault();
const lines = [form.dataset.wa];
for (const el of form.elements) {
if (!el.name || el.name === 'website' || !el.value.trim()) continue;
const lab = el.closest('label');
const name = el.dataset.label || (lab && lab.firstChild ? lab.firstChild.textContent.trim() : el.name);
lines.push(name + ': ' + el.value.trim());
}
const M = window.MRCH || {};
const url = 'https://wa.me/' + (M.wa || WA) + '?text=' + encodeURIComponent(lines.join('\n'));
const out = form.querySelector('.out');
out.textContent = '';
const p = document.createElement('p');
p.textContent = 'Thanks! Your details are ready. Tap below to send them to us on WhatsApp, or call ' + (M.phone || '+91 93607 39559') + '.';
if (window.mrchLead) window.mrchLead(form.dataset.wa, lines, form).then((saved) => {
if (saved) p.textContent = 'Thanks! We have received your details and will contact you soon. For a faster reply, send them on WhatsApp too.';
});
const a = document.createElement('a');
a.href = url; a.className = 'btn btn-stu'; a.target = '_blank'; a.rel = 'noopener'; a.dataset.send = 'message';
a.textContent = 'Send on WhatsApp';
out.append(p, a);
out.classList.add('show');
a.focus();
});
}
}
{
const q = document.getElementById('pubq');
const box = document.getElementById('pubs');
if (q && box) {
const cards = [...box.querySelectorAll('.pub')];
const originals = cards.filter((c) => !c.classList.contains('dup'));
const chips = [...document.querySelectorAll('.chips button')];
const none = document.getElementById('pubnone');
let topic = 'all';
const apply = () => {
const term = q.value.trim().toLowerCase();
let shown = 0;
for (const c of cards) {
const ok = (topic === 'all' || c.dataset.topic === topic) && (!term || c.dataset.q.includes(term));
c.hidden = !ok; if (ok && !c.classList.contains('dup')) shown++;
}
none.hidden = shown > 0;
};
q.addEventListener('input', apply);
chips.forEach((b) => b.addEventListener('click', () => {
topic = b.dataset.f;
chips.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
apply();
}));
}
}
{
const mqt = document.querySelector('.mq-track');
if (mqt) for (const c of [...mqt.children]) {
const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); d.tabIndex = -1;
d.querySelectorAll('img').forEach((i) => (i.alt = '')); mqt.appendChild(d);
}
const sc = document.querySelector('.pubs.hs');
if (sc) {
for (const c of [...sc.querySelectorAll('.pub')]) {
const d = c.cloneNode(true); d.classList.add('dup'); d.setAttribute('aria-hidden', 'true'); d.tabIndex = -1; sc.appendChild(d);
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar = document.querySelector('.hs-prog i');
const btns = [...document.querySelectorAll('.hs-b')];
const firstDup = sc.querySelector('.pub.dup');
let pos = 0, paused = false, holdUntil = 0, last = 0;
const filtering = () => sc.classList.contains('filtering');
const loopW = () => (firstDup && !filtering() ? firstDup.offsetLeft - sc.querySelector('.pub').offsetLeft : 0);
const step = () => { const c = sc.querySelector('.pub:not([hidden])'); return c ? c.offsetWidth + 18 : 340; };
const update = () => {
const L = loopW();
if (L) { bar.style.width = (8 + ((sc.scrollLeft % L) / L) * 92) + '%'; btns.forEach((b) => (b.disabled = false)); }
else {
const max = sc.scrollWidth - sc.clientWidth;
bar.style.width = (max > 0 ? 8 + (sc.scrollLeft / max) * 92 : 100) + '%';
btns[0].disabled = sc.scrollLeft <= 2; btns[1].disabled = sc.scrollLeft >= max - 2;
}
};
const hold = (ms) => { holdUntil = performance.now() + ms; };
const tick = (t) => {
const dt = last ? Math.min(t - last, 50) : 0; last = t;
const L = loopW();
if (L && !paused && t > holdUntil && !reduce) {
if (Math.abs(sc.scrollLeft - pos) > 3) pos = sc.scrollLeft; // user moved it
pos += dt * 0.045;
if (pos >= L) pos -= L;
sc.scrollLeft = pos;
} else pos = sc.scrollLeft;
if (L && sc.scrollLeft >= L) { sc.scrollLeft -= L; pos = sc.scrollLeft; }
update();
requestAnimationFrame(tick);
};
if (!reduce) { sc.classList.add('auto'); requestAnimationFrame(tick); }
btns.forEach((b) => b.addEventListener('click', () => {
hold(4000);
const L = loopW(), d = +b.dataset.d;
if (L && d < 0 && sc.scrollLeft < step()) sc.scrollLeft += L;
sc.scrollBy({ left: step() * d, behavior: 'smooth' });
}));
const wrap = sc.closest('.hs-wrap');
wrap.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') paused = true; });
wrap.addEventListener('pointerleave', () => { paused = false; });
sc.addEventListener('focusin', () => (paused = true));
sc.addEventListener('focusout', () => (paused = false));
sc.addEventListener('touchstart', () => hold(5000), { passive: true });
sc.addEventListener('wheel', () => hold(3000), { passive: true });
sc.addEventListener('scroll', update, { passive: true });
sc.addEventListener('keydown', (e) => {
if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); hold(4000); sc.scrollBy({ left: step() * (e.key === 'ArrowRight' ? 1 : -1), behavior: 'smooth' }); }
});
let down = false, sx = 0, sl = 0, moved = false;
sc.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = sc.scrollLeft; });
window.addEventListener('pointermove', (e) => {
if (!down) return;
const dx = e.clientX - sx;
if (Math.abs(dx) > 5) { moved = true; sc.classList.add('drag'); }
if (moved) sc.scrollLeft = sl - dx;
});
window.addEventListener('pointerup', () => { if (!down) return; down = false; if (moved) { sc.classList.remove('drag'); hold(2500); } });
sc.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
new MutationObserver(() => {
const any = !!document.getElementById('pubq').value.trim() || document.querySelector('.chips button[aria-pressed=true]')?.dataset.f !== 'all';
sc.classList.toggle('filtering', any);
sc.scrollLeft = 0; pos = 0; update();
}).observe(sc, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
addEventListener('resize', update);
update();
}
}
{
const list = document.getElementById('stps');
if (list) {
const $ = (id) => document.getElementById(id);
const IC = {
web: '<path d="M3 5h18v14H3z"/><path d="M3 9h18"/>', shop: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"/>',
app: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>', mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
soft: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>', mkt: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/>'
};
const TYPES = [
{ k: 'web', t: 'Website', d: 'Business or marketing site', b: 1 },
{ k: 'shop', t: 'E-commerce store', d: 'Products, cart and checkout', b: 2 },
{ k: 'app', t: 'Web application', d: 'Portal, CRM, dashboard, booking', b: 2.5 },
{ k: 'mobile', t: 'Mobile app', d: 'Android or cross-platform', b: 3 },
{ k: 'soft', t: 'Custom software', d: 'Billing, inventory, automation', b: 3 },
{ k: 'mkt', t: 'Digital marketing', d: 'Social, SEO, AEO, GEO and ads', b: 1 }
];
const SCOPE = {
build: [['Small', 'A few pages or screens, one main flow', 0], ['Medium', 'Several sections or modules', 1], ['Large', 'Full-featured, many pages or user roles', 2]],
mkt: [['Starter', 'One or two channels, steady activity', 0], ['Growth', 'Several channels, regular campaigns', 1], ['Full-scale', 'All channels, content, ads, reporting', 2]]
};
const ADD = {
build: [['Custom design', .4], ['Content you can edit', .3], ['Payments and checkout', .6], ['WhatsApp, CRM or email integrations', .5], ['User logins and roles', .6], ['Admin dashboard and reports', .6], ['Multiple languages', .4], ['SEO, AEO and GEO setup', .3]],
mkt: [['Social media management', .5], ['Reels and video content', .5], ['SEO and local SEO', .5], ['AEO and GEO', .5], ['Google Ads', .5], ['Instagram and Facebook ads', .5], ['Landing pages', .4], ['Monthly report and review call', .2]]
};
const TIME = [['Standard', 'Our normal pace, no extra cost', 0], ['Priority', 'Tight deadline, may cost more', .8]];
const TIERS = [[2, 'Starter', 1], [3.8, 'Growth', 2], [5.6, 'Scale', 3], [99, 'Enterprise', 4]];
const Q = [['What do you need?', 'Pick the closest match.'], ['How big is it?', 'A rough idea is enough.'], ['What should be included?', 'Tick everything that applies, or skip.'], ["What's your timeline?", 'Faster delivery means reprioritising other work.'], ['Where should we send it?', 'We reply with an exact quote.']];
const st = { step: 0, type: null, scope: null, add: new Set(), time: null, form: {} };
const mk = () => (st.type && st.type.k === 'mkt' ? 'mkt' : 'build');
$('tktId').textContent = '#MRCH-' + String(Math.floor(1000 + Math.random() * 9000));
const summaryOf = (i) => [st.type && st.type.t, st.scope && st.scope[0], st.add.size ? st.add.size + ' extra' + (st.add.size > 1 ? 's' : '') : 'No extras', st.time && st.time[0], ''][i];
const chip = (name, val, title, desc, on, icon) =>
`<button type="button" class="chipo${on ? ' on' : ''}" data-n="${name}" data-v="${val}" aria-pressed="${on}">` +
(icon ? `<span class="ci"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[icon]}</svg></span>` : '') +
`<span class="ct"><b>${title}</b>${desc ? `<small>${desc}</small>` : ''}</span><span class="cm" aria-hidden="true"></span></button>`;
const body = (i) => {
if (i === 0) return `<div class="chips2 c3">${TYPES.map((t, k) => chip('type', k, t.t, t.d, st.type === t, t.k)).join('')}</div>`;
if (i === 1) return `<div class="chips2 c3">${SCOPE[mk()].map((o, k) => chip('scope', k, o[0], o[1], st.scope === o)).join('')}</div>`;
if (i === 2) return `<div class="chips2 tags2">${ADD[mk()].map((o, k) => chip('add', k, o[0], '', st.add.has(o))).join('')}</div><div class="stp-nav"><button type="button" class="btn btn-stu" data-next>Continue <span class="ar">→</span></button></div>`;
if (i === 3) return `<div class="chips2 c2">${TIME.map((o, k) => chip('time', k, o[0], o[1], st.time === o)).join('')}</div>`;
return `<form class="stp-form" id="estForm" novalidate><div class="row2"><label>Name<input name="name" required autocomplete="name"></label><label>Phone (WhatsApp)<input name="phone" type="tel" required autocomplete="tel"></label></div><div class="row2"><label>Email<input name="email" type="email" autocomplete="email"></label><label>Company (optional)<input name="company" autocomplete="organization"></label></div><label>Anything else? (optional)<textarea name="notes" placeholder="Anything that helps us scope this accurately"></textarea></label><div class="stp-nav"><button type="submit" class="btn btn-stu">Get my quote <span class="ar">→</span></button></div></form>`;
};
const render = () => {
list.innerHTML = Q.map((q, i) => {
const cls = i < st.step ? 'done' : i === st.step ? 'active' : 'todo';
return `<li class="stp ${cls}"><div class="stp-h"><span class="stp-n">${i < st.step ? '✓' : i + 1}</span><div class="stp-t"><b>${q[0]}</b>${cls === 'done' ? `<small>${summaryOf(i)}</small>` : cls === 'active' ? `<small>${q[1]}</small>` : ''}</div>${cls === 'done' ? `<button type="button" class="stp-edit" data-go="${i}">Edit</button>` : ''}</div>${cls === 'active' ? `<div class="stp-b">${body(i)}</div>` : ''}</li>`;
}).join('');
ticket();
};
const go = (i) => { st.step = i; render(); const a = list.querySelector('.stp.active'); if (a && a.getBoundingClientRect().top < 90) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
const score = () => (!st.type ? null : st.type.b + (st.scope ? st.scope[2] : 0) + [...st.add].reduce((a, o) => a + o[1], 0) + (st.time ? st.time[2] : 0));
const ticket = () => {
const sc = score(), tier = sc == null ? null : TIERS.find((t) => sc <= t[0]);
const lvl = tier ? tier[2] : 0;
$('gFill').style.strokeDashoffset = 252 * (1 - lvl / 4);
$('gNeedle').style.transform = `rotate(${-90 + lvl * 45 - (lvl ? 22.5 : 0)}deg)`;
document.querySelectorAll('.g-scale span').forEach((e, i) => e.classList.toggle('on', i === lvl - 1));
$('estTier').textContent = tier ? tier[1] : 'Waiting for your answers';
$('estTierNote').textContent = tier ? (mk() === 'mkt' ? 'Monthly plan · exact pricing after a quick call' : 'One-time project · exact pricing after a quick call') : 'Pick a project type to start.';
const rows = [];
if (st.type) rows.push(['Project', st.type.t]);
if (st.scope) rows.push(['Size', st.scope[0]]);
[...st.add].forEach((o) => rows.push(['+', o[0]]));
if (st.time) rows.push(['Timeline', st.time[0]]);
const mini = document.getElementById('tktMini');
if (mini) {
mini.hidden = !tier;
mini.querySelector('b').textContent = tier ? tier[1] : '';
mini.querySelector('small').textContent = rows.length + ' item' + (rows.length === 1 ? '' : 's') + ' · tap to view ticket';
mini.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i < lvl));
}
$('tktLines').innerHTML = rows.length ? rows.map((r) => `<li${r[0] === '+' ? ' class="x"' : ''}><span>${r[0]}</span><b>${r[1]}</b></li>`).join('') : '<li class="empty">Your choices appear here.</li>';
};
list.addEventListener('click', (e) => {
const ed = e.target.closest('[data-go]'); if (ed) return go(+ed.dataset.go);
if (e.target.closest('[data-next]')) return go(st.step + 1);
const c = e.target.closest('.chipo'); if (!c) return;
const n = c.dataset.n, v = +c.dataset.v;
if (n === 'add') {
const o = ADD[mk()][v]; st.add.has(o) ? st.add.delete(o) : st.add.add(o);
c.classList.toggle('on'); c.setAttribute('aria-pressed', c.classList.contains('on')); ticket(); return;
}
if (n === 'type') { if (st.type !== TYPES[v]) { st.scope = null; st.add.clear(); } st.type = TYPES[v]; }
if (n === 'scope') st.scope = SCOPE[mk()][v];
if (n === 'time') st.time = TIME[v];
list.querySelectorAll(`.chipo[data-n="${n}"]`).forEach((b) => { const on = b === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
ticket();
const nextStep = n === 'type' ? (st.scope ? (st.time ? 4 : 2) : 1) : n === 'scope' ? 2 : 4;
setTimeout(() => go(Math.max(nextStep, st.step + 1)), 320);
});
list.addEventListener('submit', (e) => {
e.preventDefault();
const form = e.target; if (!form.reportValidity()) return;
if (!st.type || !st.scope || !st.time) return go(!st.type ? 0 : !st.scope ? 1 : 3);
const f = Object.fromEntries(new FormData(form));
const tier = TIERS.find((t) => score() <= t[0]);
const lines = [`Hi MR Coders Hub, here is my project ticket ${$('tktId').textContent}:`, `Project: ${st.type.t}`, `Size: ${st.scope[0]}`,
`Extras: ${st.add.size ? [...st.add].map((o) => o[0]).join(', ') : 'None'}`, `Timeline: ${st.time[0]}`, `Estimate level: ${tier[1]}`, '', `Name: ${f.name}`, `Phone: ${f.phone}`];
if (f.email) lines.push(`Email: ${f.email}`);
if (f.company) lines.push(`Company: ${f.company}`);
if (f.notes) lines.push(`Notes: ${f.notes}`);
const text = lines.join('\n');
window.mrchLead && window.mrchLead('Project ticket ' + $('tktId').textContent, lines, form);
$('estWa').href = 'https://wa.me/' + ((window.MRCH || {}).wa || '919360739559') + '?text=' + encodeURIComponent(text);
$('estMail').href = 'mailto:' + ((window.MRCH || {}).lead || 'info@mrcodershub.com') + '?subject=' + encodeURIComponent('Project ticket ' + $('tktId').textContent) + '&body=' + encodeURIComponent(text);
list.hidden = true; $('estDone').hidden = false;
document.querySelector('.tkt').classList.add('ready');
$('estWa').focus();
});
$('estRestart').addEventListener('click', () => {
Object.assign(st, { step: 0, type: null, scope: null, time: null }); st.add.clear();
list.hidden = false; $('estDone').hidden = true; document.querySelector('.tkt').classList.remove('ready'); render();
});
render();
}
}
{
const seg = document.querySelector('.seg');
if (seg) {
const tabs = [...seg.querySelectorAll('[role=tab]')];
const show = (t) => tabs.forEach((b) => { const on = b === t; b.setAttribute('aria-selected', String(on)); document.getElementById(b.getAttribute('aria-controls')).hidden = !on; });
tabs.forEach((b) => b.addEventListener('click', () => show(b)));
if (location.hash === '#apply') show(tabs[1]);
addEventListener('hashchange', () => { if (location.hash === '#apply') show(tabs[1]); if (location.hash === '#consult') show(tabs[0]); });
}
for (const box of document.querySelectorAll('.pick')) {
const out = document.getElementById(box.dataset.into), one = box.classList.contains('one');
const chips = [...box.querySelectorAll('.chipo')];
const label = (c) => (c.querySelector('b') || c).textContent.trim();
box.addEventListener('click', (e) => {
const c = e.target.closest('.chipo'); if (!c) return;
if (one) chips.forEach((o) => { o.classList.toggle('on', o === c); o.setAttribute('aria-pressed', String(o === c)); });
else { c.classList.toggle('on'); c.setAttribute('aria-pressed', String(c.classList.contains('on'))); }
out.value = chips.filter((o) => o.classList.contains('on')).map(label).join(', ');
});
}
}
{
let fx = null, timer = null;
const build = () => {
fx = document.createElement('div');
fx.className = 'sendfx'; fx.setAttribute('role', 'status'); fx.setAttribute('aria-live', 'polite');
fx.innerHTML = `<div class="sf-card">
<div class="sf-sky" aria-hidden="true">
<svg class="sf-trail" viewBox="0 0 320 140"><path d="M10 120 C90 120 120 30 200 50 S300 40 310 20" fill="none" stroke="#c9d6e5" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/></svg>
<span class="sf-plane"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M2.5 11.2 21 3.3c.7-.3 1.4.4 1.1 1.1l-7.9 18.5c-.3.8-1.4.8-1.7 0l-2.6-6.9-6.9-2.6c-.8-.3-.8-1.4 0-1.7Z"/><path d="m10 14 4.5-4.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg></span>
<span class="sf-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg></span>
</div>
<p class="sf-tag"></p>
<h3 class="sf-h"></h3>
<p class="sf-sub"></p>
<div class="sf-bar"><i></i></div>
<div class="sf-act"><a class="btn btn-line sf-again" target="_blank" rel="noopener">Open again</a><button type="button" class="btn btn-stu sf-close">Done</button></div>
</div>`;
document.body.appendChild(fx);
fx.addEventListener('click', (e) => { if (e.target === fx || e.target.closest('.sf-close')) close(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && fx.classList.contains('open')) close(); });
};
const close = () => { fx.classList.remove('open', 'done'); clearTimeout(timer); };
document.addEventListener('click', (e) => {
const a = e.target.closest('a[data-send]'); if (!a || a.closest('.sendfx')) return;
if (!fx) build();
const mail = a.href.startsWith('mailto:'), what = a.dataset.send === 'estimate' ? 'estimate' : 'message';
const app = mail ? 'your email app' : 'WhatsApp';
const id = document.getElementById('tktId');
fx.querySelector('.sf-tag').textContent = what === 'estimate' && id ? 'Project ticket ' + id.textContent : 'MR Coders Hub';
fx.querySelector('.sf-h').textContent = `Your ${what} is on the way`;
fx.querySelector('.sf-sub').textContent = `Opening ${app}…`;
const again = fx.querySelector('.sf-again'); again.href = a.href; again.target = mail ? '_self' : '_blank';
fx.classList.remove('done'); void fx.offsetWidth; fx.classList.add('open');
clearTimeout(timer);
timer = setTimeout(() => {
fx.classList.add('done');
fx.querySelector('.sf-h').textContent = `Ready in ${mail ? 'your email' : 'WhatsApp'}`;
fx.querySelector('.sf-sub').textContent = `Your ${what} is filled in. Just tap send there and our team will reply soon.`;
fx.querySelector('.sf-close').focus();
}, 2300);
});
}
{
const CFG = window.MRCH || {};
for (const f of document.querySelectorAll('form[data-wa]')) {
f.dataset.t0 = Date.now();
const hp = document.createElement('input');
hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true'); hp.setAttribute('aria-label', 'Leave this field empty');
hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
f.append(hp);
}
window.mrchLead = (subject, lines, form) => {
try {
if (typeof gtag === 'function') gtag('event', 'generate_lead', { form: subject });
if (typeof fbq === 'function') fbq('track', 'Lead');
if (!/^https?:/.test(location.protocol)) return Promise.resolve(false);
if (CFG.lead) {
fetch('https://formsubmit.co/ajax/' + CFG.lead, {
method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
body: JSON.stringify({ _subject: 'Website lead: ' + subject, _template: 'table', _captcha: 'false', page: location.pathname, details: lines.join('\n') })
}).catch(() => {});
}
const hp = form && form.elements.website ? form.elements.website.value : '';
const t = form && form.dataset.t0 ? Date.now() - +form.dataset.t0 : Math.round(performance.now());
return fetch('/api/enquiry.php', {
method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
body: JSON.stringify({ subject, page: location.pathname, lines, hp, t })
}).then((r) => r.ok).catch(() => false);
} catch (e) { return Promise.resolve(false); }
};
document.addEventListener('click', (e) => {
const a = e.target.closest('a[href^="tel:"],a[href*="wa.me/"]'); if (!a) return;
const how = a.href.startsWith('tel:') ? 'phone' : 'whatsapp';
if (typeof gtag === 'function') gtag('event', 'contact', { method: how });
if (typeof fbq === 'function') fbq('track', 'Contact');
});
const mini = document.getElementById('tktMini'), tkt = document.querySelector('.tkt');
if (mini && tkt) {
mini.addEventListener('click', () => tkt.scrollIntoView({ behavior: 'smooth', block: 'start' }));
if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => mini.classList.toggle('away', e.isIntersecting)).observe(tkt);
}
}
{
// Huby the mascot (js/mascot.js), loaded last so the page is never slowed down
const me = document.querySelector('script[src*="js/site.js"]');
if (me) addEventListener('load', () => setTimeout(() => {
const s = document.createElement('script');
s.src = me.src.replace(/site\.js.*$/, 'mascot.js?v=11');
document.body.append(s);
}, 1500));
}
{
// Winter season effect (js/winter.js): loads only until 31 December 2026, Indian time
const me = document.querySelector('script[src*="js/site.js"]'), now = Date.now(), ask = /[?&]winter=on\b/.test(location.search);
if (me && (ask || (now >= Date.parse('2026-12-25T00:00:00+05:30') && now < Date.parse('2027-01-01T00:00:00+05:30')))) {
const load = () => { const s = document.createElement('script'); s.src = me.src.replace(/site\.js.*$/, 'winter.js?v=3'); document.body.append(s); };
document.readyState === 'complete' ? load() : addEventListener('load', load);
}
}
