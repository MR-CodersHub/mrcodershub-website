/* Huby, the MR Coders Hub mascot: SVG character engine, then the website helper at the end.
   Loaded by the last block of js/site.js after the page has finished loading. */
(function (root) {
  const NS = 'http://www.w3.org/2000/svg';
  const A = 104, B = 88;                       // body half width, half height
  const GROUND = 108;                          // feet to body centre
  const rad = Math.PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const f = v => Math.round(v * 100) / 100;

  /* ---------- shapes ---------- */

  // |x/a|^n + |y/b|^n = 1
  function superellipse(a, b, n, cx = 0, cy = 0) {
    let d = '';
    for (let i = 0; i < 96; i++) {
      const t = i / 96 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      d += (i ? 'L' : 'M') + f(cx + a * Math.sign(c) * Math.abs(c) ** (2 / n)) + ' ' + f(cy + b * Math.sign(s) * Math.abs(s) ** (2 / n));
    }
    return d + 'Z';
  }

  // One eye outline. Lids, bend, heart and star are plain numbers, so any face can spring into any other.
  function eyePath(p, side) {
    const w = Math.max(p.w, 1), h = Math.max(p.h, 1), cr = Math.cos(p.rot * side * rad), sr = Math.sin(p.rot * side * rad);
    let d = '';
    for (let i = 0; i < 80; i++) {
      const t = i / 80 * Math.PI * 2, u = t - Math.PI / 2, c = Math.cos(u), s = Math.sin(u);
      let x = w * Math.sign(c) * Math.abs(c) ** .74, y = h * Math.sign(s) * Math.abs(s) ** .74;
      y = Math.max(y, Math.min(h * .8, -h + 2 * h * p.lid - p.slant * h * side * x / w));
      y = Math.min(y, Math.max(-h * .8, h - 2 * h * p.low));
      y += p.bend * ((x / w) ** 2 - .5);
      const hx = 1.35 * Math.sin(t) ** 3, hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 12;
      const k = i / 8, lo = Math.floor(k), va = v => { const r = v % 2 ? .5 : 1.12, q = v * 36 * rad; return [Math.sin(q) * r, -Math.cos(q) * r]; };
      const v0 = va(lo), v1 = va(lo + 1), m = k - lo;
      const S = 20;
      x += p.heart * (hx * S - x) + p.star * ((v0[0] + (v1[0] - v0[0]) * m) * S - x);
      y += p.heart * (hy * S - y) + p.star * ((v0[1] + (v1[1] - v0[1]) * m) * S - y);
      d += (i ? 'L' : 'M') + f(x * cr - y * sr) + ' ' + f(x * sr + y * cr);
    }
    return d + 'Z';
  }

  const SPIRAL = (() => { let d = 'M0 0'; for (let i = 1; i < 60; i++) { const a = i / 60 * Math.PI * 5; d += `L${f(Math.cos(a) * i * .3)} ${f(Math.sin(a) * i * .3)}`; } return d; })();

  /* ---------- expressions ---------- */

  const EYE = { w: 10, h: 17, bend: 0, lid: 0, slant: 0, low: 0, rot: 0, dy: 0 };
  const FACE = { gap: 34, ex: 0, ey: 0, heart: 0, star: 0, spiral: 0, blush: 0, r: 190, g: 244, b: 255, lamp: .55, armL: 24, armR: 24, lean: 0, crouch: 0, droop: 0 };
  const PINK = { r: 255, g: 140, b: 180 }, GOLD = { r: 255, g: 224, b: 110 }, RED = { r: 255, g: 112, b: 92 }, SOFT = { r: 150, g: 200, b: 255 };

  // eye = both eyes, R = changes for the right eye only, idle = looping motion, fx = little floating shapes
  const EXPRESSIONS = {
    calm:      { label: 'Calm' },
    happy:     { label: 'Happy', eye: { w: 14, h: 5, bend: 15 }, blush: .8, lamp: .9, armL: 42, armR: 42, idle: 'sway' },
    laughing:  { label: 'Laughing', eye: { w: 15, h: 5, bend: 18, rot: 10 }, blush: 1, lamp: 1, armL: 70, armR: 70, idle: 'giggle' },
    winking:   { label: 'Winking', R: { w: 14, h: 4.5, bend: 9, rot: -8 }, blush: .6, lamp: .8, armR: 128, lean: 5 },
    inLove:    { label: 'In love', heart: 1, ...PINK, blush: 1, lamp: 1, armL: 60, armR: 60, idle: 'sway', fx: 'heart' },
    starry:    { label: 'Starstruck', star: 1, ...GOLD, blush: .4, lamp: 1, armL: 138, armR: 138, idle: 'bounce', fx: 'star' },
    surprised: { label: 'Surprised', eye: { w: 15, h: 21 }, lamp: 1, armL: 105, armR: 105, crouch: .07, fx: 'bang' },
    curious:   { label: 'Curious', eye: { w: 9, h: 13, dy: 2 }, R: { w: 13, h: 20, dy: -2 }, lean: 9, lamp: .7, ex: 3, fx: 'query' },
    thinking:  { label: 'Thinking', eye: { h: 13, lid: .16 }, ex: 11, ey: -9, lean: -4, armR: -118, lamp: .4, idle: 'ponder', fx: 'dot' },
    sleepy:    { label: 'Sleepy', eye: { w: 14, h: 3.4, bend: -8 }, ...SOFT, ey: 5, lamp: .08, armL: 8, armR: 8, lean: 6, crouch: -.05, droop: 34, idle: 'snooze', fx: 'zed' },
    sad:       { label: 'Sad', eye: { w: 12, h: 14, lid: .3, slant: -.55 }, ...SOFT, ey: 6, lamp: .15, armL: 6, armR: 6, crouch: -.06, droop: 26, fx: 'tear' },
    angry:     { label: 'Angry', eye: { w: 13, h: 14, lid: .32, slant: .6 }, ...RED, lamp: 1, armL: 58, armR: 58, crouch: .03, idle: 'fume', fx: 'steam' },
    scared:    { label: 'Scared', eye: { w: 7, h: 8 }, gap: 30, ...SOFT, lamp: .7, armL: -112, armR: -112, crouch: -.08, idle: 'tremble', fx: 'sweat' },
    dizzy:     { label: 'Dizzy', spiral: 1, lamp: .5, armL: 66, armR: 34, idle: 'wobble', droop: 14 },
    shy:       { label: 'Shy', eye: { w: 8, h: 11, low: .1 }, gap: 29, ex: -10, ey: 8, blush: 1.2, lamp: .45, armL: -52, armR: -52, lean: -6, crouch: -.04, idle: 'twist' },
    smug:      { label: 'Smug', eye: { w: 13, h: 14, lid: .5 }, R: { lid: .38, dy: -3 }, ex: 6, lamp: .6, armL: -62, armR: -62, lean: 4 }
  };

  const KEYS = Object.keys(FACE), EKEYS = Object.keys(EYE);
  function targetsOf(name) {
    const e = EXPRESSIONS[name] || EXPRESSIONS.calm, o = {};
    KEYS.forEach(k => o[k] = e[k] ?? FACE[k]);
    EKEYS.forEach(k => { o['l_' + k] = e.eye?.[k] ?? EYE[k]; o['r_' + k] = e.R?.[k] ?? o['l_' + k]; });
    return o;
  }

  /* ---------- outfits ---------- */

  const path = (d, a = '') => `<path d="${d}" ${a}/>`;
  const line = (d, c, w, a = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
  const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const TORSO = 'M-120 36Q0 62 120 36V100H-120Z';
  const star = (x, y, r, c) => { let d = ''; for (let i = 0; i < 10; i++) { const q = i * 36 * rad, m = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + f(x + Math.sin(q) * m) + ' ' + f(y - Math.cos(q) * m); } return path(d + 'Z', `fill="${c}"`); };

  // ant = where the antenna leaves the hat [x, y], sleeve = arm colour, torso is clipped to the body
  const OUTFITS = {
    none: { label: 'No outfit', ant: [0, -84] },
    winter: {
      label: 'Winter', ant: [0, -124], sleeve: ['#e23d4b', '#b92a3c'],
      hat: path('M-84-64C-88-152 88-152 84-64Q0-96-84-64Z', 'fill="#e23d4b"') + path('M20-128C74-122 86-94 84-64Q66-74 44-78Q48-108 20-128Z', 'fill="#b92a3c"')
        + line('M-52-84Q-50-112-30-124M0-90V-128M52-84Q50-112 30-124', '#fff', 5, 'opacity=".35"')
        + line('M-86-62Q0-94 86-62', '#fff', 24) + line('M-84-54Q0-86 84-54', '#d5e2ef', 5),
      neck: path('M34 50L74 40 82 98 50 104Z', 'fill="#b92a3c"') + line('M52 88L80 82', '#fff', 8) + line('M54 108l-1 8M66 106l1 8M78 102l2 8', '#b92a3c', 4)
        + line('M-94 40Q0 72 94 40', '#e23d4b', 27) + line('M-62 40l-6 20M-22 48l-3 22M22 48l3 22M62 40l6 20', '#fff', 8)
    },
    chef: {
      label: 'Chef', ant: [0, -150], sleeve: ['#ffffff', '#d3dce8'],
      hat: `<g fill="#fff">${dot(-44, -122, 32, '#fff')}${dot(46, -122, 32, '#d9e2ee')}${dot(0, -134, 38, '#fff')}</g>` + path('M-62-66L-58-120H58L62-66Q0-88-62-66Z', 'fill="#fff"') + path('M34-75L36-120H58L62-66Q48-72 34-75Z', 'fill="#d9e2ee"')
        + line('M-62-66Q0-88 62-66', '#c3cfdf', 4) + line('M-22-84V-106M4-86V-110M28-84V-106', '#c3cfdf', 4),
      torso: path(TORSO, 'fill="#fff"') + path('M50 50L120 36V100H34Z', 'fill="#d9e2ee"') + dot(-15, 68, 4.5, '#26304a') + dot(15, 68, 4.5, '#26304a') + dot(-15, 81, 4.5, '#26304a') + dot(15, 81, 4.5, '#26304a'),
      neck: line('M-96 37Q0 63 96 37', '#e23d4b', 14) + path('M0 52L-24 62-16 78 0 62 16 78 24 62Z', 'fill="#e23d4b"') + dot(0, 57, 8, '#b92a3c'),
      prop: line('M0 12V-34', '#b9783f', 7) + `<ellipse cy="-46" rx="11" ry="15" fill="#d6985a"/><ellipse cx="-1" cy="-47" rx="6" ry="9" fill="#b9783f"/>`
    },
    wizard: {
      label: 'Wizard', ant: [15, -186], sleeve: ['#6a3fd0', '#4a2a9c'],
      hat: `<ellipse cy="-66" rx="112" ry="17" fill="#4a2a9c"/>` + path('M-72-68C-44-104-28-150 16-196C22-150 44-104 72-68Q0-46-72-68Z', 'fill="#6a3fd0"') + path('M16-196C22-150 44-104 72-68Q52-60 32-58C34-104 24-150 16-196Z', 'fill="#4a2a9c"')
        + line('M-67-73Q0-52 67-73', '#ffc83d', 11) + star(-14, -108, 12, '#ffe58a') + star(17, -140, 7, '#ffe58a') + star(28, -92, 6, '#ffe58a'),
      torso: path(TORSO, 'fill="#6a3fd0"') + path('M50 50L120 36V100H34Z', 'fill="#4a2a9c"') + line('M0 54V92', '#ffc83d', 5) + star(-46, 68, 9, '#ffe58a') + star(44, 72, 7, '#ffe58a'),
      neck: line('M-97 37Q0 63 97 37', '#ffc83d', 8),
      prop: line('M0 14V-40', '#5b3a24', 6) + star(0, -50, 15, '#ffe58a')
    },
    royal: {
      label: 'Royal', ant: [0, -120], sleeve: ['#d92b4b', '#a31b3a'],
      back: path('M-86 10C-134 44-150 84-142 108Q0 122 142 108C150 84 134 44 86 10Z', 'fill="#a31b3a"') + line('M-139 106Q0 120 139 106', '#fff', 11),
      hat: path('M-60-64L-72-122-36-96 0-134 36-96 72-122 60-64Q0-86-60-64Z', 'fill="#ffc21f"') + path('M36-96L72-122 60-64Q46-70 30-73Z', 'fill="#e39a00"') + line('M-59-67Q0-89 59-67', '#fff0b3', 6)
        + dot(-72, -122, 7, '#ff4f7b') + dot(72, -122, 7, '#ff4f7b') + dot(0, -98, 9, '#35b7ff') + dot(-34, -86, 5, '#ff4f7b') + dot(34, -86, 5, '#ff4f7b'),
      neck: line('M-95 39Q0 68 95 39', '#fff', 26) + [-70, -36, 36, 70].map((x, i) => line(`M${x} ${i % 3 ? 53 : 45}l0 5`, '#26304a', 5)).join('') + dot(0, 57, 10, '#ffc21f') + dot(0, 57, 5, '#ff4f7b'),
      prop: line('M0 26V-34', '#ffc21f', 7) + dot(0, -44, 12, '#35b7ff') + line('M-9-34H9', '#e39a00', 6)
    },
    dj: {
      label: 'DJ', ant: [0, -94], sleeve: ['#ff5c93', '#d63a72'],
      hat: line('M-108-14C-114-130 114-130 108-14', '#26304a', 14) + line('M-70-86Q0-118 70-86', '#ff5c93', 5)
        + `<rect x="-126" y="-44" width="30" height="58" rx="14" fill="#26304a"/><rect x="96" y="-44" width="30" height="58" rx="14" fill="#26304a"/><rect x="-129" y="-31" width="12" height="32" rx="6" fill="#ff5c93"/><rect x="117" y="-31" width="12" height="32" rx="6" fill="#ff5c93"/>`,
      torso: path(TORSO, 'fill="#ff5c93"') + path('M50 50L120 36V100H34Z', 'fill="#d63a72"') + path('M-34 74H34L44 100H-44Z', 'fill="#d63a72"'),
      neck: line('M-96 37Q0 63 96 37', '#ff8db3', 13) + line('M-14 57V74M14 57V70', '#fff', 4)
    },
    get festive() { return { label: 'Festive', ant: this.winter.ant, hat: this.winter.hat }; },
    crew: {
      label: 'MR Coders Hub', ant: [0, -118], sleeve: ['#0b2a4f', '#071d38'],
      hat: path('M-80-64C-84-142 84-142 80-64Q0-92-80-64Z', 'fill="#f7860a"') + path('M22-120C72-112 82-90 80-64Q64-72 46-75Q50-102 22-120Z', 'fill="#d96f00"') + line('M0-122V-86', '#d96f00', 4) + path('M-84-60Q0-100 84-60Q104-52 96-46Q0-82-96-46Q-104-52-84-60Z', 'fill="#d96f00"'),
      torso: path(TORSO, 'fill="#0b2a4f"') + path('M50 50L120 36V100H34Z', 'fill="#071d38"') + line('M-15 66L-25 74-15 82M15 66L25 74 15 82M5 63L-5 85', '#f7860a', 5),
      neck: line('M-96 37Q0 63 96 37', '#1676c5', 13)
    },
    builder: {
      label: 'Builder', ant: [0, -122], sleeve: ['#ff7a1f', '#d85c0a'],
      hat: path('M-80-62C-86-150 86-150 80-62Q0-88-80-62Z', 'fill="#fff"') + path('M22-126C74-118 82-92 80-62Q64-70 46-73Q50-106 22-126Z', 'fill="#cfdae8"') + line('M0-126V-82', '#ff7a1f', 20) + line('M-94-58Q0-92 94-58', '#fff', 13) + line('M-92-51Q0-85 92-51', '#cfdae8', 4),
      torso: path(TORSO, 'fill="#ff7a1f"') + path('M50 50L120 36V100H34Z', 'fill="#d85c0a"') + line('M-52 40V72M52 40V72', '#eaf6b0', 11) + line('M0 54V72', '#8f3d05', 3) + path('M-120 73H120V100H-120Z', 'fill="#7a4a2a"') + `<rect x="-13" y="70" width="26" height="19" rx="4" fill="#ffc83d"/><rect x="-6" y="75" width="12" height="9" rx="2" fill="#7a4a2a"/>`,
      prop: line('M0 14V-30', '#8c9bb3', 9) + path('M-14-54V-40Q-14-28 0-28 14-28 14-40V-54L5-50V-40H-5V-50Z', 'fill="#8c9bb3"')
    }
  };

  const COLORS = { brand: ['#4fa9f0', '#1676c5', '#bfe0fb'], sky: ['#7cc8ff', '#4e9fe6', '#c4e8ff'], mint: ['#7fe0bd', '#4db795', '#c8f7e6'], coral: ['#ff9a86', '#e36b5a', '#ffd0c4'], lilac: ['#c3a6ff', '#9576e0', '#e6d9ff'], cloud: ['#f7f9ff', '#c6d0e6', '#ffffff'] };

  /* ---------- floating shapes ---------- */

  const HEART = 'M0 9C-14-1-9-11-3-10 0-10 0-6 0-6 0-6 0-10 3-10 9-11 14-1 0 9Z', DROP = 'M0-10C5-3 8 1 8 5A8 8 0 0 1-8 5C-8 1-5-3 0-10Z';
  const FX = { // draw, spawn point, velocity, gap in seconds, life
    heart: { d: `<path d="${HEART}" fill="#ff4d7d"/>`, at: () => [(Math.random() < .5 ? -1 : 1) * (70 + Math.random() * 60), -70], v: [0, -46], every: .55, life: 1.6 },
    star:  { d: star(0, 0, 12, '#fff'), at: () => [(Math.random() - .5) * 300, -40 - Math.random() * 110], v: [0, -14], every: .3, life: .9 },
    bang:  { d: line('M0-16V2M0 14v.1', 'currentColor', 8), at: () => [122, -88], v: [0, -5], every: 1.7, life: 1.5 },
    query: { d: line('M-8-9C-8-20 9-20 8-8 7 0 0-1 0 7M0 18v.1', 'currentColor', 6.5), at: () => [122, -88], v: [4, -14], every: 1.9, life: 1.8 },
    dot:   { d: `<circle r="7" fill="currentColor"/>`, at: i => [92 + i % 3 * 18, -96 - i % 3 * 16], v: [0, -3], every: .45, life: 1.25 },
    zed:   { d: line('M-8-9H8L-8 9H8', 'currentColor', 5), at: () => [92, -78], v: [22, -34], every: 1.1, life: 2.2 },
    tear:  { d: `<path d="${DROP}" fill="#2f9bf0" stroke="#fff" stroke-width="3"/>`, at: i => [i % 2 ? 40 : -40, 18], v: [0, 52], every: 1, life: 1.2, scale: .8 },
    steam: { d: `<circle r="11" fill="#fff"/><circle cx="10" cy="5" r="8" fill="#fff"/>`, at: i => [i % 2 ? 96 : -96, -74], v: i => [i % 2 ? 40 : -40, -34], every: .32, life: .8 },
    sweat: { d: `<path d="${DROP}" fill="#2f9bf0" stroke="#fff" stroke-width="3"/>`, at: i => [i % 2 ? 108 : -108, -62], v: i => [i % 2 ? 26 : -26, 30], every: .7, life: .9, scale: .8 }
  };

  /* ---------- the mascot ---------- */

  let uid = 0;
  function create(host, opt = {}) {
    const id = 'huby' + (++uid), $ = k => svg.querySelector(`[data-p="${k}"]`);
    const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = { expression: opt.expression || 'calm', outfit: opt.outfit || 'none', color: opt.color || 'sky', n: opt.n || 3, spring: opt.spring ?? .6 };

    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', opt.view || '0 0 440 450');
    svg.setAttribute('role', 'img');
    svg.style.overflow = opt.view ? 'hidden' : 'visible';
    const arm = s => `<g data-p="arm${s}"><path data-p="armLine${s}" fill="none" stroke-width="21" stroke-linecap="round"/><g data-p="hand${s}"><g data-p="prop${s}"></g><circle r="15.5" data-p="mitt${s}"/><circle cx="-4" cy="-5" r="5" data-p="shine${s}" opacity=".8"/></g></g>`;
    const eye = s => `<g data-p="eye${s}"><path data-p="glowA${s}" stroke-width="20" opacity=".13" stroke-linejoin="round"/><path data-p="glowB${s}" stroke-width="9" opacity=".25" stroke-linejoin="round"/><path data-p="core${s}"/><path data-p="spin${s}" d="${SPIRAL}" fill="none" stroke-width="4.5" stroke-linecap="round"/></g>`;
    svg.innerHTML = `<defs><clipPath id="${id}b"><path data-p="clip"/></clipPath><clipPath id="${id}v"><path d="${superellipse(80, 41, 3.6)}"/></clipPath>
      <radialGradient id="${id}g"><stop offset="0" stop-color="#ff8a1f" stop-opacity=".75"/><stop offset="1" stop-color="#ff8a1f" stop-opacity="0"/></radialGradient></defs>
      <ellipse data-p="shadow" cx="220" cy="408" ry="13" fill="#1b1430"/>
      <g data-p="root"><g data-p="flip">
        <g data-p="back"></g>
        <g data-p="feet"><path d="${superellipse(29, 17, 2.8, -42, 90)}"/><path d="${superellipse(29, 17, 2.8, 42, 90)}"/></g>
        <g data-p="ant"><path data-p="stem" fill="none" stroke="#26304a" stroke-width="7" stroke-linecap="round"/><circle data-p="halo" fill="url(#${id}g)"/><circle data-p="lamp" r="13"/><circle data-p="lampShine" r="4" fill="#fff" opacity=".85"/></g>
        <path data-p="body"/>
        <g clip-path="url(#${id}b)"><path data-p="light" transform="translate(-11 -13)"/><ellipse data-p="sheen" cx="-62" cy="-68" rx="24" ry="9" transform="rotate(-27 -62 -68)"/><g data-p="torso"></g></g>
        <g data-p="cheeks" fill="#ff5f7e"><ellipse cx="-74" cy="32" rx="12" ry="7.5"/><ellipse cx="74" cy="32" rx="12" ry="7.5"/></g>
        <g data-p="visor"><path d="${superellipse(80, 41, 3.6)}" fill="#0d0f18"/><g clip-path="url(#${id}v)"><path d="M-80-41H-18L-54 41H-80Z" fill="#fff" opacity=".07"/><g data-p="eyes">${eye('L')}${eye('R')}</g></g><path d="M-62-28Q-54-34-36-34" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/></g>
        <g data-p="neck"></g>
        <g data-p="hat"></g>
        ${arm('L')}${arm('R')}
      </g><g data-p="fx"></g></g>`;
    const floats = opt.limbs === false;
    host.appendChild(svg);

    const P = {}; svg.querySelectorAll('[data-p]').forEach(e => { P[e.dataset.p] = e; });
    if (floats) { for (const k of ['armL', 'armR', 'feet']) P[k].style.display = 'none'; P.cheeks.setAttribute('transform', 'translate(0 19) scale(.9 1)'); }
    const set = (k, o) => { for (const a in o) P[k].setAttribute(a, o[a]); };

    /* springs: each value chases its target with stiffness k; "spring" sets how much it overshoots */
    const sp = {}, mk = (key, x, k = 170, z = 1) => sp[key] = { x, v: 0, to: x, k, z };
    const t0 = targetsOf(st.expression);
    KEYS.forEach(k => mk(k, t0[k], /^(r|g|b|lamp|blush)$/.test(k) ? 90 : /arm/.test(k) ? 150 : 200));
    EKEYS.forEach(k => { mk('l_' + k, t0['l_' + k], 260); mk('r_' + k, t0['r_' + k], 260); });
    mk('x', 0, 130); mk('sq', 0, 260, .75); mk('sway', 0, 95, .55); mk('bob', 0, 110, .55); mk('hatY', 0, 190, .8); mk('hatR', 0, 120, .6); mk('cape', 0, 60, .6);
    mk('lx', 0, 120, 1.7); mk('ly', 0, 120, 1.7); mk('ax', 0, 160); mk('ay', 0, 160); mk('bw', 1, 240);
    let y = 0, vy = 0, clock = 0, blink = 0, nextBlink = 1.5, action = null, held = null, bits = [], fxClock = 0, fxN = 0, mood = null, moodEnd = 0, jump = -1, jumpV = 0;

    function dress() {
      const o = OUTFITS[st.outfit] || OUTFITS.none, c = COLORS[st.color] || COLORS.sky;
      P.back.innerHTML = o.back || ''; P.torso.innerHTML = o.torso || ''; P.neck.innerHTML = o.neck || ''; P.hat.innerHTML = o.hat || ''; P.propL.innerHTML = o.prop || '';
      set('body', { fill: c[1] }); set('light', { fill: c[0] }); set('sheen', { fill: c[2] }); set('feet', { fill: c[1] });
      for (const s of ['L', 'R']) { set('mitt' + s, { fill: c[0] }); set('shine' + s, { fill: c[2] }); set('armLine' + s, { stroke: (o.sleeve || [c[1]])[0] }); }
      sp.ax.to = o.ant[0]; sp.ay.to = o.ant[1];
      svg.setAttribute('aria-label', `Huby the mascot, ${(EXPRESSIONS[st.expression] || EXPRESSIONS.calm).label.toLowerCase()}, outfit: ${o.label.toLowerCase()}`);
    }
    function shape() { const d = superellipse(A, B, st.n); set('body', { d }); set('light', { d }); set('clip', { d }); }
    function aim() { const t = targetsOf(mood || st.expression); for (const k in t) sp[k].to = t[k]; }

    function draw() {
      const v = k => sp[k].x, sq = clamp(v('sq') + v('crouch'), -.38, .4), sy = 1 + sq, sx = (1 - sq * .72) * v('bw');
      const lean = v('lean') + v('sway') * .25;
      set('root', { transform: `translate(${f(220 + v('x'))} ${f(408 + y - (floats ? 9 - 6 * Math.sin(clock * 1.9) : 0))}) rotate(${f(lean)}) scale(${f(sx * 100) / 100} ${f(sy * 100) / 100}) translate(0 ${-GROUND})` });
      set('flip', { transform: `rotate(${f(action?.name === 'flip' ? action.rot : 0)})` });
      const up = clamp(-y / 170, 0, 1);
      set('shadow', { cx: f(220 + v('x')), rx: f((floats ? 66 + 5 * Math.sin(clock * 1.9) : 100) * sx * (1 - up * .5)), opacity: f(.2 * (1 - up * .6)) });

      const bx = v('ax'), by = v('ay'), dr = v('droop'), tx = bx + v('sway') * 1.1 + dr, ty = by - 44 + Math.abs(dr) * .45 + v('bob');
      set('stem', { d: `M${f(bx)} ${f(by + 8)}Q${f(bx + v('sway') * .1)} ${f(by - 28 + v('bob') * .3)} ${f(tx)} ${f(ty)}` });
      const L = clamp(v('lamp') + (st.expression === 'angry' ? .25 * Math.sin(clock * 14) : .08 * Math.sin(clock * 3)), 0, 1.2);
      set('halo', { cx: f(tx), cy: f(ty), r: f(18 + 26 * L), opacity: f(clamp(L, 0, 1)) });
      set('lamp', { cx: f(tx), cy: f(ty), fill: `rgb(${f(205 + 50 * Math.min(L, 1))} ${f(84 + 48 * Math.min(L, 1))} ${f(18 + 16 * Math.min(L, 1))})` });
      set('lampShine', { cx: f(tx - 4), cy: f(ty - 5) });

      const lx = v('lx'), ly = v('ly');
      set('visor', { transform: `translate(${f(lx * 5)} ${f((floats ? -7 : -13) + ly * 3)})${floats ? ' scale(1.09)' : ''}` });
      set('eyes', { transform: `translate(${f(v('ex') + lx * 9)} ${f(v('ey') + ly * 7)})` });
      set('cheeks', { opacity: floats && OUTFITS[st.outfit].torso ? 0 : f(clamp(v('blush') * .75, 0, .9)) });
      const col = `rgb(${['r', 'g', 'b'].map(k => clamp(Math.round(v(k)), 0, 255)).join(' ')})`;
      for (const [s, pre, side] of [['L', 'l_', -1], ['R', 'r_', 1]]) {
        const p = {}; EKEYS.forEach(k => p[k] = v(pre + k)); p.heart = v('heart'); p.star = v('star');
        if (blink && p.h > 7 && p.heart < .5 && p.star < .5) { p.h = Math.max(p.h * (1 - blink), 2.4); p.w *= 1 + blink * .2; }
        const spin = clamp(v('spiral'), 0, 1.2), d = eyePath(p, side);
        const beat = p.heart > .3 || p.star > .3 ? 1 + .09 * Math.sin(clock * 7) : 1;
        set('eye' + s, { transform: `translate(${f(side * v('gap'))} ${f(p.dy)}) scale(${f(beat)})` });
        for (const k of ['glowA', 'glowB', 'core']) set(k + s, { d, fill: col, stroke: k === 'core' ? 'none' : col, transform: `scale(${f(clamp(1 - spin, 0, 1))})` });
        set('spin' + s, { stroke: col, transform: `rotate(${f(clock * 230 * side)}) scale(${f(spin * 1.1)})` });

        const a = v('arm' + s) * rad, X = side * 97, Y = 43, len = 50, hx = X + Math.sin(a) * len * side, hy = Y + Math.cos(a) * len;
        const mx = (X + hx) / 2 + side * 9 * Math.cos(a), my = (Y + hy) / 2 + 7 * Math.abs(Math.sin(a));
        set('armLine' + s, { d: `M${f(X - side * 5)} ${Y}Q${f(mx)} ${f(my)} ${f(hx)} ${f(hy)}` });
        set('hand' + s, { transform: `translate(${f(hx)} ${f(hy)})` });
        set('prop' + s, { transform: `rotate(${f(side * clamp(v('arm' + s) * .3, -14, 60) + v('sway') * .2)})` });
      }
      set('hat', { transform: `translate(${f(lx * 2)} ${f(v('hatY'))}) rotate(${f(v('hatR'))} 0 -64)` });
      set('back', { transform: `skewX(${f(v('cape'))})` });
    }

    function launch(v) { if (jump < 0 && y > -2) { sp.sq.v -= 3.6; jump = .11; jumpV = v; } }

    function step(dt) {
      clock += dt;
      const e = EXPRESSIONS[mood || st.expression] || EXPRESSIONS.calm, s = Math.sin, c = clock;
      let sq = .014 * s(c * 2.3), x = 0, lean = 0;
      switch (action ? '' : e.idle) {
        case 'sway': lean = 5 * s(c * 3.4); break;
        case 'giggle': sq += .05 * s(c * 19); lean = 3 * s(c * 5); break;
        case 'bounce': if (y >= 0 && jump < 0 && c % .8 < dt * 1.5) launch(330); break;
        case 'ponder': lean = 2 * s(c * 1.4); break;
        case 'snooze': sq += .035 * s(c * 1.5); lean = 2 * s(c * .75); break;
        case 'fume': x = 2.4 * s(c * 43); sq += .03 * s(c * 7); break;
        case 'tremble': x = 2.6 * s(c * 52); break;
        case 'wobble': lean = 9 * s(c * 2.6); x = 9 * s(c * 1.3); break;
        case 'twist': lean = 3 * s(c * 2.2); x = 4 * s(c * 1.1); break;
      }
      const T = targetsOf(mood || st.expression);
      sp.armL.to = T.armL; sp.armR.to = T.armR; sp.lean.to = T.lean + lean;
      if (action) {
        const t = action.t += dt;
        if (action.name === 'wave') { sp.armR.to = 142 + 26 * s(t * 13); sp.lean.to = floats ? 13 * s(t * 7) : -5; if (t > 1.9) action = null; }
        else if (action.name === 'flip') { const q = clamp((t - .13) / .62, 0, 1); action.rot = 360 * (q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2); sp.armL.to = sp.armR.to = 130; if (t > .8) action = null; }
        else if (action.name === 'dance') { sp.lean.to = 13 * s(t * 7); x = 26 * s(t * 3.5); sp.armL.to = 85 + 65 * s(t * 7); sp.armR.to = 85 - 65 * s(t * 7); sq += .07 * s(t * 14); if (t > 3.6) action = null; }
        else action = null;
      }
      if (mood && !held && clock > moodEnd) { mood = null; aim(); }
      sp.sq.to = sq; sp.x.to = held ? held.dx : x;

      const pvx = sp.x.v, pvy = vy, pr = sp.lean.v;
      if (jump >= 0 && (jump -= dt) < 0) { vy = -jumpV; sp.sq.v += 3.4; y = -.1; }
      if (held && held.dy < 0) { const a = (held.dy - y) * 260 - vy * 20; vy += a * dt; y = Math.min(y + vy * dt, 0); }
      else if (y < 0 || vy < 0) { vy += 1650 * dt; y += vy * dt; if (y >= 0) { sp.sq.v -= clamp(vy * .0085, 0, 6); vy = vy > 330 ? -vy * .22 * st.spring : 0; y = 0; } }

      const zeta = .78 - .58 * st.spring;
      for (const k in sp) { const q = sp[k]; q.v += ((q.to - q.x) * q.k - q.v * 2 * Math.sqrt(q.k) * clamp(zeta * q.z, .07, 1.2)) * dt; q.x += q.v * dt; }

      // the antenna, hat and cape lag behind whatever the body does
      const dx = sp.x.v - pvx, dvy = vy - pvy, dr = sp.lean.v - pr;
      sp.sway.v -= dx * .9 + dr * 1.7; sp.bob.v -= clamp(dvy, -300, 300) * .28;
      sp.hatR.v -= dr * .35; sp.hatY.v -= clamp(dvy, -300, 300) * .2; sp.cape.v -= dx * .3 + dr * .6;
      sp.sway.x = clamp(sp.sway.x, -48, 48); sp.bob.x = clamp(sp.bob.x, -22, 30); sp.hatR.x = clamp(sp.hatR.x, -7, 7); sp.lean.x = clamp(sp.lean.x, -30, 30); if (sp.hatY.x > 5) { sp.hatY.x = 5; sp.hatY.v *= -.3; }

      if ((nextBlink -= dt) < 0) { const q = -nextBlink / .17; blink = q < 1 ? s(q * Math.PI) : 0; if (q >= 1) nextBlink = Math.random() < .2 ? .08 : 1.8 + Math.random() * 3; }

      const fx = FX[e.fx];
      if (fx && (fxClock -= dt) < 0) { fxClock = fx.every; puff(fx); }
      bits = bits.filter(b => { b.t += dt; const q = b.t / b.life; if (q >= 1) { b.el.remove(); return false; }
        b.el.setAttribute('transform', `translate(${f(b.x + b.vx * b.t + 5 * s(b.t * 4 + b.ph))} ${f(b.y + b.vy * b.t)}) scale(${f(b.s * Math.min(1, q * 6) * (q < .16 ? 1.15 : 1))})`);
        b.el.setAttribute('opacity', f(Math.min(1, (1 - q) * 3))); return true; });
    }

    function puff(fx) {
      const g = document.createElementNS(NS, 'g'), i = fxN++, [x, y0] = fx.at(i), [vx, v] = typeof fx.v === 'function' ? fx.v(i) : fx.v;
      g.innerHTML = fx.d; P.fx.appendChild(g);
      g.setAttribute('transform', `translate(${x} ${y0})`);
      bits.push({ el: g, x, y: y0, vx, vy: v, t: 0, life: fx.life, s: (fx.scale || 1) * (.85 + Math.random() * .35), ph: fxN });
    }
    function clearFx() { bits.forEach(b => b.el.remove()); bits = []; fxClock = .15; }
    function settle() { for (const k in sp) { sp[k].x = sp[k].to; sp[k].v = 0; } draw(); }

    let raf = 0, last = 0;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      let dt = Math.min((now - last) / 1000 || 0, .05); last = now;
      const k = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < k; i++) step(dt / k);
      draw();
    }

    const quiet = opt.still || calm;
    const api = {
      svg, state: st,
      express(name) { if (!EXPRESSIONS[name]) return; st.expression = name; mood = null; clearFx(); aim(); dress();
        if (quiet) { settle(); if (!opt.still && FX[EXPRESSIONS[name].fx]) puff(FX[EXPRESSIONS[name].fx]); } else { sp.sq.v += name === 'surprised' || name === 'starry' ? 3 : -2.4; if (name === 'surprised') launch(300); } },
      wear(name) { if (!OUTFITS[name]) return; st.outfit = name; dress(); if (quiet) return settle(); sp.hatY.x = -95; sp.hatY.v = 0; sp.hatR.x = 10; sp.bw.v += 2.2; sp.cape.v += 90; setTimeout(() => { sp.sq.v -= 2.6; }, 130); },
      paint(name) { if (!COLORS[name]) return; st.color = name; dress(); if (quiet) settle(); else sp.bw.v += 1.8; },
      squareness(n) { st.n = clamp(+n || 3, 2, 8); shape(); if (!quiet) sp.sq.v += .5; },
      springiness(v) { st.spring = clamp(+v, 0, 1); },
      act(name) { if (quiet) return; if (name === 'hop') launch(520); else { action = { name, t: 0, rot: 0 }; if (name === 'flip') launch(640); } },
      poke() { if (quiet) return; mood = 'laughing'; moodEnd = clock + 1.1; clearFx(); aim(); sp.sq.v -= 4.5; sp.sway.v += 260; },
      push(dx) { if (quiet) return; const v = clamp(dx, -40, 40); sp.lean.v += v * 5; sp.sway.v -= v * 16; sp.hatR.v -= v * 1.5; },
      squish() { if (!quiet) sp.sq.v -= 4.2; },
      look(x, y1) { sp.lx.to = clamp(x, -1, 1); sp.ly.to = clamp(y1, -1, 1); },
      pause() { cancelAnimationFrame(raf); raf = 0; },
      resume() { if (!quiet && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } },
      destroy() { cancelAnimationFrame(raf); off.forEach(u => u()); svg.remove(); }
    };

    const off = [], on = (el, ev, fn) => { el.addEventListener(ev, fn); off.push(() => el.removeEventListener(ev, fn)); };
    shape(); dress(); settle();
    if (!quiet) {
      if (opt.follow !== false) on(window, 'pointermove', e => { const r = svg.getBoundingClientRect(); api.look((e.clientX - r.left - r.width / 2) / 320, (e.clientY - r.top - r.height * .62) / 260); });
      // drag to pick Huby up, tap to tickle
      if (opt.drag !== false) {
      P.root.style.cursor = 'grab'; P.root.style.touchAction = 'none';
      on(P.root, 'pointerdown', e => { held = { px: e.clientX, py: e.clientY, k: 440 / svg.getBoundingClientRect().width, dx: 0, dy: 0, moved: false }; e.preventDefault(); });
      on(window, 'pointermove', e => { if (!held) return; held.dx = clamp((e.clientX - held.px) * held.k, -150, 150); held.dy = clamp((e.clientY - held.py) * held.k, -150, 60);
        if (!held.moved && Math.hypot(held.dx, held.dy) > 8) { held.moved = true; mood = 'surprised'; moodEnd = 0; clearFx(); aim(); } });
      const drop = () => { if (!held) return; const tap = !held.moved; held = null; if (tap) api.poke(); else moodEnd = clock + .5; };
      on(window, 'pointerup', drop); on(window, 'pointercancel', drop);
      }
      raf = requestAnimationFrame(frame);
    }
    return api;
  }

  root.Huby = { create, EXPRESSIONS, OUTFITS, COLORS };
})(window);

