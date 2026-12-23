/* 잠만보 화면 추가 기능 v6 — 화면 코드(Apps Script Index.html)는 고치지 않고 덧붙입니다.
 *  (v6) 미니게임 메뉴 · 홈 카드를 시트 '미니게임목록' 으로 설정(순서 · 숨김 · 이름 …)
 *  (v5) 게임 목록을 games.js 로 옮김 · 홈 카드는 최근에 한 게임 5개 + 오락실 · NEW 표시
 *  1) 홈의 '폰 홈 화면에 추가' 안내 카드 숨김
 *  2) 미니게임 들어가는 곳: 상단 바 '미니게임' 버튼 → 메뉴(티츄 · 순서 룰렛 · 타이머 · 사운드보드 · 장소 지도 · 탱쫄 판별기↗) + 홈 화면 카드
 *     (v3) 예전 '티츄' 버튼 자리. 새 미니게임은 아래 GAMES 에 한 줄 추가
 *  3) (v2) 디자인 테마(theme.css)용 손질: 탭·버튼 아이콘을 선 아이콘(SVG)으로, 로고 자리, 글꼴(Pretendard)
 *  4) (v4) ↻ 새로고침 버튼 = 페이지 전체 새로고침 (hardRefresh)
 * index.html 의 boot() 가 router.js 다음에 이 파일을 넣습니다. 화면 코드의 render 가 없으면 조용히 끔.
 */
