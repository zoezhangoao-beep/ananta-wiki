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
  var HIDE_RAW_ZH = PAGE_LANG !== "zh-hant";
  var GROUP_UNLOCALIZED = Boolean(cfg.groupUnlocalized && HIDE_RAW_ZH);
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

  function openModal(rec, trigger) {
    var k = resolveColorGroup(rec);
    var stLabel = rec.st ? cleanCategoryText(rec.st) : (groupLabel(k) || catLabel(rec.c));
    var descTxt = cleanDescText(rec.d);
    lastTrigger = trigger || null;

    var headEl = modal.querySelector(".fra-modal-head");
    var heroBtn = modal.querySelector("#fra-modal-hero");
    if (!heroBtn) {
      heroBtn = document.createElement("button");
      heroBtn.type = "button";
      heroBtn.id = "fra-modal-hero";
      heroBtn.className = "fra-modal-hero";
      heroBtn.setAttribute("aria-label", "View larger image");
      heroBtn.hidden = true;
      if (headEl && headEl.parentNode) {
        headEl.parentNode.insertBefore(heroBtn, headEl);
      }
    }

    var imgUrl = rec.img ? (cfg.assetBase ? (cfg.assetBase + rec.img.replace(/^\//, "")) : rec.img) : "";
    heroBtn.textContent = "";
    if (imgUrl) {
      var hImg = document.createElement("img");
      hImg.src = imgUrl;
      hImg.alt = safeName(rec.n);
      hImg.decoding = "async";
      var zHint = document.createElement("span");
      zHint.className = "fra-modal-zoom-hint";
      zHint.textContent = "⊕";
      heroBtn.appendChild(hImg);
      heroBtn.appendChild(zHint);
      heroBtn.onclick = function () { openLightbox(imgUrl, safeName(rec.n)); };
      heroBtn.hidden = false;
      if (headEl) headEl.classList.add("has-hero");
    } else {
      heroBtn.onclick = null;
      heroBtn.hidden = true;
      if (headEl) headEl.classList.remove("has-hero");
    }

    mIcon.textContent = "";
    var inner = buildThumb(rec, "fra-modal-icon-inner");
    while (inner.firstChild) mIcon.appendChild(inner.firstChild);
    mIcon.className = "fra-modal-icon is-compact is-k-" + k;

    mTitle.textContent = safeName(rec.n);
    mBody.textContent = "";

    var chipRow = document.createElement("div");
    chipRow.className = "fra-modal-catrow";
    var chip = document.createElement("span");
    chip.className = "fra-card-cat is-k-" + k;
    chip.textContent = stLabel;
    chipRow.appendChild(chip);
    var catTxt = document.createElement("span");
    catTxt.className = "fra-modal-cat-parent";
    catTxt.textContent = catLabel(rec.c);
    chipRow.appendChild(catTxt);
    mBody.appendChild(chipRow);

    if (descTxt) {
      var dSec = document.createElement("div");
      dSec.className = "fra-modal-section";
      var dLbl = document.createElement("span");
      dLbl.className = "fra-modal-label";
      dLbl.textContent = L.descLabel || "Description";
      var dP = document.createElement("p");
      dP.className = "fra-modal-desc";
      dP.textContent = descTxt;
      dSec.appendChild(dLbl);
      dSec.appendChild(dP);
      mBody.appendChild(dSec);
    }

    var safeAttrs = safeAttrsList(rec.a);

    if (safeAttrs.length) {
      var aSec = document.createElement("div");
      aSec.className = "fra-modal-section";
      var aLbl = document.createElement("span");
      aLbl.className = "fra-modal-label";
      aLbl.textContent = L.attrsLabel || "Details";
      var tbl = document.createElement("table");
      tbl.className = "fra-kv-table";
      safeAttrs.forEach(function (pair) {
        var tr = document.createElement("tr");
        var th = document.createElement("th");
        th.textContent = pair[0];
        var td = document.createElement("td");
        td.textContent = pair[1];
        tr.appendChild(th);
        tr.appendChild(td);
        tbl.appendChild(tr);
      });
      aSec.appendChild(aLbl);
      aSec.appendChild(tbl);
      mBody.appendChild(aSec);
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
