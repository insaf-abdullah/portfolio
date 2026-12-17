import { ARTICLES } from './articles.js';
import { CASE_STUDIES } from './case-studies.js';
import { renderSite as renderCmsSite, adminEditor, defaultSite, renderWorkItem } from './cms.js';
import { renderHome, renderArticlesPage, renderArticlePage, renderCasesPage, renderAboutPage, renderWorkPage, renderCvPage } from './site2.js';
// لوحة تحكم محتوى بورتفوليو إنصاف عبدالله — Cloudflare Worker + KV
// المسارات: / (الموقع) — /admin (الدخول) — /admin/edit (المحرر) — /admin/preview
// كل النصوص تجي من KV وقت الطلب. مفيش أي نص مخبوز في الكود غير الشكل الافتراضي.

const SESSION_COOKIE = 'insaf_sess';
const KV_CONTENT = 'content';
const KV_DRAFT = 'draft';
const KV_VER = 'versions';
const KV_AUTH = 'auth';
const KV_SITE = 'site:v4';
const HASH_ITER = 1500;
const MAX_VERSIONS = 20;

const DEFAULT_CONTENT = {
  identity: {
    name: 'إنصاف عبدالله',
    role: 'كاتبة محتوى عربي وإنجليزي · صفحات · مقالات · استراتيجية محتوى',
    kicker: 'PORTFOLIO · 2026',
    city: 'القاهرة',
    year: '2026',
    standfirst: 'أكتب ما يمكن إثباته: ست دراسات حالة أعملها الآن، وخمسة وأربعون نموذجًا مكتوبًا على مواصفات ثمانية صناعات.'
  },
  meta: { studies: 6, written_samples: 45, industry_files: 8, orgs: 6 },
  contacts: { whatsapp: '+249995166885', wa_link: 'https://wa.me/249995166885', linktree: '' },
  sections: {
    about: { title: 'عني', body: '' },
    services: { title: 'خدماتي', body: '' },
    skills: { title: 'مهاراتي', body: '' },
    experience: { title: 'خبرتي', body: '' },
    cases: { title: 'دراسات الحالة', body: '' },
    models: { title: 'نماذج أخرى', body: '' },
    learning: { title: 'أشخاص تعلمت منهم', body: '', people: [] },
    contact: { title: 'تواصل', body: '' }
  }
};

/* ---------- helpers ---------- */
const enc = new TextEncoder();

async function sha256hex(str) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(str));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function b64url(bytes) {
  let s = btoa(String.fromCharCode(...new Uint8Array(bytes)));
  return s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}

function parseCookies(req) {
  const h = req.headers.get('Cookie') || '';
  const out = {};
  h.split(';').forEach(p => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

async function makeSession(secret) {
  if (!secret) throw new Error('SESSION_SECRET is not configured');
  const exp = Date.now() + 1000 * 60 * 60 * 12;
  const payload = `admin.${exp}`;
  const sig = await hmac(secret, payload);
  return `${payload}.${sig}`;
}

async function checkSession(req, secret) {
  if (!secret) return false;
  const raw = parseCookies(req)[SESSION_COOKIE];
  if (!raw) return false;
  const parts = raw.split('.');
  if (parts.length !== 3) return false;
  const [who, exp, sig] = parts;
  if (who !== 'admin') return false;
  if (Number(exp) < Date.now()) return false;
  return timingSafeEqualStr(await hmac(secret, `${who}.${exp}`), sig);
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers }
  });
}

function html(body, status = 200, headers = {}) {
  return new Response(body, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', ...headers }
  });
}


function randB64(n) {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return btoa(String.fromCharCode(...b));
}

async function hmacB64(keyBytes, msgBytes) {
  const k = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, msgBytes);
  return new Uint8Array(sig);
}

/* Password hashing: HMAC-SHA256 chain (PBKDF2 is not usable on Workers runtime). */
async function hashPassword(password, saltB64, iterations) {
  const salt = Uint8Array.from(atob(saltB64), c => c.charCodeAt(0));
  let h = await hmacB64(salt, enc.encode(password));
  for (let i = 1; i < iterations; i++) h = await hmacB64(h, h);
  return btoa(String.fromCharCode(...h));
}

async function makeAuth(password) {
  const salt = randB64(16);
  const iter = HASH_ITER;
  const hash = await hashPassword(password, salt, iter);
  return { salt, hash, iter, v: 2, at: new Date().toISOString() };
}

