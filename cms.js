/* cms.js — schema + renderer + editor for the portfolio CMS */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T = (v, lang) => { if (v == null) return ''; if (typeof v === 'string') return v; return v[lang] || v.ar || v.en || ''; };

export const SCHEMA = [
  { id: 'nav', label: 'النافيجيشن', fields: [
    { k: 'brand', l: 'الاسم في الشريط', t: 't' },
    { k: 'links', l: 'الروابط', t: 'items', item: [{ k: 'label', l: 'النص' }, { k: 'href', l: 'اللينك', t: 'url' }] }
  ]},
  { id: 'hero', label: 'الغلاف', fields: [
    { k: 'image', l: 'الصورة', t: 'img' },
    { k: 'name', l: 'الاسم', t: 't' },
    { k: 'role', l: 'سطر التخصص', t: 't' },
    { k: 'types', l: 'سطر أنواع الكتابة', t: 't' },
    { k: 'btn1', l: 'الزر الأول', t: 'btn' },
    { k: 'btn2', l: 'الزر الثاني', t: 'btn' }
  ]},
  { id: 'about', label: 'عني', fields: [
    { k: 'image', l: 'الصورة', t: 'img' },
    { k: 'bio', l: 'النبذة', t: 'ta' },
    { k: 'dataTitle', l: 'عنوان البيانات', t: 't' },
    { k: 'data', l: 'البيانات', t: 'items', item: [{ k: 'label', l: 'العنوان' }, { k: 'value', l: 'القيمة' }] },
    { k: 'offerTitle', l: 'عنوان «ما أقدمه»', t: 't' },
    { k: 'offer', l: 'ما أقدمه', t: 'items', item: [{ k: 'title', l: 'العنوان' }, { k: 'desc', l: 'الوصف', t: 'ta' }] }
  ]},
  { id: 'services', label: 'الخدمات', fields: [
    { k: 'title', l: 'عنوان القسم', t: 't' },
    { k: 'items', l: 'الكروت', t: 'items', item: [{ k: 'title', l: 'العنوان' }, { k: 'desc', l: 'الوصف', t: 'ta' }] }
  ]},
  { id: 'packages', label: 'الباقات', fields: [
    { k: 'title', l: 'عنوان القسم', t: 't' },
    { k: 'note', l: 'السطر التوضيحي', t: 't' },
    { k: 'items', l: 'الباقات', t: 'items', item: [
      { k: 'title', l: 'اسم الباقة' }, { k: 'points', l: 'النقاط', t: 'lines' },
      { k: 'btnLabel', l: 'نص الزر' }, { k: 'btnUrl', l: 'لينك الزر', t: 'url' }
    ]}
  ]},
  { id: 'process', label: 'طريقة عملي', fields: [
    { k: 'title', l: 'عنوان القسم', t: 't' },
    { k: 'subtitle', l: 'السطر التوضيحي', t: 't' },
    { k: 'items', l: 'الخطوات', t: 'items', item: [{ k: 'title', l: 'الخطوة' }, { k: 'desc', l: 'الوصف', t: 'ta' }] }
  ]},
  { id: 'counters', label: 'شريط العدادات', fields: [
    { k: 'visible', l: 'إظهار الشريط', t: 'bool' },
    { k: 'items', l: 'العدادات', t: 'items', item: [{ k: 'value', l: 'الرقم' }, { k: 'label', l: 'الوصف' }] }
  ]},
  { id: 'work', label: 'معرض الأعمال', fields: [
    { k: 'title', l: 'عنوان القسم', t: 't' },
    { k: 'groups', l: 'المجموعات', t: 'groups', item: [
      { k: 'image', l: 'الصورة', t: 'img' }, { k: 'title', l: 'العنوان' },
      { k: 'subtitle', l: 'سطر التصنيف' }, { k: 'period', l: 'الفترة / التاريخ' },
      { k: 'href', l: 'لينك الكارت', t: 'url' }, { k: 'style', l: 'شكل الكارت (image أو icon)', t: 't' }
    ]}
  ]},
  { id: 'certs', label: 'تدريب وشهادات', fields: [
    { k: 'title', l: 'عنوان القسم', t: 't' },
    { k: 'subtitle', l: 'السطر التوضيحي', t: 't' },
    { k: 'items', l: 'الشهادات', t: 'items', item: [
      { k: 'title', l: 'اسم الشهادة' }, { k: 'issuer', l: 'الجهة' },
      { k: 'date', l: 'التاريخ' }, { k: 'verify', l: 'لينك التحقق', t: 'url' }
    ]}
  ]},
  { id: 'contact', label: 'تواصل', fields: [
    { k: 'title', l: 'العنوان', t: 't' },
    { k: 'text', l: 'النص', t: 'ta' },
    { k: 'waLabel', l: 'نص زر واتساب', t: 't' },
    { k: 'waUrl', l: 'لينك واتساب', t: 'url' },
    { k: 'cvLabel', l: 'نص زر السيرة', t: 't' },
    { k: 'cvUrl', l: 'لينك السيرة', t: 'url' },
    { k: 'linkLabel', l: 'نص زر لينكتيري', t: 't' },
    { k: 'linkUrl', l: 'لينك لينكتيري', t: 'url' },
    { k: 'city', l: 'المدينة', t: 't' },
    { k: 'phone', l: 'الرقم', t: 't' },
    { k: 'email', l: 'الإيميل', t: 't' }
  ]},
  { id: 'footer', label: 'الفوتر', fields: [{ k: 'text', l: 'نص الفوتر', t: 't' }] }
];

const B = (ar, en) => ({ ar, en });
const btn = (ar, en, url) => ({ label: B(ar, en), url });

