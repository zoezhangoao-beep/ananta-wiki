/* ANANTA Wiki — Data-Driven Combat Stats & City Skills Panel
 * Reads /assets/data/character-stats.json cleanly per character slug.
 * Never fabricates numbers. Shows official/observed values only; unannounced fields display clean hollow bars.
 */
(function () {
  "use strict";

  var mount = document.getElementById("cs-panel");
  if (!mount) return;

  var slug = (mount.getAttribute("data-char-slug") || "").trim().toLowerCase();
  var locale = (mount.getAttribute("data-locale") || "en").trim().toLowerCase();
  if (!slug) return;

  var I18N = {
    en: {
      title: "Combat Stats & City Skills",
      secBase: "Base Combat Stats",
      secLevels: "Level Scaling",
      secCity: "City Skills",
      secSource: "Evidence Status",
      maxHp: "Max HP",
      atk: "ATK",
      def: "DEF",
      psionicGauge: "Psionic Gauge",
      strength: "Strength",
      agility: "Agility",
      stamina: "Stamina",
      intelligence: "Intelligence",
      tech: "Tech",
      intuition: "Intuition",
      pendingVal: "—",
      statusOfficial: "Official Published",
      statusObserved: "In-Game Observed",
      statusResearch: "Internal Research",
      statusUnannounced: "Not Announced",
      levelsPending: "Level scaling (L1 / L30 / L60) has not been officially published yet.",
      unannouncedNote: "Official numeric stats and City Skills have not been published yet. Unverified datamined figures are intentionally withheld until confirmed.",
      legendTitle: "Data tiers:",
      legendOfficial: "Official Published",
      legendObserved: "In-Game Observed",
      legendResearch: "Internal Research (Not displayed as official)"
    },
    ja: {
      title: "戦闘ステータス・都市スキル",
      secBase: "基礎戦闘数値",
      secLevels: "レベル成長",
      secCity: "都市スキル",
      secSource: "データ出典区分",
      maxHp: "最大HP",
      atk: "攻撃力",
      def: "防御力",
      psionicGauge: "霊能ゲージ",
      strength: "筋力",
      agility: "敏捷性",
      stamina: "スタミナ",
      intelligence: "知力",
      tech: "技術",
      intuition: "直感",
      pendingVal: "—",
      statusOfficial: "公式公開",
      statusObserved: "ゲーム画面確認",
      statusResearch: "内部調査データ",
      statusUnannounced: "公式未公表",
      levelsPending: "レベル成長データ（L1 / L30 / L60）は公式未公表です。",
      unannouncedNote: "戦闘数値・都市スキル数値は公式未公表です。未確認の解析データは公式確定まで表示しません。",
      legendTitle: "データ区分：",
      legendOfficial: "公式公開",
      legendObserved: "画面確認",
      legendResearch: "内部調査（公式値としては非掲載）"
    },
    ko: {
      title: "전투 능력치 · 도시 스킬",
      secBase: "기본 전투 수치",
      secLevels: "레벨 성장",
      secCity: "도시 스킬",
      secSource: "데이터 출처 구분",
      maxHp: "최대 HP",
      atk: "공격력",
      def: "방어력",
      psionicGauge: "사이오닉 게이지",
      strength: "힘",
      agility: "민첩",
      stamina: "지구력",
      intelligence: "지능",
      tech: "기술",
      intuition: "직감",
      pendingVal: "—",
      statusOfficial: "공식 공개",
      statusObserved: "인게임 확인",
      statusResearch: "내부 조사 자료",
      statusUnannounced: "공식 미공개",
      levelsPending: "레벨 성장 데이터(L1 / L30 / L60)는 공식 발표되지 않았습니다.",
      unannouncedNote: "공식 전투 수치와 도시 스킬 수치는 아직 공개되지 않았습니다. 미확인 데이터마이닝 수치는 확정 전까지 표시하지 않습니다.",
      legendTitle: "데이터 구분:",
      legendOfficial: "공식 공개",
      legendObserved: "인게임 확인",
      legendResearch: "내부 조사 (공식 값으로 미표시)"
    },
    "zh-hant": {
      title: "戰鬥屬性與都市技能",
      secBase: "基礎戰鬥數值",
      secLevels: "等級成長對比",
      secCity: "都市技能",
      secSource: "資料證據分級",
      maxHp: "最大生命值（Max HP）",
      atk: "攻擊力（ATK）",
      def: "防禦力（DEF）",
      psionicGauge: "靈能計量條",
      strength: "力量",
      agility: "敏捷",
      stamina: "耐力",
      intelligence: "智力",
      tech: "技術",
      intuition: "直覺",
      pendingVal: "—",
      statusOfficial: "官方公布",
      statusObserved: "遊戲畫面觀察",
      statusResearch: "內部研究資料",
      statusUnannounced: "官方尚未公布",
      levelsPending: "等級成長數據（L1／L30／L60）官方尚未公布，暫不顯示數值。",
      unannouncedNote: "官方尚未公開此角色的戰鬥數值與都市技能數值；未經官方確認的內部研究／解包數值不予對外冒充正式資料。",
      legendTitle: "區分說明：",
      legendOfficial: "官方公布",
      legendObserved: "畫面觀察",
      legendResearch: "內部研究（不作為正式數值展示）"
    }
  };

  var t = I18N[locale] || I18N.en;

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function statusMeta(status) {
    if (status === "official-published") return { label: t.statusOfficial, cls: "is-official" };
    if (status === "in-game-observed") return { label: t.statusObserved, cls: "is-observed" };
    if (status === "internal-research") return { label: t.statusResearch, cls: "is-research" };
    return { label: t.statusUnannounced, cls: "is-unannounced" };
  }

  function makeBarRow(label, value, maxVal, isCity) {
    var row = el("div", { class: "cs-bar-row" + (isCity ? " is-city" : "") + (typeof value !== "number" ? " is-empty" : "") });
    var head = el("div", { class: "cs-bar-head" });
    head.appendChild(el("span", { class: "cs-bar-label" }, label));
    var valText = typeof value === "number" ? String(value) : t.pendingVal;
    head.appendChild(el("strong", { class: "cs-bar-val" }, valText));
    row.appendChild(head);

    var track = el("div", { class: "cs-bar-track", role: "presentation" });
    var pct = 0;
    if (typeof value === "number" && maxVal > 0) {
      pct = Math.max(0, Math.min(100, Math.round((value / maxVal) * 100)));
    }
    var fill = el("div", { class: "cs-bar-fill" });
    fill.style.width = pct + "%";
    track.appendChild(fill);
    row.appendChild(track);
    return row;
  }

  function render(entry, scales) {
    mount.textContent = "";
    var st = statusMeta(entry.evidenceStatus);

    // Header
    var head = el("div", { class: "cs-head" });
    head.appendChild(el("h3", { id: "cs-panel-heading" }, t.title));
    head.appendChild(el("span", { class: "cs-status-pill " + st.cls }, st.label));
    mount.appendChild(head);

    // Optional Level Growth Switcher (ONLY rendered when character actually has level data!)
    var levelsObj = entry.levels && typeof entry.levels === "object" ? entry.levels : null;
    var levelKeys = levelsObj ? Object.keys(levelsObj).filter(function (k) { return levelsObj[k] && typeof levelsObj[k] === "object"; }) : [];
    var activeLevel = levelKeys.length ? levelKeys[0] : null;

    var baseWrap = el("div", { class: "cs-section" });
    var baseTitleRow = el("div", { class: "cs-section-head" });
    baseTitleRow.appendChild(el("h4", null, t.secBase));
    baseWrap.appendChild(baseTitleRow);

    var baseBars = el("div", { class: "cs-bars" });
    function paintBaseBars(srcStats) {
      baseBars.textContent = "";
      var s = srcStats || {};
      baseBars.appendChild(makeBarRow(t.maxHp, s.maxHp, scales.maxHp || 1000, false));
      baseBars.appendChild(makeBarRow(t.atk, s.atk, scales.atk || 500, false));
      baseBars.appendChild(makeBarRow(t.def, s.def, scales.def || 100, false));
      baseBars.appendChild(makeBarRow(t.psionicGauge, s.psionicGauge, scales.psionicGauge || 150, false));
    }

    if (levelKeys.length > 0) {
      var tabRow = el("div", { class: "cs-level-tabs", role: "tablist", "aria-label": t.secLevels });
      levelKeys.forEach(function (lk) {
        var btn = el("button", {
          type: "button",
          role: "tab",
          class: "cs-level-tab" + (lk === activeLevel ? " is-active" : ""),
          "aria-selected": String(lk === activeLevel)
        }, lk);
        btn.addEventListener("click", function () {
          activeLevel = lk;
          tabRow.querySelectorAll(".cs-level-tab").forEach(function (b) {
            var on = b === btn;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-selected", String(on));
          });
          paintBaseBars(levelsObj[lk]);
        });
        tabRow.appendChild(btn);
      });
      baseTitleRow.appendChild(tabRow);
      paintBaseBars(levelsObj[activeLevel]);
    } else {
      paintBaseBars(entry.baseStats || {});
    }

    baseWrap.appendChild(baseBars);
    if (levelKeys.length === 0) {
      baseWrap.appendChild(el("p", { class: "cs-subnote" }, t.levelsPending));
    }
    mount.appendChild(baseWrap);

    // City Skills section (6 bars)
    var cityWrap = el("div", { class: "cs-section" });
    cityWrap.appendChild(el("h4", null, t.secCity));
    var cityBars = el("div", { class: "cs-bars cs-bars-city" });
    var cs = entry.citySkills || {};
    var cMax = scales.citySkill || 100;
    [
      ["strength", t.strength],
      ["agility", t.agility],
      ["stamina", t.stamina],
      ["intelligence", t.intelligence],
      ["tech", t.tech],
      ["intuition", t.intuition]
    ].forEach(function (pair) {
      cityBars.appendChild(makeBarRow(pair[1], cs[pair[0]], cMax, true));
    });
    cityWrap.appendChild(cityBars);
    mount.appendChild(cityWrap);

    // Sources & evidence tier legend
    var srcWrap = el("div", { class: "cs-section cs-evidence-box" });
    if (Array.isArray(entry.sourceUrls) && entry.sourceUrls.length > 0) {
      var list = el("ul", { class: "cs-sources" });
      entry.sourceUrls.forEach(function (u) {
        if (typeof u !== "string" || u.indexOf("https://") !== 0) return;
        var li = el("li");
        var a = el("a", { href: u, target: "_blank", rel: "noopener noreferrer" }, u.replace(/^https?:\/\//, "").slice(0, 48) + " ↗");
        li.appendChild(a);
        list.appendChild(li);
      });
      srcWrap.appendChild(list);
    }
    if (entry.evidenceStatus === "unannounced") {
      srcWrap.appendChild(el("p", { class: "cs-note" }, t.unannouncedNote));
    }
    var legend = el("div", { class: "cs-legend" });
    legend.appendChild(el("span", { class: "cs-legend-title" }, t.legendTitle));
    legend.appendChild(el("span", { class: "cs-dot is-official" }, t.legendOfficial));
    legend.appendChild(el("span", { class: "cs-dot is-observed" }, t.legendObserved));
    legend.appendChild(el("span", { class: "cs-dot is-research" }, t.legendResearch));
    srcWrap.appendChild(legend);
    mount.appendChild(srcWrap);
  }

  fetch("/assets/data/character-stats.json?v=20270101-cs1")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var entry = (data && data.characters && data.characters[slug]) || {
        evidenceStatus: "unannounced",
        sourceUrls: [],
        baseStats: {},
        levels: null,
        citySkills: {}
      };
      render(entry, (data && data.maxScales) || {});
    })
    .catch(function () {
      render({ evidenceStatus: "unannounced", sourceUrls: [], baseStats: {}, levels: null, citySkills: {} }, {});
    });
})();
