/* 잠만보 주소(라우터) v1 — 탭마다 주소를 따로 주고, 뒤로가기로 이전 탭/창으로 돌아가게 함
 *
 *   /jammanbo/          → 홈        /jammanbo/members → 회원     /jammanbo/records → 기록
 *   /jammanbo/games     → 게임      /jammanbo/stats   → 통계     /jammanbo/board   → 소통
 *   /jammanbo/left      → 탈퇴(운영진)
 *   (줄임 주소도 받음: /game, /member, /record, /stat, /home)
 *
 * 화면 코드(Apps Script Index.html)는 고치지 않습니다. 화면 코드의 전역 VIEW · render · openModal · closeModal 을
 * 감싸서 동작하므로, Index.html 에서 이 이름들을 바꾸면 여기도 같이 고쳐야 합니다.
 * index.html 의 boot() 가 이 파일을 읽어 화면 맨 끝(</body> 앞)에 넣습니다.
 */
(function (ROOT) {
  if (typeof window.render !== 'function' || typeof window.VIEW === 'undefined') return;   // 화면 코드 구조가 바뀌었으면 조용히 끔

  var ROUTES = { home: '', members: 'members', records: 'records', games: 'games', stats: 'stats', board: 'board', left: 'left' };
  var ALIAS = { game: 'games', member: 'members', record: 'records', stat: 'stats', home: 'home', index: 'home' };
  var ROUTE_KEY = 'jmb_route';

  function fromPath() {
    var p = location.pathname;
    if (p.indexOf(ROOT) !== 0) return 'home';
    var seg0 = p.slice(ROOT.length).split('/')[0] || '';
    try { seg0 = decodeURIComponent(seg0); } catch (e) {}   // 깨진 주소(%E0%A4%A 등)에서 라우터가 꺼지지 않게
    var seg = seg0.replace(/\.html$/, '').toLowerCase();
    if (!seg) return 'home';
    if (Object.prototype.hasOwnProperty.call(ROUTES, seg)) return seg;
    return ALIAS[seg] || 'home';
  }
  function urlOf(v) { return ROOT + (ROUTES[v] || ''); }
  function isOpen() { var m = document.getElementById('modalBg'); return !!(m && m.classList.contains('on')); }
  function remember(u) { try { sessionStorage.setItem(ROUTE_KEY, u); } catch (e) {} }

  /* 화면 안에서 고른 것(보기 · 거르기 · 정렬)도 주소에 남김 → 새로고침 · 공유 · 뒤로가기에서 그대로 (2026-12-23)
   * 탭마다 [주소 이름, UI 이름, 기본값, 모양]. 주소는 누구나 꾸밀 수 있으므로 모양이 다르거나 따옴표 · 꺾쇠가 든 값은 버림. 검색어는 닉네임이 들어갈 수 있어 주소에 넣지 않고 방문 기록 상태(state.q)에만 둠 */
  var Q = {
    members: [['f', 'memFilter', 'all'], ['sort', 'memSortKey', 'remain'], ['dir', 'memSortDir', 1]],
    records: [['view', 'recView', 'list'], ['y', 'recYear', ''], ['m', 'recMonth', ''], ['mine', 'recMine', false], ['cal', 'calYm', '', /^\d{4}-\d\d$/], ['day', 'calDay', '', /^\d{4}-\d\d-\d\d$/]],
    stats: [['r', 'statRange', 'review'], ['m', 'revMonth', '', /^\d{4}-\d\d$/], ['y', 'revYear', '']],
    games: [['view', 'gameMode', 'mine'], ['cat', 'gameCat', ''], ['kind', 'matchKind', 'murder'], ['by', 'matchMode', 'people'], ['g', 'matchGame', ''], ['genre', 'gameGenre', ''], ['n', 'gameN', ''], ['time', 'gameTime', ''],
      ['lv', 'gameLevel', ''], ['gm', 'gameGm', ''], ['sort', 'gameSort', 'rank'], ['new', 'gameUnplayed', false], ['own', 'gameOwned', false], ['strict', 'gameStrict', false]],
    board: [['view', 'boardKind', '방명록']]
  };
  var KEEP = ['memQ', 'recQ', 'gameQ', 'mgQ', 'recLimit'];   // 방문 기록 상태에만
  function query(v) {
    var p = new URLSearchParams();
    (Q[v] || []).forEach(function (k) { var x = UI[k[1]]; if (x != null && x !== '' && x !== k[2]) p.set(k[0], x === true ? '1' : String(x)); });
    var s = p.toString(); return s ? '?' + s : '';
  }
  function readQuery(v) {
    var p = new URLSearchParams(location.search);
    (Q[v] || []).forEach(function (k) {
      var x = p.get(k[0]); if (x != null && (k[3] ? !k[3].test(x) : /[<>"'&`]/.test(x) || x.length > 80)) x = null;
      if (x == null && k[1] === 'recView' && !popping) return;   // 처음 열 때 기록 보기는 기기에 기억한 값
      UI[k[1]] = x == null ? k[2] : typeof k[2] === 'boolean' ? x === '1' : typeof k[2] === 'number' ? (+x || k[2]) : x;
    });
  }
  function snap(y) { var q = {}; KEEP.forEach(function (k) { q[k] = UI[k]; }); return { jmb: 1, v: VIEW, y: y || 0, q: q }; }
  try { history.scrollRestoration = 'manual'; } catch (e) {}

  var origRender = window.render, origOpen = window.openModal, origClose = window.closeModal;
  var popping = false, first = true, modalEntry = false, skipPop = 0;

  /* 보던 자리: 스크롤 값 + 화면 맨 위에 걸린 카드의 순서와 위치. 화면 밖 카드는 높이를 어림해 두므로(content-visibility) 다시 그리면 스크롤 값만으로는 다른 카드가 보임 */
  function cards() { return document.querySelectorAll('#view .mcard, #view .list > .row'); }
  function spot() {
    var L = cards(), i = 0, b;
    for (; i < L.length; i++) { b = L[i].getBoundingClientRect(); if (b.height && b.bottom > 0) return { y: window.scrollY, i: i, t: b.top }; }
    return { y: window.scrollY };
  }
  function goSpot(s) {
    window.scrollTo(0, s.y || 0);
    if (!s.y || s.i == null) return;
    var el = cards()[s.i], n = 0;
    ['touchstart', 'wheel', 'pointerdown', 'keydown'].forEach(function (t) { window.addEventListener(t, function () { el = null; }, { passive: true, once: true, capture: true }); });   // 손을 대면 그만 맞춤 — 스크롤을 되돌리지 않게
    (function fit() {   // 카드가 보이면서 진짜 높이로 바뀌는 몇 프레임 동안만 맞춤
      if (!el || !el.isConnected) return;
      var d = el.getBoundingClientRect().top - s.t; if (Math.abs(d) >= 1) window.scrollBy(0, d);
      if (n++ < 6) requestAnimationFrame(fit);
    })();
  }

  /* 탭이 바뀌면 주소를 바꿔 기록 (render 가 불릴 때마다 확인 — 데이터 새로고침처럼 탭이 그대로면 아무것도 안 함) */
  function sync(at) {
    var want = urlOf(VIEW) + query(VIEW);
    remember(want);
    if (location.pathname + location.search === want && !first) return;
    if (first) history.replaceState(snap(0), '', want + location.hash);   // 처음 열 때: 주소만 정리 (기록 안 쌓음)
    else if (modalEntry) { modalEntry = false; history.replaceState(snap(0), '', want); }   // 창이 열린 채 다른 화면으로 → 창 자리를 새 화면으로 바꿈
    else {
      var st = history.state || {}; st.y = at.y; st.i = at.i; st.t = at.t; try { history.replaceState(st, ''); } catch (e) {}   // 떠나는 화면의 스크롤 자리를 적어 두고
      history.pushState(snap(0), '', want);
    }
    first = false;
  }

  window.render = function () {
    var at = popping ? null : spot(), r = origRender.apply(this, arguments);
    if (at && window.D && !isOpen()) sync(at);
    return r;
  };

  /* 검색 · '더 보기' 는 render 를 거치지 않고 결과만 다시 그림 → 지금 기록의 검색어도 맞춰 둠 (다른 탭에 갔다 뒤로 오면 그대로 보이게). 창 기록은 건드리지 않음 */
  var origResults = window.refreshResults;
  if (typeof origResults === 'function') window.refreshResults = function () {
    var r = origResults.apply(this, arguments), st = history.state;
    if (!popping && st && st.jmb && !st.modal && st.v === VIEW) { st.q = snap().q; try { history.replaceState(st, ''); } catch (e) {} }
    return r;
  };

  /* 팝업(모달): 열면 기록 하나 추가 → 휴대폰 뒤로가기로 팝업만 닫힘 */
  if (typeof origOpen === 'function' && typeof origClose === 'function') {
    window.openModal = function () {
      var r = origOpen.apply(this, arguments);
      if (!modalEntry) { modalEntry = true; history.pushState({ jmb: 1, v: VIEW, modal: 1 }, '', location.pathname + location.search + location.hash); }
      return r;
    };
    window.closeModal = function () {
      var r = origClose.apply(this, arguments);
      // 닫자마자 다른 팝업을 여는 경우가 있어서 한 박자 뒤에 확인
      if (modalEntry) setTimeout(function () {
        if (modalEntry && !isOpen()) { modalEntry = false; skipPop++; history.back(); }
      }, 0);
      return r;
    };
  }

  window.addEventListener('popstate', function (e) {
    if (skipPop > 0) { skipPop--; if (window.D && !isOpen()) sync(spot()); return; }   // 팝업을 버튼으로 닫으면서 우리가 되돌린 것 (옆 칸을 연 채 거르기를 바꿨으면 그 주소를 이제 적음)
    if (modalEntry || isOpen()) {                            // 팝업이 열려 있으면 팝업만 닫기
      modalEntry = false;
      if (isOpen()) { origClose(); if (location.pathname + location.search === urlOf(VIEW) + query(VIEW)) return; }
    }
    var v = fromPath();
    if (v === VIEW && location.pathname + location.search === urlOf(VIEW) + query(VIEW)) return;
    var st = e.state || {}, q = st.q || {};
    popping = true;
    try {
      VIEW = v; readQuery(v); KEEP.forEach(function (k) { if (k in q) UI[k] = q[k]; });
      window.render();
    } finally { popping = false; }
    goSpot(st);   // 보던 자리로 (N3)
    if (VIEW !== v) history.replaceState(snap(0), '', urlOf(VIEW));   // 예: 운영진 아닌데 /left → 홈
    remember(urlOf(VIEW) + query(VIEW));
  });

  /* 시작: 주소에 맞는 탭으로 (화면 코드가 이미 홈을 한 번 그렸을 수 있음) */
  var v0 = fromPath();
  if (v0 !== VIEW) VIEW = v0;
  readQuery(v0);
  if (window.D) window.render();   // 데이터가 아직이면 데이터가 오면서 render 될 때 맞춰짐
})(window.JMB_ROOT || '/');
