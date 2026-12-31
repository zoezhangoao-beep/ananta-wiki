/* ANANTA Wiki — Shared Items & Resources Collapsible + Filter + Accessible Modal Component
 * Used across all four language editions: EN, JA, KO, zh-Hant.
 */
(function () {
  "use strict";

  var searchInput = document.getElementById("item-search");
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-pill[data-filter]"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".item-card[data-item-id]"));
  var sections = Array.prototype.slice.call(document.querySelectorAll(".dir-section[data-section]"));
  var countEl = document.getElementById("visible-count");
  var sectionsCountEl = document.getElementById("visible-sections");
  var emptyEl = document.getElementById("empty-state");
  var resetBtn = document.getElementById("reset-filters-btn");
  var jumpLinks = Array.prototype.slice.call(document.querySelectorAll(".quick-pill, .reward-jump"));

  var DEFAULT_OPEN = {
    currencies: true,
    supplies: true,
    cosmetics: false,
    lore: false,
  };

  var LEGACY_HASH_ALIASES = {
    "commemorative-certificate": "atypical-talent-certificate",
    "certifications": "lore",
    "lore-mentions": "lore",
  };

  var activeCategory = "all";

  function setSectionExpanded(sec, expanded) {
    if (!sec) return;
    var btn = sec.querySelector(".dir-section-toggle");
    var panel = sec.querySelector(".item-collapse");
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
      var matchesCat = activeCategory === "all" || group === activeCategory;
      var matchesQuery = !q || searchText.indexOf(q) !== -1 || (card.textContent || "").toLowerCase().indexOf(q) !== -1;
      var show = matchesCat && matchesQuery;
      card.hidden = !show;
      if (show) visibleCards++;
    });

    var visibleSections = 0;
    sections.forEach(function (sec) {
      var secKey = sec.getAttribute("data-section") || "";
      var matchesCatSec = activeCategory === "all" || secKey === activeCategory;
      var matchCount = 0;
      sec.querySelectorAll(".item-card[data-item-id]").forEach(function (c) {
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

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }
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

  // Inline card preview switcher (Car Paint Selector)
  document.querySelectorAll(".variant-row[data-slide-target]").forEach(function (row) {
    var targetId = row.getAttribute("data-slide-target");
    var imgEl = targetId ? document.getElementById(targetId) : null;
    if (!imgEl) return;
    var btns = Array.prototype.slice.call(row.querySelectorAll(".variant-btn[data-slide]"));
    btns.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var nextSrc = btn.getAttribute("data-slide");
        if (nextSrc) {
          imgEl.src = nextSrc;
          btns.forEach(function (b) { b.classList.remove("is-active"); });
          btn.classList.add("is-active");
        }
      });
    });
  });

  function resolveHashId(rawHash) {
    if (!rawHash || rawHash.length < 2) return "";
    var id = "";
    try {
      id = decodeURIComponent(rawHash.slice(1));
    } catch (err) {
      return "";
    }
    return LEGACY_HASH_ALIASES[id] || id;
  }

  function expandForHash(rawHash, autoOpenLegacyModal) {
    var originalId = "";
    try {
      originalId = rawHash && rawHash.length > 1 ? decodeURIComponent(rawHash.slice(1)) : "";
    } catch (err) {
      return;
    }
    var targetId = resolveHashId(rawHash);
    if (!targetId) return;
    var target = document.getElementById(targetId);
    if (!target) return;
    var parentSec = target.closest(".dir-section[data-section]");
    if (parentSec) {
      setSectionExpanded(parentSec, true);
    } else if (target.classList.contains("dir-section") && target.hasAttribute("data-section")) {
      setSectionExpanded(target, true);
    }
    if (autoOpenLegacyModal && originalId === "commemorative-certificate" && typeof openItem === "function") {
      setTimeout(function () {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        openItem("atypical-talent-certificate", target);
      }, 60);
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
      expandForHash(href, false);
    });
  });

  /* ================= Reusable Accessible Item Detail Modal ================= */
  var dataEl = document.getElementById("item-modal-data");
  var backdrop = document.getElementById("item-modal-backdrop");
  var modal = document.getElementById("item-modal");
  var closeBtn = document.getElementById("item-modal-close");
  var mediaEl = document.getElementById("item-modal-media");
  var badgesEl = document.getElementById("item-modal-badges");
  var titleEl = document.getElementById("item-modal-title");
  var enEl = document.getElementById("item-modal-en");
  var quoteEl = document.getElementById("item-modal-quote");
  var metaGridEl = document.getElementById("item-modal-meta");
  var bodyEl = document.getElementById("item-modal-body");

  var parsed = {};
  if (dataEl) {
    try {
      parsed = JSON.parse(dataEl.textContent || "{}");
    } catch (err) {
      parsed = {};
    }
  }

  var labels = parsed.labels || {};
  var items = parsed.items || {};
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
    item.className = "item-modal-meta-item";
    var k = document.createElement("span");
    k.className = "item-modal-meta-key";
    k.textContent = key;
    var v = document.createElement("span");
    v.className = "item-modal-meta-val";
    v.textContent = val;
    item.appendChild(k);
    item.appendChild(v);
    metaGridEl.appendChild(item);
  }

  function addField(label, node) {
    var wrap = document.createElement("div");
    wrap.className = "item-modal-field";
    var lbl = document.createElement("span");
    lbl.className = "item-modal-label";
    lbl.textContent = label;
    wrap.appendChild(lbl);
    wrap.appendChild(node);
    bodyEl.appendChild(wrap);
  }

  function openItem(id, trigger) {
    if (!backdrop || !modal || !closeBtn) return;
    var it = items[id];
    if (!it) return;
    lastTrigger = trigger || null;

    // Primary media
    mediaEl.textContent = "";
    mediaEl.className = "item-modal-media";
    if (it.slides && it.slides.length) {
      mediaEl.classList.add("is-portrait-preview");
      var slideImg = document.createElement("img");
      slideImg.src = it.slides[0].src;
      slideImg.alt = it.slides[0].alt || it.name;
      slideImg.width = 264;
      slideImg.height = 499;
      mediaEl.appendChild(slideImg);
    } else if (it.image) {
      if (it.mediaMode === "artwork") {
        mediaEl.classList.add("is-artwork");
      } else {
        mediaEl.classList.add("is-icon");
      }
      var img = document.createElement("img");
      img.src = it.image;
      img.alt = it.alt || it.name;
      if (it.w) img.width = it.w;
      if (it.h) img.height = it.h;
      mediaEl.appendChild(img);
    } else {
      mediaEl.classList.add("is-placeholder");
      var iconMarkup = icons[it.placeholderIcon || "document"] || icons.document || "";
      if (iconMarkup) {
        var svg = makeSvgNode(iconMarkup);
        if (svg) mediaEl.appendChild(svg);
      }
      var ph = document.createElement("span");
      ph.textContent = it.placeholderLabel || labels.noIcon || "";
      mediaEl.appendChild(ph);
    }

    // Badges
    badgesEl.textContent = "";
    if (it.badges && it.badges.length) {
      it.badges.forEach(function (b) {
        var sp = document.createElement("span");
        sp.className = "status-chip" + (b.cls ? " " + b.cls : "");
        sp.textContent = b.text;
        badgesEl.appendChild(sp);
      });
      badgesEl.hidden = false;
    } else {
      badgesEl.hidden = true;
    }

    titleEl.textContent = it.name || "";
    if (it.officialName && it.officialName !== it.name) {
      enEl.textContent = it.officialName;
      enEl.hidden = false;
    } else {
      enEl.textContent = "";
      enEl.hidden = true;
    }

    if (it.quote) {
      quoteEl.textContent = it.quote;
      quoteEl.hidden = false;
    } else {
      quoteEl.textContent = "";
      quoteEl.hidden = true;
    }

    metaGridEl.textContent = "";
    addMetaItem(labels.category || "Category", it.categoryLabel);
    addMetaItem(labels.type || "Classification", it.typeLabel);
    addMetaItem(labels.quantity || "Quantity / Tier", it.qtyLabel);
    if (it.sourceShort) addMetaItem(labels.source || "Source", it.sourceShort);

    bodyEl.textContent = "";

    // Optional slide selector inside modal
    if (it.slides && it.slides.length > 1) {
      var slideRow = document.createElement("div");
      slideRow.className = "item-modal-slides";
      it.slides.forEach(function (sl, idx) {
        var sbtn = document.createElement("button");
        sbtn.type = "button";
        sbtn.className = "variant-btn" + (idx === 0 ? " is-active" : "");
        sbtn.textContent = sl.label || String(idx + 1);
        sbtn.addEventListener("click", function () {
          var targetImg = mediaEl.querySelector("img");
          if (targetImg) {
            targetImg.src = sl.src;
            targetImg.alt = sl.alt || it.name;
          }
          slideRow.querySelectorAll(".variant-btn").forEach(function (b) { b.classList.remove("is-active"); });
          sbtn.classList.add("is-active");
        });
        slideRow.appendChild(sbtn);
      });
      addField(labels.previews || "Official Previews", slideRow);
    }

    if (it.overview) {
      var ov = document.createElement("p");
      ov.textContent = it.overview;
      addField(labels.overview || "Overview", ov);
    }

    if (it.details && it.details.length) {
      var ul = document.createElement("ul");
      ul.className = "item-modal-list";
      it.details.forEach(function (line) {
        var li = document.createElement("li");
        li.textContent = line;
        ul.appendChild(li);
      });
      addField(labels.details || "Confirmed Details", ul);
    }

    if (it.variants && it.variants.length) {
      var vbox = document.createElement("div");
      vbox.className = "item-modal-variants";
      it.variants.forEach(function (v) {
        var card = document.createElement("div");
        card.className = "item-modal-variant-card";
        var vh = document.createElement("div");
        vh.className = "item-modal-variant-head";
        var vt = document.createElement("strong");
        vt.textContent = v.name;
        vh.appendChild(vt);
        if (v.tag) {
          var vtag = document.createElement("span");
          vtag.className = "status-chip is-lore";
          vtag.textContent = v.tag;
          vh.appendChild(vtag);
        }
        var vp = document.createElement("p");
        vp.textContent = v.desc;
        card.appendChild(vh);
        card.appendChild(vp);
        if (v.note) {
          var vn = document.createElement("small");
          vn.textContent = v.note;
          card.appendChild(vn);
        }
        vbox.appendChild(card);
      });
      addField(labels.variants || "Variants & Related Editions", vbox);
    }

    if (it.contextImage) {
      var fig = document.createElement("figure");
      fig.className = "item-modal-context-fig";
      var cimg = document.createElement("img");
      cimg.src = it.contextImage.src;
      cimg.alt = it.contextImage.alt || it.name;
      if (it.contextImage.w) cimg.width = it.contextImage.w;
      if (it.contextImage.h) cimg.height = it.contextImage.h;
      cimg.loading = "lazy";
      fig.appendChild(cimg);
      if (it.contextImage.caption) {
        var cap = document.createElement("figcaption");
        cap.textContent = it.contextImage.caption;
        fig.appendChild(cap);
      }
      addField(labels.contextRef || "Contextual Reference", fig);
    }

    if (it.links && it.links.length) {
      var lrow = document.createElement("div");
      lrow.className = "item-modal-links";
      it.links.forEach(function (lk) {
        var a = document.createElement("a");
        a.className = "item-modal-link-chip";
        a.href = lk.href;
        a.textContent = lk.label + " →";
        lrow.appendChild(a);
      });
      addField(labels.related || "Related Entries", lrow);
    }

    if (it.disclaimer) {
      var disc = document.createElement("div");
      disc.className = "item-modal-disclaimer";
      disc.textContent = it.disclaimer;
      bodyEl.appendChild(disc);
    }

    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modal.scrollTop = 0;
    closeBtn.focus();
  }

  function closeItem() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  cards.forEach(function (card) {
    var id = card.getAttribute("data-item-id");
    var triggerBtn = card.querySelector(".item-detail-btn");
    card.addEventListener("click", function (e) {
      if (e.target.closest("a") || e.target.closest(".variant-btn")) return;
      openItem(id, triggerBtn || card);
    });
    if (triggerBtn) {
      triggerBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        openItem(id, triggerBtn);
      });
    }
  });

  if (closeBtn) closeBtn.addEventListener("click", closeItem);
  if (backdrop) {
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeItem();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (!backdrop || backdrop.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeItem();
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

  // Initial states
  updatePillStates();
  restoreDefaultCollapse();
  if (window.location.hash) {
    expandForHash(window.location.hash, true);
  }
  window.addEventListener("hashchange", function () {
    expandForHash(window.location.hash, true);
  });
})();