/* ---------- Huby on mrcodershub.com: the helper in the bottom-right corner, beside the WhatsApp button ----------
 * Settings are here. To switch him off, delete the last block of js/site.js.
 */
{
const FESTIVE_UNTIL = new Date('2027-01-01T00:00:00+05:30');   // Christmas hat until midnight at the end of 31 December 2026 (IST), then the MR Coders Hub hoodie
const OUTFIT = new Date() < FESTIVE_UNTIL ? 'festive' : 'crew';
const root = document.currentScript.src.replace(/js\/mascot\.js.*$/, '');
const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
const students = /internship|student|careers/.test(location.pathname);
const HELLO = students ? "Hi, I'm Huby! Looking for an internship or project?"
  : page === 'portfolio' ? "Hi, I'm Huby! Want a website like these?"
  : page === 'contact' ? "Hi, I'm Huby! Send us your idea. We'd love to hear it."
  : "Hi, I'm Huby! Planning a website or app?";
const LINKS = students
  ? [['Apply now', 'careers.html#apply'], ['Internship programme', 'internship-in-chennai.html'], ['Student projects', 'student-projects-chennai.html']]
  : [['Hire us', 'contact.html#consult'], ['See our work', 'portfolio.html'], ['Internships & projects', 'internship-in-chennai.html']];
const store = { get(s, k) { try { return window[s].getItem(k); } catch { return null; } }, set(s, k) { try { window[s].setItem(k, '1'); } catch { /* private mode */ } } };

if (!document.querySelector('.huby')) {
const css = document.createElement('style');
css.textContent = `
.huby{position:fixed;right:84px;bottom:14px;z-index:28;font:500 15px/1.45 var(--b,system-ui,sans-serif);color:#0d1b2e;transition:opacity .3s,visibility .3s,transform .5s cubic-bezier(.3,1.4,.5,1)}
.huby.huby.held{z-index:60;transition:none}.huby.held .huby-btn{cursor:grabbing}
.wa:hover~.huby:not(.moved),.wa:focus-visible~.huby:not(.moved){transform:translateX(-126px)}
.huby.away{opacity:0;visibility:hidden}
.huby.gone{display:none}
.huby-back{position:fixed;right:0;bottom:92px;z-index:28;display:flex;align-items:center;height:44px;padding:0 8px 0 10px;border:0;border-radius:16px 0 0 16px;background:#0b2a4f;color:#fff;font:600 14px var(--h,system-ui,sans-serif);cursor:pointer;box-shadow:0 12px 26px -10px rgba(11,42,79,.6)}
.huby-back[hidden]{display:none}
.huby-back svg{width:30px;height:20px;flex:none}
.huby-back span{max-width:0;overflow:hidden;white-space:nowrap;transition:max-width .35s,margin .35s}
.huby-back.tell span,.huby-back:hover span,.huby-back:focus-visible span{max-width:130px;margin-right:8px}
.huby-back:focus-visible{outline:3px solid #f7860a;outline-offset:2px}
.huby-btn{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;display:block;width:72px;height:95px;padding:0;border:0;background:none;cursor:grab;-webkit-tap-highlight-color:transparent;border-radius:24px}
.huby-btn:focus-visible,.huby-box a:focus-visible,.huby-box button:focus-visible{outline:3px solid #0063a8;outline-offset:2px}
.huby-btn svg{display:block;width:100%;height:100%;pointer-events:none}
.huby-box{position:absolute;width:max-content;max-width:min(276px,calc(100vw - 28px));padding:14px 16px;background:#fff;border:1px solid #e3e8ef;border-radius:20px;box-shadow:0 24px 50px -18px rgba(11,42,79,.45);opacity:0;visibility:hidden;transform:scale(.9);transform-origin:50% 100%;transition:opacity .2s,transform .35s cubic-bezier(.2,1.5,.4,1),visibility .2s}
.huby.say .huby-box,.huby.open .huby-box{opacity:1;visibility:visible;transform:none}
.huby-box p{margin:0;padding-right:28px;font:600 16px/1.35 var(--h,system-ui,sans-serif);color:#0b2a4f}
.huby-links{display:none;gap:8px;margin-top:14px}
.huby.open .huby-links{display:grid}
.huby.open .huby-box{width:min(276px,calc(100vw - 28px));padding:16px;max-height:calc(100vh - 16px);overflow-y:auto}
.huby.moved,.huby.open{z-index:45}
.huby-links a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 14px;border-radius:999px;background:#f3f6fa;color:#0b2a4f;font-weight:600;text-decoration:none}
.huby-links a:first-child{background:#0b2a4f;color:#fff}
.huby-links a.huby-wa{background:#1f8f4e;color:#fff}
.huby-links a svg{width:20px;height:20px}
.huby-links a:hover{filter:brightness(.94)}
.huby-x{position:absolute;top:4px;right:4px;width:44px;height:44px;border:0;background:none;color:#5a6679;cursor:pointer;border-radius:50%}
.huby-hide,.huby-home{display:none;width:100%;min-height:44px;margin:4px 0 -10px;border:0;background:none;color:#5a6679;font:500 14px var(--b,system-ui,sans-serif);cursor:pointer}
.huby.open .huby-hide,.huby.open .huby-home:not([hidden]){display:block}
@media(max-width:700px){.huby{right:80px;bottom:16px}.huby-btn{width:60px;height:79px}}
@media(prefers-reduced-motion:reduce){.huby,.huby-box,.huby-back span{transition:none}}
@media print{.huby,.huby-back{display:none}}`;
document.head.append(css);

const box = document.createElement('div');
box.className = 'huby';
const wa = (window.MRCH && window.MRCH.wa) || '919360739559';
const icon = document.querySelector('.wa svg');
box.innerHTML = `<div class="huby-box" id="hubyBox"><p></p><button type="button" class="huby-x" aria-label="Close message"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="huby-links"></div><button type="button" class="huby-home" hidden>Move Huby back to the corner</button><button type="button" class="huby-hide">Hide Huby for now</button></div><button type="button" class="huby-btn" aria-label="Huby, the MR Coders Hub helper: chat, or drag to move" aria-expanded="false" aria-controls="hubyBox"></button>`;
const q = (s) => box.querySelector(s), btn = q('.huby-btn'), links = q('.huby-links');
q('p').textContent = HELLO;
for (const [t, href] of LINKS) { const a = document.createElement('a'); a.href = root + href; a.textContent = t; links.append(a); }
const w = document.createElement('a');
w.className = 'huby-wa'; w.target = '_blank'; w.rel = 'noopener';
w.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Hi MR Coders Hub, I have a question');
if (icon) w.append(icon.cloneNode(true));
w.append('WhatsApp us'); links.append(w);
document.body.append(box);

const huby = window.Huby.create(btn, { expression: 'calm', outfit: OUTFIT, color: 'brand', view: '100 104 240 316', drag: false, limbs: false });
huby.svg.style.overflow = 'visible';
huby.svg.setAttribute('aria-hidden', 'true');

let calm = 0, hush = 0, hidden = false, moved = false, mood = 'calm', drag = null, noClick = false;
const line = q('.huby-box p');
const clampTo = (v, a, b) => Math.min(Math.max(v, a), Math.max(a, b));
let chat = null, wanted = false;
const isOpen = () => !!chat && chat.open || box.classList.contains('open');
const feel = (name, ms) => { clearTimeout(calm); mood = name; huby.express(name); if (ms) calm = setTimeout(() => { mood = 'calm'; huby.express('calm'); }, ms); };

// Messages float above him. The menu opens on his right, or on his left near the right edge.
// On phones, where neither side has room, it goes above or below, and never over him.
const bubble = q('.huby-box');
const place = () => {
const r = btn.getBoundingClientRect(), W = bubble.offsetWidth, H = bubble.offsetHeight, vw = document.documentElement.clientWidth, vh = innerHeight, w = r.width, h = r.height;
let px = r.left, x = clampTo(px + w / 2 - W / 2, 14, vw - 14 - W), y = r.top - H - 10, from = '50% 100%';
const beside = (right) => { x = right ? px + w + 8 : px - W - 8; y = clampTo(r.top + h / 2 - H / 2, 8, vh - 8 - H); from = right ? '0 50%' : '100% 50%'; };
const under = () => { y = r.bottom + 8; from = '50% 0'; };
if (!isOpen()) { if (y < 8) under(); }
else if (px + w + 8 + W + 8 <= vw) beside(true);
else if (px - W - 8 >= 8) beside(false);
else if (y >= 8) { /* above */ }
else if (r.bottom + 8 + H <= vh - 8) under();
else { // no room anywhere: he steps to the nearest edge until the menu closes
const toLeft = px + w / 2 < vw / 2; px = toLeft ? 4 : vw - w - 4;
box.style.cssText = `left:${px}px;top:${r.top}px;right:auto;bottom:auto`; beside(toLeft);
}
bubble.style.transformOrigin = from;
bubble.style.left = x - px + 'px'; bubble.style.top = y - r.top + 'px';
};
const say = (text, ms) => {
if (isOpen()) return;
clearTimeout(hush); line.textContent = text; box.classList.add('say'); place();
hush = setTimeout(() => box.classList.remove('say'), ms);
};
const dock = () => {
if (!chat || !chat.open) return;
const r = btn.getBoundingClientRect(), W = chat.el.offsetWidth, H = chat.el.offsetHeight, vw = document.documentElement.clientWidth;
let x = r.right + 10, y = clampTo(r.bottom - H, 12, innerHeight - H - 12);
if (x + W > vw - 12) x = r.left - W - 10;
if (x < 12) { x = clampTo(r.left + r.width / 2 - W / 2, 12, vw - W - 12); y = clampTo(r.top - H - 10, 12, innerHeight - H - 12); }
chat.el.style.left = x + 'px'; chat.el.style.top = y + 'px';
};
const open = (on) => {
clearTimeout(hush); box.classList.remove('say');
wanted = on;
if (!on) { box.classList.remove('open'); if (chat) chat.show(false); btn.setAttribute('aria-expanded', 'false'); feel('calm'); reset(); return; }
btn.setAttribute('aria-expanded', 'true'); feel('happy'); huby.act('hop');
load().then(() => {
if (!wanted) return;
chat.home(moved); chat.show(true); dock(); chat.focus();
}, () => { if (wanted) { box.classList.add('open'); line.textContent = HELLO; place(); } });
};
let loading = null;
const load = () => loading || (loading = new Promise((done, fail) => {
const s = document.createElement('script');
s.src = root + 'js/huby-chat.js?v=2';
s.onload = () => {
chat = window.HubyChat.create({ root, wa, hello: HELLO, start: students ? LINKS.slice(0, 1) : [],
onClose: () => { open(false); btn.focus(); }, onHome: () => q('.huby-home').click(), onHide: () => q('.huby-hide').click(),
onMood: (m) => { if (!hidden) feel(m, m === 'thinking' ? 0 : 2600); } });
btn.setAttribute('aria-controls', 'hubyChat'); done();
};
s.onerror = () => { s.remove(); loading = null; fail(); };
document.body.append(s);
}));

/* moving him: x and y are 0..1 of the free space, so he keeps his spot when the window changes size */
const home = q('.huby-home');
const free = () => [Math.max(1, document.documentElement.clientWidth - btn.offsetWidth - 8), Math.max(1, innerHeight - btn.offsetHeight - 8)];
let spot = null;
const show = () => { if (!spot) return; const [fx, fy] = free(); box.style.cssText = `left:${4 + spot[0] * fx}px;top:${4 + spot[1] * fy}px;right:auto;bottom:auto`; };
const moveTo = (x, y) => { const [fx, fy] = free(); spot = [clampTo((x - 4) / fx, 0, 1), clampTo((y - 4) / fy, 0, 1)]; moved = true; box.classList.add('moved'); box.classList.remove('away'); home.hidden = false; show(); };
const remember = () => { try { localStorage.setItem('hubySpot', JSON.stringify(spot)); } catch { /* private mode */ } };
// never leave him covering the WhatsApp button
const clearWa = () => {
const el = document.querySelector('.wa'); if (!el) return;
const a = el.getBoundingClientRect(), r = btn.getBoundingClientRect();
if (r.right > a.right - 58 && r.left < a.right && r.bottom > a.top && r.top < a.bottom) moveTo(a.right - 58 - r.width - 8, r.top);
};
try { const s = JSON.parse(localStorage.getItem('hubySpot')); if (Array.isArray(s) && s.length === 2 && s.every((v) => v >= 0 && v <= 1)) { const [fx, fy] = free(); moveTo(4 + s[0] * fx, 4 + s[1] * fy); clearWa(); } } catch { /* nothing saved */ }
const reset = () => { if (spot) show(); else box.style.cssText = ''; };
addEventListener('resize', () => { reset(); if (box.classList.contains('open')) place(); dock(); });

btn.addEventListener('pointerdown', (e) => {
if (e.button) return;
noClick = false;
const r = btn.getBoundingClientRect();
drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, lx: e.clientX, dir: 0, turns: [], on: false, dizzy: false };
btn.setPointerCapture(e.pointerId);
});
btn.addEventListener('pointermove', (e) => {
if (!drag || e.pointerId !== drag.id) return;
if (!drag.on) {
if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
drag.on = true; if (isOpen()) open(false);
box.classList.add('held'); feel('surprised'); say('Whee!', 1200);
}
const dx = e.clientX - drag.lx, dir = Math.sign(dx);
if (Math.abs(dx) > 3) {
if (drag.dir && dir !== drag.dir) { drag.turns.push(e.timeStamp); drag.turns = drag.turns.filter((t) => e.timeStamp - t < 1300); }
drag.dir = dir;
if (!drag.dizzy && drag.turns.length >= 5) { drag.dizzy = true; feel('dizzy'); say('Whoa, I feel dizzy!', 2200); }
}
drag.lx = e.clientX;
moveTo(e.clientX - drag.ox, e.clientY - drag.oy);
huby.push(dx);
if (box.classList.contains('say')) place();
});
const drop = (e) => {
if (!drag || e.pointerId !== drag.id) return;
const d = drag; drag = null; if (!d.on) return;
noClick = true; box.classList.remove('held'); clearWa(); remember(); huby.squish();
if (d.dizzy) feel('dizzy', 2600);
else { const n = Math.floor(Math.random() * 3); feel(['happy', 'inLove', 'starry'][n], 3000); say(['Nice spot!', 'I love it here!', 'Great view from here!'][n], 2200); }
};
btn.addEventListener('pointerup', drop);
btn.addEventListener('pointercancel', drop);
btn.addEventListener('dragstart', (e) => e.preventDefault());

// arrow keys move him too
btn.addEventListener('keydown', (e) => {
const k = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (!k) return;
e.preventDefault(); const r = btn.getBoundingClientRect(); moveTo(r.left + k[0], r.top + k[1]); huby.push(k[0]); remember();
if (mood !== 'surprised') feel('surprised', 900);
});

// one tap opens the links, a lot of quick taps tickles him
let taps = [];
btn.addEventListener('click', (e) => {
if (noClick) { noClick = false; return; }
if (touching && e.detail && performance.now() - cleaned < 700) return;      // a tap that brushed snow off should not open the chat
taps = [...taps.filter((t) => e.timeStamp - t < 1800), e.timeStamp];
if (taps.length >= 4) { taps = []; if (isOpen()) open(false); feel('laughing', 2400); huby.squish(); say('Hey, that tickles!', 2200); return; }
open(!(isOpen() || wanted));
});
home.addEventListener('click', () => { open(false); spot = null; moved = false; box.style.cssText = ''; box.classList.remove('moved'); home.hidden = true; try { localStorage.removeItem('hubySpot'); } catch { /* private mode */ } feel('winking', 1800); });
q('.huby-x').addEventListener('click', () => open(false));

// hiding leaves a small tab with his eyes at the screen edge, which brings him back
const back = document.createElement('button');
back.type = 'button'; back.className = 'huby-back'; back.hidden = true; back.setAttribute('aria-label', 'Bring Huby back');
back.innerHTML = '<span>Bring Huby back</span><svg viewBox="0 0 30 20" aria-hidden="true"><rect x="1" y="1" width="28" height="18" rx="8" fill="#0d0f18" stroke="#4fa9f0" stroke-width="2"/><rect x="8" y="5.5" width="4.5" height="9" rx="2.2" fill="#bef4ff"/><rect x="17.5" y="5.5" width="4.5" height="9" rx="2.2" fill="#bef4ff"/></svg>';
document.body.append(back);
const hide = () => { hidden = true; if (isOpen()) open(false); clearTimeout(calm); clearTimeout(hush); box.classList.remove('say'); box.classList.add('gone'); back.hidden = false; huby.pause(); };
q('.huby-hide').addEventListener('click', () => { hide(); store.set('sessionStorage', 'hubyHidden'); back.focus({ preventScroll: true }); back.classList.add('tell'); setTimeout(() => back.classList.remove('tell'), 4000); });
back.addEventListener('click', () => {
hidden = false; try { sessionStorage.removeItem('hubyHidden'); } catch { /* private mode */ }
back.hidden = true; box.classList.remove('gone', 'away'); reset(); huby.resume();
btn.focus({ preventScroll: true }); feel('happy', 3000); huby.act('hop'); say("I'm back!", 2400); awake();
});
if (store.get('sessionStorage', 'hubyHidden')) hide();
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (isOpen() || wanted)) { open(false); btn.focus(); } });
document.addEventListener('click', (e) => { if (box.classList.contains('open') && !box.contains(e.target)) open(false); });

