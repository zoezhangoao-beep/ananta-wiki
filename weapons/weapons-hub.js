/* ANANTA Wiki — Unified Weapons & Combat Equipment Hub Tab Switcher
 * Zero-duplication hybrid architecture:
 * - /weapons/ renders a 5-tab browser (default: Weapons)
 * - Each tab loads the real content, modals, and configs from its independent subpage
 * - The 5 independent subpages remain 100% intact for direct access and SEO
 */
(function () {
  "use strict";

  var tabBar = document.querySelector(".hub-tab-bar");
  var panel = document.getElementById("hub-tab-panel");
  if (!tabBar || !panel) return;

  var tabs = Array.prototype.slice.call(tabBar.querySelectorAll('.hub-tab-btn[data-tab]'));
  if (!tabs.length) return;

  var DEFAULT_TAB = "weapons";
  var tabUrls = {};
  tabs.forEach(function (btn) {
    var key = btn.getAttribute("data-tab");
    var src = btn.getAttribute("data-src");
    if (key && src) tabUrls[key] = src;
  });

  var htmlCache = Object.create(null);
  var activeTab = "";
  var requestSeq = 0;

  var LOADING_TEXT = {
    en: "Loading database...",
    ja: "データベースを読み込み中...",
    ko: "데이터베이스를 불러오는 중...",
    "zh-hant": "載入資料庫中..."
  };
  var ERROR_TEXT = {
    en: "Unable to load this section right now.",
    ja: "このセクションを読み込めませんでした。",
    ko: "이 섹션을 불러오지 못했습니다。",
    "zh-hant": "暫時無法載入此章節。"
  };
  var OPEN_PAGE_TEXT = {
    en: "Open standalone page →",
    ja: "個別ページを開く →",
    ko: "개별 페이지 열기 →",
    "zh-hant": "開啟獨立頁面 →"
  };

  function getLang() {
    var raw = (document.documentElement.lang || "en").toLowerCase();
    if (raw.indexOf("ja") === 0) return "ja";
    if (raw.indexOf("ko") === 0) return "ko";
    if (raw.indexOf("zh") === 0) return "zh-hant";
    return "en";
  }

  function isAbsoluteUrl(u) {
    return /^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(u) || u.charAt(0) === "/";
  }

  function resolveRelativeUrl(raw, baseUrl) {
    if (!raw || isAbsoluteUrl(raw)) return raw;
    try {
      var u = new URL(raw, baseUrl);
      return u.pathname + u.search + u.hash;
    } catch (err) {
      return raw;
    }
  }

  function rewriteNodeUrls(container, baseUrl) {
    container.querySelectorAll("img[src], source[src]").forEach(function (el) {
      var s = el.getAttribute("src");
      if (s && !isAbsoluteUrl(s)) el.setAttribute("src", resolveRelativeUrl(s, baseUrl));
    });
    container.querySelectorAll("a[href]").forEach(function (el) {
      var h = el.getAttribute("href");
      if (h && !isAbsoluteUrl(h)) el.setAttribute("href", resolveRelativeUrl(h, baseUrl));
    });
  }

  function rewriteJsonConfigs(container, baseUrl) {
    var fraCfg = container.querySelector("#fra-config");
    if (fraCfg) {
      try {
        var cfg = JSON.parse(fraCfg.textContent || "{}");
        if (cfg.catalogUrl) cfg.catalogUrl = resolveRelativeUrl(cfg.catalogUrl, baseUrl);
        if (cfg.assetBase) cfg.assetBase = resolveRelativeUrl(cfg.assetBase, baseUrl);
        fraCfg.textContent = JSON.stringify(cfg);
      } catch (err) {}
    }

    var wpnData = container.querySelector("#wpn-modal-data");
    if (wpnData) {
      try {
        var data = JSON.parse(wpnData.textContent || "{}");
        var entries = data.entries || {};
        Object.keys(entries).forEach(function (id) {
          var item = entries[id];
          if (!item) return;
          if (item.image) item.image = resolveRelativeUrl(item.image, baseUrl);
          if (Array.isArray(item.links)) {
            item.links.forEach(function (lk) {
              if (lk && lk.href) lk.href = resolveRelativeUrl(lk.href, baseUrl);
            });
          }
        });
        wpnData.textContent = JSON.stringify(data);
      } catch (err) {}
    }
  }

  function extractSubpageFragment(htmlText, subpageUrl) {
    var parser = new DOMParser();
    var doc = parser.parseFromString(htmlText, "text/html");
    var mainContainer = doc.querySelector("main .container") || doc.querySelector("main");
    var wrapper = document.createElement("div");
    wrapper.className = "hub-panel-inner";

    if (mainContainer) {
      var children = Array.prototype.slice.call(mainContainer.children);
      var started = false;
      var hasSubDbNav = Boolean(mainContainer.querySelector(".sub-db-nav"));
      for (var i = 0; i < children.length; i++) {
        var child = children[i];
        if (child.classList.contains("back-top-row")) break;
        if (!started) {
          if (hasSubDbNav) {
            if (child.classList.contains("sub-db-nav")) started = true;
          } else if (child.classList.contains("guide-hero")) {
            started = true;
          }
          continue;
        }
        // Avoid duplicating #sec-faq already rendered by the Hub page for FAQPage JSON-LD parity
        if (child.id === "sec-faq" && document.getElementById("sec-faq")) continue;
        wrapper.appendChild(document.importNode(child, true));
      }
    }

    // Clone config, modal data & backdrops (without duplicating inline scripts)
    ["#fra-config", "#wpn-modal-data", "#wpn-modal-backdrop", "#fra-modal-backdrop"].forEach(function (sel) {
      var found = doc.querySelector(sel);
      if (found) wrapper.appendChild(document.importNode(found, true));
    });

    var absBase = new URL(subpageUrl, window.location.href).href;
    rewriteNodeUrls(wrapper, absBase);
    rewriteJsonConfigs(wrapper, absBase);
    return wrapper;
  }

  function setTabButtonState(key) {
    tabs.forEach(function (btn) {
      var isAct = btn.getAttribute("data-tab") === key;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
      btn.setAttribute("tabindex", isAct ? "0" : "-1");
      if (isAct) {
        panel.setAttribute("aria-labelledby", btn.id || "");
        try {
          btn.scrollIntoView({ block: "nearest", inline: "nearest" });
        } catch (err) {}
      }
    });
  }

  function showLoading() {
    var lang = getLang();
    panel.innerHTML = '<div class="hub-loading-box">' + (LOADING_TEXT[lang] || LOADING_TEXT.en) + "</div>";
  }

  function showError(subpageUrl) {
    var lang = getLang();
    panel.innerHTML =
      '<div class="hub-loading-box is-error"><p>' +
      (ERROR_TEXT[lang] || ERROR_TEXT.en) +
      '</p><a href="' + subpageUrl + '">' +
      (OPEN_PAGE_TEXT[lang] || OPEN_PAGE_TEXT.en) +
      "</a></div>";
  }

  function mountTab(key, htmlText, subpageUrl) {
    document.body.style.overflow = "";
    var fragment = extractSubpageFragment(htmlText, subpageUrl);
    panel.textContent = "";
    panel.appendChild(fragment);
    panel.setAttribute("data-active-tab", key);

    if (typeof window.AnantaWeaponsInit === "function") {
      window.AnantaWeaponsInit(panel);
    }
    if (typeof window.AnantaArchiveInit === "function") {
      window.AnantaArchiveInit(panel);
    }
  }

  function activateTab(key, opts) {
    var options = opts || {};
    var safeKey = tabUrls[key] ? key : DEFAULT_TAB;
    var subpageUrl = tabUrls[safeKey];
    if (!subpageUrl) return;

    if (activeTab === safeKey && !options.force) return;
    activeTab = safeKey;
    setTabButtonState(safeKey);

    if (options.updateHistory) {
      var targetHash = "#" + safeKey;
      if (window.location.hash !== targetHash) {
        try {
          window.history.pushState({ weaponsTab: safeKey }, "", targetHash);
        } catch (err) {
          window.location.hash = targetHash;
        }
      }
    }

    var seq = ++requestSeq;
    if (htmlCache[safeKey]) {
      mountTab(safeKey, htmlCache[safeKey], subpageUrl);
      return;
    }

    showLoading();
    fetch(subpageUrl, { credentials: "same-origin" })
      .then(function (resp) {
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return resp.text();
      })
      .then(function (htmlText) {
        htmlCache[safeKey] = htmlText;
        if (seq !== requestSeq) return;
        mountTab(safeKey, htmlText, subpageUrl);
      })
      .catch(function () {
        if (seq !== requestSeq) return;
        showError(subpageUrl);
      });
  }

  function getTabFromHash() {
    var h = (window.location.hash || "").slice(1).toLowerCase();
    if (tabUrls[h]) return h;
    return null;
  }

  function handleLegacyHashOrTab() {
    var raw = (window.location.hash || "").slice(1);
    if (raw) {
      var legacyEl = document.getElementById(raw);
      var legacyTarget = legacyEl && legacyEl.getAttribute("data-legacy-target");
      if (legacyTarget) {
        window.location.replace(legacyTarget);
        return;
      }
    }
    var tabKey = getTabFromHash() || DEFAULT_TAB;
    activateTab(tabKey, { updateHistory: false });
  }

  tabs.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-tab");
      if (key) activateTab(key, { updateHistory: true });
    });

    btn.addEventListener("keydown", function (e) {
      var nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
      else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabs.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        tabs[nextIdx].focus();
        var nextKey = tabs[nextIdx].getAttribute("data-tab");
        if (nextKey) activateTab(nextKey, { updateHistory: true });
      }
    });
  });

  window.addEventListener("popstate", handleLegacyHashOrTab);
  window.addEventListener("hashchange", handleLegacyHashOrTab);

  // Initial load: honor legacy anchor redirect, or #tab hash, or default to Weapons
  handleLegacyHashOrTab();
})();