export function defaultSite() {
  const IMGS = ['/img/a1.jpg','/img/a2.jpg','/img/a3.jpg','/img/a4.jpg','/img/a5.jpg','/img/a6.jpg','/img/a7.jpg','/img/a8.jpg','/img/a9.jpg','/img/c1.jpg','/img/c2.jpg','/img/c3.jpg'];
  const clients = Array.from({ length: 12 }, (_, i) => ({
    image: IMGS[i % IMGS.length], title: B(`اسم العميل — مثال ${i + 1}`, `Client name — sample ${i + 1}`),
    subtitle: B('استراتيجية وسائل التواصل', 'Social media strategy'),
    period: B('٢٠٢٤', '2024'), href: '#', style: 'image'
  }));
  const samples = Array.from({ length: 10 }, (_, i) => ({
    image: '', title: B(`عنوان النموذج — مثال ${i + 1}`, `Sample title — example ${i + 1}`),
    subtitle: B('نموذج كتابة', 'Writing sample'), period: B('٢٠٢٤', '2024'),
    href: '#', style: 'icon'
  }));
  const certs = Array.from({ length: 10 }, (_, i) => ({
    title: B(`اسم الشهادة — مثال ${i + 1}`, `Certificate name — sample ${i + 1}`),
    issuer: B('الجهة المانحة', 'Issuing body'), date: B('٢٠٢٤', '2024'), verify: '#'
  }));
  return {
    nav: {
      brand: B('إنصاف عبدالله', 'Insaf Abdullah'),
      links: [
        { label: B('الرئيسية', 'Home'), href: '#hero' },
        { label: B('نبذة عني', 'About'), href: '#about' },
        { label: B('الخدمات', 'Services'), href: '#services' },
        { label: B('الباقات', 'Packages'), href: '#packages' },
        { label: B('طريقة عملي', 'Process'), href: '#process' },
        { label: B('معرض الأعمال', 'Portfolio'), href: '#work' },
        { label: B('تواصل', 'Contact'), href: '#contact' }
      ]
    },
    hero: {
      image: '/img/hero2.jpg',
      name: B('إنصاف عبدالله', 'Insaf Abdullah'),
      role: B('كاتبة محتوى — عربي وإنجليزي', 'Content writer — Arabic & English'),
      types: B('أكتب مقالات، نصوص منتجات وواجهات، إعلانات، وسكربتات صوت.', 'I write articles, product and UI copy, ads, and audio scripts.'),
      btn1: btn('تواصل على واتساب', 'WhatsApp me', 'https://wa.me/249995166885'),
      btn2: btn('حمّل السيرة الذاتية', 'Download CV', '/cv')
    },
    about: {
      image: '/img/ct.jpg',
      bio: B('اكتب النص هنا: من أنت، وماذا تكتب، ولمن. هذا نص مؤقت يمكن تعديله من الداشبورد.', 'Write your bio here: who you are, what you write, and for whom. This is placeholder text, editable from the dashboard.'),
      dataTitle: B('البيانات', 'Details'),
      data: [
        { label: B('الاسم', 'Name'), value: B('إنصاف عبدالله', 'Insaf Abdullah') },
        { label: B('التخصص', 'Specialty'), value: B('كاتبة محتوى عربي وإنجليزي', 'Arabic & English content writer') },
        { label: B('المدينة', 'City'), value: B('القاهرة', 'Cairo') },
        { label: B('واتساب', 'WhatsApp'), value: B('+249995166885', '+249995166885') }
      ],
      offerTitle: B('ما أقدمه', 'What I do'),
      offer: [
        { title: B('نصوص المنتجات والواجهات', 'Product & UI copy'), desc: B('أزرار، رسائل، حالات فراغ، أسئلة شائعة، صفحة أسعار.', 'Buttons, messages, empty states, FAQs, pricing page.') },
        { title: B('مقالات SEO وأدلة شراء', 'SEO articles & buying guides'), desc: B('هيكل عناوين، نية بحث، ومحتوى يفيد قبل ما يبيع.', 'Heading structure, search intent, content that helps before it sells.') },
        { title: B('محتوى السوشيال وإدارة الصفحات', 'Social content & page management'), desc: B('تقويم نشر، كابشنز، تفاعل، وتقرير شهري.', 'Publishing calendar, captions, engagement, monthly report.') },
        { title: B('نصوص إعلانات مدفوعة', 'Paid ad copy'), desc: B('هوك، جسم، دعوة، وثلاث نسخ لكل زاوية.', 'Hook, body, CTA, three versions per angle.') },
        { title: B('تسلسلات بريد', 'Email sequences'), desc: B('ترحيب، تنشيط، استرجاع سلة، وتذكير.', 'Welcome, activation, cart recovery, reminders.') },
        { title: B('سكربتات صوت وفيديو', 'Audio & video scripts'), desc: B('حلقات تعليمية، شرح، وإعلان قصير مكتوب ليُسمع.', 'Explainers, tutorials, short ads written to be heard.') }
      ]
    },
    services: {
      title: B('الخدمات', 'Services'),
      items: [
        { title: B('نصوص إعلانية', 'Ad copy'), desc: B('نصوص مؤقتة للعرض — تُعدّل من الداشبورد.', 'Placeholder copy — edit it from the dashboard.') },
        { title: B('كتابة محتوى', 'Content writing'), desc: B('نصوص مؤقتة للعرض — تُعدّل من الداشبورد.', 'Placeholder copy — edit it from the dashboard.') },
        { title: B('استراتيجية محتوى', 'Content strategy'), desc: B('نصوص مؤقتة للعرض — تُعدّل من الداشبورد.', 'Placeholder copy — edit it from the dashboard.') }
      ]
    },
    packages: {
      title: B('الباقات', 'Packages'),
      note: B('الأسعار على الطول والموضوع — اطلب عرض سعر.', 'Pricing depends on length and topic — request a quote.'),
      items: [
        { title: B('الباقة الأولى — مثال', 'Package one — sample'), points: [B('نقطة أولى — مثال', 'First point — sample'), B('نقطة ثانية — مثال', 'Second point — sample'), B('نقطة ثالثة — مثال', 'Third point — sample')], btnLabel: B('اطلب عرض سعر', 'Request a quote'), btnUrl: 'https://wa.me/249995166885' },
        { title: B('الباقة الثانية — مثال', 'Package two — sample'), points: [B('نقطة أولى — مثال', 'First point — sample'), B('نقطة ثانية — مثال', 'Second point — sample'), B('نقطة ثالثة — مثال', 'Third point — sample'), B('نقطة رابعة — مثال', 'Fourth point — sample')], btnLabel: B('اطلب عرض سعر', 'Request a quote'), btnUrl: 'https://wa.me/249995166885' },
        { title: B('الباقة الثالثة — مثال', 'Package three — sample'), points: [B('نقطة أولى — مثال', 'First point — sample'), B('نقطة ثانية — مثال', 'Second point — sample'), B('نقطة ثالثة — مثال', 'Third point — sample')], btnLabel: B('اطلب عرض سعر', 'Request a quote'), btnUrl: 'https://wa.me/249995166885' },
        { title: B('الباقة الرابعة — مثال', 'Package four — sample'), points: [B('نقطة أولى — مثال', 'First point — sample'), B('نقطة ثانية — مثال', 'Second point — sample'), B('نقطة ثالثة — مثال', 'Third point — sample')], btnLabel: B('اطلب عرض سعر', 'Request a quote'), btnUrl: 'https://wa.me/249995166885' }
      ]
    },
    process: {
      title: B('طريقة عملي', 'How I work'),
      subtitle: B('خمس خطوات من طلبك إلى الملف النهائي.', 'Five steps from your brief to the final file.'),
      items: [
        { title: B('الطلب', 'Brief'), desc: B('الهدف والجمهور والنبرة والموعد — مثال.', 'Goal, audience, tone, deadline — sample.') },
        { title: B('البحث', 'Research'), desc: B('نص مؤقت للخطوة الثانية.', 'Placeholder text for step two.') },
        { title: B('الهيكل', 'Outline'), desc: B('نص مؤقت للخطوة الثالثة.', 'Placeholder text for step three.') },
        { title: B('الكتابة والتدقيق', 'Writing & fact-check'), desc: B('نص مؤقت للخطوة الرابعة.', 'Placeholder text for step four.') },
        { title: B('التحرير والتسليم', 'Edit & deliver'), desc: B('نص مؤقت للخطوة الخامسة.', 'Placeholder text for step five.') }
      ]
    },
    counters: {
      visible: false,
      items: [
        { value: B('٠', '0'), label: B('إجمالي العملاء', 'Total clients') },
        { value: B('٠', '0'), label: B('سنوات الخبرة', 'Years of experience') },
        { value: B('٠', '0'), label: B('الأعمال المنجزة', 'Completed projects') }
      ]
    },
    work: {
      title: B('معرض الأعمال', 'Portfolio'),
      groups: [
        { title: B('استراتيجية وسائل التواصل', 'Social media strategy'), items: clients },
        { title: B('نماذج كتابة', 'Writing samples'), items: samples }
      ]
    },
    certs: {
      title: B('تدريب وشهادات', 'Training & certificates'),
      subtitle: B('شهادات — تُضاف من الداشبورد.', 'Certificates — added from the dashboard.'),
      items: certs
    },
    contact: {
      title: B('تواصل', 'Contact'),
      text: B('عندك مشروع؟ ابعت موجز قصير وأنا أرد عليك.', 'Have a project? Send a short brief and I will reply.'),
      waLabel: B('واتساب', 'WhatsApp'), waUrl: 'https://wa.me/249995166885',
      cvLabel: B('حمّل السيرة الذاتية', 'Download CV'), cvUrl: '/cv',
      linkLabel: B('لينكتيري', 'Linktree'), linkUrl: '',
      city: B('القاهرة', 'Cairo'), phone: B('+249995166885', '+249995166885'), email: B('', '')
    },
    footer: { text: B('إنصاف عبدالله · ٢٠٢٦', 'Insaf Abdullah · 2026') }
  };
}

