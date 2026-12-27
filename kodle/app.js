/* 잠만보 꼬들 1.9.0 — 원작 꼬들 규칙: 정답은 자모 6칸짜리 단어, 6번 안에 자모 키보드로 입력.
 * 한 칸 = 자모 하나: ㄲ ㄸ ㅃ ㅆ ㅉ · ㅐ ㅒ ㅔ ㅖ 는 한 칸(키도 하나), ㅘ ㅝ ㅢ 같은 겹모음과 겹받침(ㄳ …)은 기본 자모 둘(ㅗ+ㅏ). 화면은 꼬맨틀과 같은 머리줄 · 탭 · 카드.
 * 이 파일은 모듈: window.JMB_KODLE.mount(요소, 옵션) — 꼬들 자체 페이지(kodle/)와 꼬맨틀 페이지의 '🟩 꼬들' 탭에서 같이 씀.
 * 오늘 문제는 카카오 로그인한 회원이면 서버(Kodle.js)에 기록돼 점수가 꼬맨틀 주간 · 시즌 · 누적 점수에 더해짐 (정답은 서버가 확인). 연습 판 · 로그인 안 한 판은 이 기기에만 저장. */
(function () {
  'use strict';
  var VER = '1.21.5', TRIES = 6, LEN = 6, START = Date.UTC(2026, 10, 12), LOGMAX = 400;
  if (window.JMB_GVER && document.documentElement.getAttribute('data-game') === 'kodle') JMB_GVER(VER);   // 꼬맨틀 안에서는 꼬맨틀 버전을 보여 줌
  var CFG = window.JMB_CONFIG || {}, ENV = CFG.env || 'prod', SFX = ENV !== 'prod' ? '_' + ENV : '';
  var KEY = 'jmb_kodle_v1' + SFX, KLOG = 'jmb_kodle_log' + SFX, KST = 'jmb_kodle_st' + SFX, KHELP = 'jmb_kodle_help', KAUTH = 'jmb_kakao_v2' + SFX;
  var CH = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  var JU = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅗㅏ', 'ㅗㅐ', 'ㅗㅣ', 'ㅛ', 'ㅜ', 'ㅜㅓ', 'ㅜㅔ', 'ㅜㅣ', 'ㅠ', 'ㅡ', 'ㅡㅣ', 'ㅣ'];
  var JO = ['', 'ㄱ', 'ㄲ', 'ㄱㅅ', 'ㄴ', 'ㄴㅈ', 'ㄴㅎ', 'ㄷ', 'ㄹ', 'ㄹㄱ', 'ㄹㅁ', 'ㄹㅂ', 'ㄹㅅ', 'ㄹㅌ', 'ㄹㅍ', 'ㄹㅎ', 'ㅁ', 'ㅂ', 'ㅂㅅ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  var ROWS = ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', 'ㅋㅌㅊㅍㅠㅜㅡ'];   // (1.14.0) 컴퓨터 자판(쿼티 · 두벌식) 배열. ⇧ 를 누르면 ㅂㅈㄷㄱㅅ → ㅃㅉㄸㄲㅆ · ㅐㅔ → ㅒㅖ (키 위 작은 글자가 ⇧ 를 눌렀을 때)
  var SHIFTED = { 'ㅂ': 'ㅃ', 'ㅈ': 'ㅉ', 'ㄷ': 'ㄸ', 'ㄱ': 'ㄲ', 'ㅅ': 'ㅆ', 'ㅐ': 'ㅒ', 'ㅔ': 'ㅖ' }, shift = false;
  var PHYS = { KeyQ: 'ㅂ', KeyW: 'ㅈ', KeyE: 'ㄷ', KeyR: 'ㄱ', KeyT: 'ㅅ', KeyY: 'ㅛ', KeyU: 'ㅕ', KeyI: 'ㅑ', KeyA: 'ㅁ', KeyS: 'ㄴ', KeyD: 'ㅇ', KeyF: 'ㄹ', KeyG: 'ㅎ', KeyH: 'ㅗ', KeyJ: 'ㅓ', KeyK: 'ㅏ', KeyL: 'ㅣ', KeyZ: 'ㅋ', KeyX: 'ㅌ', KeyC: 'ㅊ', KeyV: 'ㅍ', KeyB: 'ㅠ', KeyN: 'ㅜ', KeyM: 'ㅡ', KeyO: 'ㅐ', KeyP: 'ㅔ' };
  var BASE = (document.currentScript && document.currentScript.src ? document.currentScript.src : location.href).replace(/[?#].*$/, '').replace(/[^\/]*$/, '');
  var host = null, opt = {}, loading = false, kbound = false;
  var $ = function (id) { return host ? host.querySelector('#' + id) : null; };   // 꼬들 칸 안의 요소만 (머리줄 · 탭은 쓰는 페이지 몫)
  var API = CFG.api || '', ROOT = (function () { var seg = location.pathname.split('/')[1] || ''; return /\.github\.io$/.test(location.hostname) && seg ? '/' + seg + '/' : '/'; })();
  var A = [], G = {}, ready = false, view = 'play', modalOpen = false;
  var SV = { today: null, ok: null, tryN: 0, nonce: '', starting: null, sending: false, res: null, err: '' };   // 서버 상태: today = kodleToday 응답 · ok = 정답 목록이 서버와 같음 · res = 방금 낸 결과(서버 확정값)
  var GM = { play: null, prac: null };   // 오늘 판 · 연습 판 (탭을 오가도 유지)
  var CUR = { play: '', prac: '' };       // 입력 중인 자모

  /* ── 도우미 ── */
  function jamo(w) {
    var o = '';
    for (var i = 0; i < w.length; i++) {
      var x = w.charCodeAt(i) - 0xAC00; if (x < 0 || x >= 11172) return null;
      o += CH[Math.floor(x / 588)] + JU[Math.floor((x % 588) / 28)] + JO[x % 28];
    }
    return o;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function kst() { return new Date(Date.now() + 9 * 3600e3); }
  function dayOf(off) { return new Date(Date.now() + 9 * 3600e3 + (off || 0) * 864e5).toISOString().slice(0, 10); }
  function dayNo() { var d = kst(); return Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - START) / 864e5); }
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function stats() { return load(KST) || { played: 0, wins: 0, streak: 0, best: 0, dist: [0, 0, 0, 0, 0, 0], last: '' }; }
  function session() { var s = load(KAUTH); return s && s.token ? s : null; }
  function token() { var s = session(); return s ? s.token : ''; }
  function nick() { var a = load(KAUTH); return a && a.user && a.user.nickname ? String(a.user.nickname) : ''; }
  function api(fn, args, ms) {
    if (!API) return Promise.reject(new Error('설정 파일(config.js)을 읽지 못했어요'));
    var ctl = typeof AbortController === 'function' ? new AbortController() : null, timer = ctl ? setTimeout(function () { ctl.abort(); }, ms || 25000) : 0;
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, cache: 'no-store', signal: ctl ? ctl.signal : undefined, body: JSON.stringify({ fn: fn, args: args || [], env: ENV !== 'prod' ? 'beta' : undefined }) })
      .then(function (r) { if (!r.ok) throw new Error('서버 응답 오류 (' + r.status + ')'); return r.json(); })
      .then(function (j) { clearTimeout(timer); if (!j || !j.ok) { var er = new Error((j && j.e) || '알 수 없는 오류'); er.server = true; throw er; } return j.r; },
        function (e) { clearTimeout(timer); throw e && e.name === 'AbortError' ? new Error('응답이 너무 늦어요') : e instanceof TypeError ? new Error('인터넷 연결을 확인해 주세요') : e; });   // (1.21.0) 알아볼 수 있는 말로
  }
  /** (1.21.0) 다시 보내면 될 수 있는 오류인가 — 연결 끊김 · 응답 없음 · 서버 락 대기 · 요청 과다 (꼬맨틀 transientErr 와 같은 기준). 서버가 규칙으로 거절한 것은 아님 */
  function transient(e) { var m = String((e && e.message) || ''); return !e || !e.server || /lock|Lock|too many|바빠|잠시 후|시간이 초과|Timeout|timeout|서버 응답 오류/.test(m); }
  function kstMs(s) { var m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(String(s || '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4] - 9, +m[5], +m[6]) : 0; }   // 서버 시각 글자(한국 시각) → ms
  function minMs(n) { return (3 + 1.5 * n) * 1000 + 2000; }   // 서버 KODLE_CFG_ MIN_SEC_BASE · MIN_SEC_PER_GUESS + 여유 2초
  function startLogin() {
    if (!CFG.kakaoRestKey) return toast('카카오 로그인 설정을 찾지 못했어요', true);
    var st; try { st = [].slice.call(crypto.getRandomValues(new Uint32Array(4))).join(''); } catch (e) { st = String(Math.random()).slice(2) + Date.now(); }
    try { localStorage.setItem('jmb_kakao_state' + SFX, JSON.stringify({ s: st, t: Date.now() })); sessionStorage.setItem('jmb_after_login', location.pathname); } catch (e) {}
    location.href = 'https://kauth.kakao.com/oauth/authorize?client_id=' + encodeURIComponent(CFG.kakaoRestKey) + '&redirect_uri=' + encodeURIComponent(location.origin + ROOT) + '&response_type=code&state=' + encodeURIComponent(st);
  }
  function listKey() { return A.length + ':' + A.slice(0, 3).join(''); }
  var toastT = 0;
  function toast(t, bad) {
    if (opt.toast) return opt.toast(t, bad);
    var e = document.getElementById('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.className = 'toast'; document.body.appendChild(e); }
    e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('on'); }, bad ? 2600 : 1800); }

  /** 초록 = 자리까지 맞음 · 노랑 = 다른 자리에 있음 · 회색 = 없음 (같은 자모가 둘일 때는 정답에 있는 개수만큼만) */
  function score(guess, ans) {
    var g = guess.split(''), a = ans.split(''), r = g.map(function () { return 'n'; }), left = {};
    g.forEach(function (c, i) { if (c === a[i]) r[i] = 'g'; else left[a[i]] = (left[a[i]] || 0) + 1; });
    g.forEach(function (c, i) { if (r[i] !== 'g' && left[c] > 0) { r[i] = 'y'; left[c]--; } });
    return r;
  }
  function grid(m) { return m.guesses.map(function (w) { return score(w, m.ans).map(function (x) { return x === 'g' ? '🟩' : x === 'y' ? '🟨' : '⬛'; }).join(''); }).join('\n'); }
  /** (1.17.0) 오늘 결과의 '기록' 태그 — 결과 카드(나만 봄)와 자랑 글. 개인 신기록 = 오늘을 뺀 내 최소 추측(서버 stats.pb)보다 적게 */
  function tagsOf(m) {
    if (!m.win || m.prac) return [];
    var st = SV.today && SV.today.stats, n = m.guesses.length, t = [];
    if (st && st.pb && st.wins >= 2) { if (n < st.pb) t.push('🆕 개인 신기록!'); else if (n === st.pb) t.push('🤝 개인 최고 기록 타이'); }
    if (n === 1) t.push('🍀 단번에 정답!'); else if (n === 2) t.push('⚡ 두 번 만에 정답!');
    if (st && st.streak >= 3) t.push('🔥 꼬들 ' + st.streak + '일 연속');
    return t;
  }
  function tagsHTML(m) { var t = tagsOf(m); return t.length ? '<p class="rtags">' + t.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</p>' : ''; }
  /** (1.16.0) 자랑하기: 몇 번 만에 성공했는지 + 칸 색 줄까지 — 평소 '공유'(횟수 비공개)와 따로, 자랑하고 싶은 사람이 직접 누를 때만 */
  function mdOf(day) { var p = String(day || dayOf() || '').split('-'); return p.length === 3 ? (+p[1]) + '/' + (+p[2]) : ''; }   // '2026-11-15' → '11/15'
  function bragText(m) {
    var r = !m.prac && SV.res && SV.res.final && SV.res.win && SV.res.points != null ? SV.res.points : null;
    return '🟩 꼬들 ' + (m.prac ? '연습' : mdOf(m.day)) + ' 🎉\n🏅 ' + m.guesses.length + '/' + TRIES + '번 만에 성공' + (r != null ? ' · ⭐' + r + '점' : '') + (tagsOf(m).length ? '\n' + tagsOf(m).slice(0, 2).join(' · ') : '') + '\n' + grid(m);
  }
  /** 공유 글 (꼬맨틀과 같은 모양): 첫 줄 '🟩 꼬들 #N 🎉/😵', 둘째 줄 '⭐점수점'(맞혔고 서버가 확정했을 때) · 못 맞히면 '오늘은 아쉽게…'. 추측 횟수 · 칸 색은 넣지 않음 (단톡방에서 횟수가 드러나 부끄럽지 않게) */
  function shareText(m) {
    var head = '🟩 꼬들 ' + (m.prac ? '연습' : mdOf(m.day)) + (m.win ? ' 🎉' : ' 😵');   // (1.19.1) #번호 대신 날짜
    if (!m.win) return head + '\n오늘은 아쉽게…';
    var r = !m.prac && SV.res && SV.res.final && SV.res.win && SV.res.points != null ? SV.res.points : null;
    // (1.19.1) 몇 번 만에 · 점수 · 기록 태그까지 (칸 색 격자는 '자랑하기'에만)
    return head + '\n🏅 ' + m.guesses.length + '/' + TRIES + '번 만에 성공' + (r != null ? ' · ⭐' + r + '점' : '') + (tagsOf(m).length ? '\n' + tagsOf(m).slice(0, 2).join(' · ') : '');
  }

  /* ── 판 만들기 · 기록 ── */
  function newGame(prac) {
    var w;
    if (prac) { var last = GM.prac && GM.prac.aw; do { w = A[Math.floor(Math.random() * A.length)]; } while (A.length > 1 && w === last); }
    else w = A[((dayNo() % A.length) + A.length) % A.length];
    var m = { ans: jamo(w), aw: w, prac: !!prac, guesses: [], done: false, win: false, no: prac ? 0 : dayNo(), day: prac ? '' : dayOf(), t0: 0 };
    if (!prac) { var sv = load(KEY); if (sv && sv.day === m.day) { m.guesses = (sv.guesses || []).filter(function (x) { return typeof x === 'string' && x.length === LEN; }); m.done = !!sv.done; m.win = !!sv.win; m.t0 = sv.t0 || 0; m.who = sv.who || ''; } }
    return m;
  }
  function persist(m) { if (!m.prac) save(KEY, { day: m.day, guesses: m.guesses, done: m.done, win: m.win, t0: m.t0, who: m.who || '' }); }   // who: 이 판을 푼 닉네임(로그인 상태로 풀었을 때) — 서버에 못 올라간 판을 나중에 같은 사람만 올리게
  /** 한 판이 끝날 때마다 기록(로그)을 남김: 날짜 · 오늘/연습 · 결과 · 횟수 · 걸린 시간 · 정답 · 추측 목록 */
  function logPlay(m) {
    var L = load(KLOG) || [];
    L.unshift({ day: dayOf(), no: m.no, prac: m.prac ? 1 : 0, win: m.win ? 1 : 0, n: m.guesses.length, sec: m.t0 ? Math.round((Date.now() - m.t0) / 1000) : 0, aw: m.aw, g: m.guesses, at: Date.now(), who: nick() });
    save(KLOG, L.slice(0, LOGMAX));
  }
  function finish(m, win) {
    m.done = true; m.win = win; logPlay(m);
    if (m.prac) return;
    persist(m); srvSubmit(m);
    var st = stats(); st.played++;
    if (win) { st.wins++; st.dist[m.guesses.length - 1]++; st.streak = st.last === dayOf(-1) ? st.streak + 1 : 1; st.best = Math.max(st.best, st.streak); st.last = m.day; } else st.streak = 0;
    save(KST, st);
  }

  /* ── 서버 연동 (로그인한 회원 · 오늘 문제만) ── */
  function srvOn() { return !!token() && SV.ok !== false; }
  function srvToday() {
    if (!token()) return Promise.resolve();
    return api('kodleToday', [token()]).then(function (r) {
      if (r.loginRequired) { SV.today = null; return; }
      SV.clockOff = !!(r.day && r.day !== dayOf());   // (1.19.2) 기기 날짜가 서버와 다름
      SV.today = r; SV.tryN = 0; SV.ok = r.ak === listKey(); SV.err = SV.ok ? '' : 'list';
      if (SV.ok && ready) reconcile(r);
    }).catch(function (e) {
      SV.err = e.message || '연결 실패';   // (1.19.0) 서버 확인이 실패해도 기록은 꺼지지 않음(SV.ok 는 모름 그대로) — 안내를 띄우고 몇 번 자동으로 다시 확인
      if (SV.tryN < 3) { SV.tryN++; clearTimeout(srvToday._t); srvToday._t = setTimeout(function () { srvToday().then(function () { render(); }); }, 2500 * SV.tryN); }
      render();
    });
  }
  /** 서버에 있는 오늘 판과 이 기기의 판을 맞춤: 다른 기기에서 끝냈거나 더 진행했으면 그쪽을 따름, 이 기기에서 끝났는데 서버에 없으면 보냄 */
  function reconcile(r) {
    if (r.day && r.day !== GM.play.day) {
      if (GM.play.done && !SV.res && !SV.sending && !dayOver()) SV.res = { failed: true, msg: '기기 날짜가 서버와 달라요' };
      return;
    }   // (1.21.5) 자정을 넘긴 화면(어제 문제)이나 기기 날짜가 다를 때는 오늘 판과 맞추지 않음 — 서로 다른 날의 추측이 섞임
    var m = GM.play, my = r.my || {}, g = my.g ? my.g.split('|').filter(Boolean) : [];
    if (my.state === '완료') {
      if (!m.done || m.guesses.length !== g.length) { m.guesses = g; m.done = true; m.win = my.result === '정답'; persist(m); }
      SV.res = { win: m.win, guesses: my.guesses, points: my.points, streak: my.streak, parts: my.parts, final: true };
    } else if (m.done && my.state === '진행중' && !SV.sending && !SV.res) srvSubmit(m);   // 이 기기에서 끝났는데 서버에는 진행 중으로 남아 있으면 다시 보냄
    else if (m.done && my.state === 'ready' && !SV.res && !SV.sending) {
      // (1.21.0) 로그인한 채로 풀었는데 서버에 시작조차 못 올라간 판(연결 문제) → 지금 시작 · 등록을 시도. 로그인 전에 푼 판 · 다른 사람이 푼 판은 올리지 않음
      if (m.who && m.who === nick()) srvSubmit(m);
      else SV.res = { failed: true, msg: '로그인 전에 푼 판이에요. 내일 판부터는 정상으로 기록돼요' };
    }
    else if (my.state === '진행중' && !m.done && g.length > m.guesses.length) { m.guesses = g; persist(m); }
    render();
  }
  /** (1.21.5) 화면을 연 채 자정이 지났는가 — 어제 문제로 서버에 오늘 판을 시작하면 오늘 기회가 사라짐 */
  var DAY_MSG = '날짜가 바뀌어서 어제 판은 기록할 수 없어요.';
  function dayOver() { return !!GM.play && GM.play.day !== dayOf(); }
  function newDay() {
    clearTimeout(subT); clearTimeout(retryT); subN = retryN = 0; subWaited = subTf = false;
    SV.nonce = ''; SV.starting = null; SV.startErr = ''; SV.res = null; CUR.play = '';
    GM.play = newGame(false); render(); srvToday().then(function () { render(); });
  }
  function ensureStarted() {
    if (SV.nonce) return Promise.resolve(SV.nonce);
    if (dayOver()) { var de = new Error(DAY_MSG); de.server = true; return Promise.reject(de); }   // server: 다시 보내도 소용없는 거절 (transient 참고)
    // (1.21.0) 12초에 끊음(서버가 답 없이 멈추는 일이 있음 — 다시 불러도 같은 판을 이어 줌). startAt = 서버 기준 시작 시각(이어 하는 판은 서버 값)
    if (!SV.starting) SV.starting = api('kodleStart', [token()], 12000).then(function (r) { SV.nonce = r.nonce; SV.startAt = r.resumed ? kstMs(r.start) : Date.now(); return r.nonce; }, function (e) { SV.starting = null; throw e; });
    return SV.starting;
  }
  /** (1.15.0) 서버에 판을 시작하지 못했을 때: 조용히 넘기지 않고 알리고(안내 띠 + 알림) 몇 번 자동으로 다시 시도 — 연결이 돌아오면 지금까지 추측도 저장 */
  var retryT = 0, retryN = 0;
  function startFail(e) {
    var msg = (e && e.message) || '연결 실패';
    SV.startErr = msg;
    if (/날짜가 바뀌/.test(msg)) { SV.startErr = ''; render(); return; }   // 안내는 bannerHTML 이 날짜를 보고 띄움
    if (/먼저 끝내|꼬맨틀 → 꼬들/.test(msg)) { render(); return; }   // 순서 잠금은 재시도 대상이 아님
    if (retryN === 0) toast('서버 연결이 불안정해요. 이 판 기록을 자동으로 다시 시도해요…', true);
    render();
    if (retryN < 4) {
      retryN++; clearTimeout(retryT);
      retryT = setTimeout(function () {
        if (!srvOn()) return;
        ensureStarted().then(function () {
          SV.startErr = ''; retryN = 0; toast('서버에 연결됐어요 ✅ 이 판이 기록돼요');
          var m = GM.play; if (m && !m.done && m.guesses.length) srvSave(m);
          render();
        }, startFail);
      }, 3000 * retryN);
    }
  }
  function srvSave(m) { if (m.prac || !srvOn()) return; ensureStarted().then(function (n) { return api('kodleSave', [token(), n, m.guesses.join('|')]); }).catch(function () {}); }
  /** 결과 등록. (1.21.0) 일시 오류(연결 끊김 · 응답 없음 · 서버 바쁨)는 자동으로 다시 보냄 — 4 · 8 · 12 · 16초 뒤, 그 뒤 30초마다(모두 24번 · 약 10분). 예전엔 한 번 실패하면 [다시 시도]를 직접 눌러야 했음.
   *  서버는 시작 뒤 '3초 + 추측당 1.5초'가 지나야 정답을 받으므로, 시작이 늦게 된 판(연결 문제)은 그만큼 기다렸다 보냄(한 번). 그래도 '너무 빨리'면 한 번 더 기다려 다시 */
  var subT = 0, subN = 0, subWaited = false, subTf = false;
  function srvSubmit(m) {
    if (m.prac || !srvOn() || SV.sending) return;
    clearTimeout(subT);
    SV.sending = true; SV.res = null; render();
    var again = function (ms, msg) { SV.res = { failed: true, retrying: true, msg: msg }; subT = setTimeout(function () { if (SV.res && SV.res.retrying && GM.play === m) srvSubmit(m); }, ms); };
    ensureStarted().then(function (n) {
      var need = m.win && SV.startAt && !subWaited ? Math.min(minMs(m.guesses.length), minMs(m.guesses.length) - (Date.now() - SV.startAt)) : 0;
      if (need <= 0) return n;
      subWaited = true;
      return new Promise(function (res) { setTimeout(function () { res(n); }, need); });
    }).then(function (n) { return api('kodleSubmit', [token(), n, { win: m.win, g: m.guesses, day: m.day }]); }).then(function (r) {
      SV.sending = false; subN = 0; SV.res = { win: r.win, guesses: r.guesses, points: r.points, streak: r.streak, parts: r.parts, final: true }; SV.err = ''; SV.startErr = '';
      srvToday().then(function () { render(); }); render();
    }, function (e) {
      SV.sending = false;
      var msg = (e && e.message) || '연결 실패';
      if (e && e.server && /기록할 판을 찾을 수 없/.test(msg)) { SV.res = null; SV.nonce = ''; SV.starting = null; srvToday().then(function () { if (!SV.res) SV.res = { failed: true, msg: msg }; render(); }); }   // 이미 등록됐을 수 있음(응답만 끊겼던 경우) → 서버 기록을 가져와 맞춤
      else if (e && e.server && /너무 빨리/.test(msg) && !subTf) { subTf = true; again(minMs(m.guesses.length), '등록 대기 중'); }
      else if (transient(e) && subN < 24) { subN++; again(subN <= 4 ? 4000 * subN : 30000, msg); }
      else SV.res = { failed: true, msg: msg };
      render();
    });
  }

  /* ── 화면 ── */
  function keyStates(m) {
    var st = {}, rank = { n: 1, y: 2, g: 3 };
    m.guesses.forEach(function (w) { var s = score(w, m.ans); w.split('').forEach(function (c, i) { if (!st[c] || rank[s[i]] > rank[st[c]]) st[c] = s[i]; }); });
    return st;
  }
  /** 겹글자 키(ㄲ · ㅐ …)는 풀린 자모가 모두 같은 상태일 때만 색을 보여 줌 */
  function keySt(c, st) { return st[c]; }
  var KX = false;   // 엑셀 모드(꼬맨틀 화면 안에서 html.xl 일 때): 칸을 스프레드시트처럼 — 게임 방식은 그대로
  var COLS = 'ABCDEF';
  function boardHTML(m, cur, pop) {
    if (KX) return boardX(m, cur, pop);
    var h = '<div id="board" aria-live="polite">';
    for (var r = 0; r < TRIES; r++) {
      var w = m.guesses[r], typing = !w && r === m.guesses.length && !m.done, sc = w ? score(w, m.ans) : null;
      h += '<div class="krow" id="r' + r + '">';
      for (var c = 0; c < LEN; c++) { var ch = w ? w.charAt(c) : typing ? cur.charAt(c) : ''; h += '<div class="c' + (sc ? ' ' + sc[c] : ch ? ' f' : '') + (pop && w && r === m.guesses.length - 1 ? ' pop' : '') + '">' + ch + '</div>'; }
      h += '</div>';
    }
    return h + '</div>';
  }
  /** 시트 모양 보드: 열 머리글 A~F · 행 번호 1~6 · 격자선 · 입력할 칸에 초록 테두리(활성 셀) · 맞춘 결과는 조건부 서식처럼 칸 채우기 */
  function activeCell(m, cur) { return m.done ? null : { r: m.guesses.length, c: Math.min(cur.length, LEN - 1) }; }
  function boardX(m, cur, pop) {
    var act = activeCell(m, cur);
    var h = '<table id="board" class="kgrid" aria-live="polite"><thead><tr><th class="corner"></th>' + COLS.split('').map(function (L, i) { return '<th class="ch' + (act && act.c === i ? ' hl' : '') + '">' + L + '</th>'; }).join('') + '</tr></thead><tbody>';
    for (var r = 0; r < TRIES; r++) {
      var w = m.guesses[r], typing = !w && r === m.guesses.length && !m.done, sc = w ? score(w, m.ans) : null;
      h += '<tr class="krow" id="r' + r + '"><th class="rh' + (act && act.r === r ? ' hl' : '') + '">' + (r + 1) + '</th>';
      for (var c = 0; c < LEN; c++) { var ch = w ? w.charAt(c) : typing ? cur.charAt(c) : ''; h += '<td class="c' + (sc ? ' ' + sc[c] : ch ? ' f' : '') + (act && act.r === r && act.c === c ? ' sel' : '') + (pop && w && r === m.guesses.length - 1 ? ' pop' : '') + '">' + ch + '</td>'; }
      h += '</tr>';
    }
    return h + '</tbody></table>';
  }
  /** 엑셀 모드: 이름 상자(셀 주소)와 수식 입력줄에 지금 입력 중인 칸 · 글자를 보여 줌 (꼬맨틀 화면이 opt.onCell 로 받음) */
  function cellInfo(m) { if (!KX || !opt.onCell) return; var a = activeCell(m, CUR[view]); opt.onCell(a ? COLS.charAt(a.c) + (a.r + 1) : 'A1', m.done ? m.aw : CUR[view]); }
  function keysHTML(m) {
    var st = keyStates(m), CONS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
    function btn(c) {
      var sh = SHIFTED[c], d = shift && sh ? sh : c;   // ⇧ 가 눌려 있으면 쌍자음 · ㅒㅖ 가 들어감
      return '<button type="button" class="' + (CONS.indexOf(d) >= 0 ? 'cn ' : 'vw ') + (keySt(d, st) || '') + (sh ? ' sk' : '') + '" data-k="' + d + '">' + d + (sh ? '<i class="sg">' + (shift ? c : sh) + '</i>' : '') + '</button>';
    }
    return '<div class="keys">' +
      '<div class="kr">' + ROWS[0].split('').map(btn).join('') + '</div>' +
      '<div class="kr">' + ROWS[1].split('').map(btn).join('') + '<button type="button" class="w pri" data-k="Enter">입력</button></div>' +
      '<div class="kr"><button type="button" class="w' + (shift ? ' on' : '') + '" data-k="Shift" aria-label="쌍자음 · ㅒ ㅖ (Shift)" aria-pressed="' + (shift ? 'true' : 'false') + '">⇧</button>' + ROWS[2].split('').map(btn).join('') + '<button type="button" class="w" data-k="Back" aria-label="지우기">⌫</button></div></div>';
  }
  /** 오늘 판 점수 칸: 서버가 확정한 값 · 확정 전에는 잠정(기본 점수만) · 로그인 안 했으면 안내 */
  function scoreHTML(m) {
    if (!token()) return '<p class="hint">로그인하면 이 결과가 꼬맨틀 순위 점수에 합산돼요. <a href="#" id="kdResLogin">카카오 로그인</a></p>';
    if (SV.err === 'list') return '<p class="hint">⚠️ 점수 연동 점검 중이라 이번 판은 이 기기에만 기록돼요.</p>';
    var r = SV.res;
    if (r && r.retrying) return '<p class="hint">⏳ 서버 연결이 불안정해요 — 기록을 자동으로 다시 보내는 중이에요 (' + esc(r.msg) + '). 이 화면을 열어 두세요. <button type="button" class="btn sm" id="kdRetry">지금 다시</button></p>';
    if (r && r.failed) return '<p class="hint">⚠️ 이 판이 서버에 저장되지 않았어요 (' + esc(r.msg) + '). 이 기기의 \'내 기록\'에는 남아 있어요. ' + (/날짜가 바뀌/.test(r.msg) || dayOver() ? '<button type="button" class="btn sm pri" id="kdNewDay">새 문제 열기</button>' : /너무 빨리|정답이 달라|기록할 판을 찾을 수 없/.test(r.msg) ? '' : '<button type="button" class="btn sm" id="kdRetry">다시 시도</button>') + '</p>';
    if (r && r.final) {
      if (!r.win) return '<p class="hint">0점 — 내일 다시 도전! (기록은 서버에 저장됐어요)</p>';
      var p = r.parts || {};
      if (p.late) return '<div class="pts">+' + r.points + '점</div><div class="parts"><span class="chip">🌙 밤 23:30 이후 정답 <b>' + r.points + '</b></span></div><p class="hint">밤 23:30 에 모임 톡방에 정답이 공개돼서, 그 뒤에 맞히면 고정 점수예요</p>';   // (1.20.0) 서버 SEM_CFG_ LATE_*
      return '<div class="pts">+' + r.points + '점</div><div class="parts"><span class="chip">기본 <b>' + (p.base != null ? p.base : r.points) + '</b></span>' + (p.streak ? '<span class="chip">🔥 ' + r.streak + '일 연속 <b>+' + p.streak + '</b></span>' : '') + '</div><p class="hint">꼬맨틀 주간 · 시즌 점수에 합산돼요</p>';
    }
    var kt = kst().toISOString(), base = !m.win ? 0 : (kt.slice(0, 10) >= '2026-11-16' && kt.slice(11, 16) >= '23:30') ? 10 : Math.max(40, 100 - 10 * (m.guesses.length - 1));   // 밤 23:30 이후 정답은 10점 (서버가 확정)
    return m.win ? '<div class="pts">+' + base + '점 <small>(잠정)</small></div><div class="parts"><span class="chip">기록 확인 중…</span></div>' : '<p class="hint">기록 확인 중…</p>';
  }
  function bannerHTML() {
    if (!token()) return '<div class="note">🔑 로그인하면 꼬들 점수가 <b>꼬맨틀 순위</b>에 합산돼요. <button type="button" class="btn sm pri kakao" id="kdBnLogin">카카오 로그인</button></div>';
    if (SV.clockOff && GM.play && !GM.play.done) return '<div class="note warn">⚠️ 이 기기의 날짜가 서버와 달라요 (서버 ' + esc(String(SV.today && SV.today.day || '').slice(5)) + '). 기기 날짜 · 시간을 \'자동\'으로 맞춘 뒤 다시 열어 주세요 — 지금은 다른 날 단어라 기록이 안 될 수 있어요.</div>';   // (1.19.2)
    if (dayOver() && !GM.play.done) return '<div class="note warn">⚠️ 날짜가 바뀌었어요. 이 판은 어제 문제라 기록되지 않아요. <button type="button" class="btn sm pri" id="kdNewDay">새 문제 열기</button></div>';
    if (SV.startErr && GM.play && !GM.play.done && !/먼저 끝내/.test(SV.startErr)) return '<div class="note warn">⚠️ 서버 연결이 불안정해요. 자동으로 다시 시도 중이에요 — 계속 안 되면 이 판은 이 기기에만 기록될 수 있어요.</div>';
    if (SV.err && SV.err !== 'list' && !SV.today && !SV.startErr && GM.play && !GM.play.done) return '<div class="note warn">⚠️ 서버 확인이 아직 안 됐어요 — 풀 수는 있고, 연결되면 이 판이 기록돼요. <button type="button" class="btn sm" id="kdSrvRetry">다시 확인</button></div>';   // (1.19.0)
    if (SV.err === 'list') return '<div class="note warn">⚠️ 점수 연동을 점검 중이에요. 풀 수는 있지만 이번 판은 기록되지 않아요.</div>';
    if (SV.today && SV.today.semDone === false && !GM.play.done) return '<div class="note">🔤 코스: <b>오늘 꼬맨틀 → 꼬들</b>. 꼬들 점수도 꼬맨틀 점수에 더해져요. <a class="btn sm" href="../semantle/">꼬맨틀 하러 가기</a></div>';
    return '';
  }
  /** 오늘 코스(꼬맨틀 → 꼬들) 안내 + 오늘 마친 사람 수 (누가 · 몇 번 만에는 비공개) */
  function courseHTML(m) {
    var t = SV.today, out = [];
    if (t && t.semDone === false) out.push('🔤 오늘 꼬맨틀은 아직이에요 ' + (opt.embedded ? '<button type="button" class="btn sm pri" data-go="play">꼬맨틀 하러 가기</button>' : '<a class="btn sm pri" href="../semantle/">꼬맨틀 하러 가기</a>'));
    else if (t && t.semDone) out.push('🏆 오늘의 챌린지 완료!' + (t.ch && t.ch.st ? ' 🔥 연속 챌린지 ' + t.ch.st + '일' : '') + (opt.embedded ? ' <button type="button" class="btn sm" data-go="chal">챌린지 보기</button>' : ''));
    if (t && t.kd) out.push('오늘 ' + t.kd + '명이 꼬들을 마쳤어요 · 점수는 🏆 순위에서 (횟수 · 결과는 나만 봐요)');
    return out.length ? '<p class="hint course">' + out.join('<br>') + '</p>' : '';
  }
  function resultHTML(m) {
    if (!m.done) return '';
    var emb = !!opt.embedded;
    var more = m.prac ? '<button type="button" class="btn" id="kdNext">다른 문제</button>'
      : emb ? '<button type="button" class="btn" data-go="rank">순위</button><button type="button" class="btn" data-go="prac" data-ks="kodle">연습</button>'
      : '<button type="button" class="btn" id="kdGoPrac">연습</button><a class="btn" href="../semantle/">🔤 꼬맨틀</a>';
    return '<div class="kres"><div class="khead"><span class="em">' + (m.win ? '🎉' : '😵') + '</span><b>' + (m.win ? '정답이에요!' : '아쉬워요') + '</b></div>' +
      '<p class="ans">' + (m.win ? '<b>' + esc(m.aw) + '</b> — ' + m.guesses.length + '번 만에 맞혔어요' : '정답은 <b>' + esc(m.aw) + '</b> 였어요') + ' <small>(' + m.ans.split('').join(' ') + ')</small>' + (m.prac ? ' <small>· 연습(기록 없음)</small>' : '') + '</p>' +
      (m.prac ? '' : scoreHTML(m) + tagsHTML(m) + courseHTML(m)) + '<div class="btns"><button type="button" class="btn pri" id="kdShare">카톡으로 공유</button>' + (m.win ? '<button type="button" class="btn" id="kdBrag" title="몇 번 만에 풀었는지도 함께 공개돼요">자랑하기</button>' : '') + '' + more + '</div>' +
      (m.prac ? '' : '<p class="hint" style="text-align:center;margin:4px 0 0">다음 문제는 내일 00:00에 열려요</p>') + '</div>';
  }
  /** (1.12.0) 순서 잠금: 서버가 locked 라고 하면(2026-11-13~, 오늘 꼬맨틀을 아직 안 끝냄) 게임 대신 안내 */
  function lockHTML() {
    return '<div class="card next"><h3>🔒 꼬들은 꼬맨틀을 마친 뒤에 열려요</h3><p>오늘 코스는 <b>꼬맨틀 → 꼬들</b> 순서예요. 꼬맨틀을 끝내면(맞히든 포기하든) 꼬들이 열려요. 연습은 언제든 할 수 있어요.</p><div class="btns">' +
      (opt.embedded ? '<button type="button" class="btn pri" data-go="play">꼬맨틀 하러 가기</button><button type="button" class="btn" data-go="prac" data-ks="kodle">꼬들 연습</button>' : '<a class="btn pri" href="../semantle/">🔤 꼬맨틀 하러 가기</a>') + '</div></div>';
  }
  function gameHTML(which) {
    var m = GM[which];
    if (which === 'play' && SV.today && SV.today.locked) return lockHTML();
    return (which === 'play' ? bannerHTML() : '') + '<div class="card kd' + (opt.embedded ? ' kemb' : '') + (KX ? ' kx' : '') + '"><div class="kh"><b>' + (which === 'play' ? '오늘의 꼬들 <span class="tag">#' + (m.no + 1) + '</span>' : '연습 문제 <span class="tag">기록 없음</span>') + '</b><small>' + m.guesses.length + '/' + TRIES + '</small></div>' +
      boardHTML(m, CUR[which], false) + '<div class="kmsg" id="kdMsg"></div>' + (m.done ? resultHTML(m) : keysHTML(m)) + '</div>';
  }
  /** 한 화면에 다 들어오게: 칸 · 키 크기를 화면 남은 높이 · 너비에 맞춰 정함 (스크롤 없이 보드 + 키보드 / 결과) */
  function fit() {
    var c = host && host.querySelector('.kd'); if (!c || !c.isConnected) return;
    var wide = (c.parentNode.clientWidth || window.innerWidth) >= 760; c.classList.toggle('kwide', wide);   // 넓은 화면(PC): 칸은 왼쪽 · 키보드(결과)는 오른쪽에 나란히
    var t0 = 40, k0 = 36; c.style.setProperty('--kt', t0 + 'px'); c.style.setProperty('--kk', k0 + 'px');
    var keys = c.querySelector('.keys'), rowsH = 6 * t0, kbH = keys && !wide ? keys.offsetHeight : 0, total = c.offsetHeight;
    var other = total - rowsH - kbH;                                  // 칸 · 키보드를 뺀 나머지 높이 (머리 · 안내 · 여백 · 결과)
    var top = c.getBoundingClientRect().top + (window.pageYOffset || 0);
    var xl = document.documentElement.classList.contains('xl'), reserve = xl ? 74 : 20;   // 엑셀 모드는 아래 시트 탭 · 상태줄 자리
    var avail = (window.innerHeight || 700) - top - reserve - 10;
    var width = Math.min(c.clientWidth || 360, 520) - 28;
    var unit = keys && !wide ? 6 + 3 * 0.85 : 6;                       // 좁은 화면에서 키보드가 아래에 있으면 칸 6줄 + 키 4줄(칸의 0.9배)
    var t = Math.floor(Math.min((avail - other - (keys && !wide ? 24 : 0)) / unit, wide ? 64 : (width - (KX ? 38 : 25)) / 6, 64)); t = Math.max(t, 20);
    var kk = wide ? Math.max(40, Math.min(54, Math.round(t * 0.95))) : Math.max(26, Math.min(46, Math.round(t * 0.85)));
    c.style.setProperty('--kt', t + 'px'); c.style.setProperty('--kk', kk + 'px');
  }
  /** 지난 판 목록: 서버(오늘 문제 기록) + 이 기기 로그(연습 포함)를 합쳐 최근순 */
  function rowsAll() {
    var L = (load(KLOG) || []).map(function (x) { return { day: x.day, no: x.no, prac: x.prac, win: x.win, n: x.n, sec: x.sec, aw: x.aw, g: x.g, pts: null, at: x.at }; });
    var H = SV.today && SV.today.history ? SV.today.history : null;
    if (!H) return L;
    var have = {}; H.forEach(function (x) { have[x.day] = 1; });
    var out = H.map(function (x) { return { day: x.day, no: x.no, prac: 0, win: x.win, n: x.n, sec: x.sec, aw: x.aw, g: x.g, pts: x.points, at: 0 }; });
    L.forEach(function (x) { if (x.prac || !have[x.day]) out.push(x); });
    return out.sort(function (a, b) { return a.day < b.day ? 1 : a.day > b.day ? -1 : (b.at || 0) - (a.at || 0); });
  }
  function histHTML() {
    var sv = SV.today && SV.today.stats, st = sv ? { played: sv.plays, wins: sv.wins, streak: sv.streak, best: sv.best, dist: sv.dist } : stats(), mx = Math.max.apply(null, st.dist.concat(1)), RA = rowsAll(), h = '';
    if (sv) h += '<div class="card"><h3>🏆 꼬들 점수 <small>꼬맨틀 순위에 합산</small></h3><div class="stats4"><div><b>' + sv.points + '</b><span>누적</span></div><div><b>' + sv.week + '</b><span>이번 주</span></div><div><b>' + sv.season + '</b><span>이번 시즌</span></div><div><b>' + sv.avg + '</b><span>평균 추측</span></div></div></div>';
    else if (!token()) h += '<div class="note">🔑 로그인하면 점수 · 기록이 서버에 저장돼 기기를 바꿔도 이어져요. <button type="button" class="btn sm pri kakao" id="kdBnLogin">카카오 로그인</button></div>';
    h += '<div class="card"><h3>📊 내 꼬들 기록 <small>' + (sv ? '서버 기준' : '이 기기 기준') + '</small></h3><div class="stats4"><div><b>' + st.played + '</b><span>플레이</span></div><div><b>' + (st.played ? Math.round(st.wins / st.played * 100) : 0) + '%</b><span>정답률</span></div><div><b>' + st.streak + '</b><span>연속</span></div><div><b>' + st.best + '</b><span>최고 연속</span></div></div>' +
      '<div class="dist">' + st.dist.map(function (n, i) { return '<div><span style="width:14px">' + (i + 1) + '</span><i style="width:' + Math.max(8, n / mx * 100) + '%">' + n + '</i></div>'; }).join('') + '</div></div>';
    h += '<div class="card"><h3>📜 지난 판 <small>최근 ' + Math.min(RA.length, 50) + '개</small></h3>' + (RA.length ? RA.slice(0, 50).map(function (x) {
      var pre = (typeof x.g === 'string' ? x.g.split('|').filter(Boolean) : x.g || []).map(function (w) { var a = jamo(x.aw); return a ? score(w, a).map(function (c) { return c === 'g' ? '🟩' : c === 'y' ? '🟨' : '⬛'; }).join('') : ''; }).join('\n');
      return '<details class="hc"><summary><span>' + (x.win ? '🎉' : '😵') + '</span><span>' + esc(x.day.slice(5)) + (x.prac ? ' 연습' : ' #' + (x.no + 1)) + '</span><b>' + esc(x.aw) + '</b><small>' + (x.win ? x.n + '번' : '실패') + (x.win && x.pts != null ? ' · +' + x.pts + '점' : '') + (x.sec ? ' · ' + x.sec + '초' : '') + '</small></summary><pre>' + pre + '</pre></details>';
    }).join('') : '<div class="empty">아직 기록이 없어요. 오늘 문제부터 풀어 보세요!</div>') + '</div>';
    return h;
  }
  function subText() { return view === 'play' ? '오늘 #' + (GM.play ? GM.play.no + 1 : '') : view === 'prac' ? '기록 없는 연습 판' : '지난 판 · 연속'; }
  function render(pop) {
    if (!host) return;
    if (opt.onHead) opt.onHead(nick(), ready ? subText() : '');
    var tabs = opt.embedded ? '' : '<nav class="seg kdtabs" id="kdtabs">' + [['play', '오늘 꼬들'], ['prac', '연습'], ['hist', '꼬들 기록']].map(function (t) { return '<button type="button" data-kv="' + t[0] + '"' + (t[0] === view ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</nav>';
    if (!ready) { host.innerHTML = tabs + '<div class="card"><div class="empty">' + (loadErr ? '단어 목록을 불러오지 못했어요. 새로고침해 주세요' : '⏳ 단어를 불러오는 중…') + '</div></div>'; return; }
    KX = !!opt.embedded && document.documentElement.classList.contains('xl');
    host.innerHTML = tabs + (view === 'hist' ? histHTML() : gameHTML(view));
    wire(); if (view !== 'hist') { fit(); cellInfo(GM[view]); }
  }
  function msg(t, bad) { var e = $('kdMsg'); if (e) { e.textContent = t || ''; e.className = 'kmsg' + (bad ? ' bad' : ''); } }
  function shake(m) { var r = $('r' + m.guesses.length); if (r) { r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake'); } }
  /** 결과 공유 (꼬맨틀과 같은 방식): 휴대폰은 공유창(카카오톡 선택), PC 는 공유창에 카카오톡이 안 나와서 바로 복사. 공유가 실패하면(취소 제외) 복사, 복사도 안 되면 글을 보여 줌 */
  var sharing = false;
  function copyBox(text) {
    openModal('<h2>결과 복사</h2><p>아래 글을 길게 눌러 복사한 뒤 단톡방에 붙여넣어 주세요.</p><textarea class="cbox" readonly rows="3" style="width:100%">' + esc(text) + '</textarea><div class="btns"><button type="button" class="btn pri" data-x>닫기</button></div>');
    var t = document.querySelector('#kdModal textarea'); if (t) { t.focus(); t.select(); }
  }
  function shareResult(text) {
    if (sharing) return; sharing = true;
    var done = function () { sharing = false; };
    var copy = function () {
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { done(); toast('복사했어요. 단톡방에 붙여넣어 주세요'); }, function () { done(); copyBox(text); });
    };
    var ua = navigator.userAgent || '', phone = /Android|iPhone|iPad|iPod|Mobi/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (phone && navigator.share) { navigator.share({ text: text }).then(done, function (e) { if (e && e.name === 'AbortError') done(); else copy(); }); return; }
    copy();
  }
  function wire() {
    var s = $('kdShare'); if (s) s.onclick = function () { shareResult(shareText(GM[view])); };
    var br = $('kdBrag'); if (br) br.onclick = function () { shareResult(bragText(GM[view])); };
    var p = $('kdNext'); if (p) p.onclick = function () { GM.prac = newGame(true); CUR.prac = ''; render(); };
    var rt = $('kdRetry'); if (rt) rt.onclick = function () { SV.res = null; subN = 0; srvSubmit(GM[view]); };
    var nd = $('kdNewDay'); if (nd) nd.onclick = newDay;
    var g = $('kdGoPrac'); if (g) g.onclick = function () { go('prac'); };
    var sr = $('kdSrvRetry'); if (sr) sr.onclick = function () { SV.tryN = 0; srvToday().then(function () { render(); }); };
    ['kdBnLogin', 'kdResLogin'].forEach(function (id) { var b = $(id); if (b) b.onclick = function (e) { e.preventDefault(); startLogin(); }; });
  }
  function go(v) { view = v; if (opt.standalone) { try { history.replaceState(null, '', '#' + v); } catch (e) {} } render(); }

  /* ── 입력 ── */
  /** 입력 중인 줄의 칸만 갱신 (카드 전체를 다시 그리지 않음 — 키를 누를 때마다 가장 자주 도는 길이라 가볍게) */
  function paintCur(m) {
    var r = $('r' + m.guesses.length); if (!r) return render();
    var cur = CUR[view], cs = r.querySelectorAll('.c');
    for (var i = 0; i < LEN; i++) { var ch = cur.charAt(i); if (cs[i].textContent !== ch) { cs[i].textContent = ch; cs[i].className = 'c' + (ch ? ' f' : ''); } }
    if (KX) {   // 활성 셀 · 머리글 강조를 옮김
      var a = activeCell(m, cur), old = host.querySelector('.c.sel'); if (old) old.classList.remove('sel'); if (a && cs[a.c]) cs[a.c].classList.add('sel');
      [].forEach.call(host.querySelectorAll('.ch'), function (t, k) { t.classList.toggle('hl', !!a && a.c === k); }); cellInfo(m);
    }
    msg('');
  }
  function press(k) {
    if (!ready || modalOpen || (view !== 'play' && view !== 'prac')) return;
    var m = GM[view]; if (m.done) return;
    if (view === 'play' && SV.today && SV.today.locked) return;
    var cur = CUR[view];
    if (k === 'Shift') { shift = !shift; return render(); }
    if (k === 'Back') { CUR[view] = cur.slice(0, -1); return paintCur(m); }
    if (k === 'Enter') {
      if (cur.length < LEN) { msg('자모 6개를 모두 넣어 주세요', true); return shake(m); }
      ensureG();
      if (!G[cur]) { msg('목록에 없는 단어예요', true); return shake(m); }
      if (m.guesses.indexOf(cur) >= 0) { msg('이미 쓴 단어예요', true); return shake(m); }
      if (!m.t0) m.t0 = Date.now();
      if (!m.prac && srvOn() && nick()) m.who = nick();
      m.guesses.push(cur); CUR[view] = '';
      if (!m.prac && srvOn()) ensureStarted().catch(startFail);   // 첫 추측 때 서버 기록을 시작 (시작 시각 = 첫 추측) — 실패하면 알리고 다시 시도
      if (cur === m.ans) finish(m, true); else if (m.guesses.length >= TRIES) finish(m, false); else srvSave(m);
      persist(m); return render(true);
    }
    if (view === 'play' && !m.prac && srvOn() && !SV.nonce && !SV.starting) ensureStarted().catch(startFail);   // 첫 글자를 누르는 순간 시작을 시도 (Enter 까지 기다리지 않아 연결 실패를 더 일찍 알게 됨)
    var add = k, wasShift = shift; shift = false;
    if (cur.length + add.length <= LEN) { if (!m.t0 && !m.guesses.length) m.t0 = Date.now(); CUR[view] = cur + add; if (wasShift) render(); else paintCur(m); } else if (wasShift) render();
  }

  /* ── 창 ── */
  function openModal(html) {
    closeModal();
    var d = document.createElement('div'); d.id = 'kdModal';
    d.innerHTML = '<div class="mbg" id="kdMbg"><div class="sheet" role="dialog" aria-modal="true" tabindex="-1"><button type="button" class="x" data-x aria-label="닫기">✕</button>' + html + '</div></div>';
    document.body.appendChild(d); modalOpen = true;
    d.addEventListener('click', function (e) { if (e.target.id === 'kdMbg' || e.target.closest('[data-x]')) closeModal(); });
  }
  function closeModal() { var d = document.getElementById('kdModal'); if (d && d.parentNode) d.parentNode.removeChild(d); modalOpen = false; }
  function help() {
    openModal('<h2>🟩 꼬들 하는 법</h2><p>정답은 <b>자모 6개</b>로 이루어진 단어예요. <b>6번 안에</b> 맞혀 보세요. 자모 키보드로 6칸을 채우고 <b>입력</b>을 누르면 색깔로 알려 줘요.</p>' +
      '<p>🟩 자모와 자리가 모두 맞음<br>🟨 자모는 있지만 다른 자리<br>⬛ 정답에 없음</p>' +
      '<p>한 칸은 <b>자모 하나</b>예요. ㄲ · ㅐ 같은 글자는 한 칸이고, ㅘ · ㅝ · ㅢ 같은 겹모음과 겹받침(ㄳ …)은 <b>기본 자모 둘</b>로 나눠 넣어요. 예: ‘공룡’ = ㄱㅗㅇㄹㅠㅇ · ‘왕’ = ㅇㅗㅏㅇ.</p>' +
      '<p>매일 하나(자정에 바뀜). 컴퓨터에서는 자판(두벌식)으로도 입력돼요. 연습 탭에서는 기록 없이 마음껏 풀 수 있어요.</p><div class="btns"><button type="button" class="btn pri" data-x>시작</button></div>');
    save(KHELP, 1);
  }

  /* ── 시작 ── */
  var RAW = [], GI = 0, loadErr = false;
  function buildSome(n) { var end = Math.min(RAW.length, GI + n); for (; GI < end; GI++) { var w = RAW[GI], j = w && jamo(w); if (j && j.length === LEN) G[j] = 1; } return GI >= RAW.length; }
  function idleBuild() {
    if (GI >= RAW.length) return;
    var go = function () { buildSome(1500); if (GI < RAW.length) idleBuild(); };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 800 }); else setTimeout(go, 30);
  }
  function ensureG() { if (GI < RAW.length) buildSome(RAW.length); }   // 입력 확인 때 아직이면 그 자리에서 마저
  function onHostClick(e) {
    var k = e.target.closest('[data-k]'); if (k) return press(k.getAttribute('data-k'));
    var v = e.target.closest('[data-kv]'); if (v) go(v.getAttribute('data-kv'));
  }
  function loadWords() {
    if (loading || ready) return; loading = true;
    fetch(BASE + 'words.txt?v=' + VER).then(function (r) { return r.text(); }).then(function (t) {
      var L = t.split('\n'); A = L[0].trim().split(' ').filter(Boolean);
      RAW = L[1].trim().split(' '); GI = 0; idleBuild();   // 입력 가능 단어 집합은 한가할 때 조금씩 만듦 (처음 열 때 멈칫하지 않게)
      GM.play = newGame(false); GM.prac = newGame(true); ready = true; loading = false; render();
      if (!load(KHELP)) help();
      srvToday().then(function () { render(); });
    }).catch(function () { loading = false; loadErr = true; render(); });
  }
  if (!kbound) {
    kbound = true;
    document.addEventListener('keydown', function (e) {
      if (!host || !host.isConnected || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === 'Enter') { e.preventDefault(); press('Enter'); } else if (e.key === 'Backspace') { e.preventDefault(); press('Back'); } else if (PHYS[e.code]) { e.preventDefault(); var ch = PHYS[e.code]; press(e.shiftKey && SHIFTED[ch] ? SHIFTED[ch] : ch); }
    });
  }
  /** 칸(host)에 꼬들을 그림. opt: standalone(자기 페이지) · onHead(닉네임, 부제) · toast(글, 오류?) · view('play' | 'prac' | 'hist') */
  function mount(h, o) {
    host = h; opt = o || {}; modalOpen = false; closeModal();
    if (opt.view) view = opt.view;
    if (opt.embedded && opt.mode) view = opt.mode;
    host.addEventListener('click', onHostClick);
    render(); loadWords();
    if (ready && token()) srvToday().then(function () { render(); });
  }
  window.addEventListener('resize', function () { if (host && host.isConnected && view !== 'hist') fit(); });
  window.JMB_KODLE = { mount: mount, help: help, go: go, version: VER };
  var own = document.getElementById('kodleHost');
  if (own) {   // 꼬들 자기 페이지: 머리줄 버튼을 여기서 연결
    var h0 = (location.hash || '').slice(1);
    mount(own, { standalone: true, view: h0 === 'prac' || h0 === 'hist' ? h0 : 'play', onHead: function (nk, sub) { var a = document.getElementById('acct'), b = document.getElementById('sub'); if (a) { a.textContent = nk || '로그인'; a.classList.toggle('on', !!nk); } if (b && sub) b.textContent = sub; } });
    document.getElementById('helpBtn').onclick = help;
    document.getElementById('back').onclick = function () { location.href = '../'; };
    document.getElementById('acct').onclick = function () { if (!session()) startLogin(); else toast((nick() || '로그인됨') + ' 님'); };
  }
})();
