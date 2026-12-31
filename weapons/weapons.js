/* ANANTA Wiki — Shared Weapons & Combat Equipment Collapsible + Filter + Accessible Modal Component
 * Used across all four language editions: EN, JA, KO, zh-Hant.
 */
(function () {
  "use strict";

  var searchInput = document.getElementById("weapon-search");
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-pill[data-filter]"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".weapon-card[data-weapon-id]"));
  var sections = Array.prototype.slice.call(document.querySelectorAll(".dir-section[data-section]"));
  var countEl = document.getElementById("visible-count");
  var sectionsCountEl = document.getElementById("visible-sections");
  var emptyEl = document.getElementById("empty-state");
  var resetBtn = document.getElementById("reset-filters-btn");
  var jumpLinks = Array.prototype.slice.call(document.querySelectorAll(".quick-pill"));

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
    var target = document.getElementById(targetId);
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
  var dataEl = document.getElementById("wpn-modal-data");
  var backdrop = document.getElementById("wpn-modal-backdrop");
  var modal = document.getElementById("wpn-modal");
  var closeBtn = document.getElementById("wpn-modal-close");
  var mediaEl = document.getElementById("wpn-modal-media");
  var badgesEl = document.getElementById("wpn-modal-badges");
  var titleEl = document.getElementById("wpn-modal-title");
  var enEl = document.getElementById("wpn-modal-en");
  var quoteEl = document.getElementById("wpn-modal-quote");
  var metaGridEl = document.getElementById("wpn-modal-meta");
  var bodyEl = document.getElementById("wpn-modal-body");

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

  function openWeapon(id, trigger) {
    if (!backdrop || !modal || !closeBtn) return;
    var w = entries[id];
    if (!w) return;
    lastTrigger = trigger || null;

    mediaEl.textContent = "";
    mediaEl.className = "wpn-modal-media";
    if (w.image) {
      mediaEl.classList.add(w.mediaMode === "icon" ? "is-icon" : "is-artwork");
      var img = document.createElement("img");
      img.src = w.image;
      img.alt = w.alt || w.name;
      if (w.imgPos) img.style.objectPosition = w.imgPos;
      if (w.w) img.width = w.w;
      if (w.h) img.height = w.h;
      mediaEl.appendChild(img);
    } else {
      mediaEl.classList.add("is-placeholder");
      var iconMarkup = icons[w.placeholderIcon || "shield"] || icons.shield || "";
      if (iconMarkup) {
        var svg = makeSvgNode(iconMarkup);
        if (svg) mediaEl.appendChild(svg);
      }
      var ph = document.createElement("span");
      ph.textContent = w.placeholderLabel || labels.noImage || "";
      mediaEl.appendChild(ph);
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
  document.addEventListener("keydown", function (e) {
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
  });

  updatePillStates();
  restoreDefaultCollapse();
  if (window.location.hash) {
    expandForHash(window.location.hash);
  }
  window.addEventListener("hashchange", function () {
    expandForHash(window.location.hash);
  });
})();
