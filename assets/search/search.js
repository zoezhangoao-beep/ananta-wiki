(function () {
  var wrap = document.querySelector('.nav-search-wrap');
  var input = document.getElementById('header-search');
  var clearBtn = document.getElementById('header-search-clear');
  var panel = document.getElementById('nav-search-results');

  if (!wrap || !input || !panel) return;

  var basePath = wrap.getAttribute('data-search-base') || '';
  var indexUrl = basePath + 'assets/search/search-index.json';
  var MAX_RESULTS = 8;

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

  var BROWSE_CATEGORIES = [
    { label: 'Characters', url: 'characters/' },
    { label: 'Missions & Quests', url: 'missions/' },
    { label: 'Game Mechanics', url: 'mechanics/' },
    { label: 'Weapons', url: 'weapons/' },
    { label: 'Items', url: 'items/' },
    { label: 'Locations', url: 'locations/' },
    { label: 'Guides', url: 'guides/' }
  ];

  function resolveHref(relUrl) {
    return basePath + relUrl;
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
            keywords: kws.map(function (k) { return String(k).toLowerCase(); }),
            rank: typeof item.rank === 'number' ? item.rank : 2,
            _titleL: String(item.title || '').toLowerCase(),
            _catL: String(item.category || '').toLowerCase(),
            _sumL: String(item.summary || '').toLowerCase(),
            _kwL: kws.join(' ').toLowerCase(),
            _haystack: [item.title, item.category, item.summary, kws.join(' ')].join(' ').toLowerCase()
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
    var queryL = query.trim().toLowerCase();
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
      return a.item.title.localeCompare(b.item.title);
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
      errP.textContent = 'Search index could not be loaded in this context.';
      var errSub = document.createElement('p');
      errSub.className = 'nav-search-empty-sub';
      errSub.textContent = 'Browse any Wiki section directly below:';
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
      emptyTitle.appendChild(document.createTextNode('No Wiki entries matched '));
      var strongQ = document.createElement('strong');
      strongQ.textContent = '"' + trimmed + '"';
      emptyTitle.appendChild(strongQ);
      emptyTitle.appendChild(document.createTextNode('.'));

      var emptySub = document.createElement('p');
      emptySub.className = 'nav-search-empty-sub';
      emptySub.textContent = 'Try a character name (Captain, Taffy), city (Nova City, Weilan Lake), mechanic (3C), or browse a category:';

      var resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'nav-search-reset';
      resetBtn.textContent = 'Clear Search';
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

    var tokens = trimmed.toLowerCase().split(/\s+/).filter(Boolean);

    var meta = document.createElement('div');
    meta.className = 'nav-search-meta';
    var leftMeta = document.createElement('span');
    var countStrong = document.createElement('strong');
    countStrong.textContent = String(matches.length);
    leftMeta.appendChild(countStrong);
    leftMeta.appendChild(document.createTextNode(
      ' matching ' + (matches.length === 1 ? 'entry' : 'entries') + ' for "' + trimmed + '"'
    ));
    var rightMeta = document.createElement('span');
    rightMeta.textContent = matches.length > MAX_RESULTS ? ('Top ' + MAX_RESULTS + ' shown') : (shown.length + ' shown');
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
    foot.innerHTML = '<span><span class="nav-search-kbd">↑</span> <span class="nav-search-kbd">↓</span> Navigate · <span class="nav-search-kbd">Enter</span> Open</span><span><span class="nav-search-kbd">Esc</span> Close</span>';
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
  if (dropdownItems.length) {
    var hoverMedia = window.matchMedia('(hover: hover)');

    function canHoverDesktop() {
      return window.innerWidth > 900 && hoverMedia.matches;
    }

    function setDropdownState(item, open) {
      item.classList.toggle('is-open', !!open);
      if (open) item.classList.remove('is-dismissed');
      var toggle = item.querySelector('.nav-drop-toggle');
      if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function dismissDropdown(item) {
      var hovered = canHoverDesktop() && item.matches(':hover');
      item.classList.remove('is-open');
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
    }

    function dismissAllDropdowns() {
      dropdownItems.forEach(function (item) {
        dismissDropdown(item);
      });
    }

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
        if (willOpen && !panel.hidden) {
          setExpanded(false);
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
  }
})();
