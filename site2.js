import { ARTICLES } from './articles.js';
import { CASE_STUDIES } from './case-studies.js';

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const linkify = s => s.replace(/((?:https?:\/\/)?[a-z0-9-]+\.(?:workers\.dev|com|net|org|io|me|co)(?:\/[^\s<]*)?)/g, m => `<a href="https://${m.replace(/^https?:\/\//, '')}" target="_blank" rel="noopener">${m}</a>`);

const IMG = {
  hero: '/img/hero2.jpg',
  contact: '/img/ct.jpg',
  article: n => `/img/a${n}.jpg`,
  study: n => `/img/c${n}.jpg`
};

const CSS = `
:root{--ink:#111;--muted:#8A8580;--wash:#EDEAE4;--paper:#fff;
--display:"Noto Naskh Arabic",serif;--sans:"IBM Plex Sans Arabic",system-ui,sans-serif;--mono:"Space Mono",monospace;
--gut:clamp(18px,4.5vw,64px)}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:16px;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:1360px;margin:0 auto;padding:0 var(--gut)}
a{color:inherit;text-decoration:none}
img{display:block;width:100%;height:100%;object-fit:cover}
/* top bar */
.top{display:flex;justify-content:space-between;align-items:baseline;gap:18px;padding:16px 0 12px;border-bottom:1px solid var(--wash)}
.top .nm{font-family:var(--mono);font-size:11px;letter-spacing:.16em;color:var(--muted);text-transform:uppercase}
.top nav{display:flex;gap:20px;font-size:12px}
.top nav a{border-bottom:1px solid transparent;padding-bottom:2px;transition:border-color .18s ease,color .18s ease}
.top nav a:hover{border-color:var(--ink);color:var(--ink)}
/* hero */
.heroimg{height:min(56vh,520px);margin:0;overflow:hidden;background:var(--wash)}
.heroimg img{transform:scale(1.01)}
.hname{font-family:var(--display);font-weight:700;font-size:clamp(38px,7.4vw,108px);line-height:1.22;padding:clamp(12px,2vw,22px) 0 0;letter-spacing:-.01em}
.hline{display:flex;justify-content:space-between;align-items:baseline;gap:20px;flex-wrap:wrap;padding:8px 0 clamp(20px,3vw,34px);border-bottom:1px solid var(--ink)}
.hline .role{font-size:14px;color:var(--muted)}
.hline .go{font-family:var(--mono);font-size:11px;letter-spacing:.12em}
/* section heads */
.sec{padding:clamp(36px,5vw,72px) 0 0}
.sechead{display:flex;justify-content:space-between;align-items:baseline;gap:16px;border-bottom:1px solid var(--ink);padding-bottom:10px}
.sechead h2{font-family:var(--display);font-weight:700;font-size:clamp(24px,3vw,38px);line-height:1.2}
.sechead .n{font-family:var(--mono);font-size:11px;color:var(--muted);direction:ltr}
/* selected work */
.work{display:grid;grid-template-columns:repeat(12,1fr);gap:clamp(14px,2.4vw,32px);margin-top:clamp(18px,2.6vw,30px)}
.tile{grid-column:span 4;display:block}
.tile:nth-child(1){grid-column:span 7}
.tile:nth-child(2){grid-column:span 5}
.tile:nth-child(3){grid-column:span 5}
.tile .ph{aspect-ratio:4/3;overflow:hidden;background:var(--wash)}
.tile img{transition:transform .5s cubic-bezier(.2,.6,.2,1)}
.tile:hover img{transform:scale(1.03)}
.tile h3{font-family:var(--display);font-weight:700;font-size:clamp(19px,1.9vw,26px);line-height:1.3;margin-top:12px}
.tile p{font-size:13.5px;color:var(--muted);margin-top:2px}
.expgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(20px,4vw,64px);margin-top:clamp(14px,2.4vw,28px)}
.xcard{border-top:1px solid var(--ink);padding:clamp(16px,2vw,26px) 0 clamp(22px,3vw,34px);display:flex;flex-direction:column;gap:6px}
.xmeta{display:flex;justify-content:space-between;align-items:baseline;gap:14px;font-family:var(--mono);font-size:10.5px;letter-spacing:.14em;color:var(--muted);text-transform:uppercase;direction:ltr}
.xcat{direction:rtl;font-family:var(--sans);letter-spacing:0;font-size:11.5px;text-transform:none}
.xcard h3{font-family:var(--display);font-weight:700;font-size:clamp(22px,2.4vw,32px);line-height:1.25}
.xrole{font-size:13.5px;color:var(--muted)}
.xone{font-size:14.5px;line-height:1.9;color:#333;margin-top:4px}
.xlink{align-self:flex-start;margin-top:8px;font-family:var(--mono);font-size:11px;letter-spacing:.1em;border-bottom:1px solid var(--ink);padding-bottom:2px;direction:ltr}
@media(max-width:760px){.expgrid{grid-template-columns:1fr}}
/* fields */
.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(20px,4vw,64px);margin-top:clamp(8px,1.6vw,16px)}
.field{display:flex;justify-content:space-between;gap:16px;align-items:baseline;border-bottom:1px solid var(--wash);padding:13px 0;font-size:15.5px}
.field .i{font-family:var(--mono);font-size:10.5px;color:var(--muted);direction:ltr}
/* contact */
.contact{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(18px,3vw,44px);align-items:center;padding:clamp(28px,4vw,52px) 0 clamp(40px,5vw,72px)}
.contact .big{font-family:var(--display);font-weight:700;font-size:clamp(26px,3.4vw,46px);line-height:1.35}
.contact .wa{display:inline-block;margin-top:14px;font-family:var(--mono);font-size:clamp(16px,1.7vw,22px);border-bottom:2px solid var(--ink);padding-bottom:4px}
.contact .ph{aspect-ratio:3/2;overflow:hidden;background:var(--wash)}
/* footer */
footer{border-top:1px solid var(--wash);padding:22px 0;font-size:12px;color:var(--muted);display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
/* index pages */
.pagehead{padding:clamp(30px,4.5vw,64px) 0 clamp(16px,2.4vw,26px)}
.pagehead h1{font-family:var(--display);font-weight:700;font-size:clamp(34px,5.2vw,74px);line-height:1.2}
.pagehead p{font-size:14px;color:var(--muted);margin-top:8px;max-width:52ch}
.grid9{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(16px,2.6vw,34px) clamp(16px,2.4vw,28px);padding-bottom:clamp(40px,6vw,80px)}
.card9 .ph{aspect-ratio:3/2;overflow:hidden;background:var(--wash)}
.card9 .n{font-family:var(--mono);font-size:10.5px;color:var(--muted);direction:ltr;margin-top:10px;display:block}
.card9 h3{font-family:var(--display);font-weight:700;font-size:clamp(17px,1.6vw,21px);line-height:1.35;margin-top:4px}
.card9 p{font-size:13px;color:var(--muted);line-height:1.7;margin-top:6px}
.card9:hover h3{text-decoration:underline;text-underline-offset:4px}
/* single article */
.art-hero{height:min(52vh,520px);overflow:hidden;background:var(--wash);margin-top:clamp(14px,2vw,24px)}
.art-body{max-width:66ch;padding:clamp(22px,3.4vw,44px) 0 clamp(40px,6vw,80px)}
.art-body p{font-size:17px;line-height:2;margin:0 0 20px;color:#1c1c1c}
.art-body h4{font-family:var(--display);font-weight:700;font-size:21px;margin:30px 0 10px}
.art-body strong{font-weight:600}
.meta{font-family:var(--mono);font-size:11px;color:var(--muted);letter-spacing:.04em;padding-top:10px}
/* case study */
.study{padding:clamp(30px,4vw,60px) 0;border-bottom:1px solid var(--wash)}
.study .ph{aspect-ratio:16/9;overflow:hidden;background:var(--wash);margin-bottom:clamp(16px,2.4vw,28px)}
.study h2{font-family:var(--display);font-weight:700;font-size:clamp(26px,3.4vw,44px);line-height:1.25}
.study .kick{font-family:var(--mono);font-size:11px;color:var(--muted);letter-spacing:.1em;margin-bottom:6px}
.study dl{display:grid;grid-template-columns:120px minmax(0,1fr);gap:10px clamp(14px,2vw,28px);margin-top:clamp(14px,2vw,22px)}
.study dt{font-family:var(--mono);font-size:10.5px;color:var(--muted);padding-top:5px}
.study dd{font-size:15.5px;line-height:1.85;max-width:70ch}
.tag-cs{display:inline-block;font-family:var(--mono);font-size:10px;letter-spacing:.08em;border:1px solid var(--muted);color:var(--muted);padding:2px 7px;margin-top:6px}
/* about */
.row{display:grid;grid-template-columns:180px minmax(0,1fr);gap:clamp(14px,2.6vw,40px);border-bottom:1px solid var(--wash);padding:18px 0}
.row h3{font-family:var(--display);font-weight:700;font-size:clamp(18px,1.9vw,24px)}
.row p{font-size:14.5px;line-height:1.85;color:#333}
@media(max-width:900px){
 .work{grid-template-columns:1fr}
 .tile,.tile:nth-child(1),.tile:nth-child(2),.tile:nth-child(3){grid-column:1/-1}
 .fields{grid-template-columns:1fr}
 .contact{grid-template-columns:1fr}
 .grid9{grid-template-columns:repeat(2,1fr)}
 .study dl{grid-template-columns:1fr}
 .row{grid-template-columns:1fr;gap:4px}
}
@media(max-width:600px){.grid9{grid-template-columns:1fr}.top nav{gap:14px;font-size:11px}}
`;