const CSS = `
:root{--ink:#111;--muted:#8A8580;--wash:#EDEAE4;--paper:#fff;--gut:clamp(18px,4.4vw,56px)}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--paper);color:var(--ink);font-family:"Cairo","Noto Sans Arabic",system-ui,sans-serif;font-size:16px;line-height:1.8}
h1,h2,h3{font-family:"Noto Naskh Arabic","Cairo",serif;font-weight:700;line-height:1.25}
a{color:inherit;text-decoration:none}
img{display:block;width:100%;height:100%;object-fit:cover}
.wrap{max-width:1140px;margin:0 auto;padding:0 var(--gut)}
header.top{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--wash)}
.topin{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:14px 0}
.brand{font-family:"Noto Naskh Arabic",serif;font-weight:700;font-size:19px}
nav.main{display:flex;gap:18px;font-size:13px;flex-wrap:wrap}
nav.main a{color:#333;border-bottom:1px solid transparent;padding-bottom:2px}
nav.main a:hover{border-color:var(--ink)}
.lang{font-family:"Space Mono",monospace;font-size:11px;border:1px solid var(--ink);padding:4px 9px;letter-spacing:.08em}
.hero{position:relative;height:min(72vh,640px);background:var(--wash);overflow:hidden}
.hero .ov{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.28),rgba(0,0,0,.52))}
.hero .in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;padding:0 20px}
.hero h1{font-size:clamp(38px,5.6vw,74px);letter-spacing:-.01em}
.hero .role{font-size:clamp(16px,2vw,26px);margin-top:6px;font-weight:600}
.hero .types{font-size:clamp(13px,1.5vw,18px);margin-top:12px;max-width:60ch;opacity:.92}
.hero .btns{display:flex;gap:12px;margin-top:22px;flex-wrap:wrap;justify-content:center}
.btn{display:inline-block;font-size:14px;padding:11px 24px;border:1px solid var(--ink);transition:.2s;cursor:pointer;background:#fff;color:var(--ink)}
.btn.solid{background:var(--ink);color:#fff}
.btn.solid:hover{background:#000}
.btn.onimg{background:rgba(255,255,255,.96);border-color:transparent;color:#111}
.btn.onimg.out{background:transparent;border-color:#fff;color:#fff}
.btn:hover{opacity:.88}
section.sec{padding:clamp(44px,6vw,86px) 0}
.sechead{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid var(--ink);padding-bottom:10px;margin-bottom:clamp(20px,3vw,34px)}
.sechead h2{font-size:clamp(24px,3vw,38px)}
.sechead .n{font-family:"Space Mono",monospace;font-size:11px;color:var(--muted);direction:ltr}
.about{display:grid;grid-template-columns:.85fr 1.15fr;gap:clamp(20px,4vw,56px)}
.about .ph{aspect-ratio:4/5;background:var(--wash);overflow:hidden}
.about p.bio{font-size:15.5px;line-height:1.95;color:#222}
.dl{display:grid;grid-template-columns:auto 1fr;gap:8px 18px;margin-top:20px;font-size:14px}
.dl dt{font-family:"Space Mono",monospace;font-size:10.5px;color:var(--muted);padding-top:4px}
.offer{margin-top:clamp(24px,3vw,36px)}
.offer h3{font-family:"Space Mono",monospace;font-size:11px;letter-spacing:.12em;color:var(--muted);border-bottom:1px solid var(--ink);padding-bottom:8px}
.offer ul{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:0 clamp(16px,3vw,34px)}
.offer li{border-bottom:1px solid var(--wash);padding:11px 0;font-size:14.5px}
.offer li span{display:block;font-size:12.5px;color:var(--muted);margin-top:2px}
.cards3{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2.2vw,26px)}
.card{border-top:2px solid var(--ink);padding-top:14px}
.card h3{font-size:clamp(19px,2vw,25px)}
.card p{font-size:14px;line-height:1.9;color:#333;margin-top:8px}
.pkgs{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(12px,1.8vw,20px)}
.pkg{border:1px solid var(--wash);padding:clamp(16px,1.8vw,24px);display:flex;flex-direction:column;background:#fff}
.pkg h3{font-size:clamp(17px,1.7vw,21px)}
.pkg ul{list-style:none;margin:12px 0 18px;flex:1}
.pkg li{font-size:13.5px;color:#333;padding:6px 0;border-bottom:1px solid var(--wash);display:flex;gap:8px}
.pkg li:before{content:"—";color:var(--muted)}
.pkg .btn{width:100%;text-align:center;font-size:13px;padding:10px 0}
.steps{display:grid;grid-template-columns:repeat(5,1fr);gap:clamp(10px,1.6vw,18px)}
.step{border-top:1px solid var(--wash);padding-top:12px}
.step .n{font-family:"Space Mono",monospace;font-size:11px;color:var(--muted);direction:ltr}
.step h3{font-size:clamp(15px,1.5vw,19px);margin-top:4px}
.step p{font-size:12.5px;color:#333;margin-top:6px}
.counters{background:var(--ink);color:#fff;padding:clamp(28px,4vw,48px) 0}
.counters .row{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;text-align:center}
.counters .v{font-family:"Noto Naskh Arabic",serif;font-size:clamp(28px,3.4vw,44px)}
.counters .l{font-size:13px;opacity:.75;margin-top:2px}
.wgroup{margin-bottom:clamp(28px,4vw,48px)}
.wgroup h3{font-family:"Space Mono",monospace;font-size:11.5px;letter-spacing:.12em;color:var(--muted);border-bottom:1px solid var(--wash);padding-bottom:8px;margin-bottom:16px}
.wgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2.2vw,26px)}
.wcard{border:1px solid var(--wash);background:#fff;display:block;transition:.2s}
.wcard:hover{border-color:var(--ink)}
.wcard .ph{aspect-ratio:3/2;background:var(--wash);overflow:hidden}
.wcard .bd{padding:14px}
.wcard h4{font-family:"Noto Naskh Arabic",serif;font-size:17px;line-height:1.4}
.wcard .sub{font-size:12px;color:var(--muted);margin-top:2px}
.wcard .per{font-family:"Space Mono",monospace;font-size:10.5px;color:var(--muted);direction:ltr;margin-top:6px}
.wcard.icon .ph{display:none}
.wcard.icon .bd{display:flex;gap:12px;align-items:flex-start;padding:18px}
.wcard.icon .plus{flex:none;width:30px;height:30px;border:1px solid var(--ink);border-radius:50%;display:grid;place-items:center;font-size:15px;line-height:1}
.certs{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(12px,1.8vw,20px)}
.cert{border:1px solid var(--wash);padding:18px;background:#fff;display:flex;flex-direction:column;gap:6px}
.cert .badge{width:26px;height:26px;border:1px solid var(--muted);border-radius:50%;display:grid;place-items:center;font-size:12px;color:var(--muted)}
.cert h4{font-family:"Noto Naskh Arabic",serif;font-size:16px;line-height:1.4}
.cert .iss{font-size:12.5px;color:#444}
.cert .dt{font-family:"Space Mono",monospace;font-size:10.5px;color:var(--muted);direction:ltr}
.cert a{margin-top:auto;font-size:12px;border-bottom:1px solid var(--ink);align-self:flex-start;padding-bottom:2px}
.contact{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(20px,4vw,52px);align-items:center}
.contact .big{font-family:"Noto Naskh Arabic",serif;font-size:clamp(24px,3.2vw,40px);line-height:1.4}
.contact .btns{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px}
.contact .meta{font-size:13px;color:var(--muted);margin-top:16px;display:flex;gap:16px;flex-wrap:wrap}
.contact .ph{aspect-ratio:3/2;background:var(--wash);overflow:hidden}
footer{border-top:1px solid var(--wash);padding:20px 0;font-size:12.5px;color:var(--muted);display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
@media(max-width:900px){
 .about{grid-template-columns:1fr}
 .cards3,.wgrid,.certs{grid-template-columns:1fr 1fr}
 .pkgs{grid-template-columns:1fr 1fr}
 .steps{grid-template-columns:1fr 1fr}
 .offer ul{grid-template-columns:1fr}
 .contact{grid-template-columns:1fr}
 .counters .row{grid-template-columns:1fr}
}
@media(max-width:600px){.cards3,.wgrid,.certs,.pkgs,.steps{grid-template-columns:1fr}nav.main{display:none}}
`;

