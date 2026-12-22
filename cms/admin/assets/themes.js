/* MR Coders Hub CMS — Theme Manager screens. admin.js calls MRCHThemes.view() for #/themes. */
window.MRCHThemes = (() => {
  'use strict';
  let K, h, META = null;
  const STATE = { live: ['published', 'Live now'], scheduled: ['scheduled', 'Scheduled'], ended: ['draft', 'Ended'], waiting: ['unpublished', 'Waiting'], off: ['draft', 'Off'] };
  const DEVICES = { desktop: [1440, 'Desktop'], tablet: [820, 'Tablet'], mobile: [390, 'Mobile'] };
  const date = (s) => K.fmtDate(s);
  const meta = async () => META || (META = await K.api('themes.meta'));
  const stateBadge = (s) => h('span', { class: 'badge ' + STATE[s][0] }, STATE[s][1]);
  const swatch = (sw, thumb) => h('div', { class: 'tm-pic', style: { background: sw.bg } }, thumb ? h('img', { src: K.siteUrl(thumb), alt: '' }) : sw.fig ? h('span', { class: 'tm-fig', html: sw.fig }) : null,
    h('span', { class: 'tm-dots' }, sw.colors.map((c) => h('i', { style: { background: c } }))));

  function view(parts, kit) {
    K = kit; h = K.h;
    if (parts[0] === 'new') return editor(0, parts[1]);
    if (parts[0]) return editor(parseInt(parts[0], 10));
    return list();
  }

  /* ------------------------------------------------------------------ list */
  function when(t) {
    if (t.state === 'waiting') return 'On, but another theme is showing first';
    if (t.state === 'live') return t.ends_at ? 'Until ' + date(t.ends_at) : 'Until you turn it off';
    if (t.mode === 'scheduled' || t.state === 'ended') return (t.starts_at ? date(t.starts_at) + ' to ' : 'Until ') + date(t.ends_at);
    return t.starts_at && t.ends_at ? 'Suggested: ' + date(t.starts_at) + ' to ' + date(t.ends_at) : 'No dates set';
  }
  async function list() {
    K.setTitle('Themes');
    let d; try { d = await K.api('themes'); } catch (e) { return K.showError(e); }
    paint(d);
  }
  function paint(d) {
    const live = d.items.find((t) => t.id === d.live);
    const next = d.items.filter((t) => t.state === 'scheduled').sort((a, b) => a.starts_at < b.starts_at ? -1 : 1)[0];
    const mode = async (t, m, b) => {
      if (m === 'on' && live && live.id !== t.id && !(await K.confirmBox({ title: 'Switch themes?', text: `“${live.name}” is live now. “${t.name}” will replace it for all visitors.`, ok: 'Switch' }))) return;
      K.busy(b, true);
      try { await K.api('themes.mode', { params: { id: t.id }, body: { mode: m } }); K.toast(m === 'on' ? `“${t.name}” is live on the website.` : `“${t.name}” is off.`); list(); }
      catch (e) { K.toast(e.message, 'err'); K.busy(b, false); }
    };
    const restore = K.btn('Restore default website', { class: 'btn', disabled: !live, onclick: async () => {
      if (!(await K.confirmBox({ title: 'Restore the default website?', text: 'Visitors will see the normal website straight away. Your themes stay saved, and themes scheduled for later keep their dates.', ok: 'Restore default' }))) return;
      K.busy(restore, true);
      try { const r = await K.api('themes.restore', { body: {} }); K.toast('The default website is back.'); paint(r); } catch (e) { K.toast(e.message, 'err'); K.busy(restore, false); }
    } }, 'refresh');
    const card = (t) => {
      const on = t.mode !== 'off' && t.state !== 'ended';
      const b = K.btn(on ? 'Deactivate' : 'Activate now', { class: 'btn sm ' + (on ? '' : 'primary'), onclick: () => mode(t, on ? 'off' : 'on', b) });
      return h('article', { class: 'card tm-card' + (t.state === 'live' ? ' live' : '') },
        h('a', { href: '#/themes/' + t.id, 'aria-label': 'Edit ' + t.name }, swatch(t.swatch, t.thumbnail)),
        h('div', { class: 'tm-body' }, h('div', { class: 'tm-top' }, h('a', { class: 't-title', href: '#/themes/' + t.id }, t.name), stateBadge(t.state)),
          h('p', { class: 'tm-when' }, when(t)), t.description ? h('p', { class: 'tm-desc' }, t.description) : null,
          h('div', { class: 'tm-act' }, b, h('a', { class: 'btn sm', href: '#/themes/' + t.id }, K.ic('edit'), 'Edit'),
            h('a', { class: 'btn sm icon', href: '../?theme_preview=' + t.id, target: '_blank', rel: 'opener', title: 'Preview', 'aria-label': 'Preview ' + t.name }, K.ic('eye')),
            K.btn('', { class: 'btn sm icon', title: 'Duplicate', 'aria-label': 'Duplicate ' + t.name, onclick: async () => { try { const r = await K.api('themes.duplicate', { params: { id: t.id }, body: {} }); K.toast('Copied. The copy is off.'); location.hash = '#/themes/' + r.item.id; } catch (e) { K.toast(e.message, 'err'); } } }, 'copy'),
            K.btn('', { class: 'btn sm icon danger', title: 'Delete', 'aria-label': 'Delete ' + t.name, onclick: async () => {
              if (!(await K.confirmBox({ title: 'Delete this theme?', text: `“${t.name}” will be removed for good.` + (t.state === 'live' ? ' It is live now, so the website changes straight away.' : ''), ok: 'Delete', danger: true }))) return;
              try { paint(await K.api('themes.delete', { params: { id: t.id }, body: {} })); K.toast('Theme deleted.'); } catch (e) { K.toast(e.message, 'err'); }
            } }, 'trash'))));
    };
    K.setView(
      h('div', { class: 'page-head' }, h('div', null, h('h2', null, 'Themes'), h('p', null, 'Change how the website looks for festivals, seasons and promotions. Pages, content and forms stay the same.')),
        h('div', { class: 'btnrow' }, h('button', { type: 'button', class: 'btn primary', onclick: chooser }, K.ic('plus'), 'New theme'))),
      h('div', { class: 'card tm-now' + (live ? ' on' : '') }, live ? swatch(live.swatch, live.thumbnail) : h('div', { class: 'tm-pic def' }, h('img', { src: '../assets/logo-mark.webp', alt: '' })),
        h('div', null, h('small', null, 'Visitors see now'), h('b', null, live ? live.name : 'Default website'),
          h('span', null, live ? when(live) : next ? `Next: “${next.name}” starts ${date(next.starts_at)}` : 'No theme is active or scheduled.')), restore),
      d.items.length ? h('div', { class: 'tm-grid' }, d.items.map(card)) : h('div', { class: 'card empty' }, h('h3', null, 'No themes yet'), h('p', null, 'Start from a ready-made festival design or a blank theme.'), h('button', { type: 'button', class: 'btn primary', onclick: chooser }, 'New theme')));
  }
  async function chooser() {
    let m; try { m = await meta(); } catch (e) { return K.toast(e.message, 'err'); }
    const md = K.modal({ title: 'Choose a starting point', size: 'lg', body: h('div', { class: 'tm-pre' }, m.presets.map((p) => h('button', { type: 'button', onclick: () => { md.close(); location.hash = '#/themes/new/' + p.key; } }, swatch(p.swatch), h('b', null, p.name), h('small', null, p.description)))) });
  }

  /* ------------------------------------------------------------------ setting controls */
  function control(f, value, changed) {
    const [key, label, type, o] = f; const id = 't_' + key;
    let ctrl, get, wrapLabel = true;
    if (type === 'color') {
      const hex = h('input', { type: 'text', id, value: value || '', placeholder: 'Site default', maxlength: 7, spellcheck: 'false', autocomplete: 'off' });
      const pick = h('input', { type: 'color', value: value || '#ffffff', 'aria-label': label + ' picker' });
      const clr = K.btn('', { class: 'btn sm icon ghost', 'aria-label': 'Clear ' + label, title: 'Use the site default', onclick: () => { hex.value = ''; sync(); changed(); } }, 'x');
      const box = h('div', { class: 'tm-col' }, h('span', { class: 'tm-sw' }, pick), hex, clr);
      const norm = () => { let v = hex.value.trim().toLowerCase(); if (v && v[0] !== '#') v = '#' + v; if (/^#[0-9a-f]{3}$/.test(v)) v = '#' + [...v.slice(1)].map((c) => c + c).join(''); return v; };
      const sync = () => { const v = norm(); const ok = /^#[0-9a-f]{6}$/.test(v); if (ok) pick.value = v; box.classList.toggle('none', !ok); clr.hidden = !hex.value; };
      pick.addEventListener('input', () => { hex.value = pick.value; sync(); changed(); });
      hex.addEventListener('input', () => { sync(); if (!hex.value || /^#[0-9a-f]{6}$/.test(norm())) changed(); });
      sync(); ctrl = box; get = norm;
    } else if (type === 'bool') {
      const cb = h('input', { type: 'checkbox', id, checked: !!value, onchange: changed }); ctrl = h('label', { class: 'switch' }, cb, h('span', null, label)); get = () => cb.checked ? 1 : 0; wrapLabel = false;
    } else if (type === 'range') {
      const out = h('output', null, value + o.unit); const r = h('input', { type: 'range', id, min: o.min, max: o.max, step: o.step, oninput: () => { out.textContent = r.value + o.unit; changed(); } }); r.value = value; out.textContent = value + o.unit;
      ctrl = h('div', { class: 'tm-range' }, r, out); get = () => +r.value;
    } else if (type === 'choice') {
      const s = h('select', { id, onchange: changed }, o.options.map(([v, l]) => h('option', { value: v, selected: v === value }, l))); ctrl = s; get = () => s.value;
    } else if (type === 'pick') {
      let v = value || ''; const kind = { fx_fall: 'motif', bar_icon: 'motif', hang: 'hang', hero_scene: 'scene', ft_scene: 'scene' }[key] || 'figure';
      const bs = o.options.map(([k, l]) => h('button', { type: 'button', title: l, 'aria-label': l, 'aria-pressed': String(k === v), html: k ? META.art[kind + ':' + k].replace(/\bg(\d+)\b/g, 'g$1' + key) : null, onclick: () => { v = k; bs.forEach((b, i) => b.setAttribute('aria-pressed', String(o.options[i][0] === v))); name.textContent = l; changed(); } }, k ? null : 'None'));
      const name = h('span', { class: 'count' }, (o.options.find((x) => x[0] === v) || ['', 'None'])[1]);
      ctrl = h('div', { class: 'tm-pick ' + kind, role: 'group', 'aria-label': label }, bs); ctrl.nameEl = name; get = () => v;
    } else if (type === 'image') { const w = K.imageWidget(value, changed, true); ctrl = w.el; get = w.get; }
    else if (type === 'textarea') { ctrl = h('textarea', { id, rows: 3, maxlength: o.max, oninput: changed }); ctrl.value = value || ''; get = () => ctrl.value; }
    else { ctrl = h('input', { type: 'text', id, value: value || '', maxlength: o.max || null, oninput: changed }); get = () => ctrl.value.trim(); }
    const err = h('div', { class: 'errmsg', hidden: true });
    const el = h('div', { class: 'field ' + type }, wrapLabel ? h(['pick', 'image'].includes(type) ? 'div' : 'label', { class: 'lbl', for: id }, h('span', null, label), ctrl.nameEl) : null, ctrl, o.help ? h('div', { class: 'help' }, o.help) : null, err);
    return { el, get, error(m) { el.classList.toggle('err', !!m); err.hidden = !m; err.textContent = m || ''; } };
  }

  /* ------------------------------------------------------------------ editor with live preview */
  const pad = (n) => String(n).padStart(2, '0');
  function suggest(dates, now) {           // next time a fixed-date festival comes round
    if (!dates) return {};
    const y = +now.slice(0, 4); const [a, b] = dates; const wrap = b < a;
    let s = y; if (`${y + (wrap ? 1 : 0)}-${b} 23:59` < now) s++;
    if (wrap && now.slice(5, 10) <= b) s = y - 1;
    return { starts_at: `${s}-${a} 00:00:00`, ends_at: `${s + (wrap ? 1 : 0)}-${b} 23:59:00` };
  }
  async function editor(id, preset) {
    K.setTitle('Themes');
    let m, t, res = null;
    try {
      m = await meta();
      if (id) { res = await K.api('themes.get', { params: { id } }); t = res.item; }
      else { const p = m.presets.find((x) => x.key === preset) || m.presets[m.presets.length - 1]; const n = new Date(); const now = `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())} ${pad(n.getHours())}:${pad(n.getMinutes())}`;
        t = Object.assign({ id: 0, name: p.key === 'blank' ? '' : p.name, description: p.key === 'blank' ? '' : p.description, occasion: p.key === 'blank' ? '' : p.name, thumbnail: '', mode: 'off', starts_at: null, ends_at: null, state: 'off', config: p.config }, suggest(p.dates, now)); }
    } catch (e) { return K.showError(e); }
    K.setTitle(t.name || 'New theme');
    const W = {}, B = {};
    let timer = null, ready = false, seq = 0;

    /* ----- preview */
    const frame = h('iframe', { title: 'Website preview', src: '../index.html?theme_preview=' + t.id });
    const stage = h('div', { class: 'tm-stage' }, frame, h('div', { class: 'tm-load' }, h('span', { class: 'spin' })));
    let device = 'desktop', part = '';
    const fit = () => { const w = DEVICES[device][0]; const box = stage.clientWidth, H = stage.clientHeight; const k = Math.min(1, box / w); frame.style.width = w + 'px'; frame.style.height = Math.round(H / k) + 'px'; frame.style.transform = `translateX(${Math.max(0, (box - w * k) / 2)}px) scale(${k})`; };
    const config = () => Object.fromEntries(Object.entries(W).map(([k, w]) => [k, w.get()]));
    const push = async () => {
      if (!ready) return; const n = ++seq;
      try { const o = await K.api('themes.compile', { body: { config: config() } }); const T = frame.contentWindow && frame.contentWindow.MRCHTheme; if (n === seq && T) { T.apply(o); if (part === 'popup') T.show('popup'); } } catch (e) { /* half-typed value: the next change tries again */ }
    };
    frame.addEventListener('load', () => { ready = !!(frame.contentWindow && frame.contentWindow.MRCHTheme); stage.classList.add('ok'); push(); });
    const changed = () => { K.dirty(); clearTimeout(timer); timer = setTimeout(push, 220); };
    const dev = h('div', { class: 'seg', role: 'group', 'aria-label': 'Preview size' }, Object.entries(DEVICES).map(([k, [, l]]) => h('button', { type: 'button', class: k === device ? 'on' : '', 'aria-pressed': String(k === device), onclick: (e) => { device = k; dev.querySelectorAll('button').forEach((b) => { b.classList.toggle('on', b === e.currentTarget); b.setAttribute('aria-pressed', String(b === e.currentTarget)); }); fit(); if (frame.contentWindow.MRCHTheme) setTimeout(push, 60); } }, l)));
    const page = h('select', { 'aria-label': 'Page to preview', onchange: () => { ready = false; stage.classList.remove('ok'); frame.src = '../' + page.value + '?theme_preview=' + t.id; } }, [...m.pages].sort((a, b) => (b.name === 'Home') - (a.name === 'Home')).map((p) => h('option', { value: p.path }, p.name)));

    /* ----- details and dates */
    B.name = control(['name', 'Theme name', 'text', { max: 120 }], t.name, () => K.dirty());
    B.description = control(['description', 'Description (only you see this)', 'textarea', { max: 500 }], t.description, () => K.dirty());
    B.occasion = control(['occasion', 'Occasion', 'text', { max: 60 }], t.occasion, () => K.dirty());
    B.thumbnail = control(['thumbnail', 'Card image', 'image', { help: 'Optional picture for the theme list.' }], t.thumbnail, () => K.dirty());
    let mode = t.state === 'ended' ? 'off' : t.mode;
    const dt = (key, label) => { const i = h('input', { type: 'datetime-local', id: 't_' + key, value: (t[key] || '').replace(' ', 'T').slice(0, 16), oninput: () => { K.dirty(); hint(); } }); const er = h('div', { class: 'errmsg', hidden: true }); const el = h('div', { class: 'field' }, h('label', { class: 'lbl', for: 't_' + key }, label), i, er); return { el, get: () => i.value, error(x) { el.classList.toggle('err', !!x); er.hidden = !x; er.textContent = x || ''; } }; };
    B.starts_at = dt('starts_at', 'Starts'); B.ends_at = dt('ends_at', 'Ends');
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'When to show' }, [['off', 'Off'], ['on', 'On now'], ['scheduled', 'Scheduled']].map(([k, l]) => h('button', { type: 'button', 'data-m': k, onclick: () => { mode = k; K.dirty(); hint(); } }, l)));
    const tip = h('p', { class: 'hint' });
    const hint = () => {
      seg.querySelectorAll('button').forEach((b) => { b.classList.toggle('on', b.dataset.m === mode); b.setAttribute('aria-pressed', String(b.dataset.m === mode)); });
      B.starts_at.el.hidden = mode === 'on';
      const e = B.ends_at.get();
      tip.textContent = mode === 'off' ? 'Saved but not shown to visitors.' : mode === 'on' ? (e ? 'Goes live when you save, and switches itself off at the end time.' : 'Goes live when you save and stays until you turn it off. Set an end time to switch it off automatically.') : 'Switches itself on and off at these times (India time).';
    };
    hint();
    const warn = h('div', { class: 'alert warn', hidden: true });
    const overlap = (l) => { warn.hidden = !l || !l.length; if (l && l.length) warn.textContent = `These dates overlap with ${l.map((x) => '“' + x + '”').join(', ')}. While they overlap, the theme that starts later is shown.`; };
    overlap(res && res.overlaps);

    /* ----- settings groups */
    const group = (key, title, help, body, open) => {
      const d = h('details', { class: 'tm-g', name: 'theme-group', 'data-g': key }, h('summary', null, title), help ? h('p', { class: 'hint' }, help) : null, h('div', { class: 'tm-fields' }, body));
      if (open) d.open = true;
      d.addEventListener('toggle', () => { if (!d.open) return; part = key; if (K.state.themeSeen) setTimeout(() => { const y = d.getBoundingClientRect().top; if (y < 80 || y > innerHeight - 160) scrollTo({ top: y + scrollY - 84 }); }, 30); K.state.themeSeen = true; const T = frame.contentWindow && frame.contentWindow.MRCHTheme; if (T) T.show(key); });
      return d;
    };
    const status = h('span', null, t.id ? stateBadge(t.state) : h('span', { class: 'badge draft' }, 'New'));
    const groups = [group('details', 'Details & dates', '', [B.name.el, h('div', { class: 'field' }, h('div', { class: 'lbl' }, 'Show this theme'), seg, tip), h('div', { class: 'tm-two' }, B.starts_at.el, B.ends_at.el), warn, B.occasion.el, B.description.el, B.thumbnail.el], true)];
    for (const [key, title, help, fields] of m.schema) groups.push(group(key, title, help, fields.map((f) => { W[f[0]] = control(f, t.config[f[0]], changed); return W[f[0]].el; })));

    /* ----- save */
    const saveBtn = h('button', { type: 'button', class: 'btn primary', onclick: save }, K.ic('check'), 'Save theme');
    async function save() {
      const all = Object.assign({}, W, B); Object.values(all).forEach((w) => w.error(''));
      const body = { id: t.id, mode, config: config() }; Object.entries(B).forEach(([k, w]) => { body[k] = w.get(); });
      K.busy(saveBtn, true);
      try {
        const r = await K.api('themes.save', { body }); const fresh = !t.id; t = r.item; mode = t.mode; K.dirty(false);
        if (fresh) K.setHash('#/themes/' + t.id);
        K.setTitle(t.name); head.textContent = t.name; status.replaceChildren(stateBadge(t.state)); overlap(r.overlaps); hint(); openTab.href = '../?theme_preview=' + t.id; openTab.hidden = false;
        K.toast(t.state === 'live' ? 'Saved. This theme is live on the website.' : t.state === 'scheduled' ? 'Saved. It starts ' + date(t.starts_at) + '.' : 'Theme saved.');
      } catch (e) {
        K.toast(e.message, 'err');
        let first = null; for (const [k, msg] of Object.entries(e.fields || {})) if (all[k]) { all[k].error(msg); first = first || all[k].el; }
        if (first) { first.closest('details').open = true; setTimeout(() => first.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); }
      } finally { K.busy(saveBtn, false); }
    }
    const head = h('h2', null, t.name || 'New theme');
    const openTab = h('a', { class: 'btn', href: '../?theme_preview=' + t.id, target: '_blank', rel: 'opener', hidden: !t.id, title: 'Shows the last saved version' }, K.ic('ext'), 'Full preview');
    const key = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && document.body.contains(saveBtn)) { e.preventDefault(); save(); } };
    document.addEventListener('keydown', key);
    K.setView(h('div', { class: 'tm-edit' }, h('div', { class: 'page-head' }, h('div', null, h('div', { class: 'crumb' }, h('a', { href: '#/themes' }, 'Themes'), ' / ', t.id ? 'Edit' : 'New'), h('div', { class: 'tm-title' }, head, status)), h('div', { class: 'btnrow' }, openTab, saveBtn)),
      h('div', { class: 'tm-split' }, h('div', { class: 'card tm-form' }, groups), h('div', { class: 'card tm-view' }, h('div', { class: 'tm-tools' }, dev, page), stage))));
    const ro = new ResizeObserver(() => { if (!document.body.contains(stage)) { ro.disconnect(); document.removeEventListener('keydown', key); return; } fit(); }); ro.observe(stage);
    fit(); K.dirty(!t.id && !!t.name);
  }
  return { view };
})();
