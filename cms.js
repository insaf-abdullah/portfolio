/* cms.js — schema + renderer + editor for the portfolio CMS */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T = (v, lang) => { if (v == null) return ''; if (typeof v === 'string') return v; return v[lang] || v.ar || v.en || ''; };

export const SCHEMA = [
  { id: 'theme', label: 'الثيم', fields: [{ k: 'theme', l: 'الثيم الافتراضي للموقع', t: 'theme' }] },
  { id: 'nav', label: 'النافيجيشن', fields: [
    { k: 'brand', l: 'الاسم في الشريط', t: 't' },
    { k: 'links', l: 'الروابط', t: 'items', item: [{ k: 'label', l: 'النص' }, { k: 'href', l: 'اللينك', t: 'url' }] }
  ]},
  { id: 'hero', label: 'الغلاف', fields: [
    { k: 'image', l: 'الصورة', t: 'img' },
    { k: 'name', l: 'الاسم', t: 't' },
    { k: 'role', l: 'سطر التخصص', t: 't' },
    { k: 'phrases', l: 'العبارات المتحركة (٥–٦)', t: 'items', item: [{ k: 'text', l: 'العبارة' }] },
    { k: 'btn1', l: 'الزر الأول', t: 'btn' },
    { k: 'btn2', l: 'الزر الثاني', t: 'btn' }
  ]},
  { id: 'intro', label: 'البلوك العلوي', fields: [
    { k: 'name', l: 'الاسم', t: 't' },
    { k: 'role', l: 'التخصص', t: 't' },
    { k: 'hook', l: 'سطر الهوك', t: 't' },
    { k: 'brandsLabel', l: 'عنوان شريط البراندات', t: 't' },
    { k: 'brands', l: 'أسماء البراندات', t: 'items', item: [{ k: 'text', l: 'الاسم' }] },
    { k: 'bio', l: 'النبذة', t: 'ta' }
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
    { k: 'items', l: 'الكروت', t: 'items', item: [{ k: 'icon', l: 'الأيقونة (إيموجي أو اتركها فاضية)' }, { k: 'title', l: 'العنوان' }, { k: 'desc', l: 'الوصف', t: 'ta' }] }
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
      { k: 'body', l: 'نص الصفحة الداخلية', t: 'ta' }, { k: 'moreUrl', l: 'لينك «شوف المزيد»', t: 'url' },
      { k: 'style', l: 'شكل الكارت (image أو icon)', t: 't' }
    ]}
  ]},
  { id: 'booklets', label: 'كراسات', fields: [
    { k: 'title', l: 'عنوان القسم', t: 't' },
    { k: 'subtitle', l: 'السطر التوضيحي', t: 't' },
    { k: 'items', l: 'الكراسات', t: 'items', item: [
      { k: 'icon', l: 'الأيقونة (إيموجي)' }, { k: 'title', l: 'العنوان' },
      { k: 'desc', l: 'الوصف' }, { k: 'url', l: 'لينك الملف', t: 'url' },
      { k: 'btnLabel', l: 'نص الزر' }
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
  const clients = [
    { image: '/img/a1.jpg', title: B('سَمَّع', 'Samme3'), subtitle: B('منصة شروح صوتية لطلاب الجامعات · عربي', 'Audio study platform for university students · Arabic'), period: B('نصوص منتج', 'Product copy'), body: B('كتبت نصوص المنتج كاملة: الواجهة، خطوات الطلب الأربعة، صفحة الأسعار، الأسئلة الشائعة، وسياسة تقييمات ترفض نشر أي رأي غير حقيقي. أصعب جزء كان الشرح الاقتصادي: العميل يدفع بعد ما يسمع العينة، فالنص لازم يبني الثقة قبل ما يطلب فلوس.', 'Wrote the full product copy: interface, the four ordering steps, pricing page, FAQ, and a review policy that refuses to publish any fake opinion.'), moreUrl: 'https://samme3.workers.dev', style: 'image' },
    { image: '/img/a2.jpg', title: B('محمولك', 'Mahmoolak'), subtitle: B('سوق لابتوبات للسودان ومصر · بنسختين لغويتين', 'Laptop marketplace for Sudan and Egypt · AR/EN'), period: B('نصوص منصة', 'Platform copy'), body: B('جناح للزبون وجناح للتاجر. كتبت نصوص البحث والفلاتر، دليل الشراء، مجلة السوق، ورسائل الثقة للمتاجر الموثقة. الجزء الأصعب كان الكلام مع تاجر ما بيدفعش حاجة في البداية: النص لازم يوضحله إنه بيكسب عملاء جادين مش زوار.', 'Customer and merchant sides: search and filters, buying guide, market magazine, and trust messages for verified stores.'), moreUrl: '', style: 'image' },
    { image: '/img/a3.jpg', title: B('Archi Desk', 'Archi Desk'), subtitle: B('نظام يومي لطلاب العمارة · عربي وإنجليزي', 'Daily system for architecture students · AR/EN'), period: B('نصوص واجهة', 'UI copy'), body: B('كل نصوص الواجهة العربية: التسميات، رسائل الفراغ، حالات الحفظ، والتنبيهات. الواجهة بتشتغل أوفلاين وبتخاطب طالب عمارة في نص ليلة تسليم، فكل جملة لازم تكون قصيرة وواضحة وما تستهلكش انتباهه.', 'All Arabic interface copy: labels, empty states, save states and alerts, for an offline app used at 3am before a deadline.'), moreUrl: '', style: 'image' },
    { image: '/img/a4.jpg', title: B('موجز الصناعة', 'Industry Brief'), subtitle: B('نشرة يومية عربية · تحرير ومراجعة مصادر', 'Daily Arabic newsletter · editing and source review'), period: B('تحرير يومي', 'Daily editing'), body: B('نشرة يومية بتغطي ٢٤ ساعة: ٢٨٦٧ كلمة، ١٠٧ مداخلة، ونسخة صوتية بأصوات مختلفة. كل بند مصنّف: مؤكد من المصدر الأول، أو تقرير صحفي، أو غير مؤكد. التصنيف ده هو اللي بيفرق بين نشرة بتتبني عليها قرارات ونشرة بتتناقل كلام.', 'A daily brief covering 24 hours: 2,867 words, 107 items, plus an audio edition. Every item is classified by source strength.'), moreUrl: '', style: 'image' }
  ];
  const samples = Array.from({ length: 10 }, (_, i) => ({
    image: '', title: B(`عنوان النموذج — مثال ${i + 1}`, `Sample title — example ${i + 1}`),
    subtitle: B('نموذج كتابة', 'Writing sample'), period: B('٢٠٢٤', '2024'),
    body: B('نص مؤقت للنموذج — استبدله بنصك من الداشبورد.', 'Placeholder sample text — replace it from the dashboard.'), moreUrl: '', style: 'icon'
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
      phrases: [
        { text: B('مقالات تسويقية', 'Marketing articles') },
        { text: B('نصوص منتجات وواجهات', 'Product & UI copy') },
        { text: B('إعلانات مدفوعة', 'Paid ads') },
        { text: B('استراتيجيات وسائل التواصل', 'Social media strategies') },
        { text: B('سكربتات صوت وفيديو', 'Audio & video scripts') },
        { text: B('محتوى مواقع وشركات', 'Website & company content') }
      ],
      btn1: btn('تواصل على واتساب', 'WhatsApp me', 'https://wa.me/249995166885'),
      btn2: btn('حمّل السيرة الذاتية', 'Download CV', '/cv')
    },
    intro: {
      name: B('إنصاف عبدالله', 'Insaf Abdullah'),
      role: B('كاتبة محتوى عربي وإنجليزي — محتوى تسويقي ومقالات', 'Arabic & English content writer — marketing content and articles'),
      hook: B('بكتب الكلام اللي بيخلّي الناس تشتري، وتثق، وترجع.', 'I write the words that make people buy, trust, and come back.'),
      brandsLabel: B('اشتغلت مع', 'Worked with'),
      brands: [
        { text: B('سَمَّع', 'Samme3') },
        { text: B('محمولك', 'Mahmoolak') },
        { text: B('Archi Desk', 'Archi Desk') },
        { text: B('موجز الصناعة', 'Industry Brief') }
      ],
      bio: B('بكتب نصوص منتجات وواجهات، مقالات، وإعلانات — عربي وإنجليزي. اشتغلت على نصوص منصات شغالة دلوقتي: سَمَّع، محمولك، وArchi Desk، وبكتب وأدير نشرة «موجز الصناعة» اليومية. طريقتي بسيطة: أفهم الجمهور والاعتراضات الأول، بعدها أكتب، وبعدها أراجع كل رقم ومصدر قبل التسليم.', 'I write product and UI copy, articles and ads in Arabic and English. I wrote the copy for live products (Samme3, Mahmoolak, Archi Desk) and write and edit the daily Industry Brief newsletter. My process: understand the audience and objections first, write second, then check every number and source before delivery.')
    },
    about: {
      image: '/img/ct.jpg',
      bio: B('كاتبة محتوى عربي وإنجليزي، أُدير صفحات، وأرد على العملاء. كتبت النصوص الكاملة لثلاثة منتجات رقمية تعمل الآن، وأدير قناة يوتيوب من البحث إلى تحليل الأرقام. أكتب ما يجعل الناس تشتري، وتثق، وترجع.', 'Arabic and English content writer, page manager and customer support. I wrote the full copy for three live digital products and run a YouTube channel end to end.'),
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
        { icon: '✳', title: B('نصوص المنتجات والواجهات', 'Product & UI copy'), desc: B('أزرار، رسائل، حالات فراغ، أسئلة شائعة، صفحة أسعار.', 'Buttons, messages, empty states, FAQ, pricing page.') },
        { icon: '✎', title: B('مقالات SEO وأدلة شراء', 'SEO articles & buying guides'), desc: B('هيكل عناوين، نية بحث، ومحتوى يفيد فعلًا قبل ما يبيع.', 'Heading structure, search intent, content that helps before it sells.') },
        { icon: '◈', title: B('محتوى السوشيال وإدارة الصفحات', 'Social content & page management'), desc: B('تقويم نشر، كابشنز، تفاعل، وردود، وتقرير شهري.', 'Publishing calendar, captions, replies and a monthly report.') },
        { icon: '✦', title: B('نصوص إعلانات مدفوعة', 'Paid ad copy'), desc: B('هوك، جسم، دعوة، وثلاث نسخ لكل زاوية.', 'Hook, body, CTA and three variants per angle.') },
        { icon: '✉', title: B('تسلسلات بريد', 'Email sequences'), desc: B('ترحيب، تنشيط، استرجاع سلة، وتذكير قبل الإغلاق.', 'Welcome, activation, cart recovery and closing reminders.') },
        { icon: '☎', title: B('خدمة العملاء ومركز المساعدة', 'Customer support & help center'), desc: B('مقالات مساعدة، ماكروز ردود، تصعيد، ونبرة صوت.', 'Help articles, reply macros, escalation and tone of voice.') },
        { icon: '◉', title: B('سكربتات صوت وفيديو', 'Audio & video scripts'), desc: B('حلقات تعليمية، شرح، وإعلان قصير، مكتوب ليُسمع.', 'Lessons, explainers and short ads, written to be heard.') },
        { icon: '⇄', title: B('ترجمة عربي ↔ إنجليزي', 'Arabic ↔ English translation'), desc: B('ترجمة مكتوبة للمحتوى العام والإعلامي، مع ضبط المصطلح.', 'Written translation for general and media content, with consistent terminology.') }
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
      visible: true,
      items: [
        { value: B('٣', '3'), label: B('منتجات حيّة كتبت نصوصها كاملة', 'Live products I wrote end to end') },
        { value: B('٤', '4'), label: B('أعمال حقيقية معروضة هنا', 'Real projects shown here') },
        { value: B('٥٢', '52'), label: B('نموذج ومشروع على مواصفات السوق', 'Spec samples and projects') }
      ]
    },
    work: {
      title: B('معرض الأعمال', 'Portfolio'),
      groups: [
        { title: B('أعمال حقيقية', 'Real work'), items: clients }
      ]
    },
    booklets: {
      title: B('كراسات', 'Workbooks'),
      subtitle: B('أدلة عملية من مكتبة كاتب المحتوى — كل كراس ملف PDF مفتوح.', 'Practical guides from the content writer library — each one is an open PDF.'),
      items: [
        { icon: '📚', title: B('أربعون أداة وقوالب لكاتب المحتوى', 'أربعون أداة وقوالب لكاتب المحتوى'), desc: B('أدوات وقوالب جاهزة للكتابة والتخطيط.', 'أدوات وقوالب جاهزة للكتابة والتخطيط.'), url: 'https://drive.google.com/file/d/1rh2GAw6fKWiCKG-ljM0f_8Q506BjaQAE/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '📖', title: B('ثلاثون كتابًا لكاتب المحتوى', 'ثلاثون كتابًا لكاتب المحتوى'), desc: B('قائمة كتب مختارة لكاتب المحتوى.', 'قائمة كتب مختارة لكاتب المحتوى.'), url: 'https://drive.google.com/file/d/1SKk_piSXKOlwio8et-UhEBH9_4OdMxxi/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '🎓', title: B('ثلاثون محاضرة وقناة لكاتب المحتوى', 'ثلاثون محاضرة وقناة لكاتب المحتوى'), desc: B('محاضرات وقنوات مرتّبة للتعلّم الذاتي.', 'محاضرات وقنوات مرتّبة للتعلّم الذاتي.'), url: 'https://drive.google.com/file/d/16upV_wp_8c6KuCkhlAhcwdcUXxc9YhYA/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '🧲', title: B('نظام صيد العملاء و٣٠ ليدًا محتملًا', 'نظام صيد العملاء و٣٠ ليدًا محتملًا'), desc: B('خطوات جذب العملاء وقائمة ليدات جاهزة.', 'خطوات جذب العملاء وقائمة ليدات جاهزة.'), url: 'https://drive.google.com/file/d/1sP73aU6jQTYZe62Y24ePzpf9qCfocm4Z/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '📦', title: B('تسليم العميل', 'تسليم العميل'), desc: B('طريقة التسليم والمراجعة والتسليم النهائي.', 'طريقة التسليم والمراجعة والتسليم النهائي.'), url: 'https://drive.google.com/file/d/17B8O5CjKObRah_nWLUUD9Uwc9aN7VUDe/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '🗓', title: B('نظام إدارة المحتوى', 'نظام إدارة المحتوى'), desc: B('تنظيم المحتوى والتقويم عبر المنصات.', 'تنظيم المحتوى والتقويم عبر المنصات.'), url: 'https://drive.google.com/file/d/1K2bRbrvHJZcuSE8ljdbybGH8az0cNzQw/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '🧩', title: B('مكتبة الخُطاف', 'مكتبة الخُطاف'), desc: B('خطّافات افتتاحية جاهزة للاستخدام.', 'خطّافات افتتاحية جاهزة للاستخدام.'), url: 'https://drive.google.com/file/d/1u2ATx7shq-WMrNIvrMs8Qtjw_QVhfUer/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '💸', title: B('التسعير والبيع', 'التسعير والبيع'), desc: B('كيف تسعّر شغلك وتتكلم عن السعر.', 'كيف تسعّر شغلك وتتكلم عن السعر.'), url: 'https://drive.google.com/file/d/1aIb-A5WMRwN1zvyN_OZjv5ermi7bT08O/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '🪝', title: B('مكتبة الهوكس', 'مكتبة الهوكس'), desc: B('هوكات جاهزة لكل نوع محتوى.', 'هوكات جاهزة لكل نوع محتوى.'), url: 'https://drive.google.com/file/d/18-jiP04tL-17tvZRJ2GSBsoTtspOLodT/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '✍', title: B('الكتابة للعملاء', 'الكتابة للعملاء'), desc: B('أسلوب الكتابة للعميل ونبرة الصوت.', 'أسلوب الكتابة للعميل ونبرة الصوت.'), url: 'https://drive.google.com/file/d/1kwNdrRpTF17dJqUrukJDHcyPRSSySIq4/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '🧭', title: B('الاستراتيجية والتخطيط', 'الاستراتيجية والتخطيط'), desc: B('تخطيط المحتوى وربطه بالهدف.', 'تخطيط المحتوى وربطه بالهدف.'), url: 'https://drive.google.com/file/d/1ps0zqeihlZXFBuOqxst4IKb6p1lC_U65/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '🗂', title: B('تقويم المحتوى الجاهز', 'تقويم المحتوى الجاهز'), desc: B('تقويم نشر جاهز للتعديل.', 'تقويم نشر جاهز للتعديل.'), url: 'https://drive.google.com/file/d/1KJhWZW33dMBG8DOLL8a47N2LVALva__W/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '📊', title: B('القياس والتقرير', 'القياس والتقرير'), desc: B('قياس النتائج وكتابة تقرير شهري.', 'قياس النتائج وكتابة تقرير شهري.'), url: 'https://drive.google.com/file/d/15onFqbis2zHJMoW255DKt7kGOSi0p2PW/view', btnLabel: B('افتح الكراس', 'Open the workbook') },
        { icon: '🎁', title: B('مكتبة الكورسات المجانية', 'Free courses library'), desc: B('مكتبة كورسات مجانية على Notion.', 'A free courses library on Notion.'), url: 'https://app.notion.com/p/Free-Courses-Library-4315d8b501d0818b899fd5afa54639c6', btnLabel: B('افتح المكتبة', 'Open the library') }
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


/* ---------- themes ---------- */
const PAT = {
  zaha: "radial-gradient(120% 90% at 20% 10%, rgba(255,255,255,.85), rgba(255,255,255,0) 60%), url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='320' viewBox='0 0 320 320'%3E%3Cg fill='none' stroke='%23171512' stroke-opacity='0.11' stroke-width='1.1'%3E%3Cpath d='M-20 260 C60 170 120 300 200 210 S300 90 340 60'/%3E%3Cpath d='M-20 290 C60 200 120 330 200 240 S300 120 340 90'/%3E%3Cpath d='M-20 320 C60 230 120 360 200 270 S300 150 340 120'/%3E%3Cpath d='M-20 230 C60 140 120 270 200 180 S300 60 340 30'/%3E%3Cpath d='M-20 200 C60 110 120 240 200 150 S300 30 340 0'/%3E%3C/g%3E%3C/svg%3E\")",
  big: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'%3E%3Cg%3E%3Crect x='0' y='0' width='96' height='150' fill='%23111111' fill-opacity='0.05'/%3E%3Crect x='104' y='40' width='54' height='54' fill='%23111111' fill-opacity='0.11'/%3E%3Crect x='166' y='0' width='74' height='104' fill='%23111111' fill-opacity='0.03'/%3E%3Crect x='120' y='110' width='120' height='34' fill='%23111111' fill-opacity='0.08'/%3E%3Crect x='0' y='162' width='60' height='78' fill='%23111111' fill-opacity='0.09'/%3E%3C/g%3E%3C/svg%3E\")",
  lattice: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260'%3E%3Cg fill='none' stroke='%23171512' stroke-opacity='0.09' stroke-width='1'%3E%3Cpath d='M0 80 Q65 20 130 80 T260 80'/%3E%3Cpath d='M0 140 Q65 200 130 140 T260 140'/%3E%3Cpath d='M0 200 Q65 260 130 200 T260 200'/%3E%3Cpath d='M80 0 Q20 65 80 130 T80 260'/%3E%3Cpath d='M160 0 Q220 65 160 130 T160 260'/%3E%3C/g%3E%3C/svg%3E\")",
  spring: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'%3E%3Cg fill='none' stroke='%23B98080' stroke-opacity='0.16' stroke-width='1'%3E%3Ccircle cx='30' cy='30' r='22'/%3E%3Ccircle cx='110' cy='96' r='30'/%3E%3C/g%3E%3C/svg%3E\")",
  summer: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cg stroke='%23B9924F' stroke-opacity='0.14' stroke-width='1'%3E%3Cpath d='M0 20h160M0 64h160M0 108h160M0 152h160'/%3E%3C/g%3E%3C/svg%3E\")",
  autumn: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'%3E%3Cg stroke='%23996A45' stroke-opacity='0.13' stroke-width='1'%3E%3Cpath d='M0 0l150 150M0 75l150 150M75 0l150 150M-75 0l150 150'/%3E%3C/g%3E%3C/svg%3E\")",
  winter: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Cg stroke='%237C8B96' stroke-opacity='0.16' stroke-width='0.8'%3E%3Cpath d='M-30 50L230 -10M-30 120L230 60M-30 190L230 130'/%3E%3C/g%3E%3Cg fill='%237C8B96' fill-opacity='0.14'%3E%3Ccircle cx='40' cy='80' r='1.6'/%3E%3Ccircle cx='150' cy='35' r='1.2'/%3E%3Ccircle cx='110' cy='165' r='1.4'/%3E%3Ccircle cx='180' cy='110' r='1'/%3E%3C/g%3E%3C/svg%3E\")"
};


export const THEMES = {
  sky: { label: { ar: 'أزرق فاتح — الافتراضي', en: 'Light blue — default' }, note: { ar: 'خلفية أزرق فاتح، عناوين أسود وأخضر ووردي، وأزرار بألوان صافية', en: 'Light blue background, black/green/pink headings, saturated buttons' }, icon: '◍',
    vars: { '--ink': '#0D1218', '--paper': '#DDEFFC', '--muted': '#3F5566', '--wash': '#C6E1F5', '--line': '#0D1218', '--cardbg': '#FFFFFF', '--shadow': '0 10px 26px -20px rgba(13,18,24,.45)', '--heroov': 'linear-gradient(180deg,rgba(8,20,32,.34),rgba(8,18,28,.60))', '--pattern': 'none', '--psize': 'auto', '--c-green': '#0E9F45', '--c-pink': '#E02E6E', '--c-sky': '#1E9BE0', '--c-yellow': '#E9A800' } },
  zaha: { label: { ar: 'زها حديد — بارامتري', en: 'Zaha Hadid — parametric' }, note: { ar: 'منحنيات سايلة وخطوط كنتور وتدرّج ناعم يعطي إحساس مجسّم', en: 'Flowing curves, contour lines, soft modelling gradient' }, icon: '◠',
    vars: { '--ink': '#171512', '--paper': '#FFFDFA', '--muted': '#8A8580', '--wash': '#EFEAE1', '--line': '#171512', '--cardbg': '#FFFFFF', '--shadow': '0 24px 48px -36px rgba(23,21,18,.6)', '--heroov': 'linear-gradient(180deg,rgba(0,0,0,.24),rgba(0,0,0,.56))', '--pattern': PAT.zaha, '--psize': '320px 320px' } },
  big: { label: { ar: 'بياركه / BIG — جرافيك جسور', en: 'Bjarke / BIG — bold graphic' }, note: { ar: 'كتل متراكبة ومسطّحات diagrammatic بتباين عالي وظل حاد', en: 'Overlapping blocks, diagrammatic planes, high contrast, hard shadows' }, icon: '▛',
    vars: { '--ink': '#0E0E0E', '--paper': '#FBFBF9', '--muted': '#7E7C78', '--wash': '#E8E7E3', '--line': '#0E0E0E', '--cardbg': '#FFFFFF', '--shadow': '6px 6px 0 rgba(14,14,14,.10)', '--heroov': 'linear-gradient(180deg,rgba(0,0,0,.36),rgba(0,0,0,.62))', '--pattern': PAT.big, '--psize': '240px 240px' } },
  lattice: { label: { ar: 'بروتوبلاستيك — لاتيس مولّد', en: 'Protoplastic — generated lattice' }, note: { ar: 'شبكة منحنية مولّدة، لا خطوط مستقيمة', en: 'A generated curved lattice, no straight grid' }, icon: '⌗',
    vars: { '--ink': '#15130F', '--paper': '#FCFBF8', '--muted': '#88837B', '--wash': '#ECE9E2', '--line': '#15130F', '--cardbg': '#FFFFFF', '--shadow': '0 18px 40px -32px rgba(21,19,15,.55)', '--heroov': 'linear-gradient(180deg,rgba(0,0,0,.28),rgba(0,0,0,.58))', '--pattern': PAT.lattice, '--psize': '260px 260px' } },
  winter: { label: { ar: 'شتاء', en: 'Winter' }, note: { ar: 'أزرق رمادي وفضي وأبيض ثلجي، خطوط رفيعة ورشّات ندى — بلا أخضر', en: 'Blue-grey, silver and snow white, thin lines and frost specks — no green' }, icon: '❄',
    vars: { '--ink': '#131A20', '--paper': '#F7F9FB', '--muted': '#7C8B96', '--wash': '#E4EBF0', '--line': '#131A20', '--cardbg': '#FFFFFF', '--shadow': '0 16px 36px -30px rgba(19,26,32,.45)', '--heroov': 'linear-gradient(180deg,rgba(20,30,40,.30),rgba(15,22,30,.58))', '--pattern': PAT.winter, '--psize': '200px 200px' } },
  spring: { label: { ar: 'ربيع', en: 'Spring' }, note: { ar: 'وردي فاتح وعاجي وترابي فاتح — بلا أخضر', en: 'Light rose, ivory and light earth — no green' }, icon: '❀',
    vars: { '--ink': '#241B1B', '--paper': '#FFF9F6', '--muted': '#A08A8A', '--wash': '#F6E7E4', '--line': '#241B1B', '--cardbg': '#FFFDFC', '--shadow': '0 12px 30px -24px rgba(120,80,80,.5)', '--heroov': 'linear-gradient(180deg,rgba(60,30,30,.22),rgba(50,25,25,.52))', '--pattern': PAT.spring, '--psize': '140px 140px' } },
  summer: { label: { ar: 'صيف', en: 'Summer' }, note: { ar: 'رملي دافي وخطوط شمس أفقية', en: 'Warm sand with horizontal sun lines' }, icon: '☀',
    vars: { '--ink': '#1E1A14', '--paper': '#FFFBF3', '--muted': '#A18F73', '--wash': '#F7EDDA', '--line': '#1E1A14', '--cardbg': '#FFFEFB', '--shadow': '0 10px 26px -22px rgba(150,120,60,.55)', '--heroov': 'linear-gradient(180deg,rgba(70,50,10,.20),rgba(40,28,6,.50))', '--pattern': PAT.summer, '--psize': '160px 160px' } },
  autumn: { label: { ar: 'خريف', en: 'Autumn' }, note: { ar: 'طيني وكراميل بخطوط قطرية', en: 'Terracotta and caramel with diagonal lines' }, icon: '❧',
    vars: { '--ink': '#221A14', '--paper': '#FDF8F3', '--muted': '#9C8570', '--wash': '#F0E2D3', '--line': '#221A14', '--cardbg': '#FFFCF8', '--shadow': '0 14px 32px -26px rgba(120,80,40,.55)', '--heroov': 'linear-gradient(180deg,rgba(60,35,15,.24),rgba(45,25,10,.55))', '--pattern': PAT.autumn, '--psize': '150px 150px' } }
};

function themeCSS() {
  return Object.keys(THEMES).map(k => {
    const v = THEMES[k].vars;
    return `html[data-theme="${k}"]{` + Object.keys(v).map(x => `${x}:${v[x]}`).join(';') + `}`;
  }).join('\n');
}

const CSS = `
:root{--ink:#111;--muted:#8A8580;--wash:#EDEAE4;--paper:#fff;--gut:clamp(20px,5vw,64px)}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--paper);background-image:var(--pattern);background-size:var(--psize);color:var(--ink);font-family:"Noto Naskh Arabic","Cairo",serif;font-size:22.5px;line-height:2}
h1,h2,h3,h4{font-family:"Noto Naskh Arabic","Cairo",serif}
h1,h2,h3{font-weight:700;line-height:1.3}
.h-a{color:var(--c-green)} .h-b{color:var(--c-pink)} .h-c{color:var(--ink)}
a{color:inherit;text-decoration:none}
img{display:block;width:100%;height:100%;object-fit:cover}
.wrap{max-width:1000px;margin:0 auto;padding:0 var(--gut)}
header.top{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--wash)}
.topin{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:14px 0}
.brand{font-family:"Noto Naskh Arabic",serif;font-weight:700;font-size:22px}
nav.main{display:flex;gap:18px;font-size:13px;flex-wrap:wrap}
nav.main a{color:#333;border-bottom:1px solid transparent;padding-bottom:2px}
nav.main a:hover{color:var(--c-pink);border-color:var(--c-pink)}
.lang{font-family:"Space Mono",monospace;font-size:11px;border:1px solid var(--ink);padding:4px 9px;letter-spacing:.08em}
.hero{position:relative;height:min(72vh,640px);background:var(--wash);overflow:hidden}
.hero .ov{position:absolute;inset:0;background:var(--heroov)}
.hero .in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;padding:0 20px}
.hero h1{font-size:clamp(52px,7vw,96px);letter-spacing:-.01em;color:#fff}
.hero .role{font-size:clamp(22px,2.8vw,36px);margin-top:6px;font-weight:700;color:#fff}
.hero .types{font-size:clamp(19px,2.2vw,28px);margin-top:12px;max-width:60ch;opacity:.96;color:#fff}
.hero .btns{display:flex;gap:12px;margin-top:22px;flex-wrap:wrap;justify-content:center}
.btn{display:inline-block;font-size:16.5px;font-weight:700;padding:12px 26px;border:2px solid var(--ink);transition:.2s;cursor:pointer;background:var(--cardbg);color:var(--ink)}
.btn.solid{background:var(--c-green);border-color:var(--c-green);color:#fff}
.btn.solid:hover{filter:brightness(.92)}
.btn.onimg{background:var(--c-green);border-color:var(--c-green);color:#fff}
.btn.onimg.out{background:#fff;border-color:var(--c-pink);color:var(--c-pink)}
.btn:hover{opacity:.88}
section.sec{padding:clamp(88px,11vw,150px) 0}
.sechead{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid var(--line);padding-bottom:10px;margin-bottom:clamp(20px,3vw,34px)}
.sechead h2{font-size:clamp(30px,3.6vw,48px);position:relative;padding-bottom:10px}
.sechead h2:after{content:"";position:absolute;inset-inline-start:0;bottom:0;width:70px;height:6px;border-radius:3px;background:var(--c-pink)}
.sechead .h-a:after{background:var(--c-green)}
.sechead .h-c:after{background:var(--c-ink,var(--ink))}
.sechead .n{font-family:"Space Mono",monospace;font-size:11px;color:var(--muted);direction:ltr}
.about{display:grid;grid-template-columns:.85fr 1.15fr;gap:clamp(20px,4vw,56px)}
.about .ph{aspect-ratio:4/5;background:var(--wash);overflow:hidden}
p.bio{font-size:17px;line-height:2;color:#22303B}
.dl{display:grid;grid-template-columns:auto 1fr;gap:10px 18px;margin-top:20px;font-size:17px}
.dl dt{font-family:"Space Mono",monospace;font-size:10.5px;color:var(--muted);padding-top:4px}
.offer{margin-top:clamp(24px,3vw,36px)}
.offer h3{font-family:"Space Mono",monospace;font-size:11px;letter-spacing:.12em;color:var(--muted);border-bottom:1px solid var(--ink);padding-bottom:8px}
.offer ul{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:0 clamp(16px,3vw,34px)}
.offer li{border-bottom:1px solid var(--wash);padding:12px 0;font-size:17px}
.offer li span{display:block;font-size:15px;color:#33475A;margin-top:3px;line-height:1.8}
.cards3{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2.2vw,26px)}
.card{border-top:2px solid var(--ink);padding-top:14px}
.card h3{font-size:clamp(19px,2vw,25px)}
.card p{font-size:16.5px;line-height:1.95;color:#22303B;margin-top:8px}
.pkgs{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(12px,1.8vw,20px)}
.pkg{border:1px solid var(--wash);padding:clamp(16px,1.8vw,24px);display:flex;flex-direction:column;background:var(--cardbg)}
.pkg h3{font-size:clamp(17px,1.7vw,21px)}
.pkg ul{list-style:none;margin:12px 0 18px;flex:1}
.pkg li{font-size:15.5px;color:#22303B;padding:6px 0;border-bottom:1px solid var(--wash);display:flex;gap:8px}
.pkg li:before{content:"—";color:var(--muted)}
.pkg .btn{width:100%;text-align:center;font-size:15px;padding:11px 0;background:var(--c-yellow);border-color:var(--c-yellow);color:#141414}
.steps{display:grid;grid-template-columns:repeat(5,1fr);gap:clamp(10px,1.6vw,18px)}
.step{border-top:1px solid var(--wash);padding-top:12px}
.step .n{font-family:"Space Mono",monospace;font-size:11px;color:var(--muted);direction:ltr}
.step h3{font-size:clamp(15px,1.5vw,19px);margin-top:4px}
.step p{font-size:15px;color:#22303B;margin-top:6px}
.counters{display:block;background:linear-gradient(rgba(9,20,30,.72),rgba(9,20,30,.72)),url('/img/a9.jpg') center/cover no-repeat;color:#fff;padding:clamp(34px,4.4vw,60px) 0}
.morelink{display:inline-block;margin-top:26px;font-weight:700;font-size:19px;color:var(--c-sky);border-bottom:2px solid var(--c-sky);padding-bottom:2px}
.idx{border-top:none}
.idx a{display:flex;align-items:baseline;gap:clamp(14px,2vw,30px);padding:clamp(16px,2.2vw,28px) 0;border-bottom:1px solid var(--line);text-decoration:none;transition:padding .25s,background .25s}
.idx a:hover{padding-inline-start:16px}
.idx .n{font-family:"Space Mono",monospace;font-size:13px;color:var(--muted);min-width:36px}
.idx h3{font-family:"Noto Naskh Arabic",serif;font-size:clamp(30px,3.8vw,52px);line-height:1.15;flex:1;color:var(--ink)}
.idx .go{font-size:clamp(20px,2vw,28px);color:var(--c-pink)}
.svclist{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2.2vw,26px)}
.svcrow{display:block;background:var(--cardbg);border-radius:16px;box-shadow:0 12px 34px -22px rgba(13,18,24,.45);padding:clamp(20px,2.6vw,30px);border:none}
.svcrow .no{display:none}
.svcrow h3{font-family:"Noto Naskh Arabic",serif;font-size:clamp(22px,2.4vw,30px);line-height:1.3;display:flex;align-items:center;gap:12px}
.svcrow h3:before{content:"✳";display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:50%;background:var(--c-sky);color:#fff;font-size:20px;flex:0 0 auto}
.svcrow:nth-child(3n+2) h3:before{background:var(--c-green)}
.svcrow:nth-child(3n) h3:before{background:var(--c-pink)}
.svcrow p{font-size:17px;color:var(--muted);margin-top:10px;line-height:1.85}
.wglabel{font-family:"Space Mono",monospace;font-size:12.5px;letter-spacing:.16em;color:var(--muted);margin:clamp(26px,3vw,44px) 0 10px;text-transform:uppercase}
.wlist{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2.2vw,26px)}
.wrow{display:block;background:var(--cardbg);border-radius:16px;box-shadow:0 12px 34px -22px rgba(13,18,24,.45);overflow:hidden;text-decoration:none;transition:transform .25s}
.wrow:hover{transform:translateY(-4px)}
.wrow .ph{aspect-ratio:4/3;overflow:hidden;background:var(--wash);display:flex;align-items:center;justify-content:center}
.wrow .ph img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s}
.wrow:hover .ph img{transform:scale(1.04)}
.wrow .noimg{font-family:"Noto Naskh Arabic",serif;font-size:44px;color:var(--c-green)}
.wrow .tx{position:relative;padding:clamp(16px,2vw,22px)}
.wrow .no{font-family:"Space Mono",monospace;font-size:12.5px;color:var(--muted)}
.wrow h4{font-family:"Noto Naskh Arabic",serif;font-size:clamp(24px,2.7vw,36px);line-height:1.25;margin-top:6px}
.wrow .sub{font-size:17px;color:var(--muted);margin-top:8px}
.wrow .per{font-family:"Space Mono",monospace;font-size:12px;color:var(--muted);margin-top:12px}
.wrow .arw{display:none}
.certlist{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2.2vw,26px)}
.crow{display:block;background:var(--cardbg);border-radius:16px;box-shadow:0 12px 34px -22px rgba(13,18,24,.45);padding:clamp(18px,2.2vw,26px);border:none}
.crow .no{display:none}
.crow h4{font-family:"Noto Naskh Arabic",serif;font-size:clamp(21px,2.2vw,28px)}
.introbox{background:var(--cardbg);border-radius:18px;box-shadow:0 18px 50px -34px rgba(13,18,24,.55);padding:clamp(24px,3.4vw,44px);max-width:900px;margin:0 auto}
.introbox .iname{font-family:"Noto Naskh Arabic",serif;font-size:clamp(30px,3.4vw,44px);font-weight:700;color:var(--c-green)}
.introbox .irole{font-size:clamp(16px,1.7vw,20px);color:var(--ink);margin-top:6px}
.introbox .ihook{font-family:"Noto Naskh Arabic",serif;font-size:clamp(22px,2.6vw,34px);line-height:1.5;color:var(--c-pink);margin-top:18px}
.introbox .ibrands{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:22px;padding:14px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.introbox .ilabel{font-size:13px;color:var(--muted)}
.introbox .ibrand{font-family:"Noto Naskh Arabic",serif;font-weight:700;font-size:17px;background:var(--paper);border:2px solid var(--ink);border-radius:999px;padding:4px 14px}
.introbox .ibio{font-size:18px;line-height:2;color:var(--ink);margin-top:20px}
.bklist{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2.2vw,26px)}
.bk{background:var(--cardbg);border-radius:16px;box-shadow:0 12px 34px -22px rgba(13,18,24,.45);padding:clamp(20px,2.6vw,30px);display:flex;flex-direction:column;gap:10px}
.bk .ic{width:52px;height:52px;border-radius:50%;background:var(--c-yellow);display:flex;align-items:center;justify-content:center;font-size:24px}
.bk:nth-child(3n+2) .ic{background:var(--c-sky)}
.bk:nth-child(3n) .ic{background:var(--c-green)}
.bk h3{font-family:"Noto Naskh Arabic",serif;font-size:clamp(20px,2.2vw,27px);line-height:1.3}
.bk p{font-size:16px;color:var(--muted);line-height:1.8;flex:1}
.bk .btn{margin-top:6px;text-align:center}
.rv{opacity:1;transform:none}
.pagehead{padding:clamp(56px,7vw,100px) 0 clamp(6px,1.4vw,16px)}
.pagehead .wrap{display:flex;justify-content:space-between;align-items:baseline;gap:20px;flex-wrap:wrap}
.pagehead h1{font-size:clamp(38px,5.2vw,70px)}
.pagehead .back{font-weight:700;color:var(--c-sky);border-bottom:2px solid var(--c-sky);font-size:17px;text-decoration:none}
@media(max-width:820px){.svclist,.wlist,.certlist,.bklist{grid-template-columns:1fr}}
.counters .row{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;text-align:center}
.counters .v{font-family:"Noto Naskh Arabic",serif;font-size:clamp(28px,3.4vw,44px)}
.counters .l{font-size:13px;opacity:.75;margin-top:2px}
.wgroup{margin-bottom:clamp(28px,4vw,48px)}
.wgroup h3{font-family:"Space Mono",monospace;font-size:11.5px;letter-spacing:.12em;color:var(--muted);border-bottom:1px solid var(--wash);padding-bottom:8px;margin-bottom:16px}
.wgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(14px,2.2vw,26px)}
.wcard{border:1px solid var(--wash);background:var(--cardbg);display:block;transition:.2s;box-shadow:var(--shadow)}
.wcard:hover{border-color:var(--ink)}
.wcard .ph{aspect-ratio:3/2;background:var(--wash);overflow:hidden}
.wcard .bd{padding:14px}
.wcard h4{font-family:"Noto Naskh Arabic",serif;font-size:22px;line-height:1.5}
.wcard .sub{font-size:12px;color:var(--muted);margin-top:2px}
.wcard .per{font-family:"Space Mono",monospace;font-size:10.5px;color:var(--muted);direction:ltr;margin-top:6px}
.wcard.icon .ph{display:none}
.wcard.icon .bd{display:flex;gap:12px;align-items:flex-start;padding:18px}
.wcard.icon .plus{flex:none;width:30px;height:30px;border:1px solid var(--ink);border-radius:50%;display:grid;place-items:center;font-size:15px;line-height:1}
.certs{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(12px,1.8vw,20px)}
.cert{border:1px solid var(--wash);padding:18px;background:var(--cardbg);display:flex;flex-direction:column;gap:6px}
.cert .badge{width:26px;height:26px;border:1px solid var(--muted);border-radius:50%;display:grid;place-items:center;font-size:12px;color:var(--muted)}
.cert h4{font-family:"Noto Naskh Arabic",serif;font-size:18px;line-height:1.45}
.cert .iss{font-size:14.5px;color:#22303B}
.cert .dt{font-family:"Space Mono",monospace;font-size:10.5px;color:var(--muted);direction:ltr}
.cert a{margin-top:auto;font-size:12px;border-bottom:1px solid var(--ink);align-self:flex-start;padding-bottom:2px}
.contact{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(20px,4vw,52px);align-items:center}
.contact .big{font-family:"Noto Naskh Arabic",serif;font-size:clamp(24px,3.2vw,40px);line-height:1.4}
.contact .btns{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px}
.contact .meta{font-size:13px;color:var(--muted);margin-top:16px;display:flex;gap:16px;flex-wrap:wrap}
.contact .ph{aspect-ratio:3/2;background:var(--wash);overflow:hidden}
footer{border-top:1px solid var(--line);padding:26px 0 30px;font-size:12.5px;color:var(--muted);display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
footer .fwa{font-family:"Space Mono",monospace;font-size:11.5px;color:var(--ink)}
.footgap{height:clamp(20px,3vw,44px)}
.subbtns{display:flex;gap:18px;align-items:baseline;margin:-10px 0 18px;font-size:12.5px}
.subbtns a{border-bottom:2px solid var(--c-sky);padding-bottom:2px;color:var(--c-sky);font-weight:700}
.subbtns .off{color:var(--muted);border-bottom:1px dashed var(--muted);padding-bottom:2px}
p.bio{font-size:15px;line-height:2;color:#333;margin-top:clamp(18px,2.4vw,28px);max-width:78ch}

html{scroll-behavior:smooth}
section.sec{scroll-margin-top:82px}
nav.main a.on{color:var(--c-green);border-color:var(--c-green);font-weight:700}
.hero .typed{display:inline-block;border-bottom:2px solid rgba(255,255,255,.65);padding-bottom:2px;min-height:1.35em}
.caret{display:inline-block;width:2px;height:.95em;background:#fff;margin-inline-start:3px;vertical-align:-1px;animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion: reduce){.caret{animation:none}html{scroll-behavior:auto}}
.wcard{box-shadow:0 1px 2px rgba(0,0,0,.05);transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}
.wcard:hover{transform:translateY(-2px);box-shadow:0 14px 28px -18px rgba(0,0,0,.5);border-color:var(--ink)}
.card{transition:border-color .18s ease}
.card:hover{border-color:var(--ink)}
.card:hover h3{text-decoration:underline;text-underline-offset:4px}
.svcicon{width:34px;height:34px;border:1px solid var(--ink);border-radius:50%;display:grid;place-items:center;font-size:15px;margin-bottom:10px}
.pkg{transition:box-shadow .18s ease,border-color .18s ease}
.pkg:hover{box-shadow:0 14px 28px -20px rgba(0,0,0,.45);border-color:var(--ink)}
.cert{transition:border-color .18s ease}
.cert:hover{border-color:var(--ink)}
.cert a.verify{border:2px solid var(--c-sky);color:var(--c-sky);font-weight:700;padding:6px 12px;font-size:13px;align-self:flex-start;margin-top:8px}
.contact .btn{min-width:150px;text-align:center}
.contact .btn.off{opacity:.45;cursor:not-allowed}
.counters .cv{font-variant-numeric:tabular-nums}
.wdetail{max-width:74ch;padding:clamp(24px,4vw,52px) 0 clamp(48px,7vw,90px)}
.wdetail .kick{font-family:"Space Mono",monospace;font-size:11px;color:var(--muted);letter-spacing:.08em}
.wdetail h1{font-size:clamp(28px,4.2vw,52px);margin-top:8px}
.wdetail .hero-ph{aspect-ratio:16/9;background:var(--wash);overflow:hidden;margin:clamp(16px,2.4vw,28px) 0}
.wdetail p{font-size:16.5px;line-height:2;margin-bottom:16px;color:#1c1c1c}
.wdetail .back{display:inline-block;margin-top:26px;font-family:"Space Mono",monospace;font-size:11px;border-bottom:1px solid var(--ink);padding-bottom:2px}
html[data-theme]{--line:#111;--cardbg:#fff;--shadow:none;--heroov:linear-gradient(180deg,rgba(0,0,0,.28),rgba(0,0,0,.52));--pattern:none;--psize:auto;--c-green:#16A34A;--c-pink:#E23E7A;--c-sky:#2EA8E6;--c-yellow:#F2B705}
${themeCSS()}
.themebar{position:fixed;bottom:16px;inset-inline-start:16px;z-index:40;display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.92);border:1px solid var(--wash);border-radius:999px;padding:6px 10px;box-shadow:0 8px 24px -18px rgba(0,0,0,.5)}
.themebar button{width:24px;height:24px;border-radius:50%;border:1px solid var(--wash);background:#fff;font-size:12px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0}
.themebar button.on{border-color:var(--ink);box-shadow:0 0 0 2px rgba(0,0,0,.06)}
.themebar .lbl{font-size:10.5px;color:var(--muted);font-family:"Space Mono",monospace;margin-inline-end:4px}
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

export function renderSite(site, lang = 'ar', opts = {}) {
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
  const page = opts.page || 'home';
  const LIM = opts.all ? 1e6 : (opts.limit || 6);
  const P = k => (L === 'en' ? '/en/' : '/') + k;
  const ALLURL = P('all');
  const TX = (ar, en) => (L === 'en' ? en : ar);

  const groups = (work.groups || []).map((g, gi) => `<div class="wgroup"><h3 class="wglabel">${t(g.title)}</h3>
<div class="wlist">${(g.items || []).slice(0, LIM).map((it, ii) => `<a class="wrow rv" href="/w/${gi}-${ii}">
<div class="ph">${it.image ? `<img src="${esc(it.image)}" alt="" decoding="async">` : `<span class="noimg">+</span>`}</div>
<div class="tx"><span class="no">${String(ii + 1).padStart(2, '0')}</span><h4>${t(it.title)}</h4><div class="sub">${t(it.subtitle)}</div><div class="per">${t(it.period)}</div><span class="arw">←</span></div>
</a>`).join('')}</div>${(g.items || []).length > LIM ? `<a class="morelink" href="${ALLURL}#work">${TX('شوف الكل', 'See all')} (${(g.items || []).length})</a>` : ''}</div>`).join('');

  const intro = site.intro || {};
  const secIntro = `<div class="wrap"><section class="sec" id="intro">
<div class="introbox">
<span class="iname">${t(intro.name)}</span>
<div class="irole">${t(intro.role)}</div>
<p class="ihook">${t(intro.hook)}</p>
<div class="ibrands"><span class="ilabel">${t(intro.brandsLabel)}</span>${(intro.brands || []).map(b => `<span class="ibrand">${t(b.text)}</span>`).join('')}</div>
<p class="ibio">${t(intro.bio)}</p>
</div>
</section></div>`;

  const isPH = v => /مثال|sample|placeholder/i.test(JSON.stringify(v || ''));
  const realItems = arr => (arr || []).filter(x => !isPH(x));
  const hasPackages = realItems((site.packages || {}).items).length > 0;
  const hasProcess = realItems((site.process || {}).items).length > 0;
  const hasCerts = realItems(certs.items).length > 0;

  const secAbout = `<div class="wrap"><section class="sec" id="about">
<div class="sechead"><h2 class="h-a">${t({ ar: 'عني', en: 'About' })}</h2><span class="n">01</span></div>
<div class="about">
<div class="ph">${about.image ? `<img src="${esc(about.image)}" alt="">` : ''}</div>
<div><dl class="dl" style="margin-top:0">${(about.data || []).map(d => `<dt>${t(d.label)}</dt><dd>${t(d.value)}</dd>`).join('')}</dl></div>
</div>
<div class="offer"><h3>${t(about.offerTitle)}</h3><ul>${(about.offer || []).map(o => `<li>${t(o.title)}<span>${t(o.desc)}</span></li>`).join('')}</ul></div>
<p class="bio">${t(about.bio)}</p>
</section></div>`;

  const secAboutShort = `<div class="wrap"><section class="sec" id="about">
<div class="sechead"><h2 class="h-a">${t({ ar: 'عني', en: 'About' })}</h2><span class="n">01</span></div>
<div class="about">
<div class="ph">${about.image ? `<img src="${esc(about.image)}" alt="">` : ''}</div>
<div><dl class="dl" style="margin-top:0">${(about.data || []).map(d => `<dt>${t(d.label)}</dt><dd>${t(d.value)}</dd>`).join('')}</dl></div>
</div>
<p class="bio">${t(about.bio)}</p>
<a class="morelink" href="${P('about')}">${TX('اقرأ المزيد عني', 'More about me')}</a>
</section></div>`;

  const secServices = `<div class="wrap"><section class="sec" id="services">
<div class="sechead"><h2 class="h-b">${t((site.services || {}).title)}</h2><span class="n">02</span></div>
<div class="svclist">${((site.services || {}).items || []).map((x, i) => `<article class="svcrow rv"><span class="no">${String(i + 1).padStart(2, '0')}</span><div><h3>${t(x.title)}</h3><p>${t(x.desc)}</p></div></article>`).join('')}</div>
</section></div>`;

  const secPackages = hasPackages ? `<div class="wrap"><section class="sec" id="packages">
<div class="sechead"><h2 class="h-c">${t((site.packages || {}).title)}</h2><span class="n">03</span></div>
<p style="font-size:13px;color:var(--muted);margin-top:-14px;margin-bottom:22px">${t((site.packages || {}).note)}</p>
<div class="pkgs">${realItems((site.packages || {}).items).map(p => `<div class="pkg"><h3>${t(p.title)}</h3><ul>${(p.points || []).map(pt => `<li>${t(pt)}</li>`).join('')}</ul><a class="btn" href="${esc(p.btnUrl || '#')}" target="_blank" rel="noopener">${t(p.btnLabel)}</a></div>`).join('')}</div>
</section></div>` : '';

  const secProcess = hasProcess ? `<div class="wrap"><section class="sec" id="process">
<div class="sechead"><h2 class="h-a">${t((site.process || {}).title)}</h2><span class="n">04</span></div>
<p style="font-size:13px;color:var(--muted);margin-top:-14px;margin-bottom:22px">${t((site.process || {}).subtitle)}</p>
<div class="steps">${realItems((site.process || {}).items).map((st, i) => `<div class="step"><div class="n">${String(i + 1).padStart(2, '0')}</div><h3>${t(st.title)}</h3><p>${t(st.desc)}</p></div>`).join('')}</div>
</section></div>` : '';

  const secWork = `<div class="wrap"><section class="sec" id="work">
<div class="sechead"><h2 class="h-b">${t(work.title)}</h2><span class="n">05</span></div>
${groups}
</section></div>`;

  const secCerts = hasCerts ? `<div class="wrap"><section class="sec" id="certs">
<div class="sechead"><h2 class="h-c">${t(certs.title)}</h2><span class="n">06</span></div>
<p style="font-size:13px;color:var(--muted);margin-top:-14px;margin-bottom:22px">${t(certs.subtitle)}</p>
<div class="certs certlist">${realItems(certs.items).slice(0, LIM).map((c, ci) => `<div class="cert crow"><span class="no">${String(ci + 1).padStart(2, '0')}</span><div class="cbody"><h4>${t(c.title)}</h4><div class="iss">${t(c.issuer)}</div><div class="dt">${t(c.date)}</div>${c.verify && c.verify !== '#' ? `<a class="verify" href="${esc(c.verify)}" target="_blank" rel="noopener">${TX('تحقق من الشهادة', 'Verify certificate')}</a>` : ''}</div></div>`).join('')}</div>
</section></div>` : '';

  const secContact = `<div class="wrap"><section class="sec" id="contact">
<div class="sechead"><h2 class="h-a">${t(contact.title)}</h2><span class="n">09</span></div>
<div class="subbtns">
${contact.cvUrl ? `<a href="${esc(contact.cvUrl)}" target="_blank" rel="noopener">${t(contact.cvLabel)}</a>` : `<span class="off">${t(contact.cvLabel)}</span>`}
${contact.linkUrl ? `<a href="${esc(contact.linkUrl)}" target="_blank" rel="noopener">${t(contact.linkLabel)}</a>` : `<span class="off">${t(contact.linkLabel)}</span>`}
</div>
<div class="contact">
<div><p class="big">${t(contact.text)}</p>
${contact.waUrl ? `<div class="btns"><a class="btn solid" href="${esc(contact.waUrl)}" target="_blank" rel="noopener">${t(contact.waLabel)}</a></div>` : ''}
<div class="meta"><span>${t(contact.city)}</span><span dir="ltr">${t(contact.phone)}</span>${T(contact.email, L) ? `<span dir="ltr">${t(contact.email)}</span>` : ''}</div>
</div>
<div class="ph"><img src="/img/a9.jpg" alt=""></div>
</div>
</section></div>`;

  const booklets = site.booklets || {};
  const secBooklets = `<div class="wrap"><section class="sec" id="booklets">
<div class="sechead"><h2 class="h-b">${t(booklets.title)}</h2><span class="n">07</span></div>
<p style="font-size:13px;color:var(--muted);margin-top:-14px;margin-bottom:22px">${t(booklets.subtitle)}</p>
<div class="bklist">${(booklets.items || []).map(bk => `<article class="bk"><div class="ic">${esc(bk.icon || '📘')}</div><h3>${t(bk.title)}</h3><p>${t(bk.desc)}</p><a class="btn solid" href="${esc(bk.url || '#')}" target="_blank" rel="noopener">${t(bk.btnLabel)}</a></article>`).join('')}</div>
</section></div>`;

  const SECS = [
    { k: 'about', n: '01', label: { ar: 'عني', en: 'About' } },
    { k: 'services', n: '02', label: (site.services || {}).title },
    ...(hasPackages ? [{ k: 'packages', n: '03', label: (site.packages || {}).title }] : []),
    ...(hasProcess ? [{ k: 'process', n: '04', label: (site.process || {}).title }] : []),
    { k: 'work', n: '05', label: work.title },
    ...(hasCerts ? [{ k: 'certs', n: '06', label: certs.title }] : []),
    { k: 'booklets', n: '07', label: booklets.title },
    { k: 'articles', n: '08', label: { ar: 'مدونة', en: 'Blog' } },
    { k: 'contact', n: '09', label: contact.title }
  ];
  const SECBODY = { about: secAbout, services: secServices, packages: secPackages, process: secProcess, work: secWork, certs: secCerts, booklets: secBooklets, contact: secContact };
  const homeCards = `<div class="wrap"><section class="sec" id="sections">
<div class="sechead"><h2 class="h-b">${TX('الأقسام', 'Sections')}</h2><span class="n">02</span></div>
<div class="idx">${SECS.map(x => `<a href="${P(x.k)}"><span class="n">${x.n}</span><h3>${t(x.label)}</h3><span class="go">←</span></a>`).join('')}</div>
</section></div>`;
  const pageTitle = (SECS.find(x => x.k === page) || {}).label || { ar: '', en: '' };
  const pageHead = `<div class="pagehead"><div class="wrap"><a class="back" href="/">${TX('→ الرئيسية', '← Home')}</a></div></div>`;
  const heroBlock = `<div class="hero" id="hero">${h.image ? `<img src="${esc(h.image)}" alt="">` : ''}<div class="ov"></div>
<div class="in"><h1>${t(h.name)}</h1><div class="role">${t(h.role)}</div><div class="types"><span class="typed" id="typed"></span><span class="caret"></span></div>
<div class="btns">${h.btn1 && T(h.btn1.label, L) ? `<a class="btn onimg" href="${esc(h.btn1.url || '#')}" target="_blank" rel="noopener">${t(h.btn1.label)}</a>` : ''}${h.btn2 && T(h.btn2.label, L) ? `<a class="btn onimg out" href="${esc(h.btn2.url || '#')}" target="_blank" rel="noopener">${t(h.btn2.label)}</a>` : ''}</div></div></div>`;

  let body;
  if (page === 'home') body = heroBlock + secIntro + SECS.filter(x => x.k !== 'articles').map(x => SECBODY[x.k] || '').join('');
  else if (page === 'all') body = heroBlock + SECS.map(x => SECBODY[x.k]).join('');
  else body = pageHead + (SECBODY[page] || '');

  const defTheme = THEMES[site.theme] ? site.theme : 'sky';
  const navLinks = (nav.links || []).map(l => { const raw = String(l.href || '#'); const href = (raw === '#' || raw === '') ? '#hero' : raw; return `<a href="${esc(href)}">${t(l.label)}</a>`; });
  const hiddenAnchors = [].concat(hasPackages ? [] : ['#packages'], hasProcess ? [] : ['#process'], hasCerts ? [] : ['#certs']);
  const navShown = navLinks.filter(l => !hiddenAnchors.some(h => l.indexOf('href="' + h + '"') >= 0));
  navLinks.length = 0; navLinks.push.apply(navLinks, navShown);
  if (navLinks.join('').indexOf('/articles') < 0) navLinks.push(`<a href="/articles">${TX('مدونة', 'Blog')}</a>`);
  const navHtml = `<nav class="main">${navLinks.join('')}</nav>`;
  return `<!doctype html><html lang="${L}" dir="${dir}" data-theme="${defTheme}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t(h.name)}${page === 'home' ? '' : ' · ' + t(pageTitle)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=Noto+Naskh+Arabic:wght@600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>
<header class="top"><div class="wrap"><div class="topin">
<a class="brand" href="${L === 'en' ? '/' : '/'}">${t(nav.brand || h.name)}</a>
${navHtml}
<a class="lang" href="${other}">${L === 'en' ? 'AR' : 'EN'}</a>
</div></div></header>

${body}

<div class="wrap"><footer><span>${t((site.footer || {}).text)}</span><span class="fwa" dir="ltr">${esc((site.contact || {}).phone ? T((site.contact || {}).phone, 'en') : '')}</span></footer></div>
<div class="footgap"></div>
${pageScripts(site, L)}
</body></html>`;
}

function themeBar(site, L) {
  const cur = site.theme || 'sky';
  return `<div class="themebar" title="${L === 'en' ? 'Theme' : 'الثيم'}">
<span class="lbl">${L === 'en' ? 'THEME' : 'ثيم'}</span>` +
  Object.keys(THEMES).map(k => { const k2 = THEMES[k].label; return `<button data-t="${k}" class="${k === cur ? 'on' : ''}" title="${esc(T(k2, L))}">${THEMES[k].icon}</button>`; }).join('') +
  `</div>`;
}

function pageScripts(site, L) {
  const phrases = (((site.hero || {}).phrases) || []).map(x => T(x.text, L)).filter(Boolean);
  return `<script>
(function(){
  var PH = ${JSON.stringify(phrases)};
  var el = document.getElementById('typed');
  if (el && PH.length) {
    var i = 0, j = 0, del = false;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.textContent = PH[0]; return; }
    (function tick(){
      var w = PH[i % PH.length];
      el.textContent = w.slice(0, j);
      if (!del) { j++; if (j > w.length) { del = true; return setTimeout(tick, 1500); } }
      else { j--; if (j === 0) { del = false; i++; } }
      setTimeout(tick, del ? 40 : 85);
    })();
  }
  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  if (rvs.length && 'IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('on'); ro.unobserve(e.target); } }); }, { threshold: 0.12 });
    rvs.forEach(function(x){ ro.observe(x); });
  } else { rvs.forEach(function(x){ x.classList.add('on'); }); }
  var cs = [].slice.call(document.querySelectorAll('.cv[data-to]'));
  if (cs.length) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting) return;
        var el2 = e.target, to = parseInt(el2.getAttribute('data-to'), 10) || 0, cur = 0;
        var step = Math.max(1, Math.ceil(to / 45));
        var t = setInterval(function(){ cur += step; if (cur >= to) { cur = to; clearInterval(t); } el2.textContent = cur.toLocaleString('ar-EG'); }, 28);
        io.unobserve(el2);
      });
    }, { threshold: 0.4 });
    cs.forEach(function(c){ io.observe(c); });
  }
  var THEME_DEF = ${JSON.stringify(site.theme || 'sky')};
  var params = new URLSearchParams(location.search);
  var saved = params.get('theme') || localStorage.getItem('theme') || THEME_DEF;
  document.documentElement.setAttribute('data-theme', saved);
  [].slice.call(document.querySelectorAll('.themebar button')).forEach(function(b){
    b.classList.toggle('on', b.getAttribute('data-t') === saved);
    b.addEventListener('click', function(){
      var k = b.getAttribute('data-t');
      document.documentElement.setAttribute('data-theme', k);
      localStorage.setItem('theme', k);
      [].slice.call(document.querySelectorAll('.themebar button')).forEach(function(x){ x.classList.toggle('on', x === b); });
    });
  });
  var links = [].slice.call(document.querySelectorAll('nav.main a'));
  var secs = links.map(function(l){ return document.querySelector(l.getAttribute('href')); }).filter(Boolean);
  if (secs.length && 'IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting) return;
        links.forEach(function(l){ l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function(x){ io2.observe(x); });
  }
  links.forEach(function(l){
    l.addEventListener('click', function(ev){
      var id = l.getAttribute('href'); if (!id || id.charAt(0) !== '#') return;
      var target = document.querySelector(id); if (!target) return;
      ev.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();
</script>`;
}

export function renderWorkItem(site, lang, gi, ii) {
  const L = lang === 'en' ? 'en' : 'ar';
  const dir = L === 'en' ? 'ltr' : 'rtl';
  const t = v => esc(T(v, L));
  const work = site.work || {};
  const group = (work.groups || [])[gi];
  const it = group && (group.items || [])[ii];
  if (!it) return null;
  const nav = site.nav || {};
  const other = L === 'en' ? '/w/' + gi + '-' + ii : '/en/w/' + gi + '-' + ii;
  const paras = String(T(it.body, L) || '').split(/\n+/).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join('');
  return `<!doctype html><html lang="${L}" dir="${dir}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${t(it.title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=Noto+Naskh+Arabic:wght@600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>
<header class="top"><div class="wrap"><div class="topin">
<span class="brand">${t(nav.brand)}</span>
<nav class="main">${(nav.links || []).map(l => `<a href="${esc(l.href || '#')}">${t(l.label)}</a>`).join('')}</nav>
<a class="lang" href="${other}">${L === 'en' ? 'AR' : 'EN'}</a>
</div></div></header>
<div class="wrap"><div class="wdetail">
<div class="kick">${t(group.title)} · ${t(it.subtitle)} · ${t(it.period)}</div>
<h1>${t(it.title)}</h1>
${it.image ? `<div class="hero-ph"><img src="${esc(it.image)}" alt=""></div>` : ''}
${paras}
${it.moreUrl ? `<a class="btn solid" href="${esc(it.moreUrl)}" target="_blank" rel="noopener">${L === 'en' ? 'See more' : 'شوف المزيد'}</a>` : ''}
<a class="back" href="${L === 'en' ? '/en' : '/'}#work">${L === 'en' ? '← Back to portfolio' : '← رجوع لمعرض الأعمال'}</a>
</div></div>
<div class="wrap"><footer><span>${t((site.footer || {}).text)}</span><span class="fwa" dir="ltr">${esc((site.contact || {}).phone ? T((site.contact || {}).phone, 'en') : '')}</span></footer></div>
<div class="footgap"></div>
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
const THEMES = ${JSON.stringify(THEMES)};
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
    else if(f.t === 'theme'){
      const w = el('div'); w.appendChild(el('label', null, f.l));
      const sel = document.createElement('select');
      Object.keys(THEMES).forEach(k => { const o=document.createElement('option'); o.value=k; o.textContent = T(THEMES[k].label) + ' — ' + T(THEMES[k].note); o.selected = (SITE.theme||'sky')===k; sel.appendChild(o); });
      sel.onchange = () => { SITE.theme = sel.value; dirty(); };
      w.appendChild(sel);
      w.appendChild(el('div','hint','الزائر يقدر يغيّر الثيم من الزر الصغير أسفل الصفحة، واختياره بيتحفظ في متصفحه.'));
      panel.appendChild(w);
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
