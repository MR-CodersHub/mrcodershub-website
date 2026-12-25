/* ---------- Huby chat: visitors type a question, Huby answers from the website's own facts ----------
 * No AI service, no API key, nothing is stored on a server. The chat stays in the visitor's browser
 * (this visit only), and reaches the team only when the visitor taps a WhatsApp button and sends it.
 * To change an answer, edit TOPICS below. Loaded by js/mascot.js.
 */
{
const PHONE = '+91 93607 39559', PHONE2 = '+91 72002 21422', MAIL = 'info@mrcodershub.com';
const ADDRESS = '9th Street, Kamaraj Nagar, Avadi, Chennai 600071';
const MAP = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('MR Coders Hub, ' + ADDRESS);

const QUOTE = { t: 'Get a quote', ask: 'I want a quote' };
const WA = { t: 'WhatsApp us', wa: 'Hi MR Coders Hub, I have a question' };
const CALL = { t: 'Call us', href: 'tel:+919360739559' };
const page = (t, href) => ({ t, page: href });
const say = (t, ask) => ({ t, ask: ask || t });
const START = [say('Our services'), say('Pricing'), say('Internships'), say('Our work'), QUOTE, say('Contact')];

/* keys: words or phrases a visitor might type (English and everyday Tanglish). A phrase counts more than a word. */
const TOPICS = {
  hello: { keys: 'hi|hello|hey|hii|helo|vanakkam|good morning|good evening|good afternoon|namaste',
    a: "Hello! I'm Huby. Ask me about websites, apps, marketing or internships.", c: START },
  thanks: { keys: 'thanks|thank you|thank u|nandri|super|great|awesome|nice|cool|ok thanks', a: "You're welcome! Anything else I can help with?", c: [say('Our services'), say('Contact')] },
  bye: { keys: 'bye|goodbye|see you|good night|tata', a: 'Bye! Come back any time.', c: [] },
  bot: { keys: 'who are you|are you human|are you a bot|are you real|your name|what are you|are you ai|robot',
    a: "I'm Huby, the MR Coders Hub helper. I'm an automated assistant, not a person. For a person, WhatsApp or call the team.", c: [WA, CALL] },
  human: { keys: 'human|real person|talk to someone|talk to a person|speak to|call me|callback|call back|agent|support team|customer care',
    a: `Of course. WhatsApp us, or call ${PHONE} or ${PHONE2}.`, c: [WA, CALL] },
  founder: { keys: 'founder|co founder|owner|ceo|boss|director|who started|who founded|who owns mr coders|who runs|head of the company|sakthi|sakthivel',
    a: 'Sakthivel is our Founder.', c: [page('About us', 'about.html'), say('Contact')] },
  about: { keys: 'about|who is mr coders|what is mr coders|company|agency|mr coders hub|what do you do|neenga enna',
    a: 'MR Coders Hub is a digital agency in Avadi, Chennai. We build websites, apps and software, market businesses online, and train students through internships and projects.',
    c: [say('Our services'), say('Our work'), page('About us', 'about.html')] },
  services: { keys: 'service|services|our services|what can you do|what you offer|offer|help with my business|enna pannuvinga',
    a: 'We do three things:\n• Build: websites, e-commerce, web and mobile apps, custom software\n• Support: updates, fixes, security\n• Grow: social media, SEO, AEO, GEO and ads\nWhich one do you need?',
    c: [say('Website'), say('Mobile app'), say('Software'), say('Digital marketing'), say('Maintenance'), page('All services', 'services.html')] },
  website: { keys: 'website|web site|webpage|web development|web design|landing page|portfolio site|business site|site venum|website venum|redesign',
    a: 'We build business websites, landing pages and web apps: mobile-first, fast and ready for SEO. We can also redesign your current site.',
    c: [QUOTE, say('How much?', 'website price'), page('Web development', 'web-development-chennai.html'), page('See our work', 'portfolio.html')] },
  shop: { keys: 'ecommerce|e commerce|online store|online shop|shopping|sell online|cart|payment gateway',
    a: 'Yes, we build online stores and shopping apps, with product catalogue, cart, orders and payment gateway connections.',
    c: [QUOTE, page('See our work', 'portfolio.html')] },
  app: { keys: 'app|mobile app|android|ios|iphone|application|app venum|flutter',
    a: 'We build mobile apps and web apps: booking, selling, portals and dashboards. Support and new features continue after launch.',
    c: [QUOTE, say('How much?', 'app price'), page('App development', 'app-development-chennai.html')] },
  software: { keys: 'software|crm|billing|inventory|erp|automation|booking system|management system|dashboard|invoice',
    a: 'We build custom software around how you work: CRM, billing, inventory, booking and automation.',
    c: [QUOTE, page('Custom software', 'custom-software-development-chennai.html')] },
  marketing: { keys: 'marketing|digital marketing|promote|promotion|grow my business|leads|more customers|branding',
    a: 'We handle social media, SEO, AI search (AEO and GEO) and ads as one team, with a plain-language report every month.',
    c: [say('Social media'), say('SEO'), say('Ads'), QUOTE, page('Digital marketing', 'digital-marketing-chennai.html')] },
  social: { keys: 'social media|instagram|facebook|linkedin|reels|posts|insta page|content',
    a: 'We manage Instagram, Facebook and LinkedIn: content, reels and page care. You approve the content calendar before anything is published.',
    c: [QUOTE, page('Social media marketing', 'social-media-marketing-chennai.html')] },
  seo: { keys: 'seo|google ranking|rank on google|google search|google maps|first page|search engine|ranking',
    a: 'We do SEO and local SEO. Google Maps visibility often improves in 1 to 2 months; organic rankings usually build over 3 to 6 months. No honest agency can guarantee number one.',
    c: [QUOTE, page('SEO services', 'seo-services-chennai.html')] },
  geo: { keys: 'aeo|geo|chatgpt|gemini|perplexity|ai search|ai overview|answer engine',
    a: 'AEO and GEO help AI answers (Google AI Overviews, ChatGPT, Gemini, Perplexity) mention your business. Good SEO is the base. Nobody can guarantee what an AI will say.',
    c: [QUOTE, page('AEO and GEO', 'aeo-geo-services.html')] },
  ads: { keys: 'ads|ad|google ads|meta ads|youtube ads|campaign|advertisement|advertising|facebook ads|instagram ads',
    a: 'We run Google, Meta and YouTube campaigns built for leads and sales. Your ad spend is separate from our fee, and both are shown in the quote.',
    c: [QUOTE, page('Ads and campaigns', 'google-meta-ads-chennai.html')] },
  support: { keys: 'maintenance|support|update my site|fix my site|bug|hacked|backup|amc|broken website|website not working',
    a: 'We offer updates, fixes, backups and security, monthly or one-time. We can usually support a site another company built, after reviewing it.',
    c: [QUOTE, WA, page('Maintenance and support', 'website-maintenance-support.html')] },
  price: { keys: 'price|pricing|cost|rate|charges|how much|budget|quotation|estimate|evlo|evvalavu|amount|package|cheap',
    a: "Price depends on the scope, so I don't quote a number here. Try the estimator, or tell me what you need and send it to the team for an exact quote. The consultation is free.",
    c: [page('Price estimator', 'pricing.html'), QUOTE] },
  time: { keys: 'how long|how many days|timeline|delivery time|duration|when can|deadline|evlo naal',
    a: 'The timeline depends on the scope. After a short discovery call we share the scope, timeline and quote together.', c: [QUOTE, CALL] },
  process: { keys: 'process|how do you work|how does it work|steps|how to start|get started',
    a: 'Discover your goals, design the screens with you, build and test, then launch and support.', c: [QUOTE, say('Contact')] },
  work: { keys: 'work|our work|portfolio|projects done|clients|previous|examples|samples|demo|case study',
    a: 'Some of our clients: Sivam iTech, Bushra Matriculation School, Jet Cabs, Natchathra Foods, Agilan Keyboardist Academy, V.M.M Traders and Cravefinity.',
    c: [page('See the portfolio', 'portfolio.html'), page('Industries we serve', 'industries.html'), QUOTE] },
  intern: { keys: 'intern|internship|internships|training|course|learn|fresher|student internship|intern venum|placement training',
    a: 'Our internship is 3 months on live client projects in Avadi, Chennai. Two tracks: web development, or digital marketing and SEO. You finish with a portfolio and career support.',
    c: [say('Fees and batch dates'), say('Placement help'), page('Apply now', 'careers.html#apply'), page('Internship details', 'internship-in-chennai.html')] },
  fees: { keys: 'fees|fee|fees and batch|batch|batch date|internship price|internship cost|internship fees|course fees|stipend|salary',
    a: `For current internship fees, stipend questions and the next batch date, call ${PHONE} or message us on WhatsApp.`,
    c: [{ t: 'Ask on WhatsApp', wa: 'Hi MR Coders Hub, please share the internship fees and next batch date.' }, CALL] },
  place: { keys: 'placement|placement help|job after|certificate|certification|interview preparation',
    a: "Career support includes interview preparation and placement assistance after you complete the internship. For certificate details, please ask the team.",
    c: [page('Apply now', 'careers.html#apply'), { t: 'Ask on WhatsApp', wa: 'Hi MR Coders Hub, I have a question about the internship certificate and placement.' }] },
  projects: { keys: 'student project|college project|final year|final year project|academic project|mini project|ieee',
    a: 'We guide student projects in web, apps and digital marketing. IEEE-based research from our students is on the blog.',
    c: [page('Student projects', 'student-projects-chennai.html'), page('Research papers', 'blog.html'), WA] },
  jobs: { keys: 'job|jobs|work from home|wfh|vacancy|hiring|career|careers|openings|resume|join your team|velai',
    a: `To join our team, email your resume and portfolio to ${MAIL}.`, c: [{ t: 'Email resume', href: 'mailto:' + MAIL }, page('Careers', 'careers.html')] },
  where: { keys: 'where|address|location|office|visit|map|directions|enga|located|chennai|avadi',
    a: `We're at ${ADDRESS}.`, c: [{ t: 'Open in Maps', href: MAP }, CALL] },
  contact: { keys: 'contact|phone|number|mobile number|call|email|mail|whatsapp|reach you|contact number',
    a: `Phone: ${PHONE} or ${PHONE2}\nEmail: ${MAIL}\nAddress: ${ADDRESS}`, c: [WA, CALL, page('Contact page', 'contact.html')] },
  hours: { keys: 'timing|timings|open now|working hours|office hours|opening|holiday|sunday',
    a: `I don't have our office hours. Please call ${PHONE} or message us before visiting.`, c: [WA, CALL] },
  privacy: { keys: 'privacy|my data|personal data|data safe|terms',
    a: 'This chat stays in your browser. Nothing reaches our team unless you tap a WhatsApp button and send the message.',
    c: [page('Privacy policy', 'privacy-policy.html')] },
  xmas: { keys: 'christmas|xmas|new year|snow|snowman|merry', a: 'Merry Christmas and a happy New Year from all of us at MR Coders Hub! 🎄', c: [say('Our services')] },
};

const norm = (s) => ' ' + s.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
// one typo (a swap, a missing, extra or wrong letter) still matches longer words
const near = (a, b) => {
  if (a === b) return true;
  if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0; while (a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)
    || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
};
const INDEX = Object.entries(TOPICS).map(([id, t]) => [id, t.keys.split('|').map((k) => norm(k).trim())]);
const WEAK = { website: .9, hello: .4, thanks: .4, about: .6, services: .7, where: .8, contact: .8, work: .7 };

function match(text, last) {
  const t = norm(text), words = t.trim().split(' ');
  const scores = {};
  for (const [id, keys] of INDEX) {
    let s = 0;
    for (const k of keys) {
      const n = k.split(' ').length;
      if (n > 1) { if (t.includes(' ' + k + ' ')) s += n * 2; }
      else if (words.some((w) => w === k || w === k + 's' || near(w, k))) s += 1.5;
    }
    if (s) scores[id] = s * (WEAK[id] || 1);
  }
  const top = (skip = []) => Object.keys(scores).filter((i) => !skip.includes(i)).sort((a, b) => scores[b] - scores[a])[0];
  let id = top();
  const student = ['intern', 'fees', 'place', 'projects'];
  // "how much?" after talking about the internship means its fees
  if (scores.price && (scores.intern || (student.includes(last) && !scores.website && !scores.app && !scores.software))) id = 'fees';
  else if (scores.time && (scores.intern || student.includes(last))) return { id: 'intern', a: 'The internship lasts 3 months, working on live client projects.', c: TOPICS.intern.c };
  else if (scores.founder) id = 'founder';
  else if (scores.price) id = 'price';
  else if (scores.time) id = 'time';
  else if (id === 'hello' || id === 'thanks') id = top(['hello', 'thanks']) || id;
  return id ? { id, ...TOPICS[id] } : null;
}

const CSS = `
.hbc{position:fixed;z-index:70;display:flex;flex-direction:column;width:340px;height:min(520px,calc(100dvh - 24px));background:#fff;border:1px solid #e3e8ef;border-radius:22px;box-shadow:0 28px 60px -18px rgba(11,42,79,.5);overflow:hidden;font:500 15px/1.45 var(--b,system-ui,sans-serif);color:#0d1b2e}
.hbc[hidden]{display:none}
.hbc-head{display:flex;align-items:center;gap:10px;padding:8px 6px 8px 14px;background:#0b2a4f;color:#fff}
.hbc-head svg.face{width:34px;height:23px;flex:none}
.hbc-head b{display:block;font:700 16px/1.2 var(--h,system-ui,sans-serif)}
.hbc-head small{display:block;font-size:12px;opacity:.8}
.hbc-head div{margin-right:auto}
.hbc button{font:inherit;cursor:pointer}
.hbc-ic{width:44px;height:44px;flex:none;display:grid;place-items:center;border:0;border-radius:50%;background:none;color:inherit}
.hbc-log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:14px 12px;display:flex;flex-direction:column;gap:8px;background:#f7f9fc}
.hbc-msg{max-width:86%;padding:10px 13px;border-radius:18px;white-space:pre-line;overflow-wrap:anywhere}
.hbc-msg.bot{align-self:flex-start;background:#fff;border:1px solid #e3e8ef;border-bottom-left-radius:6px}
.hbc-msg.me{align-self:flex-end;background:#0b2a4f;color:#fff;border-bottom-right-radius:6px}
.hbc-chips{display:flex;flex-wrap:wrap;gap:6px}
.hbc-chips>*{display:inline-flex;align-items:center;min-height:38px;padding:0 13px;border:1px solid #cfd9e6;border-radius:999px;background:#fff;color:#0b2a4f;font-weight:600;font-size:14px;text-decoration:none}
.hbc-chips>.wa-chip{background:#1f8f4e;border-color:#1f8f4e;color:#fff}
.hbc-chips>:hover{filter:brightness(.95)}
.hbc-typing{display:flex;gap:4px;padding:14px}
.hbc-typing i{width:7px;height:7px;border-radius:50%;background:#8a98ab;animation:hbc-dot 1s infinite}
.hbc-typing i:nth-child(2){animation-delay:.15s}.hbc-typing i:nth-child(3){animation-delay:.3s}
@keyframes hbc-dot{40%{transform:translateY(-5px)}}
.hbc form{display:flex;gap:8px;margin:0;padding:10px;border-top:1px solid #e3e8ef}
.hbc input{flex:1;min-width:0;height:44px;padding:0 15px;border:1px solid #cfd9e6;border-radius:999px;background:#fff;color:#0d1b2e;font:500 16px var(--b,system-ui,sans-serif)}
.hbc .send{width:44px;height:44px;flex:none;display:grid;place-items:center;border:0;border-radius:50%;background:#f7860a;color:#fff}
.hbc-foot{display:flex;justify-content:center;gap:18px;padding:0 10px 6px}
.hbc-foot button{min-height:30px;border:0;background:none;color:#5a6679;font-size:13px}
.hbc-foot button[hidden]{display:none}
.hbc :focus-visible{outline:3px solid #0063a8;outline-offset:2px}
.hbc input:focus-visible{outline-offset:0}
@media(max-width:700px){.hbc{left:8px!important;right:8px;width:auto;top:auto!important;bottom:8px;height:min(560px,calc(100dvh - 70px))}}
@media(prefers-reduced-motion:reduce){.hbc-typing i{animation:none}}
@media print{.hbc{display:none}}`;

const icon = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

window.HubyChat = {
  match,
  create({ root, wa, hello, start, onClose, onHome, onHide, onMood }) {
    const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
    const el = document.createElement('section');
    el.className = 'hbc'; el.id = 'hubyChat'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Chat with Huby');
    el.innerHTML = `<div class="hbc-head"><svg class="face" viewBox="0 0 30 20" aria-hidden="true"><rect x="1" y="1" width="28" height="18" rx="8" fill="#0d0f18" stroke="#4fa9f0" stroke-width="2"/><rect x="8" y="5.5" width="4.5" height="9" rx="2.2" fill="#bef4ff"/><rect x="17.5" y="5.5" width="4.5" height="9" rx="2.2" fill="#bef4ff"/></svg><div><b>Huby</b><small>Automated helper, MR Coders Hub</small></div><button type="button" class="hbc-ic x" aria-label="Close chat">${icon('M6 6l12 12M18 6 6 18')}</button></div><div class="hbc-log" role="log" aria-live="polite"></div><form><input type="text" maxlength="300" placeholder="Type your question…" aria-label="Type your question" autocomplete="off" enterkeyhint="send"><button class="send" aria-label="Send">${icon('M5 12h13M13 6l6 6-6 6')}</button></form><div class="hbc-foot"><button type="button" class="home" hidden>Move Huby back</button><button type="button" class="hide">Hide Huby</button></div>`;
    document.body.append(el);
    const q = (s) => el.querySelector(s), log = q('.hbc-log'), input = q('input');
    let history = [], last = '', quote = null, chips = null, queue = 0;
    try { const s = JSON.parse(sessionStorage.getItem('hubyChat')); if (s) ({ history = [], last = '', quote = null } = s); } catch { /* nothing saved */ }
    const save = () => { try { sessionStorage.setItem('hubyChat', JSON.stringify({ history: history.slice(-30), last, quote })); } catch { /* private mode */ } };
    const down = () => { log.scrollTop = log.scrollHeight; };
    const bubble = (who, text) => { const d = document.createElement('div'); d.className = 'hbc-msg ' + who; d.textContent = text; log.append(d); return d; };
    const chip = (c) => {
      const link = c.page || c.href || c.wa;
      const b = document.createElement(link ? 'a' : 'button');
      b.textContent = c.t;
      if (c.page) b.href = root + c.page;
      else if (link) { b.href = c.href || 'https://wa.me/' + wa + '?text=' + encodeURIComponent(c.wa); if (!/^(tel|mailto):/.test(b.href)) { b.target = '_blank'; b.rel = 'noopener'; } if (c.wa) b.className = 'wa-chip'; }
      else { b.type = 'button'; b.addEventListener('click', (e) => { e.stopPropagation(); send(c.ask); }); }
      return b;
    };
    const showChips = (list) => {
      if (chips) chips.remove(); chips = null;
      if (!list || !list.length) return;
      chips = document.createElement('div'); chips.className = 'hbc-chips'; chips.append(...list.map(chip)); log.append(chips);
    };
    const bot = (text, list) => { history.push({ who: 'bot', text, chips: list }); bubble('bot', text); showChips(list); save(); down(); };

    // a short quote helper: what, details, name, then one WhatsApp message the visitor sends themselves
    const cancel = { t: 'Cancel', ask: 'cancel' };
    function quoting(text) {
      if (/^\s*(cancel|stop|no|exit)\s*[.!]?\s*$/i.test(text)) { quote = null; return ['No problem. What else can I help with?', START]; }
      // a question in the middle of the quote is answered, then the quote carries on
      const side = /\?\s*$/.test(text) && match(text, last);
      if (side) return [side.a + '\n\nBack to your quote: ' + ['what do you need?', 'tell me a little about it.', 'what is your name?'][quote.step], [cancel]];
      if (quote.step === 0) { quote.what = text; quote.step = 1; return ['Got it. Tell me a little about it: your business, and what you want it to do.', [cancel]]; }
      if (quote.step === 1) { quote.about = text; quote.step = 2; return ['Thanks! And your name?', [cancel]]; }
      const msg = `Hi MR Coders Hub, I'm ${text}.\nI need: ${quote.what}\nDetails: ${quote.about}`;
      quote = null; onMood('starry');
      return [`Thank you, ${text}! Tap below to send this to the team on WhatsApp. It is not sent until you press send there.`, [{ t: 'Send on WhatsApp', wa: msg }, say('Start again', 'I want a quote'), say('Our services')]];
    }
    function reply(text) {
      if (quote) return quoting(text);
      if (/\b(quote|hire)\b|^\s*(i )?(want|need) (a |an )?(website|web site|app|software)\b/i.test(text) && !/\b(job|intern)/i.test(text)) {
        quote = { step: 0 }; const m = text.match(/website|web site|app|software/i);
        if (m) { quote.what = m[0]; quote.step = 1; return [`Great, let's get you a quote for your ${m[0].toLowerCase()}. Tell me a little about it: your business, and what you want it to do.`, [cancel]]; }
        return ["Happy to help. What do you need?", [say('Website'), say('Mobile app'), say('Software'), say('Digital marketing'), cancel]];
      }
      const hit = match(text, last);
      if (hit) { last = hit.id; if (hit.id === 'xmas') onMood('starry'); else if (hit.id === 'thanks') onMood('inLove'); return [hit.a, hit.c]; }
      onMood('curious');
      return ["I'm not sure about that one. Our team can answer it: send your question on WhatsApp, or pick a topic below.",
        [{ t: 'Send my question on WhatsApp', wa: 'Hi MR Coders Hub, ' + text }, say('Our services'), say('Contact')]];
    }
    function send(raw) {
      const text = String(raw).trim().slice(0, 300); if (!text) return;
      showChips(null); history.push({ who: 'me', text }); bubble('me', text);
      const [a, c] = reply(text); save();
      const dots = bubble('bot', ''); dots.classList.add('hbc-typing'); dots.setAttribute('aria-hidden', 'true'); dots.append(...[0, 1, 2].map(() => document.createElement('i'))); down(); onMood('thinking');
      queue++;
      setTimeout(() => { dots.remove(); queue--; bot(a, c); if (!queue) onMood('happy'); }, 450);
    }

    q('form').addEventListener('submit', (e) => { e.preventDefault(); e.stopPropagation(); send(input.value); input.value = ''; });
    q('.x').addEventListener('click', () => onClose());
    q('.home').addEventListener('click', () => onHome());
    q('.hide').addEventListener('click', () => onHide());

    if (history.length) { for (const h of history) bubble(h.who, h.text); showChips(history[history.length - 1].chips); }
    else bot(hello, [...start.map(([t, href]) => page(t, href)), ...START]);

    return {
      el, send,
      get open() { return !el.hidden; },
      show(on) { el.hidden = !on; if (on) down(); },
      focus() { if (matchMedia('(pointer:fine)').matches) input.focus({ preventScroll: true }); },
      home(on) { q('.home').hidden = !on; },
    };
  },
};
}