export function renderSite(site, lang = 'ar') {
  const L = lang === 'en' ? 'en' : 'ar';
  const dir = L === 'en' ? 'ltr' : 'rtl';
  const t = v => esc(T(v, L));
  const nav = site.nav || {};
  const h = site.hero || {};
  const about = site.about || {};
  const work = site.work || {};
  const counters = site.counters || {};
  const contact = site.contact || {};
  const certs = site.certs || {};
  const other = L === 'en' ? '/' : '/en';

  const groups = (work.groups || []).map(g => `<div class="wgroup"><h3>${t(g.title)}</h3>
<div class="wgrid">${(g.items || []).map(it => it.style === 'icon'
    ? `<a class="wcard icon" href="${esc(it.href || '#')}"><div class="bd"><div class="plus">+</div><div><h4>${t(it.title)}</h4><div class="sub">${t(it.subtitle)}</div><div class="per">${t(it.period)}</div></div></div></a>`
    : `<a class="wcard" href="${esc(it.href || '#')}"><div class="ph">${it.image ? `<img src="${esc(it.image)}" alt="" loading="lazy">` : ''}</div><div class="bd"><h4>${t(it.title)}</h4><div class="sub">${t(it.subtitle)}</div><div class="per">${t(it.period)}</div></div></a>`).join('')}</div></div>`).join('');

  return `<!doctype html><html lang="${L}" dir="${dir}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t(h.name)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=Noto+Naskh+Arabic:wght@600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>
<header class="top"><div class="wrap"><div class="topin">
<span class="brand">${t(nav.brand || h.name)}</span>
<nav class="main">${(nav.links || []).map(l => `<a href="${esc(l.href || '#')}">${t(l.label)}</a>`).join('')}</nav>
<a class="lang" href="${other}">${L === 'en' ? 'AR' : 'EN'}</a>
</div></div></header>

<div class="hero" id="hero">${h.image ? `<img src="${esc(h.image)}" alt="">` : ''}<div class="ov"></div>
<div class="in"><h1>${t(h.name)}</h1><div class="role">${t(h.role)}</div><div class="types">${t(h.types)}</div>
<div class="btns">${h.btn1 && T(h.btn1.label, L) ? `<a class="btn onimg" href="${esc(h.btn1.url || '#')}" target="_blank" rel="noopener">${t(h.btn1.label)}</a>` : ''}${h.btn2 && T(h.btn2.label, L) ? `<a class="btn onimg out" href="${esc(h.btn2.url || '#')}" target="_blank" rel="noopener">${t(h.btn2.label)}</a>` : ''}</div></div></div>

<div class="wrap"><section class="sec" id="about">
<div class="sechead"><h2>${t({ ar: 'عني', en: 'About' })}</h2><span class="n">01</span></div>
<div class="about">
<div class="ph">${about.image ? `<img src="${esc(about.image)}" alt="">` : ''}</div>
<div><p class="bio">${t(about.bio)}</p>
<dl class="dl">${(about.data || []).map(d => `<dt>${t(d.label)}</dt><dd>${t(d.value)}</dd>`).join('')}</dl></div>
</div>
<div class="offer"><h3>${t(about.offerTitle)}</h3><ul>${(about.offer || []).map(o => `<li>${t(o.title)}<span>${t(o.desc)}</span></li>`).join('')}</ul></div>
</section></div>

<div class="wrap"><section class="sec" id="services">
<div class="sechead"><h2>${t((site.services || {}).title)}</h2><span class="n">02</span></div>
<div class="cards3">${((site.services || {}).items || []).map(x => `<article class="card"><h3>${t(x.title)}</h3><p>${t(x.desc)}</p></article>`).join('')}</div>
</section></div>

<div class="wrap"><section class="sec" id="packages">
<div class="sechead"><h2>${t((site.packages || {}).title)}</h2><span class="n">03</span></div>
<p style="font-size:13px;color:var(--muted);margin-top:-14px;margin-bottom:22px">${t((site.packages || {}).note)}</p>
<div class="pkgs">${((site.packages || {}).items || []).map(p => `<div class="pkg"><h3>${t(p.title)}</h3><ul>${(p.points || []).map(pt => `<li>${t(pt)}</li>`).join('')}</ul><a class="btn" href="${esc(p.btnUrl || '#')}" target="_blank" rel="noopener">${t(p.btnLabel)}</a></div>`).join('')}</div>
</section></div>

<div class="wrap"><section class="sec" id="process">
<div class="sechead"><h2>${t((site.process || {}).title)}</h2><span class="n">04</span></div>
<p style="font-size:13px;color:var(--muted);margin-top:-14px;margin-bottom:22px">${t((site.process || {}).subtitle)}</p>
<div class="steps">${((site.process || {}).items || []).map((st, i) => `<div class="step"><div class="n">${String(i + 1).padStart(2, '0')}</div><h3>${t(st.title)}</h3><p>${t(st.desc)}</p></div>`).join('')}</div>
</section></div>

${counters.visible ? `<div class="counters"><div class="wrap"><div class="row">${(counters.items || []).map(c => `<div><div class="v">${t(c.value)}</div><div class="l">${t(c.label)}</div></div>`).join('')}</div></div></div>` : ''}

<div class="wrap"><section class="sec" id="work">
<div class="sechead"><h2>${t(work.title)}</h2><span class="n">${String(((work.groups || [])[0] || {}).items ? (work.groups || []).reduce((a, g) => a + (g.items || []).length, 0) : 0).padStart(2, '0')}</span></div>
${groups}
</section></div>

<div class="wrap"><section class="sec" id="certs">
<div class="sechead"><h2>${t(certs.title)}</h2><span class="n">${String((certs.items || []).length).padStart(2, '0')}</span></div>
<p style="font-size:13px;color:var(--muted);margin-top:-14px;margin-bottom:22px">${t(certs.subtitle)}</p>
<div class="certs">${(certs.items || []).map(c => `<div class="cert"><div class="badge">✓</div><h4>${t(c.title)}</h4><div class="iss">${t(c.issuer)}</div><div class="dt">${t(c.date)}</div>${c.verify && c.verify !== '#' ? `<a href="${esc(c.verify)}" target="_blank" rel="noopener">${L === 'en' ? 'Verify' : 'تحقق من الشهادة'}</a>` : ''}</div>`).join('')}</div>
</section></div>

<div class="wrap"><section class="sec" id="contact">
<div class="sechead"><h2>${t(contact.title)}</h2><span class="n">—</span></div>
<div class="contact">
<div><p class="big">${t(contact.text)}</p>
<div class="btns">
${contact.waUrl ? `<a class="btn solid" href="${esc(contact.waUrl)}" target="_blank" rel="noopener">${t(contact.waLabel)}</a>` : ''}
${contact.cvUrl ? `<a class="btn" href="${esc(contact.cvUrl)}" target="_blank" rel="noopener">${t(contact.cvLabel)}</a>` : `<span class="btn" style="opacity:.45;cursor:not-allowed">${t(contact.cvLabel)}</span>`}
${contact.linkUrl ? `<a class="btn" href="${esc(contact.linkUrl)}" target="_blank" rel="noopener">${t(contact.linkLabel)}</a>` : `<span class="btn" style="opacity:.45;cursor:not-allowed">${t(contact.linkLabel)}</span>`}
</div>
<div class="meta"><span>${t(contact.city)}</span><span dir="ltr">${t(contact.phone)}</span>${T(contact.email, L) ? `<span dir="ltr">${t(contact.email)}</span>` : ''}</div>
</div>
<div class="ph"><img src="/img/a9.jpg" alt=""></div>
</div>
</section></div>

<div class="wrap"><footer><span>${t((site.footer || {}).text)}</span><a href="/admin">${L === 'en' ? 'Dashboard' : 'الداشبورد'}</a></footer></div>
</body></html>`;
}

