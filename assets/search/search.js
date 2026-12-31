(function () {
  var wrap = document.querySelector('.nav-search-wrap');
  var input = document.getElementById('header-search');
  var clearBtn = document.getElementById('header-search-clear');
  var panel = document.getElementById('nav-search-results');

  if (!wrap || !input || !panel) return;

  var basePath = wrap.getAttribute('data-search-base') || '';
  var rawLang = (wrap.getAttribute('data-lang') || document.documentElement.lang || 'en').toLowerCase();
  var lang = rawLang.indexOf('ja') === 0 ? 'ja' : (rawLang.indexOf('ko') === 0 ? 'ko' : (rawLang.indexOf('zh') === 0 ? 'zh-hant' : 'en'));

  // Strict language index isolation: EN, JA, KO, and zh-Hant each load only their own search index.
  var explicitIndex = (wrap.getAttribute('data-search-index') || '').trim();
  var indexUrl;
  if (lang === 'ja') {
    if (explicitIndex && /search-index-ja\.json$/i.test(explicitIndex)) {
      indexUrl = explicitIndex;
    } else {
      indexUrl = '/assets/search/search-index-ja.json';
    }
  } else if (lang === 'ko') {
    if (explicitIndex && /search-index-ko\.json$/i.test(explicitIndex)) {
      indexUrl = explicitIndex;
    } else {
      indexUrl = '/assets/search/search-index-ko.json';
    }
  } else if (lang === 'zh-hant') {
    if (explicitIndex && /search-index-zh-hant\.json$/i.test(explicitIndex)) {
      indexUrl = explicitIndex;
    } else {
      indexUrl = '/assets/search/search-index-zh-hant.json';
    }
  } else {
    if (explicitIndex && !/search-index-(?:ja|ko|zh-hant)\.json$/i.test(explicitIndex)) {
      indexUrl = explicitIndex;
    } else {
      indexUrl = basePath + 'assets/search/search-index.json';
    }
  }

  var MAX_RESULTS = 8;

  var UI_CONFIG = {
    en: {
      categories: [
        { label: 'Characters', url: 'characters/' },
        { label: 'Missions & Quests', url: 'missions/' },
        { label: 'Game Mechanics', url: 'mechanics/' },
        { label: 'Weapons', url: 'weapons/' },
        { label: 'Items', url: 'items/' },
        { label: 'Locations', url: 'locations/' },
        { label: 'Guides', url: 'guides/' }
      ],
      errorTitle: 'Search index could not be loaded in this context.',
      errorSub: 'Browse any Wiki section directly below:',
      emptyPrefix: 'No Wiki entries matched ',
      emptySuffix: '.',
      emptySub: 'Try a character name (Captain, Taffy), city (Nova City, Weilan Lake), mechanic (3C), or browse a category:',
      clearBtn: 'Clear Search',
      countLabel: function (n, q) {
        return ' matching ' + (n === 1 ? 'entry' : 'entries') + ' for "' + q + '"';
      },
      shownTop: function (max) { return 'Top ' + max + ' shown'; },
      shownExact: function (n) { return n + ' shown'; },
      footHtml: '<span><span class="nav-search-kbd">↑</span> <span class="nav-search-kbd">↓</span> Navigate · <span class="nav-search-kbd">Enter</span> Open</span><span><span class="nav-search-kbd">Esc</span> Close</span>'
    },
    ja: {
      categories: [
        { label: 'キャラ', url: 'characters/' },
        { label: 'ミッション・依頼', url: 'missions/' },
        { label: 'ゲームシステム', url: 'mechanics/' },
        { label: '武器・装備', url: 'weapons/' },
        { label: 'アイテム・通貨', url: 'items/' },
        { label: 'マップ・都市', url: 'locations/' },
        { label: '攻略ガイド', url: 'guides/' }
      ],
      errorTitle: '検索インデックスを読み込めませんでした。',
      errorSub: '以下のカテゴリからWiki内を直接閲覧できます：',
      emptyPrefix: '',
      emptySuffix: ' に一致する項目は見つかりませんでした。',
      emptySub: 'キャラ名（Taffy、SHIYE）、都市（新啓、重霄）、ガチャなどのキーワードでお試しください：',
      clearBtn: '検索をクリア',
      countLabel: function (n, q) {
        return ' 件ヒット（「' + q + '」）';
      },
      shownTop: function (max) { return '上位 ' + max + ' 件を表示'; },
      shownExact: function (n) { return n + ' 件を表示'; },
      footHtml: '<span><span class="nav-search-kbd">↑</span> <span class="nav-search-kbd">↓</span> 選択 · <span class="nav-search-kbd">Enter</span> 開く</span><span><span class="nav-search-kbd">Esc</span> 閉じる</span>'
    },
    ko: {
      categories: [
        { label: '캐릭터', url: 'characters/' },
        { label: '임무·의뢰', url: 'missions/' },
        { label: '게임 시스템', url: 'mechanics/' },
        { label: '무기·장비', url: 'weapons/' },
        { label: '아이템·재화', url: 'items/' },
        { label: '지도·지역', url: 'locations/' },
        { label: '공략 가이드', url: 'guides/' }
      ],
      errorTitle: '검색 인덱스를 불러오지 못했습니다.',
      errorSub: '아래 카테고리에서 위키 내용을 바로 확인하세요:',
      emptyPrefix: '',
      emptySuffix: '에 대한 검색 결과가 없습니다.',
      emptySub: '캐릭터(캡틴, 타피, 시야), 지역(신계, 중소, 미란호), 사전예약·사양 등으로 다시 검색해 보세요:',
      clearBtn: '검색 초기화',
      countLabel: function (n, q) {
        return '건 검색됨 ("' + q + '")';
      },
      shownTop: function (max) { return '상위 ' + max + '건 표시'; },
      shownExact: function (n) { return n + '건 표시'; },
      footHtml: '<span><span class="nav-search-kbd">↑</span> <span class="nav-search-kbd">↓</span> 이동 · <span class="nav-search-kbd">Enter</span> 열기</span><span><span class="nav-search-kbd">Esc</span> 닫기</span>'
    },
    'zh-hant': {
      categories: [
        { label: '角色圖鑑', url: 'characters/' },
        { label: '任務', url: 'missions/' },
        { label: '遊戲機制', url: 'mechanics/' },
        { label: '武器', url: 'weapons/' },
        { label: '道具', url: 'items/' },
        { label: '地圖與地點', url: 'locations/' },
        { label: '攻略', url: 'guides/' }
      ],
      errorTitle: '無法載入搜尋索引。',
      errorSub: '可直接從以下分類瀏覽 Wiki 內容：',
      emptyPrefix: '找不到與 ',
      emptySuffix: ' 相符的項目。',
      emptySub: '試試搜尋角色（隊長、塔菲、里希、Alan）、地點（新啟、重霄、明浦區）、系統需求或兌換碼：',
      clearBtn: '清除搜尋',
      countLabel: function (n, q) {
        return ' 筆相符結果（「' + q + '」）';
      },
      shownTop: function (max) { return '顯示前 ' + max + ' 筆'; },
      shownExact: function (n) { return '共顯示 ' + n + ' 筆'; },
      footHtml: '<span><span class="nav-search-kbd">↑</span> <span class="nav-search-kbd">↓</span> 選擇 · <span class="nav-search-kbd">Enter</span> 開啟</span><span><span class="nav-search-kbd">Esc</span> 關閉</span>'
    }
  };
  var ui = UI_CONFIG[lang];
  var BROWSE_CATEGORIES = ui.categories;

  function normalizeText(str) {
    var s = String(str || '');
    if ((lang === 'ja' || lang === 'ko' || lang === 'zh-hant') && typeof s.normalize === 'function') {
      s = s.normalize('NFKC');
    }
    return s.toLowerCase();
  }

  var indexCache = null;
  var indexPromise = null;
  var loadError = false;
  var currentMatches = [];
  var activeIndex = -1;
  var searchTrackTimer = null;
  var lastTrackedTerm = '';

  function trackSearch(term, matchCount, targetUrl) {
    var q = String(term || '').trim();
    if (!q) return;
    if (searchTrackTimer) {
      clearTimeout(searchTrackTimer);
      searchTrackTimer = null;
    }
    lastTrackedTerm = q.toLowerCase();
    if (typeof window.gtag !== 'function') return;
    var payload = {
      search_term: q,
      results_count: typeof matchCount === 'number' ? matchCount : 0
    };
    if (targetUrl) payload.destination_url = targetUrl;
    window.gtag('event', 'search', payload);
  }

  function scheduleSearchTrack(term, matchCount) {
    var q = String(term || '').trim();
    if (q.length < 2) return;
    if (searchTrackTimer) clearTimeout(searchTrackTimer);
    searchTrackTimer = setTimeout(function () {
      if (input.value.trim().toLowerCase() === q.toLowerCase() && q.toLowerCase() !== lastTrackedTerm) {
        trackSearch(q, matchCount);
      }
    }, 1200);
  }

  function resolveHref(relUrl) {
    var u = String(relUrl || '');
    if (/^(?:https?:)?\/\//i.test(u) || u.charAt(0) === '/') return u;
    return basePath + u;
  }

  function loadIndex() {
    if (indexCache) return Promise.resolve(indexCache);
    if (indexPromise) return indexPromise;

    loadError = false;
    indexPromise = fetch(indexUrl)
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.json();
      })
      .then(function (raw) {
        var seen = Object.create(null);
        var normalized = [];
        (Array.isArray(raw) ? raw : []).forEach(function (item) {
          if (!item || !item.url || seen[item.url]) return;
          seen[item.url] = true;
          var kws = Array.isArray(item.keywords) ? item.keywords : [];
          normalized.push({
            title: String(item.title || ''),
            category: String(item.category || ''),
            summary: String(item.summary || ''),
            url: String(item.url),
            keywords: kws.map(function (k) { return normalizeText(k); }),
            rank: typeof item.rank === 'number' ? item.rank : 2,
            _titleL: normalizeText(item.title || ''),
            _catL: normalizeText(item.category || ''),
            _sumL: normalizeText(item.summary || ''),
            _kwL: normalizeText(kws.join(' ')),
            _haystack: normalizeText([item.title, item.category, item.summary, kws.join(' ')].join(' '))
          });
        });
        indexCache = normalized;
        return indexCache;
      })
      .catch(function () {
        loadError = true;
        indexPromise = null;
        return [];
      });

    return indexPromise;
  }

  function scoreEntry(entry, queryL, tokens) {
    for (var i = 0; i < tokens.length; i++) {
      if (entry._haystack.indexOf(tokens[i]) === -1) return -1;
    }

    var score = 0;
    if (entry._titleL === queryL) score += 140;
    else if (entry._titleL.indexOf(queryL) === 0) score += 90;
    else if (entry._titleL.indexOf(queryL) !== -1) score += 60;

    if (entry._catL === queryL) score += 35;

    for (var j = 0; j < tokens.length; j++) {
      var tok = tokens[j];
      if (entry._titleL.indexOf(tok) !== -1) {
        score += 22;
        if (entry._titleL.indexOf(tok) === 0 || entry._titleL.indexOf(' ' + tok) !== -1) {
          score += 12;
        }
      }
      var kwHit = false;
      for (var k = 0; k < entry.keywords.length; k++) {
        if (entry.keywords[k] === tok) {
          score += 24;
          kwHit = true;
          break;
        }
      }
      if (!kwHit && entry._kwL.indexOf(tok) !== -1) score += 14;
      if (entry._catL.indexOf(tok) !== -1) score += 10;
      if (entry._sumL.indexOf(tok) !== -1) score += 5;
    }

    if (entry.rank === 1) score += 12;
    return score;
  }

  function findMatches(query) {
    if (!indexCache) return [];
    var queryL = normalizeText(query).trim();
    if (!queryL) return [];
    var tokens = queryL.split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];

    var scored = [];
    for (var i = 0; i < indexCache.length; i++) {
      var item = indexCache[i];
      var sc = scoreEntry(item, queryL, tokens);
      if (sc > 0) scored.push({ item: item, score: sc });
    }

    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (a.item.rank !== b.item.rank) return a.item.rank - b.item.rank;
      return a.item.title.localeCompare(b.item.title, lang);
    });

    return scored.map(function (s) { return s.item; });
  }

  function appendHighlightedText(parent, text, tokens) {
    if (!tokens.length || !text) {
      parent.textContent = text;
      return;
    }

    var textL = text.toLowerCase();
    var ranges = [];
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (!tok) continue;
      var pos = textL.indexOf(tok);
      while (pos !== -1) {
        ranges.push([pos, pos + tok.length]);
        pos = textL.indexOf(tok, pos + tok.length);
      }
    }

    if (!ranges.length) {
      parent.textContent = text;
      return;
    }

    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [ranges[0]];
    for (var j = 1; j < ranges.length; j++) {
      var prev = merged[merged.length - 1];
      if (ranges[j][0] <= prev[1]) {
        if (ranges[j][1] > prev[1]) prev[1] = ranges[j][1];
      } else {
        merged.push(ranges[j]);
      }
    }

    var cursor = 0;
    for (var k = 0; k < merged.length; k++) {
      var start = merged[k][0];
      var end = merged[k][1];
      if (start > cursor) {
        parent.appendChild(document.createTextNode(text.slice(cursor, start)));
      }
      var mark = document.createElement('mark');
      mark.textContent = text.slice(start, end);
      parent.appendChild(mark);
      cursor = end;
    }
    if (cursor < text.length) {
      parent.appendChild(document.createTextNode(text.slice(cursor)));
    }
  }

  function updateClearVisibility() {
    if (!clearBtn) return;
    clearBtn.hidden = input.value.length === 0;
  }

  function setExpanded(isOpen) {
    input.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    panel.hidden = !isOpen;
    if (!isOpen) {
      activeIndex = -1;
      input.removeAttribute('aria-activedescendant');
    }
  }

  function updateActiveOption(nextIndex) {
    var items = panel.querySelectorAll('.nav-search-item');
    if (!items.length) {
      activeIndex = -1;
      input.removeAttribute('aria-activedescendant');
      return;
    }
    if (nextIndex < 0) nextIndex = items.length - 1;
    if (nextIndex >= items.length) nextIndex = 0;

    for (var i = 0; i < items.length; i++) {
      var isSel = i === nextIndex;
      items[i].classList.toggle('is-selected', isSel);
      items[i].setAttribute('aria-selected', isSel ? 'true' : 'false');
    }

    activeIndex = nextIndex;
    var activeEl = items[activeIndex];
    input.setAttribute('aria-activedescendant', activeEl.id);
    activeEl.scrollIntoView({ block: 'nearest' });
  }

  function clearSearch() {
    input.value = '';
    currentMatches = [];
    updateClearVisibility();
    setExpanded(false);
    panel.textContent = '';
    input.focus();
  }

  function renderPanel(query) {
    var trimmed = query.trim();
    panel.textContent = '';

    if (!trimmed) {
      currentMatches = [];
      setExpanded(false);
      return;
    }

    if (loadError) {
      var errBox = document.createElement('div');
      errBox.className = 'nav-search-empty';
      var errP = document.createElement('p');
      errP.className = 'nav-search-empty-title';
      errP.textContent = ui.errorTitle;
      var errSub = document.createElement('p');
      errSub.className = 'nav-search-empty-sub';
      errSub.textContent = ui.errorSub;
      errBox.appendChild(errP);
      errBox.appendChild(errSub);
      errBox.appendChild(buildCategoryChips());
      panel.appendChild(errBox);
      currentMatches = [];
      setExpanded(true);
      return;
    }

    var matches = findMatches(trimmed);
    var shown = matches.slice(0, MAX_RESULTS);
    currentMatches = shown;
    activeIndex = -1;
    input.removeAttribute('aria-activedescendant');

    if (!shown.length) {
      var empty = document.createElement('div');
      empty.className = 'nav-search-empty';

      var emptyTitle = document.createElement('p');
      emptyTitle.className = 'nav-search-empty-title';
      if (ui.emptyPrefix) emptyTitle.appendChild(document.createTextNode(ui.emptyPrefix));
      var strongQ = document.createElement('strong');
      strongQ.textContent = (lang === 'ja' || lang === 'zh-hant') ? '「' + trimmed + '」' : '"' + trimmed + '"';
      emptyTitle.appendChild(strongQ);
      emptyTitle.appendChild(document.createTextNode(ui.emptySuffix));

      var emptySub = document.createElement('p');
      emptySub.className = 'nav-search-empty-sub';
      emptySub.textContent = ui.emptySub;

      var resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'nav-search-reset';
      resetBtn.textContent = ui.clearBtn;
      resetBtn.addEventListener('click', clearSearch);

      empty.appendChild(emptyTitle);
      empty.appendChild(emptySub);
      empty.appendChild(buildCategoryChips());
      empty.appendChild(resetBtn);
      panel.appendChild(empty);
      setExpanded(true);
      scheduleSearchTrack(trimmed, 0);
      return;
    }

    var tokens = normalizeText(trimmed).split(/\s+/).filter(Boolean);

    var meta = document.createElement('div');
    meta.className = 'nav-search-meta';
    var leftMeta = document.createElement('span');
    var countStrong = document.createElement('strong');
    countStrong.textContent = String(matches.length);
    leftMeta.appendChild(countStrong);
    leftMeta.appendChild(document.createTextNode(ui.countLabel(matches.length, trimmed)));
    var rightMeta = document.createElement('span');
    rightMeta.textContent = matches.length > MAX_RESULTS ? ui.shownTop(MAX_RESULTS) : ui.shownExact(shown.length);
    meta.appendChild(leftMeta);
    meta.appendChild(rightMeta);
    panel.appendChild(meta);

    var list = document.createElement('div');
    list.className = 'nav-search-list';

    for (var i = 0; i < shown.length; i++) {
      (function (entry, idx) {
        var link = document.createElement('a');
        link.id = 'nav-search-opt-' + idx;
        link.className = 'nav-search-item';
        link.href = resolveHref(entry.url);
        link.setAttribute('role', 'option');
        link.setAttribute('aria-selected', 'false');
        link.addEventListener('click', function () {
          trackSearch(trimmed, matches.length, entry.url);
        });

        var top = document.createElement('div');
        top.className = 'nav-search-item-top';

        var titleSpan = document.createElement('span');
        titleSpan.className = 'nav-search-title';
        appendHighlightedText(titleSpan, entry.title, tokens);

        var catSpan = document.createElement('span');
        catSpan.className = 'nav-search-cat';
        catSpan.textContent = entry.category;

        top.appendChild(titleSpan);
        top.appendChild(catSpan);

        var descDiv = document.createElement('div');
        descDiv.className = 'nav-search-desc';
        appendHighlightedText(descDiv, entry.summary, tokens);

        var urlDiv = document.createElement('div');
        urlDiv.className = 'nav-search-url';
        urlDiv.textContent = entry.url;

        link.appendChild(top);
        link.appendChild(descDiv);
        link.appendChild(urlDiv);
        list.appendChild(link);
      })(shown[i], i);
    }

    panel.appendChild(list);

    var foot = document.createElement('div');
    foot.className = 'nav-search-foot';
    foot.innerHTML = ui.footHtml;
    panel.appendChild(foot);

    setExpanded(true);
    scheduleSearchTrack(trimmed, matches.length);
  }

  function buildCategoryChips() {
    var box = document.createElement('div');
    box.className = 'nav-search-cats';
    for (var i = 0; i < BROWSE_CATEGORIES.length; i++) {
      var a = document.createElement('a');
      a.className = 'nav-search-cat-link';
      a.href = resolveHref(BROWSE_CATEGORIES[i].url);
      a.textContent = BROWSE_CATEGORIES[i].label;
      box.appendChild(a);
    }
    return box;
  }

  function handleQueryChange() {
    updateClearVisibility();
    var q = input.value;
    if (!q.trim()) {
      currentMatches = [];
      setExpanded(false);
      panel.textContent = '';
      return;
    }
    loadIndex().then(function () {
      if (input.value === q) renderPanel(q);
    });
  }

  input.addEventListener('focus', function () {
    loadIndex().then(function () {
      if (input.value.trim()) renderPanel(input.value);
    });
  });

  input.addEventListener('input', handleQueryChange);

  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') {
      if (!panel.hidden && currentMatches.length) {
        e.preventDefault();
        updateActiveOption(activeIndex + 1);
      } else if (input.value.trim()) {
        e.preventDefault();
        loadIndex().then(function () {
          renderPanel(input.value);
          if (currentMatches.length) updateActiveOption(0);
        });
      }
    } else if (e.key === 'ArrowUp') {
      if (!panel.hidden && currentMatches.length) {
        e.preventDefault();
        updateActiveOption(activeIndex <= 0 ? currentMatches.length - 1 : activeIndex - 1);
      }
    } else if (e.key === 'Enter') {
      if (!input.value.trim()) return;
      e.preventDefault();
      if (indexCache) {
        if (panel.hidden) renderPanel(input.value);
        var chosen = activeIndex >= 0 && currentMatches[activeIndex]
          ? currentMatches[activeIndex]
          : currentMatches[0];
        trackSearch(input.value, currentMatches.length, chosen ? chosen.url : '');
        if (chosen) window.location.href = resolveHref(chosen.url);
      } else {
        loadIndex().then(function () {
          renderPanel(input.value);
          var first = currentMatches[0];
          trackSearch(input.value, currentMatches.length, first ? first.url : '');
          if (first) window.location.href = resolveHref(first.url);
        });
      }
    } else if (e.key === 'Escape') {
      if (!panel.hidden) {
        e.preventDefault();
        setExpanded(false);
      } else if (input.value) {
        e.preventDefault();
        clearSearch();
      }
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', clearSearch);
  }

  document.addEventListener('pointerdown', function (e) {
    if (!wrap.contains(e.target) && !panel.contains(e.target)) {
      setExpanded(false);
    }
  });

  updateClearVisibility();

  if (window.location.search) {
    try {
      var params = new URLSearchParams(window.location.search);
      var initialQuery = params.get('q');
      if (initialQuery && initialQuery.trim()) {
        input.value = initialQuery.trim();
        updateClearVisibility();
        loadIndex().then(function () {
          renderPanel(input.value);
        });
      }
    } catch (e) {}
  }

  // Primary Nav Dropdown Menus (Click / Touch / Keyboard / Outside Close)
  var dropdownItems = Array.prototype.slice.call(document.querySelectorAll('nav.primary-nav .nav-item.has-dropdown'));
  var closeLangMenuFn = function () {};
  var dismissAllPrimaryFn = function () {};

  // Progressive Enhancement: Nested Weapons & Combat Equipment Submenu inside Database Dropdown
  var WEAPONS_SUBMENU_CONFIG = {
    en: {
      parentLabel: 'Weapons & Combat Equipment',
      toggleLabel: 'Toggle Weapons & Combat Equipment submenu',
      menuLabel: 'Weapons & Combat Equipment submenu',
      hubPath: '/weapons/',
      items: [
        { label: 'Weapons', href: '/weapons/arsenal/' },
        { label: 'Modules', href: '/weapons/modules/' },
        { label: 'Items Index', href: '/weapons/items/' },
        { label: 'Vehicles', href: '/weapons/vehicles/' },
        { label: 'Combat Systems', href: '/weapons/combat-systems/' }
      ]
    },
    ja: {
      parentLabel: '武器・装備',
      toggleLabel: '武器・装備サブメニューを開閉',
      menuLabel: '武器・装備サブメニュー',
      hubPath: '/ja/weapons/',
      items: [
        { label: '武器', href: '/ja/weapons/arsenal/' },
        { label: 'モジュール', href: '/ja/weapons/modules/' },
        { label: 'アイテム索引', href: '/ja/weapons/items/' },
        { label: '車両', href: '/ja/weapons/vehicles/' },
        { label: '戦闘システム', href: '/ja/weapons/combat-systems/' }
      ]
    },
    ko: {
      parentLabel: '무기·장비',
      toggleLabel: '무기·장비 하위 메뉴 열기 및 닫기',
      menuLabel: '무기·장비 하위 메뉴',
      hubPath: '/ko/weapons/',
      items: [
        { label: '무기', href: '/ko/weapons/arsenal/' },
        { label: '모듈', href: '/ko/weapons/modules/' },
        { label: '아이템 색인', href: '/ko/weapons/items/' },
        { label: '차량', href: '/ko/weapons/vehicles/' },
        { label: '전투 시스템', href: '/ko/weapons/combat-systems/' }
      ]
    },
    'zh-hant': {
      parentLabel: '武器與戰鬥裝備',
      toggleLabel: '切換武器與戰鬥裝備子選單',
      menuLabel: '武器與戰鬥裝備子選單',
      hubPath: '/zh-hant/weapons/',
      items: [
        { label: '武器', href: '/zh-hant/weapons/arsenal/' },
        { label: '模組', href: '/zh-hant/weapons/modules/' },
        { label: '道具索引', href: '/zh-hant/weapons/items/' },
        { label: '載具', href: '/zh-hant/weapons/vehicles/' },
        { label: '戰鬥系統', href: '/zh-hant/weapons/combat-systems/' }
      ]
    }
  };

  function normNavPath(p) {
    var clean = String(p || '/').split('?')[0].split('#')[0];
    if (!clean || clean.charAt(0) !== '/') clean = '/' + clean;
    if (clean === '/index.html') return '/';
    if (clean.slice(-11) === '/index.html') return clean.slice(0, -10);
    if (clean.charAt(clean.length - 1) !== '/' && !/\.[a-z0-9]+$/i.test(clean)) clean += '/';
    return clean;
  }

  var enhancedSubGroups = [];
  (function enhanceWeaponsSubmenu() {
    var cfg = WEAPONS_SUBMENU_CONFIG[lang];
    if (!cfg || !dropdownItems.length) return;
    var curNorm = normNavPath(window.location.pathname);
    var isOnWeaponsSub = cfg.items.some(function (entry) { return normNavPath(entry.href) === curNorm; });
    var isOnWeaponsTree = isOnWeaponsSub || curNorm === cfg.hubPath;
    var hoverMediaSub = window.matchMedia('(hover: hover)');

    function canHoverSub() {
      return window.innerWidth > 900 && hoverMediaSub.matches;
    }

    dropdownItems.forEach(function (item) {
      var menu = item.querySelector('.nav-dropdown');
      if (!menu || menu.querySelector('.nav-sub-group')) return;

      var candidates = Array.prototype.slice.call(menu.querySelectorAll(':scope > a[role="menuitem"]'));
      var targetLink = null;
      candidates.forEach(function (a) {
        if (targetLink) return;
        var rawHref = (a.getAttribute('href') || '').trim();
        if (!rawHref) return;
        try {
          var resolved = new URL(rawHref, window.location.href);
          if (normNavPath(resolved.pathname) === cfg.hubPath) {
            targetLink = a;
          }
        } catch (err) {}
      });
      if (!targetLink) return;

      var group = document.createElement('div');
      group.className = 'nav-sub-group';
      group.setAttribute('role', 'none');

      var row = document.createElement('div');
      row.className = 'nav-sub-row';

      targetLink.textContent = cfg.parentLabel;
      targetLink.setAttribute('href', cfg.hubPath);
      if (isOnWeaponsTree) {
        targetLink.classList.add('is-current');
        if (curNorm !== cfg.hubPath) {
          targetLink.removeAttribute('aria-current');
        }
      }

      var subToggle = document.createElement('button');
      subToggle.type = 'button';
      subToggle.className = 'nav-sub-toggle';
      subToggle.setAttribute('aria-label', cfg.toggleLabel);
      subToggle.setAttribute('aria-haspopup', 'true');
      subToggle.setAttribute('aria-expanded', 'false');
      subToggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';

      var subMenu = document.createElement('div');
      subMenu.className = 'nav-sub-menu';
      subMenu.setAttribute('role', 'menu');
      subMenu.setAttribute('aria-label', cfg.menuLabel);

      cfg.items.forEach(function (entry) {
        var link = document.createElement('a');
        link.href = entry.href;
        link.setAttribute('role', 'menuitem');
        link.textContent = entry.label;
        if (normNavPath(entry.href) === curNorm) {
          link.classList.add('is-current');
          link.setAttribute('aria-current', 'page');
        }
        subMenu.appendChild(link);
      });

      targetLink.parentNode.insertBefore(group, targetLink);
      row.appendChild(targetLink);
      row.appendChild(subToggle);
      group.appendChild(row);
      group.appendChild(subMenu);

      var closeTimer = null;
      var subPinned = false;

      function updateFlipSide() {
        if (window.innerWidth <= 900) {
          group.classList.remove('is-flip-left');
          return;
        }
        var rect = menu.getBoundingClientRect();
        if (rect.width > 0 && rect.right + 220 > window.innerWidth - 12) {
          group.classList.add('is-flip-left');
        } else {
          group.classList.remove('is-flip-left');
        }
      }

      function setSubOpen(open, pinned) {
        if (closeTimer) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
        if (open) {
          updateFlipSide();
          group.classList.add('is-sub-open');
          subToggle.setAttribute('aria-expanded', 'true');
          if (typeof pinned === 'boolean') subPinned = pinned;
        } else {
          group.classList.remove('is-sub-open');
          subToggle.setAttribute('aria-expanded', 'false');
          subPinned = false;
        }
      }

      function scheduleSubClose() {
        if (closeTimer) clearTimeout(closeTimer);
        closeTimer = setTimeout(function () {
          closeTimer = null;
          if (!subPinned && !group.matches(':hover')) {
            setSubOpen(false, false);
          }
        }, 180);
      }

      subToggle.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var willOpen = !group.classList.contains('is-sub-open');
        setSubOpen(willOpen, willOpen);
      });

      group.addEventListener('mouseenter', function () {
        if (canHoverSub()) {
          setSubOpen(true, subPinned);
        }
      });

      group.addEventListener('mouseleave', function () {
        if (canHoverSub() && !subPinned) {
          scheduleSubClose();
        }
      });

      subMenu.addEventListener('mouseenter', function () {
        if (closeTimer) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
      });

      group.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && group.classList.contains('is-sub-open')) {
          if (subMenu.contains(document.activeElement) || document.activeElement === subToggle) {
            e.preventDefault();
            e.stopPropagation();
            setSubOpen(false, false);
            subToggle.focus();
          }
        }
      });

      enhancedSubGroups.push({
        parentItem: item,
        group: group,
        isOnWeaponsTree: isOnWeaponsTree,
        close: function () { setSubOpen(false, false); },
        syncMobileDefault: function () {
          if (window.innerWidth <= 900 && isOnWeaponsTree) {
            setSubOpen(true, false);
          } else if (window.innerWidth > 900) {
            setSubOpen(false, false);
          }
        }
      });
    });
  })();

  function closeAllSubGroups(exceptParent) {
    enhancedSubGroups.forEach(function (entry) {
      if (entry.parentItem !== exceptParent) entry.close();
    });
  }

  if (dropdownItems.length) {
    var hoverMedia = window.matchMedia('(hover: hover)');

    function canHoverDesktop() {
      return window.innerWidth > 900 && hoverMedia.matches;
    }

    function setDropdownState(item, open) {
      item.classList.toggle('is-open', !!open);
      if (open) {
        item.classList.remove('is-dismissed');
        enhancedSubGroups.forEach(function (entry) {
          if (entry.parentItem === item && window.innerWidth <= 900 && entry.isOnWeaponsTree) {
            entry.syncMobileDefault();
          }
        });
      } else {
        enhancedSubGroups.forEach(function (entry) {
          if (entry.parentItem === item) entry.close();
        });
      }
      var toggle = item.querySelector('.nav-drop-toggle');
      if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function dismissDropdown(item) {
      var hovered = canHoverDesktop() && item.matches(':hover');
      item.classList.remove('is-open');
      enhancedSubGroups.forEach(function (entry) {
        if (entry.parentItem === item) entry.close();
      });
      if (hovered) {
        item.classList.add('is-dismissed');
      } else {
        item.classList.remove('is-dismissed');
      }
      var toggle = item.querySelector('.nav-drop-toggle');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }

    function closeAllDropdowns(exceptItem) {
      dropdownItems.forEach(function (item) {
        if (item !== exceptItem) setDropdownState(item, false);
      });
      closeAllSubGroups(exceptItem);
    }

    function dismissAllDropdowns() {
      dropdownItems.forEach(function (item) {
        dismissDropdown(item);
      });
    }
    dismissAllPrimaryFn = dismissAllDropdowns;

    dropdownItems.forEach(function (item) {
      var toggle = item.querySelector('.nav-drop-toggle');
      var menu = item.querySelector('.nav-dropdown');
      if (!toggle || !menu) return;

      toggle.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var willOpen = !item.classList.contains('is-open');
        closeAllDropdowns(item);
        setDropdownState(item, willOpen);
        if (willOpen) {
          closeLangMenuFn(false);
          if (!panel.hidden) setExpanded(false);
        }
      });

      menu.addEventListener('click', function (e) {
        var link = e.target.closest('a[role="menuitem"]');
        if (link) {
          dismissDropdown(item);
        }
      });

      item.addEventListener('mouseenter', function () {
        item.classList.remove('is-dismissed');
        if (canHoverDesktop()) {
          toggle.setAttribute('aria-expanded', 'true');
        }
      });

      item.addEventListener('mouseleave', function () {
        item.classList.remove('is-dismissed');
        if (canHoverDesktop() && !item.classList.contains('is-open')) {
          toggle.setAttribute('aria-expanded', 'false');
        }
      });

      item.addEventListener('focusout', function () {
        setTimeout(function () {
          if (!item.contains(document.activeElement)) {
            var stillHovered = canHoverDesktop() && item.matches(':hover') && !item.classList.contains('is-dismissed');
            item.classList.remove('is-open');
            toggle.setAttribute('aria-expanded', stillHovered ? 'true' : 'false');
            if (!item.matches(':hover')) {
              item.classList.remove('is-dismissed');
            }
          }
        }, 0);
      });

      item.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          var isHoveredOpen = canHoverDesktop() && item.matches(':hover') && !item.classList.contains('is-dismissed');
          var wasOpen = item.classList.contains('is-open') || toggle.getAttribute('aria-expanded') === 'true' || isHoveredOpen;
          if (!wasOpen) return;
          dismissDropdown(item);
          if (item.contains(document.activeElement)) {
            e.preventDefault();
            e.stopPropagation();
            toggle.focus();
          }
        }
      });
    });

    input.addEventListener('focus', function () {
      dismissAllDropdowns();
      closeLangMenuFn(false);
    });

    document.addEventListener('pointerdown', function (e) {
      var insideAny = dropdownItems.some(function (item) { return item.contains(e.target); });
      if (!insideAny) closeAllDropdowns(null);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        dismissAllDropdowns();
      }
    });
  } else {
    input.addEventListener('focus', function () {
      closeLangMenuFn(false);
    });
  }

  // =========================================================
  // Reusable Multilingual Dropdown Controller (Phase 2B Infra)
  // Inactive unless .nav-lang-wrap markup exists in header.
  // Publication status (LANG_STATUS) and exact page mappings
  // (PUBLISHED_PAIRS) are strictly independent.
  // =========================================================
  var SITE_ORIGIN = 'https://anantawiki.app';
  var LANG_STATUS = {
    en: { label: 'English', shortLabel: 'ENG', available: true, home: SITE_ORIGIN + '/' },
    ja: { label: '日本語', shortLabel: '日本語', available: true, home: SITE_ORIGIN + '/ja/' },
    ko: { label: '한국어', shortLabel: '한국어', available: true, home: SITE_ORIGIN + '/ko/' },
    'zh-hant': { label: '繁體中文', shortLabel: '繁中', available: true, home: SITE_ORIGIN + '/zh-hant/' }
  };
  // All 43 zh-Hant pages (including Privacy Policy and Terms of Service) are published.
  var ZH_HANT_ISOLATED_PATHS = {};
  var PUBLISHED_PAIRS = {
    '/': '/ja/',
    '/characters/': '/ja/characters/',
    '/characters/relationships/': '/ja/characters/relationships/',
    '/characters/captain.html': '/ja/characters/captain.html',
    '/characters/richie.html': '/ja/characters/richie.html',
    '/characters/seymour.html': '/ja/characters/seymour.html',
    '/characters/shi-ye.html': '/ja/characters/shi-ye.html',
    '/characters/taffy.html': '/ja/characters/taffy.html',
    '/characters/yinglong.html': '/ja/characters/yinglong.html',
    '/characters/alan.html': '/ja/characters/alan.html',
    '/characters/garm.html': '/ja/characters/garm.html',
    '/characters/ringo.html': '/ja/characters/ringo.html',
    '/characters/anonym.html': '/ja/characters/anonym.html',
    '/characters/hendrick.html': '/ja/characters/hendrick.html',
    '/characters/mechanika.html': '/ja/characters/mechanika.html',
    '/characters/mimiko.html': '/ja/characters/mimiko.html',
    '/characters/lykaia.html': '/ja/characters/lykaia.html',
    '/characters/bai-jing.html': '/ja/characters/bai-jing.html',
    '/characters/you-zhi.html': '/ja/characters/you-zhi.html',
    '/characters/cheng-niang.html': '/ja/characters/cheng-niang.html',
    '/guides/': '/ja/guides/',
    '/guides/beginners-guide.html': '/ja/guides/beginners-guide.html',
    '/guides/combat-guide.html': '/ja/guides/combat-guide.html',
    '/guides/exploration-guide.html': '/ja/guides/exploration-guide.html',
    '/locations/': '/ja/locations/',
    '/weapons/': '/ja/weapons/',
    '/items/': '/ja/items/',
    '/missions/': '/ja/missions/',
    '/mechanics/': '/ja/mechanics/',
    '/factions/': '/ja/factions/',
    '/worldview/': '/ja/worldview/',
    '/release-date/': '/ja/release-date/',
    '/system-requirements/': '/ja/system-requirements/',
    '/pre-registration/': '/ja/pre-registration/',
    '/codes/': '/ja/codes/',
    '/download/': '/ja/download/',
    '/multiplayer/': '/ja/multiplayer/',
    '/is-ananta-gacha/': '/ja/is-ananta-gacha/',
    '/news/': '/ja/news/',
    '/news/ps5-8-minute-gameplay-overview.html': '/ja/news/ps5-8-minute-gameplay-overview.html',
    '/news/ananta-dlss-4-5-support.html': '/ja/news/ananta-dlss-4-5-support.html',
    '/news/global-release-january-15-2027.html': '/ja/news/global-release-january-15-2027.html',
    '/news/gameplay-video-breakdown.html': '/ja/news/gameplay-video-breakdown.html',
    '/news/gameplay-trailer-analysis.html': '/ja/news/gameplay-trailer-analysis.html',
    '/about/': '/ja/about/',
    '/contact/': '/ja/contact/',
    '/privacy/': '/ja/privacy/',
    '/terms/': '/ja/terms/'
  };

  function normalizePathname(pathname) {
    var p = String(pathname || '/').split('?')[0].split('#')[0];
    if (!p || p.charAt(0) !== '/') p = '/' + p;
    if (p === '/index.html') return '/';
    if (p.slice(-11) === '/index.html') return p.slice(0, -10);
    return p;
  }

  function resolveLanguageMenu(pathname, currentLang, statusOverride, pairsOverride) {
    var status = statusOverride || LANG_STATUS;
    var pairs = pairsOverride || PUBLISHED_PAIRS;
    var rawCur = String(currentLang || 'en').toLowerCase();
    var cur = rawCur.indexOf('ja') === 0 ? 'ja' : (rawCur.indexOf('ko') === 0 ? 'ko' : (rawCur.indexOf('zh') === 0 ? 'zh-hant' : 'en'));
    var normPath = normalizePathname(pathname);

    // Strip any active /ja, /ko, or /zh-hant prefix only to look up verified entries in pairs.
    var enBasePath = null;
    if (cur === 'en') {
      enBasePath = normPath;
    } else if (cur === 'ja') {
      Object.keys(pairs).forEach(function (enPath) {
        if (normalizePathname(pairs[enPath]) === normPath) enBasePath = normalizePathname(enPath);
      });
    } else if (cur === 'ko') {
      Object.keys(pairs).forEach(function (enPath) {
        if (normalizePathname('/ko' + enPath) === normPath) enBasePath = normalizePathname(enPath);
      });
    } else if (cur === 'zh-hant') {
      Object.keys(pairs).forEach(function (enPath) {
        if (normalizePathname('/zh-hant' + enPath) === normPath) enBasePath = normalizePathname(enPath);
      });
    }

    var order = ['en', 'ja', 'ko', 'zh-hant'];
    return order.map(function (code) {
      var cfg = status[code] || { label: code, available: false, home: null };
      var active = code === cur;

      if (!cfg.available && !active) {
        return { code: code, label: cfg.label, available: false, active: false, href: null };
      }

      if (code === 'en') {
        if (active) {
          return { code: 'en', label: 'English', available: true, active: true, href: SITE_ORIGIN + normPath };
        }
        if (enBasePath && pairs[enBasePath]) {
          return { code: 'en', label: 'English', available: true, active: false, href: SITE_ORIGIN + enBasePath };
        }
        return { code: 'en', label: 'English Home', available: true, active: false, href: (cfg.home || SITE_ORIGIN + '/') };
      }

      if (code === 'ja') {
        if (active) {
          return { code: 'ja', label: '日本語', available: true, active: true, href: SITE_ORIGIN + normPath };
        }
        if (enBasePath && pairs[enBasePath]) {
          return { code: 'ja', label: '日本語', available: true, active: false, href: SITE_ORIGIN + normalizePathname(pairs[enBasePath]) };
        }
        return { code: 'ja', label: '日本語トップ', available: true, active: false, href: (cfg.home || SITE_ORIGIN + '/ja/') };
      }

      if (code === 'ko') {
        if (active) {
          return { code: 'ko', label: '한국어', available: true, active: true, href: SITE_ORIGIN + normPath };
        }
        if (enBasePath && pairs[enBasePath]) {
          return { code: 'ko', label: '한국어', available: true, active: false, href: SITE_ORIGIN + normalizePathname('/ko' + enBasePath) };
        }
        return { code: 'ko', label: '한국어 홈', available: true, active: false, href: (cfg.home || SITE_ORIGIN + '/ko/') };
      }

      // code === 'zh-hant'
      if (active) {
        return { code: 'zh-hant', label: '繁體中文', available: true, active: true, href: SITE_ORIGIN + normPath };
      }
      if (enBasePath && pairs[enBasePath] && !ZH_HANT_ISOLATED_PATHS[enBasePath]) {
        return { code: 'zh-hant', label: '繁體中文', available: true, active: false, href: SITE_ORIGIN + normalizePathname('/zh-hant' + enBasePath) };
      }
      return { code: 'zh-hant', label: '繁體中文首頁', available: true, active: false, href: (cfg.home || SITE_ORIGIN + '/zh-hant/') };
    });
  }

  // Expose read-only config/resolver for local verification harnesses (no side effects).
  window.AnantaI18n = {
    lang: lang,
    searchIndexUrl: indexUrl,
    getLangStatus: function () { return JSON.parse(JSON.stringify(LANG_STATUS)); },
    getPublishedPairs: function () { return JSON.parse(JSON.stringify(PUBLISHED_PAIRS)); },
    resolveLanguageMenu: resolveLanguageMenu
  };

  var langWrap = document.querySelector('.nav-lang-wrap');
  if (langWrap) {
    var langBtn = langWrap.querySelector('.nav-lang-btn');
    var langMenu = langWrap.querySelector('.nav-lang-menu');
    var langLabel = langWrap.querySelector('.nav-lang-label');
    var rawActive = (langWrap.getAttribute('data-current-lang') || lang).toLowerCase();
    var activeLang = rawActive.indexOf('ja') === 0 ? 'ja' : (rawActive.indexOf('ko') === 0 ? 'ko' : (rawActive.indexOf('zh') === 0 ? 'zh-hant' : 'en'));

    if (langBtn && langMenu) {
      if (langLabel) {
        var curCfg = LANG_STATUS[activeLang] || LANG_STATUS.en;
        langLabel.textContent = '';
        var fullSpan = document.createElement('span');
        fullSpan.className = 'nav-lang-label-full';
        fullSpan.textContent = curCfg.label;
        var shortSpan = document.createElement('span');
        shortSpan.className = 'nav-lang-label-short';
        shortSpan.setAttribute('aria-hidden', 'true');
        shortSpan.textContent = curCfg.shortLabel || curCfg.label;
        langLabel.appendChild(fullSpan);
        langLabel.appendChild(shortSpan);
      }

      function renderLangMenu() {
        var entries = resolveLanguageMenu(window.location.pathname, activeLang);
        langMenu.textContent = '';
        entries.forEach(function (entry) {
          if (entry.available && entry.href) {
            var a = document.createElement('a');
            a.className = 'nav-lang-option' + (entry.active ? ' is-active' : '');
            a.href = entry.href;
            a.setAttribute('role', 'menuitem');
            a.setAttribute('hreflang', entry.code === 'ja' ? 'ja-JP' : (entry.code === 'ko' ? 'ko-KR' : (entry.code === 'zh-hant' ? 'zh-Hant' : 'en')));
            if (entry.active) a.setAttribute('aria-current', 'page');

            var txtSpan = document.createElement('span');
            txtSpan.textContent = entry.label;
            a.appendChild(txtSpan);

            if (entry.active) {
              var check = document.createElement('span');
              check.className = 'nav-lang-check';
              check.setAttribute('aria-hidden', 'true');
              check.textContent = '✓';
              a.appendChild(check);
            }
            langMenu.appendChild(a);
          } else {
            var disabledEl = document.createElement('span');
            disabledEl.className = 'nav-lang-option is-disabled';
            disabledEl.setAttribute('role', 'menuitem');
            disabledEl.setAttribute('aria-disabled', 'true');
            disabledEl.setAttribute('tabindex', '-1');
            disabledEl.textContent = entry.label;
            langMenu.appendChild(disabledEl);
          }
        });
      }

      function getEnabledLangItems() {
        return Array.prototype.slice.call(
          langMenu.querySelectorAll('a.nav-lang-option[role="menuitem"]:not([aria-disabled="true"])')
        );
      }

      function setLangMenuOpen(open, restoreFocus) {
        langWrap.classList.toggle('is-open', !!open);
        langBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        langMenu.hidden = !open;
        if (open) {
          renderLangMenu();
          dismissAllPrimaryFn();
          if (!panel.hidden) setExpanded(false);
        } else if (restoreFocus) {
          langBtn.focus();
        }
      }

      closeLangMenuFn = function (restoreFocus) {
        if (!langMenu.hidden) setLangMenuOpen(false, !!restoreFocus);
      };

      langBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var willOpen = langMenu.hidden;
        setLangMenuOpen(willOpen, false);
        if (willOpen) {
          var enabled = getEnabledLangItems();
          if (enabled.length) enabled[0].focus();
        }
      });

      langBtn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          setLangMenuOpen(true, false);
          var enabled = getEnabledLangItems();
          if (enabled.length) {
            enabled[e.key === 'ArrowUp' ? enabled.length - 1 : 0].focus();
          }
        } else if (e.key === 'Escape' && !langMenu.hidden) {
          e.preventDefault();
          e.stopPropagation();
          setLangMenuOpen(false, true);
        }
      });

      langMenu.addEventListener('keydown', function (e) {
        var enabled = getEnabledLangItems();
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setLangMenuOpen(false, true);
          return;
        }
        if (!enabled.length) return;
        var idx = enabled.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          enabled[(idx + 1 + enabled.length) % enabled.length].focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          enabled[(idx - 1 + enabled.length) % enabled.length].focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          enabled[0].focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          enabled[enabled.length - 1].focus();
        }
      });

      langMenu.addEventListener('click', function (e) {
        var disabled = e.target.closest('[aria-disabled="true"]');
        if (disabled) {
          e.preventDefault();
          e.stopPropagation();
        }
      });

      langWrap.addEventListener('focusout', function () {
        setTimeout(function () {
          if (!langWrap.contains(document.activeElement) && !langMenu.hidden) {
            setLangMenuOpen(false, false);
          }
        }, 0);
      });

      document.addEventListener('pointerdown', function (e) {
        if (!langWrap.contains(e.target) && !langMenu.hidden) {
          setLangMenuOpen(false, false);
        }
      });

      renderLangMenu();
    }
  }
})();