async function getAuth(env) {
  const raw = await env.CONTENT.get(KV_AUTH);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

async function verifyAuth(password, auth) {
  if (!auth || !auth.salt || !auth.hash) return false;
  if (auth.v !== 2) return false;
  const h = await hashPassword(password, auth.salt, auth.iter || HASH_ITER);
  return h === auth.hash;
}

async function getContent(env) {
  const raw = await env.CONTENT.get(KV_CONTENT);
  if (!raw) return DEFAULT_CONTENT;
  try { return JSON.parse(raw); } catch { return DEFAULT_CONTENT; }
}

async function getSite(env) {
  const raw = await env.CONTENT.get(KV_SITE);
  const def = defaultSite();
  if (!raw) { await env.CONTENT.put(KV_SITE, JSON.stringify(def)); return def; }
  try {
    const stored = JSON.parse(raw);
    return Object.assign({}, def, stored);
  } catch { return def; }
}

async function getDraft(env) {
  const raw = await env.CONTENT.get(KV_DRAFT);
  if (!raw) return await getContent(env);
  try { return JSON.parse(raw); } catch { return await getContent(env); }
}

/* ---------- site render ---------- */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const CSS = `
:root{--ink:#111;--body:#222;--muted:#6b6b6b;--accent:#0B5A38;--hair:#dcdcdc;--paper:#fff;
--display:"Noto Naskh Arabic",serif;--sans:"IBM Plex Sans Arabic",system-ui,sans-serif;--mono:"Space Mono",monospace;
--gut:clamp(20px,4vw,56px)}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:16px;line-height:1.85;-webkit-font-smoothing:antialiased}
.wrap{max-width:1320px;margin:0 auto;padding:0 var(--gut)}
a{color:inherit}
/* masthead */
.mast{padding:14px 0 0}
.mast .in{display:flex;justify-content:space-between;align-items:baseline;gap:20px;border-bottom:1px solid var(--hair);padding-bottom:10px}
.mast .who{font-family:var(--mono);font-size:11px;letter-spacing:.16em;color:var(--muted);text-transform:uppercase}
.mast nav{display:flex;gap:22px;font-size:11.5px;letter-spacing:.02em;color:var(--ink)}
.mast nav a{text-decoration:none;border-bottom:1px solid transparent;padding-bottom:1px;transition:border-color .18s ease,color .18s ease}
.mast nav a:hover{border-color:var(--accent);color:var(--accent)}
/* wordmark */
.wordmark{font-family:var(--display);font-weight:700;font-size:clamp(44px,9.4vw,146px);line-height:1.32;letter-spacing:-.01em;padding:18px 0 34px;border-bottom:2px solid var(--ink)}
.wordmark .mk{display:block;font-family:var(--mono);font-size:11px;letter-spacing:.2em;color:var(--accent);margin-bottom:10px}
/* cover */
.cover{padding:0}
#cover{border-top:0;padding-top:clamp(22px,3vw,38px)}
.hero{background:var(--accent);color:#fff;margin:26px 0 0;padding:clamp(28px,5vw,64px) clamp(24px,4vw,56px);display:flex;flex-direction:column;justify-content:space-between;min-height:clamp(240px,42vh,420px)}
.hero .k{font-family:var(--mono);font-size:11px;letter-spacing:.2em;color:rgba(255,255,255,.75)}
.hero .r{font-family:var(--display);font-weight:700;font-size:clamp(21px,2.9vw,38px);line-height:1.5;margin-top:auto}
.hero .r span{display:block}
.hero .r span+span{margin-top:2px}
.lead{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;padding:clamp(34px,5vw,64px) 0 0}
.eyebrow{font-family:var(--mono);font-size:11px;letter-spacing:.2em;color:var(--accent)}
.cstand{font-family:var(--display);font-weight:700;font-size:clamp(24px,3.1vw,44px);line-height:1.45;max-width:24ch;margin-top:8px}
.crole{font-size:15px;color:var(--muted);margin-top:6px;max-width:56ch}
.cmeta{display:flex;flex-wrap:wrap;margin-top:clamp(28px,4vw,48px);border-top:2px solid var(--ink)}
.cmeta span{display:flex;flex-direction:column;gap:2px;padding:12px clamp(18px,3vw,34px) 0;border-inline-start:1px solid var(--hair);font-size:11px;color:var(--muted)}
.cmeta span:first-child{border:0;padding-inline-start:0}
.cmeta b{font-family:var(--mono);font-size:26px;font-weight:400;color:var(--ink);direction:ltr}
.cword{display:none}
/* sections */
.page{border-top:2px solid var(--ink);padding:clamp(34px,4.5vw,60px) 0 clamp(44px,6vw,84px);margin-top:clamp(40px,6vw,80px)}
.page:first-of-type{margin-top:0}
.shead{display:grid;grid-template-columns:1fr auto;align-items:end;gap:16px;padding-bottom:14px;margin-bottom:clamp(20px,3vw,34px);border-bottom:1px solid var(--hair)}
.shead h2{font-family:var(--display);font-weight:700;font-size:clamp(30px,4.2vw,58px);line-height:1.15;letter-spacing:-.01em}
.pnum{font-family:var(--mono);font-size:11px;color:var(--accent);direction:ltr;padding-bottom:6px}
h3,h4{font-family:var(--display);font-weight:700;line-height:1.3}
.txt{font-size:16px;line-height:1.95;color:var(--body);max-width:64ch;white-space:pre-wrap}
.ltr{direction:ltr;unicode-bidi:isolate}
.txt a{color:var(--accent);text-decoration:none;border-bottom:1px solid var(--accent)}
/* editorial rows (all sections' items) */
.cards{counter-reset:row;display:block;margin-top:0}
.card{border-bottom:1px solid var(--hair);padding:clamp(16px,2.2vw,26px) 0;display:grid;grid-template-columns:52px minmax(0,1.15fr) minmax(0,1fr);gap:clamp(12px,2.4vw,36px);align-items:start}
.card::before{counter-increment:row;content:counter(row,decimal-leading-zero);font-family:var(--mono);font-size:11px;color:var(--accent);direction:ltr;padding-top:6px}
.card .ct{font-family:var(--display);font-weight:700;font-size:clamp(19px,2.1vw,28px);line-height:1.35;color:var(--ink);grid-column:2}
.card .cd{font-size:15px;line-height:1.8;color:var(--body);margin:0;grid-column:3}
.card .tags{display:flex;flex-wrap:wrap;gap:6px;grid-column:2;margin-top:2px}
.card .tag{font-family:var(--mono);font-size:10px;letter-spacing:.06em;color:var(--accent);white-space:nowrap;direction:ltr}
.card .cl{font-family:var(--mono);font-size:12px;color:var(--accent);border-bottom:1px solid var(--accent);text-decoration:none;direction:ltr;justify-self:start;grid-column:3}
@media(max-width:760px){.card{grid-template-columns:34px 1fr;gap:8px 12px}.card .cd,.card .cl{grid-column:2}}
/* case studies */
.cstudies{margin:0 0 clamp(28px,4vw,44px)}
.cstudy{border-top:1px solid var(--hair);padding:clamp(18px,2.4vw,28px) 0}
.cstudies .cstudy:first-child{border-top:0;padding-top:0}
.cstop{display:grid;grid-template-columns:52px 1fr;align-items:baseline;gap:12px}
.csn{font-family:var(--mono);font-size:11px;color:var(--accent);direction:ltr}
.cstop h3{font-family:var(--display);font-weight:700;font-size:clamp(24px,3vw,40px);line-height:1.2}
.csk{font-family:var(--mono);font-size:11px;letter-spacing:.04em;color:var(--muted);margin:6px 0 clamp(12px,2vw,20px);padding-inline-start:64px}
.csrow{display:grid;grid-template-columns:92px minmax(0,1fr);gap:clamp(10px,2vw,24px);padding:10px 0;border-top:1px solid var(--hair)}
.cslab{font-family:var(--mono);font-size:10.5px;letter-spacing:.06em;color:var(--accent);padding-top:4px}
.csrow p{font-size:15.5px;line-height:1.9;color:var(--body);grid-column:2;max-width:68ch}
@media(max-width:760px){.csrow{grid-template-columns:1fr;gap:2px}.csrow p{grid-column:1}.csk{padding-inline-start:0}}
/* articles */
.arts{border-top:1px solid var(--hair)}
.art{border-bottom:1px solid var(--hair)}
.art>summary{cursor:pointer;list-style:none;display:grid;grid-template-columns:52px minmax(0,1.1fr) minmax(0,1fr);gap:clamp(12px,2.4vw,36px);padding:clamp(16px,2.2vw,26px) 0;align-items:start}
.art>summary::-webkit-details-marker{display:none}
.art .ai{font-family:var(--mono);font-size:11px;color:var(--accent);direction:ltr;padding-top:8px}
.art .at{font-family:var(--display);font-weight:700;font-size:clamp(20px,2.4vw,32px);line-height:1.3;color:var(--ink);transition:color .18s ease}
.art:hover .at{color:var(--accent)}
.art .as{font-size:14.5px;line-height:1.8;color:var(--muted)}
.art[open]>summary{border-bottom:1px solid var(--hair)}
.abody{max-width:68ch;padding:clamp(18px,2.6vw,32px) 0 clamp(26px,3vw,40px);padding-inline-start:calc(52px + clamp(12px,2.4vw,36px))}
.abody p{font-size:16.5px;line-height:2;color:var(--body);margin:0 0 18px}
.abody h4{font-size:19px;margin:26px 0 8px;color:var(--ink)}
.abody strong{font-weight:600;color:var(--ink)}
@media(max-width:760px){.art>summary{grid-template-columns:34px 1fr;gap:8px 12px}.art .as{grid-column:2}.abody{padding-inline-start:0}}
.close{display:grid;gap:clamp(14px,2.4vw,26px);padding:clamp(18px,3.4vw,40px) 0 clamp(10px,2vw,20px)}
.close .ctxt{font-family:var(--display);font-weight:700;font-size:clamp(22px,2.9vw,40px);line-height:1.55;color:var(--ink);max-width:26ch}
.cwanum{font-family:var(--mono);color:var(--accent);text-decoration:none;border-bottom:2px solid var(--accent);font-size:1.1em;unicode-bidi:isolate;padding-bottom:2px}
.cwa{display:inline-flex;align-items:baseline;gap:18px;font-family:var(--mono);font-size:clamp(22px,3.4vw,44px);color:var(--accent);text-decoration:none;border-bottom:2px solid var(--accent);padding-bottom:8px;justify-self:start;transition:opacity .18s ease}
.cwa:hover{opacity:.7}
.cwa .l{font-family:var(--sans);font-size:13px;color:var(--muted);direction:rtl}
/* footer */
footer.site{border-top:2px solid var(--ink);padding:clamp(24px,4vw,40px) 0;font-size:13px;color:var(--muted)}
footer.site a{color:var(--accent);text-decoration:none;border-bottom:1px solid var(--accent)}
@media(max-width:760px){.mast .in{flex-direction:column;align-items:flex-start;gap:8px}.mast nav{gap:16px;flex-wrap:wrap}.cmeta span{padding:10px 14px 0}.hero{min-height:220px}}
`;



function linkify(t) {
  return t.replace(/([a-z0-9-]+\.(?:workers\.dev|com|net|org|io|me|co)(?:\/[^\s<]*)?)/g,
    m => `<a href="https://${m}" target="_blank" rel="noopener">${m}</a>`)
    .replace(/(\+\d{9,15})/g, m => `<span class="ltr" dir="ltr">${m}</span>`);
}

function renderBody(raw, title) {
  const LABEL = /^\d{2}\s*\/\s*[A-Za-z &]+$/;
  const BADGE = /^(نموذج تجريبي|اقرا النموذج|افتح النموذج|Speculative Portfolio Project|INDUSTRY \d+)$/;
  const CTA = /^(افتح الموقع ←|اقرا النموذج ←?)$/;
  const norm = t => String(t).replace(/[\s\u200f\u200e.,،؛:!؟«»\-—–]/g, '');
  const T = norm(title || '');
  let lines = String(raw).split('\n').map(l => l.trim()).filter(Boolean)
    .filter(l => !LABEL.test(l) && (!T || norm(l) !== T));

  const items = []; let cur = null; const paras = []; let pending = [];
  const close = () => { if (cur && (cur.title || cur.desc)) items.push(cur); cur = null; };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], nx = lines[i + 1] || '';
    if (BADGE.test(l) || CTA.test(l)) { (cur ? cur.tags : pending).push(l); continue; }
    const isTitle = l.length <= 62 && nx.length > l.length + 15 && !/[.؟!]$/.test(l) && !BADGE.test(nx) && !CTA.test(nx);
    if (isTitle) { close(); cur = { title: l, desc: [], tags: pending.splice(0) }; }
    else if (l.length <= 30 && !(nx.length > l.length)) { if (cur && cur.desc.length === 0) cur.tags.push(l); else pending.push(l); }
    else if (cur) { cur.desc.push(l); }
    else { paras.push(l); }
  }
  close();
  for (let i = items.length - 1; i > 0; i--) {
    const prev = items[i - 1], it = items[i];
    if (prev.title && (!prev.desc || !prev.desc.length) && it.title) {
      prev.desc = [it.title].concat(it.desc || []);
      prev.tags = (prev.tags || []).concat(it.tags || []);
      items.splice(i, 1);
    }
  }

  const head = paras.map(p => `<p class="txt">${linkify(esc(p))}</p>`).join('');
  if (!items.length) return head;
  const cards = items.map(it => {
    const tags = (it.tags || []).filter(Boolean);
    const tagHtml = tags.length ? `<div class="tags">${tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : '';
    const desc = (it.desc || []).join(' ');
    const linkM = desc.match(/([a-z0-9-]+\.(?:workers\.dev|com|net|org|io|me|co)(?:\/[^\s]*)?)/);
    const body = desc ? `<p class="cd">${linkify(esc(desc))}</p>` : '';
    return `<article class="card">${tagHtml}${it.title ? `<h3 class="ct">${esc(it.title)}</h3>` : ''}${body}</article>`;
  }).join('');
  return head + `<div class="cards">${cards}</div>`;
}


function renderArticles() {
  if (!ARTICLES || !ARTICLES.length) return '';
  const esc2 = t => esc(t).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const para = t => t.split(/\n{2,}/).map(block => {
    const b = block.trim(); if (!b) return '';
    if (b.startsWith('### ')) return `<h4>${esc(b.slice(4))}</h4>`;
    if (b.startsWith('## ')) return `<h4>${esc(b.slice(3))}</h4>`;
    if (b.startsWith('# ')) return `<h4>${esc(b.slice(2))}</h4>`;
    return `<p>${esc2(b.replace(/\n/g, ' '))}</p>`;
  }).join('');
  const items = ARTICLES.map(a => `<details class="art" id="art-${a.n}">
<summary><span class="ai">${esc(String(a.n).padStart(2, '0'))}</span><span class="at">${esc(a.title)}</span><span class="as">${esc(a.summary)}</span></summary>
<div class="abody">${para(a.body)}</div></details>`).join('');
  return `<section class="page" id="articles"><div class="wrap"><div class="shead"><h2>مقالات</h2><span class="pnum">07</span></div><div class="arts">${items}</div></div></section>`;
}

function renderCaseStudies() {
  if (!CASE_STUDIES || !CASE_STUDIES.length) return '';
  const row = (lab, t) => t ? `<div class="csrow"><span class="cslab">${lab}</span><p>${linkify(esc(t))}</p></div>` : '';
  const items = CASE_STUDIES.map(c => `<article class="cstudy">
<div class="cstop"><span class="csn">${String(c.n).padStart(2, '0')}</span><h3>${esc(c.name)}</h3></div>
<p class="csk">${esc(c.kicker || '')}</p>
${row('المشكلة', c.problem)}${row('دوري', c.role)}${row('القرار', c.decision)}${row('المخرج', c.output)}${row('النتيجة', c.result)}
</article>`).join('');
  return `<div class="cstudies">${items}</div>`;
}

function renderSite(c) {
  const s = c.sections || {};
  const order = ['about', 'services', 'skills', 'experience', 'cases', 'models', 'learning', 'contact']
    .filter(k => s[k] && (s[k].title || s[k].body));
  let n = 2;
  const artHtml = renderArticles();
  const blocks = order.map(k => {
    const sec = s[k] || {};
    n++;
    const num = k === 'contact' ? n + 1 : n;
    let inner = `<div class="shead"><h2>${esc(sec.title || k)}</h2><span class="pnum">${String(num).padStart(2, '0')}</span></div>`;
    if (k === 'contact') {
      const wa = c.contacts || {};
      const bodyHtml = sec.body
        ? esc(sec.body).replace(esc(wa.whatsapp || '\u0000'), `<a class="cwanum" href="${esc(wa.wa_link || '#')}" dir="ltr">${esc(wa.whatsapp || '')}</a>`)
        : '';
      inner += `<div class="close">${bodyHtml ? `<p class="ctxt">${bodyHtml}</p>` : ''}` +
        (wa.linktree ? `<a class="cwa" href="${esc(wa.linktree)}"><span class="l">Linktree</span><span dir="ltr">${esc(wa.linktree)}</span></a>` : '') +
        `</div>`;
      return `<section class="page" id="${k}"><div class="wrap">${inner}</div></section>`;
    }
    if (k === 'cases') inner += renderCaseStudies();
    if (sec.body) inner += renderBody(sec.body, sec.title);
    if (k === 'learning') {
      const ppl = sec.people || [];
      if (ppl.length) {
        inner += '<ul class="people">' + ppl.map(p =>
          `<li><span class="nm">${esc(p.name || '')}</span><span class="fd">${esc(p.field || '')}</span>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">الرابط</a>` : ''}</li>`
        ).join('') + '</ul>';
      } else {
        inner += '<p class="txt">بيتعبّى من الداشبورد.</p>';
      }
    }
    return `<section class="page" id="${k}"><div class="wrap">${inner}</div></section>`;
  }).join('');

  const parts = blocks.split('<section class="page" id="contact">');
  const bodyHtml = parts.length > 1
    ? parts[0] + artHtml + '<section class="page" id="contact">' + parts[1]
    : blocks + artHtml;

  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.identity.name)} · ${esc(c.identity.role)}</title>
