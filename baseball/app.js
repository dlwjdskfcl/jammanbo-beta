/* 잠만보 ⚾ 숫자야구 — 하루 하나, 서로 다른 숫자 4개(0~9)를 10번 안에 맞히기. 스트라이크 = 숫자 · 자리 맞음, 볼 = 숫자만 맞음.
 * 이 파일은 모듈: window.JMB_BB.mount(요소, 옵션) — 자기 페이지(baseball/)와 꼬맨틀 페이지의 '⚾ 야구' 탭에서 같이 씀.
 * 오늘 문제는 정답을 화면이 모름 — 추측마다 서버(Baseball.js bbGuess)가 판정하고 기록함(로그인 회원). 점수는 꼬맨틀 주간 · 시즌 · 누적에 합산.
 * 연습 판은 이 기기에서 무작위 숫자로(기록 없음). */
(function () {
  'use strict';
  var VER = '1.0.4', LEN = 4, TRIES = 10, BASE = 100, PER = 10, FREE = 5, MIN = 40;   // 점수 상수는 서버 BB_CFG_ 와 같게 (점수는 서버가 정함, 여기는 안내용)
  var CFG = window.JMB_CONFIG || {}, ENV = CFG.env || 'prod', SFX = ENV !== 'prod' ? '_' + ENV : '';
  var KEY = 'jmb_bb_v1' + SFX, KMEMO = 'jmb_bb_memo' + SFX, KPLOG = 'jmb_bb_plog' + SFX, KHELP = 'jmb_bb_help', KAUTH = 'jmb_kakao_v2' + SFX;
  var API = CFG.api || '', ROOT = (function () { var seg = location.pathname.split('/')[1] || ''; return /\.github\.io$/.test(location.hostname) && seg ? '/' + seg + '/' : '/'; })();
  var host = null, opt = {}, view = 'play', modalOpen = false, kbound = false;
  var $ = function (id) { return host ? host.querySelector('#' + id) : null; };
  // 서버 상태: today = bbToday 응답(null = 아직 모름) · err = 확인 실패 글 · busy = 판정 기다리는 중 · day = 마지막으로 받은 문제 날짜 · skew = 받을 때 이미 기기 날짜가 달랐음(시계가 틀림)
  var SV = { today: null, err: '', loading: false, busy: false, day: '', skew: false };
  var GM = { play: { g: [], done: false }, prac: null };   // g = [{q, s, b}] (오늘 판은 서버 판정만 담음)
  var CUR = { play: '', prac: '' }, MEMO = { play: [], prac: [] };

  /* ── 도우미 ── */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function kstDay(ms) { return new Date(Date.now() + 9 * 3600e3 + (ms || 0)).toISOString().slice(0, 10); }
  function md(day) { var p = String(day || kstDay()).split('-'); return (+p[1]) + '/' + (+p[2]); }
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function token() { var s = load(KAUTH); return s && s.token ? s.token : ''; }
  function nick() { var a = load(KAUTH); return a && a.user && a.user.nickname ? String(a.user.nickname) : ''; }
  function basePts(n) { return Math.max(MIN, BASE - PER * Math.max(0, n - FREE)); }
  function judge(q, ans) { var s = 0, b = 0; for (var i = 0; i < LEN; i++) { if (q.charAt(i) === ans.charAt(i)) s++; else if (ans.indexOf(q.charAt(i)) >= 0) b++; } return { s: s, b: b }; }
  function sbText(x) { return x.s === 0 && x.b === 0 ? '아웃' : (x.s ? x.s + 'S' : '') + (x.s && x.b ? ' ' : '') + (x.b ? x.b + 'B' : ''); }
  function api(fn, args, ms) {
    if (!API) return Promise.reject(new Error('설정 파일(config.js)을 읽지 못했어요'));
    var ctl = typeof AbortController === 'function' ? new AbortController() : null, timer = ctl ? setTimeout(function () { ctl.abort(); }, ms || 25000) : 0;
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, cache: 'no-store', signal: ctl ? ctl.signal : undefined, body: JSON.stringify({ fn: fn, args: args || [], env: ENV !== 'prod' ? 'beta' : undefined }) })
      .then(function (r) { if (!r.ok) throw new Error('서버 응답 오류 (' + r.status + ')'); return r.json(); })
      .then(function (j) { clearTimeout(timer); if (!j || !j.ok) { var er = new Error((j && j.e) || '알 수 없는 오류'); er.server = true; throw er; } return j.r; },
        function (e) { clearTimeout(timer); throw e && e.name === 'AbortError' ? new Error('응답이 너무 늦어요') : e instanceof TypeError ? new Error('인터넷 연결을 확인해 주세요') : e; });
  }
  /** 다시 보내면 될 수 있는 오류 — 연결 끊김 · 응답 없음 · 서버 락 대기 · 요청 과다 (꼬들 transient 와 같은 기준). 규칙 거절은 아님 */
  function transient(e) { var m = String((e && e.message) || ''); return !e || !e.server || /lock|Lock|too many|바빠|잠시 후|시간이 초과|Timeout|timeout|서버 응답 오류/.test(m); }
  /** 재시도: 일시 오류만 최대 4번 (1.5 · 3 · 5 · 8초 뒤) */
  function apiRetry(fn, args, onWait) {
    var waits = [1500, 3000, 5000, 8000], i = 0;
    function once() { return api(fn, args).catch(function (e) { if (!transient(e) || i >= waits.length) throw e; if (onWait) onWait(e, i + 1); return new Promise(function (r) { setTimeout(r, waits[i++]); }).then(once); }); }
    return once();
  }
  function startLogin() {
    if (!CFG.kakaoRestKey) return toast('카카오 로그인 설정을 찾지 못했어요', true);
    var st; try { st = [].slice.call(crypto.getRandomValues(new Uint32Array(4))).join(''); } catch (e) { st = String(Math.random()).slice(2) + Date.now(); }
    try { localStorage.setItem('jmb_kakao_state' + SFX, JSON.stringify({ s: st, t: Date.now() })); sessionStorage.setItem('jmb_after_login', location.pathname); } catch (e) {}
    location.href = 'https://kauth.kakao.com/oauth/authorize?client_id=' + encodeURIComponent(CFG.kakaoRestKey) + '&redirect_uri=' + encodeURIComponent(location.origin + ROOT) + '&response_type=code&state=' + encodeURIComponent(st);
  }
  var toastT = 0;
  function toast(t, bad) {
    if (opt.toast) return opt.toast(t, bad);
    var e = document.getElementById('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.className = 'toast'; document.body.appendChild(e); }
    e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('on'); }, bad ? 2600 : 1800);
  }
  function rand4() { var d = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], a = new Uint32Array(10); try { crypto.getRandomValues(a); } catch (e) { for (var k = 0; k < 10; k++) a[k] = Math.floor(Math.random() * 1e9); } for (var i = 9; i > 0; i--) { var j = a[i] % (i + 1), t = d[i]; d[i] = d[j]; d[j] = t; } return d.slice(0, LEN).join(''); }
  function newPrac() { return { g: [], done: false, win: false, ans: rand4(), prac: true, t0: 0 }; }
  function memoOf(v) { if (v === 'play') { var m = load(KMEMO); if (m && m.day === kstDay() && m.m && m.m.length === 10) MEMO.play = m.m; } if (!MEMO[v] || MEMO[v].length !== 10) MEMO[v] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; return MEMO[v]; }
  /** 오늘 끝냈는지 — 꼬맨틀 탭의 주황 점 · '야구도 해 보세요' 안내가 읽음 */
  function markDone() { save(KEY, { day: SV.day || kstDay(), done: true }); if (opt.onDone) try { opt.onDone(); } catch (e) {} }

  /* ── 서버 ── */
  function adopt(my) {   // 서버 상태(my)를 오늘 판으로
    my = my || { state: 'ready', g: [] };
    GM.play = { g: (my.g || []).map(function (x) { return { q: x.q, s: x.s, b: x.b }; }), done: my.state === '완료', win: !!my.win, ans: my.answer || '', res: my.state === '완료' ? my : null, expired: my.state === '만료' };
    if (GM.play.done) markDone();
  }
  function srvToday() {
    if (!token()) { SV.today = { loginRequired: true }; return Promise.resolve(); }
    if (SV.loading) return Promise.resolve(); SV.loading = true; SV.err = ''; var d0 = kstDay();
    return apiRetry('bbToday', [token()]).then(function (r) {
      SV.loading = false; SV.today = r;
      if (r && r.loginRequired) return;
      SV.skew = r.day !== d0 && r.day !== kstDay() && r.day !== kstDay(3e5);   // 기기가 5분 안쪽으로 늦은 건 봐줌
      if (SV.day && SV.day !== r.day) { CUR.play = ''; MEMO.play = []; }   // 새 문제에 어제 메모 · 쓰던 숫자를 남기지 않음
      SV.day = r.day;
      if (!SV.busy) adopt(r.my);
    }, function (e) { SV.loading = false; SV.err = e.message || '서버 확인 실패'; });
  }
  /** 화면을 열어 둔 사이 자정이 지남 (기기 시계가 틀린 것과 구분) */
  function dayOver() { return !!(SV.today && SV.today.day && !SV.skew && SV.today.day < kstDay()); }
  function newDay(t) { SV.today = null; SV.err = ''; GM.play = { g: [], done: false }; if (t) toast(t); render(); return srvToday().then(function () { render(); }); }
  /** 날짜가 바뀌었으면 true — 시작 안 한 판은 바로 새 문제로, 하던 판 · 끝낸 판은 그대로 두고 '새 문제 열기' 를 보여 줌 */
  function roll() {
    if (!dayOver()) return false;
    if (GM.play.g.length) render(); else newDay('날짜가 바뀌어서 새 문제를 열었어요');
    return true;
  }
  /** 오늘 판 한 번 추측: 서버가 판정 · 기록. 일시 오류는 다시 보냄(같은 k 라 두 번 기록되지 않음), 규칙 거절은 입력을 되돌림 */
  function sendGuess(q) {
    var m = GM.play, k = m.g.length;
    SV.busy = true; m.pend = q; CUR.play = ''; render();
    apiRetry('bbGuess', [token(), q, k], function (e, n) { msg('⏳ 연결이 불안정해요 — 다시 보내는 중 (' + n + ')', true); }).then(function (r) {
      SV.busy = false; m.pend = '';
      if (r.day && r.day !== SV.day) return newDay(k ? '날짜가 바뀌어서 새 문제를 열었어요. 어제 판은 이어서 할 수 없어요' : '날짜가 바뀌어서 새 문제에 첫 추측으로 넣었어요');   // 보내는 사이 자정이 지남
      if (r.sync) { adopt(r.my); toast(r.my && r.my.state === '완료' ? '오늘 판은 이미 끝났어요' : '서버에 저장된 판으로 맞췄어요'); return render(); }
      if (r.k === k) m.g.push({ q: r.q, s: r.s, b: r.b });
      if (r.done) { adopt(r.my); SV.today && (SV.today.bd = (SV.today.bd || 0) + 1); }
      render(true);
    }, function (e) {
      SV.busy = false; m.pend = ''; CUR.play = q; render();
      msg((transient(e) ? '⚠️ 서버에 못 보냈어요 — 확인을 다시 눌러 주세요 (' : '⚠️ ') + (e.message || '오류') + (transient(e) ? ')' : ''), true);
    });
  }

  /* ── 그리기 ── */
  function boardHTML(m, cur, pop) {
    var h = '<table class="bbgrid" id="bbBoard" aria-live="polite"><thead><tr><th class="corner"></th><th>A</th><th>B</th><th>C</th><th>D</th><th class="sb">판정</th></tr></thead><tbody>';
    for (var r = 0; r < TRIES; r++) {
      var x = m.g[r], pend = !x && r === m.g.length && m.pend, typing = !x && !pend && r === m.g.length && !m.done, q = x ? x.q : pend ? m.pend : typing ? cur : '';
      h += '<tr class="' + (x ? 'done' : typing ? 'act' : '') + (pop && x && r === m.g.length - 1 ? ' pop' : '') + (x && x.s === LEN ? ' win' : '') + '"><th>' + (r + 1) + '</th>';
      for (var c = 0; c < LEN; c++) h += '<td class="d' + (x && x.s === LEN ? ' ok' : '') + '">' + esc(q.charAt(c)) + '</td>';
      h += '<td class="sb">' + (x ? '<span class="' + (x.s === 0 && x.b === 0 ? 'out' : x.s === LEN ? 'hit' : '') + '">' + sbText(x) + '</span>' : pend ? '<span class="wait">판정 중…</span>' : '') + '</td></tr>';
    }
    return h + '</tbody></table>';
  }
  function keysHTML(m, cur) {
    var dis = SV.busy || m.done;
    var k = function (d) { return '<button type="button" data-k="' + d + '"' + (cur.indexOf(String(d)) >= 0 || dis ? ' disabled' : '') + '>' + d + '</button>'; };
    return '<div class="bbkeys">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k).join('') +
      '<button type="button" class="w" data-k="Back"' + (dis ? ' disabled' : '') + ' aria-label="지우기">⌫</button><button type="button" class="w pri" data-k="Enter"' + (dis ? ' disabled' : '') + '>확인</button></div>';
  }
  /** 메모: 숫자를 누를 때마다 ? → ✗(없음) → ○(있음) — 이 기기에만, 판정에는 안 쓰임 */
  function memoHTML(v) {
    var M = memoOf(v);
    return '<div class="bbmemo"><small>메모</small>' + M.map(function (st, d) { return '<button type="button" data-memo="' + d + '" class="m' + st + '" aria-label="' + d + ' 메모">' + d + '</button>'; }).join('') + '</div>';
  }
  function scoreHTML(m) {
    var r = m.res;
    if (!r) return '';
    if (!r.win) return '<p class="hint">0점 — 내일 다시 도전! (기록은 서버에 저장됐어요)</p>';
    var p = r.parts || {};
    if (p.late) return '<div class="pts">+' + r.points + '점</div><div class="parts"><span class="chip">🌙 밤 23:30 이후 정답 <b>' + r.points + '</b></span></div><p class="hint">밤 23:30 에 모임 톡방에 정답이 공개돼서, 그 뒤에 맞히면 고정 점수예요</p>';
    return '<div class="pts">+' + r.points + '점</div><p class="hint">꼬맨틀 주간 · 시즌 점수에 합산돼요</p>';
  }
  function shareText(m, day) {
    var n = m.g.length, grid = m.g.map(function (x) { return new Array(x.s + 1).join('🟢') + new Array(x.b + 1).join('🟡') + new Array(LEN - x.s - x.b + 1).join('⚫'); }).join('\n');
    return '⚾ 숫자야구 ' + md(day) + (m.win ? ' 🎉' : '') + '\n' + (m.win ? '🏅 ' + n + '/' + TRIES + '번 만에 성공' + (m.res && m.res.points ? ' · ⭐' + m.res.points + '점' : '') : '😵 ' + TRIES + '번 안에 못 맞혔어요') + '\n' + grid;
  }
  function resultHTML(m) {
    if (!m.done) return '';
    var emb = !!opt.embedded;
    var more = m.prac ? '<button type="button" class="btn" id="bbNext">다른 문제</button>'
      : emb ? '<button type="button" class="btn" data-go="rank">순위</button><button type="button" class="btn" data-go="prac" data-ks="bb">연습</button>'
      : '<button type="button" class="btn" data-kv="prac">연습</button><a class="btn" href="../semantle/">🔤 꼬맨틀</a>';
    return '<div class="kres"><div class="khead"><span class="em">' + (m.win ? '🎉' : '😵') + '</span><b>' + (m.win ? '정답이에요!' : '아쉬워요') + '</b></div>' +
      '<p class="ans">' + (m.win ? '<b>' + esc(m.ans) + '</b> — ' + m.g.length + '번 만에 맞혔어요' : '정답은 <b>' + esc(m.ans) + '</b> 였어요') + (m.prac ? ' <small>· 연습(기록 없음)</small>' : '') + '</p>' +
      (m.prac ? '' : scoreHTML(m)) + '<div class="btns">' + (m.prac ? '' : '<button type="button" class="btn pri" id="bbShare">카톡으로 공유</button>') + more + '</div>' +
      (m.prac ? '' : dayOver() ? overHTML() : '<p class="hint" style="text-align:center;margin:4px 0 0">다음 문제는 내일 00:00에 열려요</p>') + '</div>';
  }
  function overHTML() { return '<div class="kmsg">날짜가 바뀌었어요.' + (GM.play.done ? '' : ' 이 판은 어제 문제라 이어서 할 수 없어요.') + '</div><div class="btns"><button type="button" class="btn pri" id="bbNewDay">새 문제 열기</button></div>'; }
  function noteHTML() {
    var t = SV.today;
    if (!token() || (t && t.loginRequired)) return '<div class="note">🔑 오늘 문제는 <b>로그인한 회원</b>만 풀 수 있어요 — 점수가 꼬맨틀 순위에 합산돼요. <button type="button" class="btn sm pri kakao" id="bbLogin">카카오 로그인</button> <button type="button" class="btn sm" data-kv="prac">연습하기</button></div>';
    if (SV.err && !t) return '<div class="note warn">⚠️ 서버 확인이 안 됐어요 (' + esc(SV.err) + '). <button type="button" class="btn sm" id="bbRetry">다시 확인</button></div>';
    if (!t) return '<div class="note">⏳ 오늘 문제를 확인하는 중…</div>';
    if (SV.skew && t.day !== kstDay()) return '<div class="note warn">⚠️ 이 기기의 날짜가 서버와 달라요 (서버 ' + esc(String(t.day).slice(5)) + '). 날짜 · 시간을 \'자동\'으로 맞춰 주세요.</div>';
    if (GM.play.expired) return '<div class="note warn">이 판은 날짜가 지나 만료됐어요.</div>';
    return '';
  }
  function gameHTML(v) {
    var m = v === 'play' ? GM.play : GM.prac, locked = v === 'play' && (!SV.today || SV.today.loginRequired || (SV.err && !SV.today) || GM.play.expired);
    var over = v === 'play' && dayOver(), head = v === 'play' ? (over ? md(SV.today.day) + ' 숫자야구' : '오늘의 숫자야구') + (SV.today && SV.today.no ? ' <span class="tag">#' + SV.today.no + '</span>' : '') : '연습 문제 <span class="tag">기록 없음</span>';
    var bd = v === 'play' && SV.today && SV.today.bd ? '<p class="hint course">오늘 ' + SV.today.bd + '명이 마쳤어요 · 점수는 🏆 순위에서 (횟수 · 결과는 나만 봐요)</p>' : '';
    return (v === 'play' ? noteHTML() : '') + '<div class="card kd bb' + (opt.embedded ? ' kemb' : '') + '"><div class="kh"><b>' + head + '</b><small>' + m.g.length + '/' + TRIES + '</small></div>' +
      (locked ? '' : boardHTML(m, CUR[v], false) + '<div class="kmsg" id="bbMsg"></div>' + (m.done ? resultHTML(m) + (v === 'play' ? bd : '') : over ? overHTML() : memoHTML(v) + keysHTML(m, CUR[v]) + (v === 'play' ? bd : ''))) + '</div>';
  }
  function histHTML() {
    var t = SV.today, st = t && t.stats, h = '';
    if (!token() || !t || t.loginRequired) h += '<div class="note">🔑 로그인하면 숫자야구 기록 · 점수가 서버에 저장돼요. <button type="button" class="btn sm pri kakao" id="bbLogin">카카오 로그인</button></div>';
    if (st) {
      var mx = Math.max.apply(null, st.dist.concat(1));
      h += '<div class="card"><h3>🏆 숫자야구 점수 <small>꼬맨틀 순위에 합산</small></h3><div class="stats4"><div><b>' + st.points + '</b><span>누적</span></div><div><b>' + st.week + '</b><span>이번 주</span></div><div><b>' + st.season + '</b><span>이번 시즌</span></div><div><b>' + st.avg + '</b><span>평균 추측</span></div></div></div>';
      h += '<div class="card"><h3>📊 내 숫자야구 기록</h3><div class="stats4"><div><b>' + st.plays + '</b><span>플레이</span></div><div><b>' + (st.plays ? Math.round(st.wins / st.plays * 100) : 0) + '%</b><span>정답률</span></div><div><b>' + st.streak + '</b><span>연속</span></div><div><b>' + st.best + '</b><span>최고 연속</span></div></div>' +
        '<div class="dist">' + st.dist.map(function (n, i) { return '<div><span style="width:18px">' + (i + 1) + '</span><i style="width:' + Math.max(8, n / mx * 100) + '%">' + n + '</i></div>'; }).join('') + '</div></div>';
    }
    var H = (t && t.history) || [], P = (load(KPLOG) || []).slice(0, 20);
    h += '<div class="card"><h3>📜 지난 판 <small>최근 ' + Math.min(H.length, 40) + '개</small></h3>' + (H.length ? H.map(function (x) {
      return '<details class="hc"><summary><span>' + (x.win ? '🎉' : '😵') + '</span><span>' + esc(x.day.slice(5)) + ' #' + x.no + '</span><b>' + esc(x.answer) + '</b><small>' + (x.win ? x.n + '번 · +' + x.points + '점' : '실패') + (x.sec ? ' · ' + x.sec + '초' : '') + '</small></summary><pre>' + (x.g || []).map(function (y) { return y.q + '  ' + sbText(y); }).join('\n') + '</pre></details>';
    }).join('') : '<div class="empty">아직 기록이 없어요. 오늘 문제부터 풀어 보세요!</div>') + '</div>';
    if (P.length) h += '<div class="card"><h3>🌱 연습 <small>이 기기 · 최근 ' + P.length + '판</small></h3><p class="hint">' + P.map(function (x) { return (x.win ? '🎉 ' + x.n + '번' : '😵 실패') + ' (' + esc(x.ans) + ')'; }).join(' · ') + '</p></div>';
    return h;
  }
  function render(pop) {
    if (!host) return;
    if (opt.onHead) opt.onHead(nick(), view === 'play' ? '오늘의 숫자야구' : view === 'prac' ? '기록 없는 연습 판' : '지난 판 · 점수');
    var tabs = opt.embedded ? '' : '<nav class="seg kdtabs">' + [['play', '오늘 문제'], ['prac', '연습'], ['hist', '내 기록']].map(function (t) { return '<button type="button" data-kv="' + t[0] + '"' + (t[0] === view ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</nav>';
    if (view === 'prac' && !GM.prac) GM.prac = newPrac();
    host.innerHTML = tabs + (view === 'hist' ? histHTML() : gameHTML(view));
    if (pop) { var r = host.querySelector('tr.pop'); if (r && r.scrollIntoView) try { r.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
  }
  function msg(t, bad) { var e = $('bbMsg'); if (e) { e.textContent = t || ''; e.className = 'kmsg' + (bad ? ' bad' : ''); } }
  function paintCur() {   // 입력 줄 칸만 갱신 (키를 누를 때마다 전체를 다시 그리지 않게)
    var m = view === 'play' ? GM.play : GM.prac, row = host && host.querySelector('tr.act');
    if (!row) return render();
    var cs = row.querySelectorAll('td.d'), cur = CUR[view];
    for (var i = 0; i < LEN; i++) cs[i].textContent = cur.charAt(i);
    [].forEach.call(host.querySelectorAll('.bbkeys [data-k]'), function (b) { var d = b.getAttribute('data-k'); if (/^\d$/.test(d)) b.disabled = cur.indexOf(d) >= 0 || SV.busy || m.done; });
    msg('');
  }

  /* ── 입력 ── */
  function press(k) {
    if (modalOpen || (view !== 'play' && view !== 'prac')) return;
    var m = view === 'play' ? GM.play : GM.prac; if (!m || m.done || SV.busy && view === 'play') return;
    if (view === 'play' && (!SV.today || SV.today.loginRequired || !token() || m.expired)) return;
    if (view === 'play' && roll()) return;
    var cur = CUR[view];
    if (k === 'Back') { CUR[view] = cur.slice(0, -1); return paintCur(); }
    if (k === 'Enter') {
      if (cur.length < LEN) return msg('숫자 4개를 모두 넣어 주세요', true);
      if (m.g.some(function (x) { return x.q === cur; })) return msg('이미 해 본 숫자예요', true);
      if (view === 'play') return sendGuess(cur);
      var j = judge(cur, m.ans); m.g.push({ q: cur, s: j.s, b: j.b }); CUR.prac = '';
      if (j.s === LEN || m.g.length >= TRIES) {
        m.done = true; m.win = j.s === LEN;
        var P = load(KPLOG) || []; P.unshift({ win: m.win, n: m.g.length, ans: m.ans, at: Date.now() }); save(KPLOG, P.slice(0, 50));
      }
      return render(true);
    }
    if (/^\d$/.test(k) && cur.length < LEN && cur.indexOf(k) < 0) { CUR[view] = cur + k; paintCur(); }
  }
  function memoTap(d) { if (view === 'play' && roll()) return; var M = memoOf(view); M[d] = (M[d] + 1) % 3; if (view === 'play') save(KMEMO, { day: kstDay(), m: M }); var b = host.querySelector('[data-memo="' + d + '"]'); if (b) b.className = 'm' + M[d]; }

  /* ── 창 · 공유 ── */
  function openModal(html) {
    closeModal();
    var d = document.createElement('div'); d.id = 'bbModal';
    d.innerHTML = '<div class="mbg" id="bbMbg"><div class="sheet" role="dialog" aria-modal="true" tabindex="-1"><button type="button" class="x" data-x aria-label="닫기">✕</button>' + html + '</div></div>';
    document.body.appendChild(d); modalOpen = true;
    d.addEventListener('click', function (e) { if (e.target.id === 'bbMbg' || e.target.closest('[data-x]')) closeModal(); });
  }
  function closeModal() { var d = document.getElementById('bbModal'); if (d && d.parentNode) d.parentNode.removeChild(d); modalOpen = false; }
  function help() {
    openModal('<h2>⚾ 숫자야구 하는 법</h2><p>비밀 숫자는 <b>서로 다른 숫자 4개</b>(0~9, 0으로 시작할 수 있음)예요. <b>' + TRIES + '번 안에</b> 맞혀 보세요.</p>' +
      '<p><b>S(스트라이크)</b> = 숫자와 자리가 모두 맞음<br><b>B(볼)</b> = 숫자는 있지만 다른 자리<br><b>아웃</b> = 4개 모두 없음</p>' +
      '<p>예: 정답 <b>1234</b>, 추측 <b>1325</b> → 1S 2B</p>' +
      '<p>점수: ' + FREE + '번 안에 맞히면 ' + BASE + '점, 한 번 더할 때마다 −' + PER + '점 (꼬맨틀 점수에 합산). 매일 00:00 에 새 문제. 아래 <b>메모</b> 줄은 숫자를 누를 때마다 ✗(없음) → ○(있음) 표시예요. 연습은 기록 없이 마음껏.</p><div class="btns"><button type="button" class="btn pri" data-x>시작</button></div>');
    save(KHELP, 1);
  }
  var sharing = false;
  function shareResult(text) {
    if (sharing) return; sharing = true;
    var done = function () { sharing = false; };
    var copy = function () { (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { done(); toast('복사했어요. 단톡방에 붙여넣어 주세요'); }, function () { done(); openModal('<h2>결과 복사</h2><textarea class="cbox" readonly rows="4" style="width:100%">' + esc(text) + '</textarea>'); }); };
    var ua = navigator.userAgent || '', phone = /Android|iPhone|iPad|iPod|Mobi/i.test(ua);
    if (phone && navigator.share) { navigator.share({ text: text }).then(done, function (e) { if (e && e.name === 'AbortError') done(); else copy(); }); return; }
    copy();
  }
  function go(v) { view = v; if (opt.standalone) { try { history.replaceState(null, '', '#' + v); } catch (e) {} } render(); }
  function onHostClick(e) {
    var k = e.target.closest('[data-k]'); if (k) return press(k.getAttribute('data-k'));
    var mm = e.target.closest('[data-memo]'); if (mm) return memoTap(+mm.getAttribute('data-memo'));
    var v = e.target.closest('[data-kv]'); if (v) return go(v.getAttribute('data-kv'));
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'bbLogin') return startLogin();
    if (b.id === 'bbRetry') { SV.err = ''; render(); return srvToday().then(function () { render(); }); }
    if (b.id === 'bbNewDay') return newDay();
    if (b.id === 'bbNext') { GM.prac = newPrac(); CUR.prac = ''; MEMO.prac = []; return render(); }
    if (b.id === 'bbShare') return shareResult(shareText(GM.play, SV.today && SV.today.day));
  }
  if (!kbound) {
    kbound = true;
    document.addEventListener('visibilitychange', function () { if (!document.hidden && host && host.isConnected && view === 'play' && !SV.busy) roll(); });   // 돌아왔을 때 날짜 확인
    document.addEventListener('keydown', function (e) {
      if (!host || !host.isConnected || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === 'Enter') { e.preventDefault(); press('Enter'); } else if (e.key === 'Backspace') { e.preventDefault(); press('Back'); } else if (/^\d$/.test(e.key)) { e.preventDefault(); press(e.key); }
    });
  }
  /** 칸(host)에 숫자야구를 그림. opt: standalone · embedded · mode/view('play' | 'prac' | 'hist') · onHead(닉네임, 부제) · toast(글, 오류?) · onDone(오늘 판이 끝남) */
  function mount(h, o) {
    if (host && host !== h) host.removeEventListener('click', onHostClick);
    host = h; opt = o || {}; modalOpen = false; closeModal();
    if (opt.view) view = opt.view;
    if (opt.embedded && opt.mode) view = opt.mode;
    host.addEventListener('click', onHostClick);
    render();
    if (!SV.busy) srvToday().then(function () { render(); });   // 탭을 열 때마다 서버 상태를 다시 받음 (다른 기기에서 한 것 반영)
    if (!load(KHELP) && view === 'play') help();
  }
  window.JMB_BB = { mount: mount, help: help, go: go, version: VER, doneToday: function () { var v = load(KEY); return !!(v && v.day === kstDay() && v.done); } };
  var own = document.getElementById('bbHost');
  if (own) {   // 자기 페이지
    if (window.JMB_GVER) JMB_GVER(VER);
    var h0 = (location.hash || '').slice(1);
    mount(own, { standalone: true, view: h0 === 'prac' || h0 === 'hist' ? h0 : 'play', onHead: function (nk, sub) { var a = document.getElementById('acct'), b = document.getElementById('sub'); if (a) { a.textContent = nk || '로그인'; a.classList.toggle('on', !!nk); } if (b && sub) b.textContent = sub; } });
    document.getElementById('helpBtn').onclick = help;
    document.getElementById('back').onclick = function () { location.href = '../'; };
    document.getElementById('acct').onclick = function () { if (!token()) startLogin(); };
  }
})();