export function adminEditor(site) {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>الداشبورد</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Cairo,system-ui,sans-serif;background:#f6f5f3;color:#111;font-size:14px}
header{background:#111;color:#fff;padding:12px 18px;display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;z-index:9}
header b{font-size:15px}
header .st{font-size:12px;opacity:.8}
.layout{display:grid;grid-template-columns:220px 1fr;gap:18px;padding:18px;max-width:1280px;margin:0 auto}
aside{position:sticky;top:60px;align-self:start}
aside a{display:block;padding:8px 12px;border-radius:6px;color:#333;text-decoration:none;font-size:13.5px}
aside a:hover{background:#e9e6e1}
aside a.on{background:#111;color:#fff}
main{min-width:0}
.panel{background:#fff;border:1px solid #e4e0da;border-radius:10px;padding:16px;margin-bottom:14px}
.panel h2{font-size:16px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center}
label{display:block;font-size:12px;color:#666;margin:10px 0 4px}
input[type=text],textarea,select{width:100%;padding:8px 10px;border:1px solid #d8d3cc;border-radius:6px;font-family:inherit;font-size:13.5px;background:#fff}
textarea{min-height:70px;resize:vertical}
.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.item{border:1px solid #e4e0da;border-radius:8px;padding:12px;margin-bottom:10px;background:#fcfbfa}
.item .ih{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
.item .ih b{font-size:13px;color:#444}
.mini{border:1px solid #d8d3cc;background:#fff;border-radius:5px;padding:2px 8px;cursor:pointer;font-size:12px;margin-inline-start:4px}
.mini:hover{background:#111;color:#fff}
.add{border:1px dashed #b9b3aa;background:#fff;border-radius:8px;padding:8px 12px;cursor:pointer;font-size:13px;width:100%}
.add:hover{border-color:#111}
.save{position:fixed;bottom:18px;inset-inline-start:50%;transform:translateX(50%);background:#111;color:#fff;border:none;border-radius:8px;padding:12px 26px;font-size:14px;cursor:pointer;font-family:inherit;box-shadow:0 6px 20px rgba(0,0,0,.2)}
.save:disabled{opacity:.5}
.thumb{width:64px;height:44px;object-fit:cover;border:1px solid #ddd;border-radius:4px;margin-inline-end:8px;vertical-align:middle}
.hint{font-size:11.5px;color:#8a8580;margin-top:4px}
</style></head><body>
<header><b>لوحة تحكم الموقع</b><span class="st" id="st">جاهز</span></header>
<div class="layout">
<aside id="nav"></aside>
<main id="main"></main>
</div>
<button class="save" id="save">حفظ ونشر</button>
<script>
const SCHEMA = ${JSON.stringify(SCHEMA)};
let SITE = ${JSON.stringify(site)};
let cur = SCHEMA[0].id;
const T = v => (v && typeof v === 'object') ? (v.ar || '') : (v || '');
const TE = v => (v && typeof v === 'object') ? (v.en || '') : '';
function set(path, val){ /* path: [secId, fieldKey, itemIdx?, subKey?, lang?] */ }
function getIn(obj, path){ return path.reduce((o,k)=> (o==null?o:o[k]), obj); }
function setIn(obj, path, val){ let o=obj; for(let i=0;i<path.length-1;i++){ if(o[path[i]]==null) o[path[i]]={}; o=o[path[i]]; } o[path[path.length-1]]=val; }
function el(tag, cls, txt){ const e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
function textField(sec, key, label, val, multiline, path){
  const wrapEl = el('div');
  wrapEl.appendChild(el('label', null, label + ' — عربي'));
  const a = document.createElement(multiline?'textarea':'input'); if(!multiline) a.type='text'; a.value = T(val);
  a.oninput = () => { setIn(SITE, path.concat(['ar']), a.value); dirty(); };
  wrapEl.appendChild(a);
  wrapEl.appendChild(el('label', null, label + ' — English'));
  const b = document.createElement(multiline?'textarea':'input'); if(!multiline) b.type='text'; b.value = TE(val);
  b.dir='ltr';
  b.oninput = () => { setIn(SITE, path.concat(['en']), b.value); dirty(); };
  wrapEl.appendChild(b);
  return wrapEl;
}
function plainField(sec, key, label, val, path, dir){
  const w = el('div'); w.appendChild(el('label', null, label));
  const i = document.createElement('input'); i.type='text'; i.value = val || ''; if(dir) i.dir=dir;
  i.oninput = () => { setIn(SITE, path, i.value); dirty(); };
  w.appendChild(i); return w;
}
const srcOf = v => { try { return new URL(v, location.href).href; } catch { return v; } };
function imageField(sec, key, label, val, path){
  const w = el('div'); w.appendChild(el('label', null, label));
  const row = el('div'); row.style.display='flex'; row.style.alignItems='center'; row.style.gap='8px';
  const ph = el('div'); ph.style.cssText='width:64px;height:44px;border:1px solid #ddd;border-radius:4px;background:#f2f0ed;display:grid;place-items:center;font-size:10px;color:#999;flex:none';
  ph.textContent = val ? '' : 'فاضي';
  if(val){ const im=document.createElement('img'); im.className='thumb'; im.style.margin='0'; im.src=srcOf(val); im.onerror=()=>{ im.remove(); ph.textContent='مش لاقيها'; }; row.appendChild(ph); row.appendChild(im); } else row.appendChild(ph);
  const i=document.createElement('input'); i.type='text'; i.value=val||''; i.dir='ltr'; i.placeholder='/img/...';
  i.oninput=()=>{ setIn(SITE,path,i.value); dirty(); };
  row.appendChild(i);
  const up=el('button','mini','ارفع صورة'); up.type='button';
  const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.style.display='none';
  up.onclick=()=>f.click();
  f.onchange=async()=>{ const file=f.files[0]; if(!file) return; const buf=await file.arrayBuffer(); const b64=btoa(String.fromCharCode(...new Uint8Array(buf))); setStatus('بنرفع...'); const r=await fetch('/admin/api/upload',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:file.name,b64})}); const j=await r.json(); if(j.url){ i.value=j.url; setIn(SITE,path,j.url); dirty(); const old=row.querySelector('img'); if(old) old.remove(); const im=document.createElement('img'); im.className='thumb'; im.style.margin='0'; im.src=srcOf(j.url); row.insertBefore(im, ph.nextSibling); ph.textContent=''; setStatus('اترفعت الصورة ✓ — دوس حفظ ونشر'); } else setStatus('فشل الرفع: ' + (j.error||'')); };
  row.appendChild(up); row.appendChild(f);
  w.appendChild(row); return w;
}
function itemsEditor(sec, field, arr, basePath){
  const w = el('div');
  arr.forEach((it, idx) => {
    const box = el('div','item');
    const hd = el('div','ih');
    hd.appendChild(el('b', null, (field.l || 'عنصر') + ' ' + (idx+1)));
    const ctrls = el('div');
    const mk=(t,fn)=>{ const b=el('button','mini',t); b.type='button'; b.onclick=fn; ctrls.appendChild(b); };
    mk('↑', ()=>{ if(idx>0){ arr.splice(idx-1,0,arr.splice(idx,1)[0]); render(); dirty(); } });
    mk('↓', ()=>{ if(idx<arr.length-1){ arr.splice(idx+1,0,arr.splice(idx,1)[0]); render(); dirty(); } });
    mk('حذف', ()=>{ if(confirm('تحذف العنصر؟')){ arr.splice(idx,1); render(); dirty(); } });
    hd.appendChild(ctrls); box.appendChild(hd);
    (field.item || []).forEach(sub => {
      const path = (basePath || [sec, field.k]).concat([idx, sub.k]);
      if(sub.t === 'img') box.appendChild(imageField(sec, sub.k, sub.l, it[sub.k], path));
      else if(sub.t === 'url') box.appendChild(plainField(sec, sub.k, sub.l + ' (رابط)', it[sub.k], path, 'ltr'));
      else if(sub.t === 'lines'){
        box.appendChild(el('label', null, sub.l + ' — عربي (سطر لكل نقطة)'));
        const a=document.createElement('textarea'); a.value=(it[sub.k]||[]).map(x=>T(x)).join('\\n');
        a.oninput=()=>{ it[sub.k]=a.value.split('\\n').filter(x=>x.trim()).map(line=>({ar:line,en:line})); dirty(); };
        box.appendChild(a);
        box.appendChild(el('label', null, sub.l + ' — English (one per line)'));
        const b=document.createElement('textarea'); b.dir='ltr'; b.value=(it[sub.k]||[]).map(x=>TE(x)).join('\\n');
        b.oninput=()=>{ const lines=b.value.split('\\n').filter(x=>x.trim()); const ar=(it[sub.k]||[]).map(x=>T(x)); it[sub.k]=lines.map((line,i)=>({ar:ar[i]||line,en:line})); dirty(); };
        box.appendChild(b);
      }
      else box.appendChild(textField(sec, sub.k, sub.l, it[sub.k], sub.t === 'ta', path));
    });
    w.appendChild(box);
  });
  const add = el('button','add','+ إضافة عنصر'); add.type='button';
  add.onclick = () => {
    const blank = {};
    (field.item || []).forEach(sub => { blank[sub.k] = sub.t === 'lines' ? [] : sub.t === 'url' || sub.t === 'img' ? '' : {ar:'',en:''}; });
    arr.push(blank); render(); dirty();
  };
  w.appendChild(add);
  return w;
}
function render(){
  const nav = document.getElementById('nav'); nav.innerHTML='';
  SCHEMA.forEach(s => { const a=el('a', s.id===cur?'on':'', s.label); a.href='#'+s.id; a.onclick=(e)=>{ e.preventDefault(); cur=s.id; render(); }; nav.appendChild(a); });
  const main = document.getElementById('main'); main.innerHTML='';
  const s = SCHEMA.find(x=>x.id===cur);
  const panel = el('div','panel');
  const h = el('h2'); h.appendChild(el('span',null,s.label)); panel.appendChild(h);
  s.fields.forEach(f => {
    const val = SITE[cur] ? SITE[cur][f.k] : undefined;
    if(f.t === 'items'){ if(!SITE[cur]) SITE[cur]={}; if(!Array.isArray(SITE[cur][f.k])) SITE[cur][f.k]=[]; panel.appendChild(el('label',null,f.l)); panel.appendChild(itemsEditor(cur,f,SITE[cur][f.k])); }
    else if(f.t === 'groups'){
      if(!SITE[cur]) SITE[cur]={};
      const groups = SITE[cur].groups || (SITE[cur].groups = []);
      groups.forEach((g, gi) => {
        const gp = el('div','panel');
        const gh = el('h2'); gh.appendChild(el('span',null,'مجموعة ' + (gi+1)));
        const gc = el('div');
        const mk=(t,fn)=>{ const b=el('button','mini',t); b.type='button'; b.onclick=fn; gc.appendChild(b); };
        mk('↑',()=>{ if(gi>0){ groups.splice(gi-1,0,groups.splice(gi,1)[0]); render(); dirty(); } });
        mk('↓',()=>{ if(gi<groups.length-1){ groups.splice(gi+1,0,groups.splice(gi,1)[0]); render(); dirty(); } });
        mk('حذف',()=>{ if(confirm('تحذف المجموعة؟')){ groups.splice(gi,1); render(); dirty(); } });
        gh.appendChild(gc); gp.appendChild(gh);
        gp.appendChild(textField(cur,'title','عنوان المجموعة', g.title, false, [cur,'groups',gi,'title']));
        gp.appendChild(itemsEditor(cur, { k:'items', l:'كارت', item: f.item }, g.items || (g.items=[]), [cur,'groups',gi,'items']));
        panel.appendChild(gp);
      });
      const addg = el('button','add','+ إضافة مجموعة'); addg.type='button';
      addg.onclick=()=>{ groups.push({ title:{ar:'مجموعة جديدة',en:'New group'}, items:[] }); render(); dirty(); };
      panel.appendChild(addg);
    }
    else if(f.t === 'bool'){
      if(!SITE[cur]) SITE[cur]={};
      const w=el('div'); const l=el('label',null,f.l);
      const cb=document.createElement('input'); cb.type='checkbox'; cb.checked=!!val; cb.onchange=()=>{ SITE[cur][f.k]=cb.checked; dirty(); };
      w.appendChild(l); w.appendChild(cb); panel.appendChild(w);
    }
    else if(f.t === 'img') panel.appendChild(imageField(cur, f.k, f.l, val, [cur,f.k]));
    else if(f.t === 'url') panel.appendChild(plainField(cur, f.k, f.l + ' (رابط)', val, [cur,f.k], 'ltr'));
    else if(f.t === 'btn'){
      if(!SITE[cur]) SITE[cur]={};
      const b = SITE[cur][f.k] || (SITE[cur][f.k] = { label:{ar:'',en:''}, url:'' });
      panel.appendChild(textField(cur, f.k, f.l + ' — النص', b.label, false, [cur,f.k,'label']));
      panel.appendChild(plainField(cur, f.k, f.l + ' — اللينك', b.url, [cur,f.k,'url'], 'ltr'));
    }
    else panel.appendChild(textField(cur, f.k, f.l, val, f.t === 'ta', [cur,f.k]));
  });
  main.appendChild(panel);
  main.appendChild(el('div','hint','كل تعديل بيتحفظ في المتصفح لحد ما تدوس «حفظ ونشر».'));
  main.appendChild(el('div','hint','لإضافة صورة: ارفعها من الجهاز وهتتحفظ على الموقع فورًا.'));
  main.appendChild(el('div','hint','')).style.height='70px';
}
let timer=null, pending=false;
function dirty(){ pending=true; setStatus('فيه تعديلات مش منشورة'); document.getElementById('save').disabled=false; }
function setStatus(t){ document.getElementById('st').textContent = t; }
document.getElementById('save').onclick = async () => {
  const btn=document.getElementById('save'); btn.disabled=true; setStatus('بنحفظ...');
  const r = await fetch('/admin/api/site',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(SITE)});
  if(r.ok){ pending=false; setStatus('اتحفظ واتنشر ✓'); } else { setStatus('فشل الحفظ'); btn.disabled=false; }
};
render();
</script></body></html>`;
}
