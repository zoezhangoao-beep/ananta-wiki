/* ANANTA Wiki — Shared Locations & Maps Collapsible + Filter + Accessible Modal Component
 * Used across all four language editions: EN, JA, KO, zh-Hant.
 */
(function () {
  "use strict";

  var searchInput = document.getElementById("loc-search");
  var catBtns = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var cityBtns = Array.prototype.slice.call(document.querySelectorAll("[data-city-filter]"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".loc-card[data-loc-id]"));
  var sections = Array.prototype.slice.call(document.querySelectorAll(".dir-section[data-section]"));
  var countEl = document.getElementById("visible-count");
  var sectionsCountEl = document.getElementById("visible-sections");
  var emptyEl = document.getElementById("empty-state");
  var resetBtn = document.getElementById("reset-filters");
  var jumpLinks = Array.prototype.slice.call(document.querySelectorAll(".quick-pill"));

  var DEFAULT_OPEN = {
    cities: true,
    areas: true,
    landmarks: false,
    shops: false,
  };

  var activeCategory = "all";
  var activeCity = "all";

  function setSectionExpanded(sec, expanded) {
    if (!sec) return;
    var btn = sec.querySelector(".dir-section-toggle");
    var panel = sec.querySelector(".loc-collapse");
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

  // Bind section accordion buttons (click + native Enter/Space via <button>)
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
    var isFiltering = Boolean(q) || activeCategory !== "all" || activeCity !== "all";
    var visibleCards = 0;

    cards.forEach(function (card) {
      var group = card.getAttribute("data-group") || "";
      var city = card.getAttribute("data-city") || "";
      var searchText = (card.getAttribute("data-search") || "").toLowerCase();
      var matchesCat = activeCategory === "all" || group === activeCategory;
      var matchesCity = activeCity === "all" || city === activeCity;
      var matchesQuery = !q || searchText.indexOf(q) !== -1 || (card.textContent || "").toLowerCase().indexOf(q) !== -1;
      var show = matchesCat && matchesCity && matchesQuery;
      card.hidden = !show;
      if (show) visibleCards++;
    });

    var visibleSections = 0;
    sections.forEach(function (sec) {
      var secKey = sec.getAttribute("data-section") || "";
      var matchesCatSec = activeCategory === "all" || secKey === activeCategory;
      var matchCount = 0;
      sec.querySelectorAll(".loc-card[data-loc-id]").forEach(function (c) {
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
    catBtns.forEach(function (btn) {
      var isAct = (btn.getAttribute("data-filter") || "all") === activeCategory;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-pressed", isAct ? "true" : "false");
    });
    cityBtns.forEach(function (btn) {
      var isAct = (btn.getAttribute("data-city-filter") || "all") === activeCity;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-pressed", isAct ? "true" : "false");
    });
  }

  function setCategory(cat) {
    activeCategory = cat || "all";
    updatePillStates();
    applyFilters();
  }

  function setCity(city) {
    activeCity = city || "all";
    updatePillStates();
    applyFilters();
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }
  catBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setCategory(btn.getAttribute("data-filter") || "all");
    });
  });
  cityBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setCity(btn.getAttribute("data-city-filter") || "all");
    });
  });
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      if (searchInput) searchInput.value = "";
      activeCategory = "all";
      activeCity = "all";
      updatePillStates();
      applyFilters();
    });
  }

  function expandForHash(hash) {
    if (!hash || hash.length < 2) return;
    var target = null;
    try {
      target = document.getElementById(decodeURIComponent(hash.slice(1)));
    } catch (err) {
      return;
    }
    if (!target) return;
    var parentSec = target.closest(".dir-section[data-section]");
    if (parentSec) {
      setSectionExpanded(parentSec, true);
    }
  }

  jumpLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      var href = link.getAttribute("href") || "";
      if (activeCategory !== "all" || activeCity !== "all" || (searchInput && searchInput.value.trim() !== "")) {
        if (searchInput) searchInput.value = "";
        activeCategory = "all";
        activeCity = "all";
        updatePillStates();
        applyFilters();
      }
      if (href.charAt(0) === "#") {
        expandForHash(href);
      }
    });
  });

  // Initial states
  updatePillStates();
  restoreDefaultCollapse();
  if (window.location.hash) {
    expandForHash(window.location.hash);
  }
  window.addEventListener("hashchange", function () {
    expandForHash(window.location.hash);
  });

  /* ================= Reusable Accessible Location Modal ================= */
  var dataEl = document.getElementById("loc-modal-data");
  var backdrop = document.getElementById("loc-modal-backdrop");
  var modal = document.getElementById("loc-modal");
  var closeBtn = document.getElementById("loc-modal-close");
  var mediaEl = document.getElementById("loc-modal-media");
  var titleEl = document.getElementById("loc-modal-title");
  var enEl = document.getElementById("loc-modal-en");
  var taglineEl = document.getElementById("loc-modal-tagline");
  var metaGridEl = document.getElementById("loc-modal-meta");
  var bodyEl = document.getElementById("loc-modal-body");

  if (!dataEl || !backdrop || !modal || !closeBtn) return;

  var parsed;
  try {
    parsed = JSON.parse(dataEl.textContent || "{}");
  } catch (err) {
    return;
  }

  var labels = parsed.labels || {};
  var places = parsed.locations || {};
  var characters = parsed.characters || {};
  var organizations = parsed.organizations || {};
  var icons = parsed.icons || {};
  var fallbackAvatar = parsed.fallbackAvatar || "";
  var lastTrigger = null;

  function makeSvgNode(svgMarkup) {
    var tpl = document.createElement("template");
    tpl.innerHTML = svgMarkup;
    return tpl.content.firstElementChild;
  }

  function addMetaItem(key, val) {
    if (!val) return;
    var item = document.createElement("div");
    item.className = "loc-modal-meta-item";
    var k = document.createElement("span");
    k.className = "loc-modal-meta-key";
    k.textContent = key;
    var v = document.createElement("span");
    v.className = "loc-modal-meta-val";
    v.textContent = val;
    item.appendChild(k);
    item.appendChild(v);
    metaGridEl.appendChild(item);
  }

  function addField(label, node) {
    var wrap = document.createElement("div");
    wrap.className = "loc-modal-field";
    var lbl = document.createElement("span");
    lbl.className = "loc-modal-label";
    lbl.textContent = label;
    wrap.appendChild(lbl);
    wrap.appendChild(node);
    bodyEl.appendChild(wrap);
  }

  function addBulletGroup(parent, heading, items) {
    if (!items || !items.length) return false;
    var h = document.createElement("div");
    h.className = "loc-modal-subhead";
    h.textContent = heading;
    var ul = document.createElement("ul");
    ul.className = "loc-modal-list";
    items.forEach(function (txt) {
      var li = document.createElement("li");
      li.textContent = txt;
      ul.appendChild(li);
    });
    parent.appendChild(h);
    parent.appendChild(ul);
    return true;
  }

  function openLocation(id, trigger) {
    var loc = places[id];
    if (!loc) return;
    lastTrigger = trigger || null;

    mediaEl.textContent = "";
    if (loc.image) {
      mediaEl.className = "loc-modal-media";
      var img = document.createElement("img");
      img.src = loc.image;
      img.alt = loc.alt || loc.name;
      if (loc.imgPos) img.style.objectPosition = loc.imgPos;
      if (loc.w) img.width = loc.w;
      if (loc.h) img.height = loc.h;
      mediaEl.appendChild(img);
    } else {
      mediaEl.className = "loc-modal-media is-placeholder";
      var iconMarkup = icons[loc.icon || "landmark"] || icons.landmark || "";
      if (iconMarkup) {
        var svg = makeSvgNode(iconMarkup);
        if (svg) mediaEl.appendChild(svg);
      }
      var ph = document.createElement("span");
      ph.textContent = labels.noPhoto || "";
      mediaEl.appendChild(ph);
    }

    titleEl.textContent = loc.name || "";
    if (loc.officialName && loc.officialName !== loc.name) {
      enEl.textContent = loc.officialName;
      enEl.hidden = false;
    } else {
      enEl.textContent = "";
      enEl.hidden = true;
    }

    if (loc.tagline) {
      taglineEl.textContent = loc.tagline;
      taglineEl.hidden = false;
    } else {
      taglineEl.textContent = "";
      taglineEl.hidden = true;
    }

    metaGridEl.textContent = "";
    addMetaItem(labels.city || "City", loc.cityLabel);
    if (loc.areaLabel) addMetaItem(labels.area || "Area", loc.areaLabel);
    addMetaItem(labels.type || "Type", loc.typeLabel);

    bodyEl.textContent = "";

    if (loc.overview) {
      var ov = document.createElement("p");
      ov.textContent = loc.overview;
      addField(labels.overview || "Overview", ov);
    }

    var hasFeatures = (loc.features && loc.features.length) ||
                      (loc.landmarks && loc.landmarks.length) ||
                      (loc.activities && loc.activities.length) ||
                      (loc.explore && loc.explore.length);
    if (hasFeatures) {
      var box = document.createElement("div");
      addBulletGroup(box, labels.features || "Key Features", loc.features);
      addBulletGroup(box, labels.landmarks || "Key Landmarks", loc.landmarks);
      addBulletGroup(box, labels.activities || "Announced Activities", loc.activities);
      addBulletGroup(box, labels.explore || "Explorable Content", loc.explore);
      addField(labels.detailsHeading || "Location Highlights", box);
    }

    if (loc.chars && loc.chars.length) {
      var charItems = [];
      loc.chars.forEach(function (cid) {
        if (characters[cid]) charItems.push(characters[cid]);
      });
      if (charItems.length) {
        var row = document.createElement("div");
        row.className = "loc-char-list";
        charItems.forEach(function (c) {
          var a = document.createElement("a");
          a.className = "loc-char-chip";
          a.href = c.href;
          var av = document.createElement("img");
          av.className = "loc-char-avatar";
          av.src = c.avatar;
          av.alt = c.name;
          av.width = 58;
          av.height = 58;
          av.loading = "lazy";
          av.onerror = function () {
            this.onerror = null;
            if (fallbackAvatar) this.src = fallbackAvatar;
          };
          var sp = document.createElement("span");
          sp.textContent = c.name;
          a.appendChild(av);
          a.appendChild(sp);
          row.appendChild(a);
        });
        addField(labels.chars || "Related Characters", row);
      }
    }

    if (loc.orgs && loc.orgs.length) {
      var orgItems = [];
      loc.orgs.forEach(function (oid) {
        if (organizations[oid]) orgItems.push(organizations[oid]);
      });
      if (orgItems.length) {
        var orgGrid = document.createElement("div");
        orgGrid.className = "loc-org-list";
        orgItems.forEach(function (o) {
          var oa = document.createElement("a");
          oa.className = "loc-org-chip";
          oa.href = o.href;
          var plate = document.createElement("span");
          plate.className = "loc-org-logo" + (o.variant && o.variant !== "light" ? " is-" + o.variant : "");
          var oimg = document.createElement("img");
          oimg.src = o.logo;
          oimg.alt = o.name;
          oimg.loading = "lazy";
          plate.appendChild(oimg);
          var oname = document.createElement("span");
          oname.className = "loc-org-name";
          oname.textContent = o.name;
          oa.appendChild(plate);
          oa.appendChild(oname);
          orgGrid.appendChild(oa);
        });
        addField(labels.orgs || "Related Organizations", orgGrid);
      }
    }

    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modal.scrollTop = 0;
    closeBtn.focus();
  }

  function closeLocation() {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll("[data-loc-id]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openLocation(btn.getAttribute("data-loc-id"), btn);
    });
  });

  closeBtn.addEventListener("click", closeLocation);

  backdrop.addEventListener("click", function (e) {
    if (e.target === backdrop) closeLocation();
  });

  document.addEventListener("keydown", function (e) {
    if (backdrop.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeLocation();
      return;
    }
    if (e.key === "Tab") {
      var focusables = modal.querySelectorAll("button:not([disabled]), a[href], [tabindex]:not([tabindex=\"-1\"])");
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
})();