function head(c, title) {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title || (c.identity.name + ' · ' + c.identity.role))}</title>
<meta name="description" content="${esc(c.identity.role)}">
<link rel="icon" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>`;
}

function top(c) {
  return `<div class="wrap"><div class="top">
<span class="nm">${esc(c.identity.name)} · ${esc(c.identity.city)}</span>
<nav><a href="/cases">شغلي</a><a href="/articles">المقالات</a><a href="/about">عني</a><a href="/#contact">تواصل</a></nav>
</div></div>`;
}

function foot(c) {
  const wa = c.contacts || {};
  return `<div class="wrap"><footer>
<span>${esc(c.identity.name)} · ${esc(c.identity.year)}</span>
<span>${wa.whatsapp ? `<a href="${esc(wa.wa_link)}"><span dir="ltr">${esc(wa.whatsapp)}</span></a>` : ''}</span>
</footer></div></body></html>`;
}

const BANNED = /أكاديمية|اكاديمية|GLD|يوتيوب|YouTube/i;
function parseItems(body) {
  const lines = String(body || '').split('\n').map(l => l.trim()).filter(Boolean);
  const rest = lines.slice(2);
  const items = [];
  for (let i = 0; i < rest.length; i += 2) items.push({ title: rest[i], desc: rest[i + 1] || '' });
  return items.filter(it => !BANNED.test(it.title) && !BANNED.test(it.desc));
}

export function renderHome(c) {
  const s = c.sections || {};
  const fields = parseItems((s.services || {}).body).slice(0, 8);
  const wa = c.contacts || {};
  const tiles = CASE_STUDIES.slice(0, 3).map(x => `<a class="tile" href="/cases#study-${x.n}">
