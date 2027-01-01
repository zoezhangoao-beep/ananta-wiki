/* ANANTA Wiki — Real Interactive Map Engine (Leaflet 1.9.4 + CRS.Simple + MarkerCluster)
 * 100% local runtime: zero external server or competitor CDN dependencies.
 * Preserves all 2,317 authorized POIs + 36 official Wiki location records.
 */
(function () {
  "use strict";

  var app = document.getElementById("am-app");
  if (!app || typeof window.L === "undefined") return;

  var L = window.L;
  var locale = (app.getAttribute("data-locale") || "en").toLowerCase();
  var locIdx = locale === "ja" ? 1 : (locale === "ko" ? 2 : (locale === "zh-hant" ? 3 : 0));
  var basePrefix = locale === "en" ? "/" : "/" + locale + "/";
  var dataRoot = app.getAttribute("data-json-root") || "/assets/data/map";
  var STORAGE_KEY = "ananta_wiki_real_map_progress_v1";

  var I18N = {
    en: {
      filtersBtn: "Filters",
      filtersTitle: "Map Filters & Layers",
      allRegions: "All Regions",
      searchPlaceholder: "Search POI, alias, ID, or region...",
      showAll: "All",
      hideAll: "Clear",
      shownLabel: "Visible",
      visited: "Visited",
      favorites: "Favorites",
      hideVisited: "Hide visited",
      previewNote: "Morrow Bay — Tile Preview Only (0 POIs)",
      detailTitle: "Location Details",
      overviewTitle: "Wiki Locations (Matched)",
      overviewIntro: "Select any marker on the map to inspect X/Y/Z coordinates, category info, and linked Wiki profiles. Below are the 16 exact-matched official Wiki locations.",
      markVisited: "Mark Visited",
      visitedDone: "Visited ✓",
      addFav: "Favorite",
      favorited: "Favorited ★",
      provisionalTrans: "Provisional Translation",
      provisionalHint: "Localized name is provisional. Original:",
      verifiedWiki: "Verified Wiki Entry",
      tierConfirmed: "Confirmed",
      tierPartial: "Partially Confirmed",
      tierUnconfirmed: "Unconfirmed",
      partialNotice: "Map dataset includes scene features, but this POI has no matching Wiki location entry yet. Not official confirmation.",
      unconfirmedTip: "No Wiki profile or scene description is available yet. Verify its actual use during in-game exploration.",
      sectionSceneFeatures: "Scene Features (Map Dataset)",
      featFastTravel: "Fast travel",
      featDifficulty: "Difficulty",
      featRating: "Rating",
      featEnemies: "Enemies",
      featRewards: "Rewards",
      featFirstClear: "First-clear bonus",
      typeLabel: "Type",
      exportBtn: "Export",
      importBtn: "Import",
      chooseBackup: "Choose backup file",
      exportDone: "Exported {v} visited, {f} favorites.",
      importDone: "Import successful (+{v} visited, +{f} favorites merged).",
      importInvalid: "Invalid backup file.",
      importTooLarge: "File too large (max 512 KB).",
      importSkipped: "Some invalid records were skipped ({n}).",
      importEmpty: "No progress records found.",
      storageFull: "Storage is full. Could not save imported progress.",
      wikiOnlyLabel: "Verified Wiki locations only",
      wikiEmptyTitle: "No verified Wiki locations match on this map.",
      wikiEmptyHint: "Try another map or adjust search / filters.",
      switchNova: "Nova City (3)",
      switchChongxiao: "Chongxiao (13)",
      sameCoordTitle: "Same coordinates",
      sameCoordUnit: "POIs",
      elevLabel: "Y",
      coordPending: "—",
      sectionDesc: "Description & Notes",
      sectionHighlights: "Wiki Highlights",
      sectionChars: "Related Characters",
      sectionFactions: "Related Factions",
      sectionAliases: "Aliases / Original",
      openWiki: "Open in Locations Database →",
      noResults: "No matching POIs found on this map.",
      shareCopied: "Copied!",
      collapseRight: "Collapse Wiki panel",
      expandRight: "Expand Wiki panel",
      closeSheet: "Close details"
    },
    ja: {
      filtersBtn: "絞り込み",
      filtersTitle: "フィルター・レイヤー",
      allRegions: "すべてのエリア",
      searchPlaceholder: "地名・別名・ID・エリア検索...",
      showAll: "全表示",
      hideAll: "全解除",
      shownLabel: "表示中",
      visited: "訪問済み",
      favorites: "お気に入り",
      hideVisited: "訪問済みを隠す",
      previewNote: "Morrow Bay — プレビュー表示（地点 0 件）",
      detailTitle: "地点詳細",
      overviewTitle: "Wiki一致地点",
      overviewIntro: "マップ上のマーカーを選択すると、X/Y/Z座標や詳細、関連Wikiプロフィールを確認できます。",
      markVisited: "訪問済みにする",
      visitedDone: "訪問済み ✓",
      addFav: "お気に入り",
      favorited: "登録済み ★",
      provisionalTrans: "仮訳名",
      provisionalHint: "日本語名は暫定表記です。原語名：",
      verifiedWiki: "公式Wiki収録地点",
      tierConfirmed: "確認済み",
      tierPartial: "一部確認",
      tierUnconfirmed: "未確認",
      partialNotice: "マップデータに特徴情報が含まれますが、Wiki公式地点とは未照合です（公式確認済みではありません）。",
      unconfirmedTip: "詳細解説やWiki一致データはまだありません。探索時に現地で実際の用途を確認してください。",
      sectionSceneFeatures: "シーン特徴（マップデータ）",
      featFastTravel: "ファストトラベル",
      featDifficulty: "難易度",
      featRating: "評価",
      featEnemies: "敵",
      featRewards: "報酬",
      featFirstClear: "初回報酬",
      typeLabel: "種別",
      exportBtn: "エクスポート",
      importBtn: "インポート",
      chooseBackup: "バックアップを選択",
      exportDone: "訪問済 {v}・お気に入り {f} を書き出しました。",
      importDone: "インポート完了（訪問済 +{v}・お気に入り +{f} を統合）。",
      importInvalid: "無効なバックアップファイルです。",
      importTooLarge: "ファイルサイズが大きすぎます（上限 512 KB）。",
      importSkipped: "一部の無効な記録をスキップしました（{n}件）。",
      importEmpty: "進捗記録が見つかりません。",
      storageFull: "保存容量が不足しているため保存できませんでした。",
      wikiOnlyLabel: "Wiki公式地点のみ表示",
      wikiEmptyTitle: "このマップに一致するWiki公式地点がありません。",
      wikiEmptyHint: "別のマップに切り替えるか、検索・フィルターを調整してください。",
      switchNova: "新啓市 (3)",
      switchChongxiao: "重霄 (13)",
      sameCoordTitle: "同一座標の地点",
      sameCoordUnit: "件",
      elevLabel: "Y",
      coordPending: "—",
      sectionDesc: "解説・メモ",
      sectionHighlights: "特徴・見どころ",
      sectionChars: "関連キャラクター",
      sectionFactions: "関連組織",
      sectionAliases: "別名・原語名",
      openWiki: "マップ・都市データベースで見る →",
      noResults: "一致する地点が見つかりません。",
      shareCopied: "コピー済",
      collapseRight: "Wikiパネルを折りたたむ",
      expandRight: "Wikiパネルを展開",
      closeSheet: "詳細を閉じる"
    },
    ko: {
      filtersBtn: "필터",
      filtersTitle: "필터 및 레이어",
      allRegions: "전체 구역",
      searchPlaceholder: "장소명·별칭·ID·구역 검색...",
      showAll: "전체",
      hideAll: "해제",
      shownLabel: "표시 중",
      visited: "방문함",
      favorites: "즐겨찾기",
      hideVisited: "방문한 장소 숨기기",
      previewNote: "Morrow Bay — 미리보기 전용 (지점 0개)",
      detailTitle: "장소 상세",
      overviewTitle: "Wiki 연결 장소",
      overviewIntro: "지도의 마커를 클릭하면 X/Y/Z 좌표와 상세 정보, 관련 Wiki 문서를 확인할 수 있습니다.",
      markVisited: "방문 표시",
      visitedDone: "방문함 ✓",
      addFav: "즐겨찾기",
      favorited: "즐겨찾기됨 ★",
      provisionalTrans: "임시 번역명",
      provisionalHint: "한국어 명칭은 임시 표기입니다. 원문명:",
      verifiedWiki: "공식 Wiki 수록 장소",
      tierConfirmed: "확인됨",
      tierPartial: "일부 확인",
      tierUnconfirmed: "미확인",
      partialNotice: "지도 데이터에 장면 특징이 포함되어 있으나 공식 Wiki 장소와 아직 매칭되지 않았습니다 (공식 확인 아님).",
      unconfirmedTip: "아직 설명이나 Wiki 매칭 정보가 없습니다. 게임 탐험 시 실제 용도를 직접 확인해 보세요.",
      sectionSceneFeatures: "장면 특징 (지도 데이터)",
      featFastTravel: "빠른 이동",
      featDifficulty: "난이도",
      featRating: "평점",
      featEnemies: "적",
      featRewards: "보상",
      featFirstClear: "최초 완료 보상",
      typeLabel: "유형",
      exportBtn: "내보내기",
      importBtn: "가져오기",
      chooseBackup: "백업 파일 선택",
      exportDone: "방문 {v}개, 즐겨찾기 {f}개를 내보냈습니다.",
      importDone: "가져오기 성공 (방문 +{v}, 즐겨찾기 +{f} 병합됨).",
      importInvalid: "유효하지 않은 백업 파일입니다.",
      importTooLarge: "파일 크기가 너무 큽니다 (최대 512 KB).",
      importSkipped: "일부 유효하지 않은 기록을 건너뛰었습니다 ({n}건).",
      importEmpty: "진행 기록을 찾을 수 없습니다.",
      storageFull: "저장 공간이 부족하여 가져온 진행 상황을 저장할 수 없습니다.",
      wikiOnlyLabel: "Wiki 공식 장소만 보기",
      wikiEmptyTitle: "이 지도에 일치하는 Wiki 공식 장소가 없습니다.",
      wikiEmptyHint: "다른 지도로 전환하거나 검색·필터를 조정하세요.",
      switchNova: "신계시 (3)",
      switchChongxiao: "중소 (13)",
      sameCoordTitle: "동일 좌표 지점",
      sameCoordUnit: "개",
      elevLabel: "Y",
      coordPending: "—",
      sectionDesc: "설명 및 메모",
      sectionHighlights: "주요 특징",
      sectionChars: "관련 캐릭터",
      sectionFactions: "관련 조직",
      sectionAliases: "별칭 / 원문명",
      openWiki: "지도·지역 데이터베이스에서 보기 →",
      noResults: "일치하는 장소가 없습니다.",
      shareCopied: "복사됨!",
      collapseRight: "Wiki 패널 접기",
      expandRight: "Wiki 패널 펼치기",
      closeSheet: "상세 닫기"
    },
    "zh-hant": {
      filtersBtn: "篩選",
      filtersTitle: "篩選與圖層",
      allRegions: "全部區域",
      searchPlaceholder: "搜尋地點、別名、ID 或區域...",
      showAll: "全選",
      hideAll: "隱藏",
      shownLabel: "顯示中",
      visited: "已造訪",
      favorites: "收藏",
      hideVisited: "隱藏已造訪",
      previewNote: "Morrow Bay — 地圖預覽（0 個標記）",
      detailTitle: "地點詳情",
      overviewTitle: "Wiki 已配對地點",
      overviewIntro: "點擊地圖上的任何標記即可檢視 X/Y/Z 座標、分類資訊與關聯 Wiki 條目。",
      markVisited: "標記已造訪",
      visitedDone: "已造訪 ✓",
      addFav: "加入收藏",
      favorited: "已收藏 ★",
      provisionalTrans: "暫定譯名",
      provisionalHint: "此繁體中文名稱為暫定譯名。原名：",
      verifiedWiki: "已配對 Wiki 地點",
      tierConfirmed: "已確認",
      tierPartial: "部分確認",
      tierUnconfirmed: "尚未確認",
      partialNotice: "地圖資料包含場景特徵，但尚未配對到 Wiki 正式地點條目，不等同官方確認資訊。",
      unconfirmedTip: "目前尚無簡介或場景細節資料，建議於遊戲探索時實機確認實際用途。",
      sectionSceneFeatures: "場景特徵（地圖資料）",
      featFastTravel: "快速傳送",
      featDifficulty: "難度",
      featRating: "評分",
      featEnemies: "敵人",
      featRewards: "獎勵",
      featFirstClear: "首通獎勵",
      typeLabel: "類型",
      exportBtn: "匯出",
      importBtn: "匯入",
      chooseBackup: "選擇備份檔案",
      exportDone: "已匯出 {v} 筆造訪、{f} 筆收藏。",
      importDone: "匯入成功（已合併 +{v} 筆造訪、+{f} 筆收藏）。",
      importInvalid: "無效的備份檔案。",
      importTooLarge: "檔案過大（上限 512 KB）。",
      importSkipped: "已略過部分無效紀錄（{n} 筆）。",
      importEmpty: "找不到可用的進度紀錄。",
      storageFull: "瀏覽器儲存空間不足，無法儲存匯入進度。",
      wikiOnlyLabel: "僅顯示 Wiki 正式地點",
      wikiEmptyTitle: "此地圖沒有符合的 Wiki 正式地點。",
      wikiEmptyHint: "請切換其他地圖，或調整搜尋與篩選條件。",
      switchNova: "新啟市 (3)",
      switchChongxiao: "重霄 (13)",
      sameCoordTitle: "同座標地點",
      sameCoordUnit: "筆",
      elevLabel: "Y",
      coordPending: "—",
      sectionDesc: "簡介與說明",
      sectionHighlights: "特色亮點",
      sectionChars: "相關角色",
      sectionFactions: "相關組織",
      sectionAliases: "別名 / 原名",
      openWiki: "於地圖與地點資料庫開啟 →",
      noResults: "在此地圖上找不到符合條件的地點。",
      shareCopied: "已複製！",
      collapseRight: "收合 Wiki 面板",
      expandRight: "展開 Wiki 面板",
      closeSheet: "關閉詳情"
    }
  };
  var t = I18N[locale] || I18N.en;

  var state = {
    cfg: null,
    wikiData: null,
    wikiById: {},
    poiToWiki: {},
    cityCache: {},
    activeMapId: 1,
    activeRegion: -1,
    activeCats: {},
    groupOpen: { 0: true, 1: true, 2: false, 3: false, 4: false },
    search: "",
    hideVisited: false,
    wikiOnly: false,
    coordIndex: {},
    visited: {},
    favorites: {},
    selectedPoi: null,
    leftCollapsed: false,
    rightCollapsed: false,
    map: null,
    tileLayer: null,
    clusterLayer: null,
    transitLayer: null,
    poiMarkers: {}
  };

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
    });
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function pickLoc(obj) {
    if (!obj) return "";
    return obj[locale] || obj.en || "";
  }

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.visited) state.visited = parsed.visited;
      if (parsed && parsed.favorites) state.favorites = parsed.favorites;
    } catch (e) {}
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        visited: state.visited,
        favorites: state.favorites,
        updatedAt: new Date().toISOString()
      }));
      return true;
    } catch (e) {
      return false;
    }
  }

  var MAX_IMPORT_BYTES = 512 * 1024;
  var VALID_POI_KEY_RE = /^[1-4]:[A-Za-z0-9_\-]+$/;

  function showIoStatus(msg, kind) {
    if (!els.ioStatus) return;
    els.ioStatus.textContent = msg;
    els.ioStatus.className = "am-io-status" + (kind ? " is-" + kind : "");
    els.ioStatus.hidden = !msg;
  }

  function formatMsg(tpl, vars) {
    return String(tpl || "").replace(/\{(\w+)\}/g, function (_, k) {
      return vars && vars[k] !== undefined ? String(vars[k]) : "";
    });
  }

  function cleanBoolMap(obj) {
    var out = {};
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return out;
    Object.keys(obj).forEach(function (k) {
      if (VALID_POI_KEY_RE.test(k) && obj[k] === true) out[k] = true;
    });
    return out;
  }

  function exportProgress() {
    var vis = cleanBoolMap(state.visited);
    var fav = cleanBoolMap(state.favorites);
    var vCnt = Object.keys(vis).length;
    var fCnt = Object.keys(fav).length;
    if (vCnt === 0 && fCnt === 0) {
      showIoStatus(t.importEmpty, "warn");
      return;
    }
    var payload = {
      schemaVersion: 1,
      storageKey: STORAGE_KEY,
      exportedAt: new Date().toISOString(),
      visited: vis,
      favorites: fav
    };
    var d = new Date();
    var ymd = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "ananta-map-progress-" + ymd + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showIoStatus(formatMsg(t.exportDone, { v: vCnt, f: fCnt }), "ok");
  }

  function mergeProgressMap(existing, incoming) {
    var added = 0;
    var skipped = 0;
    if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
      return { added: 0, skipped: incoming === undefined ? 0 : 1 };
    }
    Object.keys(incoming).forEach(function (k) {
      var val = incoming[k];
      if (!VALID_POI_KEY_RE.test(k) || typeof val !== "boolean") {
        skipped++;
        return;
      }
      // Merge mode: existing state always wins; never overwrite existing records.
      if (!Object.prototype.hasOwnProperty.call(existing, k) && val === true) {
        existing[k] = true;
        added++;
      }
    });
    return { added: added, skipped: skipped };
  }

  function importProgressFile(file) {
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      showIoStatus(t.importTooLarge, "error");
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () {
      showIoStatus(t.importInvalid, "error");
    };
    reader.onload = function () {
      var parsed;
      try {
        parsed = JSON.parse(String(reader.result || ""));
      } catch (e) {
        showIoStatus(t.importInvalid, "error");
        return;
      }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || parsed.schemaVersion !== 1) {
        showIoStatus(t.importInvalid, "error");
        return;
      }
      var hasVis = Object.prototype.hasOwnProperty.call(parsed, "visited");
      var hasFav = Object.prototype.hasOwnProperty.call(parsed, "favorites");
      if (!hasVis && !hasFav) {
        showIoStatus(t.importInvalid, "error");
        return;
      }
      if ((hasVis && (!parsed.visited || typeof parsed.visited !== "object" || Array.isArray(parsed.visited))) ||
          (hasFav && (!parsed.favorites || typeof parsed.favorites !== "object" || Array.isArray(parsed.favorites)))) {
        showIoStatus(t.importInvalid, "error");
        return;
      }

      var prevVis = Object.assign({}, state.visited);
      var prevFav = Object.assign({}, state.favorites);
      var visRes = mergeProgressMap(state.visited, parsed.visited);
      var favRes = mergeProgressMap(state.favorites, parsed.favorites);
      var totalSkipped = visRes.skipped + favRes.skipped;
      var totalValid = Object.keys(cleanBoolMap(parsed.visited)).length + Object.keys(cleanBoolMap(parsed.favorites)).length;

      if (totalValid === 0 && totalSkipped === 0) {
        showIoStatus(t.importEmpty, "warn");
        return;
      }
      if (!saveProgress()) {
        state.visited = prevVis;
        state.favorites = prevFav;
        showIoStatus(t.storageFull, "error");
        return;
      }

      renderMarkers();
      renderDetail();
      var msg = formatMsg(t.importDone, { v: visRes.added, f: favRes.added });
      if (totalSkipped > 0) {
        msg += " " + formatMsg(t.importSkipped, { n: totalSkipped });
      }
      showIoStatus(msg, totalSkipped > 0 ? "warn" : "ok");
    };
    reader.readAsText(file, "UTF-8");
  }

  function pKey(mapId, poiId) { return mapId + ":" + poiId; }
  function isMobile() { return window.innerWidth < 1024; }

  // DOM refs
  var els = {
    workspace: document.getElementById("am-workspace"),
    mapTabs: document.getElementById("am-map-tabs"),
    toggleLeftFab: document.getElementById("am-toggle-left-fab"),
    toggleRightFab: document.getElementById("am-toggle-right-fab"),
    mobileFilterFab: document.getElementById("am-mobile-filter-fab"),
    sidebarCloseMobile: document.getElementById("am-sidebar-close-mobile"),
    regionSelect: document.getElementById("am-region-select"),
    searchInput: document.getElementById("am-search-input"),
    searchClear: document.getElementById("am-search-clear"),
    shownCount: document.getElementById("am-shown-count"),
    totalCount: document.getElementById("am-total-count"),
    btnAll: document.getElementById("am-cat-all"),
    btnClear: document.getElementById("am-cat-clear"),
    sidebarScroll: document.getElementById("am-sidebar-scroll"),
    visitedTop: document.getElementById("am-visited-count"),
    favTop: document.getElementById("am-fav-count"),
    progressText: document.getElementById("am-progress-text"),
    progressFill: document.getElementById("am-progress-fill"),
    hideVisitedCb: document.getElementById("am-hide-visited"),
    wikiOnlyCb: document.getElementById("am-wiki-only"),
    wikiEmpty: document.getElementById("am-wiki-empty"),
    exportBtn: document.getElementById("am-export-btn"),
    importBtn: document.getElementById("am-import-btn"),
    importInput: document.getElementById("am-import-input"),
    ioStatus: document.getElementById("am-io-status"),
    coordX: document.getElementById("am-coord-x"),
    coordZ: document.getElementById("am-coord-z"),
    previewBanner: document.getElementById("am-preview-banner"),
    detailTitleBar: document.getElementById("am-detail-topbar-title"),
    detailClose: document.getElementById("am-detail-close"),
    detailScroll: document.getElementById("am-detail-scroll"),
    backdrop: document.getElementById("am-sheet-backdrop"),
    attrPill: document.getElementById("am-attr-pill")
  };

  function localizeUI() {
    document.querySelectorAll("[data-i18n]").forEach(function (n) {
      var k = n.getAttribute("data-i18n");
      if (t[k] !== undefined) n.textContent = t[k];
    });
    if (els.searchInput) els.searchInput.placeholder = t.searchPlaceholder;
    updateRightToggleA11y();
  }

  function updateRightToggleA11y() {
    var closeLabel = isMobile() ? t.closeSheet : t.collapseRight;
    if (els.detailClose) {
      els.detailClose.setAttribute("aria-label", closeLabel);
      els.detailClose.setAttribute("title", closeLabel);
      els.detailClose.setAttribute("aria-expanded", String(!state.rightCollapsed));
    }
    if (els.toggleRightFab) {
      els.toggleRightFab.setAttribute("aria-label", t.expandRight);
      els.toggleRightFab.setAttribute("title", t.expandRight);
      els.toggleRightFab.setAttribute("aria-expanded", String(!state.rightCollapsed));
    }
  }

  var resizeRafId = 0;
  function syncMapSizeForTransition() {
    if (!state.map) return;
    if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
    var start = (window.performance && performance.now) ? performance.now() : Date.now();
    var duration = 280;
    function tick() {
      var now = (window.performance && performance.now) ? performance.now() : Date.now();
      state.map.invalidateSize({ animate: false, pan: true });
      if (now - start < duration) {
        resizeRafId = window.requestAnimationFrame(tick);
      } else {
        resizeRafId = 0;
      }
    }
    resizeRafId = window.requestAnimationFrame(tick);
  }

  function getMapDef(id) {
    return state.cfg.maps.find(function (m) { return m.id === id; }) || state.cfg.maps[0];
  }

  function toLatLng(x, z, m) {
    return state.map.unproject([(x - m.rect[0]) / m.scale, (z - m.rect[1]) / m.scale], m.fullZoom);
  }

  function toWorld(latlng, m) {
    var pt = state.map.project(latlng, m.fullZoom);
    return {
      x: Math.round(pt.x * m.scale + m.rect[0]),
      z: Math.round(pt.y * m.scale + m.rect[1])
    };
  }

  function getMapBounds(m) {
    var w = (m.rect[2] - m.rect[0]) / m.scale;
    var h = (m.rect[3] - m.rect[1]) / m.scale;
    return L.latLngBounds(
      state.map.unproject([0, h], m.fullZoom),
      state.map.unproject([w, 0], m.fullZoom)
    );
  }

  function getCurrentPoints() {
    var d = state.cityCache[state.activeMapId];
    return (d && d.points) ? d.points : [];
  }

  function updateProgressUI() {
    var pts = getCurrentPoints();
    var total = pts.length;
    var visMap = pts.filter(function (p) { return Boolean(state.visited[pKey(state.activeMapId, p.id)]); }).length;
    var visAll = Object.keys(state.visited).filter(function (k) { return state.visited[k]; }).length;
    var favAll = Object.keys(state.favorites).filter(function (k) { return state.favorites[k]; }).length;
    var pct = total ? Math.round((visMap / total) * 100) : 0;

    if (els.visitedTop) els.visitedTop.textContent = String(visAll);
    if (els.favTop) els.favTop.textContent = String(favAll);
    if (els.progressText) els.progressText.textContent = visMap + " / " + total + " " + t.visited;
    if (els.progressFill) els.progressFill.style.width = pct + "%";
  }

  function renderMapTabs() {
    els.mapTabs.textContent = "";
    var counts = { 1: 1092, 2: 1203, 3: 22, 4: 0 };
    state.cfg.maps.forEach(function (m) {
      var cData = state.cityCache[m.id];
      var cnt = cData ? cData.points.length : counts[m.id];
      var btn = el("button", {
        type: "button",
        class: "am-map-tab" + (m.id === state.activeMapId ? " is-active" : ""),
        "data-map-id": String(m.id)
      });
      btn.appendChild(document.createTextNode(m.names[locIdx] || m.names[0]));
      btn.appendChild(el("small", null, m.previewOnly ? "Preview" : String(cnt)));
      btn.addEventListener("click", function () { switchMap(m.id); });
      els.mapTabs.appendChild(btn);
    });
  }

  function populateRegions() {
    var m = getMapDef(state.activeMapId);
    var pts = getCurrentPoints();
    els.regionSelect.textContent = "";
    els.regionSelect.appendChild(el("option", { value: "-1" }, t.allRegions + " (" + pts.length + ")"));
    m.regions.forEach(function (rNames, idx) {
      var cnt = pts.filter(function (p) { return p.r === idx; }).length;
      if (!cnt && m.id !== 3) return;
      els.regionSelect.appendChild(el("option", { value: String(idx) }, (rNames[locIdx] || rNames[0]) + " (" + cnt + ")"));
    });
    els.regionSelect.value = String(state.activeRegion);
  }

  function defaultCategorySelection(pts) {
    // Enable core Transport + Places & Services categories by default for instant clarity (like reference!)
    // While allowing instant toggle of all 38 categories!
    state.activeCats = {};
    state.cfg.categories.forEach(function (cat) {
      state.activeCats[cat.id] = cat.group === 0 || cat.group === 1;
    });
    if (pts.length > 0 && pts.length <= 50) {
      state.cfg.categories.forEach(function (cat) { state.activeCats[cat.id] = true; });
    }
  }

  function renderSidebar() {
    var wrap = els.sidebarScroll;
    wrap.textContent = "";
    var pts = getCurrentPoints();
    var q = state.search.trim().toLowerCase();

    if (q) {
      // Search Results Mode (capped smoothly at 60 items for performance)
      var hits = pts.filter(function (p) {
        var hay = [p.id, p.original || ""].concat(p.names || [], p.aliases || []).join(" ").toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      var box = el("div", { class: "am-search-results" });
      if (!hits.length) {
        box.appendChild(el("p", { style: "font-size:12.5px;color:var(--am-muted);padding:10px;" }, t.noResults));
      } else {
        var m = getMapDef(state.activeMapId);
        hits.slice(0, 60).forEach(function (p) {
          var cat = state.cfg.categories[p.c] || state.cfg.categories[0];
          var btn = el("button", { type: "button", class: "am-sr-item" });
          btn.appendChild(el("img", { src: "/assets/map/icons/" + cat.icon, alt: "" }));
          var info = el("div");
          info.appendChild(el("strong", null, (state.visited[pKey(state.activeMapId, p.id)] ? "✓ " : "") + (p.names[locIdx] || p.names[0] || p.original)));
          var rLabel = m.regions[p.r] ? (m.regions[p.r][locIdx] || m.regions[p.r][0]) : "";
          info.appendChild(el("small", null, [rLabel, cat.names[locIdx] || cat.names[0], p.id].filter(Boolean).join(" · ")));
          btn.appendChild(info);
          btn.addEventListener("click", function () {
            selectPoi(p, true);
            if (isMobile()) app.classList.remove("is-mobile-filter-open");
          });
          box.appendChild(btn);
        });
      }
      wrap.appendChild(box);
      return;
    }

    // Grouped Category Checkboxes (all 38 categories!)
    state.cfg.groups.forEach(function (grp) {
      var cats = state.cfg.categories.filter(function (c) { return c.group === grp.id; });
      var gEl = el("div", { class: "am-group" + (state.groupOpen[grp.id] ? "" : " is-collapsed") });
      var head = el("div", { class: "am-group-head" });
      var toggle = el("button", { type: "button", class: "am-group-toggle" }, (state.groupOpen[grp.id] ? "▾ " : "▸ ") + (grp.names[locIdx] || grp.names[0]));
      toggle.addEventListener("click", function () {
        state.groupOpen[grp.id] = !state.groupOpen[grp.id];
        renderSidebar();
      });
      var gAll = el("button", { type: "button", class: "am-link-btn" }, t.showAll);
      gAll.addEventListener("click", function () {
        var anyOff = cats.some(function (c) { return !state.activeCats[c.id]; });
        cats.forEach(function (c) { state.activeCats[c.id] = anyOff; });
        renderSidebar();
        renderMarkers();
      });
      head.appendChild(toggle);
      head.appendChild(gAll);
      gEl.appendChild(head);

      var body = el("div", { class: "am-group-body" });
      cats.forEach(function (cat) {
        var cnt = pts.filter(function (p) { return p.c === cat.id && (state.activeRegion < 0 || p.r === state.activeRegion); }).length;
        var row = el("label", { class: "am-cat-row" + (cnt === 0 ? " is-empty" : "") });
        var ic = el("span", { class: "am-cat-icon", style: "--cat-color:" + cat.color });
        ic.appendChild(el("img", { src: "/assets/map/icons/" + cat.icon, alt: "", loading: "lazy" }));
        var lbl = el("span", { class: "am-cat-label" }, cat.names[locIdx] || cat.names[0]);
        var cSpan = el("span", { class: "am-cat-count" }, String(cnt));
        var cb = el("input", { type: "checkbox" });
        cb.checked = Boolean(state.activeCats[cat.id]);
        cb.addEventListener("change", function () {
          state.activeCats[cat.id] = cb.checked;
          renderMarkers();
        });
        row.appendChild(ic);
        row.appendChild(lbl);
        row.appendChild(cSpan);
        row.appendChild(cb);
        body.appendChild(row);
      });
      gEl.appendChild(body);
      wrap.appendChild(gEl);
    });
  }

  function coordKey(mapId, p) {
    return mapId + ":" + Number(p.x).toFixed(1) + ":" + Number(p.z).toFixed(1);
  }

  function hasUsableExtras(p) {
    if (!p || !Array.isArray(p.extras) || !p.extras.length) return false;
    return p.extras.some(function (ex) {
      if (!ex || typeof ex !== "object") return false;
      return Boolean(
        (ex.s && String(ex.s).trim()) ||
        (ex.t && String(ex.t).trim()) ||
        ex.f === true ||
        (Array.isArray(ex.r) && ex.r.length >= 2) ||
        (ex.d !== undefined && ex.d !== null && String(ex.d).trim() !== "") ||
        (Array.isArray(ex.e) && ex.e.length > 0) ||
        (Array.isArray(ex.l) && ex.l.length > 0) ||
        (Array.isArray(ex.l1) && ex.l1.length > 0)
      );
    });
  }

  function getEvidenceTier(p, wLoc) {
    if (wLoc) return "confirmed";
    if (hasUsableExtras(p)) return "partially-confirmed";
    return "unconfirmed";
  }

  function appendChipList(parent, heading, items) {
    if (!Array.isArray(items) || !items.length) return;
    var rowWrap = el("div", { class: "am-feat-sub" });
    rowWrap.appendChild(el("span", { class: "am-feat-subhead" }, heading));
    var chips = el("div", { class: "am-feat-chips" });
    items.forEach(function (it) {
      chips.appendChild(el("span", { class: "am-feat-chip" }, String(it)));
    });
    rowWrap.appendChild(chips);
    parent.appendChild(rowWrap);
  }

  function renderExtrasSection(wrap, p) {
    if (!hasUsableExtras(p)) return;
    var sec = el("div", { class: "am-detail-section am-extras-box" });
    sec.appendChild(el("h4", null, t.sectionSceneFeatures));
    p.extras.forEach(function (ex) {
      if (!ex || typeof ex !== "object") return;
      var metaChips = el("div", { class: "am-feat-chips" });
      if (ex.s && String(ex.s).trim()) metaChips.appendChild(el("span", { class: "am-feat-chip" }, String(ex.s).trim()));
      if (ex.f === true) metaChips.appendChild(el("span", { class: "am-feat-chip is-accent" }, t.featFastTravel));
      if (ex.d !== undefined && ex.d !== null && String(ex.d).trim() !== "") {
        metaChips.appendChild(el("span", { class: "am-feat-chip" }, t.featDifficulty + " " + String(ex.d)));
      }
      if (Array.isArray(ex.r) && ex.r.length >= 2) {
        metaChips.appendChild(el("span", { class: "am-feat-chip is-accent" }, t.featRating + " ★ " + ex.r[0] + " (" + Number(ex.r[1]).toLocaleString() + ")"));
      }
      if (metaChips.childElementCount > 0) sec.appendChild(metaChips);
      if (ex.t && String(ex.t).trim()) sec.appendChild(el("p", { class: "am-extras-desc" }, String(ex.t).trim()));
      appendChipList(sec, t.featEnemies, ex.e);
      appendChipList(sec, t.featRewards, ex.l);
      appendChipList(sec, t.featFirstClear, ex.l1);
    });
    wrap.appendChild(sec);
  }

  function isProvisionalForLocale(p) {
    // p.provisional maps strictly to [ja (locIdx 1), ko (locIdx 2), zh-Hant (locIdx 3)].
    // EN (locIdx 0) must NEVER read p.provisional[0] (which is JA!).
    if (locIdx < 1 || !p || !Array.isArray(p.provisional)) return false;
    return Boolean(p.provisional[locIdx - 1]);
  }

  function buildCoordIndex(mapId, pts) {
    var idx = {};
    (pts || []).forEach(function (p) {
      var ck = coordKey(mapId, p);
      if (!idx[ck]) idx[ck] = [];
      idx[ck].push(p);
    });
    state.coordIndex[mapId] = idx;
  }

  function getSameCoordGroup(mapId, p) {
    var idx = state.coordIndex[mapId];
    if (!idx || !p) return [];
    return idx[coordKey(mapId, p)] || [p];
  }

  function updateWikiEmptyState(shownCount) {
    if (!els.wikiEmpty) return;
    if (!state.wikiOnly || shownCount > 0) {
      els.wikiEmpty.hidden = true;
      els.wikiEmpty.textContent = "";
      return;
    }
    els.wikiEmpty.textContent = "";
    els.wikiEmpty.appendChild(el("strong", null, t.wikiEmptyTitle));
    els.wikiEmpty.appendChild(el("span", null, t.wikiEmptyHint));
    var btnRow = el("div", { class: "am-wiki-empty-actions" });
    var b1 = el("button", { type: "button", class: "am-empty-jump-btn" }, t.switchNova);
    b1.addEventListener("click", function () { switchMap(1); });
    var b2 = el("button", { type: "button", class: "am-empty-jump-btn" }, t.switchChongxiao);
    b2.addEventListener("click", function () { switchMap(2); });
    if (state.activeMapId !== 1) btnRow.appendChild(b1);
    if (state.activeMapId !== 2) btnRow.appendChild(b2);
    els.wikiEmpty.appendChild(btnRow);
    els.wikiEmpty.hidden = false;
  }

  function renderMarkers() {
    if (!state.clusterLayer) return;
    state.clusterLayer.clearLayers();
    state.poiMarkers = {};

    var m = getMapDef(state.activeMapId);
    var pts = getCurrentPoints();
    var q = state.search.trim().toLowerCase();

    var filtered = pts.filter(function (p) {
      var key = pKey(m.id, p.id);
      var isWiki = Boolean(state.wikiById[state.poiToWiki[key]]);
      if (state.wikiOnly && !isWiki) return false;
      if (state.activeRegion >= 0 && p.r !== state.activeRegion) return false;
      if (state.hideVisited && state.visited[key]) return false;
      if (q) {
        var hay = [p.id, p.original || ""].concat(p.names || [], p.aliases || []).join(" ").toLowerCase();
        return hay.indexOf(q) !== -1;
      }
      // Wiki-only bypasses category checkboxes so formally linked POIs are never hidden.
      if (state.wikiOnly) return true;
      return Boolean(state.activeCats[p.c]);
    });

    var batch = [];
    filtered.forEach(function (p) {
      var cat = state.cfg.categories[p.c] || state.cfg.categories[0];
      var key = pKey(m.id, p.id);
      var visited = Boolean(state.visited[key]);
      var isWiki = Boolean(state.wikiById[state.poiToWiki[key]]);
      var isSel = state.selectedPoi && state.selectedPoi.id === p.id;
      var sameGroup = getSameCoordGroup(m.id, p);
      var stackBadge = sameGroup.length > 1 ? '<span class="am-pin-stack">×' + sameGroup.length + '</span>' : "";
      var cls = "am-pin" + (visited ? " is-visited" : "") + (isWiki ? " is-wiki" : "") + (isSel ? " is-selected" : "") + (sameGroup.length > 1 ? " has-stack" : "");
      var icon = L.divIcon({
        className: cls,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        html: '<img src="/assets/map/icons/' + cat.icon + '" alt="" style="pointer-events:none" loading="lazy">' + stackBadge
      });
      var mk = L.marker(toLatLng(p.x, p.z, m), { icon: icon });
      mk.on("add", function () {
        var elDom = mk.getElement();
        if (elDom) elDom.style.setProperty("--pin-color", cat.color);
      });
      var tipTxt = (p.names[locIdx] || p.names[0] || p.original) + (sameGroup.length > 1 ? " (×" + sameGroup.length + ")" : "");
      mk.bindTooltip(tipTxt, { direction: "top", offset: [0, -14] });
      mk.on("click", function () { selectPoi(p, false); });
      state.poiMarkers[p.id] = mk;
      batch.push(mk);
    });

    state.clusterLayer.addLayers(batch);
    if (els.shownCount) els.shownCount.textContent = String(filtered.length);
    if (els.totalCount) els.totalCount.textContent = String(pts.length);
    updateWikiEmptyState(filtered.length);
    updateProgressUI();
  }

  function renderTransitLines() {
    if (!state.transitLayer) return;
    state.transitLayer.clearLayers();
    var m = getMapDef(state.activeMapId);
    var d = state.cityCache[m.id];
    if (!d || !d.lines || !d.lines.length) return;
    d.lines.forEach(function (ln) {
      if (!ln.path || !ln.path.length) return;
      var latlngs = ln.path.map(function (pt) { return toLatLng(pt[0], pt[1], m); });
      L.polyline(latlngs, {
        color: ln.color || "#68d3b1",
        weight: 3,
        opacity: 0.65,
        dashArray: "6 5"
      }).addTo(state.transitLayer);
    });
  }

  function selectPoi(p, panTo, instant) {
    state.selectedPoi = p;
    var m = getMapDef(state.activeMapId);
    if (panTo && state.map) {
      var targetZ = Math.max(state.map.getZoom(), Math.min(m.fullZoom, m.nativeMaxZoom + 1));
      state.map.setView(toLatLng(p.x, p.z, m), targetZ, { animate: !instant });
    }
    if (isMobile()) {
      app.classList.add("is-mobile-detail-open");
      app.classList.remove("is-mobile-filter-open");
    } else {
      var wasCollapsed = state.rightCollapsed;
      state.rightCollapsed = false;
      els.workspace.classList.remove("is-right-collapsed");
      updateRightToggleA11y();
      if (wasCollapsed) syncMapSizeForTransition();
    }
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", "#map-" + m.id + "-" + encodeURIComponent(p.id));
    }
    renderDetail();
  }

  function renderDetail() {
    var wrap = els.detailScroll;
    wrap.textContent = "";

    var p = state.selectedPoi;
    if (!p) {
      if (els.detailTitleBar) els.detailTitleBar.textContent = t.overviewTitle;
      wrap.appendChild(el("p", { style: "font-size:12.5px;color:#cdd6ea;line-height:1.6;" }, t.overviewIntro));
      var list = el("div", { class: "am-quick-list" });
      Object.keys(state.poiToWiki).forEach(function (pk) {
        var parts = pk.split(":");
        var mapId = parseInt(parts[0], 10);
        var poiId = parts[1];
        var wLoc = state.wikiById[state.poiToWiki[pk]];
        if (!wLoc) return;
        var btn = el("button", { type: "button", class: "am-quick-item" });
        var left = el("div");
        left.appendChild(el("strong", null, pickLoc(wLoc.name)));
        left.appendChild(el("small", null, (state.cfg.maps.find(function (x) { return x.id === mapId; }).names[locIdx]) + " · " + poiId));
        btn.appendChild(left);
        btn.appendChild(el("span", { style: "color:var(--am-gold);" }, "→"));
        btn.addEventListener("click", function () {
          switchMap(mapId, function () {
            var target = getCurrentPoints().find(function (x) { return x.id === poiId; });
            if (target) selectPoi(target, true);
          });
        });
        list.appendChild(btn);
      });
      wrap.appendChild(list);
      return;
    }

    var m = getMapDef(state.activeMapId);
    var cat = state.cfg.categories[p.c] || state.cfg.categories[0];
    var key = pKey(m.id, p.id);
    var wLoc = state.wikiById[state.poiToWiki[key]] || null;
    if (els.detailTitleBar) els.detailTitleBar.textContent = t.detailTitle;

    // Wiki artwork if matched
    if (wLoc && wLoc.image) {
      var media = el("div", { class: "am-detail-media" });
      media.appendChild(el("img", { src: wLoc.image, alt: pickLoc(wLoc.imageAlt) || pickLoc(wLoc.name), style: "object-position:" + (wLoc.imagePosition || "center") }));
      wrap.appendChild(media);
    }

    // Determine orthogonal dimensions:
    //   1) Evidence Tier: confirmed (16 Wiki exact) / partially-confirmed (usable extras) / unconfirmed
    //   2) Translation Provisional status: independent p.provisional[locIdx - 1]
    var tier = getEvidenceTier(p, wLoc);
    var isProvLoc = isProvisionalForLocale(p);

    // Header
    var head = el("div", { class: "am-poi-head" });
    var ic = el("div", { class: "am-poi-icon", style: "--pin-color:" + cat.color });
    ic.appendChild(el("img", { src: "/assets/map/icons/" + cat.icon, alt: "" }));
    var hText = el("div");
    var displayTitle = wLoc
      ? pickLoc(wLoc.name)
      : (p.names[locIdx] || p.names[0] || p.original || p.id);
    hText.appendChild(el("h3", { class: "am-detail-title" }, displayTitle));
    var rName = m.regions[p.r] ? (m.regions[p.r][locIdx] || m.regions[p.r][0]) : "";
    var typeText = (wLoc && pickLoc(wLoc.typeLabel)) ? pickLoc(wLoc.typeLabel) : (cat.names[locIdx] || cat.names[0]);
    hText.appendChild(el("div", { class: "am-detail-subtitle" }, [m.names[locIdx], rName, typeText].filter(Boolean).join(" · ")));
    if (tier !== "confirmed" && p.original && p.original !== displayTitle) {
      hText.appendChild(el("div", { class: "am-detail-orig-sub" }, p.original));
    }
    head.appendChild(ic);
    head.appendChild(hText);
    wrap.appendChild(head);

    // Badges (Evidence Tier + independent Translation Provisional + ID + Visited)
    var badges = el("div", { class: "am-badge-row" });
    badges.appendChild(el("span", { class: "am-badge" }, p.id));
    if (tier === "confirmed") {
      badges.appendChild(el("span", { class: "am-badge is-tier-confirmed" }, t.tierConfirmed));
    } else if (tier === "partially-confirmed") {
      badges.appendChild(el("span", { class: "am-badge is-tier-partial" }, t.tierPartial));
    } else {
      badges.appendChild(el("span", { class: "am-badge is-tier-unconfirmed" }, t.tierUnconfirmed));
    }
    if (isProvLoc) {
      badges.appendChild(el("span", { class: "am-badge is-prov-trans" }, t.provisionalTrans));
    }
    if (state.visited[key]) badges.appendChild(el("span", { class: "am-badge is-emerald" }, t.visitedDone));
    wrap.appendChild(badges);

    // Explicit original-name hint when localized name is provisional
    if (isProvLoc && p.original) {
      var pNote = el("div", { class: "am-prov-note" });
      pNote.appendChild(document.createTextNode(t.provisionalHint + " "));
      pNote.appendChild(el("strong", null, p.original));
      wrap.appendChild(pNote);
    }

    // Tier notice for Level 2 / Level 3 (never claiming extras or unverified records as official)
    if (tier === "partially-confirmed") {
      wrap.appendChild(el("div", { class: "am-tier-note is-partial" }, t.partialNotice));
    } else if (tier === "unconfirmed") {
      wrap.appendChild(el("div", { class: "am-tier-note is-unconfirmed" }, t.unconfirmedTip));
    }

    // Same-coordinate POI Switcher (preserves independent ID, category, Y, visited/fav states)
    var sameGroup = getSameCoordGroup(m.id, p);
    if (sameGroup.length > 1) {
      var sBox = el("div", { class: "am-stack-box" });
      sBox.appendChild(el("div", { class: "am-stack-head" }, t.sameCoordTitle + " (" + sameGroup.length + " " + t.sameCoordUnit + ")"));
      var sList = el("div", { class: "am-stack-list" });
      sameGroup.forEach(function (peer) {
        var peerCat = state.cfg.categories[peer.c] || state.cfg.categories[0];
        var peerKey = pKey(m.id, peer.id);
        var peerActive = peer.id === p.id;
        var peerVis = Boolean(state.visited[peerKey]);
        var peerFav = Boolean(state.favorites[peerKey]);
        var item = el("button", {
          type: "button",
          class: "am-stack-item" + (peerActive ? " is-active" : ""),
          "data-peer-id": peer.id,
          "aria-current": peerActive ? "true" : "false"
        });
        var icWrap = el("span", { class: "am-stack-icon", style: "--pin-color:" + peerCat.color });
        icWrap.appendChild(el("img", { src: "/assets/map/icons/" + peerCat.icon, alt: "" }));
        var midCol = el("span", { class: "am-stack-info" });
        midCol.appendChild(el("strong", null, peer.names[locIdx] || peer.names[0] || peer.original));
        midCol.appendChild(el("small", null, peer.id + " · " + (peerCat.names[locIdx] || peerCat.names[0])));
        var rightCol = el("span", { class: "am-stack-meta" });
        var yTxt = typeof peer.y === "number" ? String(peer.y) : t.coordPending;
        rightCol.appendChild(el("span", { class: "am-stack-elev" }, t.elevLabel + ": " + yTxt));
        if (peerVis || peerFav) {
          rightCol.appendChild(el("span", { class: "am-stack-flags" }, (peerVis ? "✓" : "") + (peerFav ? "★" : "")));
        }
        item.appendChild(icWrap);
        item.appendChild(midCol);
        item.appendChild(rightCol);
        item.addEventListener("click", function () {
          // Only swap detail panel content; NEVER pan or change zoom!
          selectPoi(peer, false);
        });
        sList.appendChild(item);
      });
      sBox.appendChild(sList);
      wrap.appendChild(sBox);
    }

    // X / Y / Z Coordinate Grid
    var cg = el("div", { class: "am-coord-grid" });
    [["X", p.x], ["Y", p.y], ["Z", p.z]].forEach(function (pair) {
      var box = el("div", { class: "am-coord-box" });
      box.appendChild(el("span", null, pair[0]));
      box.appendChild(el("strong", null, typeof pair[1] === "number" ? String(pair[1]) : t.coordPending));
      cg.appendChild(box);
    });
    wrap.appendChild(cg);

    // Actions (LocalStorage)
    var actions = el("div", { class: "am-action-bar" });
    var visBtn = el("button", { type: "button", class: "am-action-btn" + (state.visited[key] ? " is-visited" : "") }, state.visited[key] ? t.visitedDone : t.markVisited);
    visBtn.addEventListener("click", function () {
      state.visited[key] = !state.visited[key];
      if (!state.visited[key]) delete state.visited[key];
      saveProgress();
      renderDetail();
      renderMarkers();
    });
    var favBtn = el("button", { type: "button", class: "am-action-btn" + (state.favorites[key] ? " is-favorited" : "") }, state.favorites[key] ? t.favorited : t.addFav);
    favBtn.addEventListener("click", function () {
      state.favorites[key] = !state.favorites[key];
      if (!state.favorites[key]) delete state.favorites[key];
      saveProgress();
      renderDetail();
    });
    actions.appendChild(visBtn);
    actions.appendChild(favBtn);
    wrap.appendChild(actions);

    // Body by Evidence Tier
    if (tier === "confirmed") {
      // Level 1: Official Wiki location description, highlights, characters, factions, link
      var wikiDesc = pickLoc(wLoc.description);
      if (wikiDesc) {
        var ds = el("div", { class: "am-detail-section" });
        ds.appendChild(el("h4", null, t.sectionDesc));
        ds.appendChild(el("p", null, wikiDesc));
        wrap.appendChild(ds);
      }

      if (wLoc.highlights && wLoc.highlights[locale] && wLoc.highlights[locale].length) {
        var hs = el("div", { class: "am-detail-section" });
        hs.appendChild(el("h4", null, t.sectionHighlights));
        var ul = el("ul", { class: "am-detail-list" });
        wLoc.highlights[locale].forEach(function (item) { ul.appendChild(el("li", null, item)); });
        hs.appendChild(ul);
        wrap.appendChild(hs);
      }

      if (wLoc.relatedCharacters && wLoc.relatedCharacters.length) {
        var cs = el("div", { class: "am-detail-section" });
        cs.appendChild(el("h4", null, t.sectionChars));
        var row = el("div", { class: "am-chip-row" });
        wLoc.relatedCharacters.forEach(function (cid) {
          var ch = state.wikiData.characters[cid];
          if (!ch) return;
          var a = el("a", { class: "am-entity-chip", href: basePrefix + ch.page });
          a.appendChild(el("img", { src: ch.avatar, alt: pickLoc(ch.name) }));
          a.appendChild(el("span", null, pickLoc(ch.name)));
          row.appendChild(a);
        });
        cs.appendChild(row);
        wrap.appendChild(cs);
      }

      if (wLoc.relatedFactions && wLoc.relatedFactions.length) {
        var fs = el("div", { class: "am-detail-section" });
        fs.appendChild(el("h4", null, t.sectionFactions));
        var fRow = el("div", { class: "am-chip-row" });
        wLoc.relatedFactions.forEach(function (oid) {
          var org = state.wikiData.factions[oid];
          if (!org) return;
          var a = el("a", { class: "am-entity-chip is-org", href: basePrefix + org.page });
          if (org.logo) a.appendChild(el("img", { src: org.logo, alt: pickLoc(org.name) }));
          a.appendChild(el("span", null, pickLoc(org.name)));
          fRow.appendChild(a);
        });
        fs.appendChild(fRow);
        wrap.appendChild(fs);
      }

      var metaNames1 = [p.original].concat(p.aliases || []).filter(Boolean);
      if (metaNames1.length) {
        var as1 = el("div", { class: "am-detail-section" });
        as1.appendChild(el("h4", null, t.sectionAliases));
        as1.appendChild(el("p", { style: "color:var(--am-muted);font-size:12px;" }, metaNames1.join(" · ")));
        wrap.appendChild(as1);
      }

      if (wLoc.wikiUrl) {
        wrap.appendChild(el("a", { class: "am-wiki-link", href: basePrefix + wLoc.wikiUrl }, t.openWiki));
      }
    } else if (tier === "partially-confirmed") {
      // Level 2: Map dataset scene features (never labeled as official Wiki confirmation)
      renderExtrasSection(wrap, p);
      var metaNames2 = [p.original].concat(p.aliases || []).filter(Boolean);
      if (metaNames2.length) {
        var as2 = el("div", { class: "am-detail-section" });
        as2.appendChild(el("h4", null, t.sectionAliases));
        as2.appendChild(el("p", { style: "color:var(--am-muted);font-size:12px;" }, metaNames2.join(" · ")));
        wrap.appendChild(as2);
      }
    } else {
      // Level 3: Minimal unconfirmed card (no fabricated description)
      var metaNames3 = [p.original].concat(p.aliases || []).filter(Boolean);
      if (metaNames3.length) {
        var as3 = el("div", { class: "am-detail-section" });
        as3.appendChild(el("h4", null, t.sectionAliases));
        as3.appendChild(el("p", { style: "color:var(--am-muted);font-size:12px;" }, metaNames3.join(" · ")));
        wrap.appendChild(as3);
      }
    }
  }

  function initLeaflet() {
    state.map = L.map("am-leaflet", {
      crs: L.CRS.Simple,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true,
      minZoom: 0,
      maxZoom: 6
    });
    L.control.zoom({ position: "bottomright" }).addTo(state.map);

    state.transitLayer = L.layerGroup().addTo(state.map);
    state.clusterLayer = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 46,
      spiderfyOnMaxZoom: true,
      chunkedLoading: true,
      iconCreateFunction: function (cluster) {
        var cnt = cluster.getChildCount();
        var size = cnt >= 50 ? 40 : (cnt >= 10 ? 34 : 28);
        return L.divIcon({
          html: "<span>" + cnt + "</span>",
          className: "am-cluster" + (cnt >= 50 ? " is-lg" : ""),
          iconSize: [size, size]
        });
      }
    }).addTo(state.map);

    state.map.on("mousemove", function (ev) {
      var m = getMapDef(state.activeMapId);
      var w = toWorld(ev.latlng, m);
      if (els.coordX) els.coordX.textContent = String(w.x);
      if (els.coordZ) els.coordZ.textContent = String(w.z);
    });
  }

  function loadCityData(mapId) {
    if (state.cityCache[mapId]) {
      if (!state.coordIndex[mapId]) buildCoordIndex(mapId, state.cityCache[mapId].points);
      return Promise.resolve(state.cityCache[mapId]);
    }
    return fetch(dataRoot + "/atlas/city-" + mapId + ".json")
      .then(function (r) { return r.json(); })
      .then(function (d) {
        state.cityCache[mapId] = d;
        buildCoordIndex(mapId, d.points);
        return d;
      });
  }

  function switchMap(mapId, onReady) {
    state.activeMapId = mapId;
    state.activeRegion = -1;
    state.selectedPoi = null;
    if (els.searchInput) { state.search = ""; els.searchInput.value = ""; els.searchClear.hidden = true; }
    renderMapTabs();

    var m = getMapDef(mapId);
    if (els.previewBanner) {
      els.previewBanner.hidden = !m.previewOnly;
      els.previewBanner.textContent = t.previewNote;
    }

    if (state.tileLayer) { state.map.removeLayer(state.tileLayer); }
    var bounds = getMapBounds(m);
    state.tileLayer = L.tileLayer("/assets/map/tiles/" + m.id + "/{z}/{x}/{y}.webp", {
      tileSize: 512,
      bounds: bounds,
      noWrap: true,
      minNativeZoom: 0,
      maxNativeZoom: m.nativeMaxZoom,
      minZoom: Math.max(0, m.fullZoom - 5),
      maxZoom: m.fullZoom + 1,
      errorTileUrl: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
    }).addTo(state.map);

    state.map.setMinZoom(Math.max(0, m.fullZoom - 5));
    state.map.setMaxZoom(m.fullZoom + 1);
    state.map.setMaxBounds(bounds.pad(0.18));
    state.map.fitBounds(bounds, { animate: false });
    if (m.id === 1 && !isMobile() && state.map.getZoom() < 2) {
      state.map.setView(toLatLng(1850, 2100, m), 2, { animate: false });
    } else if (m.id === 2 && !isMobile() && state.map.getZoom() < 2) {
      state.map.setView(toLatLng(-200, -1400, m), 2, { animate: false });
    } else if (state.map.getZoom() < 1) {
      state.map.setZoom(1, { animate: false });
    }

    loadCityData(mapId).then(function () {
      var pts = getCurrentPoints();
      defaultCategorySelection(pts);
      renderMapTabs();
      populateRegions();
      renderSidebar();
      renderTransitLines();
      renderMarkers();
      renderDetail();
      if (typeof onReady === "function") onReady();
    });
  }

  function bindControls() {
    els.toggleLeftFab.addEventListener("click", function () {
      state.leftCollapsed = !state.leftCollapsed;
      els.workspace.classList.toggle("is-left-collapsed", state.leftCollapsed);
      syncMapSizeForTransition();
    });
    if (els.toggleRightFab) {
      els.toggleRightFab.addEventListener("click", function () {
        state.rightCollapsed = false;
        els.workspace.classList.remove("is-right-collapsed");
        updateRightToggleA11y();
        syncMapSizeForTransition();
      });
    }
    els.workspace.addEventListener("transitionend", function (e) {
      if (e.target === els.workspace && e.propertyName === "grid-template-columns" && state.map) {
        state.map.invalidateSize({ animate: false, pan: true });
      }
    });
    window.addEventListener("resize", updateRightToggleA11y);
    els.mobileFilterFab.addEventListener("click", function () {
      app.classList.toggle("is-mobile-filter-open");
      app.classList.remove("is-mobile-detail-open");
    });
    els.sidebarCloseMobile.addEventListener("click", function () { app.classList.remove("is-mobile-filter-open"); });
    els.detailClose.addEventListener("click", function () {
      if (isMobile()) {
        app.classList.remove("is-mobile-detail-open");
      } else {
        state.rightCollapsed = true;
        els.workspace.classList.add("is-right-collapsed");
        updateRightToggleA11y();
        syncMapSizeForTransition();
      }
    });
    els.backdrop.addEventListener("click", function () {
      app.classList.remove("is-mobile-filter-open");
      app.classList.remove("is-mobile-detail-open");
    });
    els.regionSelect.addEventListener("change", function () {
      state.activeRegion = parseInt(els.regionSelect.value, 10);
      renderSidebar();
      renderMarkers();
    });
    els.searchInput.addEventListener("input", function () {
      state.search = els.searchInput.value;
      els.searchClear.hidden = !state.search;
      renderSidebar();
      renderMarkers();
    });
    els.searchClear.addEventListener("click", function () {
      state.search = "";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      renderSidebar();
      renderMarkers();
    });
    els.btnAll.addEventListener("click", function () {
      state.cfg.categories.forEach(function (c) { state.activeCats[c.id] = true; });
      renderSidebar();
      renderMarkers();
    });
    els.btnClear.addEventListener("click", function () {
      state.cfg.categories.forEach(function (c) { state.activeCats[c.id] = false; });
      renderSidebar();
      renderMarkers();
    });
    els.hideVisitedCb.addEventListener("change", function () {
      state.hideVisited = els.hideVisitedCb.checked;
      renderMarkers();
    });
    if (els.wikiOnlyCb) {
      els.wikiOnlyCb.addEventListener("change", function () {
        state.wikiOnly = els.wikiOnlyCb.checked;
        renderMarkers();
      });
    }
    if (els.exportBtn) {
      els.exportBtn.addEventListener("click", exportProgress);
    }
    if (els.importBtn && els.importInput) {
      els.importBtn.addEventListener("click", function () {
        els.importInput.value = "";
        els.importInput.click();
      });
      els.importInput.addEventListener("change", function () {
        var f = els.importInput.files && els.importInput.files[0];
        if (f) importProgressFile(f);
      });
    }
  }

  function init() {
    localizeUI();
    loadProgress();
    initLeaflet();
    bindControls();

    Promise.all([
      fetch(dataRoot + "/atlas-config.json?v=20270101-hd").then(function (r) { return r.json(); }),
      fetch(dataRoot + "/locations.json").then(function (r) { return r.json(); }),
      fetch(dataRoot + "/wiki-locations-link.json").then(function (r) { return r.json(); })
    ]).then(function (res) {
      state.cfg = res[0];
      state.wikiData = res[1];
      state.poiToWiki = (res[2] && res[2].poiToWikiId) || {};
      state.wikiData.locations.forEach(function (l) { state.wikiById[l.id] = l; });

      // Check URL hash #map-{id}-{poiId}
      var initMapId = 1;
      var initPoiId = null;
      var mHash = (window.location.hash || "").match(/^#map-(\d+)(?:-(.+))?$/);
      if (mHash) {
        initMapId = parseInt(mHash[1], 10) || 1;
        if (mHash[2]) initPoiId = decodeURIComponent(mHash[2]);
      }

      switchMap(initMapId, function () {
        if (initPoiId) {
          var hit = getCurrentPoints().find(function (x) { return x.id === initPoiId; });
          if (hit) selectPoi(hit, true, true);
        }
      });

      window.addEventListener("hashchange", function () {
        var mh = (window.location.hash || "").match(/^#map-(\d+)(?:-(.+))?$/);
        if (!mh) return;
        var nextMapId = parseInt(mh[1], 10) || 1;
        var nextPoiId = mh[2] ? decodeURIComponent(mh[2]) : null;
        var openHashPoi = function () {
          if (!nextPoiId) return;
          var target = getCurrentPoints().find(function (x) { return x.id === nextPoiId; });
          if (target) selectPoi(target, true, true);
        };
        if (nextMapId !== state.activeMapId) {
          switchMap(nextMapId, openHashPoi);
        } else {
          openHashPoi();
        }
      });
    }).catch(function (err) {
      console.error("Failed to initialize map:", err);
    });
  }

  init();
})();
