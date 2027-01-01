/* ANANTA Wiki — Character Relationship Graph v2 (Isolated Preview Engine)
 *
 * Layout & interaction patterns adapted (in original vanilla JS/SVG) under MIT License from:
 *   CITY Social Map (https://github.com/chius-cc/city-social-map)
 *   Copyright (c) 2026 Chius — see THIRD_PARTY_NOTICES.md
 *
 * No CITY character assets, data, or branding are copied or used.
 */
(function () {
  "use strict";

  const app = document.getElementById("rg-app");
  if (!app) return;

  const LOCALE = app.getAttribute("data-locale") || "en";
  const DATA_URL = app.getAttribute("data-json") || "/assets/data/relationships-v2.json";

  const WORLD_W = 1680;
  const WORLD_H = 1020;
  const CX = WORLD_W / 2;
  const CY = WORLD_H / 2 + 12;

  const I18N = {
    en: {
      modeFull: "Full Network",
      modeEgo: "Ego Radar",
      orgAll: "All Organizations",
      charJump: "Jump to Character...",
      relTypesBtn: (on, total) => `Relation Types ${on}/${total}`,
      ring2Btn: (n, on) => (on ? `Hide 2nd Ring` : `2nd Ring +${n}`),
      mentionedBtn: (on, n = 0) => (on ? "Hide Chart / Mentioned" : `+ Chart / Mentioned (${n})`),
      resetNodes: "Reset Layout",
      backOverview: "← Back to Full Network",
      egoBanner: (name, deg) => `Centered on ${name} · ${deg} direct links`,
      tipFull: "Click avatar for profile · Drag nodes or canvas · Scroll/pinch to zoom · Click blank to clear",
      tipEgo: "Click surrounding node to inspect · Double-click to re-center · Drag to adjust",
      profileKicker: "Character Profile",
      openEgo: "Open in Ego Radar",
      viewWiki: "View Wiki Profile →",
      orgsTitle: "Organizations / Factions",
      orgsNone: "No confirmed organization affiliation yet.",
      relationsTitle: (n) => `Connected Characters (${n})`,
      relationsNone: "No verified direct relationship recorded yet. (We never fabricate unconfirmed links.)",
      sourceLabel: "Source",
      noUrlNote: "Wiki profile summary (direct social post URL pending verification)",
      emptyTitle: "No matching characters",
      emptyDesc: "This organization has 0 confirmed characters yet, or current filters hide every match.",
      resetFilters: "Reset Filters",
      mentionedTag: "Mentioned",
      unnamedTag: "Unnamed",
      close: "Close",
      fullscreenEnter: "Fullscreen",
      fullscreenExit: "Exit Fullscreen",
      rotateLock: "Lock Landscape",
      rotateTipText: "Tip: Rotate your phone or tap Fullscreen for a wider relationship map.",
      rotateTipFsText: "Please rotate your phone to landscape for a better experience.",
      rotateTipAction: "Fullscreen",
      stats: (chars, edges, orgs) => [
        [chars, "Characters"],
        [edges, "Active Links"],
        [orgs, "Active Groups"],
      ],
      tierLabels: {
        "official-direct": "Official Direct",
        "official-chart": "Official Chart",
        "wiki-profile-summary": "Wiki Profile Record",
        "story-context": "Story Context",
        "prelaunch-note": "Pre-launch Reported",
      },
      dataNotice:
        "Evidence transparency: Direct official edges, story-opening context (non-edge), official Network of Contacts chart groupings, and pre-launch reported profiles (off by default) are typed and filterable separately. Cat Express and EonBug are kept as extensible data slots because no verified official member edges exist in the wiki repository yet.",
    },
    ja: {
      modeFull: "全体ネットワーク",
      modeEgo: "中心レーダー",
      orgAll: "すべての組織",
      charJump: "キャラを選択...",
      relTypesBtn: (on, total) => `関係タイプ ${on}/${total}`,
      ring2Btn: (n, on) => (on ? `2次接続を隠す` : `2次接続 +${n}`),
      mentionedBtn: (on, n = 0) => (on ? "相関図・言及人物を隠す" : `+ 相関図・言及 (${n})`),
      resetNodes: "配置をリセット",
      backOverview: "← 全体ネットワークに戻る",
      egoBanner: (name, deg) => `${name} を中心に表示 · 直接関連 ${deg}件`,
      tipFull: "アイコンをクリックで詳細 · ドラッグで移動 · スクロール/ピンチで拡大縮小 · 空白クリックで解除",
      tipEgo: "周囲ノードをクリックして確認 · ダブルクリックで中心切替 · ドラッグ調整可",
      profileKicker: "キャラクター資料",
      openEgo: "中心レーダーで開く",
      viewWiki: "Wiki キャラページへ →",
      orgsTitle: "所属組織・勢力",
      orgsNone: "現時点で確定した所属組織はありません。",
      relationsTitle: (n) => `関連キャラクター (${n})`,
      relationsNone: "現時点で検証済みの直接関係は未収録です（推測による補完は行っていません）。",
      sourceLabel: "出典",
      noUrlNote: "Wiki プロフィール記録（個別公式投稿URL確認待ち）",
      emptyTitle: "該当するキャラクターがいません",
      emptyDesc: "この組織には確定キャラがまだ0名か、現在のフィルタで非表示になっています。",
      resetFilters: "フィルタをリセット",
      mentionedTag: "言及のみ",
      unnamedTag: "未公表",
      close: "閉じる",
      fullscreenEnter: "全画面表示",
      fullscreenExit: "全画面を終了",
      rotateLock: "横画面に固定",
      rotateTipText: "ヒント：端末を横向きにするか全画面表示にすると広く見られます。",
      rotateTipFsText: "より見やすく表示するため、端末を横向きに回転してください。",
      rotateTipAction: "全画面表示",
      stats: (chars, edges, orgs) => [
        [chars, "収録キャラ"],
        [edges, "表示中の接続"],
        [orgs, "有効組織"],
      ],
      tierLabels: {
        "official-direct": "公式一次",
        "official-chart": "公式相関図",
        "wiki-profile-summary": "Wiki 記録（URL未添付）",
        "story-context": "導入背景",
        "prelaunch-note": "事前公開情報",
      },
      dataNotice:
        "出典透明性：公式一次関係、導入背景（非・関係辺）、公式相関図グループ、事前公開の二次情報（初期非表示）を明確に分離し切り替え可能にしています。Cat Express と EonBug は確定した公式メンバー辺が未収録のため拡張枠として保持しています。",
    },
    ko: {
      modeFull: "전체 관계도",
      modeEgo: "중심 레이더",
      orgAll: "전체 조직",
      charJump: "캐릭터 이동...",
      relTypesBtn: (on, total) => `관계 유형 ${on}/${total}`,
      ring2Btn: (n, on) => (on ? `2차 연결 숨기기` : `2차 연결 +${n}`),
      mentionedBtn: (on, n = 0) => (on ? "관계도·언급 인물 숨기기" : `+ 관계도·언급 (${n})`),
      resetNodes: "배치 초기화",
      backOverview: "← 전체 관계도로 돌아가기",
      egoBanner: (name, deg) => `${name} 중심 보기 · 직접 연결 ${deg}건`,
      tipFull: "아바타 클릭 시 상세 카드 · 드래그 이동 · 휠/핀치 확대·축소 · 빈 공간 클릭으로 해제",
      tipEgo: "주변 노드 클릭으로 확인 · 더블클릭으로 중심 전환 · 자유 드래그 가능",
      profileKicker: "캐릭터 프로필",
      openEgo: "중심 레이더로 보기",
      viewWiki: "위키 상세 페이지 →",
      orgsTitle: "소속 조직 · 세력",
      orgsNone: "현재 확정된 소속 조직이 없습니다.",
      relationsTitle: (n) => `연관 캐릭터 (${n})`,
      relationsNone: "아직 검증된 직접 관계 기록이 없습니다(추측성 연결선은 추가하지 않음).",
      sourceLabel: "출처",
      noUrlNote: "위키 프로필 기록 (개별 공식 게시물 URL 확인 대기)",
      emptyTitle: "일치하는 캐릭터가 없습니다",
      emptyDesc: "이 조직에는 확정된 멤버가 아직 없거나 현재 필터로 숨겨져 있습니다.",
      resetFilters: "필터 초기화",
      mentionedTag: "언급",
      unnamedTag: "미공개",
      close: "닫기",
      fullscreenEnter: "전체 화면",
      fullscreenExit: "전체 화면 종료",
      rotateLock: "가로 화면 고정",
      rotateTipText: "팁: 기기를 가로로 돌리거나 전체 화면으로 보면 더 넓게 탐색할 수 있습니다.",
      rotateTipFsText: "더 나은 화면을 위해 기기를 가로로 돌려 주세요.",
      rotateTipAction: "전체 화면",
      stats: (chars, edges, orgs) => [
        [chars, "수록 캐릭터"],
        [edges, "표시 연결"],
        [orgs, "활성 조직"],
      ],
      tierLabels: {
        "official-direct": "공식 1차",
        "official-chart": "공식 관계도",
        "wiki-profile-summary": "Wiki 기록 (URL 미첨부)",
        "story-context": "스토리 도입",
        "prelaunch-note": "사전 공개",
      },
      dataNotice:
        "근거 투명성: 공식 1차 관계, 스토리 도입 배경(비-관계선), 공식 관계도 그룹, 사전 공개 보조 자료(기본 숨김)를 각각 분리해 필터링합니다. Cat Express와 EonBug는 검증된 공식 멤버 관계가 아직 없어 확장 슬롯으로만 유지합니다.",
    },
    "zh-hant": {
      modeFull: "全景關係圖",
      modeEgo: "單角色中心",
      orgAll: "全部組織",
      charJump: "快速定位角色...",
      relTypesBtn: (on, total) => `關係類型 ${on}/${total}`,
      ring2Btn: (n, on) => (on ? `隱藏二層節點` : `二層關聯 +${n}`),
      mentionedBtn: (on, n = 0) => (on ? "隱藏輕量／提及人物" : `+ 輕量／提及 (${n})`),
      resetNodes: "重設節點位置",
      backOverview: "← 返回全景關係圖",
      egoBanner: (name, deg) => `以 ${name} 為中心 · 直接關聯 ${deg} 筆`,
      tipFull: "點擊頭像開啟資料卡 · 拖曳節點或畫布 · 滾輪／雙指縮放 · 點擊空白處取消選取",
      tipEgo: "點擊周圍節點檢視資料 · 雙擊切換為中心 · 支援拖曳微調",
      profileKicker: "角色資料卡",
      openEgo: "以單角色中心檢視",
      viewWiki: "前往角色詳情頁 →",
      orgsTitle: "所屬組織／陣營",
      orgsNone: "目前尚無已確認之所屬組織。",
      relationsTitle: (n) => `關聯角色 (${n})`,
      relationsNone: "目前尚無已驗證之直接人物關係紀錄（不自行編造或推測連線）。",
      sourceLabel: "來源",
      noUrlNote: "收錄自 Wiki 角色檔案（個別官方貼文 URL 待補齊）",
      emptyTitle: "目前沒有符合條件的角色",
      emptyDesc: "此組織尚無已確認成員，或目前的篩選條件隱藏了所有結果。",
      resetFilters: "重設篩選",
      mentionedTag: "提及",
      unnamedTag: "未公布",
      close: "關閉",
      fullscreenEnter: "全螢幕",
      fullscreenExit: "退出全螢幕",
      rotateLock: "鎖定橫向",
      rotateTipText: "提示：橫放手機或開啟全螢幕，可獲得更寬廣的關係圖瀏覽體驗。",
      rotateTipFsText: "請旋轉手機至橫向，以獲得更好的體驗。",
      rotateTipAction: "全螢幕",
      stats: (chars, edges, orgs) => [
        [chars, "收錄角色"],
        [edges, "目前連線"],
        [orgs, "活躍組織"],
      ],
      tierLabels: {
        "official-direct": "官方一手",
        "official-chart": "官方關係圖",
        "wiki-profile-summary": "Wiki 檔案紀錄（URL 待補）",
        "story-context": "劇情背景",
        "prelaunch-note": "事前資料",
      },
      dataNotice:
        "來源透明原則：官方一手關係、劇情背景（非關係邊）、官方關係圖分組與事前公開資料（預設隱藏）均已分離標記並可獨立篩選。Cat Express 與 EonBug 目前尚無經證實的官方成員關係，僅保留為未來可擴充欄位。",
    },
  };

  const t = I18N[LOCALE] || I18N.en;
  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pick(obj, fallback = "") {
    if (!obj) return fallback;
    return obj[LOCALE] || obj.en || fallback;
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || "#72b6ea").replace("#", "");
    const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  // Application state
  const state = {
    data: null,
    viewMode: "full", // 'full' | 'ego'
    egoCenterId: "captain",
    selectedId: null, // opens floating Profile Card + neighbor spotlight
    selectedEdgeId: null, // opens bottom Edge Evidence Bubble
    hoveredId: null,
    hoveredEdgeId: null,
    suppressHoverUntilMove: false,
    orgFilter: "all",
    showMentioned: false,
    showRing2: false,
    enabledTypes: {}, // populated from relationTypes[].defaultOn
    nodeOffsets: {}, // per-node custom drag offsets { [id]: { dx, dy } }
    basePositions: {}, // deterministic force-layout result for Full Network
    cam: { x: 0, y: 0, scale: 0.72 },
    panMoved: false,
    nodeMoved: false,
  };

  // DOM refs
  const shell = document.getElementById("rg-canvas-shell");
  const worldEl = document.getElementById("rg-world");
  const svgElLayer = document.getElementById("rg-svg");
  const nodesLayer = document.getElementById("rg-nodes-layer");
  const statsStrip = document.getElementById("rg-stats-strip");
  const orgDd = {
    root: document.getElementById("rg-org-dd"),
    trigger: document.getElementById("rg-org-trigger"),
    valueEl: document.getElementById("rg-org-value"),
    menu: document.getElementById("rg-org-menu"),
  };
  const charDd = {
    root: document.getElementById("rg-char-dd"),
    trigger: document.getElementById("rg-char-trigger"),
    valueEl: document.getElementById("rg-char-value"),
    menu: document.getElementById("rg-char-menu"),
  };
  let orgDdApi = null;
  let charDdApi = null;
  const relFilterBtn = document.getElementById("rg-rel-filter-btn");
  const relPopover = document.getElementById("rg-rel-popover");
  const ring2Btn = document.getElementById("rg-ring2-btn");
  const mentionedBtn = document.getElementById("rg-mentioned-btn");
  const resetNodesBtn = document.getElementById("rg-reset-nodes-btn");
  const zoomReadout = document.getElementById("rg-zoom-readout");
  const backBtn = document.getElementById("rg-back-overview");
  const egoBanner = document.getElementById("rg-ego-banner");
  const edgeBubble = document.getElementById("rg-edge-bubble");
  const emptyState = document.getElementById("rg-empty-state");
  const emptyTitle = document.getElementById("rg-empty-title");
  const emptyDesc = document.getElementById("rg-empty-desc");
  const emptyReset = document.getElementById("rg-empty-reset");
  const legendEl = document.getElementById("rg-legend");
  const tipEl = document.getElementById("rg-tip");
  const dataNotice = document.getElementById("rg-data-notice");
  const liveEl = document.getElementById("rg-live");
  const profBackdrop = document.getElementById("rg-profile-backdrop");
  const profKicker = document.getElementById("rg-profile-kicker");
  const profBody = document.getElementById("rg-profile-body");
  const profClose = document.getElementById("rg-profile-close");

  function announce(msg) {
    if (liveEl) liveEl.textContent = msg;
  }

  function clampScale(s) {
    return Math.max(0.22, Math.min(2.4, s));
  }

  function getDegreeMap(nodes, edges) {
    const map = {};
    nodes.forEach((n) => (map[n.id] = 0));
    edges.forEach((e) => {
      if (map[e.from] !== undefined) map[e.from] += 1;
      if (map[e.to] !== undefined) map[e.to] += 1;
    });
    return map;
  }

  function getFullRadius(node, deg) {
    if (!node.avatar) return 31;
    if (deg >= 6) return 48;
    if (deg >= 4) return 44;
    if (deg >= 2) return 40;
    return 36;
  }

  /**
   * Deterministic faction-clustered force layout adapted from chius-cc/city-social-map (MIT).
   * Golden-angle spiral seeding + 180 relaxation iterations (repulsion, edge springs,
   * faction home gravity, safe bounds). Zero randomness or jitter across reloads.
   */
  function computeForceLayout(data) {
    const orgMap = Object.fromEntries(data.organizations.map((o) => [o.id, o]));
    const degMap = getDegreeMap(data.nodes, data.edges);
    const pos = {};
    const vel = {};
    const facCounts = {};

    data.nodes.forEach((n) => {
      vel[n.id] = { vx: 0, vy: 0 };
      const primary = (n.factions || [])[0] || "nova-city";
      const anchor = orgMap[primary]?.anchor || { x: CX, y: CY };
      const idx = facCounts[primary] || 0;
      facCounts[primary] = idx + 1;
      const angle = idx * 2.39996; // golden angle spiral
      const rad = 54 + Math.sqrt(idx) * 78;
      pos[n.id] = {
        x: anchor.x + Math.cos(angle) * rad,
        y: anchor.y + Math.sin(angle) * rad,
      };
    });

    for (let iter = 0; iter < 180; iter++) {
      const damping = 0.78;

      // 1. Pairwise repulsion & strict non-overlap (leaves clear room for nameplates)
      for (let i = 0; i < data.nodes.length; i++) {
        const a = data.nodes[i];
        const pA = pos[a.id];
        const rA = getFullRadius(a, degMap[a.id] || 0);
        for (let j = i + 1; j < data.nodes.length; j++) {
          const b = data.nodes[j];
          const pB = pos[b.id];
          const rB = getFullRadius(b, degMap[b.id] || 0);
          let dx = pB.x - pA.x;
          let dy = pB.y - pA.y;
          let dist = Math.hypot(dx, dy);
          if (dist < 0.01) {
            dx = 1;
            dy = 0.45;
            dist = 1.1;
          }
          const minDist = rA + rB + 96;
          if (dist < minDist) {
            const push = ((minDist - dist) / dist) * 0.56;
            vel[a.id].vx -= dx * push;
            vel[a.id].vy -= dy * push;
            vel[b.id].vx += dx * push;
            vel[b.id].vy += dy * push;
          } else if (dist < 360) {
            const rep = 1050 / (dist * dist);
            vel[a.id].vx -= (dx / dist) * rep;
            vel[a.id].vy -= (dy / dist) * rep;
            vel[b.id].vx += (dx / dist) * rep;
            vel[b.id].vy += (dy / dist) * rep;
          }
        }
      }

      // 2. Edge spring attraction
      data.edges.forEach((e) => {
        const pA = pos[e.from];
        const pB = pos[e.to];
        if (!pA || !pB) return;
        const dx = pB.x - pA.x;
        const dy = pB.y - pA.y;
        const dist = Math.hypot(dx, dy) || 1;
        const target = e.type === "family" ? 190 : 225;
        const force = (dist - target) * 0.011;
        vel[e.from].vx += (dx / dist) * force;
        vel[e.from].vy += (dy / dist) * force;
        vel[e.to].vx -= (dx / dist) * force;
        vel[e.to].vy -= (dy / dist) * force;
      });

      // 3. Faction home gravity (stronger anchor cohesion keeps circles cleanly separated across canvas)
      data.nodes.forEach((n) => {
        const p = pos[n.id];
        const facs = n.factions || [];
        if (facs.length > 0 && orgMap[facs[0]]) {
          const a0 = orgMap[facs[0]].anchor;
          const tx = a0.x;
          const ty = a0.y;
          vel[n.id].vx += (tx - p.x) * 0.028;
          vel[n.id].vy += (ty - p.y) * 0.028;
        } else {
          vel[n.id].vx += (CX - p.x) * 0.004;
          vel[n.id].vy += (CY - p.y) * 0.004;
        }
      });

      // 4. Integrate & clamp safely within world bounds
      data.nodes.forEach((n) => {
        vel[n.id].vx *= damping;
        vel[n.id].vy *= damping;
        pos[n.id].x = Math.max(125, Math.min(WORLD_W - 125, pos[n.id].x + vel[n.id].vx));
        pos[n.id].y = Math.max(140, Math.min(WORLD_H - 145, pos[n.id].y + vel[n.id].vy));
      });
    }

    return pos;
  }

  /**
   * Quadratic Bézier edge trimmed cleanly to circular avatar borders + midpoint.
   * Adapted from chius-cc/city-social-map (MIT).
   */
  function curvedEdge(x1, y1, r1, x2, y2, r2, offset) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;
    const ctrlX = (x1 + x2) / 2 + nx * offset;
    const ctrlY = (y1 + y2) / 2 + ny * offset;

    const sdx = ctrlX - x1;
    const sdy = ctrlY - y1;
    const sLen = Math.hypot(sdx, sdy) || 1;
    const sx = x1 + (sdx / sLen) * (r1 + 7);
    const sy = y1 + (sdy / sLen) * (r1 + 7);

    const edx = ctrlX - x2;
    const edy = ctrlY - y2;
    const eLen = Math.hypot(edx, edy) || 1;
    const ex = x2 + (edx / eLen) * (r2 + 9);
    const ey = y2 + (edy / eLen) * (r2 + 9);

    return {
      d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
      mx: 0.25 * sx + 0.5 * ctrlX + 0.25 * ex,
      my: 0.25 * sy + 0.5 * ctrlY + 0.25 * ey,
    };
  }

  function applyCamera(smooth = false) {
    if (!worldEl) return;
    worldEl.classList.toggle("is-animating", smooth);
    worldEl.style.transform = `translate3d(${state.cam.x}px, ${state.cam.y}px, 0) scale(${state.cam.scale})`;
    if (zoomReadout) zoomReadout.textContent = `${Math.round(state.cam.scale * 100)}%`;
  }

  function fitView(smooth = false) {
    if (!shell || !state.data) return;
    const rect = shell.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const padX = rect.width < 640 ? 22 : 44;
    const padTop = rect.width < 640 ? 34 : 44;
    const padBottom = rect.width < 640 ? 48 : 58;
    const availW = Math.max(180, rect.width - padX * 2);
    const availH = Math.max(180, rect.height - padTop - padBottom);

    if (state.viewMode === "ego") {
      const spanW = state.showRing2 ? 980 : 680;
      const spanH = state.showRing2 ? 890 : 630;
      const scale = clampScale(Math.min(availW / spanW, availH / spanH, 1.24));
      state.cam = {
        x: rect.width * 0.5 - CX * scale,
        y: padTop + availH * 0.5 - CY * scale,
        scale,
      };
      applyCamera(smooth);
      return;
    }

    // Tightly fit the actual visible graph bounding box (much larger, clearer avatars!)
    const view = computeGraphView();
    if (!view.nodes.length) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    view.nodes.forEach((v) => {
      const off = state.nodeOffsets[v.node.id] || { dx: 0, dy: 0 };
      const x = v.x + off.dx;
      const y = v.y + off.dy;
      const pad = v.r + 48;
      minX = Math.min(minX, x - pad);
      maxX = Math.max(maxX, x + pad);
      minY = Math.min(minY, y - pad - 12);
      maxY = Math.max(maxY, y + pad + 10);
    });
    const boxW = Math.max(420, maxX - minX);
    const boxH = Math.max(320, maxY - minY);
    const boxCX = (minX + maxX) / 2;
    const boxCY = (minY + maxY) / 2;
    const scale = clampScale(Math.min(availW / boxW, availH / boxH, 1.12));
    state.cam = {
      x: rect.width * 0.5 - boxCX * scale,
      y: padTop + availH * 0.5 - boxCY * scale,
      scale,
    };
    applyCamera(smooth);
  }

  function zoomAt(nextScaleRaw, clientX, clientY, smooth = false) {
    if (!shell) return;
    const rect = shell.getBoundingClientRect();
    const nextScale = clampScale(nextScaleRaw);
    const px = clientX !== undefined ? clientX - rect.left : rect.width / 2;
    const py = clientY !== undefined ? clientY - rect.top : rect.height / 2;
    const wx = (px - state.cam.x) / state.cam.scale;
    const wy = (py - state.cam.y) / state.cam.scale;
    state.cam = {
      x: px - wx * nextScale,
      y: py - wy * nextScale,
      scale: nextScale,
    };
    applyCamera(smooth);
  }

  function getActiveEdges() {
    return state.data.edges.filter((e) => !!state.enabledTypes[e.type]);
  }

  function computeGraphView() {
    const d = state.data;
    const nodeMap = Object.fromEntries(d.nodes.map((n) => [n.id, n]));
    const activeEdges = getActiveEdges();
    const degMap = getDegreeMap(d.nodes, activeEdges);

    if (state.viewMode === "ego") {
      const center = nodeMap[state.egoCenterId] || d.nodes[0];
      const directEdges = activeEdges.filter((e) => e.from === center.id || e.to === center.id);
      const neighborIds = [];
      const seen = new Set([center.id]);
      directEdges.forEach((e) => {
        const oid = e.from === center.id ? e.to : e.from;
        const onode = nodeMap[oid];
        if (!onode) return;
        if (!onode.defaultVisible && !state.showMentioned) return;
        if (!seen.has(oid)) {
          seen.add(oid);
          neighborIds.push(oid);
        }
      });

      const n1 = neighborIds.length;
      const r1 = n1 > 8 ? 306 : n1 > 5 ? 276 : 258;
      const r2 = r1 + 154;
      const nodes = [{ node: center, x: CX, y: CY, r: 59, ring: 0, degree: neighborIds.length }];
      const angleMap = {};

      neighborIds.forEach((id, i) => {
        const ang = -Math.PI / 2 + (i / Math.max(1, n1)) * Math.PI * 2;
        angleMap[id] = ang;
        const rad = n1 >= 7 ? r1 + (i % 2 === 0 ? -12 : 16) : r1;
        nodes.push({
          node: nodeMap[id],
          x: CX + Math.cos(ang) * rad,
          y: CY + Math.sin(ang) * rad,
          r: nodeMap[id].avatar ? (n1 > 8 ? 37 : 42) : 31,
          ring: 1,
          degree: degMap[id] || 0,
        });
      });

      // Ring 2 candidates: 2-hop explicit neighbors + same-faction teammates
      const r2Candidates = [];
      const seenR2 = new Set(seen);
      neighborIds.forEach((rid) => {
        activeEdges.forEach((e) => {
          const oid = e.from === rid ? e.to : e.to === rid ? e.from : null;
          if (!oid || seenR2.has(oid)) return;
          const onode = nodeMap[oid];
          if (!onode || (!onode.defaultVisible && !state.showMentioned)) return;
          seenR2.add(oid);
          r2Candidates.push({ id: oid, parentId: rid });
        });
      });
      if ((center.factions || []).length > 0) {
        d.nodes.forEach((n) => {
          if (seenR2.has(n.id) || (!n.defaultVisible && !state.showMentioned)) return;
          if ((n.factions || []).some((f) => center.factions.includes(f))) {
            seenR2.add(n.id);
            r2Candidates.push({ id: n.id, parentId: center.id });
          }
        });
      }

      if (state.showRing2 && r2Candidates.length > 0) {
        r2Candidates.sort((a, b) => (angleMap[a.parentId] ?? -1.5) - (angleMap[b.parentId] ?? -1.5));
        r2Candidates.slice(0, 14).forEach((item, i, arr) => {
          const ang = -Math.PI / 2 + ((i + 0.5) / arr.length) * Math.PI * 2;
          nodes.push({
            node: nodeMap[item.id],
            x: CX + Math.cos(ang) * r2,
            y: CY + Math.sin(ang) * r2,
            r: nodeMap[item.id].avatar ? 32 : 26,
            ring: 2,
            degree: degMap[item.id] || 0,
          });
        });
      }

      const shownIds = new Set(nodes.map((x) => x.node.id));
      const links = activeEdges.filter((e) => shownIds.has(e.from) && shownIds.has(e.to));

      return { nodes, links, r1, r2, r2Count: Math.min(14, r2Candidates.length), degMap };
    }

    // FULL NETWORK MODE
    const visibleNodes = d.nodes.filter((n) => n.defaultVisible || state.showMentioned);
    const visIds = new Set(visibleNodes.map((n) => n.id));
    const links = activeEdges.filter((e) => visIds.has(e.from) && visIds.has(e.to));
    const nodes = visibleNodes.map((node) => {
      const base = state.basePositions[node.id] || { x: CX, y: CY };
      return {
        node,
        x: base.x,
        y: base.y,
        r: getFullRadius(node, degMap[node.id] || 0),
        ring: 1,
        degree: degMap[node.id] || 0,
      };
    });

    return { nodes, links, r1: 232, r2: 384, r2Count: 0, degMap };
  }

  function render() {
    if (!state.data) return;
    const d = state.data;
    const orgMap = Object.fromEntries(d.organizations.map((o) => [o.id, o]));
    const typeMap = Object.fromEntries(d.relationTypes.map((r) => [r.id, r]));
    const view = computeGraphView();

    // Apply per-node drag offsets
    const livePos = {};
    view.nodes.forEach((item) => {
      const off = state.nodeOffsets[item.node.id] || { dx: 0, dy: 0 };
      livePos[item.node.id] = {
        ...item,
        x: item.x + off.dx,
        y: item.y + off.dy,
      };
    });

    // Spotlight computation (Hover > Selected Edge > Selected Char > Org Filter)
    let spotActive = false;
    const spotNodes = new Set();
    const spotEdges = new Set();
    const orgFilterActive = state.orgFilter !== "all";

    if (state.viewMode === "full" && orgFilterActive) {
      spotActive = true;
      view.nodes.forEach((v) => {
        if ((v.node.factions || []).includes(state.orgFilter)) spotNodes.add(v.node.id);
      });
      view.links.forEach((e) => {
        if (spotNodes.has(e.from) && spotNodes.has(e.to)) spotEdges.add(e.id);
      });
    } else if (state.hoveredEdgeId || state.selectedEdgeId) {
      const eid = state.hoveredEdgeId || state.selectedEdgeId;
      const lk = view.links.find((e) => e.id === eid);
      if (lk) {
        spotActive = true;
        spotNodes.add(lk.from);
        spotNodes.add(lk.to);
        spotEdges.add(lk.id);
      }
    } else if (state.hoveredId || state.selectedId) {
      const fid = state.hoveredId || state.selectedId;
      if (livePos[fid]) {
        spotActive = true;
        spotNodes.add(fid);
        view.links.forEach((e) => {
          if (e.from === fid || e.to === fid) {
            spotEdges.add(e.id);
            spotNodes.add(e.from);
            spotNodes.add(e.to);
          }
        });
      }
    }

    // Empty state if org filter matches 0 nodes (e.g. Cat Express / EonBug)
    if (emptyState) {
      const noMatches = state.viewMode === "full" && orgFilterActive && spotNodes.size === 0;
      emptyState.hidden = !noMatches;
      if (emptyTitle) emptyTitle.textContent = t.emptyTitle;
      if (emptyDesc) emptyDesc.textContent = t.emptyDesc;
      if (emptyReset) emptyReset.textContent = t.resetFilters;
    }

    // Update top stats & buttons
    if (statsStrip) {
      const activeOrgs = new Set();
      view.nodes.forEach((v) => (v.node.factions || []).forEach((f) => activeOrgs.add(f)));
      statsStrip.innerHTML = t
        .stats(view.nodes.length, view.links.length, activeOrgs.size)
        .map(([n, l]) => `<span class="rg-stat-pill"><strong>${n}</strong><span>${esc(l)}</span></span>`)
        .join("");
    }

    document.querySelectorAll("[data-view-mode]").forEach((b) => {
      const active = b.getAttribute("data-view-mode") === state.viewMode;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });

    if (ring2Btn) {
      ring2Btn.hidden = !(state.viewMode === "ego" && view.r2Count > 0);
      ring2Btn.classList.toggle("is-on", state.showRing2);
      ring2Btn.textContent = t.ring2Btn(view.r2Count, state.showRing2);
    }

    if (mentionedBtn) {
      const hiddenCnt = d.nodes.filter((n) => !n.defaultVisible).length;
      mentionedBtn.classList.toggle("is-on", state.showMentioned);
      mentionedBtn.setAttribute("aria-pressed", String(state.showMentioned));
      mentionedBtn.textContent = t.mentionedBtn(state.showMentioned, hiddenCnt);
    }

    if (resetNodesBtn) {
      resetNodesBtn.hidden = Object.keys(state.nodeOffsets).length === 0;
      resetNodesBtn.textContent = t.resetNodes;
    }

    if (backBtn) {
      backBtn.hidden = state.viewMode !== "ego";
      backBtn.textContent = t.backOverview;
    }

    if (egoBanner) {
      egoBanner.hidden = state.viewMode !== "ego";
      const cNode = d.nodes.find((n) => n.id === state.egoCenterId);
      if (cNode) {
        const deg = view.links.filter((e) => e.from === cNode.id || e.to === cNode.id).length;
        egoBanner.textContent = t.egoBanner(pick(cNode.names), deg);
      }
    }

    if (tipEl) tipEl.textContent = state.viewMode === "ego" ? t.tipEgo : t.tipFull;

    // Clear SVG & HTML layers
    svgElLayer.innerHTML = "";
    nodesLayer.innerHTML = "";

    // Marker defs per relation type (normal + highlighted, userSpaceOnUse for crisp proportional arrows)
    const defs = svgEl("defs");
    d.relationTypes.forEach((rt) => {
      const mk = svgEl("marker", {
        id: `rg-arr-${rt.id}`,
        viewBox: "0 0 12 12",
        refX: "9.8",
        refY: "6",
        markerUnits: "userSpaceOnUse",
        markerWidth: "11",
        markerHeight: "11",
        orient: "auto-start-reverse",
      });
      mk.appendChild(svgEl("path", { d: "M 1 1.4 L 10.6 6 L 1 10.6 Z", fill: rt.color, "fill-opacity": "0.82" }));
      defs.appendChild(mk);

      const mkHi = svgEl("marker", {
        id: `rg-arr-${rt.id}-hi`,
        viewBox: "0 0 12 12",
        refX: "9.6",
        refY: "6",
        markerUnits: "userSpaceOnUse",
        markerWidth: "15",
        markerHeight: "15",
        orient: "auto-start-reverse",
      });
      mkHi.appendChild(svgEl("path", { d: "M 1 1.2 L 10.8 6 L 1 10.8 Z", fill: rt.color, "fill-opacity": "1" }));
      defs.appendChild(mkHi);
    });
    svgElLayer.appendChild(defs);

    // LAYER 1: Faction cluster bubbles (Full Network) OR Radar guides (Ego)
    if (state.viewMode === "ego") {
      const g = svgEl("g", { "pointer-events": "none" });
      g.appendChild(
        svgEl("circle", {
          cx: CX,
          cy: CY,
          r: view.r1,
          fill: "rgba(18, 26, 48, 0.36)",
          stroke: "rgba(196, 214, 255, 0.24)",
          "stroke-width": 1.8,
          "stroke-dasharray": "7 8",
        })
      );
      if (state.showRing2 && view.r2Count > 0) {
        g.appendChild(
          svgEl("circle", {
            cx: CX,
            cy: CY,
            r: view.r2,
            fill: "none",
            stroke: "rgba(167, 153, 201, 0.24)",
            "stroke-width": 1.6,
            "stroke-dasharray": "5 9",
          })
        );
      }
      g.appendChild(
        svgEl("circle", {
          cx: CX,
          cy: CY,
          r: 120,
          fill: "none",
          stroke: "rgba(216, 184, 121, 0.26)",
          "stroke-width": 1.4,
          "stroke-dasharray": "3 7",
        })
      );
      g.appendChild(svgEl("line", { x1: CX - view.r1 - 40, y1: CY, x2: CX + view.r1 + 40, y2: CY, stroke: "rgba(180,204,255,0.1)", "stroke-width": 1.2 }));
      g.appendChild(svgEl("line", { x1: CX, y1: CY - view.r1 - 40, x2: CX, y2: CY + view.r1 + 40, stroke: "rgba(180,204,255,0.1)", "stroke-width": 1.2 }));
      svgElLayer.appendChild(g);
    } else {
      const cloudsG = svgEl("g");
      d.organizations.forEach((org) => {
        const members = view.nodes
          .filter((v) => (v.node.factions || [])[0] === org.id)
          .map((v) => livePos[v.node.id]);
        if (members.length === 0) return;
        const avgX = members.reduce((s, m) => s + m.x, 0) / members.length;
        const avgY = members.reduce((s, m) => s + m.y, 0) / members.length;
        const rad = Math.max(96, ...members.map((m) => Math.hypot(m.x - avgX, m.y - avgY) + m.r + 36));
        const isDim = orgFilterActive && state.orgFilter !== org.id;

        const c = svgEl("circle", {
          cx: avgX.toFixed(1),
          cy: avgY.toFixed(1),
          r: rad.toFixed(1),
          fill: org.fill,
          stroke: org.color,
          "stroke-opacity": state.orgFilter === org.id ? 0.85 : 0.44,
          "stroke-width": state.orgFilter === org.id ? 2.4 : 1.5,
          "stroke-dasharray": "7 6",
          class: `rg-faction-cloud${isDim ? " is-dimmed" : ""}`,
        });
        c.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (state.panMoved) return;
          state.orgFilter = state.orgFilter === org.id ? "all" : org.id;
          if (orgDdApi) orgDdApi.setValue(state.orgFilter);
          render();
        });
        cloudsG.appendChild(c);

        const lbl = pick(org.shortNames || org.names);
        const pw = Math.max(76, lbl.length * (LOCALE === "en" ? 8.2 : 11.5) + 26);
        const lg = svgEl("g", {
          transform: `translate(${avgX.toFixed(1)}, ${(avgY - rad + 4).toFixed(1)})`,
          class: `rg-faction-label${isDim ? " is-dimmed" : ""}`,
        });
        lg.appendChild(svgEl("rect", { x: -pw / 2, y: -12, width: pw, height: 24, rx: 12, fill: "rgba(13,18,34,0.92)", stroke: org.color, "stroke-width": 1.3 }));
        const lt = svgEl("text", { x: 0, y: 4, "text-anchor": "middle", "font-size": 11.5, "font-weight": 700, fill: org.color });
        lt.textContent = lbl;
        lg.appendChild(lt);
        lg.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (state.panMoved) return;
          state.orgFilter = state.orgFilter === org.id ? "all" : org.id;
          if (orgDdApi) orgDdApi.setValue(state.orgFilter);
          render();
        });
        cloudsG.appendChild(lg);
      });
      svgElLayer.appendChild(cloudsG);
    }

    // LAYER 2: Curved quadratic Bézier links trimmed to avatar boundaries
    const linksG = svgEl("g");
    const labelsG = svgEl("g");

    view.links.forEach((lk, idx) => {
      const pA = livePos[lk.from];
      const pB = livePos[lk.to];
      if (!pA || !pB) return;
      const rt = typeMap[lk.type] || { color: "#d8b879", dashed: false };
      const isHi = spotEdges.has(lk.id);
      const isDim = spotActive && !isHi;
      const isSecondary = state.viewMode === "ego" && pA.ring !== 0 && pB.ring !== 0;

      const offset = (idx % 2 === 0 ? 1 : -1) * (state.viewMode === "ego" ? 20 : 22);
      const geom = curvedEdge(pA.x, pA.y, pA.r, pB.x, pB.y, pB.r, offset);

      const isBidirectional = lk.bidirectional === true || lk.direction === "bidirectional";
      const isDirected = !isBidirectional && !!lk.directed;
      const dirMode = isBidirectional ? "bi" : isDirected ? "uni" : "none";

      const g = svgEl("g", {
        class: `rg-edge-group${isHi ? " is-highlighted" : ""}${isDim ? " is-dimmed" : ""}`,
        "data-edge-id": lk.id,
        "data-from": lk.from,
        "data-to": lk.to,
        "data-type": lk.type,
        "data-dir": dirMode,
      });
      const sw = isHi ? 4.2 : isSecondary ? 1.8 : state.viewMode === "ego" ? 3.1 : 2.1;
      const baseOp = isHi ? 1 : isSecondary ? 0.4 : state.viewMode === "ego" ? 0.68 : 0.46;
      const lineAttrs = {
        d: geom.d,
        stroke: rt.color,
        "stroke-width": sw,
        "stroke-opacity": baseOp,
        class: "rg-edge-line",
      };
      if (rt.dashed) lineAttrs["stroke-dasharray"] = "7 6";
      const markerSuffix = isHi ? "-hi" : "";
      if (isBidirectional) {
        lineAttrs["marker-start"] = `url(#rg-arr-${lk.type}${markerSuffix})`;
        lineAttrs["marker-end"] = `url(#rg-arr-${lk.type}${markerSuffix})`;
      } else if (isDirected) {
        lineAttrs["marker-end"] = `url(#rg-arr-${lk.type}${markerSuffix})`;
      }
      g.appendChild(svgEl("path", lineAttrs));

      g.appendChild(svgEl("path", { d: geom.d, class: "rg-edge-flow" }));

      const hit = svgEl("path", { d: geom.d, class: "rg-edge-hit" });
      hit.addEventListener("mouseenter", () => {
        if (state.suppressHoverUntilMove) return;
        if (!state.selectedId && !state.selectedEdgeId) {
          state.hoveredEdgeId = lk.id;
          applySpotlightInPlace();
        }
      });
      hit.addEventListener("mouseleave", () => {
        if (state.hoveredEdgeId === lk.id) {
          state.hoveredEdgeId = null;
          applySpotlightInPlace();
        }
      });
      hit.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (state.panMoved) return;
        state.selectedEdgeId = lk.id;
        renderEdgeBubble(lk);
        render();
      });
      g.appendChild(hit);
      linksG.appendChild(g);

      // Show pill labels cleanly in Ego Radar OR when spotlighting a single node/edge (not whole org clusters)
      const isClusterOnly = state.viewMode === "full" && orgFilterActive && !state.hoveredEdgeId && !state.selectedEdgeId && !state.hoveredId && !state.selectedId;
      const showLbl = (state.viewMode === "ego" && !isSecondary) || (isHi && !isClusterOnly);
      if (showLbl && lk.labels) {
        const text = pick(lk.labels);
        const lw = Math.max(58, text.length * (LOCALE === "en" ? 7.6 : 11) + 22);
        const lg = svgEl("g", {
          transform: `translate(${geom.mx.toFixed(1)}, ${geom.my.toFixed(1)})`,
          class: `rg-edge-label${isDim ? " is-dimmed" : ""}`,
        });
        lg.appendChild(svgEl("rect", { x: -lw / 2, y: -11, width: lw, height: 22, rx: 11, fill: isHi ? "#101628" : "rgba(15,22,40,0.9)", stroke: rt.color, "stroke-width": isHi ? 1.8 : 1.2 }));
        const lt = svgEl("text", { x: 0, y: 3.8, "text-anchor": "middle", "font-size": 10.5, "font-weight": 700, fill: isHi ? "#fff2cf" : rt.color });
        lt.textContent = text;
        lg.appendChild(lt);
        lg.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (state.panMoved) return;
          state.selectedEdgeId = lk.id;
          renderEdgeBubble(lk);
          render();
        });
        labelsG.appendChild(lg);
      }
    });
    svgElLayer.appendChild(linksG);
    svgElLayer.appendChild(labelsG);

    // LAYER 3: HTML Circular Portrait Nodes (crisp top-aligned head crops!)
    view.nodes.forEach((item) => {
      const n = item.node;
      const p = livePos[n.id];
      const isCenter = state.viewMode === "ego" && item.ring === 0;
      const isSel = state.selectedId === n.id;
      const isDim = spotActive && !spotNodes.has(n.id);

      const f0 = (n.factions || [])[0] ? orgMap[n.factions[0]] : null;
      const f1 = (n.factions || [])[1] ? orgMap[n.factions[1]] : null;
      const ringA = f0?.color || "#72b6ea";
      const ringB = f1?.color || null;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.style.left = `${p.x.toFixed(1)}px`;
      btn.style.top = `${p.y.toFixed(1)}px`;
      btn.setAttribute("data-node-id", n.id);
      btn.setAttribute("aria-label", `${pick(n.fullNames || n.names)} — ${pick(n.roles)}`);

      if (n.avatar) {
        const dPx = item.r * 2;
        btn.className = `rg-node${isCenter ? " is-center" : ""}${isSel ? " is-selected" : ""}${isDim ? " is-dimmed" : ""}`;
        btn.style.setProperty("--node-d", `${dPx}px`);
        btn.style.setProperty("--ring-a", ringA);
        btn.style.setProperty("--ring-glow", hexToRgba(ringA, 0.34));
        if (ringB) btn.style.setProperty("--ring-b", ringB);

        btn.innerHTML =
          `<span class="rg-avatar-wrap">` +
            (isCenter ? `<span class="rg-ego-halo" aria-hidden="true"></span>` : "") +
            `<span class="rg-avatar-ring"><img src="${esc(n.avatar)}" alt="${esc(pick(n.names))}" style="object-position:${esc(n.crop || "50% 18%")};" draggable="false"></span>` +
            (ringB && !isCenter ? `<span class="rg-dual-ring" aria-hidden="true"></span>` : "") +
            (state.viewMode === "full" && item.degree >= 3 ? `<span class="rg-degree-badge" title="${item.degree}">${item.degree}</span>` : "") +
          `</span>` +
          `<span class="rg-nameplate">${esc(pick(n.names))}</span>`;
      } else {
        const tag = n.kind === "unnamed" ? t.unnamedTag : t.mentionedTag;
        btn.className = `rg-node is-pill${isSel ? " is-selected" : ""}${isDim ? " is-dimmed" : ""}`;
        btn.style.setProperty("--ring-a", ringA);
        btn.innerHTML = `<span class="rg-pill-dot"></span><span class="rg-pill-name">${esc(pick(n.names))}</span><span class="rg-pill-tag">${esc(tag)}</span>`;
      }

      bindNodePointer(btn, n);
      nodesLayer.appendChild(btn);
    });
  }

  function renderEdgeBubble(edge) {
    if (!edgeBubble) return;
    if (!edge) {
      edgeBubble.hidden = true;
      return;
    }
    const d = state.data;
    const nA = d.nodes.find((n) => n.id === edge.from);
    const nB = d.nodes.find((n) => n.id === edge.to);
    const rt = d.relationTypes.find((r) => r.id === edge.type);
    const urls = edge.sourceUrls || {};
    const urlHtml = Object.keys(urls)
      .map((k) => `<a class="rg-src-link" href="${esc(urls[k])}" target="_blank" rel="noopener noreferrer">${esc(t.sourceLabel)} (${esc(k.toUpperCase())}) ↗</a>`)
      .join("");

    edgeBubble.innerHTML =
      `<div class="rg-bubble-top">` +
        `<div class="rg-bubble-pair">` +
          (nA?.avatar ? `<img src="${esc(nA.avatar)}" alt="">` : "") +
          `<span>${esc(pick(nA?.names))}</span>` +
          `<span style="color:${esc(rt?.color || "#d8b879")};">${(edge.bidirectional === true || edge.direction === "bidirectional") ? "↔" : edge.directed ? "→" : "—"}</span>` +
          (nB?.avatar ? `<img src="${esc(nB.avatar)}" alt="">` : "") +
          `<span>${esc(pick(nB?.names))}</span>` +
          `<span class="rg-tier-badge is-${esc(edge.type)}">${esc(pick(edge.labels))}</span>` +
        `</div>` +
        `<button type="button" class="rg-close-btn" id="rg-bubble-close" aria-label="${esc(t.close)}" style="min-width:28px;height:28px;font-size:15px;">×</button>` +
      `</div>` +
      `<p class="rg-bubble-note">${esc(pick(edge.notes))}</p>` +
      `<div class="rg-bubble-meta"><span class="rg-tier-badge is-${esc(edge.evidenceTier)}">${esc(t.tierLabels[edge.evidenceTier] || edge.evidenceTier)}</span>${urlHtml || `<span class="rg-muted">${esc(t.noUrlNote)}</span>`}</div>`;

    edgeBubble.hidden = false;
    document.getElementById("rg-bubble-close")?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      state.selectedEdgeId = null;
      edgeBubble.hidden = true;
      render();
    });
  }

  function openProfileCard(nodeId) {
    if (!profBackdrop || !profBody || !profKicker) return;
    const d = state.data;
    const n = d.nodes.find((x) => x.id === nodeId);
    if (!n) return;
    const orgMap = Object.fromEntries(d.organizations.map((o) => [o.id, o]));
    const nodeMap = Object.fromEntries(d.nodes.map((x) => [x.id, x]));

    state.selectedId = nodeId;
    state.selectedEdgeId = null;
    if (edgeBubble) edgeBubble.hidden = true;
    render();

    profKicker.textContent = t.profileKicker;
    const avHtml = n.avatar
      ? `<div class="rg-prof-avatar"><img src="${esc(n.avatar)}" alt="${esc(pick(n.names))}" style="object-position:${esc(n.crop || "50% 18%")};"></div>`
      : `<div class="rg-prof-initial">${esc(pick(n.names).slice(0, 2))}</div>`;

    const fullName = pick(n.fullNames || n.names);
    const enName = n.fullNames?.en || n.names?.en || "";
    let html = `<div class="rg-prof-top">${avHtml}<div><div class="rg-prof-name" id="rg-profile-name">${esc(fullName)}</div>` +
      (enName && enName !== fullName ? `<div class="rg-prof-en">${esc(enName)}</div>` : "") +
      `<div class="rg-prof-role">${esc(pick(n.roles))}</div></div></div>`;

    html += `<div class="rg-btn-row">`;
    html += `<button type="button" class="rg-btn-gold" id="rg-open-ego-btn">${esc(t.openEgo)}</button>`;
    if (n.hasProfile && n.profileUrls) {
      html += `<a class="rg-btn-ghost" href="${esc(pick(n.profileUrls))}">${esc(t.viewWiki)}</a>`;
    }
    html += `</div>`;

    // Organizations
    html += `<div class="rg-prof-sec"><h3>${esc(t.orgsTitle)}</h3>`;
    if ((n.factions || []).length) {
      html += `<div class="rg-chips">`;
      n.factions.forEach((oid) => {
        const o = orgMap[oid];
        if (!o) return;
        html += `<button type="button" class="rg-org-chip" data-filter-org="${esc(o.id)}" style="--chip-c:${esc(o.color)};"><span class="dot"></span>${esc(pick(o.names))}</button>`;
      });
      html += `</div>`;
    } else {
      html += `<p class="rg-muted">${esc(t.orgsNone)}</p>`;
    }
    html += `</div>`;

    // Connected characters (no source links or source placeholder text shown inside profile card)
    const rels = d.edges.filter((e) => e.from === n.id || e.to === n.id);
    html += `<div class="rg-prof-sec"><h3>${esc(t.relationsTitle(rels.length))}</h3>`;
    if (rels.length) {
      rels.forEach((e) => {
        const oid = e.from === n.id ? e.to : e.from;
        const other = nodeMap[oid];
        if (!other) return;
        html += `<div class="rg-rel-item">` +
          (other.avatar ? `<img src="${esc(other.avatar)}" alt="${esc(pick(other.names))}">` : `<div class="rg-rel-item-init">${esc(pick(other.names).slice(0, 2))}</div>`) +
          `<div class="rg-rel-body">` +
            `<button type="button" class="rg-rel-title-btn" data-jump-node="${esc(other.id)}">${esc(pick(other.fullNames || other.names))}</button> ` +
            `<span class="rg-tier-badge is-${esc(e.type)}">${esc(pick(e.labels))}</span>` +
            `<div class="rg-rel-note">${esc(pick(e.notes))}</div>` +
          `</div></div>`;
      });
    } else {
      html += `<p class="rg-muted">${esc(t.relationsNone)}</p>`;
    }
    html += `</div>`;

    profBody.innerHTML = html;
    profBackdrop.hidden = false;

    document.getElementById("rg-open-ego-btn")?.addEventListener("click", () => {
      state.egoCenterId = n.id;
      state.viewMode = "ego";
      state.nodeOffsets = {};
      state.orgFilter = "all";
      if (orgDdApi) orgDdApi.setValue("all");
      closeProfileCard(false);
      render();
      fitView(true);
    });

    profBody.querySelectorAll("[data-filter-org]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.orgFilter = btn.getAttribute("data-filter-org");
        state.viewMode = "full";
        if (orgSelect) orgSelect.value = state.orgFilter;
        closeProfileCard(false);
        render();
        fitView(true);
      });
    });

    profBody.querySelectorAll("[data-jump-node]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-jump-node");
        const target = d.nodes.find((x) => x.id === targetId);
        if (target && !target.defaultVisible && !state.showMentioned) {
          state.showMentioned = true;
        }
        openProfileCard(targetId);
      });
    });

    announce(fullName);
  }

  function closeProfileCard(clearSpot = true) {
    if (profBackdrop) profBackdrop.hidden = true;
    if (clearSpot) {
      state.selectedId = null;
      state.hoveredId = null;
      render();
    }
  }

  /** Lightweight in-place hover spotlight (never tears down DOM nodes before click!) */
  function applySpotlightInPlace() {
    if (!state.data) return;
    const orgFilterActive = state.orgFilter !== "all";
    if (state.viewMode === "full" && orgFilterActive) return;

    const spotNodes = new Set();
    const spotEdges = new Set();
    let active = false;

    const edgeEls = svgElLayer.querySelectorAll(".rg-edge-group");
    if (state.hoveredEdgeId || state.selectedEdgeId) {
      const eid = state.hoveredEdgeId || state.selectedEdgeId;
      edgeEls.forEach((el) => {
        if (el.getAttribute("data-edge-id") === eid) {
          active = true;
          spotEdges.add(eid);
          spotNodes.add(el.getAttribute("data-from"));
          spotNodes.add(el.getAttribute("data-to"));
        }
      });
    } else if (state.hoveredId || state.selectedId) {
      const fid = state.hoveredId || state.selectedId;
      active = true;
      spotNodes.add(fid);
      edgeEls.forEach((el) => {
        const fr = el.getAttribute("data-from");
        const to = el.getAttribute("data-to");
        if (fr === fid || to === fid) {
          spotEdges.add(el.getAttribute("data-edge-id"));
          spotNodes.add(fr);
          spotNodes.add(to);
        }
      });
    }

    nodesLayer.querySelectorAll(".rg-node").forEach((el) => {
      const nid = el.getAttribute("data-node-id");
      el.classList.toggle("is-dimmed", active && !spotNodes.has(nid));
    });
    edgeEls.forEach((el) => {
      const eid = el.getAttribute("data-edge-id");
      const hi = active && spotEdges.has(eid);
      el.classList.toggle("is-highlighted", hi);
      el.classList.toggle("is-dimmed", active && !spotEdges.has(eid));
      const line = el.querySelector(".rg-edge-line");
      if (line) {
        const type = el.getAttribute("data-type");
        const dir = el.getAttribute("data-dir");
        const suffix = hi ? "-hi" : "";
        if (dir === "bi") {
          line.setAttribute("marker-start", `url(#rg-arr-${type}${suffix})`);
          line.setAttribute("marker-end", `url(#rg-arr-${type}${suffix})`);
        } else if (dir === "uni") {
          line.setAttribute("marker-end", `url(#rg-arr-${type}${suffix})`);
        }
      }
    });
  }

  // Node dragging + click detection (threshold 5px, adapted from city-social-map)
  function bindNodePointer(btn, node) {
    btn.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.stopPropagation();
      const startX = e.clientX;
      const startY = e.clientY;
      const orig = state.nodeOffsets[node.id] || { dx: 0, dy: 0 };
      let moved = false;
      state.nodeMoved = false;

      btn.setPointerCapture(e.pointerId);
      btn.classList.add("is-dragging");

      const onMove = (mv) => {
        const dxS = mv.clientX - startX;
        const dyS = mv.clientY - startY;
        if (Math.hypot(dxS, dyS) > 5) moved = true;
        if (moved) {
          state.nodeMoved = true;
          state.nodeOffsets[node.id] = {
            dx: orig.dx + dxS / state.cam.scale,
            dy: orig.dy + dyS / state.cam.scale,
          };
          render();
        }
      };

      const onUp = () => {
        btn.classList.remove("is-dragging");
        btn.removeEventListener("pointermove", onMove);
        btn.removeEventListener("pointerup", onUp);
        btn.removeEventListener("pointercancel", onUp);
        setTimeout(() => (state.nodeMoved = false), 40);
      };

      btn.addEventListener("pointermove", onMove);
      btn.addEventListener("pointerup", onUp);
      btn.addEventListener("pointercancel", onUp);
    });

    btn.addEventListener("mouseenter", () => {
      if (state.suppressHoverUntilMove) return;
      if (state.viewMode === "full" && !state.selectedId && !state.selectedEdgeId) {
        state.hoveredId = node.id;
        applySpotlightInPlace();
      }
    });
    btn.addEventListener("mouseleave", () => {
      if (state.hoveredId === node.id) {
        state.hoveredId = null;
        applySpotlightInPlace();
      }
    });

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.nodeMoved || state.panMoved) return;
      openProfileCard(node.id);
    });

    btn.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      state.egoCenterId = node.id;
      state.viewMode = "ego";
      state.nodeOffsets = {};
      closeProfileCard(false);
      render();
      fitView(true);
    });
  }

  // Canvas pan, click-blank-to-clear, wheel zoom, and 2-finger pinch zoom
  function bindCanvasGestures() {
    if (!shell) return;
    const ptrs = new Map();
    let lastDist = null;
    let startDown = null;

    shell.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".rg-node, .rg-edge-hit, .rg-edge-label, .rg-faction-cloud, .rg-faction-label, .rg-edge-bubble, .rg-float-back, .rg-empty-state, button, a")) return;
      shell.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) {
        state.panMoved = false;
        startDown = { x: e.clientX, y: e.clientY };
        shell.classList.add("is-dragging");
      }
      if (ptrs.size === 2) {
        const [a, b] = Array.from(ptrs.values());
        lastDist = Math.hypot(a.x - b.x, a.y - b.y);
      }
    });

    shell.addEventListener("pointermove", (e) => {
      if (!ptrs.has(e.pointerId)) return;
      const prev = ptrs.get(e.pointerId);
      const cur = { x: e.clientX, y: e.clientY };
      ptrs.set(e.pointerId, cur);

      if (ptrs.size === 1) {
        const dx = cur.x - prev.x;
        const dy = cur.y - prev.y;
        if (startDown && Math.hypot(cur.x - startDown.x, cur.y - startDown.y) > 5) state.panMoved = true;
        state.cam.x += dx;
        state.cam.y += dy;
        applyCamera(false);
      } else if (ptrs.size === 2) {
        const [a, b] = Array.from(ptrs.values());
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (lastDist && dist > 10) {
          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;
          zoomAt(state.cam.scale * (dist / lastDist), midX, midY, false);
          state.panMoved = true;
        }
        lastDist = dist;
      }
    });

    const onEnd = (e) => {
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) lastDist = null;
      if (ptrs.size === 0) {
        shell.classList.remove("is-dragging");
        if (!state.panMoved && !e.target.closest(".rg-node, .rg-edge-hit, .rg-edge-label, .rg-faction-cloud, .rg-faction-label, .rg-edge-bubble, .rg-float-back, .rg-empty-state, button, a")) {
          state.selectedId = null;
          state.selectedEdgeId = null;
          if (edgeBubble) edgeBubble.hidden = true;
          render();
        }
        setTimeout(() => (state.panMoved = false), 40);
      }
    };
    shell.addEventListener("pointerup", onEnd);
    shell.addEventListener("pointercancel", onEnd);

    shell.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = Math.exp(-e.deltaY * 0.0018);
        zoomAt(state.cam.scale * factor, e.clientX, e.clientY, false);
      },
      { passive: false }
    );
  }

  let syncRelFilterUI = () => {};
  let fitRaf = null;

  /** Unified idempotent full state reset (safe for rapid repeated clicks). */
  function resetGraphState() {
    if (!state.data) return;

    // 1. Cancel any queued camera animation frame
    if (fitRaf !== null) {
      cancelAnimationFrame(fitRaf);
      fitRaf = null;
    }

    // 2. Clear selection, spotlight, hover, drag & pan flags
    state.selectedId = null;
    state.selectedEdgeId = null;
    state.hoveredId = null;
    state.hoveredEdgeId = null;
    state.suppressHoverUntilMove = true;
    state.nodeOffsets = {};
    state.nodeMoved = false;
    state.panMoved = false;

    // 3. Clear filters & restore defaults
    state.orgFilter = "all";
    state.showMentioned = false;
    state.showRing2 = false;
    state.viewMode = "full";
    state.egoCenterId = "captain";
    state.data.relationTypes.forEach((rt) => {
      state.enabledTypes[rt.id] = !!rt.defaultOn;
    });

    // 4. Sync toolbar controls & close overlays/popovers
    if (orgDdApi) { orgDdApi.setValue("all"); orgDdApi.close(false); }
    if (charDdApi) { charDdApi.setValue(""); charDdApi.close(false); }
    if (relPopover) relPopover.hidden = true;
    relFilterBtn?.setAttribute("aria-expanded", "false");
    if (profBackdrop) profBackdrop.hidden = true;
    if (edgeBubble) edgeBubble.hidden = true;
    shell?.classList.remove("is-dragging");
    document.querySelectorAll(".rg-node.is-dragging").forEach((el) => el.classList.remove("is-dragging"));

    // 5. Re-render full network & smoothly restore default viewport
    syncRelFilterUI();
    render();
    fitRaf = requestAnimationFrame(() => {
      fitRaf = null;
      fitView(false);
    });
    announce(t.resetFilters);
  }

  function createCustomDropdown(dd, items, initialVal, onSelect) {
    if (!dd.root || !dd.trigger || !dd.valueEl || !dd.menu) return null;
    let current = initialVal;
    let activeIdx = -1;

    function close(restoreFocus = false) {
      if (dd.menu.hidden) return;
      dd.menu.hidden = true;
      dd.root.classList.remove("is-open");
      dd.trigger.setAttribute("aria-expanded", "false");
      activeIdx = -1;
      if (restoreFocus) dd.trigger.focus();
    }

    function updateTrigger() {
      const found = items.find((it) => it.value === current) || items[0];
      if (!found) return;
      const lead = found.dot
        ? `<span class="rg-dd-dot" style="--dot-c:${esc(found.dot)};"></span>`
        : found.avatar
        ? `<img class="rg-dd-avatar" src="${esc(found.avatar)}" alt="" style="object-position:${esc(found.crop || "50% 18%")};">`
        : "";
      dd.valueEl.innerHTML = `${lead}<span class="rg-dd-value-text">${esc(found.label)}</span>`;
    }

    function renderMenu() {
      dd.menu.innerHTML = items
        .map((it, i) => {
          const sel = it.value === current && it.value !== "";
          const lead = it.dot
            ? `<span class="rg-dd-dot" style="--dot-c:${esc(it.dot)};"></span>`
            : it.avatar
            ? `<img class="rg-dd-avatar" src="${esc(it.avatar)}" alt="" style="object-position:${esc(it.crop || "50% 18%")};">`
            : `<span class="rg-dd-dot" style="--dot-c:rgba(150,170,220,0.4);"></span>`;
          const count = it.count !== undefined ? `<span class="rg-dd-count">${it.count}</span>` : "";
          const check = sel ? `<span class="rg-dd-check" aria-hidden="true">✓</span>` : "";
          return `<li role="none"><button type="button" class="rg-dd-option${sel ? " is-selected" : ""}${i === activeIdx ? " is-active-key" : ""}" role="option" aria-selected="${sel}" data-dd-idx="${i}" data-value="${esc(it.value)}">${lead}<span class="rg-dd-label">${esc(it.label)}</span>${count}${check}</button></li>`;
        })
        .join("");

      dd.menu.querySelectorAll("[data-dd-idx]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const idx = Number(btn.getAttribute("data-dd-idx"));
          const chosen = items[idx];
          if (!chosen) return;
          current = chosen.value;
          updateTrigger();
          renderMenu();
          close(true);
          onSelect(chosen.value);
        });
        btn.addEventListener("mouseenter", () => {
          activeIdx = Number(btn.getAttribute("data-dd-idx"));
          dd.menu.querySelectorAll(".rg-dd-option").forEach((el, k) => el.classList.toggle("is-active-key", k === activeIdx));
        });
      });
    }

    function open() {
      // Close other dropdowns and rel popover first
      [orgDdApi, charDdApi].forEach((api) => api && api.close(false));
      if (relPopover && !relPopover.hidden) {
        relPopover.hidden = true;
        relFilterBtn?.setAttribute("aria-expanded", "false");
      }
      activeIdx = Math.max(0, items.findIndex((it) => it.value === current));
      renderMenu();
      dd.menu.hidden = false;
      dd.root.classList.add("is-open");
      dd.trigger.setAttribute("aria-expanded", "true");
      const activeEl = dd.menu.querySelector(`[data-dd-idx="${activeIdx}"]`);
      activeEl?.scrollIntoView({ block: "nearest" });
    }

    function moveActive(delta) {
      if (dd.menu.hidden) {
        open();
        return;
      }
      activeIdx = (activeIdx + delta + items.length) % items.length;
      dd.menu.querySelectorAll(".rg-dd-option").forEach((el, k) => {
        const hit = k === activeIdx;
        el.classList.toggle("is-active-key", hit);
        if (hit) el.scrollIntoView({ block: "nearest" });
      });
    }

    dd.trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (dd.menu.hidden) open();
      else close(false);
    });

    dd.root.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!dd.menu.hidden) {
          e.preventDefault();
          e.stopPropagation();
          close(true);
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        moveActive(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        moveActive(-1);
      } else if (e.key === "Home" && !dd.menu.hidden) {
        e.preventDefault();
        activeIdx = 0;
        dd.menu.querySelectorAll(".rg-dd-option").forEach((el, k) => el.classList.toggle("is-active-key", k === 0));
      } else if (e.key === "End" && !dd.menu.hidden) {
        e.preventDefault();
        activeIdx = items.length - 1;
        dd.menu.querySelectorAll(".rg-dd-option").forEach((el, k) => el.classList.toggle("is-active-key", k === activeIdx));
      } else if ((e.key === "Enter" || e.key === " ") && !dd.menu.hidden) {
        e.preventDefault();
        const chosen = items[activeIdx];
        if (chosen) {
          current = chosen.value;
          updateTrigger();
          renderMenu();
          close(true);
          onSelect(chosen.value);
        }
      }
    });

    document.addEventListener("click", (e) => {
      if (!dd.menu.hidden && !dd.root.contains(e.target)) close(false);
    });

    updateTrigger();
    renderMenu();
    return {
      setValue(val) {
        current = val;
        updateTrigger();
        renderMenu();
      },
      getValue() {
        return current;
      },
      close,
      open,
    };
  }

  function populateControls() {
    const d = state.data;

    // Custom dark Organization Filter dropdown (count includes toggleable lightweight/chart nodes)
    const orgItems = [
      { value: "all", label: t.orgAll, dot: "#d8b879", count: d.nodes.length },
      ...d.organizations.map((o) => ({
        value: o.id,
        label: pick(o.names),
        dot: o.color || "#d8b879",
        count: d.nodes.filter((n) => (n.factions || []).includes(o.id)).length,
      })),
    ];
    orgDdApi = createCustomDropdown(orgDd, orgItems, state.orgFilter, (val) => {
      state.orgFilter = val;
      if (val !== "all") {
        const hasHidden = d.nodes.some((n) => !n.defaultVisible && (n.factions || []).includes(val));
        if (hasHidden) state.showMentioned = true;
      }
      state.selectedId = null;
      state.selectedEdgeId = null;
      state.hoveredId = null;
      state.hoveredEdgeId = null;
      if (edgeBubble) edgeBubble.hidden = true;
      state.viewMode = "full";
      render();
      fitView(true);
    });

    // Custom dark Character Jump dropdown (Wiki profile characters first, then lightweight chart nodes)
    const charItems = [
      { value: "", label: t.charJump },
      ...d.nodes.map((n) => ({
        value: n.id,
        label: pick(n.fullNames || n.names),
        avatar: n.avatar,
        crop: n.crop || "50% 18%",
      })),
    ];
    charDdApi = createCustomDropdown(charDd, charItems, "", (val) => {
      if (!val) return;
      openProfileCard(val);
      if (charDdApi) charDdApi.setValue("");
    });

    // Relation type filter popover + Legend
    syncRelFilterUI = function () {
      const onCount = d.relationTypes.filter((rt) => !!state.enabledTypes[rt.id]).length;
      if (relFilterBtn) relFilterBtn.textContent = t.relTypesBtn(onCount, d.relationTypes.length);
      if (relPopover) {
        relPopover.innerHTML = d.relationTypes
          .map(
            (rt) =>
              `<button type="button" class="rg-type-toggle${state.enabledTypes[rt.id] ? " is-on" : ""}" data-rel-type="${esc(rt.id)}" style="--type-color:${esc(rt.color)};"><span class="swatch"></span>${esc(pick(rt.labels))}</button>`
          )
          .join("");
        relPopover.querySelectorAll("[data-rel-type]").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = btn.getAttribute("data-rel-type");
            state.enabledTypes[id] = !state.enabledTypes[id];
            syncRelFilterUI();
            render();
          });
        });
      }
      if (legendEl) {
        legendEl.innerHTML = d.relationTypes
          .map(
            (rt) =>
              `<span class="rg-legend-item" style="opacity:${state.enabledTypes[rt.id] ? 1 : 0.35};"><span class="rg-legend-line${rt.dashed ? " is-dashed" : ""}" style="--c:${esc(rt.color)};"></span>${esc(pick(rt.labels))}</span>`
          )
          .join("");
      }
    }
    syncRelFilterUI();

    relFilterBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = relPopover.hidden;
      relPopover.hidden = !willOpen;
      relFilterBtn.setAttribute("aria-expanded", String(willOpen));
    });
    document.addEventListener("click", (e) => {
      if (relPopover && !relPopover.hidden && !e.target.closest("#rg-rel-popover, #rg-rel-filter-btn")) {
        relPopover.hidden = true;
        relFilterBtn?.setAttribute("aria-expanded", "false");
      }
    });

    if (dataNotice) dataNotice.textContent = t.dataNotice;
  }

  async function init() {
    // Nav dropdowns, language switcher, and search are handled by /assets/search/search.js
    const res = await fetch(DATA_URL, { cache: "no-store" });
    state.data = await res.json();

    // Default relation type visibility from JSON
    state.data.relationTypes.forEach((rt) => {
      state.enabledTypes[rt.id] = !!rt.defaultOn;
    });

    // Compute deterministic force layout once
    state.basePositions = computeForceLayout(state.data);

    populateControls();

    // Mode switch
    document.querySelectorAll("[data-view-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-view-mode");
        if (mode === state.viewMode) return;
        state.viewMode = mode;
        state.nodeOffsets = {};
        if (mode === "ego" && state.selectedId) state.egoCenterId = state.selectedId;
        state.selectedEdgeId = null;
        if (edgeBubble) edgeBubble.hidden = true;
        render();
        fitView(true);
      });
    });

    backBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      state.viewMode = "full";
      state.hoveredId = null;
      state.hoveredEdgeId = null;
      state.selectedId = null;
      state.selectedEdgeId = null;
      state.nodeOffsets = {};
      render();
      fitView(true);
    });

    ring2Btn?.addEventListener("click", () => {
      state.showRing2 = !state.showRing2;
      render();
      fitView(true);
    });

    mentionedBtn?.addEventListener("click", () => {
      state.showMentioned = !state.showMentioned;
      render();
      fitView(true);
    });

    resetNodesBtn?.addEventListener("click", () => {
      state.nodeOffsets = {};
      render();
      fitView(true);
    });

    emptyReset?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      resetGraphState();
    });

    document.getElementById("rg-zoom-in")?.addEventListener("click", () => zoomAt(state.cam.scale * 1.22, undefined, undefined, true));
    document.getElementById("rg-zoom-out")?.addEventListener("click", () => zoomAt(state.cam.scale / 1.22, undefined, undefined, true));
    document.getElementById("rg-zoom-reset")?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      resetGraphState();
    });

    const fsBtn = document.getElementById("rg-fullscreen-btn");
    const fsExitFloat = document.getElementById("rg-fs-exit-float");
    const fsExitLabel = document.getElementById("rg-fs-exit-label");
    const orientBtn = document.getElementById("rg-orient-btn");
    const rotateTip = document.getElementById("rg-rotate-tip");
    const rotateTipText = document.getElementById("rg-rotate-tip-text");
    const rotateTipAction = document.getElementById("rg-rotate-tip-action");
    const rotateTipClose = document.getElementById("rg-rotate-tip-close");

    let savedScrollY = 0;
    let isFullscreenActive = false;
    let orientationLockedByUs = false;
    let autoLockAttempted = false;
    let orientationLockFailed = false;
    let fsTipDismissed = false;
    let refitTimer = null;
    let refitTimeouts = [];

    const ROTATE_TIP_KEY = "rg_rotate_tip_dismissed";
    const supportsOrientationLock = () =>
      !!(window.screen && screen.orientation && typeof screen.orientation.lock === "function");
    const supportsOrientationUnlock = () =>
      !!(window.screen && screen.orientation && typeof screen.orientation.unlock === "function");
    const isPortraitNow = () => {
      if (window.screen && screen.orientation && typeof screen.orientation.type === "string") {
        if (screen.orientation.type.startsWith("portrait")) return true;
        if (screen.orientation.type.startsWith("landscape")) return false;
      }
      return window.matchMedia("(orientation: portrait)").matches || window.innerHeight > window.innerWidth;
    };
    const isPhonePortrait = () =>
      window.matchMedia("(max-width: 640px) and (orientation: portrait)").matches ||
      (isPortraitNow() && window.innerWidth <= 640);
    const isMobileLike = () =>
      window.matchMedia("(max-width: 900px)").matches ||
      window.matchMedia("(pointer: coarse)").matches ||
      (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0 && Math.min(window.screen.width || 9999, window.screen.height || 9999) <= 900);

    function clearRefitTimers() {
      if (refitTimer !== null) {
        cancelAnimationFrame(refitTimer);
        refitTimer = null;
      }
      while (refitTimeouts.length) {
        clearTimeout(refitTimeouts.pop());
      }
    }

    function scheduleRefit() {
      if (refitTimer !== null) cancelAnimationFrame(refitTimer);
      refitTimer = requestAnimationFrame(() => {
        refitTimer = requestAnimationFrame(() => {
          refitTimer = null;
          fitView(false);
        });
      });
    }

    function scheduleMultiRefit() {
      clearRefitTimers();
      scheduleRefit();
      // Mobile browsers finish animating fullscreen / orientation rotation asynchronously
      refitTimeouts.push(setTimeout(() => fitView(false), 150));
      refitTimeouts.push(setTimeout(() => fitView(false), 380));
    }

    function syncFullscreenUI() {
      document.documentElement.classList.toggle("rg-is-fullscreen", isFullscreenActive);
      if (fsBtn) {
        fsBtn.setAttribute("aria-pressed", String(isFullscreenActive));
        fsBtn.setAttribute("aria-label", isFullscreenActive ? t.fullscreenExit : t.fullscreenEnter);
        fsBtn.setAttribute("title", isFullscreenActive ? t.fullscreenExit : t.fullscreenEnter);
      }
      if (fsExitFloat) fsExitFloat.hidden = !isFullscreenActive;
      if (fsExitLabel) fsExitLabel.textContent = t.fullscreenExit;
      if (orientBtn) {
        orientBtn.hidden = !(isFullscreenActive && supportsOrientationLock() && isMobileLike());
        orientBtn.setAttribute("title", t.rotateLock);
        orientBtn.setAttribute("aria-label", t.rotateLock);
      }
      syncRotateTip();
    }

    function syncRotateTip() {
      if (!rotateTip) return;
      if (isFullscreenActive) {
        // Inside fullscreen (e.g., iOS Safari CSS fallback or rejected orientation.lock):
        // Show an explicit rotate-to-landscape hint while still in portrait.
        const showFsHint = !fsTipDismissed && isPortraitNow() && isMobileLike() && (!supportsOrientationLock() || orientationLockFailed);
        rotateTip.hidden = !showFsHint;
        rotateTip.setAttribute("data-mode", "fs-hint");
        if (rotateTipText) rotateTipText.textContent = t.rotateTipFsText;
        if (rotateTipAction) rotateTipAction.hidden = true;
        return;
      }

      rotateTip.removeAttribute("data-mode");
      let dismissed = false;
      try {
        dismissed = sessionStorage.getItem(ROTATE_TIP_KEY) === "1";
      } catch {}
      const show = !dismissed && isPhonePortrait();
      rotateTip.hidden = !show;
      if (rotateTipText) rotateTipText.textContent = t.rotateTipText;
      if (rotateTipAction) {
        rotateTipAction.hidden = false;
        rotateTipAction.textContent = t.rotateTipAction;
      }
    }

    function tryLockLandscape(isAuto) {
      if (!supportsOrientationLock()) {
        orientationLockFailed = true;
        syncRotateTip();
        return;
      }
      if (isAuto && autoLockAttempted) return;
      if (isAuto) autoLockAttempted = true;
      try {
        const res = screen.orientation.lock("landscape");
        if (res && typeof res.then === "function") {
          res.then(() => {
            orientationLockedByUs = true;
            orientationLockFailed = false;
            syncRotateTip();
            scheduleMultiRefit();
          }).catch(() => {
            // Device/browser denied landscape lock (e.g. iOS Safari or OS lock) -> surface rotate hint
            orientationLockFailed = true;
            syncRotateTip();
            scheduleMultiRefit();
          });
        } else {
          orientationLockedByUs = true;
          orientationLockFailed = false;
          syncRotateTip();
          scheduleMultiRefit();
        }
      } catch {
        orientationLockFailed = true;
        syncRotateTip();
      }
    }

    function tryUnlockOrientation() {
      const shouldUnlock = orientationLockedByUs || autoLockAttempted;
      orientationLockedByUs = false;
      autoLockAttempted = false;
      orientationLockFailed = false;
      if (!shouldUnlock || !supportsOrientationUnlock()) return;
      try {
        screen.orientation.unlock();
      } catch {}
    }

    function activateFullscreenState(nativeEntered) {
      if (!isFullscreenActive) {
        isFullscreenActive = true;
        fsTipDismissed = false;
      }
      if (nativeEntered && isMobileLike()) {
        // Attempt auto-landscape right after native Fullscreen API succeeds
        tryLockLandscape(true);
      } else if (!nativeEntered) {
        // CSS fullscreen fallback (e.g. iOS Safari or blocked native fullscreen):
        // orientation.lock requires active native fullscreen, so surface the rotate prompt directly.
        orientationLockFailed = true;
      }
      syncFullscreenUI();
      scheduleMultiRefit();
    }

    function finalizeExitFullscreen() {
      if (!isFullscreenActive) return;
      isFullscreenActive = false;
      fsTipDismissed = false;
      tryUnlockOrientation();
      syncFullscreenUI();
      window.scrollTo({ top: savedScrollY, behavior: "instant" });
      scheduleMultiRefit();
    }

    function enterFullscreen() {
      if (isFullscreenActive) return;
      savedScrollY = window.scrollY || window.pageYOffset || 0;
      autoLockAttempted = false;
      orientationLockFailed = false;

      // Priority 1: Call native Fullscreen API synchronously inside the user click gesture
      // BEFORE mutating fixed layout classes, so Android Chrome grants fullscreen & orientation.lock.
      const target = document.documentElement;
      const req = target.requestFullscreen || target.webkitRequestFullscreen;
      if (typeof req === "function") {
        let p = null;
        try {
          p = target.requestFullscreen
            ? target.requestFullscreen({ navigationUI: "hide" })
            : req.call(target);
        } catch {
          try {
            p = req.call(target);
          } catch {
            activateFullscreenState(false);
            return;
          }
        }
        if (p && typeof p.then === "function") {
          p.then(() => {
            activateFullscreenState(true);
          }).catch(() => {
            // Permission or platform blocked native fullscreen -> graceful CSS fallback + rotate tip
            activateFullscreenState(false);
          });
          return;
        }
        // Legacy synchronous webkitRequestFullscreen (no Promise returned)
        const nowNative = !!(document.fullscreenElement || document.webkitFullscreenElement);
        activateFullscreenState(nowNative);
        return;
      }

      // Unsupported browser (e.g. iPhone Safari) -> pure CSS fullscreen fallback + rotate tip
      activateFullscreenState(false);
    }

    function exitFullscreen() {
      const nativeEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (nativeEl) {
        const ex = document.exitFullscreen || document.webkitExitFullscreen;
        if (typeof ex === "function") {
          try {
            const p = ex.call(document);
            if (p && typeof p.catch === "function") {
              p.catch(() => finalizeExitFullscreen());
            }
            return;
          } catch {}
        }
      }
      finalizeExitFullscreen();
    }

    const onNativeFsChange = () => {
      const nativeEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (!nativeEl && isFullscreenActive) {
        finalizeExitFullscreen();
      } else if (nativeEl) {
        // Backup trigger: guarantees tryLockLandscape runs once fullscreenchange actually commits
        activateFullscreenState(true);
      }
    };
    document.addEventListener("fullscreenchange", onNativeFsChange);
    document.addEventListener("webkitfullscreenchange", onNativeFsChange);

    fsBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (isFullscreenActive) exitFullscreen();
      else enterFullscreen();
    });
    fsExitFloat?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      exitFullscreen();
    });
    orientBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      tryLockLandscape(false);
    });
    rotateTipAction?.addEventListener("click", (e) => {
      e.preventDefault();
      enterFullscreen();
    });
    rotateTipClose?.addEventListener("click", () => {
      if (isFullscreenActive) {
        fsTipDismissed = true;
      } else {
        try { sessionStorage.setItem(ROTATE_TIP_KEY, "1"); } catch {}
      }
      if (rotateTip) rotateTip.hidden = true;
    });

    profClose?.addEventListener("click", () => closeProfileCard(true));
    profBackdrop?.addEventListener("click", (e) => {
      if (e.target === profBackdrop) closeProfileCard(true);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (relPopover && !relPopover.hidden) {
        relPopover.hidden = true;
        relFilterBtn?.setAttribute("aria-expanded", "false");
        return;
      }
      if (profBackdrop && !profBackdrop.hidden) {
        closeProfileCard(true);
        return;
      }
      if (isFullscreenActive) {
        exitFullscreen();
      }
    });

    window.addEventListener("resize", () => {
      syncRotateTip();
      scheduleMultiRefit();
    });
    window.addEventListener("orientationchange", () => {
      syncRotateTip();
      scheduleMultiRefit();
    });
    if (window.screen && screen.orientation && typeof screen.orientation.addEventListener === "function") {
      screen.orientation.addEventListener("change", () => {
        syncRotateTip();
        scheduleMultiRefit();
      });
    }
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", scheduleMultiRefit);
    }
    window.addEventListener("pointermove", () => {
      if (state.suppressHoverUntilMove) state.suppressHoverUntilMove = false;
    }, { passive: true });

    syncFullscreenUI();
    bindCanvasGestures();
    render();
    fitView(false);
  }

  init().catch((err) => {
    console.error("Relationship Graph v2 failed to initialize:", err);
  });
})();