<div class="ph"><img src="${IMG.study(x.n)}" alt="${esc(x.name)}" loading="lazy"></div>
<h3>${esc(x.name)}</h3><p>${esc(x.kicker || '')}</p></a>`).join('');

  return head(c) + top(c) + `
<figure class="heroimg"><img src="${IMG.hero}" alt="" fetchpriority="high"></figure>
<div class="wrap">
<h1 class="hname">${esc(c.identity.name)}</h1>
<div class="hline"><span class="role">${esc(c.identity.role)}</span><a class="go" href="/cases">شغلي ←</a></div>
</div>

<div class="wrap"><section class="sec">
<div class="sechead"><h2>شغلي المختار</h2><span class="n">${String(CASE_STUDIES.length).padStart(2, '0')}</span></div>
<div class="work">${tiles}</div>
</section></div>

<div class="wrap"><section class="sec">
<div class="sechead"><h2>المجالات</h2><span class="n">08</span></div>
<div class="fields">${fields.map((f, i) => `<div class="field"><span>${esc(f.title)}</span><span class="i">${String(i + 1).padStart(2, '0')}</span></div>`).join('')}</div>
</section></div>

<div class="wrap"><section class="sec" id="contact">
<div class="sechead"><h2>تواصل</h2><span class="n">—</span></div>
<div class="contact">
<div><p class="big">${esc(contactLine(s))}</p>
${wa.whatsapp ? `<a class="wa" href="${esc(wa.wa_link)}"><span dir="ltr">${esc(wa.whatsapp)}</span></a>` : ''}</div>
<div class="ph"><img src="${IMG.contact}" alt="" loading="lazy"></div>
</div>
</section></div>
` + foot(c);
}

export function renderArticlesPage(c) {
  const cards = ARTICLES.map(a => `<a class="card9" href="/articles/${a.n}">
