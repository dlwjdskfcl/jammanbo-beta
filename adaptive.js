/* 잠만보 미니게임 공통 adaptive.js v1 — <html> 에 기기 · 입력 방식 · 방향 표시를 달아 adaptive.css 가 화면에 맞게 함 (외부 접속 없음) */
(function () {
  var h = document.documentElement, ua = navigator.userAgent || '';
  var ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document);
  var android = /Android/.test(ua);
  h.setAttribute('data-device', ios ? 'ios' : android ? 'android' : 'win');
  document.addEventListener('touchstart', function () {}, { passive: true });   // 아이폰: 듣는 곳이 있어야 누르는 동안의 모양(:active)이 보임
  var m = /\/([^\/]+)\/(?:index\.html)?$/.exec(location.pathname);
  if (m) h.setAttribute('data-game', m[1]);
  function mq(q) { return !!(window.matchMedia && matchMedia(q).matches); }
  function set() {
    h.setAttribute('data-pointer', mq('(pointer: coarse)') ? 'coarse' : 'fine');
    h.setAttribute('data-orient', window.innerWidth > window.innerHeight ? 'landscape' : 'portrait');
    h.setAttribute('data-standalone', (mq('(display-mode: standalone)') || navigator.standalone) ? '1' : '0');
  }
  set();
  window.addEventListener('resize', set);
  window.addEventListener('orientationchange', set);
  /* 맨 아래 '화면 vX.Y.Z' — 각 페이지가 자기 VER 한 곳의 값을 넘김. 이미 #gver 가 있으면(마피아 · 티츄) 글자만 채움.
     body 끝에 붙여서 화면 안쪽이 다시 그려져도 안 지워짐 */
  window.JMB_GVER = function (ver, host) {   // host = 붙일 자리(선택자) — 화면 높이에 딱 맞는 페이지(지도 · 마이티)용, 없으면 body 끝
    function put() {
      try {
        var f = document.getElementById('gver');
        if (!f) { f = document.createElement('footer'); f.id = 'gver'; f.className = 'gver'; (host && document.querySelector(host) || document.body).appendChild(f); }
        f.textContent = '잠만보 · 화면 v' + ver;
      } catch (e) {}
    }
    if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
  };
  /* 묻는 창 — 브라우저 confirm 대신. 글의 첫 줄이 제목(묻는 말), 나머지가 설명. 초점은 안전한 '취소' 에, 바깥을 눌러도 안 닫힘(Esc 는 취소).
     JMB_ASK(글, 단추 이름, 할 일, 위험한 일이면 1, 복사할 글, 취소했을 때). 단추 이름이 '' 이면 '닫기' 하나만 (복사할 글 보여 주기). 모양은 glass.css 6번 */
  window.JMB_ASK = function (msg, ok, yes, danger, copy, no) {
    var old = document.querySelector('dialog.jask'); if (old) return;   // 두 번 눌러도 하나만
    var d = document.createElement('dialog'), t = String(msg).split('\n'), done = false;
    function el(n, txt, c) { var e = document.createElement(n); if (txt != null) e.textContent = txt; if (c) e.className = c; d.appendChild(e); return e; }
    function end(go) { if (done) return; done = true; if (d.close) d.close(); d.remove(); if (go) { if (yes) yes(); } else if (no) no(); }
    d.className = 'jask'; el('h2', t[0]).id = 'jaskT'; d.setAttribute('aria-labelledby', 'jaskT');
    if (t.length > 1) el('p', t.slice(1).join('\n'));
    var ta = copy ? el('textarea') : null; if (ta) { ta.readOnly = true; ta.value = copy; ta.setAttribute('aria-label', '복사할 글'); }
    var box = el('div'), a = document.createElement('button'), b = document.createElement('button');
    a.type = b.type = 'button'; a.textContent = ok ? '취소' : '닫기'; box.appendChild(a);
    if (ok) { b.textContent = ok; b.className = danger ? 'd' : 'p'; box.appendChild(b); }
    a.onclick = function () { end(false); }; b.onclick = function () { end(true); };
    ['click', 'pointerdown', 'keydown', 'keyup'].forEach(function (n) { d.addEventListener(n, function (e) { e.stopPropagation(); }); });   // 게임의 단축키 · 누르기로 새지 않게
    d.addEventListener('cancel', function (e) { e.preventDefault(); end(false); });
    document.body.appendChild(d);
    if (d.showModal) d.showModal(); else { d.remove(); if (window.confirm(msg)) { if (yes) yes(); } else if (no) no(); return; }
    if (ta) { ta.focus(); ta.select(); } else a.focus();
  };
})();
