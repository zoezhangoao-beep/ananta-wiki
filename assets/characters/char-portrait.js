/* ANANTA Wiki — Official Character Portrait Carousel & High-Res Lightbox
 * Zero dependencies, XSS-safe DOM APIs, keyboard + touch swipe + accessible labels.
 */
(function () {
  "use strict";

  var lb = null;
  var lbImg = null;
  var lbCap = null;
  var lbPrev = null;
  var lbNext = null;
  var lbClose = null;
  var lbSlides = [];
  var lbIdx = 0;

  var docLang = (document.documentElement.getAttribute("lang") || "en").toLowerCase();
  var isJa = docLang.indexOf("ja") === 0;
  var isKo = docLang.indexOf("ko") === 0;
  var isZh = docLang.indexOf("zh") === 0;

  var T = {
    close: isJa ? "閉じる" : (isKo ? "닫기" : (isZh ? "關閉大圖" : "Close")),
    prev: isJa ? "前の立ち絵" : (isKo ? "이전 일러스트" : (isZh ? "上一張立繪" : "Previous portrait")),
    next: isJa ? "次の立ち絵" : (isKo ? "다음 일러스트" : (isZh ? "下一張立繪" : "Next portrait")),
    zoomHint: isJa ? "クリックで拡大" : (isKo ? "클릭하여 크게 보기" : (isZh ? "點擊檢視高清大圖" : "Click to enlarge"))
  };

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function ensureLightbox() {
    if (lb) return;
    lb = el("div", { class: "pc-lightbox", role: "dialog", "aria-modal": "true", "aria-label": T.zoomHint, hidden: "" });
    var inner = el("div", { class: "pc-lb-inner" });
    lbClose = el("button", { type: "button", class: "pc-lb-btn pc-lb-close", "aria-label": T.close, title: T.close }, "×");
    lbPrev = el("button", { type: "button", class: "pc-lb-btn pc-lb-nav pc-lb-prev", "aria-label": T.prev, title: T.prev }, "‹");
    lbNext = el("button", { type: "button", class: "pc-lb-btn pc-lb-nav pc-lb-next", "aria-label": T.next, title: T.next }, "›");
    lbImg = el("img", { class: "pc-lb-img", alt: "" });
    lbCap = el("div", { class: "pc-lb-cap" });

    inner.appendChild(lbClose);
    inner.appendChild(lbPrev);
    inner.appendChild(lbImg);
    inner.appendChild(lbNext);
    inner.appendChild(lbCap);
    lb.appendChild(inner);
    document.body.appendChild(lb);

    lbClose.addEventListener("click", closeLightbox);
    lb.addEventListener("click", function (e) {
      if (e.target === lb) closeLightbox();
    });
    lbPrev.addEventListener("click", function (e) {
      e.stopPropagation();
      stepLightbox(-1);
    });
    lbNext.addEventListener("click", function (e) {
      e.stopPropagation();
      stepLightbox(1);
    });

    document.addEventListener("keydown", function (e) {
      if (!lb || lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft" && lbSlides.length > 1) stepLightbox(-1);
      else if (e.key === "ArrowRight" && lbSlides.length > 1) stepLightbox(1);
    });

    // Touch swipe inside lightbox
    var startX = 0;
    lb.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches.length) startX = e.touches[0].clientX;
    }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (lbSlides.length < 2 || !e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  function renderLightbox() {
    var s = lbSlides[lbIdx];
    if (!s) return;
    lbImg.src = s.src;
    lbImg.alt = s.alt || s.label || "";
    lbCap.textContent = s.label || s.alt || "";
    var multi = lbSlides.length > 1;
    lbPrev.hidden = !multi;
    lbNext.hidden = !multi;
  }

  function openLightbox(slides, index) {
    ensureLightbox();
    lbSlides = slides || [];
    lbIdx = Math.max(0, Math.min(index || 0, lbSlides.length - 1));
    renderLightbox();
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function closeLightbox() {
    if (!lb) return;
    lb.hidden = true;
    document.body.style.overflow = "";
  }

  function stepLightbox(delta) {
    if (lbSlides.length < 2) return;
    lbIdx = (lbIdx + delta + lbSlides.length) % lbSlides.length;
    renderLightbox();
  }

  // Initialize any Captain (or multi-portrait) carousel
  document.querySelectorAll("[data-portrait-carousel]").forEach(function (root) {
    var slides = Array.from(root.querySelectorAll(".pc-slide"));
    if (!slides.length) return;
    var prevBtn = root.querySelector(".pc-prev");
    var nextBtn = root.querySelector(".pc-next");
    var dots = Array.from(root.querySelectorAll(".pc-dot"));
    var capEl = root.querySelector(".pc-form-label");
    var idx = 0;

    var slideMeta = slides.map(function (s) {
      var im = s.querySelector("img");
      return {
        src: im ? im.getAttribute("src") : "",
        alt: im ? im.getAttribute("alt") : "",
        label: s.getAttribute("data-label") || (im ? im.getAttribute("alt") : "")
      };
    });

    function show(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        var on = i === idx;
        s.classList.toggle("is-active", on);
        s.setAttribute("aria-hidden", String(!on));
      });
      dots.forEach(function (d, i) {
        var on = i === idx;
        d.classList.toggle("is-active", on);
        d.setAttribute("aria-selected", String(on));
      });
      if (capEl) capEl.textContent = slideMeta[idx].label || "";
    }

    if (prevBtn) prevBtn.addEventListener("click", function (e) { e.stopPropagation(); show(idx - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function (e) { e.stopPropagation(); show(idx + 1); });
    dots.forEach(function (d, i) {
      d.addEventListener("click", function (e) { e.stopPropagation(); show(i); });
    });

    // Click image to open high-res Lightbox
    slides.forEach(function (s, i) {
      var im = s.querySelector("img");
      if (!im) return;
      im.style.cursor = "zoom-in";
      im.title = T.zoomHint;
      im.addEventListener("click", function () { openLightbox(slideMeta, i); });
    });

    // Keyboard navigation when carousel has focus
    root.addEventListener("keydown", function (e) {
      if (lb && !lb.hidden) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); show(idx - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(idx + 1); }
    });

    // Mobile swipe support
    var sx = 0;
    root.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches.length) sx = e.touches[0].clientX;
    }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (!e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 36) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });

    show(0);
  });

  // Single official portrait click-to-enlarge
  document.querySelectorAll(".portrait-frame.is-official-contain img").forEach(function (im) {
    im.style.cursor = "zoom-in";
    im.title = T.zoomHint;
    im.setAttribute("tabindex", "0");
    var open = function () {
      openLightbox([{ src: im.getAttribute("src"), alt: im.getAttribute("alt"), label: im.getAttribute("alt") }], 0);
    };
    im.addEventListener("click", open);
    im.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  });
})();