<div class="ph"><img src="${IMG.article(a.n)}" alt="" loading="lazy"></div>
<span class="n">${String(a.n).padStart(2, '0')}</span>
<h3>${esc(a.title)}</h3>
<p>${esc(a.summary)}</p></a>`).join('');
  return head(c, 'المقالات · ' + c.identity.name) + top(c) + `
<div class="wrap"><div class="pagehead"><h1>المقالات</h1><p>تسعة مقالات بالفصحى، كل واحد بصفحته.</p></div>
<div class="grid9">${cards}</div></div>` + foot(c);
}

export function renderArticlePage(c, n) {
  const a = ARTICLES.find(x => String(x.n) === String(n));
  if (!a) return null;
  const esc2 = t => esc(t).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const para = t => String(t).split(/\n{2,}/).map(block => {
    const b = block.trim(); if (!b) return '';
    if (b.startsWith('### ')) return `<h4>${esc(b.slice(4))}</h4>`;
    if (b.startsWith('## ')) return `<h4>${esc(b.slice(3))}</h4>`;
    if (b.startsWith('# ')) return `<h4>${esc(b.slice(2))}</h4>`;
    return `<p>${esc2(b.replace(/\n/g, ' '))}</p>`;
  }).join('');
  return head(c, a.title + ' · ' + c.identity.name) + top(c) + `
<div class="wrap"><div class="pagehead"><span class="meta">مقال ${String(a.n).padStart(2, '0')} من ${String(ARTICLES.length).padStart(2, '0')}</span>
<h1 style="font-size:clamp(28px,4vw,54px);max-width:22ch">${esc(a.title)}</h1>
<p>${esc(a.summary)}</p></div></div>
<div class="wrap"><figure class="art-hero"><img src="${IMG.article(a.n)}" alt=""></figure></div>
<div class="wrap"><div class="art-body">${para(a.body)}</div>
<p style="padding-bottom:60px"><a href="/articles" class="meta">← كل المقالات</a></p></div>` + foot(c);
}

export function renderCasesPage(c) {
  const studies = CASE_STUDIES.map(x => `<section class="study" id="study-${x.n}">
<div class="ph"><img src="${IMG.study(x.n)}" alt="" loading="lazy"></div>
<p class="kick">CASE STUDY ${String(x.n).padStart(2, '0')}</p>
<h2>${esc(x.name)}</h2>
<p style="color:var(--muted);font-size:14px;margin-top:4px">${esc(x.kicker || '')}</p>
<dl>
${x.problem ? `<dt>التحدي</dt><dd>${esc(x.problem)}</dd>` : ''}
${x.role ? `<dt>دوري</dt><dd>${esc(x.role)}</dd>` : ''}
${x.decision ? `<dt>القرار</dt><dd>${esc(x.decision)}</dd>` : ''}
${x.output ? `<dt>النموذج المكتوب</dt><dd>${esc(x.output)}</dd>` : ''}
${x.result ? `<dt>القيمة</dt><dd>${esc(x.result)}</dd>` : ''}
</dl>
</section>`).join('');
  return head(c, 'دراسات الحالة · ' + c.identity.name) + top(c) + `
