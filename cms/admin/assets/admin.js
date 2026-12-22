/* MR Coders Hub CMS — admin dashboard (no build step, no external libraries) */
(() => {
  'use strict';

  const API = '../api/admin.php';
  const S = { me: null, csrf: '', dirty: false, list: {}, options: {}, route: '' };
  const $ = (s, r = document) => r.querySelector(s);

  /* ------------------------------------------------------------------ icons (trusted, inline) */
  const P = {
    dash: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
    projects: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 9h18M8 21h8"/>',
    services: '<path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
    blogs: '<path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    courses: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    clients: '<path d="M3 21V8l9-5 9 5v13"/><path d="M9 21v-6h6v6"/>',
    testimonials: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12Z"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>',
    media: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    themes: '<path d="M12 2a10 10 0 1 0 0 20c1.5 0 2.2-1 2.2-2 0-1.4-1.2-1.6-1.2-2.9 0-1 .8-1.6 1.8-1.6H17a5 5 0 0 0 5-5C22 5.6 17.5 2 12 2Z"/><circle cx="7" cy="11" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15.5" cy="7.5" r="1"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-5.5"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>', up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    ext: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>', menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    star: '<path fill="currentColor" stroke="none" d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>', copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    ul: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    ol: '<path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>', quote: '<path d="M3 21c3 0 7-1 7-8V5H3v7h4c0 4-2 5-4 5zM14 21c3 0 7-1 7-8V5h-7v7h4c0 4-2 5-4 5z"/>',
    code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>', hr: '<path d="M3 12h18"/>', undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
    redo: '<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 15-6.7L21 13"/>', clear: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/><path d="m3 3 18 18"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
    note: '<path d="M4 4h16v12l-4 4H4z"/><path d="M16 20v-4h4"/>', grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
    order: '<path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1Z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  };
  const svg = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[n] || ''}</svg>`;
  const ic = (n) => { const s = document.createElement('span'); s.style.display = 'contents'; s.innerHTML = svg(n); return s; };

  /* ------------------------------------------------------------------ DOM helper (text is always set safely) */
  function h(tag, a, ...kids) {
    const el = document.createElement(tag);
    if (a) {
      for (const [k, v] of Object.entries(a)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'html') el.innerHTML = v;            // only ever used with trusted strings
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k === 'value') el.value = v;
        else if (k === 'checked' || k === 'disabled' || k === 'selected' || k === 'hidden' || k === 'multiple') el[k] = !!v;
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const k of kids.flat(Infinity)) {
      if (k === null || k === undefined || k === false) continue;
      el.append(k instanceof Node ? k : document.createTextNode(String(k)));
    }
    return el;
  }
  const btn = (label, a = {}, icon) => h('button', Object.assign({ type: 'button', class: 'btn' }, a), icon ? ic(icon) : null, label);

  /* ------------------------------------------------------------------ helpers */
  const can = (c) => !!S.me && S.me.caps.includes(c);
  const esc = (s) => String(s ?? '');
  const fmtDate = (s) => { if (!s) return '—'; const d = new Date(s.replace(' ', 'T')); return isNaN(d) ? s : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }); };
  const ago = (s) => {
    if (!s) return '';
    const d = new Date(s.replace(' ', 'T')); const sec = Math.round((Date.now() - d) / 1000);
    if (isNaN(sec)) return s;
    if (sec < 60) return 'just now'; if (sec < 3600) return Math.floor(sec / 60) + ' min ago';
    if (sec < 86400) return Math.floor(sec / 3600) + ' h ago'; if (sec < 86400 * 7) return Math.floor(sec / 86400) + ' days ago';
    return fmtDate(s);
  };
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const fileSize = (b) => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  const siteUrl = (p) => '../' + String(p || '').replace(/^\//, '');
  const isFuture = (s) => s && new Date(s.replace(' ', 'T')) > new Date();

  /* ------------------------------------------------------------------ API */
  async function api(r, opt = {}) {
    const q = new URLSearchParams(Object.assign({ r }, opt.params || {}));
    for (const [k, v] of [...q]) if (v === '' || v === 'undefined') q.delete(k);
    const headers = { Accept: 'application/json' };
    if (S.csrf) headers['X-CSRF-Token'] = S.csrf;
    let body;
    if (opt.body !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(opt.body); }
    const res = await fetch(API + '?' + q, { method: opt.body !== undefined || opt.post ? 'POST' : 'GET', headers, body, credentials: 'same-origin' });
    let data = {};
    try { data = await res.json(); } catch (e) { data = { error: 'The server sent an unexpected response.' }; }
    if (res.status === 419 && !opt.retried) {
      const me = await fetch(API + '?r=me', { credentials: 'same-origin' }).then((x) => x.json()).catch(() => ({}));
      if (me.csrf) { S.csrf = me.csrf; return api(r, Object.assign({}, opt, { retried: true })); }
    }
    if (res.status === 401 && r !== 'login' && r !== 'me') { S.dirty = false; showLogin('Your session ended. Please sign in again.'); }
    if (!res.ok) { const e = new Error(data.error || 'Request failed'); e.status = res.status; e.fields = data.fields || null; throw e; }
    return data;
  }

  function upload(file, folder, onProgress) {
    return new Promise((resolve, reject) => {
      const x = new XMLHttpRequest();
      x.open('POST', API + '?r=media.upload');
      x.setRequestHeader('X-CSRF-Token', S.csrf);
      x.setRequestHeader('Accept', 'application/json');
      x.upload.onprogress = (e) => e.lengthComputable && onProgress && onProgress(e.loaded / e.total);
      x.onload = () => {
        let d = {}; try { d = JSON.parse(x.responseText); } catch (e) { d = { error: x.status === 413 ? 'The file is too large for the server.' : 'Upload failed.' }; }
        x.status >= 200 && x.status < 300 ? resolve(d.item) : reject(new Error(d.error || 'Upload failed.'));
      };
      x.onerror = () => reject(new Error('Network error during upload.'));
      const fd = new FormData(); fd.append('file', file); fd.append('folder', folder || 'general');
      x.send(fd);
    });
  }

  /* ------------------------------------------------------------------ toasts, modals, confirm */
  function toast(msg, type = 'ok') {
    let box = $('.toasts'); if (!box) { box = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' }); document.body.append(box); }
    const t = h('div', { class: 'toast ' + type }, ic(type === 'err' ? 'alert' : 'check'), msg);
    box.append(t); setTimeout(() => t.remove(), type === 'err' ? 6000 : 3200);
  }
  function modal({ title, body, footer, size }) {
    const prev = document.activeElement;
    const wasDirty = S.dirty;          // typing in a dialog does not make the page behind it "unsaved"
    const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); S.dirty = wasDirty; prev && prev.focus && prev.focus(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const m = h('div', { class: 'modal ' + (size || ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { class: 'modal-h' }, h('h3', null, title), btn('', { class: 'btn ghost icon', 'aria-label': 'Close', onclick: () => close() }, 'x')),
      h('div', { class: 'modal-b' }, body), footer ? h('div', { class: 'modal-f' }, footer) : null);
    const bg = h('div', { class: 'modal-bg', onmousedown: (e) => { if (e.target === bg) close(); } }, m);
    document.body.append(bg); document.addEventListener('keydown', onKey);
    setTimeout(() => { if (m.contains(document.activeElement)) return; const f = m.querySelector('input,select,textarea,.modal-f .btn.primary,.modal-f .btn.danger'); f && f.focus(); }, 30);
    return { close, el: m };
  }
  function confirmBox({ title, text, ok = 'Confirm', danger = false }) {
    return new Promise((resolve) => {
      let done = false;
      const fin = (v) => { if (!done) { done = true; resolve(v); md.close(); } };
      const md = modal({ title, body: h('p', { style: { margin: 0 } }, text),
        footer: [btn('Cancel', { onclick: () => fin(false) }), btn(ok, { class: 'btn ' + (danger ? 'danger solid' : 'primary'), onclick: () => fin(true) })] });
      const obs = new MutationObserver(() => { if (!document.body.contains(md.el)) { obs.disconnect(); fin(false); } });
      obs.observe(document.body, { childList: true });
    });
  }
  function busy(button, on) {
    if (!button) return;
    if (on) { button.dataset.label = button.innerHTML; button.disabled = true; button.prepend(h('span', { class: 'spin' })); }
    else { button.disabled = false; if (button.dataset.label) button.innerHTML = button.dataset.label; }
  }

  /* ------------------------------------------------------------------ boot & auth */
  async function boot() {
    try {
      const me = await api('me');
      if (!me.user) return showLogin();
      setMe(me); layout(); route();
    } catch (e) {
      $('#root').replaceChildren(h('div', { class: 'auth-body' }, h('div', { class: 'auth-card' },
        h('h1', null, 'Cannot reach the server'), h('p', { class: 'muted' }, e.message), btn('Try again', { class: 'btn primary block', onclick: boot }))));
    }
  }
  function setMe(me) { S.me = me; S.csrf = me.csrf; }

  function showLogin(msg) {
    S.me = null;
    document.title = 'Sign in · MR Coders Hub';
    const err = h('div', { class: 'alert error', hidden: !msg }, msg || '');
    const email = h('input', { type: 'email', name: 'email', required: true, autocomplete: 'username', autofocus: true });
    const pass = h('input', { type: 'password', name: 'password', required: true, autocomplete: 'current-password' });
    const show = btn('Show', { class: '', onclick: () => { pass.type = pass.type === 'password' ? 'text' : 'password'; show.textContent = pass.type === 'password' ? 'Show' : 'Hide'; } });
    const submit = h('button', { class: 'btn primary block', type: 'submit' }, 'Sign in');
    const form = h('form', { class: 'form-grid', onsubmit: async (e) => {
      e.preventDefault(); err.hidden = true; busy(submit, true);
      try { const me = await api('login', { body: { email: email.value, password: pass.value } }); setMe(me); layout(); if (!location.hash) location.hash = '#/'; route(); }
      catch (x) { err.textContent = x.message; err.hidden = false; pass.value = ''; pass.focus(); }
      finally { busy(submit, false); }
    } }, err, h('label', null, 'Email', email), h('label', null, 'Password', h('div', { class: 'pw' }, pass, show)), submit);
    $('#root').replaceChildren(h('div', { class: 'auth-body' }, h('main', { class: 'auth-card' },
      h('div', { class: 'auth-brand' }, h('img', { src: '../assets/logo-mark.webp', alt: '', width: 46, height: 42 }), h('div', null, h('b', null, 'MR Coders Hub'), h('small', null, 'Content management'))),
      h('h1', null, 'Sign in'), h('p', { class: 'muted', style: { margin: 0 } }, 'Manage your website content.'), form,
      h('p', { class: 'hint', style: { marginTop: '16px' } }, 'Forgot your password? Ask a Super Admin to reset it.'))));
  }

  /* ------------------------------------------------------------------ layout */
  const NAV = () => {
    const mods = S.me.modules;
    return [
      ['Overview', [['#/', 'Dashboard', 'dash'], can('enquiries.manage') && ['#/enquiries', 'Enquiries', 'inbox', S.me.new_enquiries]].filter(Boolean)],
      ['Content', Object.keys(mods).map((k) => ['#/m/' + k, mods[k].label, k])],
      ['Website', [can('homepage.edit') && ['#/homepage', 'Homepage', 'home'], can('themes.manage') && ['#/themes', 'Themes', 'themes'], ['#/media', 'Media library', 'media'], can('seo.edit') && ['#/seo', 'Page SEO', 'search'], can('settings.edit') && ['#/settings', 'Settings', 'settings']].filter(Boolean)],
      ['Admin', [can('users.manage') && ['#/users', 'Users', 'users'], can('logs.view') && ['#/activity', 'Activity log', 'activity'], ['#/help', 'Help & guide', 'help']].filter(Boolean)],
    ].filter((g) => g[1].length);
  };
  function layout() {
    const u = S.me.user;
    const initials = u.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    const pop = h('div', { class: 'menu-pop', hidden: true },
      h('a', { href: '#/profile' }, ic('user'), 'My profile'),
      h('a', { href: siteUrl(''), target: '_blank', rel: 'noopener' }, ic('ext'), 'View website'),
      h('button', { onclick: logoutNow }, ic('logout'), 'Sign out'));
    const userBtn = h('button', { 'aria-haspopup': 'true', onclick: (e) => { e.stopPropagation(); pop.hidden = !pop.hidden; } },
      h('span', { class: 'avatar' }, initials), h('span', { class: 'who' }, h('b', null, u.name), h('small', null, S.me.roles[u.role])));
    document.addEventListener('click', () => { pop.hidden = true; });
    const side = h('aside', { class: 'side', 'aria-label': 'Admin navigation' },
      h('a', { class: 'brand', href: '#/' }, h('img', { src: '../assets/logo-mark.webp', alt: '' }), h('span', null, h('b', null, 'MR Coders Hub'), h('small', null, 'Admin dashboard'))),
      NAV().map(([g, items]) => [h('div', { class: 'nav-h' }, g), h('nav', { class: 'nav' }, items.map(([href, label, i, n]) => h('a', { href, 'data-nav': href }, ic(i), label, n ? h('span', { class: 'cnt new', id: 'nav-' + i }, n) : null)))]),
      h('div', { class: 'side-foot' }, 'CMS v' + S.me.version));
    const app = h('div', { class: 'app' }, side, h('div', { class: 'main' },
      h('header', { class: 'top' }, btn('', { class: 'btn ghost icon burger', 'aria-label': 'Open menu', onclick: () => app.classList.toggle('nav-open') }, 'menu'),
        h('h1', { id: 'ptitle' }, ''), h('a', { class: 'btn sm', href: siteUrl(''), target: '_blank', rel: 'noopener' }, ic('ext'), h('span', { class: 'hide-sm' }, 'View site')),
        h('div', { class: 'user' }, userBtn, pop)),
      h('div', { class: 'content', id: 'view' })));
    app.addEventListener('click', (e) => { if (e.target === app) app.classList.remove('nav-open'); });
    side.addEventListener('click', (e) => { if (e.target.closest('a')) app.classList.remove('nav-open'); });
    $('#root').replaceChildren(app);
  }
  async function logoutNow() {
    if (S.dirty && !(await confirmBox({ title: 'Leave without saving?', text: 'You have unsaved changes.', ok: 'Sign out', danger: true }))) return;
    S.dirty = false;
    try { await api('logout', { post: true, body: {} }); } catch (e) { /* ignore */ }
    location.hash = ''; showLogin();
  }
  function setTitle(t) { const el = $('#ptitle'); if (el) el.textContent = t; document.title = t + ' · Admin · MR Coders Hub'; }
  function view() { return $('#view'); }
  function setView(...kids) { view().replaceChildren(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false)); }

  /* ------------------------------------------------------------------ router */
  window.addEventListener('beforeunload', (e) => { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });
  let lastHash = location.hash;
  window.addEventListener('hashchange', async () => {
    if (S.dirty && location.hash !== lastHash) {
      const go = await confirmBox({ title: 'Leave without saving?', text: 'You have unsaved changes on this page. They will be lost.', ok: 'Leave page', danger: true });
      if (!go) { history.replaceState(null, '', lastHash || '#/'); return; }
      S.dirty = false;
    }
    lastHash = location.hash; route();
  });
  function route() {
    if (!S.me) return;
    const hash = location.hash.replace(/^#/, '') || '/';
    const parts = hash.split('?')[0].split('/').filter(Boolean);
    document.querySelectorAll('[data-nav]').forEach((a) => {
      const href = a.getAttribute('data-nav').slice(1);
      a.classList.toggle('on', href === '/' ? parts.length === 0 : ('/' + parts.join('/')).startsWith(href));
    });
    S.dirty = false;
    const v = view(); v.replaceChildren(h('div', { class: 'loading' }, h('span', { class: 'spin' })));
    window.scrollTo(0, 0);
    try {
      if (!parts.length) return viewDashboard();
      if (parts[0] === 'm' && S.me.modules[parts[1]]) {
        if (parts[2] === 'new') return viewEditor(parts[1], 0);
        if (parts[2]) return viewEditor(parts[1], parseInt(parts[2], 10));
        return viewList(parts[1]);
      }
      if (parts[0] === 'media') return viewMedia();
      if (parts[0] === 'homepage' && can('homepage.edit')) return viewHomepage(parts[1]);
      if (parts[0] === 'settings' && can('settings.edit')) return viewSettings();
      if (parts[0] === 'users' && can('users.manage')) return viewUsers();
      if (parts[0] === 'activity' && can('logs.view')) return viewActivity();
      if (parts[0] === 'profile') return viewProfile();
      if (parts[0] === 'enquiries' && can('enquiries.manage')) return viewEnquiries();
      if (parts[0] === 'seo' && can('seo.edit')) return viewSeo();
      if (parts[0] === 'themes' && can('themes.manage')) return window.MRCHThemes.view(parts.slice(1), KIT);
      if (parts[0] === 'help') return viewHelp(parts[1]);
      v.replaceChildren(h('div', { class: 'card empty' }, h('h3', null, 'Page not found'), h('p', null, 'This section does not exist or your role cannot open it.'), h('a', { class: 'btn', href: '#/' }, 'Back to dashboard')));
    } catch (e) { showError(e); }
  }
  function showError(e) {
    setView(h('div', { class: 'card empty' }, ic('alert'), h('h3', null, 'Something went wrong'), h('p', null, e.message), btn('Try again', { onclick: route })));
  }

  /* ------------------------------------------------------------------ dashboard */
  async function viewDashboard() {
    setTitle('Dashboard');
    let d;
    try { d = await api('dashboard'); } catch (e) { return showError(e); }
    const mods = S.me.modules;
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const stats = h('div', { class: 'stats' }, Object.keys(mods).map((k) => {
      const s = d.stats[k];
      return h('a', { class: 'card stat', href: '#/m/' + k }, h('span', { class: 'ic' }, ic(k)), h('b', null, s.total), h('span', null, mods[k].label),
        h('div', { class: 'mini' }, h('i', null, s.published + ' live'), h('i', { class: 'd' }, (s.draft + s.unpublished) + ' not live')));
    }), h('a', { class: 'card stat', href: '#/media' }, h('span', { class: 'ic' }, ic('media')), h('b', null, d.media), h('span', null, 'Media files')));
    if (d.enquiries) stats.prepend(h('a', { class: 'card stat hot', href: '#/enquiries' }, h('span', { class: 'ic' }, ic('inbox')), h('b', null, d.enquiries.new), h('span', null, 'New enquiries'),
      h('div', { class: 'mini' }, h('i', null, d.enquiries.week + ' this week'), h('i', { class: 'd' }, d.enquiries.month + ' in 30 days'))));
    const enqCard = d.enquiries ? h('div', { class: 'card', style: { marginBottom: '18px' } }, h('div', { class: 'card-h' }, h('h3', null, 'Latest enquiries'), h('a', { class: 'btn sm', href: '#/enquiries' }, 'Open inbox')),
      d.enquiries.latest.length ? h('ul', { class: 'feed' }, d.enquiries.latest.map((e) => h('li', null, h('span', { class: 'dot' }, ic('inbox')),
        h('div', { style: { flex: 1, minWidth: 0 } }, h('b', null, e.name || e.phone || 'Someone'), h('small', null, (TYPE_LABEL[e.type] || e.type) + ' · ' + [e.phone, e.email].filter(Boolean).join(' · ') + ' · ' + ago(e.created_at))), enqBadge(e.status))))
        : h('div', { class: 'empty' }, 'No enquiries yet. Website form submissions will appear here.')) : null;
    const quick = h('div', { class: 'quick' },
      can('content.edit') && h('a', { class: 'btn primary', href: '#/m/blogs/new' }, ic('plus'), 'New blog post'),
      can('content.edit') && h('a', { class: 'btn', href: '#/m/projects/new' }, ic('plus'), 'New project'),
      can('media.upload') && h('a', { class: 'btn', href: '#/media' }, ic('upload'), 'Upload media'),
      can('homepage.edit') && h('a', { class: 'btn', href: '#/homepage' }, ic('home'), 'Edit homepage'),
      h('a', { class: 'btn', href: '#/help' }, ic('help'), 'How to use this'));
    const recent = h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', null, 'Recently edited')),
      d.recent.length ? h('ul', { class: 'feed' }, d.recent.map((r) => h('li', null, h('span', { class: 'dot' }, ic(r.module)),
        h('div', { style: { flex: 1, minWidth: 0 } }, h('a', { href: `#/m/${r.module}/${r.id}`, class: 't-title', style: { fontWeight: 600, textDecoration: 'none', color: 'inherit' } }, r.title || '(untitled)'),
          h('small', null, cap(r.label) + ' · ' + ago(r.updated_at))), badge(r.status)))) : h('div', { class: 'empty' }, 'Nothing yet.'));
    const act = can('logs.view') ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', null, 'Recent activity'), h('a', { class: 'btn sm', href: '#/activity' }, 'View all')),
      d.activity.length ? h('ul', { class: 'feed' }, d.activity.map((a) => h('li', null, h('span', { class: 'dot' }, ic(actIcon(a.module))),
        h('div', null, h('b', null, a.admin_name), ' ', a.action, ' ', a.item_title ? h('span', null, '“', a.item_title, '”') : '', h('small', null, labelFor(a.module) + ' · ' + ago(a.created_at)))))) : h('div', { class: 'empty' }, 'No activity yet.')) : null;
    const sched = d.scheduled.length ? h('div', { class: 'card', style: { marginBottom: '18px' } }, h('div', { class: 'card-h' }, h('h3', null, 'Scheduled blog posts')),
      h('ul', { class: 'feed' }, d.scheduled.map((b) => h('li', null, h('span', { class: 'dot' }, ic('blogs')), h('div', null, h('a', { href: '#/m/blogs/' + b.id }, b.title), h('small', null, 'Goes live ' + fmtDate(b.published_at))))))) : null;
    setView(
      h('div', { class: 'card welcome' }, h('div', { style: { position: 'relative', zIndex: 1 } }, h('h2', null, `${greet}, ${S.me.user.name.split(' ')[0]}`),
        h('p', null, 'Everything you publish here appears on mrcodershub.com straight away.')), quick),
      stats, sched, enqCard, h('div', { class: 'grid2' }, recent, act));
  }
  const cap = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
  const actIcon = (m) => P[m] ? m : m === 'homepage' ? 'home' : m === 'auth' ? 'user' : m === 'system' ? 'settings' : 'activity';
  const labelFor = (m) => (S.me.modules[m] && S.me.modules[m].label) || cap(m);
  function badge(status, published) {
    if (status === 'published' && isFuture(published)) return h('span', { class: 'badge scheduled' }, 'Scheduled');
    return h('span', { class: 'badge ' + status }, cap(status));
  }

  /* ------------------------------------------------------------------ list */
  async function viewList(mod) {
    const M = S.me.modules[mod];
    setTitle(M.label);
    const st = S.list[mod] = S.list[mod] || { q: '', status: '', page: 1, sort: '', f: {} };
    const tableWrap = h('div');
    const tabs = h('div', { class: 'tabs', role: 'tablist' });
    const search = h('input', { type: 'search', placeholder: `Search ${M.label.toLowerCase()}…`, value: st.q, 'aria-label': 'Search' });
    const filters = h('span', { style: { display: 'contents' } });
    const sortSel = h('select', { 'aria-label': 'Sort' }, [['', 'Website order'], ['updated', 'Last updated'], ['title', 'A to Z'], ['published', 'Publish date']].map(([v, l]) => h('option', { value: v, selected: st.sort === v }, l)));
    let reorder = false;
    const orderBtn = can('content.publish') ? btn('Reorder', { class: 'btn', onclick: () => { reorder = !reorder; orderBtn.classList.toggle('blue', reorder); if (reorder) { st.sort = ''; sortSel.value = ''; st.page = 1; } load(); } }, 'order') : null;

    const load = async () => {
      tableWrap.replaceChildren(h('div', { class: 'loading', style: { minHeight: '200px' } }, h('span', { class: 'spin' })));
      let d;
      const params = Object.assign({ m: mod, q: st.q, status: st.status, page: st.page, sort: st.sort, per: reorder ? 100 : 20 }, st.f);
      try { d = await api('list', { params }); } catch (e) { tableWrap.replaceChildren(h('div', { class: 'empty' }, e.message)); return; }
      const total = Object.values(d.counts).reduce((a, b) => a + b, 0);
      tabs.replaceChildren(...[['', 'All', total], ['published', 'Published', d.counts.published || 0], ['draft', 'Drafts', d.counts.draft || 0], ['unpublished', 'Unpublished', d.counts.unpublished || 0]]
        .map(([v, l, n]) => h('button', { class: st.status === v ? 'on' : '', role: 'tab', 'aria-selected': String(st.status === v), onclick: () => { st.status = v; st.page = 1; load(); } }, l, h('span', { class: 'n' }, n))));
      filters.replaceChildren(...M.filters.map((fk) => {
        const field = M.fields.find((f) => f[0] === fk) || [fk, cap(fk)];
        const opts = fk === 'featured' ? [['1', 'Featured'], ['0', 'Not featured']] : fk === 'rating' ? [5, 4, 3, 2, 1].map((n) => [String(n), n + ' stars']) : (d.facets[fk] || []).map((v) => [v, v]);
        return h('select', { 'aria-label': field[1], onchange: (e) => { st.f[fk] = e.target.value; st.page = 1; load(); } },
          h('option', { value: '' }, 'All ' + field[1].toLowerCase()), opts.map(([v, l]) => h('option', { value: v, selected: String(st.f[fk] ?? '') === String(v) }, l)));
      }));
      if (!d.items.length) {
        tableWrap.replaceChildren(h('div', { class: 'empty' }, ic(mod), h('h3', null, st.q || st.status ? 'No matches' : `No ${M.label.toLowerCase()} yet`),
          h('p', null, st.q || st.status ? 'Try a different search or filter.' : `Create the first ${M.singular}.`),
          !st.q && !st.status && can('content.edit') ? h('a', { class: 'btn primary', href: `#/m/${mod}/new` }, ic('plus'), 'New ' + M.singular) : null));
        return;
      }
      const cols = M.list;
      const head = h('tr', null, reorder ? h('th', null, '') : null, cols.map((c) => {
        const f = M.fields.find((x) => x[0] === c); const t = f ? f[2] : '';
        return h('th', { class: (t === 'image' || c === 'icon') ? 'c-thumb' : '' }, (t === 'image' || c === 'icon') ? '' : (c === 'published_at' ? 'Date' : f ? f[1] : cap(c)));
      }), h('th', null, 'Status'), h('th', { class: 'c-hide' }, 'Updated'), h('th', null, h('span', { class: 'sr' }, 'Actions')));
      const rows = d.items.map((it, idx) => h('tr', null,
        reorder ? h('td', null, h('div', { class: 'ord' },
          h('button', { type: 'button', 'aria-label': 'Move up', disabled: idx === 0, onclick: () => move(idx, -1), html: svg('up') }),
          h('button', { type: 'button', 'aria-label': 'Move down', disabled: idx === d.items.length - 1, onclick: () => move(idx, 1), html: svg('down') }))) : null,
        cols.map((c) => cell(M, mod, it, c)),
        h('td', null, badge(it.status, it.published_at)),
        h('td', { class: 'c-hide', style: { color: 'var(--mut)', fontSize: '13.5px', whiteSpace: 'nowrap' } }, ago(it.updated_at)),
        h('td', { class: 'c-act' }, rowActions(mod, it, load))));
      const move = async (i, dir) => {
        const ids = d.items.map((x) => x.id); const j = i + dir; [ids[i], ids[j]] = [ids[j], ids[i]];
        try { await api('reorder', { params: { m: mod }, body: { ids } }); toast('Order saved. The website now shows this order.'); load(); } catch (e) { toast(e.message, 'err'); }
      };
      const pages = Math.max(1, Math.ceil(d.total / d.per));
      tableWrap.replaceChildren(...[
        reorder ? h('div', { class: 'alert info', style: { margin: '14px 16px 0' } }, 'Use the arrows to change the order these appear on the website.') : null,
        h('div', { style: { overflowX: 'auto' } }, h('table', { class: 'tbl resp' }, h('thead', null, head), h('tbody', null, rows))),
        h('div', { class: 'pager' }, h('span', null, `${(d.page - 1) * d.per + 1}–${Math.min(d.total, d.page * d.per)} of ${d.total}`),
          h('div', null, btn('', { class: 'btn sm icon', 'aria-label': 'Previous page', disabled: d.page <= 1, onclick: () => { st.page--; load(); } }, 'left'),
            h('span', { style: { alignSelf: 'center', padding: '0 6px' } }, `Page ${d.page} of ${pages}`),
            btn('', { class: 'btn sm icon', 'aria-label': 'Next page', disabled: d.page >= pages, onclick: () => { st.page++; load(); } }, 'right')))].filter(Boolean));
    };
    search.addEventListener('input', debounce(() => { st.q = search.value.trim(); st.page = 1; load(); }, 300));
    sortSel.addEventListener('change', () => { st.sort = sortSel.value; load(); });
    setView(
      h('div', { class: 'page-head' }, h('div', null, h('h2', null, M.label), h('p', null, listIntro(mod))),
        h('div', { class: 'btnrow' }, orderBtn, can('content.edit') ? h('a', { class: 'btn primary', href: `#/m/${mod}/new` }, ic('plus'), 'New ' + M.singular) : null)),
      tabs, h('div', { class: 'card' }, h('div', { class: 'toolbar' }, h('div', { class: 'search' }, ic('search'), search), filters, sortSel), tableWrap));
    load();
  }
  function listIntro(mod) {
    return ({ projects: 'Shown on the Portfolio page. Featured projects also appear on the home page.', services: 'Each published service has its own page and appears in the menu, footer and Services page.',
      blogs: 'Published posts appear on the Blog page and get their own address.', courses: 'Published courses appear on the Internship page.',
      clients: 'Shown in the “Trusted by” strip and on service pages.', testimonials: 'Published reviews appear on the home page.' })[mod] || '';
  }
  function cell(M, mod, it, c) {
    const f = M.fields.find((x) => x[0] === c); const t = f ? f[2] : '';
    if (t === 'image') return h('td', { class: 'c-thumb' }, it[c] ? h('img', { class: 'thumb' + (c === 'logo' || c === 'photo' ? ' sq' : ''), src: siteUrl(thumbOf(it[c])), alt: '', loading: 'lazy' }) : h('span', { class: 'thumb' + (c === 'logo' || c === 'photo' ? ' sq' : '') }, ic(mod)));
    if (c === 'icon') return h('td', { class: 'c-thumb' }, h('span', { class: 'thumb sq', style: { color: 'var(--blue)', background: '#eaf1fa' }, html: S.me.icons[it.icon] || '' }));
    if (c === M.title) {
      const sub = it.slug ? (mod === 'services' ? '/' + it.slug + '.html' : mod === 'blogs' ? '/blog/' + it.slug + '.html' : it.slug) : (it.website_url || it.company || '');
      return h('td', null, h('a', { class: 't-title', href: `#/m/${mod}/${it.id}` }, it[c] || '(untitled)'), sub ? h('span', { class: 't-sub' }, sub) : null);
    }
    if (t === 'bool') return h('td', null, it[c] ? h('span', { class: 'badge flat', style: { background: '#fff1e1', color: 'var(--orange-d)' } }, '★ Featured') : h('span', { class: 'muted' }, '—'));
    if (t === 'rating') return h('td', null, h('span', { class: 'stars', 'aria-label': it[c] + ' stars' }, '★'.repeat(it[c] || 0) + '☆'.repeat(5 - (it[c] || 0))));
    if (t === 'datetime' || c === 'published_at') return h('td', { style: { whiteSpace: 'nowrap', fontSize: '13.5px' } }, it[c] ? fmtDate(it[c]) : '—');
    if (t === 'url') return h('td', { class: 'c-hide' }, it[c] ? h('a', { href: it[c], target: '_blank', rel: 'noopener noreferrer' }, it[c].replace(/^https?:\/\/(www\.)?/, '')) : '—');
    return h('td', null, it[c] || h('span', { class: 'muted' }, '—'));
  }
  const thumbOf = (p) => /^uploads\//.test(p || '') ? p.replace(/\/([^/]+)$/, '/thumbs/$1') : p;
  function previewUrl(mod, it) {
    if (mod === 'services') return siteUrl(it.slug + '.html?preview=1');
    if (mod === 'blogs') return siteUrl('blog/' + it.slug + '.html?preview=1');
    const p = { projects: 'portfolio.html', courses: 'internship-in-chennai.html', clients: 'portfolio.html', testimonials: 'index.html' }[mod] || 'index.html';
    const anchor = { courses: '#courses', testimonials: '#testimonials', clients: '#clients' }[mod] || '';
    return siteUrl(p + '?cms_preview=1' + anchor);
  }
  function rowActions(mod, it, reload) {
    const M = S.me.modules[mod];
    const out = [h('a', { class: 'btn sm', href: `#/m/${mod}/${it.id}` }, ic('edit'), 'Edit'),
      h('a', { class: 'btn sm icon', href: previewUrl(mod, it), target: '_blank', rel: 'noopener', title: 'Preview on the website', 'aria-label': 'Preview' }, ic('eye'))];
    if (can('content.publish')) {
      const live = it.status === 'published';
      out.push(btn(live ? 'Unpublish' : 'Publish', { class: 'btn sm' + (live ? '' : ' blue'), onclick: async (e) => {
        const b = e.currentTarget; busy(b, true);
        try { await api('status', { params: { m: mod, id: it.id }, body: { status: live ? 'unpublished' : 'published' } }); toast(live ? `“${it[M.title]}” is no longer on the website.` : `“${it[M.title]}” is now live.`); reload(); }
        catch (x) { toast(x.message, 'err'); busy(b, false); }
      } }));
    }
    if (can('content.delete')) out.push(btn('', { class: 'btn sm icon danger', 'aria-label': 'Delete', title: 'Delete', onclick: () => deleteItem(mod, it, reload) }, 'trash'));
    return h('div', { class: 'row-act' }, out);
  }
  async function deleteItem(mod, it, after) {
    const M = S.me.modules[mod];
    const ok = await confirmBox({ title: `Delete this ${M.singular}?`, danger: true, ok: 'Delete permanently',
      text: `“${it[M.title] || 'Untitled'}” will be removed from the CMS${it.status === 'published' ? ' and from the website' : ''}. This cannot be undone.` });
    if (!ok) return;
    try { await api('delete', { params: { m: mod, id: it.id }, body: {} }); toast(`Deleted “${it[M.title]}”.`); after && after(); }
    catch (e) { toast(e.message, 'err'); }
  }

  /* ------------------------------------------------------------------ field widgets */
  async function options(mod) {
    if (!S.options[mod]) S.options[mod] = api('options', { params: { m: mod } }).then((d) => d.items).catch(() => []);
    return S.options[mod];
  }
  function counter(input, max) {
    if (!max) return null;
    const c = h('span', { class: 'count' });
    const upd = () => { const n = input.value.length; c.textContent = `${n}/${max}`; c.classList.toggle('over', n > max); };
    input.addEventListener('input', upd); upd(); return c;
  }
  const markDirty = () => { S.dirty = true; };

  /** Returns { el, get, set, error(msg) } for a field definition [key,label,type,opts]. */
  function widget(f, value, ctx = {}) {
    const [key, label, type] = f; const o = f[3] || {};
    if ((value === undefined || value === null) && o.default !== undefined && ctx.isNew) value = o.default;
    const id = 'f_' + key + '_' + Math.random().toString(36).slice(2, 7);
    let get, ctrl, extra = null;
    switch (type) {
      case 'text': case 'url': case 'phone': case 'email': {
        ctrl = h('input', { id, type: type === 'phone' ? 'tel' : type === 'email' ? 'email' : type === 'url' ? 'url' : 'text', value: value ?? '', maxlength: o.max ? Math.max(o.max, 1) : null,
          placeholder: type === 'url' ? 'https://' : '', list: o.suggest && ctx.facets && ctx.facets[key] ? id + '_l' : null, oninput: markDirty });
        if (o.suggest && ctx.facets && ctx.facets[key]) extra = h('datalist', { id: id + '_l' }, ctx.facets[key].map((v) => h('option', { value: v })));
        get = () => ctrl.value.trim(); break;
      }
      case 'textarea': ctrl = h('textarea', { id, maxlength: o.max || null, rows: (o.max || 0) > 600 ? 6 : 3, oninput: markDirty }); ctrl.value = value ?? ''; get = () => ctrl.value; break;
      case 'number': ctrl = h('input', { id, type: 'number', value: value ?? 0, oninput: markDirty }); get = () => parseInt(ctrl.value || '0', 10); break;
      case 'datetime': ctrl = h('input', { id, type: 'datetime-local', value: value ? String(value).replace(' ', 'T').slice(0, 16) : '', oninput: markDirty }); get = () => ctrl.value; break;
      case 'select': {
        ctrl = h('select', { id, onchange: markDirty }, !o.required ? h('option', { value: '' }, 'Choose…') : null, (o.options || []).map((v) => h('option', { value: v, selected: v === value }, v)));
        if (o.required && !value && o.options) ctrl.value = o.options[0];
        get = () => ctrl.value; break;
      }
      case 'slug': {
        const inp = h('input', { id, type: 'text', value: value ?? '', placeholder: 'created-from-the-title', oninput: () => { inp.dataset.touched = '1'; markDirty(); } });
        if (value) inp.dataset.touched = '1';
        ctrl = h('div', { class: 'slug' }, h('span', null, '/' + (o.prefix || '')), inp, o.suffix ? h('span', null, o.suffix) : null);
        ctx.slugs = ctx.slugs || []; ctx.slugs.push({ inp, from: o.from });
        get = () => inp.value.trim(); break;
      }
      case 'bool': { const cb = h('input', { id, type: 'checkbox', checked: !!value, onchange: markDirty }); ctrl = h('label', { class: 'switch' }, cb, h('span', null, cb.checked ? 'Yes' : 'No')); cb.addEventListener('change', () => { ctrl.lastChild.textContent = cb.checked ? 'Yes' : 'No'; }); get = () => cb.checked ? 1 : 0; break; }
      case 'rating': {
        let v = value || 5;
        const btns = [1, 2, 3, 4, 5].map((n) => h('button', { type: 'button', 'aria-label': n + ' stars', html: svg('star'), onclick: () => { v = n; paint(); markDirty(); } }));
        const paint = () => btns.forEach((b, i) => b.classList.toggle('on', i < v)); paint();
        ctrl = h('div', { class: 'rating', role: 'group', 'aria-label': label }, btns); get = () => v; break;
      }
      case 'icon': {
        let v = value || '';
        const keys = o.options || Object.keys(S.me.icons);
        const btns = keys.map((k) => h('button', { type: 'button', title: k, 'aria-label': 'Icon ' + k, class: k === v ? 'on' : '', html: S.me.icons[k], onclick: () => { v = k; btns.forEach((b) => b.classList.toggle('on', b.title === k)); markDirty(); } }));
        ctrl = h('div', { class: 'icons' }, btns); get = () => v; break;
      }
      case 'image': { const w = imageWidget(value, markDirty); ctrl = w.el; get = w.get; break; }
      case 'gallery': {
        let list = Array.isArray(value) ? value.slice() : [];
        ctrl = h('div', { class: 'gal' });
        const paint = () => ctrl.replaceChildren(...list.map((p, i) => h('div', { class: 'gi' }, h('img', { src: siteUrl(thumbOf(p)), alt: '' }),
          h('button', { type: 'button', class: 'x', 'aria-label': 'Remove image', html: svg('x'), onclick: () => { list.splice(i, 1); paint(); markDirty(); } }))),
          h('button', { type: 'button', class: 'add', onclick: async () => { const sel = await pickMedia({ multiple: true, images: true }); if (sel.length) { list = list.concat(sel.map((m) => m.path)); paint(); markDirty(); } } }, '+ Add images'));
        paint(); get = () => list; break;
      }
      case 'tags': {
        let list = Array.isArray(value) ? value.slice() : [];
        const inp = h('input', { type: 'text', id, placeholder: 'Type and press Enter' });
        ctrl = h('div', { class: 'chips', onclick: () => inp.focus() });
        const add = () => { const t = inp.value.replace(/,/g, '').trim(); if (t && !list.includes(t)) { list.push(t); markDirty(); } inp.value = ''; paint(); };
        const paint = () => { ctrl.replaceChildren(...list.map((t, i) => h('span', null, t, h('button', { type: 'button', 'aria-label': 'Remove ' + t, onclick: (e) => { e.stopPropagation(); list.splice(i, 1); paint(); markDirty(); } }, '×'))), inp); };
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } else if (e.key === 'Backspace' && !inp.value && list.length) { list.pop(); paint(); markDirty(); } });
        inp.addEventListener('blur', add);
        paint(); get = () => { add(); return list; }; break;
      }
      case 'lines': { ctrl = h('textarea', { id, rows: 5, oninput: markDirty, placeholder: 'One per line' }); ctrl.value = (Array.isArray(value) ? value : []).join('\n'); get = () => ctrl.value.split('\n').map((s) => s.trim()).filter(Boolean); break; }
      case 'repeater': { const w = repeaterWidget(o, value); ctrl = w.el; get = w.get; break; }
      case 'object': {
        const row = subFields(o.sub, value || {}); ctrl = h('div', { class: 'rep-row' }, h('div', { class: 'sub' }, row.els)); get = row.get; break;
      }
      case 'pick': {
        let ids = Array.isArray(value) ? value.map(Number) : [];
        const list = h('div', { class: 'picklist' }); const sel = h('select', { 'aria-label': 'Add' });
        const paint = async () => {
          const opts = await options(o.module);
          list.replaceChildren(...ids.map((id, i) => { const op = opts.find((x) => +x.id === id); return h('div', null, h('span', null, op ? op.title : '(removed)'), op && op.status !== 'published' ? badge(op.status) : null,
            btn('', { class: 'btn sm icon ghost', 'aria-label': 'Move up', disabled: i === 0, onclick: () => { [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]]; paint(); markDirty(); } }, 'up'),
            btn('', { class: 'btn sm icon ghost', 'aria-label': 'Remove', onclick: () => { ids.splice(i, 1); paint(); markDirty(); } }, 'x')); }));
          sel.replaceChildren(h('option', { value: '' }, '+ Add…'), opts.filter((x) => !ids.includes(+x.id)).map((x) => h('option', { value: x.id }, x.title)));
          sel.hidden = !!o.max_rows && ids.length >= o.max_rows;
        };
        sel.addEventListener('change', () => { if (sel.value) { ids.push(+sel.value); paint(); markDirty(); } });
        ctrl = h('div', null, list, sel); paint(); get = () => ids; break;
      }
      case 'richtext': { const w = richText(value || ''); ctrl = w.el; get = w.get; break; }
      case 'note': return { el: h('div', { class: 'field' }, h('div', { class: 'note-box' }, o.text || '')), get: () => undefined, error() {} };
      default: ctrl = h('div', null, 'Unsupported field'); get = () => value;
    }
    const err = h('div', { class: 'errmsg', hidden: true });
    const lab = ['image', 'gallery', 'repeater', 'object', 'pick', 'icon', 'rating', 'bool', 'richtext', 'tags'].includes(type)
      ? h('div', { class: 'lbl' }, h('span', null, label, o.required ? h('span', { class: 'req', 'aria-hidden': 'true' }, '*') : null))
      : h('label', { for: id }, h('span', null, label, o.required ? h('span', { class: 'req', 'aria-hidden': 'true' }, '*') : null),
        ['text', 'textarea'].includes(type) && o.max ? counter(ctrl, o.max) : null);
    const el = h('div', { class: 'field', 'data-key': key }, lab, ctrl, extra, o.help ? h('div', { class: 'help' }, o.help) : null, err);
    return { el, get, error(msg) { el.classList.toggle('err', !!msg); err.hidden = !msg; err.textContent = msg || ''; } };
  }

  function imageWidget(value, onChange, compact) {
    let path = value || '';
    const box = h('div', { class: 'imgbox' });
    const paint = () => {
      box.replaceChildren(path ? h('img', { src: siteUrl(thumbOf(path)), alt: '' }) : h('div', { class: 'ph', html: svg('media') }),
        h('div', { class: 'act' }, path && !compact ? h('span', { class: 'fn' }, path.split('/').pop()) : null,
          h('div', { class: 'btnrow' }, btn(path ? 'Change' : 'Choose image', { class: 'btn sm', onclick: async () => { const s = await pickMedia({ images: true }); if (s[0]) { path = s[0].path; paint(); onChange && onChange(); } } }, 'media'),
            path ? btn('Remove', { class: 'btn sm ghost', onclick: () => { path = ''; paint(); onChange && onChange(); } }) : null)));
    };
    paint();
    return { el: box, get: () => path };
  }

  function subFields(sub, val) {
    const getters = {}; const els = [];
    for (const [k, lab, t, len] of sub) {
      let el, g;
      if (t === 'image') { const w = imageWidget(val[k] || '', markDirty, true); el = h('label', { class: 'wide' }, lab, w.el); g = w.get; }
      else if (t.startsWith('ref:')) {
        const s = h('select', { onchange: markDirty }, h('option', { value: '0' }, 'Choose…'));
        options(t.slice(4)).then((opts) => { opts.forEach((x) => s.append(h('option', { value: x.id, selected: +x.id === +val[k] }, x.title))); });
        el = h('label', null, lab, s); g = () => parseInt(s.value || '0', 10);
      } else if (t === 'textarea') { const ta = h('textarea', { rows: 3, maxlength: len || null, oninput: markDirty }); ta.value = val[k] || ''; el = h('label', { class: 'wide' }, lab, ta); g = () => ta.value; }
      else { const inp = h('input', { type: 'text', value: val[k] || '', maxlength: len || null, oninput: markDirty }); el = h('label', null, lab, inp); g = () => inp.value; }
      getters[k] = g; els.push(el);
    }
    return { els, get: () => Object.fromEntries(Object.entries(getters).map(([k, g]) => [k, g()])) };
  }

  function repeaterWidget(o, value) {
    let rows = (Array.isArray(value) ? value : []).map((v) => ({ v }));
    const wrap = h('div', { class: 'rep' });
    const blank = () => Object.fromEntries(o.sub.map(([k, , t]) => [k, t.startsWith('ref:') ? 0 : '']));
    if (o.fixed) while (rows.length < (o.min_rows || 0)) rows.push({ v: blank() });
    const paint = () => {
      rows.forEach((r) => { if (r.g) r.v = r.g(); });
      wrap.replaceChildren(...rows.map((r, i) => {
        const sf = subFields(o.sub, r.v || {}); r.g = sf.get;
        return h('div', { class: 'rep-row' }, h('div', { class: 'rh' }, h('span', null, (o.fixed ? 'Slide ' : 'Item ') + (i + 1)),
          o.fixed ? null : h('div', null,
            btn('', { class: 'btn sm icon ghost', 'aria-label': 'Move up', disabled: i === 0, onclick: () => { rows.forEach((x) => { x.v = x.g(); }); [rows[i - 1], rows[i]] = [rows[i], rows[i - 1]]; paint(); markDirty(); } }, 'up'),
            btn('', { class: 'btn sm icon ghost', 'aria-label': 'Move down', disabled: i === rows.length - 1, onclick: () => { rows.forEach((x) => { x.v = x.g(); }); [rows[i + 1], rows[i]] = [rows[i], rows[i + 1]]; paint(); markDirty(); } }, 'down'),
            btn('', { class: 'btn sm icon ghost danger', 'aria-label': 'Remove item', onclick: () => { rows.forEach((x) => { x.v = x.g(); }); rows.splice(i, 1); paint(); markDirty(); } }, 'trash'))),
        h('div', { class: 'sub' }, sf.els));
      }), (!o.fixed && (!o.max_rows || rows.length < o.max_rows)) ? btn('Add item', { class: 'btn sm', onclick: () => { rows.forEach((x) => { x.v = x.g(); }); rows.push({ v: blank() }); paint(); markDirty(); } }, 'plus') : '');
    };
    paint();
    return { el: wrap, get: () => rows.map((r) => r.g ? r.g() : r.v) };
  }

  /* ------------------------------------------------------------------ rich text editor */
  const RT_OK = { P: [], BR: [], HR: [], H2: [], H3: [], H4: [], STRONG: [], B: [], EM: [], I: [], U: [], S: [], UL: [], OL: [], LI: [], BLOCKQUOTE: [], CODE: [], PRE: [],
    A: ['href', 'title'], IMG: ['src', 'alt'], FIGURE: [], FIGCAPTION: [], TABLE: [], THEAD: [], TBODY: [], TR: [], TH: ['colspan', 'rowspan'], TD: ['colspan', 'rowspan'], DIV: ['class'], SPAN: [] };
  function cleanHtml(html) {
    const doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
    const walk = (node) => {
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 8) { c.remove(); return; }
        if (c.nodeType !== 1) return;
        let tag = c.tagName;
        if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'FORM', 'INPUT', 'BUTTON', 'SVG', 'META', 'LINK', 'TITLE', 'NOSCRIPT'].includes(tag)) { c.remove(); return; }
        if (tag === 'H1') { const n = doc.createElement('h2'); n.append(...c.childNodes); c.replaceWith(n); c = n; tag = 'H2'; }
        if (!RT_OK[tag]) { walk(c); c.replaceWith(...c.childNodes); return; }
        [...c.attributes].forEach((a) => {
          let keep = RT_OK[tag].includes(a.name);
          if (keep && a.name === 'href') keep = /^(https?:|mailto:|tel:|\/|#|[a-z0-9][\w/-]*\.html)/i.test(a.value);
          if (keep && a.name === 'src') keep = /^(https:\/\/|\/?(uploads|assets)\/)/i.test(a.value);
          if (keep && a.name === 'class') keep = a.value === 'note';
          if (!keep) c.removeAttribute(a.name);
        });
        walk(c);
      });
    };
    const root = doc.body.firstChild; walk(root); return root.innerHTML;
  }
  function richText(value) {
    const area = h('div', { class: 'rte-area', contenteditable: 'true', role: 'textbox', 'aria-multiline': 'true', 'aria-label': 'Article content' });
    area.innerHTML = cleanHtml(value);            // content was sanitised on the server, cleaned again here
    const src = h('textarea', { class: 'rte-src', hidden: true, 'aria-label': 'HTML source', oninput: markDirty });
    let srcMode = false;
    const exec = (cmd, arg) => { area.focus(); document.execCommand(cmd, false, arg); markDirty(); };
    const B = (label, title, fn, icon) => h('button', { type: 'button', title, 'aria-label': title, onmousedown: (e) => e.preventDefault(), onclick: fn, html: icon ? svg(icon) : null }, icon ? null : label);
    const bar = h('div', { class: 'rte-bar', role: 'toolbar', 'aria-label': 'Formatting' },
      B('P', 'Paragraph', () => exec('formatBlock', '<p>')), B('H2', 'Heading', () => exec('formatBlock', '<h2>')), B('H3', 'Sub-heading', () => exec('formatBlock', '<h3>')),
      h('span', { class: 'sep' }),
      B('B', 'Bold', () => exec('bold')), B('I', 'Italic', () => exec('italic')),
      B('', 'Link', () => { const u = prompt('Link address (https://… or a page like services.html):', 'https://'); if (u && u !== 'https://') exec('createLink', u.trim()); }, 'link'),
      h('span', { class: 'sep' }),
      B('', 'Bullet list', () => exec('insertUnorderedList'), 'ul'), B('', 'Numbered list', () => exec('insertOrderedList'), 'ol'),
      B('', 'Quote', () => exec('formatBlock', '<blockquote>'), 'quote'),
      B('', 'Highlighted note', () => { const t = window.getSelection().toString() || 'Note: '; exec('insertHTML', '<div class="note">' + t.replace(/[<>&]/g, '') + '</div><p><br></p>'); }, 'note'),
      B('', 'Divider', () => exec('insertHorizontalRule'), 'hr'),
      B('', 'Image', async () => { const range = saveRange(); const s = await pickMedia({ images: true }); if (s[0]) { restoreRange(range); exec('insertHTML', `<img src="/${s[0].path}" alt="${(s[0].alt_text || '').replace(/["<>&]/g, '')}">`); } }, 'media'),
      h('span', { class: 'sep' }),
      B('', 'Undo', () => exec('undo'), 'undo'), B('', 'Redo', () => exec('redo'), 'redo'), B('', 'Clear formatting', () => { exec('removeFormat'); exec('formatBlock', '<p>'); }, 'clear'),
      h('span', { class: 'sep' }),
      B('', 'Edit HTML', () => {
        srcMode = !srcMode;
        if (srcMode) { src.value = area.innerHTML.replace(/></g, '>\n<'); } else { area.innerHTML = cleanHtml(src.value); }
        src.hidden = !srcMode; area.hidden = srcMode;
        [...bar.children].forEach((b) => { if (b.tagName === 'BUTTON' && b.title !== 'Edit HTML') b.disabled = srcMode; });
      }, 'code'));
    area.addEventListener('input', markDirty);
    area.addEventListener('paste', (e) => {
      e.preventDefault();
      const html = e.clipboardData.getData('text/html');
      const text = e.clipboardData.getData('text/plain');
      const out = html ? cleanHtml(html) : text.split(/\n{2,}/).map((p) => '<p>' + p.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]).replace(/\n/g, '<br>') + '</p>').join('');
      document.execCommand('insertHTML', false, out); markDirty();
    });
    area.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); bar.querySelector('[title=Link]').click(); } });
    const saveRange = () => { const s = window.getSelection(); return s.rangeCount ? s.getRangeAt(0).cloneRange() : null; };
    const restoreRange = (r) => { if (!r) return; area.focus(); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); };
    return { el: h('div', { class: 'rte' }, bar, area, src), get: () => cleanHtml(srcMode ? src.value : area.innerHTML) };
  }

  /* ------------------------------------------------------------------ editor */
  async function viewEditor(mod, id) {
    const M = S.me.modules[mod];
    let item = { status: 'draft' };
    let facets = {};
    try {
      const [res, lst] = await Promise.all([id ? api('get', { params: { m: mod, id } }) : null, api('list', { params: { m: mod, per: 5 } })]);
      if (res) item = res.item;
      facets = lst.facets || {};
    } catch (e) { return showError(e); }
    S.options = {};
    const isNew = !id;
    const editorLocked = S.me.user.role === 'editor' && item.status === 'published';
    setTitle(isNew ? 'New ' + M.singular : (item[M.title] || 'Edit'));
    const ctx = { facets, isNew };
    const W = {};
    const fieldsEl = h('div', { class: 'fields' });
    for (const f of M.fields) {
      if (f[0] === 'published_at' && mod === 'blogs') continue;        // shown in the publish box
      if (f[2] === 'richtext' && !['content', 'details'].includes(f[0])) continue;
      if (['seo_title', 'meta_description'].includes(f[0]) && !fieldsEl.querySelector('.sect')) fieldsEl.append(h('div', { class: 'sect' }, 'Search engines'));
      W[f[0]] = widget(f, item[f[0]], ctx);
      fieldsEl.append(W[f[0]].el);
    }
    // slugs follow the title until someone edits them by hand
    (ctx.slugs || []).forEach(({ inp, from }) => {
      const srcEl = W[from] && W[from].el.querySelector('input');
      if (srcEl && !inp.dataset.touched) srcEl.addEventListener('input', () => { if (!inp.dataset.touched) inp.value = srcEl.value.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 120); });
    });
    let status = item.status || 'draft';
    const canPub = can('content.publish');
    const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Status' }, S.me.statuses.map((s) => h('button', { type: 'button', role: 'radio', 'data-s': s, disabled: !canPub,
      onclick: () => { status = s; paintSeg(); markDirty(); } }, cap(s))));
    const paintSeg = () => seg.querySelectorAll('button').forEach((b) => { b.classList.toggle('on', b.dataset.s === status); b.setAttribute('aria-checked', String(b.dataset.s === status)); });
    paintSeg();
    const pubDate = mod === 'blogs' ? widget(M.fields.find((f) => f[0] === 'published_at'), item.published_at) : null;
    const saveBtn = h('button', { type: 'button', class: 'btn primary', disabled: editorLocked, onclick: () => save() }, ic('check'), isNew ? 'Create' : 'Save changes');
    const prevBtn = h('button', { type: 'button', class: 'btn', disabled: editorLocked, onclick: () => save(true) }, ic('eye'), 'Save & preview');
    const aside = h('div', { class: 'aside' },
      h('div', { class: 'card status-card' }, h('div', { class: 'card-h' }, h('h3', null, 'Publishing'), item.id ? badge(item.status, item.published_at) : h('span', { class: 'badge draft' }, 'New')),
        h('div', { class: 'card-b' },
          editorLocked ? h('div', { class: 'alert warn', style: { margin: 0 } }, 'This is live on the website. Editors cannot change published content; ask a Content Manager to unpublish it first.') : null,
          seg, !canPub ? h('p', { class: 'hint' }, 'As an Editor you save drafts. A Content Manager or Super Admin publishes them.') : h('p', { class: 'hint' }, 'Published items appear on the website as soon as you save.'),
          pubDate ? pubDate.el : null,
          h('div', { class: 'btnrow' }, saveBtn), h('div', { class: 'btnrow' }, prevBtn),
          item.id ? h('a', { class: 'btn ghost', href: previewUrl(mod, item), target: '_blank', rel: 'noopener' }, ic('ext'), 'Open on website') : null,
          item.id ? h('div', { class: 'meta' }, h('span', null, 'Created ' + fmtDate(item.created_at)), h('span', null, 'Last saved ' + fmtDate(item.updated_at)),
            item.published_at ? h('span', null, (isFuture(item.published_at) ? 'Goes live ' : 'Published ') + fmtDate(item.published_at)) : null) : null,
          item.id && can('content.delete') ? btn('Delete ' + M.singular, { class: 'btn danger', onclick: () => deleteItem(mod, item, () => { S.dirty = false; location.hash = '#/m/' + mod; }) }, 'trash') : null)));
    async function save(preview) {
      const body = { id: item.id || 0, status };
      for (const [k, w] of Object.entries(W)) { const v = w.get(); if (v !== undefined) body[k] = v; w.error(''); }
      if (pubDate) { body.published_at = pubDate.get(); pubDate.error(''); }
      const win = preview ? window.open('about:blank', '_blank') : null;
      busy(saveBtn, true);
      try {
        const res = await api('save', { params: { m: mod }, body });
        S.dirty = false; item = res.item;
        toast(status === 'published' ? `Saved. “${item[M.title]}” is live on the website.` : `Saved as ${status}.`);
        if (win) { win.opener = null; win.location = previewUrl(mod, item); }
        if (isNew) { lastHash = `#/m/${mod}/${item.id}`; location.hash = lastHash; route(); }
        else viewEditor(mod, item.id);
      } catch (e) {
        if (win) win.close();
        toast(e.message, 'err');
        if (e.fields) {
          let first = null;
          for (const [k, msg] of Object.entries(e.fields)) { const w = k === 'published_at' ? pubDate : W[k]; if (w) { w.error(msg); first = first || w.el; } }
          first && first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } finally { busy(saveBtn, false); }
    }
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (!editorLocked && document.body.contains(saveBtn)) save(); } };
    document.addEventListener('keydown', onKey);
    const obs = new MutationObserver(() => { if (!document.body.contains(saveBtn)) { document.removeEventListener('keydown', onKey); obs.disconnect(); } });
    obs.observe(view(), { childList: true });
    setView(
      h('div', { class: 'page-head' }, h('div', null, h('div', { class: 'crumb' }, h('a', { href: '#/m/' + mod }, M.label), ' / ', isNew ? 'New' : 'Edit'),
        h('h2', null, isNew ? 'New ' + M.singular : (item[M.title] || 'Edit ' + M.singular)))),
      h('div', { class: 'editor' }, h('div', { class: 'card' }, fieldsEl), aside));
    S.dirty = false;
  }

  /* ------------------------------------------------------------------ media */
  function mediaBrowser({ pickMode = false, multiple = false, images = false, onPick } = {}) {
    const st = { q: '', folder: '', type: images ? 'image' : '', page: 1 };
    const selected = new Map();
    const grid = h('div', { class: 'mgrid' });
    const pager = h('div', { class: 'pager' });
    const ups = h('div', { class: 'ups' });
    const folderSel = h('select', { 'aria-label': 'Folder', onchange: () => { st.folder = folderSel.value; st.page = 1; load(); } });
    const typeSel = images ? null : h('select', { 'aria-label': 'Type', onchange: () => { st.type = typeSel.value; st.page = 1; load(); } },
      h('option', { value: '' }, 'All files'), h('option', { value: 'image' }, 'Images'), h('option', { value: 'file' }, 'Documents'));
    const search = h('input', { type: 'search', placeholder: 'Search files…', 'aria-label': 'Search files' });
    search.addEventListener('input', debounce(() => { st.q = search.value.trim(); st.page = 1; load(); }, 300));
    const folderInp = h('input', { type: 'text', value: 'general', 'aria-label': 'Upload to folder', style: { maxWidth: '160px' } });
    const fileInp = h('input', { type: 'file', multiple: true, accept: images ? 'image/jpeg,image/png,image/webp,image/gif' : 'image/jpeg,image/png,image/webp,image/gif,application/pdf', hidden: true, onchange: () => { doUpload([...fileInp.files]); fileInp.value = ''; } });
    const drop = can('media.upload') ? h('div', { class: 'drop' }, h('b', null, 'Drop files here'), ' or ', h('a', { href: '#', onclick: (e) => { e.preventDefault(); fileInp.click(); } }, 'browse your computer'),
      h('div', { class: 'hint', style: { marginTop: '6px' } }, `JPG, PNG, WebP, GIF${images ? '' : ' or PDF'} up to ${S.me.upload_max_mb} MB. Images are optimised to WebP automatically.`), fileInp) : null;
    if (drop) {
      ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
      ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
      drop.addEventListener('drop', (e) => doUpload([...e.dataTransfer.files]));
    }
    async function doUpload(files) {
      let last = null;
      for (const f of files) {
        const bar = h('i');
        const pv = /^image\//.test(f.type) ? h('img', { class: 'up-pv', src: URL.createObjectURL(f), alt: '' }) : h('span', { class: 'up-pv', html: svg('file') });
        const row = h('div', { class: 'up' }, pv, h('span', { style: { flex: '0 1 40%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, f.name), h('span', { class: 'bar' }, bar));
        ups.append(row);
        if (f.size > S.me.upload_max_mb * 1048576) { row.classList.add('err'); row.lastChild.replaceWith(h('span', null, 'Larger than ' + S.me.upload_max_mb + ' MB')); continue; }
        try { last = await upload(f, folderInp.value, (p) => { bar.style.width = Math.round(p * 100) + '%'; }); setTimeout(() => row.remove(), 1200); if (pickMode) selected.set(last.id, last); }
        catch (e) { row.classList.add('err'); row.lastChild.replaceWith(h('span', null, e.message)); }
      }
      if (last) { toast(files.length > 1 ? 'Files uploaded.' : 'File uploaded.'); st.page = 1; load(); }
    }
    async function load() {
      grid.replaceChildren(h('div', { class: 'loading', style: { minHeight: '160px', gridColumn: '1/-1' } }, h('span', { class: 'spin' })));
      let d;
      try { d = await api('media', { params: Object.assign({}, st, { per: pickMode ? 24 : 48 }) }); } catch (e) { grid.replaceChildren(h('div', { class: 'empty', style: { gridColumn: '1/-1' } }, e.message)); return; }
      const cur = folderSel.value;
      folderSel.replaceChildren(h('option', { value: '' }, 'All folders'), Object.entries(d.folders).map(([f, n]) => h('option', { value: f, selected: f === cur }, `${f} (${n})`)));
      grid.replaceChildren(...(d.items.length ? d.items.map((m) => {
        const card = h('button', { type: 'button', class: 'mi' + (selected.has(m.id) ? ' sel' : ''), title: m.original_name,
          onclick: () => {
            if (!pickMode) return mediaDetail(m, load);
            if (!multiple) selected.clear();
            selected.has(m.id) ? selected.delete(m.id) : selected.set(m.id, m);
            grid.querySelectorAll('.mi').forEach((x) => x.classList.toggle('sel', selected.has(+x.dataset.id)));
            onSel();
          }, ondblclick: () => { if (pickMode && !multiple) { selected.clear(); selected.set(m.id, m); onPick([m]); } }, 'data-id': m.id },
          h('div', { class: 'pv' }, m.is_image ? h('img', { src: siteUrl(m.thumb), alt: m.alt_text || '', loading: 'lazy' }) : h('span', { html: svg('file') })),
          h('div', { class: 'nm' }, m.original_name), h('span', { class: 'tick', html: svg('check') }));
        return card;
      }) : [h('div', { class: 'empty', style: { gridColumn: '1/-1' } }, ic('media'), h('p', null, st.q ? 'No files match.' : 'No files yet. Upload your first one above.'))]));
      const pages = Math.max(1, Math.ceil(d.total / d.per));
      pager.replaceChildren(h('span', null, `${d.total} file${d.total === 1 ? '' : 's'}`), h('div', null,
        btn('', { class: 'btn sm icon', 'aria-label': 'Previous page', disabled: d.page <= 1, onclick: () => { st.page--; load(); } }, 'left'),
        h('span', { style: { alignSelf: 'center', padding: '0 6px' } }, `Page ${d.page} of ${pages}`),
        btn('', { class: 'btn sm icon', 'aria-label': 'Next page', disabled: d.page >= pages, onclick: () => { st.page++; load(); } }, 'right')));
      onSel();
    }
    let onSel = () => {};
    const el = h('div', null, drop, h('div', { style: { marginTop: drop ? '12px' : 0 } }, ups),
      h('div', { class: 'toolbar', style: { borderBottom: 0 } }, h('div', { class: 'search' }, ic('search'), search), folderSel, typeSel,
        can('media.upload') ? h('label', { class: 'hint', style: { display: 'flex', alignItems: 'center', gap: '8px' } }, 'Upload to', folderInp) : null),
      grid, pager);
    load();
    return { el, selected, setOnSel: (fn) => { onSel = fn; }, reload: load };
  }
  function pickMedia({ multiple = false, images = true } = {}) {
    return new Promise((resolve) => {
      let done = false;
      const fin = (v) => { if (!done) { done = true; resolve(v); md.close(); } };
      const useBtn = btn('Use selected', { class: 'btn primary', disabled: true, onclick: () => fin([...mb.selected.values()]) });
      const mb = mediaBrowser({ pickMode: true, multiple, images, onPick: (v) => fin(v) });
      mb.setOnSel(() => { useBtn.disabled = !mb.selected.size; useBtn.textContent = mb.selected.size > 1 ? `Use ${mb.selected.size} images` : 'Use selected'; });
      const md = modal({ title: multiple ? 'Choose images' : 'Choose an image', size: 'lg', body: mb.el, footer: [btn('Cancel', { onclick: () => fin([]) }), useBtn] });
      const obs = new MutationObserver(() => { if (!document.body.contains(md.el)) { obs.disconnect(); fin([]); } });
      obs.observe(document.body, { childList: true });
    });
  }
  function viewMedia() {
    setTitle('Media library');
    const mb = mediaBrowser();
    setView(h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'Media library'), h('p', null, 'Images and files used across the website. Click a file to edit its details.'))),
      h('div', { class: 'card' }, mb.el));
  }
  async function mediaDetail(m, reload) {
    const alt = h('input', { type: 'text', value: m.alt_text || '', maxlength: 255 });
    const folder = h('input', { type: 'text', value: m.folder || 'general', maxlength: 60 });
    const usage = h('div', { class: 'hint' }, 'Checking where this file is used…');
    const url = location.origin + '/' + m.path;
    api('media.usage', { params: { id: m.id } }).then((d) => {
      usage.replaceChildren(d.used.length ? h('div', { class: 'alert info', style: { margin: 0 } }, h('b', null, 'Used in:'), h('ul', null, d.used.map((u) => h('li', null, u.label + ': ' + u.title))))
        : h('span', null, 'Not used anywhere yet.'));
    }).catch(() => usage.replaceChildren(''));
    const save = btn('Save details', { class: 'btn primary', disabled: !can('media.upload'), onclick: async () => {
      busy(save, true);
      try { await api('media.update', { body: { id: m.id, alt_text: alt.value, folder: folder.value } }); toast('Details saved.'); md.close(); reload(); }
      catch (e) { toast(e.message, 'err'); busy(save, false); }
    } });
    const del = can('media.delete') ? btn('Delete', { class: 'btn danger', onclick: async () => {
      let used = [];
      try { used = (await api('media.usage', { params: { id: m.id } })).used; } catch (e) { return toast(e.message, 'err'); }
      const ok = await confirmBox(used.length
        ? { title: 'This file is in use', danger: true, ok: 'Delete anyway',
          text: `It is used in ${used.length} place${used.length > 1 ? 's' : ''} (${used.map((u) => u.title).join(', ')}). Those places will show no image until you choose another. This cannot be undone.` }
        : { title: 'Delete this file?', danger: true, ok: 'Delete file', text: `“${m.original_name}” will be removed from the server. This cannot be undone.` });
      if (!ok) return;
      try { await api('media.delete', { body: { id: m.id, force: true } }); } catch (e) { return toast(e.message, 'err'); }
      toast('File deleted.'); md.close(); reload();
    } }, 'trash') : null;
    const repInp = h('input', { type: 'file', hidden: true, accept: m.is_image ? 'image/jpeg,image/png,image/webp,image/gif' : 'application/pdf', onchange: async () => {
      const f = repInp.files[0]; if (!f) return;
      if (!(await confirmBox({ title: 'Replace this file everywhere?', text: `“${f.name}” will replace “${m.original_name}” in every place it is used on the website. The old file is deleted.`, ok: 'Replace file' }))) { repInp.value = ''; return; }
      busy(rep, true);
      try {
        const res = await new Promise((resolve, reject) => {
          const x = new XMLHttpRequest(); x.open('POST', API + '?r=media.replace&id=' + m.id); x.setRequestHeader('X-CSRF-Token', S.csrf); x.setRequestHeader('Accept', 'application/json');
          x.onload = () => { let dd = {}; try { dd = JSON.parse(x.responseText); } catch (e) { dd = { error: 'Upload failed.' }; } x.status < 300 ? resolve(dd.item) : reject(new Error(dd.error || 'Upload failed.')); };
          x.onerror = () => reject(new Error('Network error.')); const fd = new FormData(); fd.append('file', f); x.send(fd);
        });
        toast(res.repointed ? `File replaced. ${res.repointed} place${res.repointed === 1 ? ' on the website now uses' : 's on the website now use'} the new one.` : 'File replaced.'); md.close(); reload();
      } catch (e) { toast(e.message, 'err'); busy(rep, false); }
    } });
    const rep = can('media.delete') ? btn(m.is_image ? 'Replace image' : 'Replace file', { class: 'btn', onclick: () => repInp.click() }, 'refresh') : null;
    const md = modal({ title: m.original_name, size: 'lg', body: h('div', { class: 'mdetail' },
      h('div', { class: 'big' }, m.is_image ? h('img', { src: siteUrl(m.path), alt: m.alt_text || '' }) : h('a', { href: siteUrl(m.path), target: '_blank', rel: 'noopener', class: 'btn' }, ic('file'), 'Open file')),
      h('div', null, h('dl', { class: 'kv' }, h('dt', null, 'Type'), h('dd', null, m.mime), h('dt', null, 'Size'), h('dd', null, fileSize(m.size)),
        m.width ? [h('dt', null, 'Dimensions'), h('dd', null, `${m.width} × ${m.height}px`)] : null, h('dt', null, 'Uploaded'), h('dd', null, fmtDate(m.created_at))),
        h('div', { class: 'field' }, h('label', null, 'Address'), h('div', { class: 'slug' }, h('input', { type: 'text', value: url, readonly: true }),
          h('button', { type: 'button', class: 'btn ghost', onclick: () => { navigator.clipboard && navigator.clipboard.writeText(url); toast('Address copied.'); }, html: svg('copy') }))),
        h('div', { class: 'field' }, h('label', null, 'Alt text (describes the image for Google and screen readers)'), alt),
        h('div', { class: 'field' }, h('label', null, 'Folder'), folder), usage)),
    footer: [del, rep, repInp, h('span', { style: { flex: 1 } }), btn('Close', { onclick: () => md.close() }), save] });
  }

  /* ------------------------------------------------------------------ homepage */
  async function viewHomepage(section) {
    setTitle('Homepage');
    const schema = S.me.homepage; const keys = Object.keys(schema);
    section = keys.includes(section) ? section : keys[0];
    let d; try { d = await api('homepage'); } catch (e) { return showError(e); }
    S.options = {};
    const data = (d.sections[section] && d.sections[section].data) || {};
    const W = {}; const fieldsEl = h('div', { class: 'fields' });
    schema[section].fields.forEach((f) => { W[f[0]] = widget(f, data[f[0]]); fieldsEl.append(W[f[0]].el); });
    const saveBtn = btn('Save section', { class: 'btn primary', onclick: async () => {
      const body = {}; for (const [k, w] of Object.entries(W)) { const v = w.get(); if (v !== undefined) body[k] = v; w.error(''); }
      busy(saveBtn, true);
      try { await api('homepage.save', { body: { section, data: body } }); S.dirty = false; toast(`${schema[section].label} saved. The home page is updated.`); }
      catch (e) { toast(e.message, 'err'); if (e.fields) Object.entries(e.fields).forEach(([k, m]) => W[k] && W[k].error(m)); }
      finally { busy(saveBtn, false); }
    } }, 'check');
    const upd = d.sections[section] && d.sections[section].updated_at;
    setView(
      h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'Homepage'), h('p', null, 'Edit the text, images and highlighted content on the home page.')),
        h('div', { class: 'btnrow' }, h('a', { class: 'btn', href: siteUrl('index.html?cms_preview=1'), target: '_blank', rel: 'noopener' }, ic('eye'), 'View home page'))),
      h('div', { class: 'tabs' }, keys.map((k) => h('a', { href: '#/homepage/' + k, class: k === section ? 'on' : '' }, schema[k].label))),
      h('div', { class: 'editor' }, h('div', { class: 'card' }, fieldsEl),
        h('div', { class: 'aside' }, h('div', { class: 'card status-card' }, h('div', { class: 'card-h' }, h('h3', null, schema[section].label)),
          h('div', { class: 'card-b' }, h('p', { class: 'hint', style: { margin: 0 } }, 'Changes go live on the home page as soon as you save.'), saveBtn,
            upd ? h('div', { class: 'meta' }, 'Last saved ' + fmtDate(upd)) : null)))));
    S.dirty = false;
  }

  /* ------------------------------------------------------------------ settings */
  async function viewSettings() {
    setTitle('Settings');
    let d; try { d = await api('settings'); } catch (e) { return showError(e); }
    const groups = {}; const W = {};
    S.me.settings.forEach((s) => { (groups[s.group] = groups[s.group] || []).push(s); });
    const cards = Object.entries(groups).map(([g, list]) => h('div', { class: 'card', style: { marginBottom: '18px' } }, h('div', { class: 'card-h' }, h('h3', null, g)),
      h('div', { class: 'fields' }, list.map((s) => { W[s.key] = widget([s.key, s.label, s.type, s.opts], d.values[s.key]); return W[s.key].el; }))));
    const saveBtn = btn('Save settings', { class: 'btn primary', onclick: async () => {
      const values = {}; for (const [k, w] of Object.entries(W)) { values[k] = w.get(); w.error(''); }
      busy(saveBtn, true);
      try { await api('settings.save', { body: { values } }); S.dirty = false; toast('Settings saved. The whole website now uses them.'); }
      catch (e) { toast(e.message, 'err'); if (e.fields) Object.entries(e.fields).forEach(([k, m]) => W[k] && W[k].error(m)); }
      finally { busy(saveBtn, false); }
    } }, 'check');
    const sys = await systemCard();
    setView(h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'Website settings'), h('p', null, 'Contact details, social links and SEO used across every page.')), saveBtn),
      h('div', { style: { maxWidth: '860px' } }, sys, cards));
    S.dirty = false;
  }

  /* ------------------------------------------------------------------ users */
  async function viewUsers() {
    setTitle('Users');
    let d; try { d = await api('users'); } catch (e) { return showError(e); }
    const roleHelp = { super_admin: 'Everything, including users and settings.', content_manager: 'Create, edit, publish and delete content, media and the homepage.', editor: 'Create and edit drafts and upload media. Cannot publish or delete.' };
    const rows = d.items.map((u) => h('tr', null,
      h('td', null, h('b', null, u.name), h('span', { class: 't-sub' }, u.email)),
      h('td', null, h('span', { class: 'badge role' }, S.me.roles[u.role])),
      h('td', null, h('span', { class: 'badge ' + (u.status === 'active' ? 'published' : 'unpublished') }, cap(u.status))),
      h('td', { class: 'c-hide' }, u.last_login_at ? ago(u.last_login_at) : 'Never'),
      h('td', { class: 'c-act' }, h('div', { class: 'row-act' },
        btn('Edit', { class: 'btn sm', onclick: () => userForm(u) }, 'edit'),
        +u.id !== +S.me.user.id ? btn('', { class: 'btn sm icon danger', 'aria-label': 'Delete user', onclick: async () => {
          if (!(await confirmBox({ title: 'Delete this user?', text: `${u.name} (${u.email}) will no longer be able to sign in. Their past activity stays in the log.`, ok: 'Delete user', danger: true }))) return;
          try { await api('users.delete', { body: { id: u.id } }); toast('User deleted.'); viewUsers(); } catch (e) { toast(e.message, 'err'); }
        } }, 'trash') : null))));
    const table = h('table', { class: 'tbl resp' },
      h('thead', null, h('tr', null, h('th', null, 'Name'), h('th', null, 'Role'), h('th', null, 'Status'), h('th', { class: 'c-hide' }, 'Last sign-in'), h('th', null, ''))),
      h('tbody', null, rows));
    const roles = h('div', { class: 'card', style: { marginTop: '18px' } }, h('div', { class: 'card-h' }, h('h3', null, 'What each role can do')),
      h('ul', { class: 'feed' }, Object.entries(S.me.roles).map(([k, l]) => h('li', null, h('span', { class: 'dot' }, ic('users')), h('div', null, h('b', null, l), h('small', null, roleHelp[k]))))));
    setView(
      h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'Users'), h('p', null, 'People who can sign in to this dashboard.')), btn('New user', { class: 'btn primary', onclick: () => userForm({}) }, 'plus')),
      h('div', { class: 'card' }, h('div', { style: { overflowX: 'auto' } }, table)), roles);
    function userForm(u) {
      const W = {
        name: widget(['name', 'Name', 'text', { required: true, max: 120 }], u.name), email: widget(['email', 'Email', 'email', { required: true, max: 190 }], u.email),
        role: widget(['role', 'Role', 'select', { required: true, options: Object.keys(S.me.roles) }], u.role || 'editor'),
        status: widget(['status', 'Status', 'select', { required: true, options: ['active', 'disabled'] }], u.status || 'active'),
        password: widget(['password', u.id ? 'New password (leave empty to keep)' : 'Password', 'text', { required: !u.id, max: 200, help: 'At least 10 characters, with letters and numbers.' }], ''),
      };
      W.role.el.querySelectorAll('option').forEach((o) => { o.textContent = S.me.roles[o.value] || o.value; });
      W.password.el.querySelector('input').type = 'password'; W.password.el.querySelector('input').autocomplete = 'new-password';
      const save = btn(u.id ? 'Save user' : 'Create user', { class: 'btn primary', onclick: async () => {
        const body = { id: u.id || 0 }; Object.entries(W).forEach(([k, w]) => { body[k] = w.get(); w.error(''); });
        busy(save, true);
        try { await api('users.save', { body }); toast(u.id ? 'User updated.' : 'User created. Share the password with them privately.'); md.close(); viewUsers(); }
        catch (e) { toast(e.message, 'err'); if (e.fields) Object.entries(e.fields).forEach(([k, m]) => W[k] && W[k].error(m)); busy(save, false); }
      } });
      const md = modal({ title: u.id ? 'Edit user' : 'New user', body: h('div', null, Object.values(W).map((w) => w.el)), footer: [btn('Cancel', { onclick: () => md.close() }), save] });
    }
  }

  /* ------------------------------------------------------------------ activity */
  async function viewActivity(page = 1, module = '') {
    setTitle('Activity log');
    let d; try { d = await api('activity', { params: { page, module } }); } catch (e) { return showError(e); }
    const mods = ['', ...Object.keys(S.me.modules), 'media', 'homepage', 'settings', 'users', 'auth'];
    const sel = h('select', { 'aria-label': 'Filter by section', style: { width: 'auto' }, onchange: () => viewActivity(1, sel.value) }, mods.map((m) => h('option', { value: m, selected: m === module }, m ? labelFor(m) : 'All sections')));
    const pages = Math.max(1, Math.ceil(d.total / d.per));
    setView(h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'Activity log'), h('p', null, 'Who changed what, and when.')), sel),
      h('div', { class: 'card' }, d.items.length ? h('div', { style: { overflowX: 'auto' } }, h('table', { class: 'tbl resp' },
        h('thead', null, h('tr', null, h('th', null, 'When'), h('th', null, 'Who'), h('th', null, 'What'), h('th', { class: 'c-hide' }, 'IP address'))),
        h('tbody', null, d.items.map((a) => h('tr', null, h('td', { style: { whiteSpace: 'nowrap', fontSize: '13.5px' } }, fmtDate(a.created_at)), h('td', null, h('b', null, a.admin_name)),
          h('td', null, cap(a.action), ' · ', labelFor(a.module), a.item_title ? h('span', { class: 't-sub' }, a.item_title) : null), h('td', { class: 'c-hide muted' }, a.ip)))))) : h('div', { class: 'empty' }, 'No activity recorded.'),
        h('div', { class: 'pager' }, h('span', null, d.total + ' entries'), h('div', null,
          btn('', { class: 'btn sm icon', 'aria-label': 'Previous page', disabled: page <= 1, onclick: () => viewActivity(page - 1, module) }, 'left'),
          h('span', { style: { alignSelf: 'center', padding: '0 6px' } }, `Page ${page} of ${pages}`),
          btn('', { class: 'btn sm icon', 'aria-label': 'Next page', disabled: page >= pages, onclick: () => viewActivity(page + 1, module) }, 'right')))));
  }

  /* ------------------------------------------------------------------ profile */
  function viewProfile() {
    setTitle('My profile');
    const u = S.me.user;
    const name = widget(['name', 'Name', 'text', { required: true, max: 120 }], u.name);
    const saveName = btn('Save name', { class: 'btn primary', onclick: async () => {
      busy(saveName, true);
      try { const me = await api('profile.save', { body: { name: name.get() } }); setMe(me); toast('Name updated.'); layout(); route(); }
      catch (e) { toast(e.message, 'err'); busy(saveName, false); }
    } });
    const cur = widget(['current', 'Current password', 'text', { required: true }], '');
    const nw = widget(['new', 'New password', 'text', { required: true, help: 'At least 10 characters, with letters and numbers.' }], '');
    const nw2 = widget(['new2', 'Repeat new password', 'text', { required: true }], '');
    [cur, nw, nw2].forEach((w) => { const i = w.el.querySelector('input'); i.type = 'password'; i.autocomplete = w === cur ? 'current-password' : 'new-password'; });
    const savePw = btn('Change password', { class: 'btn primary', onclick: async () => {
      [cur, nw, nw2].forEach((w) => w.error(''));
      if (nw.get() !== nw2.get()) return nw2.error('The two new passwords do not match.');
      busy(savePw, true);
      try { await api('profile.password', { body: { current: cur.get(), new: nw.get() } }); toast('Password changed.'); [cur, nw, nw2].forEach((w) => { w.el.querySelector('input').value = ''; }); }
      catch (e) { toast(e.message, 'err'); if (e.fields) { if (e.fields.current) cur.error(e.fields.current); if (e.fields.password) nw.error(e.fields.password); } }
      finally { busy(savePw, false); }
    } });
    setView(h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'My profile'), h('p', null, u.email + ' · ' + S.me.roles[u.role]))),
      h('div', { class: 'grid2', style: { maxWidth: '980px' } },
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', null, 'Your details')), h('div', { class: 'fields' }, name.el, h('div', { class: 'field' }, saveName))),
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', null, 'Password')), h('div', { class: 'fields' }, cur.el, nw.el, nw2.el, h('div', { class: 'field' }, savePw)))));
  }


  /* ------------------------------------------------------------------ enquiries */
  const ENQ_LABEL = { new: 'New', contacted: 'Contacted', closed: 'Closed', spam: 'Spam' };
  const TYPE_LABEL = { business: 'Business', student: 'Student', estimate: 'Estimate' };
  const waLink = (phone, name) => 'https://wa.me/' + String(phone || '').replace(/\D/g, '').replace(/^(\d{10})$/, '91$1') + '?text=' + encodeURIComponent(`Hi ${name || ''}, this is MR Coders Hub. Thanks for your enquiry.`);
  function enqBadge(s) { return h('span', { class: 'badge ' + ({ new: 'scheduled', contacted: 'unpublished', closed: 'published', spam: 'draft' })[s] }, ENQ_LABEL[s] || s); }
  async function refreshEnqCount() {
    try { const me = await api('me'); S.me.new_enquiries = me.new_enquiries; const b = $('#nav-inbox'); if (b) { b.textContent = me.new_enquiries; b.hidden = !me.new_enquiries; } } catch (e) { /* ignore */ }
  }
  async function viewEnquiries() {
    setTitle('Enquiries');
    const st = S.list.__enq = S.list.__enq || { q: '', status: '', type: '', page: 1 };
    const wrap = h('div'); const tabs = h('div', { class: 'tabs', role: 'tablist' });
    const search = h('input', { type: 'search', placeholder: 'Search name, phone, email or message…', value: st.q, 'aria-label': 'Search enquiries' });
    const typeSel = h('select', { 'aria-label': 'Type', onchange: () => { st.type = typeSel.value; st.page = 1; load(); } },
      h('option', { value: '' }, 'All types'), Object.entries(TYPE_LABEL).map(([v, l]) => h('option', { value: v, selected: st.type === v }, l)));
    const exportBtn = h('a', { class: 'btn', href: '#', onclick: (e) => { e.preventDefault(); location.href = API + '?' + new URLSearchParams({ r: 'enquiries.export', status: st.status, type: st.type, q: st.q }); } }, ic('download'), 'Export CSV');
    async function load() {
      wrap.replaceChildren(h('div', { class: 'loading', style: { minHeight: '200px' } }, h('span', { class: 'spin' })));
      let d;
      try { d = await api('enquiries', { params: { q: st.q, status: st.status, type: st.type, page: st.page } }); } catch (e) { wrap.replaceChildren(h('div', { class: 'empty' }, e.message)); return; }
      const all = d.counts.new + d.counts.contacted + d.counts.closed;
      tabs.replaceChildren(...[['', 'All', all], ['new', 'New', d.counts.new], ['contacted', 'Contacted', d.counts.contacted], ['closed', 'Closed', d.counts.closed], ['spam', 'Spam', d.counts.spam]]
        .map(([v, l, n]) => h('button', { class: st.status === v ? 'on' : '', role: 'tab', 'aria-selected': String(st.status === v), onclick: () => { st.status = v; st.page = 1; load(); } }, l, h('span', { class: 'n' }, n))));
      if (!d.items.length) {
        wrap.replaceChildren(h('div', { class: 'empty' }, ic('inbox'), h('h3', null, st.q || st.status || st.type ? 'No matches' : 'No enquiries yet'),
          h('p', null, st.q || st.status || st.type ? 'Try a different search or filter.' : 'When someone sends a form on the website (contact, quote, internship, careers or pricing estimate), it appears here.')));
        return;
      }
      const rows = d.items.map((it) => h('tr', { class: it.status === 'new' ? 'unread' : '' },
        h('td', null, h('a', { class: 't-title', href: '#', onclick: (e) => { e.preventDefault(); enquiryDetail(it, load); } }, it.name || '(no name)'), h('span', { class: 't-sub' }, [it.phone, it.email].filter(Boolean).join(' · '))),
        h('td', { class: 'c-hide' }, h('span', { class: 'badge role' }, TYPE_LABEL[it.type] || it.type), h('span', { class: 't-sub' }, it.page || '')),
        h('td', null, enqBadge(it.status)),
        h('td', { style: { whiteSpace: 'nowrap', fontSize: '13.5px', color: 'var(--mut)' } }, ago(it.created_at)),
        h('td', { class: 'c-act' }, h('div', { class: 'row-act' },
          btn('Open', { class: 'btn sm', onclick: () => enquiryDetail(it, load) }, 'eye'),
          it.phone ? h('a', { class: 'btn sm icon', href: waLink(it.phone, it.name), target: '_blank', rel: 'noopener', title: 'Reply on WhatsApp', 'aria-label': 'Reply on WhatsApp' }, ic('phone')) : null))));
      const pages = Math.max(1, Math.ceil(d.total / d.per));
      wrap.replaceChildren(h('div', { style: { overflowX: 'auto' } }, h('table', { class: 'tbl resp' },
        h('thead', null, h('tr', null, h('th', null, 'From'), h('th', { class: 'c-hide' }, 'Form'), h('th', null, 'Status'), h('th', null, 'Received'), h('th', null, h('span', { class: 'sr' }, 'Actions')))), h('tbody', null, rows))),
        h('div', { class: 'pager' }, h('span', null, `${d.total} enquir${d.total === 1 ? 'y' : 'ies'}`), h('div', null,
          btn('', { class: 'btn sm icon', 'aria-label': 'Previous page', disabled: d.page <= 1, onclick: () => { st.page--; load(); } }, 'left'),
          h('span', { style: { alignSelf: 'center', padding: '0 6px' } }, `Page ${d.page} of ${pages}`),
          btn('', { class: 'btn sm icon', 'aria-label': 'Next page', disabled: d.page >= pages, onclick: () => { st.page++; load(); } }, 'right'))));
    }
    search.addEventListener('input', debounce(() => { st.q = search.value.trim(); st.page = 1; load(); }, 300));
    setView(h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'Enquiries'), h('p', null, 'Every form sent from the website, newest first. Open one to call, WhatsApp or email the person, add notes and set its status.')), exportBtn),
      tabs, h('div', { class: 'card' }, h('div', { class: 'toolbar' }, h('div', { class: 'search' }, ic('search'), search), typeSel), wrap));
    load();
  }
  function enquiryDetail(it, reload) {
    let status = it.status;
    const seg = h('div', { class: 'seg', style: { gridTemplateColumns: 'repeat(4,1fr)' }, role: 'radiogroup', 'aria-label': 'Status' }, Object.entries(ENQ_LABEL).map(([v, l]) =>
      h('button', { type: 'button', role: 'radio', 'data-s': v, class: v === status ? 'on' : '', onclick: () => { status = v; seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.s === v)); } }, l)));
    const notes = h('textarea', { rows: 3, placeholder: 'e.g. Called on Monday, sending quote by Friday' }); notes.value = it.notes || '';
    const save = btn('Save', { class: 'btn primary', onclick: async () => {
      busy(save, true);
      try { await api('enquiries.update', { params: { id: it.id }, body: { status, notes: notes.value } }); toast('Enquiry updated.'); md.close(); reload(); refreshEnqCount(); }
      catch (e) { toast(e.message, 'err'); busy(save, false); }
    } }, 'check');
    const del = btn('Delete', { class: 'btn danger', onclick: async () => {
      if (!(await confirmBox({ title: 'Delete this enquiry?', text: `The enquiry from ${it.name || it.phone || 'this person'} will be removed permanently. This cannot be undone.`, ok: 'Delete enquiry', danger: true }))) return;
      try { await api('enquiries.delete', { params: { id: it.id }, body: {} }); toast('Enquiry deleted.'); md.close(); reload(); refreshEnqCount(); } catch (e) { toast(e.message, 'err'); }
    } }, 'trash');
    const md = modal({ title: it.name || 'Enquiry', size: 'lg', body: h('div', { class: 'mdetail' },
      h('div', null, h('div', { class: 'enq-msg' }, (it.message || []).map((l) => { const m = l.match(/^([^:]{1,60}):\s*(.*)$/); return m ? h('div', null, h('b', null, m[1]), h('span', null, m[2])) : h('p', null, l); }))),
      h('div', null,
        h('dl', { class: 'kv' }, h('dt', null, 'Received'), h('dd', null, fmtDate(it.created_at)), h('dt', null, 'Form'), h('dd', null, (TYPE_LABEL[it.type] || it.type) + (it.page ? ' · ' + it.page : '')),
          it.phone ? [h('dt', null, 'Phone'), h('dd', null, it.phone)] : null, it.email ? [h('dt', null, 'Email'), h('dd', null, it.email)] : null),
        h('div', { class: 'btnrow', style: { marginBottom: '16px' } },
          it.phone ? h('a', { class: 'btn blue', href: waLink(it.phone, it.name), target: '_blank', rel: 'noopener' }, 'WhatsApp') : null,
          it.phone ? h('a', { class: 'btn', href: 'tel:' + it.phone.replace(/[^\d+]/g, '') }, ic('phone'), 'Call') : null,
          it.email ? h('a', { class: 'btn', href: 'mailto:' + it.email + '?subject=' + encodeURIComponent('Your enquiry to MR Coders Hub') }, ic('mail'), 'Email') : null),
        h('div', { class: 'field' }, h('div', { class: 'lbl' }, 'Status'), seg),
        h('div', { class: 'field' }, h('label', null, 'Private notes (only admins see these)'), notes))),
      footer: [del, h('span', { style: { flex: 1 } }), btn('Close', { onclick: () => md.close() }), save] });
    if (it.status === 'new') { status = 'contacted'; }   // opening a new enquiry suggests "Contacted"; saved only when you press Save
    seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.s === status));
  }

  /* ------------------------------------------------------------------ page SEO */
  async function viewSeo() {
    setTitle('Page SEO');
    let d; try { d = await api('seo'); } catch (e) { return showError(e); }
    const rows = d.pages.map((p) => {
      const o = d.overrides[p.path] || {};
      const title = o.title || p.default_title, desc = o.description || p.default_description;
      return h('tr', null,
        h('td', null, h('a', { class: 't-title', href: '#', onclick: (e) => { e.preventDefault(); seoForm(p, o); } }, p.heading || p.path), h('span', { class: 't-sub' }, '/' + (p.path === 'index.html' ? '' : p.path))),
        h('td', { class: 'c-hide' }, h('div', { class: 'serp sm' }, h('b', null, title), h('span', null, desc))),
        h('td', null, o.noindex ? h('span', { class: 'badge unpublished' }, 'Hidden') : (o.title || o.description || o.og_image) ? h('span', { class: 'badge published' }, 'Custom') : h('span', { class: 'badge draft' }, 'Default')),
        h('td', { class: 'c-act' }, h('div', { class: 'row-act' }, btn('Edit SEO', { class: 'btn sm', onclick: () => seoForm(p, o) }, 'edit'))));
    });
    setView(h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'Page SEO'), h('p', null, 'How each main page appears on Google and when shared on WhatsApp or social media. Services and blog posts have their own SEO fields inside their editors.'))),
      h('div', { class: 'card' }, h('div', { style: { overflowX: 'auto' } }, h('table', { class: 'tbl resp' },
        h('thead', null, h('tr', null, h('th', null, 'Page'), h('th', { class: 'c-hide' }, 'Google preview'), h('th', null, 'Status'), h('th', null, h('span', { class: 'sr' }, 'Actions')))), h('tbody', null, rows)))),
      h('div', { class: 'alert info', style: { marginTop: '18px' } }, 'Tips: keep titles under 60 characters and descriptions under 160. Put the main service and “Chennai” near the start. Changes go live immediately and Google picks them up on its next visit.'));
  }
  function seoForm(p, o) {
    const W = {
      title: widget(['title', 'SEO title', 'text', { max: 70, help: 'Leave empty to keep: ' + p.default_title }], o.title || ''),
      description: widget(['description', 'Meta description', 'textarea', { max: 320, help: 'Leave empty to keep the current description.' }], o.description || ''),
      og_image: widget(['og_image', 'Share image (WhatsApp, Facebook, LinkedIn)', 'image', { help: 'Best size 1200 × 630. Leave empty to keep the branded image.' }], o.og_image || ''),
      noindex: widget(['noindex', 'Hide this page from Google', 'bool', { help: 'Only for pages you do not want in search results. The home page cannot be hidden.' }], o.noindex || 0),
    };
    const prev = h('div', { class: 'serp' });
    const paint = () => { const t = W.title.get() || p.default_title, de = W.description.get() || p.default_description;
      prev.replaceChildren(h('small', null, p.url.replace(/^https?:\/\//, '')), h('b', null, t.length > 62 ? t.slice(0, 60) + '…' : t), h('span', null, de.length > 162 ? de.slice(0, 160) + '…' : de)); };
    [W.title, W.description].forEach((w) => w.el.addEventListener('input', paint)); paint();
    const save = btn('Save SEO', { class: 'btn primary', onclick: async () => {
      const body = { path: p.path }; Object.entries(W).forEach(([k, w]) => { body[k] = w.get(); w.error(''); });
      busy(save, true);
      try { await api('seo.save', { body }); toast('SEO saved. The page now uses it.'); md.close(); viewSeo(); }
      catch (e) { toast(e.message, 'err'); if (e.fields) Object.entries(e.fields).forEach(([k, m]) => W[k] && W[k].error(m)); busy(save, false); }
    } }, 'check');
    const md = modal({ title: 'SEO: ' + (p.heading || p.path), size: 'lg', body: h('div', null, h('div', { class: 'field' }, h('div', { class: 'lbl' }, 'Google preview'), prev), Object.values(W).map((w) => w.el)),
      footer: [h('a', { class: 'btn ghost', href: siteUrl(p.path === 'index.html' ? '' : p.path), target: '_blank', rel: 'noopener' }, ic('ext'), 'Open page'), h('span', { style: { flex: 1 } }), btn('Cancel', { onclick: () => md.close() }), save] });
  }

  /* ------------------------------------------------------------------ system status (inside settings) */
  async function systemCard() {
    const box = h('div', { class: 'card', style: { marginBottom: '18px' } }, h('div', { class: 'card-h' }, h('h3', null, 'System status'),
      btn('Check again', { class: 'btn sm', onclick: () => fill() }, 'refresh')), h('div', { class: 'card-b' }, h('span', { class: 'spin' })));
    async function fill() {
      const b = box.lastChild; b.replaceChildren(h('span', { class: 'spin' }));
      try {
        const d = await api('system');
        b.replaceChildren(h('ul', { class: 'checks sys' }, d.checks.map((c) => h('li', { class: c.level === 'ok' ? 'ok' : c.level === 'warn' ? 'warn' : 'bad' }, h('b', null, c.label), h('span', null, c.detail)))));
      } catch (e) { b.replaceChildren(h('p', { class: 'muted' }, e.message)); }
    }
    fill(); return box;
  }

  /* ------------------------------------------------------------------ what assets/themes.js needs from here */
  const KIT = { h, ic, svg, btn, api, toast, modal, confirmBox, busy, badge, fmtDate, setTitle, setView, showError, imageWidget, siteUrl, state: S, reload: () => route(),
    dirty: (v = true) => { S.dirty = v; }, setHash: (x) => { lastHash = x; history.replaceState(null, '', x); } };

  /* ------------------------------------------------------------------ help & guide */
  const GUIDE = [
    ['start', 'Signing in and finding your way', [
      'Go to mrcodershub.com/admin and sign in with your email and password. After 5 wrong passwords the account waits 15 minutes.',
      'The left menu has everything: Dashboard and Enquiries at the top, your content (Projects, Services, Blogs, Courses, Clients, Testimonials) in the middle, and Homepage, Media, Page SEO and Settings below.',
      'On a phone, tap the menu button at the top left to open the menu.',
      'Every item has a status: Draft (only you see it), Published (live on the website) or Unpublished (taken down, but kept).',
      'Sign out from your name at the top right. You are signed out automatically after 2 hours without activity.']],
    ['projects', 'Add or update a project (Portfolio)', [
      'Open Projects → New project.',
      'Fill in the name, category (for example “Education · Website”), client name and description.',
      'Thumbnail image: click Choose image, then drop a screenshot into the upload box or pick one from the library. Best size 1280 × 800.',
      'Optional: add gallery images (visitors open them in a pop-up), technologies and the website address.',
      'Turn on “Featured on the home page” to show it in Recent work on the home page.',
      'Choose Published on the right and press Create. It appears on the Portfolio page immediately.',
      'To change one later, click its name in the Projects list, edit and press Save changes. To take it down, press Unpublish in the list.']],
    ['blogs', 'Write and publish a blog post', [
      'Open Blogs → New blog post. Type the title; the page address fills itself in.',
      'Write a short summary (shown on the blog list) and the article. Use the toolbar for headings, bold, lists, links, quotes and images.',
      'Add a featured image and a few tags.',
      'Press “Save & preview” to check the post on the real website while it is still a draft.',
      'When it is ready, choose Published and save. Pick a future Publishing date to schedule it instead.',
      'Fill in SEO title and Meta description at the bottom of the form for better Google results.']],
    ['services', 'Manage services', [
      'Open Services. Click a service to edit its text, key facts, features (What you get), FAQ and quote form options.',
      'New service: press New service, choose Build or Grow and an icon, and fill in the headline and intro. It gets its own page at /its-address.html and appears in the menu, footer and Services page automatically.',
      'Use Reorder to change the order of services everywhere on the website.',
      'Unpublishing a service removes its page, menu link and card.']],
    ['homepage', 'Change the home page', [
      'Open Homepage. Each tab is one part of the home page: Hero, Who we are, Services section, Featured projects, Testimonials, FAQ and Closing call to action.',
      'Hero: change the heading, description, buttons and the three rotating slides (word, image, caption and badge).',
      'Services section: pick which services show and in what order. The first card is the large one.',
      'Press Save section. The home page updates immediately.']],
    ['themes', 'Festival and seasonal themes', [
      'Open Themes. The card at the top shows what visitors see now: the default website or a theme.',
      'New theme: pick a ready-made starting point (Christmas, Pongal, Diwali, Eid, a business promotion…) or a blank one, then change colours, banner, buttons, decorations, animations and messages. The preview on the right follows every change. Switch it between desktop, tablet and mobile.',
      'To schedule, open “Details & dates”, choose Scheduled and set the start and end. The theme switches itself on and off at those times (India time).',
      'To go live straight away, press Activate on its card. Only one theme shows at a time; an activated theme comes before scheduled ones.',
      'Restore default website brings back the normal look at once. Your themes stay saved.',
      'To reuse a theme next year, press Duplicate or simply set new dates.']],
    ['images', 'Upload and replace images', [
      'Open Media library and drop files onto the upload box (JPG, PNG, WebP, GIF or PDF, up to 8 MB). You see a preview of each image while it uploads.',
      'Images are resized and converted to WebP automatically so pages stay fast.',
      'Click an image to edit its alt text (describe what is in the picture) and folder.',
      'To swap a picture everywhere it is used, open it and press Replace image. Every project, service, blog post and homepage section using it switches to the new one.',
      'Before deleting, the library shows where a file is used so you do not remove a live image by mistake.']],
    ['enquiries', 'Handle enquiries', [
      'Every form sent on the website lands in Enquiries: contact and quote forms, internship and careers applications, student project requests and pricing estimates.',
      'The number next to Enquiries in the menu shows how many are new.',
      'Open one to see all details. Use the WhatsApp, Call or Email buttons to reply, add private notes, and set the status to Contacted, Closed or Spam. Press Save.',
      'Use Export CSV to download them into Excel or Google Sheets.']],
    ['seo', 'Update SEO (Google)', [
      'Main pages (Home, About, Contact…): open Page SEO, press Edit SEO next to a page and change its title, description and share image. The preview shows how it may look on Google.',
      'Services and blog posts: use the SEO title and Meta description fields at the bottom of their editors.',
      'The sitemap (mrcodershub.com/sitemap.xml) updates itself whenever you publish or unpublish.']],
    ['settings', 'Website settings', [
      'Open Settings to change phone numbers, WhatsApp number, emails, address, map link and social media links. Every page, button and form uses them.',
      'SEO section: paste your Google Analytics 4 ID and Meta pixel ID to switch tracking on, and the Search Console file name to verify the site.',
      'System status at the top of Settings shows whether the server is set up correctly.',
      'Users (Super Admin only): add team members as Content Manager (publishes content) or Editor (writes drafts only).']],
  ];
  function viewHelp(sec) {
    setTitle('Help & guide');
    const cards = GUIDE.map(([id, title, steps]) => h('div', { class: 'card guide', id: 'g-' + id }, h('div', { class: 'card-h' }, h('h3', null, title)),
      h('ol', { class: 'steps' }, steps.map((s) => h('li', null, s)))));
    setView(h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'Help & guide'), h('p', null, 'Short, step-by-step instructions for everyday tasks.'))),
      h('div', { class: 'guide-nav' }, GUIDE.map(([id, title]) => h('a', { href: '#/help/' + id, class: 'btn sm' + (sec === id ? ' blue' : '') }, title))),
      h('div', { class: 'guide-grid' }, cards));
    if (sec) setTimeout(() => { const el = document.getElementById('g-' + sec); el && el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
  }

  boot();
})();
