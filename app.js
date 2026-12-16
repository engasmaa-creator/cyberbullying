/* ============================================================
   CyberAware — router, renderers, charts, form, language toggle
   ============================================================ */

(function () {
  "use strict";

  var DEFAULT_LANG = "ar";
  var THEMES = ["sea", "sunset", "nature", "sky"];
  var state = { lang: DEFAULT_LANG, theme: "sea", checklist: [false, false, false, false], confirmClear: false };

  try {
    var savedTheme = window.localStorage.getItem("cyberaware-theme");
    if (THEMES.indexOf(savedTheme) >= 0) state.theme = savedTheme;
  } catch (e) {}

  function applyTheme() {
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

  function T() { return SITE[state.lang]; }
  function types() { return TYPE_CONTENT[state.lang]; }
  function typeById(id) {
    var list = types();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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
  function icon(name) { return ICONS[name] || ICONS.chat; }

  /* ---------- brand mark ---------- */
  var uid = 0;
  function logoMark(cls) {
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
  function heroArt() {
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
  function renderChrome() {
    var t = T();
    var nav = t.nav;
    var route = currentRoute();

    var header = document.getElementById("site-header");
    header.innerHTML =
      '<div class="header-inner">' +
        '<div class="brand" onclick="CyberAware.go(\'home\')" role="button" tabindex="0" aria-label="' + esc(t.siteName) + '">' +
          logoMark() +
          '<div class="brand-text"><div class="brand-name">' + esc(t.siteName) + '</div><div class="brand-tag">' + esc(t.siteTag) + '</div></div>' +
        '</div>' +
        '<nav class="nav" aria-label="Main">' +
          navLink("home", nav.home, route) +
          navLink("types", nav.types, route) +
          navLink("history", nav.history, route) +
          navLink("guide", nav.guide, route) +
          navLink("report", nav.report, route) +
          navLink("rights", nav.rights, route) +
          navLink("dashboard", nav.dashboard, route) +
        '</nav>' +
        '<div class="theme-wrap">' +
          '<button class="theme-btn" onclick="CyberAware.toggleThemes(event)" aria-label="' + esc(t.themes.title) + '" aria-expanded="' + (state.themeOpen ? "true" : "false") + '">' +
            '<span class="sw sw-' + state.theme + '"></span><span class="label">' + esc(t.themes.title) + '</span>' +
          '</button>' +
          '<div class="theme-menu' + (state.themeOpen ? " open" : "") + '" id="theme-menu">' +
            '<div class="hint">' + esc(t.themes.hint) + '</div>' +
            THEMES.map(function (k) {
              return '<button class="theme-opt' + (state.theme === k ? " active" : "") + '" onclick="CyberAware.setTheme(\'' + k + '\')">' +
                '<span class="sw2 sw-' + k + '"></span>' + esc(t.themes[k]) + '</button>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<button class="lang-btn" onclick="CyberAware.toggleLang()" aria-label="' + esc(t.langButton) + '">' + esc(t.langButton) + '</button>' +
      '</div>';

    document.getElementById("site-footer").innerHTML =
      '<div class="wrap">' +
        '<div class="footer-brand">' + logoMark("sm") + '<div><strong>' + esc(t.siteName) + '</strong><div class="footer-tag">' + esc(t.siteTag) + '</div></div></div>' +
        '<div>' + esc(t.footer.line1) + '</div>' +
        '<div class="hot">' + esc(t.footer.hotlines) + '</div>' +
        '<div>' + esc(t.footer.line2) + '</div>' +
      '</div>';
  }

  function navLink(page, label, route) {
    var active = route.page === page || (page === "types" && route.page === "type") ? ' class="active"' : "";
    return '<a href="#/' + page + '"' + active + '>' + esc(label) + '</a>';
  }

  /* ---------- routing ---------- */
  function currentRoute() {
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
  function viewHome() {
    var t = T();
    var h = t.home;
    var out = [];

    out.push('<div class="hero"><div class="wrap"><div class="hero-grid">');
    out.push('<div class="hero-copy">');
    out.push('<span class="badge"><span class="dotpulse"></span>' + esc(h.badge) + '</span>');
    var headline = esc(h.title);
    if (h.hl) {
      var hl = esc(h.hl);
      if (headline.indexOf(hl) >= 0) headline = headline.replace(hl, '<span class="hl">' + hl + '</span>');
    }
    out.push('<h1>' + headline + '</h1>');
    out.push('<p class="lead">' + esc(h.lead) + '</p>');
    out.push('<div class="hero-actions">');
    out.push('<a class="btn" href="#/types">' + esc(h.cta1) + '</a>');
    out.push('<a class="btn btn-ghost" href="#/report">' + esc(h.cta2) + '</a>');
    out.push('</div></div>');
    out.push('<div class="hero-art">' + heroArt() + '</div>');
    out.push('</div></div></div>');

    out.push('<div class="wrap">');

    out.push('<div class="stat-band">');
    h.stats.forEach(function (s) {
      out.push('<div class="stat"><div class="num">' + esc(s.value) + '</div><div class="lbl">' + esc(s.label) + '</div>' +
        (s.src ? '<div class="stat-src">' + esc(s.src) + '</div>' : '') + '</div>');
    });
    out.push('</div>');

    out.push('<section class="block types-ledger-block">');
    out.push('<div class="ledger-head"><h2 class="section-title"><span class="bar"></span>' + esc(h.typesTitle) + '</h2>');
    out.push('<p class="section-lead">' + esc(h.typesLead) + '</p></div>');
    out.push('<div class="types-ledger">');
    types().forEach(function (ty, i) {
      out.push(typeRow(ty, i));
    });
    out.push('</div></section>');

    out.push('<section class="block">');
    out.push('<h2 class="section-title"><span class="bar"></span>' + esc(h.sectionsTitle) + '</h2>');
    out.push('<div class="index-list">');
    var secIcons = { types: "users", history: "book", guide: "shield-check", report: "flag", rights: "speech", dashboard: "database" };
    h.sections.forEach(function (s, si) {
      out.push('<a class="index-row" href="#/' + s.page + '">' +
        '<span class="idx-n">' + ("0" + (si + 1)).slice(-2) + '</span>' +
        '<span class="idx-body"><h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p></span>' +
        '<span class="idx-go">' + icon("arrow") + '</span></a>');
    });
    out.push('</div></section>');

    out.push('<section class="block"><div class="callout warn">');
    out.push('<h3>' + esc(h.helpTitle) + '</h3>');
    out.push('<p>' + esc(h.helpText) + '</p>');
    out.push('<p style="margin:0;font-weight:700">108 · 16000 · 122</p>');
    out.push('</div></section>');

    out.push('</div>');
    return out.join("");
  }

  function typeCard(ty) {
    var t = T();
    return '<button class="type-card accent-' + ty.id + '" onclick="CyberAware.go(\'type/' + ty.id + '\')">' +
      '<span class="type-wm" aria-hidden="true">' + icon(ty.icon) + '</span>' +
      '<div class="type-icon">' + icon(ty.icon) + '</div>' +
      '<span class="type-tag">' + esc(ty.tag) + '</span>' +
      '<h3>' + esc(ty.name) + '</h3>' +
      '<p>' + esc(ty.blurb) + '</p>' +
      '<span class="type-more">' + esc(t.typesPage.open) + icon("arrow") + '</span>' +
      '</button>';
  }

  function typeRow(ty, i) {
    var t = T();
    return '<a class="type-row" href="#/type/' + ty.id + '">' +
      '<span class="row-idx">' + ("0" + (i + 1)).slice(-2) + '</span>' +
      '<span class="row-icon">' + icon(ty.icon) + '</span>' +
      '<span class="row-body"><h3>' + esc(ty.name) + '</h3><p>' + esc(ty.blurb) + '</p></span>' +
      '<span class="row-go">' + esc(t.typesPage.open) + icon("arrow") + '</span>' +
      '</a>';
  }

  function viewTypes() {
    var t = T();
    var out = ['<div class="wrap">'];
    out.push('<div class="page-head"><h1>' + esc(t.typesPage.title) + '</h1><p>' + esc(t.typesPage.lead) + '</p></div>');
    out.push('<div class="grid grid-3">');
    types().forEach(function (ty) { out.push(typeCard(ty)); });
    out.push('</div></div>');
    return out.join("");
  }

  function viewType(id) {
    var t = T();
    var ty = typeById(id);
    if (!ty) return viewTypes();
    var L = t.typesPage.labels;
    var out = ['<div class="wrap">'];

    out.push('<button class="back-link" onclick="CyberAware.go(\'types\')">' + icon("back") + esc(t.typesPage.back) + '</button>');

    out.push('<div class="detail-head accent-' + ty.id + '">');
    out.push('<div class="head-icon">' + icon(ty.icon) + '</div>');
    out.push('<div class="head-body"><h1>' + esc(ty.name) + '</h1>');
    out.push('<p class="head-lead">' + esc(ty.lead || ty.blurb) + '</p></div>');
    out.push('</div>');

    out.push('<div class="detail-grid">');

    out.push('<div class="pull span-2"><h2 class="kicker">' + esc(L.definition) + '</h2><p>' + esc(ty.definition) + '</p></div>');

    out.push('<div class="plain-block"><h2 class="kicker">' + esc(L.examples) + '</h2><ul class="plain-list">');
    ty.examples.forEach(function (x) { out.push('<li>' + esc(x) + '</li>'); });
    out.push('</ul></div>');

    out.push('<div class="plain-block"><h2 class="kicker">' + esc(L.effects) + '</h2><ul class="chip-list">');
    ty.effects.forEach(function (x) { out.push('<li>' + esc(x) + '</li>'); });
    out.push('</ul></div>');

    out.push('<div class="actions-block span-2"><h2 class="kicker">' + esc(L.how) + '</h2>');
    out.push('<p class="actions-line">' + esc(ty.actions) + '</p></div>');

    out.push('</div>');

    out.push('<div class="phenomenon" style="margin-top:18px">');
    out.push('<h2 class="section-title" style="font-size:16px"><span class="bar"></span>' + esc(L.phenomenon) + '</h2>');
    out.push('<h3>' + esc(ty.phenomenon.title) + '</h3>');
    out.push('<p>' + esc(ty.phenomenon.text) + '</p>');
    if (ty.phenomenon.stat) {
      out.push('<div class="big-stat"><div class="n">' + esc(ty.phenomenon.stat) + '</div><div class="t">' + esc(ty.phenomenon.statText) + '</div></div>');
    }
    out.push('</div>');

    if (ty.extra) {
      out.push('<div class="card" style="margin-top:18px"><div class="detail-section"><h2>' + esc(ty.extra.title) + '</h2><ul>');
      ty.extra.items.forEach(function (x) { out.push('<li>' + esc(x) + '</li>'); });
      out.push('</ul></div></div>');
    }

    out.push('<div class="band" style="margin-top:18px">');
    out.push('<h2 class="kicker">' + esc(L.authorities) + '</h2>');
    out.push('<ul class="facts">');
    ty.authorities.forEach(function (a) {
      out.push('<li><span class="dot"></span><span>' + esc(a) + '</span></li>');
    });
    out.push('</ul></div>');

    if (ty.story) {
      out.push('<div class="inset story-card" style="margin-top:18px">');
      out.push('<h2 class="kicker">' + esc(L.experiences) + '</h2>');
      out.push('<p class="story-note">' + esc(L.experiencesNote) + '</p>');
      out.push('<p class="story-text">' + esc(ty.story.text) + '</p>');
      if (ty.story.worked) { out.push('<p class="story-worked"><span>' + esc(L.worked) + '</span> ' + esc(ty.story.worked) + '</p>'); }
      out.push('<p class="story-help">' + esc(L.helpLine) + '</p>');
      out.push('</div>');
    }

    out.push('<div class="statement" style="margin-top:18px"><span class="lbl">' + esc(L.awareness) + '</span><p>' + esc(ty.awareness) + '</p></div>');

    out.push('<div class="fineprint" style="margin-top:18px"><h2 class="kicker">' + esc(L.sources) + '</h2><ul class="sources">');
    ty.sources.forEach(function (s) { out.push('<li>' + esc(s) + '</li>'); });
    out.push('</ul></div></div>');

    // prev / next type + report call to action
    var list = types();
    var idx = -1;
    for (var k = 0; k < list.length; k++) if (list[k].id === ty.id) idx = k;
    var prev = idx > 0 ? list[idx - 1] : null;
    var next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;

    out.push('<div class="type-nav">');
    out.push('<div class="type-nav-side">');
    if (prev) out.push('<button class="nav-type" onclick="CyberAware.go(\'type/' + prev.id + '\')">' + icon("back") + '<span><small>' + esc(t.typesPage.back) + '</small>' + esc(prev.name) + '</span></button>');
    out.push('</div>');
    out.push('<a class="btn btn-primary" href="#/report">' + esc(t.report.title) + '</a>');
    out.push('<div class="type-nav-side end">');
    if (next) out.push('<button class="nav-type next" onclick="CyberAware.go(\'type/' + next.id + '\')"><span><small>' + esc(t.typesPage.open) + '</small>' + esc(next.name) + '</span>' + icon("arrow") + '</button>');
    out.push('</div>');
    out.push('</div>');

    out.push('</div>');
    return out.join("");
  }

  function viewGuide() {
    var t = T();
    var g = t.guide;
    var out = ['<div class="wrap">'];
    out.push('<div class="page-head"><h1>' + esc(g.title) + '</h1><p>' + esc(g.lead) + '</p></div>');

    out.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + esc(g.stepsTitle) + '</h2><div class="steps-row-wrap"><ol class="steps-row">');
    g.steps.forEach(function (s) {
      out.push('<li><strong>' + esc(s.t) + '</strong> — ' + esc(s.d) + '</li>');
    });
    out.push('</ol></div></section>');

    out.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + esc(g.quickTitle) + '</h2>');
    out.push('<p class="section-lead">' + esc(g.quickLead) + '</p><div class="grid grid-3">');
    types().forEach(function (ty) {
      out.push('<div class="card"><div class="type-icon" style="width:38px;height:38px;border-radius:10px;margin-bottom:10px">' + icon(ty.icon) + '</div>' +
        '<h3 style="font-size:15.5px;margin-bottom:10px">' + esc(ty.name) + '</h3><ul style="font-size:14px;color:#3b4763">');
      ty.how.slice(0, 3).forEach(function (x) {
        out.push('<li>' + esc(x) + '</li>');
      });
      out.push('</ul><div style="margin-top:12px"><a href="#/type/' + ty.id + '">' + esc(t.typesPage.open) + '</a></div></div>');
    });
    out.push('</div></section>');

    out.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + esc(g.safetyTitle) + '</h2>');
    out.push('<p class="section-lead">' + esc(g.safetyLead) + '</p>');
    out.push('<div class="grid grid-2" style="margin-bottom:16px">');
    out.push('<div class="plain-block"><h3 class="kicker">' + esc(g.risksTitle) + '</h3><dl class="def-list">');
    g.risks.forEach(function (r) {
      out.push('<div class="def-row"><strong>' + esc(r.t) + '</strong><p>' + esc(r.d) + '</p></div>');
    });
    out.push('</dl></div>');
    out.push('<div class="plain-block"><h3 class="kicker">' + esc(g.effectsTitle) + '</h3><ul class="tick-list">');
    g.safetyEffects.forEach(function (x) { out.push('<li>' + esc(x) + '</li>'); });
    out.push('</ul><h3 style="font-size:15.5px;margin:16px 0 12px">' + esc(g.habitsTitle) + '</h3><ul style="font-size:14.5px">');
    g.habits.forEach(function (x) { out.push('<li>' + esc(x) + '</li>'); });
    out.push('</ul></div></div>');
    out.push('</section>');

    out.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + esc(g.checklistTitle) + '</h2>');
    out.push('<p class="section-lead">' + esc(g.checklistLead) + '</p>');
    out.push('<div id="checklist-host"></div>');
    out.push('<div class="score-box"><div class="val" id="score-val">0/4</div><div class="txt" id="score-txt">' + esc(g.scoreText[0]) + '</div></div>');
    out.push('<div class="callout info" style="margin-top:16px"><p style="margin:0">' + esc(g.safetyMsg) + '</p></div>');
    out.push('</section>');

    out.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + esc(g.hotlineTitle) + '</h2><div class="hotline-row">');
    g.hotlines.forEach(function (h) {
      out.push('<div class="hotline"><div class="num">' + esc(h.n) + '</div><div class="body"><strong>' + esc(h.t) + '</strong><span>' + esc(h.d) + '</span></div></div>');
    });
    out.push('</div>');
    out.push('<p class="section-lead" style="margin-top:10px">' + esc(g.hotlineNote) + '</p>');
    out.push('</section>');

    out.push('</div>');
    return out.join("");
  }

  function renderChecklist() {
    var g = T().guide;
    var host = document.getElementById("checklist-host");
    if (!host) return;
    var html = "";
    g.checklist.forEach(function (item, i) {
      var on = state.checklist[i] ? " on" : "";
      html += '<label class="check-item' + on + '"><input type="checkbox" data-idx="' + i + '"' + (state.checklist[i] ? " checked" : "") + '><span>' + esc(item) + '</span></label>';
    });
    host.innerHTML = html;
    var boxes = host.querySelectorAll('input[type="checkbox"]');
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].addEventListener("change", function (ev) {
        var idx = parseInt(ev.target.getAttribute("data-idx"), 10);
        state.checklist[idx] = ev.target.checked;
        updateScore();
        var lbl = ev.target.parentNode;
        if (ev.target.checked) lbl.classList.add("on"); else lbl.classList.remove("on");
      });
    }
    updateScore();
  }

  function updateScore() {
    var g = T().guide;
    var n = state.checklist.filter(Boolean).length;
    var v = document.getElementById("score-val");
    var x = document.getElementById("score-txt");
    if (!v || !x) return;
    v.textContent = n + "/4";
    x.textContent = g.scoreText[n];
  }

  function viewReport() {
    var t = T();
    var r = t.report;
    function opts(list) {
      return list.map(function (o, i) {
        return '<option value="' + (i === 0 ? "" : esc(o)) + '"' + (i === 0 ? ' disabled selected' : "") + '>' + esc(o) + '</option>';
      }).join("");
    }
    var out = ['<div class="wrap">'];
    out.push('<div class="page-head"><h1>' + esc(r.title) + '</h1><p>' + esc(r.lead) + '</p></div>');
    out.push('<div class="grid grid-2">');
    out.push('<div class="form-card">');
    out.push('<p class="notice">' + esc(r.notice) + '</p>');
    out.push('<form id="reportForm" novalidate>');
    out.push('<label class="fld" for="ageGroup">' + esc(r.ageGroup) + '</label><select id="ageGroup">' + opts(r.ageOptions) + '</select>');
    out.push('<label class="fld" for="platform">' + esc(r.platform) + '</label><select id="platform">' + opts(r.platformOptions) + '</select>');
    out.push('<label class="fld" for="bullyingType">' + esc(r.type) + '</label><select id="bullyingType">' + opts(r.typeOptions) + '</select>');
    out.push('<label class="fld" for="severity">' + esc(r.severity) + '</label><select id="severity">' + opts(r.severityOptions) + '</select>');
    out.push('<label class="fld" for="description">' + esc(r.description) + '</label>');
    out.push('<textarea id="description" placeholder="' + esc(r.descriptionPlaceholder) + '" maxlength="1000"></textarea>');
    out.push('<div class="form-error" id="formError">' + esc(r.error) + '</div>');
    out.push('<button type="submit">' + esc(r.submit) + '</button>');
    out.push('</form>');
    out.push('<div class="success" id="successMessage"><h3>' + esc(r.successTitle) + '</h3><p>' + esc(r.successText) + '</p><p>' + esc(r.successNote) + '</p></div>');
    out.push('<p class="privacy">' + esc(r.privacy) + '</p>');
    out.push('</div>');

    out.push('<div>');
    out.push('<div class="callout warn" style="margin-bottom:16px"><h3>' + esc(r.realHelpTitle) + '</h3><p style="margin:0">' + esc(r.realHelp) + '</p></div>');
    out.push('<div class="card"><h3 style="font-size:15.5px;margin-bottom:12px">' + esc(r.stepsTitle) + '</h3><ol class="steps">');
    r.steps.forEach(function (s) { out.push('<li>' + esc(s) + '</li>'); });
    out.push('</ol></div>');
    out.push('</div>');
    out.push('</div>');

    out.push('<section class="block" style="margin-top:26px"><div class="card saved-card">');
    out.push('<div class="saved-head">');
    out.push('<div class="saved-head-text"><h3>' + esc(r.savedTitle) + '</h3><p class="saved-lead">' + esc(r.savedLead) + '</p></div>');
    out.push('<div class="saved-count"><span class="count-pill" id="savedCount">0</span><span class="count-lbl">' + esc(r.savedCount) + '</span></div>');
    out.push('</div>');
    out.push('<div id="savedList"></div>');
    out.push('<div class="saved-actions" id="savedActions"></div>');
    out.push('</div></section>');

    out.push('</div>');
    return out.join("");
  }

  /* ---------- saved demo reports (this browser only) ---------- */
  var REPORTS_KEY = "cyberaware-demo-reports";

  function loadReports() {
    try {
      var raw = window.localStorage.getItem(REPORTS_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Object.prototype.toString.call(arr) === "[object Array]" ? arr : [];
    } catch (e) { return []; }
  }

  function writeReports(list) {
    try { window.localStorage.setItem(REPORTS_KEY, JSON.stringify(list.slice(0, 50))); return true; }
    catch (e) { return false; }
  }

  function reportDate(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return "";
    try {
      return d.toLocaleString(state.lang === "ar" ? "ar-EG" : "en-GB", {
        day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
      });
    } catch (e) { return d.toISOString().slice(0, 16).replace("T", " "); }
  }

  function renderSaved() {
    var r = T().report;
    var list = loadReports();
    var countEl = document.getElementById("savedCount");
    if (countEl) countEl.textContent = list.length;

    var host = document.getElementById("savedList");
    if (host) {
      if (!list.length) {
        host.innerHTML = '<p class="saved-empty">' + esc(r.savedEmpty) + '</p>';
      } else {
        var sevClass = ["low", "med", "high", "unsure"];
        var rows = list.map(function (item) {
          var typeLabel = r.typeOptions[item.t] || "";
          var platLabel = r.platformOptions[item.p] || "";
          var sevLabel = r.severityOptions[item.s] || "";
          var cls = sevClass[item.s - 1] || "unsure";
          return '<tr>' +
            '<td data-label="' + esc(r.savedCols.type) + '"><span class="cell-strong">' + esc(typeLabel) + '</span></td>' +
            '<td data-label="' + esc(r.savedCols.platform) + '">' + esc(platLabel) + '</td>' +
            '<td data-label="' + esc(r.savedCols.severity) + '"><span class="sev sev-' + cls + '">' + esc(sevLabel) + '</span></td>' +
            '<td data-label="' + esc(r.savedCols.date) + '" class="cell-date">' + esc(reportDate(item.ts)) + '</td>' +
            '</tr>';
        }).join("");
        host.innerHTML = '<div class="saved-table-wrap"><table class="saved-table"><thead><tr>' +
          '<th>' + esc(r.savedCols.type) + '</th>' +
          '<th>' + esc(r.savedCols.platform) + '</th>' +
          '<th>' + esc(r.savedCols.severity) + '</th>' +
          '<th>' + esc(r.savedCols.date) + '</th>' +
          '</tr></thead><tbody>' + rows + '</tbody></table></div>';
      }
    }

    var actions = document.getElementById("savedActions");
    if (actions) {
      if (!list.length) {
        actions.innerHTML = "";
      } else if (state.confirmClear) {
        actions.innerHTML = '<span class="saved-confirm-text">' + esc(r.savedConfirm) + '</span>' +
          '<button type="button" class="btn-sm danger" onclick="CyberAware.clearReports(true)">' + esc(r.savedConfirmYes) + '</button>' +
          '<button type="button" class="btn-sm" onclick="CyberAware.clearReports(false)">' + esc(r.savedConfirmNo) + '</button>';
      } else {
        actions.innerHTML = '<button type="button" class="btn-sm" onclick="CyberAware.askClear()">' + esc(r.savedClear) + '</button>';
      }
    }
  }

  function bindForm() {
    var form = document.getElementById("reportForm");
    if (!form) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var r = T().report;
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
      var saved = loadReports();
      saved.unshift(entry);
      var stored = writeReports(saved);

      ok.classList.add("show");
      ok.innerHTML = '<h3>' + esc(r.successTitle) + '</h3><p>' + esc(r.successText) + '</p>' +
        '<p>' + esc(stored ? r.successNote : r.error) + '</p>';
      form.reset();
      var sels = form.querySelectorAll("select");
      for (var i = 0; i < sels.length; i++) sels[i].selectedIndex = 0;
      state.confirmClear = false;
      renderSaved();
      ok.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  function viewRights() {
    var t = T();
    var R = t.rights;
    var out = ['<div class="wrap">'];
    out.push('<div class="page-head"><h1>' + esc(R.title) + '</h1><p>' + esc(R.lead) + '</p></div>');
    out.push('<h2 class="section-title" style="margin-bottom:16px"><span class="bar"></span>' + esc(R.cardsTitle) + '</h2>');

    out.push('<div class="rights-grid">');
    R.rights.forEach(function (r) {
      out.push('<div class="card right-card">');
      out.push('<h2><span class="type-icon" style="width:34px;height:34px;border-radius:9px;margin:0">' + icon(r.icon) + '</span>' + esc(r.name) + '</h2>');
      out.push('<p class="short">' + esc(r.short) + '</p>');
      out.push('<h4>' + (state.lang === "ar" ? "التعريف" : "Definition") + '</h4>');
      out.push('<p>' + esc(r.definition) + '</p>');
      out.push('<h4>' + (state.lang === "ar" ? "لماذا هي مهمة؟" : "Why it matters") + '</h4>');
      out.push('<p style="margin-bottom:0">' + esc(r.why) + '</p>');
      out.push('<h4>' + (state.lang === "ar" ? "كيف تحمي هذا الحق؟" : "How to protect this right") + '</h4>');
      out.push('<ul>');
      r.points.forEach(function (p) { out.push('<li>' + esc(p) + '</li>'); });
      out.push('</ul>');
      if (r.msg) {
        out.push('<div class="callout info" style="margin-top:14px"><p style="margin:0">' + esc(r.msg) + '</p></div>');
      }
      if (r.link) {
        var linked = typeById(r.link);
        out.push('<div style="margin-top:14px"><a href="#/type/' + r.link + '">' + esc(linked ? linked.name : T().typesPage.open) + ' →</a></div>');
      }
      if (r.linkPage) {
        out.push('<div style="margin-top:14px"><a href="#/' + r.linkPage + '">' + esc(T().nav.guide) + '</a></div>');
      }
      out.push('</div>');
    });

    out.push('<div style="margin-top:8px"><a class="btn btn-primary" href="#/report">' + esc(R.reportCta) + '</a></div>');
    out.push('</div>');
    return out.join("");
  }

  /* ---------- charts ---------- */
  function cssVar(name, fallback) {
    try {
      var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return v || fallback;
    } catch (e) { return fallback; }
  }
  function mix(hex, ratio) {
    // blend a hex colour toward white by ratio (0..1)
    var h = (hex || "#1d4e79").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    var f = function (c) { return Math.round(c + (255 - c) * ratio); };
    return "rgb(" + f(r) + "," + f(g) + "," + f(b) + ")";
  }
  function palette() {
    var p = cssVar("--primary", "#1d4e79");
    var a = cssVar("--accent", "#12324f");
    return [p, a, mix(p, 0.18), mix(a, 0.30), mix(p, 0.42), mix(a, 0.50), mix(p, 0.62)];
  }
  var PALETTE = palette();

  function donutChart(items) {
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
        '<span class="nm">' + esc(it.label) + '</span><span class="vl">' + it.value + '%</span></div>';
    });
    html += '</div></div>';
    return html;
  }

  function barChart(items, unit) {
    var max = Math.max.apply(null, items.map(function (i) { return i.value; }));
    var html = '<div class="bars">';
    items.forEach(function (it, i) {
      var w = (it.value / max) * 100;
      html += '<div class="bar-row"><span class="nm">' + esc(it.label) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="width:' + w.toFixed(1) + '%;background:' + PALETTE[i % PALETTE.length] + '"></span></span>' +
        '<span class="vl">' + it.value + (unit || "%") + '</span></div>';
    });
    html += '</div>';
    return html;
  }

  function columnChart(items, unit) {
    var max = Math.max.apply(null, items.map(function (i) { return i.value; }));
    var html = '<div class="cols">';
    items.forEach(function (it, i) {
      var h = (it.value / max) * 100;
      var colColour = PALETTE[i % PALETTE.length];
      html += '<div class="col"><span class="v">' + it.value + (unit || "%") + '</span>' +
        '<span class="bar" style="height:' + h.toFixed(1) + '%;background:linear-gradient(180deg,' + colColour + ',' + colColour + 'cc)"></span>' +
        '<span class="cap">' + esc(it.label) + '</span></div>';
    });
    html += '</div>';
    return html;
  }

  function lineChart(values, labels) {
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
      return '<text x="' + x.toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="' + fs + '" fill="#98a2b3">' + esc(l) + '</text>';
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

  function viewDashboard() {
    var t = T();
    var d = t.dashboard;
    var out = ['<div class="wrap">'];
    out.push('<div class="page-head"><h1>' + esc(d.title) + '</h1><p>' + esc(d.lead) + '</p></div>');
    out.push('<div class="sample-badge">◈ ' + esc(d.sampleNote) + '</div>');
    out.push('<div class="callout info" style="margin-bottom:22px"><p style="margin:0">' + esc(d.sampleText) + '</p></div>');

    out.push('<div class="kpi-row">');
    d.kpis.forEach(function (k) {
      out.push('<div class="kpi"><div class="lbl">' + esc(k.label) + '</div><div class="val">' + esc(k.value) + '</div></div>');
    });
    out.push('</div>');

    out.push('<div class="chart-grid">');
    out.push('<div class="chart-card"><h3>' + esc(d.charts.type) + '</h3>' + donutChart(d.byType) + '</div>');
    out.push('<div class="chart-card"><h3>' + esc(d.charts.platform) + '</h3>' + barChart(d.byPlatform) + '</div>');
    out.push('<div class="chart-card"><h3>' + esc(d.charts.severity) + '</h3>' + columnChart(d.bySeverity) + '</div>');
    out.push('<div class="chart-card"><h3>' + esc(d.charts.age) + '</h3>' + columnChart(d.byAge) + '</div>');
    out.push('<div class="chart-card chart-wide"><h3>' + esc(d.charts.trend) + '</h3>' + lineChart(d.trend, d.trendMonths) + '</div>');
    out.push('</div>');

    out.push('<div class="card" style="margin-top:18px"><h3 class="section-title" style="font-size:16px">' + esc(d.insightsTitle) + '</h3><ul class="insights">');
    d.insights.forEach(function (s) {
      out.push('<li><span class="mk">▸</span><span>' + esc(s) + '</span></li>');
    });
    out.push('</ul></div>');

    out.push('</div>');
    return out.join("");
  }

  /* ---------- render ---------- */
  function viewHistory() {
    var t = T();
    var h = t.history;
    var out = ['<div class="wrap">'];
    out.push('<div class="page-head"><h1>' + esc(h.title) + '</h1><p>' + esc(h.lead) + '</p></div>');

    out.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + esc(h.originTitle) + '</h2>');
    out.push('<div class="card origin-card"><p class="origin-text">' + esc(h.originText) + '</p><p class="origin-note">' + esc(h.originNote) + '</p></div></section>');

    out.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + esc(h.timelineTitle) + '</h2>');
    out.push('<p class="section-lead">' + esc(h.timelineLead) + '</p><ol class="timeline">');
    h.timeline.forEach(function (it) {
      out.push('<li><span class="tl-year">' + esc(it.year) + '</span>' +
        '<div class="tl-body"><h3>' + esc(it.title) + '</h3><p>' + esc(it.text) + '</p></div></li>');
    });
    out.push('</ol></section>');

    out.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + esc(h.lawTitle) + '</h2>');
    out.push('<p class="section-lead">' + esc(h.lawLead) + '</p><div class="grid grid-2">');
    h.law.forEach(function (it) {
      out.push('<div class="card law-card"><h3>' + esc(it.title) + '</h3><p>' + esc(it.text) + '</p>' +
        '<span class="law-src">' + esc(it.src) + '</span></div>');
    });
    out.push('</div></section>');

    out.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + esc(h.egyptTitle) + '</h2>');
    out.push('<p class="section-lead">' + esc(h.egyptLead) + '</p><div class="grid grid-3">');
    h.egypt.forEach(function (it) {
      out.push('<div class="card law-card eg"><h3>' + esc(it.title) + '</h3><p>' + esc(it.text) + '</p></div>');
    });
    out.push('</div></section>');

    out.push('<section class="block"><h2 class="section-title"><span class="bar"></span>' + esc(h.sourcesTitle) + '</h2>');
    out.push('<p class="section-lead">' + esc(h.sourcesNote) + '</p><div class="card"><ul class="src-list">');
    h.sources.forEach(function (it) {
      out.push('<li><a href="' + esc(it.url) + '" target="_blank" rel="noopener">' + esc(it.label) + '</a></li>');
    });
    out.push('</ul></div></section>');

    out.push('</div>');
    return out.join("");
  }

  function render() {
    PALETTE = palette();
    var route = currentRoute();
    var app = document.getElementById("app");
    var html = "";

    switch (route.page) {
      case "types": html = viewTypes(); break;
      case "history": html = viewHistory(); break;
      case "type": html = viewType(route.id); break;
      case "guide": html = viewGuide(); break;
      case "report": html = viewReport(); break;
      case "rights": html = viewRights(); break;
      case "dashboard": html = viewDashboard(); break;
      default: html = viewHome();
    }

    app.innerHTML = '<div class="fade-in">' + html + '</div>';
    renderChrome();

    if (route.page === "guide") renderChecklist();
    if (route.page === "report") { bindForm(); renderSaved(); }

    document.documentElement.setAttribute("dir", T().dir);
    document.documentElement.setAttribute("lang", T().lang);
    window.scrollTo(0, 0);
  }

  function toggleLang() {
    state.lang = state.lang === "ar" ? "en" : "ar";
    try { window.localStorage.setItem("cyberaware-lang", state.lang); } catch (e) {}
    render();
  }

  function go(route) {
    location.hash = "#/" + route;
    render();
  }

  window.CyberAware = {
    go: go,
    toggleLang: toggleLang,
    toggleThemes: function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      state.themeOpen = !state.themeOpen;
      renderChrome();
    },
    setTheme: function (name) {
      if (THEMES.indexOf(name) < 0) return;
      state.theme = name;
      state.themeOpen = false;
      try { window.localStorage.setItem("cyberaware-theme", name); } catch (e) {}
      applyTheme();
      PALETTE = palette();
      render();
    },
    askClear: function () { state.confirmClear = true; renderSaved(); },
    clearReports: function (confirmed) {
      state.confirmClear = false;
      if (confirmed) { try { window.localStorage.removeItem(REPORTS_KEY); } catch (e) {} }
      renderSaved();
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme();
    document.addEventListener("click", function (ev) {
      if (state.themeOpen && !(ev.target.closest && ev.target.closest(".theme-wrap"))) {
        state.themeOpen = false;
        renderChrome();
      }
    });
    document.documentElement.setAttribute("dir", T().dir);
    document.documentElement.setAttribute("lang", T().lang);
    render();
    window.addEventListener("hashchange", render);
  });
})();