<meta name="description" content="${esc(c.identity.role)}">
<link rel="icon" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>
<header class="mast"><div class="wrap in">
<div class="who">${esc(c.identity.name)} · ${esc(c.identity.city)}</div>
<nav><a href="#services">المجالات</a><a href="#articles">المقالات</a><a href="#cases">الأعمال</a><a href="#contact">تواصل</a></nav>
</div></header>
<div class="wrap"><div class="wordmark"><span class="mk">PORTFOLIO · ${esc(c.identity.year)}</span>${esc(c.identity.name)}</div></div>
<section class="page" id="cover"><div class="wrap"><div class="cover">
<div class="hero"><p class="k">${esc(c.identity.city)} · ${esc(c.identity.year)}</p><p class="r">${esc(c.identity.role).split('·').map(t => `<span>${t.trim()}</span>`).join('')}</p></div>
<div class="lead">
<p class="eyebrow">مقدمة</p>
${c.identity.standfirst ? `<h1 class="cstand">${esc(c.identity.standfirst)}</h1>` : ''}
<p class="crole">${esc(c.identity.city)} · ${esc(c.identity.year)}</p>
</div>
<div class="cmeta">
<span><b>${String(c.meta.studies).padStart(2, '0')}</b>دراسات حالة</span>
<span><b>${String(c.meta.written_samples).padStart(2, '0')}</b>نموذج مكتوب</span>
<span><b>${String(c.meta.industry_files).padStart(2, '0')}</b>ملفات صناعات</span>
<span><b>${String(c.meta.orgs).padStart(2, '0')}</b>أعمال جهة</span>
</div>
</div></div></section>
${bodyHtml}
<footer class="site"><div class="wrap">
${esc(c.identity.name)} · ملف أعمال ${esc(c.identity.year)} — ${esc(c.identity.city)}
${c.contacts.whatsapp ? ` · <a href="${esc(c.contacts.wa_link)}" style="color:#0B5A38">واتساب <span class="ltr" dir="ltr">${esc(c.contacts.whatsapp)}</span></a>` : ''}
${c.contacts.linktree ? ` · <a href="${esc(c.contacts.linktree)}" style="color:#0B5A38">Linktree</a>` : ''}
</div></footer>
</body></html>`;
}

/* ---------- admin UI ---------- */
const ADMIN_CSS = `
:root{--ink:#111;--body:#3a3a3a;--accent:#0B5A38;--hair:#dcd8d0;--bg:#fff;--warm:#f6f1e7}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"IBM Plex Sans Arabic",system-ui,sans-serif;background:var(--warm);color:var(--ink)}
header{background:#fff;border-bottom:2px solid var(--ink);padding:14px 22px;display:flex;justify-content:space-between;align-items:center}
header b{font-family:"Noto Naskh Arabic",serif;font-size:20px}
.grid{display:grid;grid-template-columns:220px 1fr;gap:0;min-height:calc(100vh - 58px)}
aside{background:#fff;border-inline-start:2px solid var(--ink);padding:16px 0}
aside a{display:block;padding:10px 20px;color:var(--ink);text-decoration:none;font-size:14px;border-bottom:1px solid var(--hair)}
aside a:hover{background:var(--warm)}
main{padding:22px 26px}
h2{font-family:"Noto Naskh Arabic",serif;font-size:26px;margin-bottom:14px}
label{display:block;font-size:12px;color:var(--body);margin:14px 0 4px}
input,textarea{width:100%;padding:10px 12px;border:2px solid var(--ink);background:#fff;font-family:inherit;font-size:14px}
textarea{min-height:110px;line-height:1.8}
button{padding:10px 18px;border:2px solid var(--ink);background:var(--ink);color:#fff;font-family:inherit;font-size:14px;cursor:pointer}
button.ghost{background:#fff;color:var(--ink)}
button.green{background:var(--accent);border-color:var(--accent)}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:18px}
.note{font-size:12px;color:var(--body);margin-top:10px}
.list{list-style:none;margin-top:10px}
.list li{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--hair);font-size:13px}
.login{max-width:380px;margin:80px auto;background:#fff;border:2px solid var(--ink);padding:28px}
`;

function adminLogin(msg = '') {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>دخول اللوحة</title><style>${ADMIN_CSS}</style></head><body>
<form class="login" method="POST" action="/admin/login">
<h2>لوحة محتوى الموقع</h2>
<label>كلمة المرور</label>
<input type="password" name="password" autocomplete="current-password" required>
<div class="row"><button class="green" type="submit">دخول</button></div>
${msg ? `<p class="note" style="color:#b00">${esc(msg)}</p>` : ''}
</form></body></html>`;
}


function adminSetup(msg = '', key = '') {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>إنشاء كلمة المرور</title><style>${ADMIN_CSS}</style></head><body>
<form class="login" method="POST" action="/admin/setup">
<h2>أنشئي كلمة المرور</h2>
<label>مفتاح الإعداد</label>
<input type="text" name="k" value="${esc(key)}" required autocomplete="off">
<p class="note" style="margin-bottom:8px">أول مرة بس. بعد الحفظ المسار ده بيتقفل نهائيًا.</p>
<label>كلمة المرور (٨ حروف على الأقل)</label>
<input type="password" name="password" autocomplete="new-password" required minlength="8">
<label>تأكيد كلمة المرور</label>
<input type="password" name="confirm" autocomplete="new-password" required minlength="8">
<div class="row"><button class="green" type="submit">حفظ وفتح اللوحة</button></div>
${msg ? `<p class="note" style="color:#b00">${esc(msg)}</p>` : ''}
</form></body></html>`;
}

function adminOff() {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>الداشبورد غير مفعّل</title><style>${ADMIN_CSS}</style></head><body>
<div class="login"><h2>الداشبورد غير مفعّل</h2>
<p class="note" style="margin-top:10px;line-height:1.9">لوحة المحتوى مقفولة. التفعيل بيحتاج مفتاح إعداد خاص بصاحبة الموقع، ومش متاح من الصفحة دي.</p>
</div></body></html>`;
}

function timingSafeEqualStr(a, b) {
  const x = String(a == null ? '' : a), y = String(b == null ? '' : b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

function setupKeyOk(env, given) {
  const real = env.SETUP_KEY;
  if (!real || !given) return false;
  return timingSafeEqualStr(given, real);
}

function adminApp(c, msg = '') {
  const s = c.sections || {};
  const secList = Object.keys(s).map(k => `<a href="#${k}">${esc(s[k].title || k)}</a>`).join('');
  const fields = [];
  fields.push(`<h2>الغلاف</h2>`);
  fields.push(field('identity.name', 'الاسم', c.identity.name));
  fields.push(field('identity.role', 'سطر التخصص', c.identity.role));
  fields.push(field('identity.kicker', 'الكيكر', c.identity.kicker));
  fields.push(field('identity.standfirst', 'السطر التعريفي', c.identity.standfirst, 'textarea'));
  fields.push(field('identity.city', 'المدينة', c.identity.city));
  fields.push(field('identity.year', 'السنة', c.identity.year));
  fields.push(`<h2 style="margin-top:26px">الأرقام</h2>`);
  fields.push(field('meta.studies', 'دراسات الحالة', c.meta.studies));
  fields.push(field('meta.written_samples', 'نماذج مكتوبة', c.meta.written_samples));
  fields.push(field('meta.industry_files', 'ملفات صناعات', c.meta.industry_files));
  fields.push(field('meta.orgs', 'أعمال جهة', c.meta.orgs));
  fields.push(`<h2 style="margin-top:26px">التواصل</h2>`);
  fields.push(field('contacts.whatsapp', 'رقم واتساب', c.contacts.whatsapp));
  fields.push(field('contacts.wa_link', 'رابط واتساب', c.contacts.wa_link));
  fields.push(field('contacts.linktree', 'Linktree (سيبه فاضي لحد ما ييجي)', c.contacts.linktree));
  for (const k of Object.keys(s)) {
    fields.push(`<h2 id="${k}" style="margin-top:30px">${esc(s[k].title || k)}</h2>`);
    fields.push(field(`sections.${k}.title`, 'العنوان', s[k].title || ''));
    fields.push(field(`sections.${k}.body`, 'النص', s[k].body || '', 'textarea'));
    if (k === 'learning') {
      const ppl = s[k].people || [];
      fields.push(`<label>الأشخاص (اسم | مجال | رابط) — كل واحد في سطر</label>
<textarea name="sections.learning.people" data-people="1">${esc(ppl.map(p => [p.name || '', p.field || '', p.url || ''].join(' | ')).join('\n'))}</textarea>`);
    }
  }
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>لوحة المحتوى</title><style>${ADMIN_CSS}</style></head><body>
<header><b>لوحة محتوى ${esc(c.identity.name)}</b>
<div class="row" style="margin:0">
<a href="/" target="_blank"><button class="ghost" type="button">فتح الموقع</button></a>
<a href="/admin/preview" target="_blank"><button class="ghost" type="button">معاينة</button></a>
<button class="ghost" type="button" onclick="save()">حفظ مسودة</button>
<button class="green" type="button" onclick="publish()">نشر</button>
</div></header>
<div class="grid">
<aside>${secList}<a href="#versions" onclick="loadVersions()">النسخ السابقة</a></aside>
<main>
<form id="f" onsubmit="return false">${fields.join('')}</form>
<div class="row"><button class="ghost" type="button" onclick="save()">حفظ مسودة</button><button class="green" type="button" onclick="publish()">نشر</button></div>
<div id="msg" class="note">${esc(msg)}</div>
<div id="versions"></div>
</main></div>
<script>
function collect(){
  const out = {identity:{},meta:{},contacts:{},sections:{}};
  document.querySelectorAll('#f input,#f textarea').forEach(el=>{
    const p = el.name.split('.');
    let v = el.value;
    if (el.dataset.people) {
      v = v.split('\\n').map(l=>l.trim()).filter(Boolean).map(l=>{const [name,field,url]=l.split('|').map(x=>(x||'').trim());return {name,field,url};});
      out.sections[p[1]][p[2]] = v; return;
    }
    if (p.length===2) out[p[0]][p[1]] = v;
    else if (p.length===3) { out[p[0]][p[1]] = out[p[0]][p[1]]||{}; out[p[0]][p[1]][p[2]] = v; }
  });
  ['studies','written_samples','industry_files','orgs'].forEach(k=>{ out.meta[k]=Number(out.meta[k]||0); });
  return out;
}
async function save(){
  const r = await fetch('/admin/api/save',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(collect())});
  const j = await r.json(); document.getElementById('msg').textContent = j.ok ? 'اتحفظت مسودة. اضغط معاينة تشوفها.' : ('مشكلة: '+(j.error||''));
}
async function publish(){
  await save();
  const r = await fetch('/admin/api/publish',{method:'POST'});
  const j = await r.json(); document.getElementById('msg').textContent = j.ok ? 'اتنشر. الموقع بقى بيعرض النسخة الجديدة.' : ('مشكلة: '+(j.error||''));
}
async function loadVersions(){
  const r = await fetch('/admin/api/versions'); const j = await r.json();
  const box = document.getElementById('versions');
  if (!j.versions || !j.versions.length) { box.innerHTML = '<p class="note">مفيش نسخ محفوظة بعد.</p>'; return; }
  box.innerHTML = '<h2 style="margin-top:26px">النسخ السابقة</h2><ul class="list">' + j.versions.map(v=>
    '<li><span>'+v.at+'</span><button class="ghost" type="button" onclick="rollback(\\''+v.id+'\\')">رجوع للنسخة دي</button></li>').join('') + '</ul>';
}
async function rollback(id){
  const r = await fetch('/admin/api/rollback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id})});
  const j = await r.json(); document.getElementById('msg').textContent = j.ok ? 'رجعت النسخة القديمة واتنشرت.' : ('مشكلة: '+(j.error||''));
  if (j.ok) setTimeout(()=>location.reload(),600);
}
</script></body></html>`;
}

function field(name, label, value, kind = 'input') {
  const v = esc(value == null ? '' : value);
  return kind === 'textarea'
    ? `<label>${esc(label)}</label><textarea name="${name}">${v}</textarea>`
    : `<label>${esc(label)}</label><input name="${name}" value="${v}">`;
}

/* ---------- router ---------- */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    const secret = env.SESSION_SECRET || '';
    const authed = await checkSession(request, secret);

    if (p === '/admin/setup') {
      if (await getAuth(env)) return new Response('410 Gone — setup is closed', { status: 410, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      if (request.method !== 'POST') return new Response('404', { status: 404 });
      const form = await request.formData();
      if (!setupKeyOk(env, form.get('k'))) return html(adminOff(), 403);
      const pass = String(form.get('password') || '');
      const confirm = String(form.get('confirm') || '');
      const fk = String(form.get('k') || '');
      if (pass.length < 8) return html(adminSetup('كلمة المرور لازم ٨ حروف على الأقل.', fk), 400);
      if (pass !== confirm) return html(adminSetup('الكلمتين مش متطابقتين.', fk), 400);
      try {
        const auth = await makeAuth(pass);
        await env.CONTENT.put(KV_AUTH, JSON.stringify(auth));
        const cookie = `${SESSION_COOKIE}=${encodeURIComponent(await makeSession(secret))}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=43200`;
        return new Response(null, { status: 302, headers: { Location: '/admin', 'Set-Cookie': cookie } });
      } catch (e) {
        return new Response('setup error: ' + ((e && e.message) || e), { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
    }

    if (p === '/admin/login' && request.method === 'POST') {
      const auth = await getAuth(env);
      if (!auth) return new Response(null, { status: 302, headers: { Location: '/admin' } });
      const ip = request.headers.get('CF-Connecting-IP') || 'x';
      const key = `rl:${ip}`;
      const tries = Number(await env.CONTENT.get(key) || 0);
      if (tries >= 8) return html(adminLogin('محاولات كتير. استنى شوية وجرب تاني.'), 429);
      const form = await request.formData();
      const pass = String(form.get('password') || '');
      const ok = await verifyAuth(pass, auth);
      if (!ok) {
        await env.CONTENT.put(key, String(tries + 1), { expirationTtl: 900 });
        return html(adminLogin('كلمة المرور غلط.'), 401);
      }
      await env.CONTENT.delete(key);
      if (!secret) return new Response('server not configured', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      const cookie = `${SESSION_COOKIE}=${encodeURIComponent(await makeSession(secret))}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=43200`;
      return new Response(null, { status: 302, headers: { Location: '/admin', 'Set-Cookie': cookie } });
    }

    if (p === '/admin' || p === '/admin/') {
      if (!(await getAuth(env))) {
        const givenKey = url.searchParams.get('k') || '';
        if (setupKeyOk(env, givenKey)) return html(adminSetup('', givenKey));
        return html(adminOff(), 403);
      }
      if (!authed) return html(adminLogin());
      return html(adminEditor(await getSite(env)));
    }

    if (p === '/admin/api/site') {
      if (!authed) return json({ error: 'unauthorized' }, 401);
      if (request.method === 'GET') return json(await getSite(env));
      if (request.method === 'PUT') {
        const body = await request.json();
        if (!body || typeof body !== 'object') return json({ error: 'bad body' }, 400);
        await env.CONTENT.put(KV_SITE, JSON.stringify(body));
        return json({ ok: true });
      }
      return json({ error: 'method' }, 405);
    }

    if (p === '/admin/api/upload' && request.method === 'POST') {
      if (!authed) return json({ error: 'unauthorized' }, 401);
      const body = await request.json();
      const name = String(body.name || 'img').toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '');
      const key = Date.now().toString(36) + '-' + name;
      const bin = Uint8Array.from(atob(String(body.b64 || '')), c => c.charCodeAt(0));
      if (!bin.length) return json({ error: 'empty' }, 400);
      await env.CONTENT.put('img:' + key, bin);
      return json({ ok: true, url: '/img/' + key });
    }

    if (p === '/admin/preview') {
      if (!authed) return html(adminLogin());
      return html(renderHome(await getDraft(env)));
    }

    if (p === '/admin/api/save' && request.method === 'POST') {
      if (!authed) return json({ error: 'unauthorized' }, 401);
      const body = await request.json();
      await env.CONTENT.put(KV_DRAFT, JSON.stringify(body));
      return json({ ok: true });
    }

    if (p === '/admin/api/publish' && request.method === 'POST') {
      if (!authed) return json({ error: 'unauthorized' }, 401);
      const draft = await getDraft(env);
      const current = await getContent(env);
      const versions = JSON.parse(await env.CONTENT.get(KV_VER) || '[]');
      versions.unshift({ id: String(Date.now()), at: new Date().toISOString().slice(0, 16).replace('T', ' '), data: current });
      while (versions.length > MAX_VERSIONS) versions.pop();
      await env.CONTENT.put(KV_VER, JSON.stringify(versions));
      await env.CONTENT.put(KV_CONTENT, JSON.stringify(draft));
      return json({ ok: true });
    }

    if (p === '/admin/api/versions') {
      if (!authed) return json({ error: 'unauthorized' }, 401);
      const versions = JSON.parse(await env.CONTENT.get(KV_VER) || '[]');
      return json({ versions: versions.map(v => ({ id: v.id, at: v.at })) });
    }

    if (p === '/admin/api/rollback' && request.method === 'POST') {
      if (!authed) return json({ error: 'unauthorized' }, 401);
      const { id } = await request.json();
      const versions = JSON.parse(await env.CONTENT.get(KV_VER) || '[]');
      const v = versions.find(x => x.id === id);
      if (!v) return json({ error: 'not found' }, 404);
      await env.CONTENT.put(KV_CONTENT, JSON.stringify(v.data));
      await env.CONTENT.put(KV_DRAFT, JSON.stringify(v.data));
      return json({ ok: true });
    }

    if (p === '/favicon.png') {
      const r = await env.CONTENT.get('favicon', 'arrayBuffer');
      if (!r) return new Response('', { status: 404 });
      return new Response(r, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
    }

    if (p.startsWith('/img/')) {
      const k = p.slice(5);
      if (!/^[a-z0-9._-]+$/i.test(k)) return new Response('', { status: 404 });
      const r = await env.CONTENT.get('img:' + k, 'arrayBuffer');
      if (!r) return new Response('', { status: 404 });
      return new Response(r, { headers: { 'content-type': k.endsWith('.png') ? 'image/png' : 'image/jpeg', 'cache-control': 'public, max-age=604800' } });
    }

    if (p.startsWith('/_ingest/') && request.method === 'POST') {
      const ingestToken = String(env.INGEST_TOKEN || '');
      if (!ingestToken || !timingSafeEqualStr(p, '/_ingest/' + ingestToken)) return new Response('', { status: 404 });
      const body = await request.json();
      const bin = Uint8Array.from(atob(body.b64), ch => ch.charCodeAt(0));
      await env.CONTENT.put('img:' + body.key, bin);
      return json({ ok: true, key: body.key, bytes: bin.length });
    }

    if (p === '/' || p === '/index.html') {
      return html(renderCmsSite(await getSite(env), 'ar'));
    }
    if (p === '/en' || p === '/en/') {
      return html(renderCmsSite(await getSite(env), 'en'));
    }
    if (p === '/all' || p === '/all/') {
      return html(renderCmsSite(await getSite(env), 'ar', { all: true, page: 'all' }));
    }
    if (p === '/en/all' || p === '/en/all/') {
      return html(renderCmsSite(await getSite(env), 'en', { all: true, page: 'all' }));
    }
    const pgm = /^\/(?:en\/)?(about|services|packages|process|work|certs|contact)\/?$/.exec(p);
    if (pgm) {
      const isEnPg = p.indexOf('/en/') === 0;
      return html(renderCmsSite(await getSite(env), isEnPg ? 'en' : 'ar', { page: pgm[1] }));
    }
    if (p === '/articles') {
      return html(renderArticlesPage(await getContent(env)));
    }
    if (p.startsWith('/articles/')) {
      const page = renderArticlePage(await getContent(env), p.split('/')[2]);
      if (!page) return new Response('مش موجود', { status: 404 });
      return html(page);
    }
    if (p === '/cases') {
      return html(renderCasesPage(await getContent(env)));
    }
    if (p === '/about') {
      return html(renderAboutPage(await getContent(env)));
    }
    if (p.startsWith('/work/')) {
      const page = renderWorkPage(await getContent(env), p.split('/')[2]);
      if (!page) return new Response('مش موجود', { status: 404 });
      return html(page);
    }
    if (p.startsWith('/w/') || p.startsWith('/en/w/')) {
      const isEn = p.startsWith('/en/');
      const m = /^(\d+)-(\d+)$/.exec(p.split('/').pop() || '');
      if (!m) return new Response('مش موجود', { status: 404 });
      const page = renderWorkItem(await getSite(env), isEn ? 'en' : 'ar', Number(m[1]), Number(m[2]));
      if (!page) return new Response('مش موجود', { status: 404 });
      return html(page);
    }
    if (p === '/cv') {
      return html(renderCvPage(await getContent(env)));
    }

    return new Response('مش موجود', { status: 404 });
  }
};
