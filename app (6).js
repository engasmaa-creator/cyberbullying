(function () {
  "use strict";

  var DEFAULT_LANG = "ar";
  var THEMES = ["sea", "sunset", "nature", "sky"];
  var state = { lang: DEFAULT_LANG, theme: "sea", checklist: [false, false, false, false], confirmClear: false };

  try {
    var savedTheme = window.localStorage.getItem("cyberaware-theme");
    if (THEMES.indexOf(savedTheme) >= 0) state.theme = savedTheme;
  } catch (e) {}

  // تطبيق اللون المختار: نقرأ اسم الثيم من ذاكرة المتصفح ونضعه على وسم html، فتتغيّر ألوان الموقع كلها.
  function applySavedTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
  }

  try {
    var saved = window.localStorage.getItem("cyberaware-lang");
    if (saved === "ar" || saved === "en") state.lang = saved;
  } catch (e) {}

  // ?lang=en opens the site in English (useful for a shared link)
  try {
    var q = (location.search || "").replace(/^\?/, "").split("&");
    for (var qi = 0; qi < q.length; qi++) {
      var kv = q[qi].split("=");
      if (kv[0] === "lang" && (kv[1] === "ar" || kv[1] === "en")) state.lang = kv[1];
      if (kv[0] === "theme" && THEMES.indexOf(kv[1]) >= 0) state.theme = kv[1];
    }
  } catch (e) {}

  // نصوص الواجهة باللغة الحالية (عربي أو إنجليزي) من ملف data-pages.js.
  function getTexts() { return SITE[state.lang]; }
  // بيانات الأنواع الستة باللغة الحالية من ملف data-types.js.
  function getTypes() { return TYPE_CONTENT[state.lang]; }
  // البحث عن نوع تنمر برقمه (مثل verbal) لبناء صفحته.
  function getTypeById(id) {
    var list = getTypes();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  // تحويل الرموز الخطرة في النص إلى رموز آمنة قبل عرضه في الصفحة، حماية من تنفيذ كود غريب.
  function escapeHtml(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* ---------- icons ---------- */
  var ICONS = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.6 9.6 0 0 1-2.8-.4L4 21l1.4-3.9A8.3 8.3 0 0 1 3 11.5a8.4 8.4 0 0 1 9-8.4 8.4 8.4 0 0 1 9 8.4Z"/></svg>',
    repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
    mask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18v5a9 9 0 0 1-18 0Z"/><path d="M7 11h.01"/><path d="M17 11h.01"/><path d="M9 15c1.8 1.2 4.2 1.2 6 0"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></svg>',
    "shield-check": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
    database: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/></svg>',
    speech: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M8 7H6a3 3 0 0 0 0 6h2"/><path d="M16 7h2a3 3 0 0 1 0 6h-2"/><path d="M5 13h14"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V4s-1 1-4 1-5-2-8-2-4 1-4 1Z"/><path d="M4 22v-7"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 18-6-6 6-6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3.2 2"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/></svg>'
  };
  // إرجاع رسمة SVG صغيرة بالاسم المطلوب.
  function getIcon(name) {
    if (ICONS[name]) return ICONS[name];
    return ICONS.chat;
  }

  /* ---------- brand mark ---------- */
  var uid = 0;
  // رسم شعار الموقع (الدرع مع علامة الصح).
  function drawLogo(cls) {
    uid++;
    var g = "lg" + uid;
    return '<svg class="logo-mark ' + (cls || "") + '" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#12365c"/><stop offset=".55" stop-color="#1d4e79"/><stop offset="1" stop-color="#2f5d8a"/>' +
      '</linearGradient></defs>' +
      '<rect x="1.5" y="1.5" width="45" height="45" rx="14" fill="url(#' + g + ')"/>' +
      '<path d="M24 9.8l9.9 3.9v8.8c0 6.9-4.2 12.6-9.9 15-5.7-2.4-9.9-8.1-9.9-15v-8.8L24 9.8z" fill="#ffffff" opacity="0.96"/>' +
      '<path d="M19.1 23.9l3.4 3.4 6.4-6.8" fill="none" stroke="#1d4e79" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }

  /* ---------- hero illustration ---------- */
  // رسم صورة الهاتف التي تظهر في أعلى الصفحة الرئيسية.
  function drawHeroIllustration() {
    var label = state.lang === "ar" ? "رسم توضيحي: محادثة على الهاتف ودرع حماية" : "Illustration: a phone conversation and a shield";
    return '<svg class="hero-svg" viewBox="0 0 480 420" role="img" aria-label="' + label + '">' +
      '<defs>' +
        '<linearGradient id="haCoral" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fa8c9"/><stop offset="1" stop-color="#4b86b4"/></linearGradient>' +
        '<linearGradient id="haBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f5d8a"/><stop offset="1" stop-color="#12365c"/></linearGradient>' +
        '<linearGradient id="haTeal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b86b4"/><stop offset="1" stop-color="#1d4e79"/></linearGradient>' +
      '</defs>' +
      '<circle cx="240" cy="210" r="178" fill="rgba(255,255,255,.055)"/>' +
      '<circle cx="240" cy="210" r="124" fill="rgba(255,255,255,.05)"/>' +
      '<rect x="150" y="40" width="200" height="332" rx="30" fill="#ffffff" opacity=".97"/>' +
      '<rect x="151" y="41" width="198" height="330" rx="29" fill="none" stroke="rgba(15,39,66,.10)" stroke-width="2"/>' +
      '<rect x="222" y="52" width="56" height="8" rx="4" fill="rgba(15,39,66,.14)"/>' +
      '<circle cx="181" cy="93" r="14" fill="url(#haTeal)"/>' +
      '<rect x="203" y="85" width="72" height="8" rx="4" fill="rgba(15,39,66,.22)"/>' +
      '<rect x="203" y="98" width="46" height="6" rx="3" fill="rgba(15,39,66,.12)"/>' +
      '<rect x="150" y="119" width="200" height="2" fill="rgba(15,39,66,.08)"/>' +
      '<rect x="168" y="140" width="140" height="52" rx="16" fill="#eef3f8"/>' +
      '<rect x="183" y="157" width="98" height="7" rx="3.5" fill="rgba(29,78,121,.35)"/>' +
      '<rect x="183" y="172" width="70" height="7" rx="3.5" fill="rgba(29,78,121,.22)"/>' +
      '<rect x="168" y="204" width="124" height="40" rx="16" fill="#eaf1f7"/>' +
      '<rect x="183" y="220" width="86" height="7" rx="3.5" fill="rgba(29,78,121,.35)"/>' +
      '<rect x="196" y="256" width="136" height="46" rx="16" fill="url(#haBlue)"/>' +
      '<circle cx="232" cy="279" r="4.2" fill="#ffffff" opacity=".92"/>' +
      '<circle cx="248" cy="279" r="4.2" fill="#ffffff" opacity=".92"/>' +
      '<circle cx="264" cy="279" r="4.2" fill="#ffffff" opacity=".92"/>' +
      '<rect x="196" y="316" width="136" height="34" rx="17" fill="#f4f8fb" stroke="rgba(29,78,121,.30)"/>' +
      '<path d="M214 340v-14l12 4-12 4z" fill="#1d4e79"/>' +
      '<rect x="234" y="329" width="60" height="7" rx="3.5" fill="rgba(29,78,121,.45)"/>' +
      '<g transform="translate(322 268)">' +
        '<circle r="46" fill="#ffffff"/>' +
        '<path d="M0 -28l20 8v17c0 14-9 26-20 30-11-4-20-16-20-30v-17L0 -28z" fill="url(#haTeal)"/>' +
        '<path d="M-9.5 1l7 7 13-14" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</g>' +
      '</svg>';
  }

  /* ---------- header / footer ---------- */
  // بناء الهيدر والفوتر مرة واحدة: الشعار، قائمة الصفحات، زر اللغة، زر الألوان.
  function renderHeaderAndFooter() {
    var t = getTexts();
    var nav = t.nav;
    var route = getCurrentRoute();

    var header = document.getElementById("site-header");
    header.innerHTML =
      '<div class="header-inner">' +
        '<div class="brand" onclick="CyberAware.navigateTo(\'home\')" role="button" tabindex="0" aria-label="' + escapeHtml(t.siteName) + '">' +
          drawLogo() +
          '<div class="brand-text"><div class="brand-name">' + escapeHtml(t.siteName) + '</div><div class="brand-tag">' + escapeHtml(t.siteTag) + '</div></div>' +
        '</div>' +
        '<nav class="nav" aria-label="Main">' +
          buildNavLink("home", nav.home, route) +
          buildNavLink("types", nav.types, route) +
          buildNavLink("history", nav.history, route) +
          buildNavLink("guide", nav.guide, route) +
          buildNavLink("report", nav.report, route) +
          buildNavLink("rights", nav.rights, route) +
          buildNavLink("dashboard", nav.dashboard, route) +
        '</nav>' +
        '<div class="theme-wrap">' +
          '<button class="theme-btn" onclick="CyberAware.toggleThemes(event)" aria-label="' + escapeHtml(t.themes.title) + '" aria-expanded="' + (state.themeOpen ? "true" : "false") + '">' +
            '<span class="sw sw-' + state.theme + '"></span><span class="label">' + escapeHtml(t.themes.title) + '</span>' +
          '</button>' +
          '<div class="theme-menu' + (state.themeOpen ? " open" : "") + '" id="theme-menu">' +
            '<div class="hint">' + escapeHtml(t.themes.hint) + '</div>' +
            THEMES.map(function (k) {
              return '<button class="theme-opt' + (state.theme === k ? " active" : "") + '" onclick="CyberAware.setTheme(\'' + k + '\')">' +
                '<span class="sw2 sw-' + k + '"></span>' + escapeHtml(t.themes[k]) + '</button>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<button class="lang-btn" onclick="CyberAware.switchLanguage()" aria-label="' + escapeHtml(t.langButton) + '">' + escapeHtml(t.langButton) + '</button>' +
      '</div>';

    document.getElementById("site-footer").innerHTML =
      '<div class="wrap">' +
        '<div class="footer-brand">' + drawLogo("sm") + '<div><strong>' + escapeHtml(t.siteName) + '</strong><div class="footer-tag">' + escapeHtml(t.siteTag) + '</div></div></div>' +
        '<div>' + escapeHtml(t.footer.line1) + '</div>' +
        '<div class="hot">' + escapeHtml(t.footer.hotlines) + '</div>' +
        '<div>' + escapeHtml(t.footer.line2) + '</div>' +
      '</div>';
  }

  // بناء رابط واحد في قائمة التصفح، ونضيف عليه علامة الصفحة الحالية.
  function buildNavLink(page, label, route) {
    var active = route.page === page || (page === "types" && route.page === "type") ? ' class="active"' : "";
    return '<a href="#/' + page + '"' + active + '>' + escapeHtml(label) + '</a>';
  }

  /* ---------- routing ---------- */
  // قراءة العنوان الحالي من شريط العنوان لمعرفة أي صفحة نعرض.
  function getCurrentRoute() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    if (!h) return { page: "home" };
    var parts = h.split("/");
    if (parts[0] === "type" && parts[1]) return { page: "type", id: parts[1] };
    if (["home", "types", "history", "guide", "report", "rights", "dashboard"].indexOf(parts[0]) >= 0) {
      return { page: parts[0] };
    }
    return { page: "home" };
  }

  /* ---------- views ---------- */
  // الصفحة الرئيسية: الهيرو، شريط الأرقام، قائمة الأنواع، وروابط الخطوة التالية.
  function renderHomePage() {
    var t = getTexts();
    var h = t.home;
    var parts = [];

    // الهيرو: الشعار، الجملة التعريفية، والزرّان الأساسيان
    parts.push('<div class="hero"><div class="wrap"><div class="hero-grid">');
    parts.push('<div class="hero-copy">');
    parts.push('<span class="badge"><span class="dotpulse"></span>' + escapeHtml(h.badge) + '</span>');
    var headline = escapeHtml(h.title);
    if (h.hl) {
      var hl = escapeHtml(h.hl);
      if (headline.indexOf(hl) >= 0) headline = headline.replace(hl, '<span class="hl">' + hl + '</span>');
    }
    parts.push('<h1>' + headline + '</h1>');
    parts.push('<p class="lead">' + escapeHtml(h.lead) + '</p>');
    parts.push('<div class="hero-actions">');
    parts.push('<a class="btn" href="#/types">' + escapeHtml(h.cta1) + '</a>');
    parts.push('<a class="btn btn-ghost" href="#/report">' + escapeHtml(h.cta2) + '</a>');
    parts.push('</div></div>');
    parts.push('<div class="hero-art">' + drawHeroIllustration() + '</div>');
    parts.push('</div></div></div>');

    parts.push('<div class="wrap">');

    // شريط الأرقام الثلاثة، وتحت كل رقم مصدره
    parts.push('<div class="stat-band">');
    h.stats.forEach(function (s) {
      parts.push('<div class="stat"><div class="num">' + escapeHtml(s.value) + '</div><div class="lbl">' + escapeHtml(s.label) + '</div>' +
        (s.src ? '<div class="stat-src">' + escapeHtml(s.src) + '</div>' : '') + '</div>');
    });
    parts.push('</div>');

    // جدول الأنواع الستة: رقم، أيقونة، اسم، جملة قصيرة
    parts.push('<section class="block types-ledger-block">');
    parts.push('<div class="ledger-head"><h2 class="section-title"><span class="bar"></span>' + escapeHtml(h.typesTitle) + '</h2>');
    parts.push('<p class="section-lead">' + escapeHtml(h.typesLead) + '</p></div>');
    parts.push('<div class="types-ledger">');
    getTypes().forEach(function (ty, i) {
      parts.push(buildTypeRow(ty, i));
    });
    parts.push('</div></section>');

    parts.push('<section class="block">');
    parts.push('<h2 class="section-title"><span class="bar"></span>' + escapeHtml(h.sectionsTitle) + '</h2>');
    parts.push('<div class="index-list">');
    var secIcons = { types: "users", history: "book", guide: "shield-check", report: "flag", rights: "speech", dashboard: "database" };
    h.sections.forEach(function (s, si) {
      parts.push('<a class="index-row" href="#/' + s.page + '">' +
        '<span class="idx-n">' + ("0" + (si + 1)).slice(-2) + '</span>' +
        '<span class="idx-body"><h3>' + escapeHtml(s.title) + '</h3><p>' + escapeHtml(s.text) + '</p></span>' +
        '<span class="idx-go">' + getIcon("arrow") + '</span></a>');
    });
    parts.push('</div></section>');

    parts.push('<section class="block"><div class="callout warn">');
    parts.push('<h3>' + escapeHtml(h.helpTitle) + '</h3>');
    parts.push('<p>' + escapeHtml(h.helpText) + '</p>');
    parts.push('<p style="margin:0;font-weight:700">108 · 16000 · 122</p>');
    parts.push('</div></section>');

    parts.push('</div>');
    return parts.join("");
  }

  // بطاقة نوع واحد (تُستخدم في صفحة الأنواع).
  function buildTypeCard(ty) {
    var t = getTexts();
    return '<button class="type-card accent-' + ty.id + '" onclick="CyberAware.navigateTo(\'type/' + ty.id + '\')">' +
      '<span class="type-wm" aria-hidden="true">' + getIcon(ty.icon) + '</span>' +
      '<div class="type-icon">' + getIcon(ty.icon) + '</div>' +
      '<span class="type-tag">' + escapeHtml(ty.tag) + '</span>' +
      '<h3>' + escapeHtml(ty.name) + '</h3>' +
      '<p>' + escapeHtml(ty.blurb) + '</p>' +
      '<span class="type-more">' + escapeHtml(t.typesPage.open) + getIcon("arrow") + '</span>' +
      '</button>';
  }

  // سطر نوع واحد في جدول الصفحة الرئيسية، مع رقمه بالترتيب.
  function buildTypeRow(ty, i) {
    var t = getTexts();
    return '<a class="type-row" href="#/type/' + ty.id + '">' +
      '<span class="row-idx">' + ("0" + (i + 1)).slice(-2) + '</span>' +
      '<span class="row-icon">' + getIcon(ty.icon) + '</span>' +
      '<span class="row-body"><h3>' + escapeHtml(ty.name) + '</h3><p>' + escapeHtml(ty.blurb) + '</p></span>' +
      '<span class="row-go">' + escapeHtml(t.typesPage.open) + getIcon("arrow") + '</span>' +
      '</a>';
  }

  // صفحة الأنواع: شبكة البطاقات الستة.
  function renderTypesPage() {
    var t = getTexts();
    var parts = ['<div class="wrap">'];
    parts.push('<div class="page-head"><h1>' + escapeHtml(t.typesPage.title) + '</h1><p>' + escapeHtml(t.typesPage.lead) + '</p></div>');
    parts.push('<div class="grid grid-3">');
    getTypes().forEach(function (ty) { parts.push(buildTypeCard(ty)); });
    parts.push('</div></div>');
    return parts.join("");
  }

  // صفحة نوع واحد: العنوان، الجملة التعريفية، التعريف، الأمثلة، الآثار، إجراءات التعامل، الظاهرة، الجهات، القصة، ثم المصادر.
  function renderTypePage(id) {
    var t = getTexts();
    var ty = getTypeById(id);
    if (!ty) return renderTypesPage();
    var L = t.typesPage.labels;
    var parts = ['<div class="wrap">'];

    parts.push('<button class="back-link" onclick="CyberAware.navigateTo(\'types\')">' + getIcon("back") + escapeHtml(t.typesPage.back) + '</button>');

    // رأس صفحة النوع: الاسم ثم جملة العنوان الخاصة به
    parts.push('<div class="detail-head accent-' + ty.id + '">');
    parts.push('<div class="head-icon">' + getIcon(ty.icon) + '</div>');
    parts.push('<div class="head-body"><h1>' + escapeHtml(ty.name) + '</h1>');
    parts.push('<p class="head-lead">' + escapeHtml(ty.lead || ty.blurb) + '</p></div>');
    parts.push('</div>');

    parts.push('<div class="detail-grid">');

    parts.push('<div class="pull span-2"><h2 class="kicker">' + escapeHtml(L.definition) + '</h2><p>' + escapeHtml(ty.definition) + '</p></div>');

    parts.push('<div class="plain-block"><h2 class="kicker">' + escapeHtml(L.examples) + '</h2><ul class="plain-list">');
    ty.examples.forEach(function (x) { parts.push('<li>' + escapeHtml(x) + '</li>'); });
    parts.push('</ul></div>');

    parts.push('<div class="plain-block"><h2 class="kicker">' + escapeHtml(L.effects) + '</h2><ul class="chip-list">');
    ty.effects.forEach(function (x) { parts.push('<li>' + escapeHtml(x) + '</li>'); });
    parts.push('</ul></div>');

    // إجراءات التعامل والدعم كما وردت من صاحبة المشروع
    parts.push('<div class="actions-block span-2"><h2 class="kicker">' + escapeHtml(L.how) + '</h2>');
    parts.push('<p class="actions-line">' + escapeHtml(ty.actions) + '</p></div>');

    parts.push('</div>');

    parts.push('<div class="phenomenon" style="margin-top:18px">');
    parts.push('<h2 class="section-title" style="font-size:16px"><span class="bar"></span>' + escapeHtml(L.phenomenon) + '</h2>');
    parts.push('<h3>' + escapeHtml(ty.phenomenon.title) + '</h3>');
    parts.push('<p>' + escapeHtml(ty.phenomenon.text) + '</p>');
    if (ty.phenomenon.stat) {
      parts.push('<div class="big-stat"><div class="n">' + escapeHtml(ty.phenomenon.stat) + '</div><div class="t">' + escapeHtml(ty.phenomenon.statText) + '</div></div>');
    }
    parts.push('</div>');

    if (ty.extra) {
      parts.push('<div class="card" style="margin-top:18px"><div class="detail-section"><h2>' + escapeHtml(ty.extra.title) + '</h2><ul>');
      ty.extra.items.forEach(function (x) { parts.push('<li>' + escapeHtml(x) + '</li>'); });
      parts.push('</ul></div></div>');
    }

    parts.push('<div class="band" style="margin-top:18px">');
    parts.push('<h2 class="kicker">' + escapeHtml(L.authorities) + '</h2>');
    parts.push('<ul class="facts">');
    ty.authorities.forEach(function (a) {
      parts.push('<li><span class="dot"></span><span>' + escapeHtml(a) + '</span></li>');
    });
    parts.push('</ul></div>');

    // القصة: حالة موثّقة توضح كيف يحدث هذا النوع
    if (ty.story) {
      parts.push('<div class="inset story-card" style="margin-top:18px">');
      parts.push('<h2 class="kicker">' + escapeHtml(L.experiences) + '</h2>');
      parts.push('<p class="story-note">' + escapeHtml(L.experiencesNote) + '</p>');
      parts.push('<p class="story-text">' + escapeHtml(ty.story.text) + '</p>');
      if (ty.story.worked) { parts.push('<p class="story-worked"><span>' + escapeHtml(L.worked) + '</span> ' + escapeHtml(ty.story.worked) + '</p>'); }
      parts.push('<p class="story-help">' + escapeHtml(L.helpLine) + '</p>');
      parts.push('</div>');
    }

    parts.push('<div class="statement" style="margin-top:18px"><span class="lbl">' + escapeHtml(L.awareness) + '</span><p>' + escapeHtml(ty.awareness) + '</p></div>');

    parts.push('<div class="fineprint" style="margin-top:18px"><h2 class="kicker">' + escapeHtml(L.sources) + '</h2><ul class="sources">');
    ty.sources.forEach(function (s) { parts.push('<li>' + escapeHtml(s) + '</li>'); });
    parts.push('</ul></div></div>');

    // prev / next type + report call to action
    var list = getTypes();
    var idx = -1;
    for (var k = 0; k < list.length; k++) if (list[k].id === ty.id) idx = k;
    var prev = idx > 0 ? list[idx - 1] : null;
    var next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;

    parts.push('<div class="type-nav">');
    parts.push('<div class="type-nav-side">');
    if (prev) parts.push('<button class="nav-type" onclick="CyberAware.navigateTo(\'type/' + prev.id + '\')">' + getIcon("back") + '<span><small>' + escapeHtml(t.typesPage.back) + '</small>' + escapeHtml(prev.name) + '</span></button>');
    parts.push('</div>');
    parts.push('<a class="btn btn-primary" href="#/report">' + escapeHtml(t.report.title) + '</a>');
    parts.push('<div class="type-nav-side end">');
    if (next) parts.push('<button class="nav-type next" onclick="CyberAware.navigateTo(\'type/' + next.id + '\')"><span><small>' + escapeHtml(t.typesPage.open) + '</small>' + escapeHtml(next.name) + '</span>' + getIcon("arrow") + '</button>');
    parts.push('</div>');
    parts.push('</div>');

    parts.push('</div>');
    return parts.join("");
  }

  // صفحة دليل الحماية: الخطوات الست، نصائح سريعة لكل نوع، قائمة التحقق، وأرقام المساعدة.
  function renderGuidePage() {
    var t = getTexts();
    var g = t.guide;
    var parts = ['<div class="wrap">'];
    parts.push('<div class="page-head"><h1>' + escapeHtml(g.title) + '</h1><p>' + escapeHtml(g.lead) + '</p></div>');

    parts.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + escapeHtml(g.stepsTitle) + '</h2><div class="steps-row-wrap"><ol class="steps-row">');
    g.steps.forEach(function (s) {
      parts.push('<li><strong>' + escapeHtml(s.t) + '</strong> — ' + escapeHtml(s.d) + '</li>');
    });
    parts.push('</ol></div></section>');

    parts.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + escapeHtml(g.quickTitle) + '</h2>');
    parts.push('<p class="section-lead">' + escapeHtml(g.quickLead) + '</p><div class="grid grid-3">');
    getTypes().forEach(function (ty) {
      parts.push('<div class="card"><div class="type-icon" style="width:38px;height:38px;border-radius:10px;margin-bottom:10px">' + getIcon(ty.icon) + '</div>' +
        '<h3 style="font-size:15.5px;margin-bottom:10px">' + escapeHtml(ty.name) + '</h3><ul style="font-size:14px;color:#3b4763">');
      ty.how.slice(0, 3).forEach(function (x) {
        parts.push('<li>' + escapeHtml(x) + '</li>');
      });
      parts.push('</ul><div style="margin-top:12px"><a href="#/type/' + ty.id + '">' + escapeHtml(t.typesPage.open) + '</a></div></div>');
    });
    parts.push('</div></section>');

    parts.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + escapeHtml(g.safetyTitle) + '</h2>');
    parts.push('<p class="section-lead">' + escapeHtml(g.safetyLead) + '</p>');
    parts.push('<div class="grid grid-2" style="margin-bottom:16px">');
    parts.push('<div class="plain-block"><h3 class="kicker">' + escapeHtml(g.risksTitle) + '</h3><dl class="def-list">');
    g.risks.forEach(function (r) {
      parts.push('<div class="def-row"><strong>' + escapeHtml(r.t) + '</strong><p>' + escapeHtml(r.d) + '</p></div>');
    });
    parts.push('</dl></div>');
    parts.push('<div class="plain-block"><h3 class="kicker">' + escapeHtml(g.effectsTitle) + '</h3><ul class="tick-list">');
    g.safetyEffects.forEach(function (x) { parts.push('<li>' + escapeHtml(x) + '</li>'); });
    parts.push('</ul><h3 style="font-size:15.5px;margin:16px 0 12px">' + escapeHtml(g.habitsTitle) + '</h3><ul style="font-size:14.5px">');
    g.habits.forEach(function (x) { parts.push('<li>' + escapeHtml(x) + '</li>'); });
    parts.push('</ul></div></div>');
    parts.push('</section>');

    parts.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + escapeHtml(g.checklistTitle) + '</h2>');
    parts.push('<p class="section-lead">' + escapeHtml(g.checklistLead) + '</p>');
    parts.push('<div id="checklist-host"></div>');
    parts.push('<div class="score-box"><div class="val" id="score-val">0/4</div><div class="txt" id="score-txt">' + escapeHtml(g.scoreText[0]) + '</div></div>');
    parts.push('<div class="callout info" style="margin-top:16px"><p style="margin:0">' + escapeHtml(g.safetyMsg) + '</p></div>');
    parts.push('</section>');

    parts.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + escapeHtml(g.hotlineTitle) + '</h2><div class="hotline-row">');
    g.hotlines.forEach(function (h) {
      parts.push('<div class="hotline"><div class="num">' + escapeHtml(h.n) + '</div><div class="body"><strong>' + escapeHtml(h.t) + '</strong><span>' + escapeHtml(h.d) + '</span></div></div>');
    });
    parts.push('</div>');
    parts.push('<p class="section-lead" style="margin-top:10px">' + escapeHtml(g.hotlineNote) + '</p>');
    parts.push('</section>');

    parts.push('</div>');
    return parts.join("");
  }

  // رسم قائمة التحقق مع مربعات الاختيار وحفظ حالتها في المتصفح.
  function renderGuideChecklist() {
    var g = getTexts().guide;
    var host = document.getElementById("checklist-host");
    if (!host) return;
    var html = "";
    g.checklist.forEach(function (item, i) {
      var on = state.checklist[i] ? " on" : "";
      html += '<label class="check-item' + on + '"><input type="checkbox" data-idx="' + i + '"' + (state.checklist[i] ? " checked" : "") + '><span>' + escapeHtml(item) + '</span></label>';
    });
    host.innerHTML = html;
    var boxes = host.querySelectorAll('input[type="checkbox"]');
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].addEventListener("change", function (ev) {
        var idx = parseInt(ev.target.getAttribute("data-idx"), 10);
        state.checklist[idx] = ev.target.checked;
        updateChecklistScore();
        var lbl = ev.target.parentNode;
        if (ev.target.checked) lbl.classList.add("on"); else lbl.classList.remove("on");
      });
    }
    updateChecklistScore();
  }

  // حساب عدد البنود المعلّمة وعرض النسبة.
  function updateChecklistScore() {
    var g = getTexts().guide;
    var n = state.checklist.filter(Boolean).length;
    var v = document.getElementById("score-val");
    var x = document.getElementById("score-txt");
    if (!v || !x) return;
    v.textContent = n + "/4";
    x.textContent = g.scoreText[n];
  }

  // صفحة الإبلاغ التجريبي: النموذج، الخطوات التوضيحية، والبلاغات المحفوظة.
  function renderReportPage() {
    var t = getTexts();
    var r = t.report;
    function opts(list) {
      return list.map(function (o, i) {
        return '<option value="' + (i === 0 ? "" : escapeHtml(o)) + '"' + (i === 0 ? ' disabled selected' : "") + '>' + escapeHtml(o) + '</option>';
      }).join("");
    }
    var parts = ['<div class="wrap">'];
    parts.push('<div class="page-head"><h1>' + escapeHtml(r.title) + '</h1><p>' + escapeHtml(r.lead) + '</p></div>');
    parts.push('<div class="grid grid-2">');
    parts.push('<div class="form-card">');
    parts.push('<p class="notice">' + escapeHtml(r.notice) + '</p>');
    parts.push('<form id="reportForm" novalidate>');
    parts.push('<label class="fld" for="ageGroup">' + escapeHtml(r.ageGroup) + '</label><select id="ageGroup">' + opts(r.ageOptions) + '</select>');
    parts.push('<label class="fld" for="platform">' + escapeHtml(r.platform) + '</label><select id="platform">' + opts(r.platformOptions) + '</select>');
    parts.push('<label class="fld" for="bullyingType">' + escapeHtml(r.type) + '</label><select id="bullyingType">' + opts(r.typeOptions) + '</select>');
    parts.push('<label class="fld" for="severity">' + escapeHtml(r.severity) + '</label><select id="severity">' + opts(r.severityOptions) + '</select>');
    parts.push('<label class="fld" for="description">' + escapeHtml(r.description) + '</label>');
    parts.push('<textarea id="description" placeholder="' + escapeHtml(r.descriptionPlaceholder) + '" maxlength="1000"></textarea>');
    parts.push('<div class="form-error" id="formError">' + escapeHtml(r.error) + '</div>');
    parts.push('<button type="submit">' + escapeHtml(r.submit) + '</button>');
    parts.push('</form>');
    parts.push('<div class="success" id="successMessage"><h3>' + escapeHtml(r.successTitle) + '</h3><p>' + escapeHtml(r.successText) + '</p><p>' + escapeHtml(r.successNote) + '</p></div>');
    parts.push('<p class="privacy">' + escapeHtml(r.privacy) + '</p>');
    parts.push('</div>');

    parts.push('<div>');
    parts.push('<div class="callout warn" style="margin-bottom:16px"><h3>' + escapeHtml(r.realHelpTitle) + '</h3><p style="margin:0">' + escapeHtml(r.realHelp) + '</p></div>');
    parts.push('<div class="card"><h3 style="font-size:15.5px;margin-bottom:12px">' + escapeHtml(r.stepsTitle) + '</h3><ol class="steps">');
    r.steps.forEach(function (s) { parts.push('<li>' + escapeHtml(s) + '</li>'); });
    parts.push('</ol></div>');
    parts.push('</div>');
    parts.push('</div>');

    parts.push('<section class="block" style="margin-top:26px"><div class="card saved-card">');
    parts.push('<div class="saved-head">');
    parts.push('<div class="saved-head-text"><h3>' + escapeHtml(r.savedTitle) + '</h3><p class="saved-lead">' + escapeHtml(r.savedLead) + '</p></div>');
    parts.push('<div class="saved-count"><span class="count-pill" id="savedCount">0</span><span class="count-lbl">' + escapeHtml(r.savedCount) + '</span></div>');
    parts.push('</div>');
    parts.push('<div id="savedList"></div>');
    parts.push('<div class="saved-actions" id="savedActions"></div>');
    parts.push('</div></section>');

    parts.push('</div>');
    return parts.join("");
  }

  /* ---------- saved demo reports (this browser only) ---------- */
  var REPORTS_KEY = "cyberaware-demo-reports";

  // قراءة البلاغات المحفوظة في هذا المتصفح فقط.
  function loadSavedReports() {
    try {
      var raw = window.localStorage.getItem(REPORTS_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Object.prototype.toString.call(arr) === "[object Array]" ? arr : [];
    } catch (e) { return []; }
  }

  // حفظ البلاغات في هذا المتصفح فقط، ولا تُرسل لأي جهة.
  function saveReportsToBrowser(list) {
    try { window.localStorage.setItem(REPORTS_KEY, JSON.stringify(list.slice(0, 50))); return true; }
    catch (e) { return false; }
  }

  // تحويل وقت البلاغ إلى تاريخ مقروء.
  function formatReportDate(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return "";
    try {
      return d.toLocaleString(state.lang === "ar" ? "ar-EG" : "en-GB", {
        day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
      });
    } catch (e) { return d.toISOString().slice(0, 16).replace("T", " "); }
  }

  // عرض جدول البلاغات المحفوظة مع زر حذف الكل.
  function renderSavedReports() {
    var r = getTexts().report;
    var list = loadSavedReports();
    var countEl = document.getElementById("savedCount");
    if (countEl) countEl.textContent = list.length;

    var host = document.getElementById("savedList");
    if (host) {
      if (!list.length) {
        host.innerHTML = '<p class="saved-empty">' + escapeHtml(r.savedEmpty) + '</p>';
      } else {
        var sevClass = ["low", "med", "high", "unsure"];
        var rows = list.map(function (item) {
          var typeLabel = r.typeOptions[item.t] || "";
          var platLabel = r.platformOptions[item.p] || "";
          var sevLabel = r.severityOptions[item.s] || "";
          var cls = sevClass[item.s - 1] || "unsure";
          return '<tr>' +
            '<td data-label="' + escapeHtml(r.savedCols.type) + '"><span class="cell-strong">' + escapeHtml(typeLabel) + '</span></td>' +
            '<td data-label="' + escapeHtml(r.savedCols.platform) + '">' + escapeHtml(platLabel) + '</td>' +
            '<td data-label="' + escapeHtml(r.savedCols.severity) + '"><span class="sev sev-' + cls + '">' + escapeHtml(sevLabel) + '</span></td>' +
            '<td data-label="' + escapeHtml(r.savedCols.date) + '" class="cell-date">' + escapeHtml(formatReportDate(item.ts)) + '</td>' +
            '</tr>';
        }).join("");
        host.innerHTML = '<div class="saved-table-wrap"><table class="saved-table"><thead><tr>' +
          '<th>' + escapeHtml(r.savedCols.type) + '</th>' +
          '<th>' + escapeHtml(r.savedCols.platform) + '</th>' +
          '<th>' + escapeHtml(r.savedCols.severity) + '</th>' +
          '<th>' + escapeHtml(r.savedCols.date) + '</th>' +
          '</tr></thead><tbody>' + rows + '</tbody></table></div>';
      }
    }

    var actions = document.getElementById("savedActions");
    if (actions) {
      if (!list.length) {
        actions.innerHTML = "";
      } else if (state.confirmClear) {
        actions.innerHTML = '<span class="saved-confirm-text">' + escapeHtml(r.savedConfirm) + '</span>' +
          '<button type="button" class="btn-sm danger" onclick="CyberAware.clearReports(true)">' + escapeHtml(r.savedConfirmYes) + '</button>' +
          '<button type="button" class="btn-sm" onclick="CyberAware.clearReports(false)">' + escapeHtml(r.savedConfirmNo) + '</button>';
      } else {
        actions.innerHTML = '<button type="button" class="btn-sm" onclick="CyberAware.askClear()">' + escapeHtml(r.savedClear) + '</button>';
      }
    }
  }

  // ربط النموذج بالأزرار: التحقق من الحقول، الحفظ، ورسائل النجاح والخطأ.
  function attachReportFormHandlers() {
    var form = document.getElementById("reportForm");
    if (!form) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var r = getTexts().report;
      var age = document.getElementById("ageGroup").value;
      var plat = document.getElementById("platform").value;
      var type = document.getElementById("bullyingType").value;
      var sev = document.getElementById("severity").value;
      var desc = document.getElementById("description").value.trim();
      var err = document.getElementById("formError");
      var ok = document.getElementById("successMessage");

      if (!age || !plat || !type || !sev || desc.length < 10) {
        err.classList.add("show");
        ok.classList.remove("show");
        return;
      }
      err.classList.remove("show");

      var entry = {
        ts: new Date().toISOString(),
        t: document.getElementById("bullyingType").selectedIndex,
        p: document.getElementById("platform").selectedIndex,
        s: document.getElementById("severity").selectedIndex
      };
      var saved = loadSavedReports();
      saved.unshift(entry);
      var stored = saveReportsToBrowser(saved);

      ok.classList.add("show");
      ok.innerHTML = '<h3>' + escapeHtml(r.successTitle) + '</h3><p>' + escapeHtml(r.successText) + '</p>' +
        '<p>' + escapeHtml(stored ? r.successNote : r.error) + '</p>';
      form.reset();
      var sels = form.querySelectorAll("select");
      for (var i = 0; i < sels.length; i++) sels[i].selectedIndex = 0;
      state.confirmClear = false;
      renderSavedReports();
      ok.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  // صفحة الحقوق الرقمية: الحقوق، القوانين، وكيف تطالب بحقك.
  function renderRightsPage() {
    var t = getTexts();
    var R = t.rights;
    var parts = ['<div class="wrap">'];
    parts.push('<div class="page-head"><h1>' + escapeHtml(R.title) + '</h1><p>' + escapeHtml(R.lead) + '</p></div>');
    parts.push('<h2 class="section-title" style="margin-bottom:16px"><span class="bar"></span>' + escapeHtml(R.cardsTitle) + '</h2>');

    parts.push('<div class="rights-grid">');
    R.rights.forEach(function (r) {
      parts.push('<div class="card right-card">');
      parts.push('<h2><span class="type-icon" style="width:34px;height:34px;border-radius:9px;margin:0">' + getIcon(r.icon) + '</span>' + escapeHtml(r.name) + '</h2>');
      parts.push('<p class="short">' + escapeHtml(r.short) + '</p>');
      parts.push('<h4>' + (state.lang === "ar" ? "التعريف" : "Definition") + '</h4>');
      parts.push('<p>' + escapeHtml(r.definition) + '</p>');
      parts.push('<h4>' + (state.lang === "ar" ? "لماذا هي مهمة؟" : "Why it matters") + '</h4>');
      parts.push('<p style="margin-bottom:0">' + escapeHtml(r.why) + '</p>');
      parts.push('<h4>' + (state.lang === "ar" ? "كيف تحمي هذا الحق؟" : "How to protect this right") + '</h4>');
      parts.push('<ul>');
      r.points.forEach(function (p) { parts.push('<li>' + escapeHtml(p) + '</li>'); });
      parts.push('</ul>');
      if (r.msg) {
        parts.push('<div class="callout info" style="margin-top:14px"><p style="margin:0">' + escapeHtml(r.msg) + '</p></div>');
      }
      if (r.link) {
        var linked = getTypeById(r.link);
        parts.push('<div style="margin-top:14px"><a href="#/type/' + r.link + '">' + escapeHtml(linked ? linked.name : getTexts().typesPage.open) + ' →</a></div>');
      }
      if (r.linkPage) {
        parts.push('<div style="margin-top:14px"><a href="#/' + r.linkPage + '">' + escapeHtml(getTexts().nav.guide) + '</a></div>');
      }
      parts.push('</div>');
    });

    parts.push('<div style="margin-top:8px"><a class="btn btn-primary" href="#/report">' + escapeHtml(R.reportCta) + '</a></div>');
    parts.push('</div>');
    return parts.join("");
  }

  /* ---------- charts ---------- */
  // قراءة قيمة لون من ملف التنسيقات لاستخدامه في الرسوم البيانية.
  function readCssVariable(name, fallback) {
    try {
      var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return v || fallback;
    } catch (e) { return fallback; }
  }
  // مزج لونين بنسبة معينة لعمل تدرّج في الرسوم.
  function mixColors(hex, ratio) {
    // blend a hex colour toward white by ratio (0..1)
    var h = (hex || "#1d4e79").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    var f = function (c) { return Math.round(c + (255 - c) * ratio); };
    return "rgb(" + f(r) + "," + f(g) + "," + f(b) + ")";
  }
  // تجهيز ألوان الرسوم البيانية من ثيم الموقع الحالي، فتتغيّر مع تغيير اللون.
  function buildChartPalette() {
    var p = readCssVariable("--primary", "#1d4e79");
    var a = readCssVariable("--accent", "#12324f");
    return [p, a, mixColors(p, 0.18), mixColors(a, 0.30), mixColors(p, 0.42), mixColors(a, 0.50), mixColors(p, 0.62)];
  }
  var PALETTE = buildChartPalette();

  // رسم دائرة مجزأة (Donut) لبيانات لوحة التحليلات.
  function drawDonutChart(items) {
    var total = items.reduce(function (a, b) { return a + b.value; }, 0);
    var acc = 0;
    var stops = items.map(function (it, i) {
      var from = (acc / total) * 360;
      acc += it.value;
      var to = (acc / total) * 360;
      return PALETTE[i % PALETTE.length] + " " + from.toFixed(2) + "deg " + to.toFixed(2) + "deg";
    }).join(", ");
    var html = '<div class="donut-wrap"><div class="donut" style="background:conic-gradient(' + stops + ')"></div><div class="legend">';
    items.forEach(function (it, i) {
      html += '<div class="legend-row"><span class="sw" style="background:' + PALETTE[i % PALETTE.length] + '"></span>' +
        '<span class="nm">' + escapeHtml(it.label) + '</span><span class="vl">' + it.value + '%</span></div>';
    });
    html += '</div></div>';
    return html;
  }

  // رسم أعمدة أفقية.
  function drawBarChart(items, unit) {
    var max = Math.max.apply(null, items.map(function (i) { return i.value; }));
    var html = '<div class="bars">';
    items.forEach(function (it, i) {
      var w = (it.value / max) * 100;
      html += '<div class="bar-row"><span class="nm">' + escapeHtml(it.label) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + w.toFixed(1) + '%;background:' + PALETTE[i % PALETTE.length] + '"></span></span>' +
        '<span class="vl">' + it.value + (unit || "%") + '</span></div>';
    });
    html += '</div>';
    return html;
  }

  // رسم أعمدة رأسية.
  function drawColumnChart(items, unit) {
    var max = Math.max.apply(null, items.map(function (i) { return i.value; }));
    var html = '<div class="cols">';
    items.forEach(function (it, i) {
      var h = (it.value / max) * 100;
      var colColour = PALETTE[i % PALETTE.length];
      html += '<div class="col"><span class="v">' + it.value + (unit || "%") + '</span>' +
        '<span class="bar" style="height:' + h.toFixed(1) + '%;background:linear-gradient(180deg,' + colColour + ',' + colColour + 'cc)"></span>' +
        '<span class="cap">' + escapeHtml(it.label) + '</span></div>';
    });
    html += '</div>';
    return html;
  }

  // رسم خط بياني لتطور الأرقام.
  function drawLineChart(values, labels) {
    var compact = (window.innerWidth || 1000) < 620;
    var w = compact ? 360 : 620, h = compact ? 190 : 220;
    var padL = compact ? 26 : 34, padR = 12, padT = 14, padB = compact ? 30 : 34;
    var fs = compact ? 9 : 10;
    var skip = compact ? 3 : 2;
    var max = Math.max.apply(null, values) * 1.12;
    var stepX = (w - padL - padR) / (values.length - 1);
    var pts = values.map(function (v, i) {
      var x = padL + i * stepX;
      var y = h - padB - (v / max) * (h - padT - padB);
      return [x, y];
    });
    var line = pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
    var area = line + " " + (w - padR) + "," + (h - padB) + " " + padL + "," + (h - padB);
    var gridLines = "";
    for (var g = 0; g <= 3; g++) {
      var gy = padT + (g * (h - padT - padB)) / 3;
      var gv = Math.round(max - (g * max) / 3);
      gridLines += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#eef2f9" stroke-width="1"/>' +
        '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="' + fs + '" fill="#98a2b3">' + gv + '</text>';
    }
    var dots = pts.map(function (p) {
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" fill="#2f5d8a"/>';
    }).join("");
    var xlabels = labels.map(function (l, i) {
      if (labels.length > 8 && i % skip !== 0) return "";
      var x = padL + i * stepX;
      return '<text x="' + x.toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="' + fs + '" fill="#98a2b3">' + escapeHtml(l) + '</text>';
    }).join("");
    return '<svg class="line-chart" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid meet" role="img">' +
      '<defs><linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#1d4e79"/><stop offset="100%" stop-color="#6f9ec4"/></linearGradient><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#1d4e79" stop-opacity="0.22"/><stop offset="100%" stop-color="#1d4e79" stop-opacity="0"/>' +
      '</linearGradient></defs>' +
      gridLines +
      '<polygon points="' + area + '" fill="url(#areaGrad)"/>' +
      '<polyline points="' + line + '" fill="none" stroke="url(#lineGrad)" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>' +
      dots + xlabels + '</svg>';
  }

  // لوحة التحليلات: الأرقام المختصرة والرسوم.
  function renderDashboardPage() {
    var t = getTexts();
    var d = t.dashboard;
    var parts = ['<div class="wrap">'];
    parts.push('<div class="page-head"><h1>' + escapeHtml(d.title) + '</h1><p>' + escapeHtml(d.lead) + '</p></div>');
    parts.push('<div class="sample-badge">◈ ' + escapeHtml(d.sampleNote) + '</div>');
    parts.push('<div class="callout info" style="margin-bottom:22px"><p style="margin:0">' + escapeHtml(d.sampleText) + '</p></div>');

    parts.push('<div class="kpi-row">');
    d.kpis.forEach(function (k) {
      parts.push('<div class="kpi"><div class="lbl">' + escapeHtml(k.label) + '</div><div class="val">' + escapeHtml(k.value) + '</div></div>');
    });
    parts.push('</div>');

    parts.push('<div class="chart-grid">');
    parts.push('<div class="chart-card"><h3>' + escapeHtml(d.charts.type) + '</h3>' + drawDonutChart(d.byType) + '</div>');
    parts.push('<div class="chart-card"><h3>' + escapeHtml(d.charts.platform) + '</h3>' + drawBarChart(d.byPlatform) + '</div>');
    parts.push('<div class="chart-card"><h3>' + escapeHtml(d.charts.severity) + '</h3>' + drawColumnChart(d.bySeverity) + '</div>');
    parts.push('<div class="chart-card"><h3>' + escapeHtml(d.charts.age) + '</h3>' + drawColumnChart(d.byAge) + '</div>');
    parts.push('<div class="chart-card chart-wide"><h3>' + escapeHtml(d.charts.trend) + '</h3>' + drawLineChart(d.trend, d.trendMonths) + '</div>');
    parts.push('</div>');

    parts.push('<div class="card" style="margin-top:18px"><h3 class="section-title" style="font-size:16px">' + escapeHtml(d.insightsTitle) + '</h3><ul class="insights">');
    d.insights.forEach(function (s) {
      parts.push('<li><span class="mk">▸</span><span>' + escapeHtml(s) + '</span></li>');
    });
    parts.push('</ul></div>');

    parts.push('</div>');
    return parts.join("");
  }

  /* ---------- render ---------- */
  // صفحة الخلفية: من أين جاء التنمر الإلكتروني، مع الخط الزمني والقوانين.
  function renderHistoryPage() {
    var t = getTexts();
    var h = t.history;
    var parts = ['<div class="wrap">'];
    parts.push('<div class="page-head"><h1>' + escapeHtml(h.title) + '</h1><p>' + escapeHtml(h.lead) + '</p></div>');

    parts.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + escapeHtml(h.originTitle) + '</h2>');
    parts.push('<div class="card origin-card"><p class="origin-text">' + escapeHtml(h.originText) + '</p><p class="origin-note">' + escapeHtml(h.originNote) + '</p></div></section>');

    parts.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + escapeHtml(h.timelineTitle) + '</h2>');
    parts.push('<p class="section-lead">' + escapeHtml(h.timelineLead) + '</p><ol class="timeline">');
    h.timeline.forEach(function (it) {
      parts.push('<li><span class="tl-year">' + escapeHtml(it.year) + '</span>' +
        '<div class="tl-body"><h3>' + escapeHtml(it.title) + '</h3><p>' + escapeHtml(it.text) + '</p></div></li>');
    });
    parts.push('</ol></section>');

    parts.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + escapeHtml(h.lawTitle) + '</h2>');
    parts.push('<p class="section-lead">' + escapeHtml(h.lawLead) + '</p><div class="grid grid-2">');
    h.law.forEach(function (it) {
      parts.push('<div class="card law-card"><h3>' + escapeHtml(it.title) + '</h3><p>' + escapeHtml(it.text) + '</p>' +
        '<span class="law-src">' + escapeHtml(it.src) + '</span></div>');
    });
    parts.push('</div></section>');

    parts.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + escapeHtml(h.egyptTitle) + '</h2>');
    parts.push('<p class="section-lead">' + escapeHtml(h.egyptLead) + '</p><div class="grid grid-3">');
    h.egypt.forEach(function (it) {
      parts.push('<div class="card law-card eg"><h3>' + escapeHtml(it.title) + '</h3><p>' + escapeHtml(it.text) + '</p></div>');
    });
    parts.push('</div></section>');

    parts.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + escapeHtml(h.sourcesTitle) + '</h2>');
    parts.push('<p class="section-lead">' + escapeHtml(h.sourcesNote) + '</p><div class="card"><ul class="src-list">');
    h.sources.forEach(function (it) {
      parts.push('<li><a href="' + escapeHtml(it.url) + '" target="_blank" rel="noopener">' + escapeHtml(it.label) + '</a></li>');
    });
    parts.push('</ul></div></section>');

    parts.push('</div>');
    return parts.join("");
  }

  // الموجّه: يقرأ العنوان ويعرض الصفحة المناسبة، ويطبّق الثيم واللغة.
  function renderCurrentPage() {
    PALETTE = buildChartPalette();
    var route = getCurrentRoute();
    var app = document.getElementById("app");
    var html = "";

    switch (route.page) {
      case "types": html = renderTypesPage(); break;
      case "history": html = renderHistoryPage(); break;
      case "type": html = renderTypePage(route.id); break;
      case "guide": html = renderGuidePage(); break;
      case "report": html = renderReportPage(); break;
      case "rights": html = renderRightsPage(); break;
      case "dashboard": html = renderDashboardPage(); break;
      default: html = renderHomePage();
    }

    app.innerHTML = '<div class="fade-in">' + html + '</div>';
    renderHeaderAndFooter();

    if (route.page === "guide") renderGuideChecklist();
    if (route.page === "report") { attachReportFormHandlers(); renderSavedReports(); }

    document.documentElement.setAttribute("dir", getTexts().dir);
    document.documentElement.setAttribute("lang", getTexts().lang);
    window.scrollTo(0, 0);
  }

  // تبديل اللغة بين العربية والإنجليزية مع حفظ الاختيار.
  function switchLanguage() {
    state.lang = state.lang === "ar" ? "en" : "ar";
    try { window.localStorage.setItem("cyberaware-lang", state.lang); } catch (e) {}
    renderCurrentPage();
  }

  // الانتقال إلى صفحة أخرى من داخل الكود.
  function navigateTo(route) {
    location.hash = "#/" + route;
    renderCurrentPage();
  }

  window.CyberAware = {
    navigateTo: navigateTo,
    switchLanguage: switchLanguage,
    toggleThemes: function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      state.themeOpen = !state.themeOpen;
      renderHeaderAndFooter();
    },
    setTheme: function (name) {
      if (THEMES.indexOf(name) < 0) return;
      state.theme = name;
      state.themeOpen = false;
      try { window.localStorage.setItem("cyberaware-theme", name); } catch (e) {}
      applySavedTheme();
      PALETTE = buildChartPalette();
      renderCurrentPage();
    },
    askClear: function () { state.confirmClear = true; renderSavedReports(); },
    clearReports: function (confirmed) {
      state.confirmClear = false;
      if (confirmed) { try { window.localStorage.removeItem(REPORTS_KEY); } catch (e) {} }
      renderSavedReports();
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    applySavedTheme();
    document.addEventListener("click", function (ev) {
      if (state.themeOpen && !(ev.target.closest && ev.target.closest(".theme-wrap"))) {
        state.themeOpen = false;
        renderHeaderAndFooter();
      }
    });
    document.documentElement.setAttribute("dir", getTexts().dir);
    document.documentElement.setAttribute("lang", getTexts().lang);
    renderCurrentPage();
    window.addEventListener("hashchange", renderCurrentPage);
  });
})();
