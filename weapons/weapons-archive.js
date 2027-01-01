/* ANANTA Wiki — Parameterized Field Research Archive Engine
 * Shared by /weapons/arsenal/, /weapons/modules/, /weapons/items/, /weapons/vehicles/.
 * Strictly scoped to #field-research-archive. Zero interference with official cards/modals.
 */
(function () {
  "use strict";

  var activeFraKeyHandler = null;

  function initArchive(root) {
    var scope = root || document;
    var sec = scope.querySelector("#field-research-archive");
    var cfgEl = scope.querySelector("#fra-config");
    if (!sec || !cfgEl) return;

  var cfg = {};
  try {
    cfg = JSON.parse(cfgEl.textContent || "{}");
  } catch (err) {
    return;
  }

  var L = cfg.labels || {};
  var catalogUrl = cfg.catalogUrl || "";
  if (!catalogUrl) return;
  var PAGE_SIZE = 50; // Clean multiple of 5 desktop columns

  // Single source of truth: concrete Lucide-style linear SVG icons (24x24, stroke-width 1.8)
  var GROUP_ICONS = {
    database: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>',
    gun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 10h16l3 2v2h-5l-1 4h-4l1-4H7l-2 4H2v-3l2-2V10Z"/><path d="M18 10V7h2"/></svg>',
    swords: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/><line x1="19" x2="21" y1="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" x2="9" y1="14" y2="18"/><line x1="7" x2="4" y1="17" y2="20"/><line x1="3" x2="5" y1="19" y2="21"/></svg>',
    rocket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>',
    bomb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="13" r="9"/><path d="M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95"/><path d="m22 2-1.5 1.5"/></svg>',
    hammer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9"/><path d="m18 15 4-4"/><path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>',
    zap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>',
    crosshair: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="22" x2="18" y1="12" y2="12"/><line x1="6" x2="2" y1="12" y2="12"/><line x1="12" x2="12" y1="6" y2="2"/><line x1="12" x2="12" y1="22" y2="18"/></svg>',
    carFront: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"/><path d="M7 14h.01"/><path d="M17 14h.01"/><rect width="18" height="8" x="3" y="10" rx="2"/><path d="M5 18v2"/><path d="M19 18v2"/></svg>',
    bike: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>',
    // Items Index icons (Lucide linear SVG, 24x24, stroke-width 1.8)
    coins: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/></svg>',
    flaskConical: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/></svg>',
    boxes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z"/><path d="m7 16.5-4.74-2.85"/><path d="m7 16.5 5-3"/><path d="M7 16.5v5.17"/><path d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z"/><path d="m17 16.5-5-3"/><path d="m17 16.5 4.74-2.85"/><path d="M17 16.5v5.17"/><path d="M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z"/><path d="M12 8 7.26 5.15"/><path d="m12 8 4.74-2.85"/><path d="M12 13.5V8"/></svg>',
    arrowUpCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m16 12-4-4-4 4"/><path d="M12 16V8"/></svg>',
    gem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    // Fallbacks used by Items index records
    special: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    prop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9"/><path d="m18 15 4-4"/><path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"/></svg>',
    license: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="12" r="2.2"/><path d="M14 10h4M14 14h4"/></svg>',
    outfit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z"/></svg>',
    vehicle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"/><path d="M7 14h.01"/><path d="M17 14h.01"/><rect width="18" height="8" x="3" y="10" rx="2"/><path d="M5 18v2"/><path d="M19 18v2"/></svg>',
    character: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
    neutral: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  };

  // Unified category -> { colorClass, icon } mapping (shared by pills, cards, AND modals!)
  var CATEGORY_VISUALS = {
    all:         { color: "all",        icon: "database" },
    // Weapons
    firearms:    { color: "gun",        icon: "gun" },
    melee:       { color: "melee",      icon: "swords" },
    heavy:       { color: "heavy",      icon: "rocket" },
    special:     { color: "special",    icon: "bomb" },
    improvised:  { color: "improvised", icon: "hammer" },
    // Modules
    assault:     { color: "assault",    icon: "swords" },
    posture:     { color: "posture",    icon: "shield" },
    energy:      { color: "energy",     icon: "zap" },
    ranged:      { color: "ranged",     icon: "crosshair" },
    // Vehicles
    cars:        { color: "vehicle",    icon: "carFront" },
    motorcycles: { color: "moto",       icon: "bike" },
    other:       { color: "otherveh",   icon: "truck" },
    // Items Index
    currency:     { color: "currency",     icon: "coins" },
    consumables:  { color: "consumables",  icon: "flaskConical" },
    materials:    { color: "materials",    icon: "boxes" },
    upgrades:     { color: "upgrades",     icon: "arrowUpCircle" },
    collectibles: { color: "collectibles", icon: "gem" },
    utility:      { color: "utility",      icon: "wrench" },
  };

  var BAD_DISPLAY = { "": 1, "0": 1, "[]": 1, "{}": 1, "none": 1, "n/a": 1, "-": 1, "—": 1, "–": 1 };

  var toggleBtn = scope.querySelector("#fra-toggle-btn");
  var toggleLabel = scope.querySelector("#fra-toggle-label");
  var countBadge = scope.querySelector("#fra-count");
  var panel = scope.querySelector("#panel-fra");
  var searchInput = scope.querySelector("#fra-search");
  var devToggle = scope.querySelector("#fra-dev-toggle");
  var catsEl = scope.querySelector("#fra-cats");
  var statusEl = scope.querySelector("#fra-status");
  var loadingEl = scope.querySelector("#fra-loading");
  var gridEl = scope.querySelector("#fra-grid");
  var emptyEl = scope.querySelector("#fra-empty");
  var moreWrap = scope.querySelector("#fra-more-wrap");
  var moreBtn = scope.querySelector("#fra-more-btn");

  var backdrop = scope.querySelector("#fra-modal-backdrop");
  var modal = scope.querySelector("#fra-modal");
  var closeBtn = scope.querySelector("#fra-modal-close");
  var mIcon = scope.querySelector("#fra-modal-icon");
  var mTitle = scope.querySelector("#fra-modal-title");
  var mBody = scope.querySelector("#fra-modal-body");

  var allRecords = [];
  var filteredRecords = [];
  var displayEntries = [];
  var loaded = false;
  var loading = false;
  var activeCat = "all";
  var shownCount = 0;
  var lastTrigger = null;

  function makeSvgNode(markup) {
    var tpl = document.createElement("template");
    tpl.innerHTML = markup;
    return tpl.content.firstElementChild;
  }

  var PAGE_LANG = (document.documentElement.lang || "en").toLowerCase();
  var TRUST_LOCALIZED = Boolean(cfg.trustLocalized);
  var HIDE_RAW_ZH = TRUST_LOCALIZED ? false : (PAGE_LANG !== "zh-hant");
  var GROUP_UNLOCALIZED = Boolean(cfg.groupUnlocalized && PAGE_LANG !== "zh-hant");
  var RAW_ZH_RE = /[\u4e00-\u9fff]/;
  var KANA_HANGUL_RE = /[\u3040-\u30ff\uac00-\ud7af]/;

  function hasRawChinese(raw) {
    var s = String(raw || "");
    return RAW_ZH_RE.test(s) && !KANA_HANGUL_RE.test(s);
  }

  function safeName(raw) {
    var s = String(raw || "").trim();
    if (!s) return L.unnamed || "Unnamed Entry";
    if (HIDE_RAW_ZH && hasRawChinese(s)) return L.unnamed || "Unnamed Entry";
    return s;
  }

  function cleanCategoryText(raw) {
    var s = String(raw || "").trim();
    if (!s || BAD_DISPLAY[s.toLowerCase()]) return "Other";
    var m = s.match(/^\[[^\]]*\]\s*·\s*(.+)$/);
    if (m && m[1]) s = m[1].trim();
    if (/[\[\]{}]/.test(s)) return "Other";
    if (HIDE_RAW_ZH && hasRawChinese(s)) {
      var parts = s.split(/\s*·\s*/).filter(function (pt) { return pt && !hasRawChinese(pt); });
      return parts.length ? parts.join(" · ") : "Other";
    }
    return s;
  }

  function cleanDescText(raw) {
    var s = String(raw || "").trim();
    if (!s || BAD_DISPLAY[s.toLowerCase()]) return "";
    if (HIDE_RAW_ZH && hasRawChinese(s)) return "";
    return s;
  }

  function safeAttrsList(attrs) {
    return (attrs || []).filter(function (pair) {
      var v = String(pair && pair[1] != null ? pair[1] : "").trim();
      if (!v || BAD_DISPLAY[v.toLowerCase()] || /^\[[^\]]*\]$/.test(v)) return false;
      if (HIDE_RAW_ZH && hasRawChinese(v)) return false;
      return true;
    });
  }

  function resolveColorGroup(rec) {
    var cv = CATEGORY_VISUALS[rec.c];
    if (cv) return cv.color;
    return GROUP_ICONS[rec.k] ? rec.k : "neutral";
  }

  function resolveIconKey(rec) {
    var cv = CATEGORY_VISUALS[rec.c];
    if (cv) return cv.icon;
    return GROUP_ICONS[rec.k] ? rec.k : "neutral";
  }

  function decorateFilterPills() {
    if (!catsEl) return;
    catsEl.querySelectorAll(".fra-pill").forEach(function (pill) {
      var key = pill.getAttribute("data-cat") || "all";
      var vis = CATEGORY_VISUALS[key];
      if (!vis) return;
      pill.classList.add("is-k-" + vis.color);
      if (!pill.querySelector(".fra-pill-icon")) {
        var wrap = document.createElement("span");
        wrap.className = "fra-pill-icon";
        wrap.setAttribute("aria-hidden", "true");
        var svg = makeSvgNode(GROUP_ICONS[vis.icon]);
        if (svg) wrap.appendChild(svg);
        pill.insertBefore(wrap, pill.firstChild);
      }
    });
  }

  function catLabel(c) {
    return (L.cats && L.cats[c]) || c;
  }

  function groupLabel(k) {
    return (L.groups && L.groups[k]) || "";
  }

  function setExpanded(expanded) {
    toggleBtn.setAttribute("aria-expanded", expanded ? "true" : "false");
    if (toggleLabel) {
      toggleLabel.textContent = expanded ? (L.collapse || "Collapse") : (L.expand || "Expand");
    }
    panel.classList.toggle("is-expanded", expanded);
    if (expanded) {
      panel.removeAttribute("inert");
      panel.setAttribute("aria-hidden", "false");
      if (!loaded && !loading) loadCatalog();
    } else {
      panel.setAttribute("inert", "");
      panel.setAttribute("aria-hidden", "true");
    }
  }

  toggleBtn.addEventListener("click", function () {
    setExpanded(toggleBtn.getAttribute("aria-expanded") !== "true");
  });

  function buildThumb(rec, cls) {
    var k = resolveColorGroup(rec);
    var iconKey = resolveIconKey(rec);
    var box = document.createElement("div");
    box.className = cls + " is-k-" + k;
    if (rec.img) {
      var img = document.createElement("img");
      img.src = cfg.assetBase ? (cfg.assetBase + rec.img.replace(/^\//, "")) : rec.img;
      img.alt = safeName(rec.n);
      img.loading = "lazy";
      img.decoding = "async";
      box.appendChild(img);
    } else {
      var svg = makeSvgNode(GROUP_ICONS[iconKey]);
      if (svg) box.appendChild(svg);
    }
    return box;
  }

  function createCard(rec) {
    var k = resolveColorGroup(rec);
    var stLabel = rec.st ? cleanCategoryText(rec.st) : (groupLabel(k) || catLabel(rec.c));
    var descTxt = cleanDescText(rec.d);
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fra-card is-k-" + k + (descTxt ? " has-desc" : " no-desc");

    var top = document.createElement("div");
    top.className = "fra-card-top";
    top.appendChild(buildThumb(rec, "fra-card-icon"));

    var head = document.createElement("div");
    head.className = "fra-card-head";
    var nameEl = document.createElement("span");
    nameEl.className = "fra-card-name";
    nameEl.textContent = safeName(rec.n);
    var catEl = document.createElement("span");
    catEl.className = "fra-card-cat is-k-" + k;
    catEl.textContent = stLabel;
    head.appendChild(nameEl);
    head.appendChild(catEl);
    top.appendChild(head);
    btn.appendChild(top);

    if (descTxt) {
      var desc = document.createElement("p");
      desc.className = "fra-card-desc";
      desc.textContent = descTxt;
      btn.appendChild(desc);
    }

    btn.addEventListener("click", function () {
      openModal(rec, btn);
    });
    return btn;
  }

  function isUnlocalizedNoDesc(rec) {
    var rawName = String(rec.n || "").trim();
    var unlocName = !rawName || (HIDE_RAW_ZH && hasRawChinese(rawName));
    return unlocName && !cleanDescText(rec.d);
  }

  function buildDisplayEntries(list) {
    if (!GROUP_UNLOCALIZED) return list;
    var singles = [];
    var groups = {};
    var groupOrder = [];
    list.forEach(function (rec) {
      if (isUnlocalizedNoDesc(rec)) {
        var stClean = rec.st ? cleanCategoryText(rec.st) : (groupLabel(resolveColorGroup(rec)) || catLabel(rec.c));
        var gkey = rec.c + "::" + stClean;
        if (!groups[gkey]) {
          groups[gkey] = { _isSummary: true, c: rec.c, st: stClean, k: rec.k, count: 0 };
          groupOrder.push(gkey);
        }
        groups[gkey].count++;
      } else {
        singles.push(rec);
      }
    });
    var summaries = groupOrder.map(function (gk) { return groups[gk]; }).sort(function (a, b) {
      return b.count - a.count || a.st.localeCompare(b.st);
    });
    return singles.concat(summaries);
  }

  function createSummaryCard(sum) {
    var k = resolveColorGroup(sum);
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fra-card is-summary is-k-" + k;

    var top = document.createElement("div");
    top.className = "fra-card-top";
    top.appendChild(buildThumb({ c: sum.c, st: sum.st, k: sum.k, img: "" }, "fra-card-icon"));

    var head = document.createElement("div");
    head.className = "fra-card-head";
    var nameEl = document.createElement("span");
    nameEl.className = "fra-card-name";
    nameEl.textContent = sum.st;
    var catEl = document.createElement("span");
    catEl.className = "fra-card-cat is-k-" + k;
    catEl.textContent = catLabel(sum.c);
    head.appendChild(nameEl);
    head.appendChild(catEl);
    top.appendChild(head);
    btn.appendChild(top);

    var desc = document.createElement("p");
    desc.className = "fra-card-desc";
    var tpl = L.unlocTpl || "{count} unlocalized entries";
    desc.textContent = tpl.replace("{count}", String(sum.count));
    btn.appendChild(desc);

    btn.addEventListener("click", function () {
      openSummaryModal(sum, btn);
    });
    return btn;
  }

  function openSummaryModal(sum, trigger) {
    var k = resolveColorGroup(sum);
    lastTrigger = trigger || null;
    modal.classList.remove("is-gamecard");
    var oldHero = modal.querySelector("#fra-modal-hero");
    if (oldHero) oldHero.hidden = true;
    var oldNav = modal.querySelector(".fra-modal-nav-group");
    if (oldNav) oldNav.remove();
    var headEl = modal.querySelector(".fra-modal-head");
    if (headEl) headEl.classList.remove("has-hero");
    mIcon.textContent = "";
    var inner = buildThumb({ c: sum.c, st: sum.st, k: sum.k, img: "" }, "fra-modal-icon-inner");
    while (inner.firstChild) mIcon.appendChild(inner.firstChild);
    mIcon.className = "fra-modal-icon is-k-" + k;

    mTitle.textContent = sum.st;
    mBody.textContent = "";

    var chipRow = document.createElement("div");
    chipRow.className = "fra-modal-catrow";
    var chip = document.createElement("span");
    chip.className = "fra-card-cat is-k-" + k;
    chip.textContent = (L.unlocTpl || "{count} unlocalized entries").replace("{count}", String(sum.count));
    chipRow.appendChild(chip);
    var catTxt = document.createElement("span");
    catTxt.className = "fra-modal-cat-parent";
    catTxt.textContent = catLabel(sum.c);
    chipRow.appendChild(catTxt);
    mBody.appendChild(chipRow);

    var dSec = document.createElement("div");
    dSec.className = "fra-modal-section";
    if (L.unlocNote) {
      var dP = document.createElement("p");
      dP.className = "fra-modal-desc";
      dP.textContent = L.unlocNote;
      dSec.appendChild(dP);
      mBody.appendChild(dSec);
    }

    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modal.scrollTop = 0;
    closeBtn.focus();
  }

  function renderMore(reset) {
    if (reset) {
      gridEl.textContent = "";
      shownCount = 0;
      displayEntries = buildDisplayEntries(filteredRecords);
    }
    var slice = displayEntries.slice(shownCount, shownCount + PAGE_SIZE);
    var frag = document.createDocumentFragment();
    slice.forEach(function (entry) {
      frag.appendChild(entry && entry._isSummary ? createSummaryCard(entry) : createCard(entry));
    });
    gridEl.appendChild(frag);
    shownCount += slice.length;

    if (emptyEl) emptyEl.hidden = filteredRecords.length > 0;
    if (moreWrap && moreBtn) {
      var rem = displayEntries.length - shownCount;
      moreWrap.hidden = rem <= 0;
      if (rem > 0) {
        moreBtn.textContent = (L.loadMore || "Load More") + " (" + rem + ")";
      }
    }
    if (statusEl) {
      var hasSummaries = GROUP_UNLOCALIZED && displayEntries.some(function (e) { return e && e._isSummary; });
      if (hasSummaries && L.showingGrouped) {
        statusEl.textContent = L.showingGrouped
          .replace("{cards}", String(shownCount))
          .replace("{totalCards}", String(displayEntries.length))
          .replace("{matched}", String(filteredRecords.length));
      } else {
        var tpl = L.showing || "Showing {shown} of {matched} matched records";
        statusEl.textContent = tpl
          .replace("{shown}", String(shownCount))
          .replace("{matched}", String(filteredRecords.length))
          .replace("{total}", String(allRecords.length));
      }
    }
  }

  function updateCounts() {
    if (!loaded) return;
    var showDev = devToggle ? devToggle.checked : false;
    var pool = showDev ? allRecords : allRecords.filter(function (r) { return r.t !== 1; });

    if (countBadge) countBadge.textContent = String(pool.length);

    if (catsEl) {
      var byCat = { all: pool.length };
      pool.forEach(function (r) {
        byCat[r.c] = (byCat[r.c] || 0) + 1;
      });
      var resetToAll = false;
      catsEl.querySelectorAll(".fra-pill").forEach(function (pill) {
        var key = pill.getAttribute("data-cat") || "all";
        var n = byCat[key] || 0;
        var cnt = pill.querySelector(".fra-pill-count");
        if (cnt) cnt.textContent = String(n);
        // Never show empty category pills (e.g. Vehicles "Other" when non-dev = 0)
        if (key !== "all") {
          pill.hidden = n === 0;
          if (n === 0 && activeCat === key) resetToAll = true;
        }
      });
      if (resetToAll) {
        activeCat = "all";
        catsEl.querySelectorAll(".fra-pill").forEach(function (b) {
          var isAll = b.getAttribute("data-cat") === "all";
          b.classList.toggle("is-active", isAll);
          b.setAttribute("aria-pressed", isAll ? "true" : "false");
        });
      }
    }
  }

  function applyFilter() {
    var q = (searchInput ? searchInput.value : "").trim().toLowerCase();
    var showDev = devToggle ? devToggle.checked : false;
    updateCounts();
    filteredRecords = allRecords.filter(function (rec) {
      if (activeCat !== "all" && rec.c !== activeCat) return false;
      if (!showDev && rec.t === 1) return false;
      if (q && rec._q.indexOf(q) === -1) return false;
      return true;
    });
    renderMore(true);
  }

  function hideArchiveCompletely() {
    sec.hidden = true;
    if (loadingEl) loadingEl.hidden = true;
  }

  function loadCatalog() {
    if (loaded || loading) return;
    loading = true;
    fetch(catalogUrl)
      .then(function (r) {
        if (!r.ok) throw new Error("ARCHIVE_UNAVAILABLE");
        var ct = (r.headers.get("content-type") || "").toLowerCase();
        if (ct && ct.indexOf("json") === -1) throw new Error("ARCHIVE_NOT_JSON");
        return r.json();
      })
      .then(function (json) {
        if (!json || !Array.isArray(json.records)) throw new Error("ARCHIVE_INVALID");
        allRecords = json.records.map(function (r) {
          var k = resolveColorGroup(r);
          var nClean = safeName(r.n);
          var stClean = r.st ? cleanCategoryText(r.st) : "";
          var dClean = cleanDescText(r.d);
          r._q = [nClean, r.c, catLabel(r.c), stClean, dClean, groupLabel(k)].filter(Boolean).join(" ").toLowerCase();
          return r;
        });
        loaded = true;
        loading = false;
        if (loadingEl) loadingEl.hidden = true;
        // Hide Dev/Test toggle when display layer contains strictly non-dev records
        var hasDev = allRecords.some(function (r) { return r.t === 1; });
        var devWrap = devToggle ? devToggle.closest(".fra-dev-toggle") : null;
        if (devWrap) devWrap.hidden = !hasDev;
        if (!hasDev && devToggle) devToggle.checked = false;
        sec.hidden = false;
        applyFilter();
      })
      .catch(function () {
        // Public deployment without local preview JSON: silently hide the entire Archive section
        loading = false;
        hideArchiveCompletely();
      });
  }

  function openLightbox(src, alt) {
    if (!src) return;
    var lb = document.getElementById("wiki-lightbox");
    if (!lb) {
      lb = document.createElement("div");
      lb.id = "wiki-lightbox";
      lb.className = "wiki-lightbox";
      lb.setAttribute("role", "dialog");
      lb.setAttribute("aria-modal", "true");
      lb.setAttribute("aria-label", alt || "Image preview");
      lb.hidden = true;
      var cb = document.createElement("button");
      cb.type = "button";
      cb.className = "wiki-lightbox-close";
      cb.setAttribute("aria-label", "Close image preview");
      cb.innerHTML = "&times;";
      var img = document.createElement("img");
      img.addEventListener("click", function (ev) { ev.stopPropagation(); });
      cb.addEventListener("click", closeLightbox);
      lb.addEventListener("click", closeLightbox);
      lb.appendChild(cb);
      lb.appendChild(img);
      document.body.appendChild(lb);
    }
    var lbImg = lb.querySelector("img");
    lbImg.src = src;
    lbImg.alt = alt || "";
    lb.hidden = false;
    lb.querySelector(".wiki-lightbox-close").focus();
  }

  function closeLightbox() {
    var lb = document.getElementById("wiki-lightbox");
    if (lb && !lb.hidden) {
      lb.hidden = true;
      var hero = modal && modal.querySelector("#fra-modal-hero");
      if (hero && !hero.hidden) hero.focus();
    }
  }

  var STAT_LABELS = {
    en: {
      rarity: "Rarity", atk: "ATK", spd: "Speed", poise: "Poise", range: "Range",
      mag: "Magazine", dura: "Durability", chips: "Module Slots", enchant: "Enchantment Slots",
      price: "Price", reload: "Reload", pen: "Armor Pen", wtype: "Weapon Type",
      slot: "Module Slot", compat: "Applicable", brand: "Brand", class: "Class",
      seats: "Seats", weight: "Weight", type: "Type", sell: "Tradeable",
      compare: "Compare similar →", guide: "Combat Guide →",
      guideHref: "/guides/combat-guide.html",
    },
    ja: {
      rarity: "レア度", atk: "攻撃力", spd: "速度", poise: "体幹", range: "射程",
      mag: "装弾数", dura: "耐久", chips: "モジュール枠", enchant: "付与枠",
      price: "価格", reload: "リロード", pen: "装甲貫通", wtype: "装備種別",
      slot: "モジュール枠", compat: "適合武器", brand: "ブランド", class: "車種",
      seats: "定員", weight: "重量", type: "種別", sell: "取引",
      compare: "同分類を比較 →", guide: "戦闘ガイド →",
      guideHref: "/ja/guides/combat-guide.html",
    },
    ko: {
      rarity: "등급", atk: "공격력", spd: "속도", poise: "자세", range: "사거리",
      mag: "탄창", dura: "내구도", chips: "모듈 슬롯", enchant: "강화 슬롯",
      price: "가격", reload: "재장전", pen: "방어 관통", wtype: "장비 유형",
      slot: "모듈 슬롯", compat: "적용 무기", brand: "브랜드", class: "차종",
      seats: "탑승 인원", weight: "중량", type: "유형", sell: "거래",
      compare: "같은 분류 비교 →", guide: "전투 가이드 →",
      guideHref: "/ko/guides/combat-guide.html",
    },
    "zh-hant": {
      rarity: "稀有度", atk: "攻擊", spd: "速度", poise: "韌性", range: "射程",
      mag: "彈匣", dura: "耐久度", chips: "模組槽", enchant: "附魔槽",
      price: "價格", reload: "換彈", pen: "破甲", wtype: "裝備類型",
      slot: "模組槽位", compat: "適用武器", brand: "品牌", class: "車型",
      seats: "座位數", weight: "重量", type: "類型", sell: "交易狀態",
      compare: "比較同類 →", guide: "戰鬥指南 →",
      guideHref: "/zh-hant/guides/combat-guide.html",
    },
  };

  function getStatDict() {
    if (PAGE_LANG.indexOf("zh") === 0) return STAT_LABELS["zh-hant"];
    if (PAGE_LANG.indexOf("ja") === 0) return STAT_LABELS.ja;
    if (PAGE_LANG.indexOf("ko") === 0) return STAT_LABELS.ko;
    return STAT_LABELS.en;
  }

  var EXPAND_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>';

  function openModal(rec, trigger) {
    var k = resolveColorGroup(rec);
    var stLabel = rec.st ? cleanCategoryText(rec.st) : (groupLabel(k) || catLabel(rec.c));
    var descTxt = cleanDescText(rec.d);
    var effTxt = rec.eff ? cleanDescText(rec.eff) : "";
    var SD = getStatDict();
    lastTrigger = trigger || null;

    modal.classList.add("is-gamecard");

    // Ensure clean inner wrapper around .fra-modal-head and #fra-modal-body
    var innerWrap = modal.querySelector(".fra-modal-inner");
    var headEl = modal.querySelector(".fra-modal-head");
    if (!innerWrap) {
      innerWrap = document.createElement("div");
      innerWrap.className = "fra-modal-inner";
      if (headEl && headEl.parentNode) {
        headEl.parentNode.insertBefore(innerWrap, headEl);
        innerWrap.appendChild(headEl);
        if (mBody) innerWrap.appendChild(mBody);
      }
    }

    var heroBtn = modal.querySelector("#fra-modal-hero");
    if (!heroBtn) {
      heroBtn = document.createElement("button");
      heroBtn.type = "button";
      heroBtn.id = "fra-modal-hero";
      heroBtn.className = "fra-modal-hero";
      heroBtn.setAttribute("aria-label", "View larger image");
      heroBtn.hidden = true;
      modal.insertBefore(heroBtn, innerWrap);
    }

    // Build image list (supports multi-image gallery if rec.imgs is ever populated)
    var rawImgs = Array.isArray(rec.imgs) && rec.imgs.length ? rec.imgs : (rec.img ? [rec.img] : []);
    var imgUrls = rawImgs.map(function (u) { return cfg.assetBase ? (cfg.assetBase + u.replace(/^\//, "")) : u; });
    var curIdx = 0;

    function renderHero() {
      heroBtn.textContent = "";
      var oldNav = modal.querySelector(".fra-modal-nav-group");
      if (oldNav) oldNav.remove();
      if (!imgUrls.length) {
        heroBtn.onclick = null;
        heroBtn.hidden = true;
        if (headEl) headEl.classList.remove("has-hero");
        return;
      }
      var curUrl = imgUrls[curIdx];
      var hImg = document.createElement("img");
      hImg.src = curUrl;
      hImg.alt = safeName(rec.n);
      hImg.decoding = "async";
      var zHint = document.createElement("span");
      zHint.className = "fra-modal-expand-icon";
      zHint.innerHTML = EXPAND_SVG;
      heroBtn.appendChild(hImg);
      heroBtn.appendChild(zHint);
      heroBtn.onclick = function () { openLightbox(curUrl, safeName(rec.n)); };
      heroBtn.hidden = false;
      if (headEl) headEl.classList.add("has-hero");

      if (imgUrls.length > 1) {
        var navG = document.createElement("div");
        navG.className = "fra-modal-nav-group";
        var prevB = document.createElement("button");
        prevB.type = "button"; prevB.className = "fra-modal-nav-btn"; prevB.setAttribute("aria-label", "Previous image"); prevB.textContent = "‹";
        var nextB = document.createElement("button");
        nextB.type = "button"; nextB.className = "fra-modal-nav-btn"; nextB.setAttribute("aria-label", "Next image"); nextB.textContent = "›";
        prevB.onclick = function (ev) { ev.stopPropagation(); curIdx = (curIdx - 1 + imgUrls.length) % imgUrls.length; renderHero(); };
        nextB.onclick = function (ev) { ev.stopPropagation(); curIdx = (curIdx + 1) % imgUrls.length; renderHero(); };
        navG.appendChild(prevB);
        navG.appendChild(nextB);
        modal.insertBefore(navG, heroBtn);
      }
    }
    renderHero();

    // Compact icon beside title when no hero image
    mIcon.textContent = "";
    var inner = buildThumb(rec, "fra-modal-icon-inner");
    while (inner.firstChild) mIcon.appendChild(inner.firstChild);
    mIcon.className = "fra-modal-icon is-compact is-k-" + k;

    mTitle.textContent = safeName(rec.n);
    mBody.textContent = "";

    // Subtitle row: English original name + category pill + working "Compare similar →" button
    var subRow = document.createElement("div");
    subRow.className = "fra-modal-subrow";
    var dispName = safeName(rec.n);
    if (rec.en && rec.en !== dispName) {
      var enSpan = document.createElement("span");
      enSpan.className = "fra-modal-en";
      enSpan.textContent = rec.en;
      subRow.appendChild(enSpan);
    }
    var chip = document.createElement("span");
    chip.className = "fra-card-cat is-k-" + k;
    chip.textContent = stLabel;
    subRow.appendChild(chip);

    if (catsEl && rec.c) {
      var targetPill = catsEl.querySelector('.fra-pill[data-cat="' + rec.c + '"]');
      if (targetPill && !targetPill.hidden) {
        var cmpBtn = document.createElement("button");
        cmpBtn.type = "button";
        cmpBtn.className = "fra-modal-inline-link";
        cmpBtn.textContent = SD.compare;
        cmpBtn.addEventListener("click", function () {
          closeModal();
          targetPill.click();
          sec.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        subRow.appendChild(cmpBtn);
      }
    }
    mBody.appendChild(subRow);

    // Special effect (if distinct from description)
    if (effTxt && effTxt !== descTxt) {
      var efP = document.createElement("p");
      efP.className = "fra-modal-eff";
      efP.textContent = effTxt;
      mBody.appendChild(efP);
    }

    // Concise description
    if (descTxt) {
      var dP = document.createElement("p");
      dP.className = "fra-modal-desc";
      dP.textContent = descTxt;
      mBody.appendChild(dP);
    }

    // Boxed Multi-Column Stat Grid (ONLY real existing fields!)
    var stats = Array.isArray(rec.stats) ? rec.stats : [];
    if (stats.length) {
      var sg = document.createElement("div");
      sg.className = "fra-stat-grid";
      stats.forEach(function (pair) {
        var sk = pair[0];
        var sv = pair[1];
        if (sv === undefined || sv === null || String(sv).trim() === "") return;
        var cell = document.createElement("div");
        var isText = sk === "wtype" || sk === "slot" || sk === "compat" || sk === "brand" || sk === "class" || sk === "type" || sk === "sell";
        cell.className = "fra-stat-cell" + (sk === "rarity" ? " is-rarity" : "") + (isText ? " is-text" : "");
        var lbl = document.createElement("span");
        lbl.className = "fra-stat-lbl";
        lbl.textContent = SD[sk] || sk;
        var val = document.createElement("span");
        val.className = "fra-stat-val";
        val.textContent = String(sv);
        cell.appendChild(lbl);
        cell.appendChild(val);
        sg.appendChild(cell);
      });
      if (sg.children.length) mBody.appendChild(sg);
    }

    // Footer contextual link (only real working local guide links!)
    var isCombatCat = /\/(weapons|modules)(-[a-z-]+)?\.json(\?|$)/i.test(catalogUrl);
    if (isCombatCat && SD.guideHref) {
      var fl = document.createElement("div");
      fl.className = "fra-modal-footer-links";
      var ga = document.createElement("a");
      ga.href = SD.guideHref;
      ga.textContent = SD.guide;
      fl.appendChild(ga);
      mBody.appendChild(fl);
    }

    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modal.scrollTop = 0;
    closeBtn.focus();
  }

  function closeModal() {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (backdrop) {
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeModal();
    });
  }
  if (activeFraKeyHandler) {
    document.removeEventListener("keydown", activeFraKeyHandler);
  }
  activeFraKeyHandler = function (e) {
    var lb = document.getElementById("wiki-lightbox");
    if (e.key === "Escape" && lb && !lb.hidden) {
      e.preventDefault();
      e.stopImmediatePropagation();
      closeLightbox();
      return;
    }
    if (!backdrop || backdrop.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === "Tab") {
      var focusables = modal.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  document.addEventListener("keydown", activeFraKeyHandler);

  if (searchInput) {
    var timer = null;
    searchInput.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(applyFilter, 120);
    });
  }
  if (devToggle) devToggle.addEventListener("change", applyFilter);
  if (moreBtn) moreBtn.addEventListener("click", function () { renderMore(false); });
  if (catsEl) {
    catsEl.querySelectorAll(".fra-pill").forEach(function (pill) {
      pill.addEventListener("click", function () {
        activeCat = pill.getAttribute("data-cat") || "all";
        catsEl.querySelectorAll(".fra-pill").forEach(function (b) {
          var act = b === pill;
          b.classList.toggle("is-active", act);
          b.setAttribute("aria-pressed", act ? "true" : "false");
        });
        applyFilter();
      });
    });
  }

  decorateFilterPills();
  // Default expanded so search, category filters, counts, and detail cards are immediately visible
  setExpanded(true);
  // Silently probe availability so public deployments without JSON auto-hide the Archive cleanly
  loadCatalog();
  if (scope === document && window.location.hash === "#field-research-archive") {
    setExpanded(true);
  }
  }

  window.AnantaArchiveInit = initArchive;
  if (!document.documentElement.hasAttribute("data-weapons-hub")) {
    initArchive(document);
  }
})();