(function (ROOT) {
  document.addEventListener('touchstart', function () {}, { passive: true });   // 아이폰: 듣는 곳이 있어야 누르는 동안의 모양(:active)이 보임
  // (v5) 게임 목록은 games.js 한 곳에 (오락실 arcade/ 와 같이 씀). 시작 페이지가 예전 것이어도 되게 여기서 불러 온 뒤 시작
  if (!window.JMB_GAME_LIST) {
    var gs = document.createElement('script');
    gs.src = ROOT + 'games.js?v=' + encodeURIComponent((window.JMB_CONFIG && JMB_CONFIG.version) || '1');
    gs.onload = gs.onerror = function () { run(ROOT); };
    document.head.appendChild(gs);
  } else run(ROOT);
function run(ROOT) {
  var GAMES = window.JMB_GAME_LIST ? window.JMB_GAME_LIST(ROOT) : [];
  var TODAY_ = (function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); })();
  function attrs(g) { return 'href="' + g.href + '" data-g="' + g.id + '"' + (g.ext ? ' target="_blank" rel="noopener"' : ''); }
  function esc_(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function nm(g) { return esc_(g.name) + (g.ext ? ' <span class="jmb-ext" aria-label="새 창">↗</span>' : '') + (g.soon ? ' <span class="jmb-soon">' + g.soon + '</span>' : (g.isNew && g.isNew >= TODAY_ ? ' <span class="jmb-new">NEW</span>' : '')) + (g.dev ? ' <span class="jmb-adm">개발자</span>' : g.admin ? ' <span class="jmb-adm">운영진</span>' : ''); }
  // 최근에 한 게임 (arcade.js 가 기기에 남김) — 홈 카드 순서에 씀
  function playLog() { try { return JSON.parse(localStorage.getItem('jmb_arcade_log') || '{}') || {}; } catch (e) { return {}; } }
  function isAdm() { return !!window.ADMIN_PW; }   // auth.js isAdmin() 과 같은 기준
  var IS_PROD = /^\/jammanbo\/$/.test(ROOT);
  function isDev() { return !!(window.JMB_AUTH && JMB_AUTH.isDev && JMB_AUTH.isDev()); }
  /* (v6) 시트 '미니게임목록'(운영진이 직접 고침)의 설정을 코드 기본 목록 위에 덮어씀: 순서 · 숨김 · 공개범위 · 홈카드 · 이름 · 설명 · 이모지 · NEW.
   * 데이터는 화면의 getData 가 주는 D.menu (없으면 기기에 저장된 마지막 값). 설정이 없거나 이상하면 기본 목록 그대로. beta(테스트 전용)는 시트로 못 바꿈 */
  function menuCfg() {
    var m = window.D && window.D.menu;
    if (!m) { try { var c = JSON.parse(localStorage.getItem('jmb_data_v2') || 'null'); m = c && c.d && c.d.menu; } catch (e) {} }
    return m && m.length ? m : null;
  }
  function listAll() {
    var m = menuCfg(); if (!m) return GAMES;
    var by = {}; m.forEach(function (r) { by[r[0]] = r; });
    return GAMES.map(function (g, i) {
      var r = by[g.id], x = {}, k; for (k in g) x[k] = g[k];
      x._i = i; x._o = 1e6 + i;
      if (!r) return x;
      if (typeof r[1] === 'number') x._o = r[1];
      if (r[2] === 0) x._off = true;
      if (r[3] === 'all') { x.dev = false; x.admin = false; } else if (r[3] === 'admin') { x.dev = false; x.admin = true; } else if (r[3] === 'dev') { x.dev = true; x.admin = false; }
      if (r[4] === 0) x.home = false; else if (r[4] === 1) x.home = true;
      if (r[5]) x.name = r[5]; if (r[6]) x.desc = r[6]; if (r[7]) x.emoji = r[7]; if (r[8]) x.isNew = r[8];
      return x;
    }).sort(function (a, b) { return (a._o - b._o) || (a._i - b._i); });
  }
  function shown() { var a = isAdm(), d = isDev(); return listAll().filter(function (g) { return !g._off && (!g.admin || a) && (!g.dev || d) && (!g.beta || !IS_PROD); }); }

  // 글꼴: 늦게 와도 화면은 먼저 뜸 (시스템 글꼴로 보이다가 바뀜)
  if (!document.getElementById('jmbFont')) {
    var f = document.createElement('link');
    f.id = 'jmbFont'; f.rel = 'stylesheet';
    f.href = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';
    document.head.appendChild(f);
  }

  var st = document.createElement('style');
  st.textContent =
    '.card:has(#openA2hs){display:none!important}' +
    '.jmb-tichu-btn{white-space:nowrap}' +
    /* 홈 미니게임 */
    '.card.gbox{padding:6px 8px 18px}' +
    '.gday{display:flex;align-items:center;gap:14px;padding:14px 12px;border-radius:14px;text-decoration:none;color:inherit}' +
    '.gday:hover{background:var(--fill)}' +
    '.gday .tx{flex:1;min-width:0}' +
    '.gday b{display:block;font-size:17px;font-weight:700;letter-spacing:-.025em;line-height:1.4}' +
    '.gday small{display:block;font-size:13.5px;line-height:1.45;color:var(--muted)}' +
    '.gday .go{font-size:22px;line-height:1;color:var(--muted)}' +
    '.gbox .ic{width:48px;height:48px;border-radius:15px;display:inline-flex;align-items:center;justify-content:center;font-size:24px;flex:none;transition:transform .12s}' +
    '.gapps{display:grid;grid-template-columns:repeat(var(--cols,4),minmax(0,1fr));gap:16px 2px;margin:0 4px}' +
    '.gday+.gapps{margin:4px 12px 0;padding-top:18px;border-top:1px solid var(--line)}' +
    '.gapp{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;text-decoration:none;color:inherit}' +
    '.gapp:active .ic,.gday:active .ic{transform:scale(.94)}' +
    '.gapp b{margin-top:8px;font-size:12.5px;font-weight:500;line-height:1.35;color:var(--ink2);letter-spacing:-.02em}' +
    '@media(max-width:350px){.gapp .ic{width:42px;height:42px;border-radius:13px}.gapp .dot{margin-left:14px!important}}' +
    '.gapp small{font-size:11px;line-height:1.35;color:var(--muted)}' +
    '.gapp .dot{position:absolute;top:-3px;left:50%;margin-left:17px;width:10px;height:10px;border-radius:50%;background:#e5484d;box-shadow:0 0 0 2px var(--surface)}' +
    /* 미니게임 메뉴 */
    '.jmb-mini-menu{position:fixed;z-index:60;min-width:250px;max-width:calc(100vw - 24px);background:var(--surface,#fff);color:var(--ink,#191f28);border:1px solid var(--line,#e5e8ee);border-radius:16px;' +
      'box-shadow:0 12px 32px rgba(16,24,40,.18);padding:6px;transform-origin:top right;animation:jmbMenuIn .16s cubic-bezier(.2,1,.3,1) both;' +
      'overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}' +
    '@keyframes jmbMenuIn{from{opacity:0;transform:scale(.92) translateY(-6px)}}' +
    '.jmb-mini-menu .hd{font-size:12px;font-weight:700;color:var(--muted,#8b95a1);padding:6px 10px 4px}' +
    '.jmb-mini-menu a{display:flex;align-items:center;gap:12px;padding:10px;border-radius:12px;text-decoration:none;color:inherit}' +
    '.jmb-mini-menu a:hover,.jmb-mini-menu a:focus-visible{background:var(--surface2,#f2f4f7);outline:0}' +
    '.jmb-mini-menu .ic{width:40px;height:40px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:21px;flex:none}' +
    '.jmb-mini-menu b{display:block;font-size:15px;letter-spacing:-.02em}' +
    '.jmb-mini-menu small{display:block;font-size:12.5px;color:var(--muted,#8b95a1);font-weight:500;margin-top:1px}' +
    '.jmb-mini-btn[aria-expanded="true"]{background:var(--surface2,#f2f4f7)!important}' +
    'html.xl .jmb-mini-btn[aria-expanded="true"],html.xl .jmb-mini-btn[aria-expanded="true"] *{color:var(--ink,#191f28)!important}' +   // 오피스 모드는 머리글 단추 글자가 흰색 → 열렸을 때(밝은 바탕)만 진하게
    '.jmb-ext{font-size:.8em;opacity:.55;font-weight:600}' +
    '.jmb-soon{display:inline-block;font-size:10px;font-weight:800;padding:1px 6px;border-radius:4px;background:#e9b44c;color:#2c1d06;vertical-align:2px;letter-spacing:0;white-space:nowrap}' +
    '.jmb-new{display:inline-block;font-size:10px;font-weight:800;padding:0 5px;border-radius:999px;background:#e5484d;color:#fff;vertical-align:2px;letter-spacing:0}' +
    '.jmb-adm{display:inline-block;font-size:10.5px;font-weight:800;padding:0 6px;border-radius:999px;background:var(--surface2,#f2f4f7);color:var(--muted,#8b95a1);vertical-align:2px;letter-spacing:0}' +
    '@media (prefers-color-scheme: dark){.jmb-mini-menu{box-shadow:0 12px 32px rgba(0,0,0,.55)}}' +
    '@media (prefers-reduced-motion: reduce){.jmb-mini-menu{animation:none}}';
  function isDark() { return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches; }
  document.head.appendChild(st);

  // 선 아이콘 (24x24, stroke) — 탭 data-v 이름과 같게
  var P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
    members: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18 14.8c2 .7 3.2 2.5 3.5 5.2"/>',
    records: '<rect x="3.5" y="4.5" width="17" height="16" rx="2.5"/><path d="M3.5 9.5h17"/><path d="M8 2.5v4M16 2.5v4"/><path d="M7.5 13.5h3M7.5 16.5h6"/>',
    games: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
    stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    board: '<path d="M20.5 11.5a8 8 0 0 1-11.8 7.1L3.5 20l1.4-4.9A8 8 0 1 1 20.5 11.5Z"/>',
    left: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M9 8l-4 4 4 4M5 12h10"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>',
    play: '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor" stroke="none"/><circle cx="17.5" cy="13.8" r="1" fill="currentColor" stroke="none"/>',
    cards: '<rect x="2.5" y="6" width="11" height="15" rx="2" transform="rotate(-12 8 13.5)"/><rect x="9.5" y="3.5" width="11" height="15" rx="2"/><path d="M15 8.5l1.6 2.2L15 13l-1.6-2.3z"/>'
  };
  function svg(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[name] + '</svg>';
  }

  /* 상단 '미니게임' 버튼 + 메뉴 */
  var menu = null;
  function closeMenu() {
    if (!menu) return;
    menu.parentNode && menu.parentNode.removeChild(menu); menu = null;
    var b = document.getElementById('jmbTichuBtn'); if (b) b.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onScroll, true);
  }
  /* 화면보다 긴 목록은 메뉴 안에서 스크롤 — 예전에는 스크롤하면 메뉴가 닫혀서 아래 항목을 못 봤음 */
  var menuW = 0;
  function fitMenu() {
    if (!menu) return;
    var vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight, top = parseInt(menu.style.top, 10) || 0;
    menu.style.maxHeight = Math.max(160, vh - top - 12) + 'px';
  }
  function onScroll(e) { if (menu && menu.contains(e.target)) return; closeMenu(); }   // 메뉴 안 스크롤은 무시, 페이지(메뉴 밖)가 스크롤되면 닫기
  function onResize() { if (!menu) return; if (window.innerWidth !== menuW) closeMenu(); else fitMenu(); }   // 폰 주소창이 접히고 펴지는 높이 변화는 유지, 가로·세로 전환이면 닫기
  function outside(e) { if (menu && !menu.contains(e.target) && !e.target.closest('#jmbTichuBtn')) closeMenu(); }
  function onKey(e) {
    if (!menu) return;
    if (e.key === 'Escape') { closeMenu(); var b = document.getElementById('jmbTichuBtn'); if (b) b.focus(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var items = menu.querySelectorAll('a'), i = Array.prototype.indexOf.call(items, document.activeElement);
      i = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[i].focus(); e.preventDefault();
    }
  }
  function openMenu(btn) {
    if (menu) { closeMenu(); return; }
    menu = document.createElement('div');
    menu.className = 'jmb-mini-menu'; menu.setAttribute('role', 'menu'); menu.id = 'jmbMiniMenu';
    var dark = isDark();
    menu.innerHTML = '<div class="hd">미니게임</div>' + shown().map(function (g) {
      return '<a role="menuitem" ' + attrs(g) + '><span class="ic" style="background:' + (dark ? g.bgDark : g.bg) + '">' + (g.icon || esc_(g.emoji)) + '</span><span><b>' + nm(g) + '</b><small>' + esc_(g.desc) + '</small></span></a>';
    }).join('');
    document.body.appendChild(menu);
    var r = btn.getBoundingClientRect(), mw = menu.offsetWidth;
    menu.style.top = Math.round(r.bottom + 6) + 'px';
    menu.style.left = Math.round(Math.max(12, Math.min(window.innerWidth - mw - 12, r.right - mw))) + 'px';
    menuW = window.innerWidth; fitMenu();
    btn.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, true);
    var first = menu.querySelector('a'); if (first && btn.matches(':focus-visible')) first.focus();
  }

  function icons() {
    var tabs = document.querySelectorAll('#tabs .tab[data-v]');
    for (var i = 0; i < tabs.length; i++) {
      var ic = tabs[i].querySelector('.ic'), v = tabs[i].getAttribute('data-v');
      if (ic && P[v] && !ic.querySelector('svg')) ic.innerHTML = svg(v);
    }
    var ref = document.getElementById('btnRefresh');
    if (ref && !ref.querySelector('svg')) { ref.innerHTML = svg('refresh'); ref.setAttribute('aria-label', '새로고침'); }
    if (ref && !ref.jmbHard) {   // ↻ 를 페이지 전체 새로고침으로 (안 되는 경우엔 화면 코드의 원래 동작 = 데이터만 새로)
      ref.jmbHard = true;
      var dataOnly = ref.onclick;
      ref.onclick = function (e) { if (!hardRefresh() && dataOnly) dataOnly.call(this, e); };
    }
    var brand = document.getElementById('brand');   // 🎲 글자 대신 로고(theme.css)
    if (brand && brand.firstChild && brand.firstChild.nodeType === 3 && /🎲/.test(brand.firstChild.nodeValue)) {
      brand.firstChild.nodeValue = brand.firstChild.nodeValue.replace(/🎲\s*/, '');
    }
  }

  /* ↻ 새로고침: 데이터뿐 아니라 페이지 자체를 다시 열어 시작 페이지 파일·화면 코드·데이터를 모두 최신으로
   *  - 이 사이트 범위의 정적 파일 캐시(sw.js)를 비우고 다시 열기 → index.html 이 표시(jmb_hard_reload)를 보고 화면 코드·데이터를 새로 받음
   *  - 비밀번호로 켠 운영진 모드는 다시 열면 풀리므로, 그때와 인터넷이 끊겼을 때는 false (→ 데이터만 새로) */
  function hardRefresh() {
    var pw = window.ADMIN_PW;
    if ((pw && String(pw).indexOf('kk.') !== 0) || navigator.onLine === false) return false;
    try { sessionStorage.setItem('jmb_hard_reload', '1'); } catch (e) {}
    var clear = window.caches ? caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k.indexOf('jmb-static-') === 0 && k.slice(k.indexOf(':') + 1) === ROOT; })
        .map(function (k) { return caches.delete(k); }));
    }) : Promise.resolve();
    // 브라우저도 GitHub 파일을 최대 10분 들고 있으므로, 시작 페이지·설정 파일은 서버에서 다시 받아 둔 뒤 열기
    clear.catch(function () {}).then(function () {
      return Promise.all(['', 'config.js'].map(function (u) { return fetch(ROOT + u, { cache: 'reload' }).catch(function () {}); }));
    }).then(function () { location.reload(); });
    return true;
  }

  function header() {
    if (document.getElementById('jmbTichuBtn')) return;
    var ref = document.getElementById('btnRefresh');
    if (!ref || !ref.parentNode) return;
    var b = document.createElement('button');
    // id·class 는 예전 티츄 버튼 것을 그대로 씀 (theme.css 의 모양·좁은 화면 규칙 재사용)
    b.id = 'jmbTichuBtn'; b.className = 'btn sm jmb-tichu-btn jmb-mini-btn'; b.type = 'button';
    b.title = '미니게임 (티츄 · 순서 룰렛 · 탱쫄 판별기)'; b.setAttribute('aria-label', '미니게임');
    b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'jmbMiniMenu');
    b.innerHTML = svg('play') + '<span class="lbl">미니게임</span>';
    b.onclick = function (e) { e.stopPropagation(); openMenu(b); };
    ref.parentNode.insertBefore(b, ref);
  }

  function home() {
    var a2 = document.getElementById('openA2hs');
    if (a2) { var c = a2.closest('.card'); if (c) c.style.display = 'none'; }
    if (typeof VIEW !== 'undefined' && VIEW !== 'home') return;
    var view = document.getElementById('view');
    if (!view) return;
    var old = document.getElementById('jmbMiniCards'), adm = (isAdm() ? '1' : '0') + (isDev() ? 'd' : '');
    if (old) { if (old.getAttribute('data-adm') === adm) return; old.parentNode.removeChild(old); }   // 운영진 모드가 바뀌면 다시 그림
    var box = document.createElement('section');
    box.id = 'jmbMiniCards'; box.setAttribute('data-adm', adm);
    // 꼬맨틀은 매일 새 문제라 '오늘의 …' 한 줄로, 나머지는 앱 아이콘처럼 이름만
    var list = shown().filter(function (g) { return g.home !== false; });
    var day = list.filter(function (g) { return g.id === 'semantle'; })[0], hub = list.filter(function (g) { return g.hub; })[0];
    var apps = list.filter(function (g) { return !g.hub && g !== day; });
    if (hub) {   // 오락실이 보이는 곳에서는 7개 + 오락실: 최근에 한 게임 먼저, 그다음 목록 순서 (게임이 늘어도 홈이 길어지지 않게)
      var log = playLog();
      apps = apps.filter(function (g) { return !g.ext; }).map(function (g, i) { return { g: g, i: i, t: (log[g.id] && log[g.id].last) || 0 }; })
        .sort(function (a, b) { return (b.t - a.t) || (a.i - b.i); }).slice(0, 7).map(function (x) { return x.g; }).concat([hub]);
    }
    var n = apps.length, dark = isDark();
    var ic = function (g) { return '<span class="ic" style="background:' + (dark ? g.bgDark : g.bg) + '">' + (g.icon || esc_(g.emoji)) + '</span>'; };
    box.innerHTML = '<h2>미니게임</h2><div class="card gbox">' +
      (day ? '<a class="gday" ' + attrs(day) + '>' + ic(day) + '<span class="tx"><b>오늘의 ' + esc_(day.name) + '</b><small>' + esc_(day.desc) + '</small></span><span class="go" aria-hidden="true">›</span></a>' : '') +
      (n ? '<div class="gapps" style="--cols:' + (n <= 5 ? n : n === 6 ? 3 : 4) + '">' + apps.map(function (g) {
        var who = g.soon || (g.dev ? '개발자' : g.admin ? '운영진' : '');
        return '<a class="gapp" ' + attrs(g) + ' title="' + esc_(g.desc) + '">' + ic(g) + (!g.soon && g.isNew && g.isNew >= TODAY_ ? '<i class="dot" role="img" aria-label="새 게임"></i>' : '') +
          '<b>' + esc_(g.name) + (g.ext ? ' ↗' : '') + '</b>' + (who ? '<small>' + esc_(who) + '</small>' : '') + '</a>';
      }).join('') + '</div>' : '') + '</div>';
    var spot = document.getElementById('homeGames'), tiles = view.querySelector('.tiles');   // 자리는 화면 코드(vHome)가 정해 둠, 예전 화면 코드면 숫자 타일 뒤
    if (spot) spot.appendChild(box);
    else if (tiles) view.insertBefore(box, tiles.nextSibling);
    else view.insertBefore(box, view.firstChild);
  }

  /* 꼬맨틀 카드 문구: 오늘 몇 명이 맞혔는지 · 아직 안 푼 사람 (메인 서버 semBrief, 5분 캐시, 실패해도 카드는 그대로) */
  function semCardText(b) {
    var n = b.solvedToday || 0;
    if (!b.ready) return '오늘 문제를 준비하고 있어요';
    if (b.done) return '오늘 문제를 풀었어요 · ' + n + '명 정답';
    return (n ? '오늘 ' + n + '명이 맞혔어요' : '아직 맞힌 사람이 없어요') + (b.streak ? ' · ' + b.streak + '일 연속 이어 가기' : ' · 아직 안 풀었다면?');
  }
  function semBrief() {
    try {
      var els = document.querySelectorAll('a[data-g="semantle"] small');
      if (!els.length || !window.JMB_CONFIG || !JMB_CONFIG.api) return;
      var put = function (b) { for (var i = 0; i < els.length; i++) els[i].textContent = semCardText(b); };
      var c = null; try { c = JSON.parse(sessionStorage.getItem('jmb_sem_brief') || 'null'); } catch (e) {}
      if (c && Date.now() - c.t < 300000) return put(c.b);
      var tok = window.JMB_AUTH && JMB_AUTH.token ? JMB_AUTH.token() : '';
      var beta = !/^\/jammanbo\/$/.test(ROOT);   // 화면 안쪽 JMB_CONFIG 에는 env 가 없어 ROOT 로 구분
      fetch(JMB_CONFIG.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'semBrief', args: [tok || ''], env: beta ? 'beta' : undefined }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j && j.ok && j.r) { try { sessionStorage.setItem('jmb_sem_brief', JSON.stringify({ t: Date.now(), b: j.r })); } catch (e) {} put(j.r); } })
        .catch(function () {});
    } catch (e) {}
  }

  function decorate() {
    try {
      if (menu && !document.body.contains(document.getElementById('jmbTichuBtn'))) closeMenu();   // 화면이 다시 그려져 버튼이 바뀌었으면 메뉴 닫기
      header(); icons(); home(); semBrief();
    } catch (e) {}
  }

  if (typeof window.render === 'function') {
    var orig = window.render;
    window.render = function () { var r = orig.apply(this, arguments); decorate(); return r; };
  }
  decorate();
  // 운영진 로그인·로그아웃 뒤 홈 카드 다시 (화면 코드가 다시 그리지 않는 경우 대비)
  if (window.JMB_AUTH && JMB_AUTH.onChange) JMB_AUTH.onChange(function () { setTimeout(decorate, 0); });
}
})(window.JMB_ROOT || '/');