// reactions to what the visitor does on the page
const idleMood = () => !hidden && !drag && !isOpen() && mood === 'calm';
btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && idleMood()) feel('curious', 1500); });
document.addEventListener('pointerover', (e) => {
if (e.pointerType !== 'mouse' || !idleMood() || box.contains(e.target)) return;
const a = e.target.closest && e.target.closest('.wa,.btn-stu');
if (a) feel(a.matches('.wa') ? 'inLove' : 'starry', 1600);
});
document.addEventListener('focusin', (e) => { if (idleMood() && e.target.matches('form input,form textarea,form select') && !(chat && chat.el.contains(e.target))) feel('thinking', 2600); });
document.addEventListener('submit', (e) => { if (!hidden && e.target.matches('form[data-wa]')) { feel('starry', 5000); huby.act('flip'); say('Thank you!', 3000); } });

// winter: snow on his visor (js/winter.js)
let cleaned = -1e4, touching = false;
btn.addEventListener('pointerdown', (e) => { touching = e.pointerType === 'touch'; }, true);
addEventListener('mrch:snowy', () => { if (!hidden && !isOpen() && !drag) { feel('sad', 5000); say("Brr, I can't see! Please brush the snow off me.", 5000); } });
addEventListener('mrch:cleared', () => { cleaned = performance.now(); if (!hidden && !isOpen() && !(drag && drag.on)) { feel('inLove', 3200); huby.act('hop'); say('Thank you! Now I can see clearly.', 3200); } });
addEventListener('mrch:snowman', () => { if (!hidden && !isOpen() && !drag) { feel('starry', 4500); huby.act('hop'); say('Wow, you built a snowman!', 3600); } });

// dozes off after 30 quiet seconds, wakes when something moves
let nap = 0;
const awake = () => {
if (hidden) return;
if (mood === 'sleepy') feel('surprised', 900);
clearTimeout(nap); nap = setTimeout(() => { if (idleMood()) feel('sleepy'); else awake(); }, 30000);
};
for (const t of ['pointermove', 'pointerdown', 'keydown', 'scroll']) addEventListener(t, awake, { passive: true });
awake();

// says hello once per visit
if (!store.get('sessionStorage', 'hubyHello')) setTimeout(() => {
if (hidden || isOpen() || drag || moved) return;
store.set('sessionStorage', 'hubyHello');
feel('happy', 6000); huby.act('wave'); say(HELLO, 5500);
setTimeout(() => { if (!hidden && !isOpen() && !drag && !moved) { feel('winking', 3500); say('You can drag me anywhere!', 3500); } }, 6200);
}, 1500);

// steps aside for the footer, unless the visitor chose his place
const foot = document.querySelector('footer');
if (foot && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => { const away = e.isIntersecting && !moved && !drag && !(chat && chat.open); box.classList.toggle('away', away); if (away && box.classList.contains('open')) open(false); }, { rootMargin: '0px 0px -120px 0px' }).observe(foot);
}
}
