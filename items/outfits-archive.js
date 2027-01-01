/* ANANTA Wiki — Outfits & Furniture Field Research Archive Engine
 * Strictly scoped to #outfits-archive and #ofa-modal-backdrop.
 * Zero interference with official cards/modals or Weapons & Combat Equipment.
 */
(function () {
  "use strict";

  var sec = document.getElementById("outfits-archive");
  var cfgEl = document.getElementById("ofa-config");
  if (!sec || !cfgEl) return;

  var cfg = {};
  try { cfg = JSON.parse(cfgEl.textContent || "{}"); } catch (e) { return; }
  var L = cfg.labels || {};
  var PAGE_SIZE = 50;

  var ICONS = {
    all: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>',
    sets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>',
    tops: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z"/></svg>',
    bottoms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l1 18h-5l-2-10-2 10H5Z"/></svg>',
    shoes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16v-5l4-3 3 3 5 3a3 3 0 0 1 2 3v1H4Z"/><path d="M4 16h16"/></svg>',
    hair: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="5"/><path d="M7 9c0 5-2 7-2 11h14c0-4-2-6-2-11"/></svg>',
    accessories: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>',
    furniture: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 11v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H6v-2a2 2 0 0 0-4 0Z"/><path d="M4 18v2"/><path d="M20 18v2"/></svg>',
  };
  var EXPAND_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>';

  var STAT_LABELS = {
    en: { character: "Character", brand: "Brand", rarity: "Rarity", pieces: "Pieces", price: "Price", fit: "Fit", type: "Category", compare: "Compare similar →", allChars: "All Characters" },
    ja: { character: "対象キャラ", brand: "ブランド", rarity: "レア度", pieces: "構成点数", price: "価格", fit: "対象体型", type: "種別", compare: "同分類を比較 →", allChars: "すべてのキャラ" },
    ko: { character: "대상 캐릭터", brand: "브랜드", rarity: "등급", pieces: "구성 개수", price: "가격", fit: "대상 체형", type: "유형", compare: "같은 분류 비교 →", allChars: "전체 캐릭터" },
    "zh-hant": { character: "所屬角色", brand: "品牌", rarity: "稀有度", pieces: "套裝件數", price: "價格", fit: "適用類型", type: "類型", compare: "比較同類 →", allChars: "全部角色" },
  };
  var lang = (document.documentElement.lang || "en").toLowerCase();
  var SD = lang.indexOf("zh") === 0 ? STAT_LABELS["zh-hant"] : (lang.indexOf("ja") === 0 ? STAT_LABELS.ja : (lang.indexOf("ko") === 0 ? STAT_LABELS.ko : STAT_LABELS.en));

  var toggleBtn = document.getElementById("ofa-toggle-btn");
  var toggleLabel = document.getElementById("ofa-toggle-label");
  var countBadge = document.getElementById("ofa-count");
  var panel = document.getElementById("ofa-panel");
  var searchInput = document.getElementById("ofa-search");
  var charSelect = document.getElementById("ofa-char-select");
  var catsEl = document.getElementById("ofa-cats");
  var statusEl = document.getElementById("ofa-status");
  var gridEl = document.getElementById("ofa-grid");
  var emptyEl = document.getElementById("ofa-empty");
  var moreWrap = document.getElementById("ofa-more-wrap");
  var moreBtn = document.getElementById("ofa-more-btn");

  var backdrop = document.getElementById("ofa-modal-backdrop");
  var modal = document.getElementById("ofa-modal");
  var closeBtn = document.getElementById("ofa-modal-close");
  var heroBtn = document.getElementById("ofa-modal-hero");
  var headEl = document.getElementById("ofa-modal-head");
  var mIcon = document.getElementById("ofa-modal-icon");
  var mTitle = document.getElementById("ofa-modal-title");
  var mBody = document.getElementById("ofa-modal-body");

  var allRecords = [];
  var filtered = [];
  var activeCat = "all";
  var activeChar = "";
  var shown = 0;
  var lastTrigger = null;

  function makeSvg(markup) {
    var t = document.createElement("template");
    t.innerHTML = markup;
    return t.content.firstElementChild;
  }

  function setExpanded(exp) {
    if (!toggleBtn || !panel) return;
    toggleBtn.setAttribute("aria-expanded", exp ? "true" : "false");
    if (toggleLabel) toggleLabel.textContent = exp ? (L.collapse || "Collapse") : (L.expand || "Expand");
    panel.classList.toggle("is-expanded", exp);
    if (exp) { panel.removeAttribute("inert"); panel.setAttribute("aria-hidden", "false"); }
    else { panel.setAttribute("inert", ""); panel.setAttribute("aria-hidden", "true"); }
  }
  if (toggleBtn) toggleBtn.addEventListener("click", function () {
    setExpanded(toggleBtn.getAttribute("aria-expanded") !== "true");
  });

  function catText(c) { return (L.cats && L.cats[c]) || c; }

  function renderPills(counts) {
    if (!catsEl) return;
    catsEl.textContent = "";
    var order = ["all", "sets", "tops", "bottoms", "shoes", "hair", "accessories", "furniture"];
    order.forEach(function (k) {
      var n = k === "all" ? allRecords.length : (counts[k] || 0);
      if (k !== "all" && n === 0) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ofa-pill ofa-k-" + k + (k === activeCat ? " is-active" : "");
      btn.setAttribute("data-cat", k);
      btn.setAttribute("aria-pressed", k === activeCat ? "true" : "false");
      var iw = document.createElement("span");
      iw.className = "ofa-pill-icon";
      iw.appendChild(makeSvg(ICONS[k] || ICONS.all));
      var tx = document.createElement("span");
      tx.textContent = catText(k);
      var cn = document.createElement("span");
      cn.className = "ofa-pill-count";
      cn.textContent = String(n);
      btn.appendChild(iw);
      btn.appendChild(tx);
      btn.appendChild(cn);
      btn.addEventListener("click", function () {
        activeCat = k;
        catsEl.querySelectorAll(".ofa-pill").forEach(function (b) {
          var act = b.getAttribute("data-cat") === k;
          b.classList.toggle("is-active", act);
          b.setAttribute("aria-pressed", act ? "true" : "false");
        });
        applyFilter();
      });
      catsEl.appendChild(btn);
    });
  }

  function populateCharacters() {
    if (!charSelect) return;
    var map = {};
    allRecords.forEach(function (r) {
      if (r.ch && r.chLabel) map[r.ch] = r.chLabel;
    });
    charSelect.textContent = "";
    var allOpt = document.createElement("option");
    allOpt.value = "";
    allOpt.textContent = SD.allChars;
    charSelect.appendChild(allOpt);
    Object.keys(map).sort(function (a, b) { return map[a].localeCompare(map[b]); }).forEach(function (slug) {
      var o = document.createElement("option");
      o.value = slug;
      o.textContent = map[slug];
      charSelect.appendChild(o);
    });
    charSelect.addEventListener("change", function () {
      activeChar = charSelect.value || "";
      applyFilter();
    });
  }

  function createCard(rec) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ofa-card ofa-k-" + rec.c;
    var top = document.createElement("div");
    top.className = "ofa-card-top";
    var iconBox = document.createElement("div");
    iconBox.className = "ofa-card-icon ofa-k-" + rec.c;
    // Unified Lucide category icon on list cards (real WebP photos shown ONLY inside detail modal!)
    iconBox.appendChild(makeSvg(ICONS[rec.c] || ICONS.all));
    var head = document.createElement("div");
    head.className = "ofa-card-head";
    var nm = document.createElement("span");
    nm.className = "ofa-card-name";
    nm.textContent = rec.n;
    var ct = document.createElement("span");
    ct.className = "ofa-card-cat";
    ct.textContent = rec.chLabel ? (rec.chLabel + " · " + (rec.st || catText(rec.c))) : (rec.st || catText(rec.c));
    head.appendChild(nm);
    head.appendChild(ct);
    top.appendChild(iconBox);
    top.appendChild(head);
    btn.appendChild(top);
    if (rec.d && rec.d !== rec.n && rec.d !== rec.en) {
      var d = document.createElement("p");
      d.className = "ofa-card-desc";
      d.textContent = rec.d;
      btn.appendChild(d);
    }
    btn.addEventListener("click", function () { openModal(rec, btn); });
    return btn;
  }

  function renderMore(reset) {
    if (reset) { gridEl.textContent = ""; shown = 0; }
    var next = filtered.slice(shown, shown + PAGE_SIZE);
    var frag = document.createDocumentFragment();
    next.forEach(function (r) { frag.appendChild(createCard(r)); });
    gridEl.appendChild(frag);
    shown += next.length;
    if (emptyEl) emptyEl.hidden = filtered.length > 0;
    if (moreWrap) moreWrap.hidden = shown >= filtered.length;
    if (moreBtn) moreBtn.textContent = (L.loadMore || "Load More ({rem})").replace("{rem}", String(filtered.length - shown));
    if (statusEl) {
      statusEl.textContent = (L.showing || "Showing {shown} of {total} matched records")
        .replace("{shown}", String(shown))
        .replace("{total}", String(filtered.length));
    }
  }

  function applyFilter() {
    var q = (searchInput ? searchInput.value : "").trim().toLowerCase();
    filtered = allRecords.filter(function (r) {
      if (activeCat !== "all" && r.c !== activeCat) return false;
      if (activeChar && r.ch !== activeChar) return false;
      if (!q) return true;
      var hay = [r.n, r.en, r.st, r.chLabel, r.d].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    renderMore(true);
  }

  function openLightbox(src, alt) {
    var lb = document.getElementById("ofa-lightbox");
    if (!lb) {
      lb = document.createElement("div");
      lb.id = "ofa-lightbox";
      lb.className = "ofa-lightbox";
      lb.setAttribute("role", "dialog");
      lb.setAttribute("aria-modal", "true");
      lb.hidden = true;
      var cb = document.createElement("button");
      cb.type = "button"; cb.className = "ofa-lightbox-close"; cb.setAttribute("aria-label", "Close image"); cb.innerHTML = "&times;";
      var img = document.createElement("img");
      img.addEventListener("click", function (ev) { ev.stopPropagation(); });
      cb.addEventListener("click", closeLightbox);
      lb.addEventListener("click", closeLightbox);
      lb.appendChild(cb); lb.appendChild(img);
      document.body.appendChild(lb);
    }
    var lbImg = lb.querySelector("img");
    lbImg.src = src; lbImg.alt = alt || "";
    lb.hidden = false;
    lb.querySelector(".ofa-lightbox-close").focus();
  }

  function closeLightbox() {
    var lb = document.getElementById("ofa-lightbox");
    if (lb && !lb.hidden) {
      lb.hidden = true;
      if (heroBtn && !heroBtn.hidden) heroBtn.focus();
    }
  }

  function openModal(rec, trigger) {
    lastTrigger = trigger || null;
    heroBtn.textContent = "";
    if (rec.img) {
      var im = document.createElement("img");
      im.src = rec.img; im.alt = rec.n; im.decoding = "async";
      var ex = document.createElement("span");
      ex.className = "ofa-modal-expand-icon"; ex.innerHTML = EXPAND_SVG;
      heroBtn.appendChild(im); heroBtn.appendChild(ex);
      heroBtn.onclick = function () { openLightbox(rec.img, rec.n); };
      heroBtn.hidden = false;
      headEl.classList.add("has-hero");
    } else {
      heroBtn.onclick = null; heroBtn.hidden = true;
      headEl.classList.remove("has-hero");
    }

    mIcon.className = "ofa-modal-icon ofa-k-" + rec.c;
    mIcon.textContent = "";
    mIcon.appendChild(makeSvg(ICONS[rec.c] || ICONS.all));
    mTitle.textContent = rec.n;
    mBody.textContent = "";

    var sub = document.createElement("div");
    sub.className = "ofa-modal-subrow ofa-k-" + rec.c;
    if (rec.en && rec.en !== rec.n) {
      var enS = document.createElement("span");
      enS.className = "ofa-modal-en"; enS.textContent = rec.en;
      sub.appendChild(enS);
    }
    var chp = document.createElement("span");
    chp.className = "ofa-modal-chip";
    chp.textContent = rec.st || catText(rec.c);
    sub.appendChild(chp);
    var targetPill = catsEl && catsEl.querySelector('.ofa-pill[data-cat="' + rec.c + '"]');
    if (targetPill) {
      var cmp = document.createElement("button");
      cmp.type = "button"; cmp.className = "ofa-modal-inline-link"; cmp.textContent = SD.compare;
      cmp.addEventListener("click", function () {
        closeModal();
        targetPill.click();
        sec.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      sub.appendChild(cmp);
    }
    mBody.appendChild(sub);

    if (rec.d && rec.d !== rec.n && rec.d !== rec.en) {
      var p = document.createElement("p");
      p.className = "ofa-modal-desc"; p.textContent = rec.d;
      mBody.appendChild(p);
    }

    var stats = Array.isArray(rec.stats) ? rec.stats : [];
    if (stats.length) {
      var sg = document.createElement("div");
      sg.className = "ofa-stat-grid";
      stats.forEach(function (pair) {
        var sk = pair[0], sv = pair[1];
        if (!sv) return;
        var cell = document.createElement("div");
        cell.className = "ofa-stat-cell" + (sk === "rarity" ? " is-rarity" : "");
        var lbl = document.createElement("span"); lbl.className = "ofa-stat-lbl"; lbl.textContent = SD[sk] || sk;
        var val = document.createElement("span"); val.className = "ofa-stat-val"; val.textContent = String(sv);
        cell.appendChild(lbl); cell.appendChild(val); sg.appendChild(cell);
      });
      if (sg.children.length) mBody.appendChild(sg);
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
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (backdrop) backdrop.addEventListener("click", function (e) { if (e.target === backdrop) closeModal(); });
  document.addEventListener("keydown", function (e) {
    var lb = document.getElementById("ofa-lightbox");
    if (e.key === "Escape" && lb && !lb.hidden) {
      e.preventDefault(); e.stopImmediatePropagation(); closeLightbox(); return;
    }
    if (!backdrop.hidden && e.key === "Escape") {
      e.preventDefault(); closeModal();
    }
  });

  if (searchInput) {
    var tm = null;
    searchInput.addEventListener("input", function () { clearTimeout(tm); tm = setTimeout(applyFilter, 120); });
  }
  if (moreBtn) moreBtn.addEventListener("click", function () { renderMore(false); });

  fetch(cfg.catalogUrl)
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (data) {
      allRecords = Array.isArray(data.records) ? data.records : [];
      if (!allRecords.length) { sec.hidden = true; return; }
      if (countBadge) countBadge.textContent = String(allRecords.length);
      var counts = {};
      allRecords.forEach(function (r) { counts[r.c] = (counts[r.c] || 0) + 1; });
      renderPills(counts);
      populateCharacters();
      sec.hidden = false;
      setExpanded(true);
      applyFilter();
    })
    .catch(function () { sec.hidden = true; });
})();