<div class="wrap"><div class="pagehead"><h1>دراسات الحالة</h1><p>مشاريع حقيقية، كل واحد بالمشكلة والقرار والنموذج المكتوب.</p></div>
${studies}</div>` + foot(c);
}

function parseExp(body) {
  const all = String(body || '').split('\n').map(l => l.trim()).filter(Boolean);
  const lines = all.slice(2);
  const blocks = [];
  let cur = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    cur.push(l);
    const isTerm = l === 'افتح الموقع ←' || l.startsWith('افتح ') || l.includes('يُعرض عند الطلب');
    if (isTerm) {
      if (lines[i + 1]) { cur.push(lines[i + 1]); i++; }
      blocks.push(cur); cur = [];
    }
  }
  if (cur.length) blocks.push(cur);
  return blocks.map(b => {
    const L = b.slice();
    let link = '', status = '', tag = '';
    if (L.length >= 7) {
      tag = L.pop();
      const term = L.pop();
      if (term === 'افتح الموقع ←') link = /[.]/.test(tag) ? 'https://' + tag : '';
      else status = term;
    }
    const n = L.length;
    const category = L[0] || '';
    const name = n >= 4 ? L[n - 4] : (L[1] || '');
    const role = n >= 3 ? L[n - 3] : '';
    const desc = n >= 2 ? L[n - 2] : '';
    const quote = n >= 1 ? L[n - 1] : '';
    return { category, name, role, desc, quote, link, status, tag };
  }).filter(x => x.name && !EXPBAN.test([x.category, x.name, x.role, x.desc, x.quote, x.status, x.tag].join(' ')));
}

const EXPBAN = /أكاديمية|اكاديمية|GLD|يوتيوب|YouTube|قناة|NOWAYSCIENCE|سكربت صوتي|اختيار النيش|حلقة من|٥٠٦٣|٢٦٠٣/i;

const contactLine = c => {
  let t = String(((c.sections || {}).contact || {}).body || '');
  t = t.replace(/\+?\d[\d\s]{6,}/g, ' ').replace(/ابعت على واتساب/g, ' ').replace(/\s{2,}/g, ' ').trim();
  return t || 'عندك شغل نبدأه؟';
};

const oneLine = t => {
  const s = String(t || '').split(/(?<=[.؟!])\s/)[0].trim();
  if (s.length <= 98) return s;
  const cut = s.slice(0, 95);
  const sp = cut.lastIndexOf(' ');
  return (sp > 40 ? cut.slice(0, sp) : cut).replace(/[،\s]+$/, '') + '…';
};

export function renderAboutPage(c) {
  const s = c.sections || {};
  const exp = parseExp((s.experience || {}).body);
  const cards = exp.map(e => `<article class="xcard">
<div class="xmeta"><span class="xcat">${esc(e.category)}</span><span>${esc(e.link ? e.link.replace('https://', '') : (e.tag || e.status || ''))}</span></div>
<h3>${esc(e.name)}</h3>
<p class="xrole">${esc(e.role)}</p>
<p class="xone">${esc(oneLine(e.desc))}</p>
${e.link ? `<a class="xlink" href="${esc(e.link)}" target="_blank" rel="noopener">افتح الموقع ←</a>` : ''}
</article>`).join('');
  return head(c, 'عني · ' + c.identity.name) + top(c) + `
<div class="wrap"><div class="pagehead"><h1>عني</h1><p>${esc(c.identity.standfirst || '')}</p></div>
<div class="expgrid">${cards}</div>
<div style="height:70px"></div></div>` + foot(c);
}
