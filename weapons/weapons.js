/* ANANTA Wiki — Shared Weapons & Combat Equipment Collapsible + Filter + Accessible Modal Component
 * Used across all four language editions: EN, JA, KO, zh-Hant.
 */
(function () {
  "use strict";

  var activeWpnModalKeyHandler = null;

  function initWeapons(root) {
    var scope = root || document;
    var searchInput = scope.querySelector("#weapon-search");
    var filterBtns = Array.prototype.slice.call(scope.querySelectorAll(".filter-pill[data-filter]"));
    var cards = Array.prototype.slice.call(scope.querySelectorAll(".weapon-card[data-weapon-id], .off-card[data-weapon-id]"));
    var sections = Array.prototype.slice.call(scope.querySelectorAll(".dir-section[data-section]"));
    var countEl = scope.querySelector("#visible-count");
    var sectionsCountEl = scope.querySelector("#visible-sections");
    var emptyEl = scope.querySelector("#empty-state");
    var resetBtn = scope.querySelector("#reset-filters-btn");
    var jumpLinks = Array.prototype.slice.call(scope.querySelectorAll(".quick-pill"));

    if (!cards.length && !scope.querySelector("#wpn-modal-data")) return;

  var DEFAULT_OPEN = {
    "confirmed-systems": true,
    "visual-references": true,
    "agency-lore": false,
  };

  var activeCategory = "all";

  function setSectionExpanded(sec, expanded) {
    if (!sec) return;
    var btn = sec.querySelector(".dir-section-toggle");
    var panel = sec.querySelector(".wpn-collapse");
    if (!btn || !panel) return;
    btn.setAttribute("aria-expanded", expanded ? "true" : "false");
    panel.classList.toggle("is-expanded", expanded);
    if (expanded) {
      panel.removeAttribute("inert");
      panel.setAttribute("aria-hidden", "false");
    } else {
      panel.setAttribute("inert", "");
      panel.setAttribute("aria-hidden", "true");
    }
  }

  function restoreDefaultCollapse() {
    sections.forEach(function (sec) {
      var key = sec.getAttribute("data-section") || "";
      setSectionExpanded(sec, Boolean(DEFAULT_OPEN[key]));
    });
  }

  sections.forEach(function (sec) {
    var btn = sec.querySelector(".dir-section-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var isOpen = btn.getAttribute("aria-expanded") === "true";
      setSectionExpanded(sec, !isOpen);
    });
  });

  function applyFilters() {
    var q = (searchInput ? searchInput.value : "").trim().toLowerCase();
    var isFiltering = Boolean(q) || activeCategory !== "all";
    var visibleCards = 0;

    cards.forEach(function (card) {
      var group = card.getAttribute("data-group") || "";
      var searchText = (card.getAttribute("data-search") || "").toLowerCase();
      var textFallback = (card.textContent || "").toLowerCase();
      var matchesCat = activeCategory === "all" || group === activeCategory;
      var matchesQuery = !q || searchText.indexOf(q) !== -1 || textFallback.indexOf(q) !== -1;
      var show = matchesCat && matchesQuery;
      card.hidden = !show;
      if (show) visibleCards++;
    });

    var visibleSections = 0;
    sections.forEach(function (sec) {
      var secKey = sec.getAttribute("data-section") || "";
      var matchesCatSec = activeCategory === "all" || secKey === activeCategory;
      var matchCount = 0;
      sec.querySelectorAll(".weapon-card[data-weapon-id]").forEach(function (c) {
        if (!c.hidden) matchCount++;
      });
      var showSec = matchesCatSec && matchCount > 0;
      sec.hidden = !showSec;
      var countBadge = sec.querySelector(".dir-section-count");
      if (countBadge) countBadge.textContent = String(matchCount);
      if (showSec) {
        visibleSections++;
        if (isFiltering) {
          setSectionExpanded(sec, true);
        } else {
          setSectionExpanded(sec, Boolean(DEFAULT_OPEN[secKey]));
        }
      }
    });

    if (countEl) countEl.textContent = String(visibleCards);
    if (sectionsCountEl) sectionsCountEl.textContent = String(visibleSections);
    if (emptyEl) emptyEl.hidden = visibleCards > 0;
  }

  function updatePillStates() {
    filterBtns.forEach(function (btn) {
      var isAct = (btn.getAttribute("data-filter") || "all") === activeCategory;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-pressed", isAct ? "true" : "false");
    });
  }

  function setCategory(cat) {
    activeCategory = cat || "all";
    updatePillStates();
    applyFilters();
  }

  if (searchInput) searchInput.addEventListener("input", applyFilters);
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setCategory(btn.getAttribute("data-filter") || "all");
    });
  });
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      if (searchInput) searchInput.value = "";
      activeCategory = "all";
      updatePillStates();
      applyFilters();
    });
  }

  function expandForHash(rawHash) {
    if (!rawHash || rawHash.length < 2) return;
    var targetId = "";
    try {
      targetId = decodeURIComponent(rawHash.slice(1));
    } catch (err) {
      return;
    }
    var target = (scope.querySelector ? scope.querySelector("#" + CSS.escape(targetId)) : null) || document.getElementById(targetId);
    if (!target) return;
    var parentSec = target.closest(".dir-section[data-section]");
    if (parentSec) {
      setSectionExpanded(parentSec, true);
    } else if (target.classList.contains("dir-section") && target.hasAttribute("data-section")) {
      setSectionExpanded(target, true);
    }
  }

  jumpLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      var href = link.getAttribute("href") || "";
      if (href.charAt(0) !== "#") return;
      if (activeCategory !== "all" || (searchInput && searchInput.value.trim() !== "")) {
        if (searchInput) searchInput.value = "";
        activeCategory = "all";
        updatePillStates();
        applyFilters();
      }
      expandForHash(href);
    });
  });

  /* ================= Reusable Accessible Weapon Detail Modal ================= */
  var dataEl = scope.querySelector("#wpn-modal-data");
  var backdrop = scope.querySelector("#wpn-modal-backdrop");
  var modal = scope.querySelector("#wpn-modal");
  var closeBtn = scope.querySelector("#wpn-modal-close");
  var mediaEl = scope.querySelector("#wpn-modal-media");
  var badgesEl = scope.querySelector("#wpn-modal-badges");
  var titleEl = scope.querySelector("#wpn-modal-title");
  var enEl = scope.querySelector("#wpn-modal-en");
  var quoteEl = scope.querySelector("#wpn-modal-quote");
  var metaGridEl = scope.querySelector("#wpn-modal-meta");
  var bodyEl = scope.querySelector("#wpn-modal-body");

  var parsed = {};
  if (dataEl) {
    try {
      parsed = JSON.parse(dataEl.textContent || "{}");
    } catch (err) {
      parsed = {};
    }
  }

  var labels = parsed.labels || {};
  var entries = parsed.entries || {};
  var icons = parsed.icons || {};
  var lastTrigger = null;

  function makeSvgNode(svgMarkup) {
    var tpl = document.createElement("template");
    tpl.innerHTML = svgMarkup;
    return tpl.content.firstElementChild;
  }

  function addMetaItem(key, val) {
    if (!val) return;
    var item = document.createElement("div");
    item.className = "wpn-modal-meta-item";
    var k = document.createElement("span");
    k.className = "wpn-modal-meta-key";
    k.textContent = key;
    var v = document.createElement("span");
    v.className = "wpn-modal-meta-val";
    v.textContent = val;
    item.appendChild(k);
    item.appendChild(v);
    metaGridEl.appendChild(item);
  }

  function addField(label, node) {
    var wrap = document.createElement("div");
    wrap.className = "wpn-modal-field";
    var lbl = document.createElement("span");
    lbl.className = "wpn-modal-label";
    lbl.textContent = label;
    wrap.appendChild(lbl);
    wrap.appendChild(node);
    bodyEl.appendChild(wrap);
  }

  function openWpnLightbox(src, alt) {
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
      cb.addEventListener("click", closeWpnLightbox);
      lb.addEventListener("click", closeWpnLightbox);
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

  function closeWpnLightbox() {
    var lb = document.getElementById("wiki-lightbox");
    if (lb && !lb.hidden) lb.hidden = true;
  }

  function openWeapon(id, trigger) {
    if (!backdrop || !modal || !closeBtn) return;
    var w = entries[id];
    if (!w) return;
    lastTrigger = trigger || null;

    mediaEl.textContent = "";
    mediaEl.className = "wpn-modal-media";
    mediaEl.onclick = null;
    if (w.image) {
      if (w.mediaMode === "contain") {
        mediaEl.classList.add("is-contain");
      } else {
        mediaEl.classList.add(w.mediaMode === "icon" ? "is-icon" : "is-artwork");
      }
      mediaEl.classList.add("is-zoomable");
      var img = document.createElement("img");
      img.src = w.image;
      img.alt = w.alt || w.name;
      if (w.imgPos) img.style.objectPosition = w.imgPos;
      if (w.w) img.width = w.w;
      if (w.h) img.height = w.h;
      mediaEl.appendChild(img);
      mediaEl.onclick = function () { openWpnLightbox(img.src, img.alt); };
      mediaEl.hidden = false;
    } else {
      mediaEl.classList.add("is-placeholder");
      mediaEl.hidden = true;
    }

    badgesEl.textContent = "";
    if (w.badges && w.badges.length) {
      w.badges.forEach(function (b) {
        var sp = document.createElement("span");
        sp.className = "status-chip" + (b.cls ? " " + b.cls : "");
        sp.textContent = b.text;
        badgesEl.appendChild(sp);
      });
      badgesEl.hidden = false;
    } else {
      badgesEl.hidden = true;
    }

    titleEl.textContent = w.name || "";
    if (w.officialName && w.officialName !== w.name) {
      enEl.textContent = w.officialName;
      enEl.hidden = false;
    } else {
      enEl.textContent = "";
      enEl.hidden = true;
    }

    if (w.quote) {
      quoteEl.textContent = w.quote;
      quoteEl.hidden = false;
    } else {
      quoteEl.textContent = "";
      quoteEl.hidden = true;
    }

    metaGridEl.textContent = "";
    addMetaItem(labels.category || "Category", w.categoryLabel);
    addMetaItem(labels.evidence || "Evidence Level", w.evidenceLabel);
    addMetaItem(labels.tag || "Key Feature", w.tag);
    if (w.sourceShort) addMetaItem(labels.source || "Official Source", w.sourceShort);

    bodyEl.textContent = "";

    if (w.overview) {
      var ov = document.createElement("p");
      ov.textContent = w.overview;
      addField(labels.overview || "Overview", ov);
    }

    if (w.details && w.details.length) {
      var ul = document.createElement("ul");
      ul.className = "wpn-modal-list";
      w.details.forEach(function (line) {
        var li = document.createElement("li");
        li.textContent = line;
        ul.appendChild(li);
      });
      addField(labels.details || "Verified Details", ul);
    }

    if (w.sources && w.sources.length) {
      var srow = document.createElement("div");
      srow.className = "wpn-modal-links";
      w.sources.forEach(function (src) {
        var sa = document.createElement("a");
        sa.className = "wpn-modal-link-chip";
        sa.href = src.href;
        sa.target = "_blank";
        sa.rel = "noopener noreferrer";
        sa.textContent = src.label + " ↗";
        srow.appendChild(sa);
      });
      addField(labels.officialSources || labels.source || "Official Source", srow);
    }

    if (w.links && w.links.length) {
      var lrow = document.createElement("div");
      lrow.className = "wpn-modal-links";
      w.links.forEach(function (lk) {
        var a = document.createElement("a");
        a.className = "wpn-modal-link-chip";
        a.href = lk.href;
        a.textContent = lk.label + " →";
        lrow.appendChild(a);
      });
      addField(labels.related || "Related Pages", lrow);
    }

    if (w.disclaimer) {
      var disc = document.createElement("div");
      disc.className = "wpn-modal-disclaimer";
      disc.textContent = w.disclaimer;
      bodyEl.appendChild(disc);
    }

    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modal.scrollTop = 0;
    closeBtn.focus();
  }

  function closeWeapon() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  cards.forEach(function (card) {
    var id = card.getAttribute("data-weapon-id");
    var triggerBtn = card.querySelector(".wpn-detail-btn");
    card.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      openWeapon(id, triggerBtn || card);
    });
    if (triggerBtn) {
      triggerBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        openWeapon(id, triggerBtn);
      });
    }
  });

  if (closeBtn) closeBtn.addEventListener("click", closeWeapon);
  if (backdrop) {
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeWeapon();
    });
  }
  if (activeWpnModalKeyHandler) {
    document.removeEventListener("keydown", activeWpnModalKeyHandler);
  }
  activeWpnModalKeyHandler = function (e) {
    var lb = document.getElementById("wiki-lightbox");
    if (e.key === "Escape" && lb && !lb.hidden) {
      e.preventDefault();
      e.stopImmediatePropagation();
      closeWpnLightbox();
      return;
    }
    if (!backdrop || backdrop.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeWeapon();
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
  document.addEventListener("keydown", activeWpnModalKeyHandler);

  updatePillStates();
  restoreDefaultCollapse();
  if (scope === document && window.location.hash) {
    expandForHash(window.location.hash);
  }
  if (scope === document) {
    window.addEventListener("hashchange", function () {
      expandForHash(window.location.hash);
    });
  }
  }

  window.AnantaWeaponsInit = initWeapons;
  if (!document.documentElement.hasAttribute("data-weapons-hub")) {
    initWeapons(document);
  }
})();
