/*! 잠만보 티츄 — 화면 v1.2.0
 * 서버: Apps Script (config.js 의 api) · 규칙 판정: engine.js(TE, 서버와 같은 코드)
 * 화면 주소: #/ 로비 · #/rank 랭킹 · #/me 내 전적 · #/rules 규칙 · #/room/<방ID> 방
 */
(function () {
  'use strict';
  var APP_VER = '1.32.2';   // 화면 버전 — 계정 창(이름 버튼)에 표시. 서버 버전은 응답의 sv
  var MIN_SV = '1.17.8';    // 이 화면이 쓰는 서버 기능의 최소 버전(g.ptsLive = 서버 1.17.8+). 이보다 낮은 서버일 때만 '새로 배포 필요' 경고 — 화면(1.x)과 서버(1.x)는 번호 체계가 달라 서로 같게 맞추지 않음
  var CFG = window.TICHU_CONFIG || {};
  var ENV_SFX = CFG.env && CFG.env !== 'prod' ? '_' + CFG.env : '';
  var LS_TOKEN = 'tichu_token' + ENV_SFX, LS_NOAUTO = 'tichu_noauto' + ENV_SFX, LS_SOUND = 'tichu_sound', LS_VOICE = 'tichu_voice', LS_SEEN = 'tichu_seen_rules', LS_BOTD = 'tichu_botdelay', LS_THEME = 'tichu_theme', LS_THEME_TIP = 'tichu_theme_tip', LS_BOTLV = 'tichu_botlv', LS_PRACT = 'tichu_practice';
  var KAKAO_STORE = 'jmb_kakao_v2' + ENV_SFX, KAKAO_STATE = 'jmb_kakao_state' + ENV_SFX;
  var ROOT = (function () { var seg = location.pathname.split('/')[1] || ''; return /\.github\.io$/.test(location.hostname) && seg ? '/' + seg + '/' : '/'; })();
  var app = document.getElementById('app'), modalEl = document.getElementById('modal'), toastsEl = document.getElementById('toasts');

  var S = {
    token: null, user: null, route: { name: 'boot' }, lobby: null, rank: null, rec: null, notice: '', ad: null,
    room: null, roomId: null, roomPw: '', sel: [], exch: [null, null, null], exSlot: 0, exRound: 0,
    lastSeq: 0, seqMatch: '', polling: false, pollSeq: 0, optim: null, backAt: 0, guard: false, lastChat: 0, unread: 0, offset: 0, busy: false, pollT: 0, lobbyT: 0,
    modal: null, resultShown: '', recvShown: '', sound: lsGet(LS_SOUND) !== '0', voice: lsGet(LS_VOICE) !== '0', sv: '', hintI: -1, chatOpen: false, flash: {}
  };

  /* ================= 공통 ================= */
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function now() { return Date.now() + S.offset; }
  function toast(msg, err) {
    var d = document.createElement('div');
    d.className = 'toast' + (err ? ' err' : '');
    d.textContent = msg;
    toastsEl.appendChild(d);
    setTimeout(function () { d.remove(); }, err ? 3800 : 2600);
    while (toastsEl.children.length > 3) toastsEl.firstChild.remove();
  }
  function banner(text, cls) {
    var d = document.createElement('div');
    d.className = 'banner ' + (cls || '');
    d.textContent = text;
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 1500);
  }
  function initial(name) { name = String(name || '?').replace(/봇$/, ''); return esc(Array.from(name)[0] || '?'); }
  // 좌석 썸네일 (16x16 도트): 사람 = 닉네임에 맞는 캐릭터 본모습(서버 chars API 가 로그인한 사람에게만 번호표를 줌), 봇 = 봇 마스코트 10종 중 이름으로 고정. 없으면 이니셜
  function botIdx(name) { var h = 0; Array.from(String(name || '')).forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 9973; }); return h % 10; }
  function thumb(st) {
    if (!st) return '';
    if (st.bot) return '<span class="px bt" style="--cx:' + botIdx(st.name) * 16 + '"></span>';
    var m = S.chars; if (!m || !Object.prototype.hasOwnProperty.call(m, st.name)) return '';
    var i = m[st.name];
    return '<span class="px ch" style="--cx:' + (i % 10) * 16 + ';--cy:' + Math.floor(i / 10) * 16 + '"></span>';   // chars16.png = 16x16 칸, 가로 10칸 (1.30.0~)
  }
  function thumbIn(name) {   // 랭킹 표 안 16px (1.31.0). 그림이 없는 이름도 같은 폭을 비워 줄을 맞춤
    var m = S.chars, i = m && Object.prototype.hasOwnProperty.call(m, name) ? m[name] : -1;
    return '<span class="px in' + (i < 0 ? '"' : ' ch" style="--cx:' + (i % 10) * 16 + ';--cy:' + Math.floor(i / 10) * 16 + '"') + '></span>';
  }
  function loadChars() {   // 로그인 뒤 한 번. 실패해도(예전 서버 등) 이니셜 그대로
    if (S.chars || S.charsBusy || !S.token) return; S.charsBusy = true;
    api('chars').then(function (r) { S.chars = (r && r.idx) || {}; S.charsBusy = false; try { render(); } catch (e) {} }, function () { S.chars = {}; S.charsBusy = false; });
  }

  /* ----- 소리 (WebAudio로 즉석 합성. 카드 놓는 소리만 녹음) ----- */
  var actx = null;
  function ac() {
    if (!S.sound) return null;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') actx.resume(); return actx; } catch (e) { return null; }   // 아이폰은 'interrupted'(다른 앱·잠금 뒤)도 있음
  }
  function tone(c, f, t, d, type, vol, f2) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.05);
  }
  var noiseBuf = null;
  function noise(c, t, d, vol, cutoff) {
    if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); var ch = noiseBuf.getChannelData(0); for (var i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    var src = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noiseBuf; fl.type = 'lowpass'; fl.frequency.value = cutoff || 1200;
    g.gain.setValueAtTime(vol || 0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(fl); fl.connect(g); g.connect(c.destination); src.start(t); src.stop(t + d + 0.05);
  }
  // 개 짖는 소리 한 번: 목소리(톱니파가 위로 갔다 뚝 떨어짐) + 숨소리(걸러낸 잡음). p: 음 높이 배율 (세 번이 조금씩 다르게)
  function bark(c, t, p) {
    var o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(380 * p, t);
    o.frequency.exponentialRampToValueAtTime(720 * p, t + 0.035);
    o.frequency.exponentialRampToValueAtTime(260 * p, t + 0.15);
    fl.type = 'bandpass'; fl.frequency.value = 1100 * p; fl.Q.value = 1.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(fl); fl.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.2);
    noise(c, t, 0.07, 0.05, 1800);
  }
  // 참새 '짹' 한 번: 아주 높은 음이 순간적으로 치솟았다 떨어짐. p: 음 높이 배율
  function chirp(c, t, p) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(3200 * p, t);
    o.frequency.exponentialRampToValueAtTime(5200 * p, t + 0.025);
    o.frequency.exponentialRampToValueAtTime(2800 * p, t + 0.06);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.08, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.1);
  }
  // 봉황 울음 '끼요오~': 높이 치솟았다가 떨리며(비브라토) 길게 내려옴. 한 옥타브 위 소리를 살짝 겹침
  function cry(c, t) {
    var g = c.createGain(), hi = c.createGain(), lfo = c.createOscillator(), depth = c.createGain(), oscs = [];
    lfo.frequency.value = 7; depth.gain.value = 70; lfo.connect(depth);
    [1, 2].forEach(function (m) {
      var o = c.createOscillator();
      o.type = m === 1 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(1300 * m, t);
      o.frequency.exponentialRampToValueAtTime(2300 * m, t + 0.12);
      o.frequency.exponentialRampToValueAtTime(1500 * m, t + 0.9);
      depth.connect(o.frequency);
      o.connect(m === 1 ? g : hi);
      oscs.push(o);
    });
    hi.gain.value = 0.3; hi.connect(g);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.07, t + 0.05);
    g.gain.setValueAtTime(0.07, t + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
    g.connect(c.destination);
    oscs.concat([lfo]).forEach(function (o) { o.start(t); o.stop(t + 1.05); });
  }
  // 용 포효 '크아앙': 낮은 톱니파가 부풀었다 가라앉음 + 그르렁(소리 크기를 빠르게 흔듦) + 거친 숨(잡음)
  function roar(c, t) {
    var o = c.createOscillator(), fl = c.createBiquadFilter(), amp = c.createGain(), g = c.createGain(), trem = c.createOscillator(), tg = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(70, t);
    o.frequency.exponentialRampToValueAtTime(150, t + 0.25);
    o.frequency.exponentialRampToValueAtTime(55, t + 1.2);
    fl.type = 'lowpass'; fl.Q.value = 4;
    fl.frequency.setValueAtTime(400, t);
    fl.frequency.exponentialRampToValueAtTime(1400, t + 0.25);
    fl.frequency.exponentialRampToValueAtTime(300, t + 1.2);
    trem.frequency.value = 28; tg.gain.value = 0.5; amp.gain.value = 0.6; trem.connect(tg); tg.connect(amp.gain);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25, t + 0.15);
    g.gain.setValueAtTime(0.25, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
    o.connect(fl); fl.connect(amp); amp.connect(g); g.connect(c.destination);
    [o, trem].forEach(function (x) { x.start(t); x.stop(t + 1.3); });
    noise(c, t + 0.05, 1.1, 0.12, 900);
  }
  // 카드 놓는 소리: 온라인 보드게임과 같은 녹음(CC0)을 번갈아. 못 받으면 false → 예전 합성음. sfx.json 을 바꾸면 여기 ?v= 도 올림
  var REC = [];
  try {
    fetch('../board/sfx.json?v=1.9.2', { priority: 'low' }).then(function (r) { return r.json(); }).then(function (d) {
      var oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
      d.card.forEach(function (x) { var q = oc.decodeAudioData(Uint8Array.from(atob(x[1]), function (ch) { return ch.charCodeAt(0); }).buffer, function (b) { REC.push([x[0], b]); }, function () {}); if (q) q.catch(function () {}); });
    }).catch(function () {});
  } catch (e) {}
  function card(c, t) {
    if (!REC.length) return false;
    var r = REC.shift(), s = c.createBufferSource(), g = c.createGain(); REC.push(r);
    g.gain.value = r[0]; s.buffer = r[1]; s.connect(g); g.connect(c.destination); s.start(t);
    return true;
  }
  function seq(c, t, notes, step, dur, type, vol) { notes.forEach(function (f, i) { tone(c, f, t + i * step, dur, type, vol); }); }
  var N = { G4: 392, C5: 523.25, E5: 659.25, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.7, E6: 1318.5, G6: 1568 };
  // 효과 모음(../fx.js): 진동 · 꽃가루 · 이미지 저장 — 없으면 조용히 건너뜀
  function fx(fn, a) { var f = window.JMB_FX; if (f && typeof f[fn] === 'function') try { return f[fn](a); } catch (e) {} }
  function sfx(name, delay) {
    var c = ac(); if (!c) return;
    var t = c.currentTime + (delay || 0);
    switch (name) {
      case 'tap': tone(c, 1300, t, 0.03, 'square', 0.012); break;
      case 'play': if (card(c, t)) break; noise(c, t, 0.06, 0.05, 2600); tone(c, 360, t, 0.08, 'triangle', 0.05, 260); break;            // 카드 내려놓는 소리
      case 'pass': tone(c, 230, t, 0.12, 'sine', 0.025, 180); break;
      case 'pair': card(c, t) || noise(c, t, 0.05, 0.05, 2600); tone(c, 380, t, 0.08, 'triangle', 0.05, 280); card(c, t + 0.07) || noise(c, t + 0.07, 0.05, 0.05, 2600); tone(c, N.E5, t + 0.07, 0.14, 'triangle', 0.045); break;
      case 'triple': [0, 0.06, 0.12].forEach(function (d, i) { card(c, t + d) || noise(c, t + d, 0.04, 0.05, 2600); tone(c, [N.C5, N.E5, N.G5][i], t + d, 0.16, 'triangle', 0.045); }); break;
      case 'full': card(c, t) || noise(c, t, 0.05, 0.05, 2600); seq(c, t, [N.C5, N.E5, N.G5], 0.05, 0.2, 'triangle', 0.045); [N.G5, N.C6].forEach(function (f) { tone(c, f, t + 0.2, 0.35, 'sine', 0.04); }); tone(c, 130.8, t + 0.2, 0.35, 'triangle', 0.05); break;
      case 'straight': card(c, t) || noise(c, t, 0.05, 0.04, 2600); seq(c, t, [N.C5, 587.3, N.E5, 698.5, N.G5, N.A5, N.B5].slice(0, 5), 0.045, 0.16, 'triangle', 0.045); break;
      case 'pairs': card(c, t) || noise(c, t, 0.05, 0.04, 2600); seq(c, t, [N.C5, N.C5, N.E5, N.E5, N.G5, N.G5], 0.05, 0.12, 'square', 0.025); break;
      case 'sf': noise(c, t, 1.0, 0.3, 500); tone(c, 80, t, 0.9, 'sawtooth', 0.12, 30); seq(c, t + 0.15, [N.C5, N.E5, N.G5, N.C6, N.E6, N.G6], 0.05, 0.25, 'square', 0.035); break;
      case 'combo': card(c, t) || noise(c, t, 0.05, 0.04, 2600); seq(c, t, [N.C5, N.E5, N.G5, N.C6], 0.055, 0.18, 'triangle', 0.05); break;   // 트리플·스트레이트·연속 페어
      case 'bigcombo': card(c, t) || noise(c, t, 0.05, 0.05, 2600); seq(c, t, [N.C5, N.E5, N.G5, N.B5, N.D6, N.E6, N.G6], 0.045, 0.2, 'triangle', 0.05); break;   // 긴 스트레이트·풀하우스
      case 'dragon': roar(c, t); break;                                                                       // 크아앙
      case 'phoenix': cry(c, t); seq(c, t + 0.5, [2637, 3136, 3951], 0.07, 0.25, 'sine', 0.015); break;         // 끼요오~ + 반짝
      case 'dog': [0, 0.2, 0.42].forEach(function (d, i) { bark(c, t + d, [1, 1.08, 0.94][i]); }); break;   // 왈왈왈
      case 'join': tone(c, N.E5, t, 0.35, 'sine', 0.07); tone(c, N.C5, t + 0.22, 0.5, 'sine', 0.07); break;     // 딩동 — 누가 자리에 앉음
      case 'watch': tone(c, N.G5, t, 0.18, 'sine', 0.035, N.C6); break;                                     // 관전자 들어옴 (작게)
      case 'bird': [0, 0.13, 0.22].forEach(function (d, i) { chirp(c, t + d, [1, 1.06, 0.97][i]); }); break;   // 짹 짹짹
      case 'bomb': noise(c, t, 0.9, 0.3, 380); tone(c, 95, t, 0.8, 'sawtooth', 0.12, 32); tone(c, 60, t + 0.05, 0.9, 'sine', 0.15, 30); break;
      case 'turn': tone(c, N.E5, t, 0.15, 'sine', 0.08); tone(c, N.A5, t + 0.12, 0.25, 'sine', 0.08); if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) {} } break;
      case 'trickUs': seq(c, t, [N.E5, N.G5], 0.07, 0.16, 'sine', 0.05); break;
      case 'trickBig': seq(c, t, [N.C5, N.E5, N.G5, N.C6], 0.06, 0.25, 'sine', 0.06); break;
      case 'tichu': seq(c, t, [N.G4, N.C5, N.E5], 0.1, 0.18, 'square', 0.035); tone(c, N.G5, t + 0.3, 0.5, 'square', 0.04); break;
      case 'out': seq(c, t, [N.G5, N.B5, N.D6, N.G6], 0.08, 0.3, 'triangle', 0.06); break;
      case 'round': [N.C5, N.E5, N.G5].forEach(function (f) { tone(c, f, t, 0.7, 'sine', 0.04); }); break;
      case 'onetwo': seq(c, t, [N.C5, N.E5, N.G5, N.C6, N.G5, N.C6, N.E6], 0.09, 0.3, 'square', 0.035); break;
      case 'win': seq(c, t, [N.C5, N.E5, N.G5, N.C6, N.E6, N.G6], 0.12, 0.4, 'triangle', 0.06); [N.C5, N.E5, N.G5].forEach(function (f) { tone(c, f * 2, t + 0.75, 0.9, 'sine', 0.035); }); break;
      case 'lose': seq(c, t, [N.G5, N.E5, N.C5, N.G4], 0.18, 0.4, 'triangle', 0.05); break;
      case 'tick': tone(c, 1500, t, 0.04, 'square', 0.02); break;
      case 'chat': tone(c, 900, t, 0.06, 'sine', 0.035, 1250); break;
    }
  }
  // 낸 조합에 맞는 소리 — 조합마다 다른 소리
  function comboSound(c, bomb) {
    if (bomb) return c && c.t === 'sf' ? 'sf' : 'bomb';
    if (!c) return 'play';
    if (c.t === 'dog') return 'dog';
    if (c.t === 'single' && c.r === 15) return 'dragon';
    if (c.t === 'single' && c.ph) return 'phoenix';
    if (c.c && c.c.indexOf('MA') >= 0) return 'bird';
    if (c.t === 'single') return 'play';
    if (c.t === 'straight') return c.n >= 8 ? 'bigcombo' : 'straight';
    if (c.t === 'pairs') return c.n >= 6 ? 'bigcombo' : 'pairs';
    return c.t;   // pair · triple · full
  }

  /* ----- 음성 안내 (휴대폰 내장 TTS: '케이 페어', '패스', '마이 턴') ----- */
  var VOICE_R = { 1: '원', 11: '제이', 12: '큐', 13: '케이', 14: '에이' };
  function vr(r) { return VOICE_R[r] || String(r); }
  function comboVoice(c) {
    if (!c) return '';
    if (c.t === 'dog') return '왈왈왈';
    if (c.t === 'single') return c.r === 15 ? '용' : c.ph ? '봉황' : c.r === 1 ? '참새' : vr(c.r);
    if (c.t === 'pair') return vr(c.r) + ' 페어';
    if (c.t === 'triple') return vr(c.r) + ' 트리플';
    if (c.t === 'full') return vr(c.r) + ' 풀하우스';
    if (c.t === 'straight') return c.n + '장 스트레이트';
    if (c.t === 'pairs') return (c.n / 2) + '연속 페어';
    if (c.t === 'bomb') return vr(c.r) + ' 포카드 폭탄';
    if (c.t === 'sf') return '스트레이트 플러시 폭탄';
    return '';
  }
  var voiceKo = null, sayBusy = 0;
  function pickVoice() {
    try { var vs = speechSynthesis.getVoices(); voiceKo = vs.filter(function (v) { return /^ko/i.test(v.lang) && v.localService; })[0] || vs.filter(function (v) { return /^ko/i.test(v.lang); })[0] || null; } catch (e) {}
  }
  if (window.speechSynthesis) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {} }
  var sayTimers = [];
  // 지금 밀려 있는 말·예약된 말을 모두 끊음 (라운드·게임 끝, 방 나가기)
  function hush() {
    sayTimers.forEach(clearTimeout); sayTimers = [];
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    sayBusy = 0;
  }
  function say(text, delay) {
    if (!S.voice || !text || !window.speechSynthesis || document.hidden) return;
    var tm = setTimeout(function () {
      sayTimers = sayTimers.filter(function (x) { return x !== tm; });
      if (S.route.name !== 'room') return;
      try {
        if (sayBusy >= 2) { speechSynthesis.cancel(); sayBusy = 0; }   // 밀리면 지난 말은 끊고 최신 것만
        var u = new SpeechSynthesisUtterance(text);
        u.lang = 'ko-KR'; if (voiceKo) u.voice = voiceKo; u.rate = 1.15; u.volume = 1;
        sayBusy++; u.onend = u.onerror = function () { sayBusy = Math.max(0, sayBusy - 1); };
        speechSynthesis.speak(u);
      } catch (e) {}
    }, Math.round((delay || 0) * 1000));
    sayTimers.push(tm);
  }
  // 아이폰 등은 터치 때 소리를 열어 둬야 해요. 터치의 pointerdown 은 '사용자 동작'으로 안 쳐 줘서(손을 뗄 때만 인정)
  // 카드만 누르면 안 열리고 '내기' 버튼을 누른 뒤에야 소리가 났음 → 손 뗄 때·클릭·키 입력마다, 소리가 꺼져 있으면 다시 엶
  var voiceOpened = false;
  function unlockAudio() {
    if (S.sound && !(actx && actx.state === 'running')) {
      var c = ac();
      try { if (c) { var b = c.createBufferSource(); b.buffer = c.createBuffer(1, 1, 22050); b.connect(c.destination); b.start(0); } } catch (e) {}   // 예전 iOS: 동작 안에서 한 번 재생해야 열림
    }
    if (!voiceOpened && S.voice && window.speechSynthesis) {
      voiceOpened = true;
      try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
    }
  }
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlockAudio, true); });

  // 아이폰 사파리: 빠르게 두 번 터치(옆 카드 연달아 고르기 등)하면 화면이 확대됨 → 두 번째 터치의 기본 동작을 막음
  // (버튼·입력칸은 CSS touch-action 으로 확대가 안 되고, 여기서 막으면 클릭이 사라지므로 건드리지 않음. 두 손가락 확대는 그대로)
  var lastTouchEnd = 0;
  document.addEventListener('touchend', function (e) {
    var now = Date.now(), quick = now - lastTouchEnd < 350;
    lastTouchEnd = now;
    if (!quick || e.touches.length) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('#hand')) {
      if (t.closest('button, a, input, textarea, select, label, [contenteditable]')) return;
      try { if (getComputedStyle(t).cursor === 'pointer') return; } catch (e2) {}   // 눌러서 쓰는 칸(자리·설정 줄 등)
    }
    e.preventDefault();
  }, { passive: false });

  /* ----- 서버 호출 ----- */
  var RT_READ = { ranking: 1, records: 1, timeBoard: 1 };
  function api(fn, a, timeoutMs) {
    if (CFG.rt && fn === 'create') return rtCreate(a || {});        // ⚡ 실시간 서버: 방 만들기(연습 포함)와
    if (a && isRt(a.room) && RT_FN[fn]) return rtCall(fn, a);       //    Q 방의 모든 요청은 WebSocket 으로
    if (!CFG.api || /^YOUR_/.test(CFG.api)) return Promise.reject(new Error('티츄 서버 주소(tichu/config.js)가 아직 설정되지 않았어요'));
    // 응답이 없으면 끊고 다시 시도 (카톡 인앱 브라우저·사파리에서 요청이 멈춰 버리는 경우 대비)
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, timeoutMs || 20000) : 0;
    // env: 테스트·내 PC 에서는 'beta' → 티츄 서버가 카카오 확인도 잠만보 '테스트' 배포로 함 (운영은 안 붙임)
    var viaRt = !!(CFG.rt && RT_READ[fn] && !(S.rtReadOff > Date.now()));   // 랭킹 · 전적 · 타임 기록판은 엣지가 캐시해서 바로 줌 (실패하면 2분간 GAS 로 직접)
    return fetch(viaRt ? CFG.rt + '/api' : CFG.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, t: S.token || '', a: a || {}, env: CFG.env && CFG.env !== 'prod' ? 'beta' : undefined }), signal: ctl ? ctl.signal : undefined, cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('서버 응답 오류 (' + r.status + ')');
        return r.text().then(function (t) { try { return JSON.parse(t); } catch (x) { throw new Error('서버가 바빠요. 잠시 후 다시 시도해 주세요'); } });
      })
      .then(function (j) {
        clearTimeout(timer);
        if (j && j.now) S.offset = j.now - Date.now();
        if (j) S.sv = j.sv || 'old';   // 옛 서버는 버전을 안 보냄
        if (!j || !j.ok) {
          var e = new Error((j && j.e) || '알 수 없는 오류');
          e.code = j && j.code; e.srv = true;
          if (e.code === 'auth' || e.code === 'maint') logout(e.message);
          throw e;
        }
        return j.r;
      }, function (e) {
        clearTimeout(timer);
        if (e && typeof e.code === 'string' && e.code) throw e;          // 서버가 보낸 오류 코드(auth·gone 등). 브라우저 오류(DOMException)의 숫자 code 는 제외
        if (viaRt && !(e && e.srv)) { S.rtReadOff = Date.now() + 120000; return api(fn, a, timeoutMs); }   // 엣지에 연결이 안 되면(서버가 준 오류가 아니면) 2분간 예전처럼 GAS 로
        var ne = new Error(e && (e.name === 'AbortError' || /abort/i.test(e.message || '')) ? '응답이 늦어 다시 연결하는 중이에요'
          : (e && /서버/.test(e.message || '') ? e.message : '연결이 잠깐 끊겼어요. 다시 연결하는 중이에요'));
        ne.net = true;
        throw ne;
      });
  }

  /* ----- ⚡ 실시간 서버(Cloudflare · config.js 의 rt, 지금은 테스트에서만) -----
   * 로비 · 방 만들기 · 방 ID 가 Q 로 시작하는 방은 poll 대신 WebSocket 하나로 주고받음 (R 로 시작하는 예전 방은 그대로 GAS)
   * 방: 답 {re, ok, r|e, code} · 새 상태 {push: 방 화면} (봇·다른 사람이 두면) · {bye: {code, e}} (방이 닫힘·내보냄)
   * 로비: {lobby: {rooms, notice}} — 방 목록이 바뀌면 서버가 바로 보냄 */
  var RT = { ws: null, id: '', ok: false, seq: 0, wait: {}, ready: null }, LB = { ws: null, manual: false };
  var RT_FN = { hint: 1, join: 1, seat: 1, addBot: 1, kick: 1, shuffle: 1, takeover: 1, replace: 1, opt: 1, start: 1, rematch: 1, act: 1, chat: 1, leave: 1, botDelay: 1, adminClose: 1 };
  function isRt(id) { return !!CFG.rt && /^Q/.test(id || ''); }
  function rtUrl(path) { return CFG.rt.replace(/^http/, 'ws') + path; }
  function rtErr(j) {
    var e = new Error((j && j.e) || '연결이 잠깐 끊겼어요. 다시 연결하는 중이에요');
    if (j && j.code) e.code = j.code; else if (!j) e.net = true;
    if (e.code === 'auth' || e.code === 'maint') logout(e.message);
    return e;
  }
  function rtClose() {
    var ws = RT.ws;
    RT.ws = null; RT.id = ''; RT.ok = false; RT.ready = null; clearInterval(RT.hb);
    Object.keys(RT.wait).forEach(function (k) { RT.wait[k].bad(rtErr(null)); });
    RT.wait = {};
    if (ws) try { ws.close(); } catch (e) {}
  }
  function rtOpen(id) {
    rtClose();
    var ws = RT.ws = new WebSocket(rtUrl('/room/' + id));
    RT.id = id; RT.rx = Date.now();
    RT.ready = new Promise(function (ok, bad) { ws.onopen = ok; ws.onerror = function () { bad(rtErr(null)); }; });
    clearInterval(RT.hb);   // (1.25.0) 연결이 조용히 죽어도(Wi-Fi ↔ LTE 전환 등) 알아채서 다시 붙음
    RT.hb = setInterval(function () {
      if (RT.ws !== ws) return;
      if (ws.readyState !== 1) return;
      if (Date.now() - RT.rx > 50000) { rtDead(ws, id); return; }
      try { ws.send('ping'); } catch (e) {}
    }, 20000);
    ws.onmessage = function (ev) {
      RT.rx = Date.now();   // pong 포함 무엇이든 받으면 살아 있음
      var j; try { j = JSON.parse(ev.data); } catch (e) { return; }
      if (j.now) S.offset = j.now - Date.now();
      if (j.bye) {   // 방이 닫힘 · 내보냄
        if (RT.ws !== ws) return;
        rtClose();
        if (S.roomId === id && S.route.name === 'room') { toast(j.bye.e, true); location.hash = '#/'; }
        return;
      }
      if (j.push) { if (S.roomId === j.push.id && S.route.name === 'room') { netOk(); applyRoom(j.push); } return; }
      if (j.ad !== undefined) S.ad = j.ad;   // 방 입장 응답의 대회 광고
      var w = RT.wait[j.re];
      if (!w) return;
      delete RT.wait[j.re];
      if (j.ok) w.ok(j.r); else w.bad(rtErr(j));
    };
    ws.onclose = function () {
      if (RT.ws !== ws) return;
      rtClose();
      if (S.route.name === 'room' && S.roomId === id) { netFail(); setTimeout(function () { if (S.roomId === id && !RT.ws) rtJoin(id); }, Math.min(5000, 600 * S.netFails)); }
    };
  }
  /** (1.25.0) 답도 · 끊김 알림도 없이 멈춘 연결을 버리고 다시 붙음 (onclose 와 같은 재연결) */
  function rtDead(ws, id) {
    if (RT.ws !== ws) return;
    rtClose();
    if (S.route.name === 'room' && S.roomId === id) { netFail(); setTimeout(function () { if (S.roomId === id && !RT.ws) rtJoin(id); }, Math.min(5000, 600 * S.netFails)); }
  }
  /** 화면이 다시 보일 때: 한참 아무것도 안 왔으면 ping 을 보내 보고 3초 안에 답이 없으면 다시 연결 */
  function rtCheck() {
    var ws = RT.ws, id = RT.id; if (!ws || ws.readyState !== 1 || Date.now() - RT.rx < 25000) return;
    var at = Date.now(); try { ws.send('ping'); } catch (e) { return rtDead(ws, id); }
    setTimeout(function () { if (RT.ws === ws && RT.rx < at) rtDead(ws, id); }, 3000);
  }
  function rtSend(fn, a, t) {
    if (!RT.ws) return Promise.reject(rtErr(null));
    var id = ++RT.seq, ws = RT.ws, rid = RT.id;
    return RT.ready.then(function () {
      return new Promise(function (ok, bad) {
        var tm = setTimeout(function () { if (RT.wait[id]) { delete RT.wait[id]; bad(rtErr(null)); rtDead(ws, rid); } }, 15000);   // (1.25.0) 15초 넘게 답이 없으면 끊긴 것 → 버튼이 영원히 먹통이 되지 않게
        RT.wait[id] = { ok: function (v) { clearTimeout(tm); ok(v); }, bad: function (e) { clearTimeout(tm); bad(e); } };
        ws.send(JSON.stringify({ id: id, fn: fn, t: t, a: a || {} }));
      });
    });
  }
  // 그 방에 아직 연결 안 됐으면 먼저 연결(관전자로 hello)한 뒤 보냄 — 로비에서 입장할 때 등
  function rtCall(fn, a) {
    if (fn === 'leave' && a.watch && RT.id !== a.room) return Promise.resolve({ left: true });
    if (RT.id === a.room && RT.ok) return rtSend(fn, a);
    rtOpen(a.room);
    return rtSend('hello', { pw: a.pw || S.roomPw || '', quiet: 1 }, S.token).then(function () { RT.ok = true; return rtSend(fn, a); });
  }
  // 방 화면에 들어가기 · 끊겼다 다시 붙기
  function rtJoin(id) {
    rtOpen(id);
    return rtSend('hello', { pw: S.roomPw || '', hid: document.hidden ? 1 : 0 }, S.token).then(function (r) { RT.ok = true; netOk(); applyRoom(r, true); return r; }, function (e) {
      if (S.roomId !== id || S.route.name !== 'room') return;
      if (e.code === 'pw') { rtClose(); watchRoom(id, true, !!S.roomPw); return; }   // 초대 링크로 비밀방: 관전 비밀번호
      if (e.code === 'gone' || e.code === 'kicked' || e.code === 'setup') { toast(e.message, true); location.hash = '#/'; return; }
      if (e.code === 'auth' || e.code === 'maint') return;
      if (!S.room) app.innerHTML = '<div class="boot"><div>' + esc(e.message) + '</div><button class="btn" onclick="location.reload()">다시 시도</button><a class="btn ghost" href="#/">로비로</a></div>';
    });
  }
  // 방 만들기 (연습방 포함): 새 방 ID 를 화면에서 정하고, 그 방에 연결하면서 만듦
  function rtCreate(a) {
    var id = 'Q' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 1296).toString(36).toUpperCase();
    rtOpen(id);
    return rtSend('hello', { create: a }, S.token).then(function (r) { RT.ok = true; return r; }, function (e) { rtClose(); throw e; });
  }
  // 로비: 연결해 두면 방 목록이 바뀔 때마다 서버가 보내 줌 (6초마다 다시 부르지 않음 — 끊겼으면 다시 연결만)
  function rtLobby(manual) {
    if (manual) LB.manual = true;
    var ws = LB.ws;
    if (ws && ws.readyState <= 1) { if (manual && ws.readyState === 1) ws.send(JSON.stringify({ fn: 'refresh' })); return; }
    ws = LB.ws = new WebSocket(rtUrl('/lobby'));
    ws.onopen = function () { ws.send(JSON.stringify({ fn: 'hello', t: S.token })); };
    ws.onmessage = function (ev) {
      var j; try { j = JSON.parse(ev.data); } catch (e) { return; }
      if (j.now) S.offset = j.now - Date.now();
      if (j.e) { var e = rtErr(j); if (S.route.name === 'lobby') toast(e.message, true); return; }
      if (!j.lobby) return;
      S.lobby = j.lobby.rooms; S.notice = j.lobby.notice || ''; S.ad = j.lobby.ad || null;
      if (S.route.name === 'lobby' && !S.modal) renderLobby();
      if (LB.manual) { LB.manual = false; toast('새로고침했어요'); }
    };
    ws.onclose = function () { if (LB.ws === ws) LB.ws = null; };
  }
  function rtLobbyClose() { var ws = LB.ws; LB.ws = null; if (ws) try { ws.close(); } catch (e) {} }

  /* ================= 카드 그리기 ================= */
  var SUIT_SVG = {
    J: '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM8.7 8.7h6.6v6.6H8.7z"/>',
    S: '<path d="M12 1.5l2.3 3.2v10.1h2.6v2.3h-3.4v5.4h-3v-5.4H7.1v-2.3h2.6V4.7z"/>',
    P: '<path d="M12 1.5l7 4.3H5zM7.2 6.8h9.6v2.6H7.2zM3.5 10.6l8.5-1 8.5 1-1.8 2.2H5.3zM7.8 13.6h8.4v3.2H7.8zM2.5 17.8l9.5-1.1 9.5 1.1-2 3.2h-15z"/>',
    T: '<path d="M12 1.8l3 6.4 7 .8-5.2 4.8 1.4 7-6.2-3.6-6.2 3.6 1.4-7L2 9l7-.8z"/>'
  };
  var SPECIAL = { MA: ['1', '雀'], DO: ['개', '犬'], PH: ['봉', '鳳'], DR: ['용', '龍'] };
  function svg(s, cls) { return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + SUIT_SVG[s] + '</svg>'; }
  function cardHTML(id, extra, size) {
    var cls = 'card' + (size ? ' ' + size : '') + (extra ? ' ' + extra : ''), label = TE.cardLabel(id);
    if (SPECIAL[id]) return '<div class="' + cls + ' ' + id + '" data-c="' + id + '" title="' + label + '" aria-label="' + label + '"><span class="r">' + SPECIAL[id][0] + '</span><span class="han">' + SPECIAL[id][1] + '</span></div>';
    var s = id[0], r = TE.rankLabel(TE.rank(id));
    return '<div class="' + cls + ' ' + s + '" data-c="' + id + '" title="' + label + '" aria-label="' + label + '"><span class="r">' + r + '</span>' + svg(s, 'su') + svg(s, 'big') + '</div>';
  }
  function cardsHTML(ids, size) { return '<div class="cards ' + (size || '') + '">' + ids.map(function (c) { return cardHTML(c, '', size); }).join('') + '</div>'; }

  /* ================= 로그인 ================= */
  function kakaoSession() { try { var s = JSON.parse(lsGet(KAKAO_STORE) || 'null'); return s && s.token ? s : null; } catch (e) { return null; } }
  function tokenInfo(t) {
    try { var b = t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'); var p = JSON.parse(decodeURIComponent(escape(atob(b + '==='.slice((b.length + 3) % 4))))); return p; } catch (e) { return null; }
  }
  function setLogin(r) {
    S.token = r.token; S.user = r.user;
    lsSet(LS_TOKEN, r.token); lsSet(LS_NOAUTO, null);
    syncTheme(); loadChars();
  }
  function logout(msg) {
    S.token = null; S.user = null; S.chars = null; lsSet(LS_TOKEN, null);
    stopPoll();
    if (msg) toast(msg, true);
    if (S.route.name !== 'login') { location.hash = '#/'; renderLogin(); }
  }

  function startKakao() {
    if (!CFG.kakaoRestKey) return toast('카카오 로그인 설정을 찾지 못했어요', true);
    var st; try { st = [].slice.call(crypto.getRandomValues(new Uint32Array(4))).join(''); } catch (e) { st = String(Math.random()).slice(2) + Date.now(); }
    lsSet(KAKAO_STATE, JSON.stringify({ s: st, t: Date.now() }));
    try { sessionStorage.setItem('jmb_after_login', location.pathname + location.hash); } catch (e) {}
    location.href = 'https://kauth.kakao.com/oauth/authorize?client_id=' + encodeURIComponent(CFG.kakaoRestKey) +
      '&redirect_uri=' + encodeURIComponent(location.origin + ROOT) + '&response_type=code&state=' + encodeURIComponent(st);
  }

  function loginKakao(btn) {
    var ks = kakaoSession();
    if (!ks) return startKakao();
    if (btn) { btn.disabled = true; btn.textContent = '확인 중…'; }
    return api('loginKakao', { token: ks.token }).then(function (r) { setLogin(r); toast(r.user.name + '님, 환영해요!'); route(); }, function (e) {
      if (btn) { btn.disabled = false; btn.textContent = '카카오로 계속하기'; }
      if (e.code === 'nolink') { renderLogin('잠만보 사이트에서 카카오 계정에 모임 닉네임을 먼저 연결해 주세요.'); return; }
      if (e.code === 'kakao') { lsSet(KAKAO_STORE, null); renderLogin(e.message); return; }
      renderLogin(e.message);
    });
  }

  function renderLogin(errMsg) {
    if (window.JMB_PROMO) JMB_PROMO.hide();
    S.route = { name: 'login' };
    stopPoll(); clearInterval(S.lobbyT);
    var ks = kakaoSession(), nick = ks && ks.user && ks.user.nickname;
    app.innerHTML =
      '<div class="login">' +
      '<div class="mini-cards">' + ['DR', 'T14', 'PH', 'MA'].map(function (c) { return cardHTML(c); }).join('') + '</div>' +
      '<h1>잠만보 티츄</h1><p class="sub">잠만보 보드게임 모임 회원 전용 · 2 대 2 팀 클라이밍 카드게임</p>' +
      '<div class="box">' +
      (CFG.kakaoRestKey ? (ks ? '<button class="btn kakao block" id="kGo">' + (nick ? esc(nick) + '님으로 계속하기' : '카카오로 계속하기') + '</button>' :
        '<button class="btn kakao block kakao" id="kStart">카카오 로그인</button><div class="small">잠만보 사이트와 같은 카카오 로그인이에요. 모임 닉네임이 연결된 회원만 들어올 수 있어요.</div>') : '') +
      '<details class="tester"' + (errMsg || !CFG.kakaoRestKey ? ' open' : '') + '><summary>테스트 계정으로 로그인</summary>' +
      '<form id="lf" class="field" autocomplete="on">' +
      '<input class="input" id="lid" aria-label="아이디" placeholder="아이디" autocomplete="username" autocapitalize="off" required>' +
      '<input class="input" id="lpw" aria-label="비밀번호" type="password" placeholder="비밀번호" autocomplete="current-password" required style="margin-top:8px">' +
      '<div class="err" id="lerr">' + esc(errMsg || '') + '</div>' +
      '<button class="btn primary block" type="submit" id="lbtn">로그인</button></form></details>' +
      '</div>' +
      '<a class="small" href="' + ROOT + '">← 잠만보로 돌아가기</a>' +
      '<div class="verline">화면 v' + APP_VER + '</div>' +
      '</div>';
    var kg = $('#kGo'); if (kg) kg.onclick = function () { loginKakao(kg); };
    var ks2 = $('#kStart'); if (ks2) ks2.onclick = startKakao;
    $('#lf').onsubmit = function (ev) {
      ev.preventDefault();
      var b = $('#lbtn'); b.disabled = true; b.textContent = '확인 중…';
      api('login', { id: $('#lid').value, pw: $('#lpw').value }).then(function (r) { setLogin(r); toast(r.user.name + '님, 환영해요!'); route(); }, function (e) {
        b.disabled = false; b.textContent = '로그인'; $('#lerr').textContent = e.message;
      });
    };
  }

  /* ================= 라우팅 ================= */
  // 온라인 보드게임(../board/)에서 왔으면 방에서 나갈 때 거기로 돌아감. 잠만보 메뉴에서 바로 들어왔으면 지금처럼 티츄 방 목록으로
  var LS_FROM = 'tichu_from_board', HERE = new URL('./', location.href).pathname, BOARD = new URL('../board/', location.href).pathname;
  (function () { try { var r = document.referrer && new URL(document.referrer); if (r && r.origin === location.origin && r.pathname.indexOf(HERE) !== 0) { if (r.pathname.indexOf(BOARD) === 0) sessionStorage.setItem(LS_FROM, '1'); else sessionStorage.removeItem(LS_FROM); } } catch (e) {} })();
  function fromBoard() { try { return sessionStorage.getItem(LS_FROM) === '1'; } catch (e) { return false; } }
  function toLobby() { if (!fromBoard()) { location.hash = '#/'; return; } S.leaving = true; location.href = BOARD + '#/g/tichu'; }
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, '').split('/');
    if (h[0] === 'room' && h[1]) return { name: 'room', id: decodeURIComponent(h[1]).replace(/[^0-9A-Z]/g, '') };
    if (h[0] === 'rank' || h[0] === 'me' || h[0] === 'rules') return { name: h[0] };
    if (h[0] === 'make' || h[0] === 'ai') return { name: 'lobby', open: h[0] };   // 온라인 보드게임의 '방 만들기' · 'AI와 연습'
    return { name: 'lobby' };
  }
  function route() {
    document.body.classList.remove('ingame');
    if (!S.token) return renderLogin();
    var r = parseHash();
    closeModal();
    if (r.name !== 'room' && S.room) { S.rank = null; S.rec = null; }   // 방에서 나오면 전적 새로 (레벨업 알림)
    if (r.name !== 'room' && S.room && S.room.me < 0) api('leave', { room: S.room.id, watch: 1 }).catch(function () {});   // 관전자 목록에서 바로 빠짐
    if (r.name !== 'room') { if (S.room) hush(); stopPoll(); rtClose(); S.room = null; S.roomId = null; S.guard = false; S.pollSeq++; S.polling = false; }
    if (r.name !== 'lobby') rtLobbyClose();
    S.route = r;
    clearInterval(S.lobbyT);
    if (r.name === 'room') return enterRoom(r.id);
    renderLobby();
    if (r.open) { try { history.replaceState(null, '', '#/'); } catch (e) {} if (r.open === 'ai') practice($('#bPractice')); else createRoomSheet(); }
    if (r.name === 'lobby') { loadLobby(); S.lobbyT = setInterval(function () { if (!document.hidden && S.route.name === 'lobby' && !S.modal) loadLobby(); }, 6000); }
    if (r.name === 'rank' || !S.rank) loadRank();
    if (r.name === 'rank' && S.rankSort === 'time') loadTB();
    if (r.name === 'me') loadRecords();
  }
  window.addEventListener('hashchange', route);
  // 방 안에서 휴대폰 뒤로가기: 창이 열려 있으면 창만 닫고, 아니면 '한 번 더 누르면 나가요' → 2초 안에 또 누르면 로비로
  function armGuard() {
    if (S.route.name !== 'room' || S.guard) return;
    try { history.pushState({ tichuGuard: 1 }, '', location.href); S.guard = true; } catch (e) {}
  }
  window.addEventListener('popstate', function () {
    if (!S.guard || S.route.name !== 'room') return;
    S.guard = false;
    if (S.modal) { closeModal(); armGuard(); return; }
    if (Date.now() - S.backAt < 2000) { S.backAt = 0; toLobby(); return; }
    S.backAt = Date.now();
    toast(fromBoard() ? '한 번 더 누르면 보드게임으로 나가요' : '한 번 더 누르면 로비로 나가요');
    armGuard();
  });
  window.addEventListener('beforeunload', function (e) {
    var r = S.room;
    if (!S.leaving && S.route.name === 'room' && r && r.status === 'play' && r.me >= 0) { e.preventDefault(); e.returnValue = ''; }
  });

  /* ================= 로비 ================= */
  // 온라인 보드게임 화면과 같은 선 그림 (메뉴 · 점수표 · 참가자 · 채팅 · 뒤로)
  function ico(k) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + { back: 'M15 5l-7 7 7 7', menu: 'M4 7h16M4 12h16M4 17h16', sheet: 'M6 3.5h12v17H6zM9 8h6M9 12h6M9 16h4',
      people: 'M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 19.500c0-3.300 2.900-5.500 6.500-5.500s6.500 2.200 6.500 5.500M16 4.800a3.500 3.500 0 0 1 0 6.400M18.500 14.600c1.900.8 3 2.500 3 4.900',
      chat: 'M5 5h14a1.500 1.500 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 19 17h-7l-4.500 3.500V17H5a1.500 1.500 0 0 1-1.500-1.500v-9A1.500 1.500 0 0 1 5 5z',
      hint: 'M9 17.500h6M10 21h4M8.500 14.500a6 6 0 1 1 7 0c-.6.5-.9 1.200-.9 3H9.400c0-1.800-.3-2.500-.9-3z', cap: 'M12 4.500 2.500 9l9.500 4.500L21.500 9zM6.500 11v4.500c1.500 1.300 3.400 2 5.500 2s4-.7 5.500-2V11M21.500 9v5.500' }[k] + '"/></svg>';
  }
  function header() {
    return '<div class="hdr"><a class="iconbtn" href="' + (fromBoard() ? BOARD : ROOT) + '" aria-label="' + (fromBoard() ? '온라인 보드게임으로' : '잠만보 홈으로') + '">' + ico('back') + '</a><div class="title"><span class="logo-mark">T</span>잠만보 티츄</div>' +
      '<button class="chip" id="meChip">' + (S.user ? lvTag(rankOf(S.user.name)) + ' ' : '') + esc(S.user ? S.user.name : '') + (S.user && S.user.admin ? ' <span class="adm">운영진</span>' : '') + ' ▾</button></div>';
  }
  function tabbar(on) {
    var t = [['lobby', '#/', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="11" height="15" rx="2"/><path d="M18 7l2 .6a1.5 1.5 0 0 1 1 1.900L18.500 19a2 2 0 0 1-2.500 1.400L10 18.700"/></svg>', '방 목록'], ['rank', '#/rank', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M10 17h4"/></svg>', '랭킹'], ['me', '#/me', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/></svg>', '내 전적'], ['rules', '#/rules', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/></svg>', '규칙']];
    return '<nav class="tabbar"><div class="tabs">' + t.map(function (x) { return '<button data-go="' + x[1] + '"' + (on === x[0] ? ' class="on" aria-current="page"' : '') + '><span class="ic">' + x[2] + '</span>' + x[3] + '</button>'; }).join('') + '</div></nav>';
  }
  function renderLobby() {
    var r = S.route.name, body = '';
    if (r === 'lobby') body = lobbyBody();
    else if (r === 'rank') body = rankBody();
    else if (r === 'me') body = recBody();
    else body = rulesBody();
    app.innerHTML = '<div class="shell">' + header() + '<div class="content">' + body + '</div>' + tabbar(r) + '</div>';
    bindShell();
    // (1.29.1) 아르케온 '곧 출시예정' 홍보(../promo.js) — 방 목록에서만. 다른 탭 · 방 · 게임 화면에서는 안 뜸
    if (window.JMB_PROMO) { if (r === 'lobby') JMB_PROMO.show('lobby', document.querySelector('.content')); else JMB_PROMO.hide(); }
  }
  function bindShell() {
    $$('[data-go]').forEach(function (b) { b.onclick = function () { location.hash = b.getAttribute('data-go'); }; });
    var mc = $('#meChip'); if (mc) mc.onclick = accountMenu;
    var bc = $('#bCreate'); if (bc) bc.onclick = createRoomSheet;
    var bp = $('#bPractice'); if (bp) bp.onclick = function () { practice(bp); };    var br = $('#bRefresh'); if (br) br.onclick = function () { loadLobby(true); };
    var bad = $('#bAd'); if (bad) bad.onclick = openAdEditor;
    var tt = $('#ttTry'); if (tt) tt.onclick = function () { setTheme('halloween'); renderLobby(); toast('🎃 할로윈 테마 — 이름 버튼(▾)에서 언제든 바꿀 수 있어요'); };
    var tn = $('#ttNo'); if (tn) tn.onclick = function () { lsSet(LS_THEME_TIP, '1'); renderLobby(); };
    $$('[data-rsort]').forEach(function (b) { b.onclick = function () { S.rankSort = b.getAttribute('data-rsort'); renderLobby(); if (S.rankSort === 'time') loadTB(); }; });
    $$('[data-tbf]').forEach(function (b) { b.onclick = function () { var f = tbF(), k = b.getAttribute('data-tbf'), v = b.getAttribute('data-v'); f[k] = k === 'k' ? v : +v; S.tbF = f; renderLobby(); if (k === 'w') loadTB(); }; });
    var rs = $('#rSeason'); if (rs) rs.onchange = function () { S.rankSeason = rs.value; S.rankPast = null; renderLobby(); if (S.rankSeason) loadRank(); };
    $$('[data-pname]').forEach(function (b) { b.onclick = function () { openProfile(b.getAttribute('data-pname')); }; });
    $$('[data-join]').forEach(function (b) { b.onclick = function () { S.roomPw = ''; joinRoom(b.getAttribute('data-join'), b.getAttribute('data-lock') === '1'); }; });
    $$('[data-watch]').forEach(function (b) { b.onclick = function () { S.roomPw = ''; watchRoom(b.getAttribute('data-watch'), b.getAttribute('data-lock') === '1'); }; });
  }
  /* ----- 테마 (이 기기 + 로그인하면 계정에도 저장) — 고른 테마의 themes/<id>.css 만 받음. 처음 그리기는 index.html 의 작은 스크립트가 함 ----- */
  // [id, 이름, 아이콘, 미리보기 색 2개, 주소창 색]
  var THEMES = [['', '기본', '🃏', '#17563f', '#0b2e22', '#0b1a14'], ['halloween', '할로윈', '🎃', '#432570', '#ff8c1a', '#120c1c'],
    ['spring', '봄', '🌸', '#7d4b6d', '#ffc2d6', '#1c1218'], ['summer', '여름', '🍉', '#16798d', '#ffd34d', '#08161c'],
    ['autumn', '가을', '🍁', '#7d4b24', '#ff9a3c', '#170f09'], ['winter', '겨울', '⛄', '#2b5590', '#c4e8ff', '#0a1020']];
  function curTheme() { var t = lsGet(LS_THEME) || ''; return THEMES.some(function (x) { return x[0] === t; }) ? t : ''; }
  function setTheme(id, fromServer) {
    var root = document.documentElement, old = document.getElementById('themeCss'), th = THEMES.filter(function (x) { return x[0] === id; })[0] || THEMES[0];
    root.className = root.className.replace(/\bth-\w+/g, '').trim();
    if (id) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.id = 'themeCss'; l.href = 'themes/' + id + '.css?v=' + (window.TICHU_THEME_V || '1');
      document.head.appendChild(l); root.classList.add('th-' + id);
    }
    if (old) old.parentNode.removeChild(old);
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', th[5]);
    lsSet(LS_THEME, id || null); lsSet(LS_THEME_TIP, '1');
    if (!fromServer) { lsSet(LS_THEME_PUSH, '1'); pushTheme(); }
  }
  // 계정에 저장 (다른 브라우저 · 카톡 안 브라우저 · 홈 화면 앱에서도 같은 테마). 서버에 못 보냈으면 다음 로그인 때 보냄
  var LS_THEME_PUSH = 'tichu_theme_push', LS_THEME_SEASON = 'tichu_theme_season';
  function pushTheme() {
    if (!S.token) return;
    api('theme', { set: curTheme() }).then(function () { lsSet(LS_THEME_PUSH, null); }, function () {});
  }
  function syncTheme() {
    if (!S.token) return;
    if (lsGet(LS_THEME_PUSH)) return pushTheme();
    api('theme', {}).then(function (r) {
      if (!r || r.theme == null) return pushTheme();   // 계정에 아직 없음 → 이 기기 테마를 올림
      if (r.theme !== curTheme()) { setTheme(r.theme, true); if (S.route && S.route.name === 'lobby' && !S.modal) renderLobby(); }
    }, function () {});
  }
  // 할로윈 기간(10/24~11/1)엔 모두 한 번 할로윈으로, 겨울(11/20~2월 말)엔 한 번 겨울로 바꿈 (해마다 한 번, 그 뒤에 바꾼 테마는 그대로)
  function seasonTheme() {
    var d = new Date(), y = d.getFullYear(), md = (d.getMonth() + 1) * 100 + d.getDate(), id, tag;
    if (md >= 1024 && md <= 1101) { id = 'halloween'; tag = id + y; }
    else if (md >= 1120 || md <= 229) { id = 'winter'; tag = id + (md <= 229 ? y - 1 : y); }   // 1~2월은 지난해 겨울과 같은 표시
    else return;
    if (lsGet(LS_THEME_SEASON) === tag) return;
    lsSet(LS_THEME_SEASON, tag);
    if (curTheme() !== id) setTheme(id);
  }
  function themeRows() {
    var cur = curTheme();
    return '<div class="sec-title">테마 <span class="small">' + (S.token ? '내 계정에 저장' : '이 기기에만 적용') + '</span></div><div class="theme-grid">' + THEMES.map(function (t) {
      return '<button class="theme-pick' + (t[0] === cur ? ' on' : '') + '" data-theme="' + t[0] + '" aria-pressed="' + (t[0] === cur) + '"><span class="tsw" style="background:linear-gradient(135deg,' + t[3] + ' 55%,' + t[4] + ' 55%)">' + t[2] + '</span>' + t[1] + '</button>';
    }).join('') + '</div>';
  }
  function bindThemeRows() {
    $$('[data-theme]').forEach(function (b) {
      b.onclick = function () {
        setTheme(b.getAttribute('data-theme'));
        $$('[data-theme]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
        var tip = $('#themeTip'); if (tip) tip.parentNode.removeChild(tip);
      };
    });
  }
  // 할로윈 무렵(10/24~11/1) 기본 테마인 사람에게 한 번 알림 — 닫거나 테마를 고르면 다시 안 나옴
  function themeTip() {
    var d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate();
    if (curTheme() || lsGet(LS_THEME_TIP) || md < 1024 || md > 1101) return '';
    return '<div class="theme-tip" id="themeTip"><span>🎃 할로윈 테마가 나왔어요! 봄·여름·가을·겨울 테마도 있어요</span><button class="btn sm primary" id="ttTry">써 보기</button><button class="btn sm ghost" id="ttNo" aria-label="닫기">✕</button></div>';
  }

  function accountMenu() {
    openModal('<h2>' + esc(S.user.name) + '<button class="x" data-x aria-label="닫기">✕</button></h2>' +
      '<div class="small">' + (S.user.admin ? '<span class="adm">운영진</span> ' : '') + esc(S.user.admin ? '운영진' : S.user.kind) + ' 계정' + (CFG.env !== 'prod' ? ' · ' + esc(CFG.env) + ' 환경' : '') + '</div>' +
      (S.user.admin ? '<div class="adm-box"><b>운영진이 할 수 있는 것</b><ul><li>📣 대회 광고 만들기·바꾸기 (방 목록 위)</li><li>어떤 방이든 방 메뉴(≡)에서 ‘운영진: 방 닫기’</li><li>점검 중에도 들어오기</li></ul>' +
        '<div class="small">잠만보 운영진 계정이면 카카오 로그인 때 자동으로 운영진이 돼요.</div></div>' : '') +
      soundRows() + themeRows() +
      '<div class="menu-list">' +
      '<a class="btn block" href="' + ROOT + '">잠만보 홈으로</a>' +
      '<button class="btn danger block" id="mOut">로그아웃</button></div>' + verLine());
    bindSoundRows(); bindThemeRows();
    $('#mOut').onclick = function () { lsSet(LS_NOAUTO, '1'); closeModal(); logout(); toast('로그아웃했어요'); };
  }

  // 소리 설정 (효과음 · 음성 안내) — 스위치
  function soundRows() {
    return '<div class="setlist">' +
      '<label class="setrow"><span><b>효과음</b><small>카드·조합·차례 알림 소리</small></span><input type="checkbox" class="sw" id="swSound"' + (S.sound ? ' checked' : '') + '></label>' +
      '<label class="setrow"><span><b>음성 안내</b><small>"케이 페어", "패스", "마이 턴"</small></span><input type="checkbox" class="sw" id="swVoice"' + (S.voice ? ' checked' : '') + '></label>' +
      (window.JMB_FX ? '<label class="setrow"><span><b>진동</b><small>내 차례 · 폭탄 · 승리 (안드로이드 · 아이폰 iOS 18 이상)</small></span><input type="checkbox" class="sw" id="swHap"' + (JMB_FX.hapticOn() ? ' checked' : '') + '></label>' : '') + '</div>';
  }
  function bindSoundRows() {
    var a = $('#swSound'), b = $('#swVoice'), hp = $('#swHap');
    if (hp) hp.onchange = function () { JMB_FX.setHaptic(hp.checked); if (hp.checked) JMB_FX.haptic('tap'); };
    if (a) a.onchange = function () { S.sound = a.checked; lsSet(LS_SOUND, S.sound ? '1' : '0'); if (S.sound) sfx('turn'); };
    if (b) b.onchange = function () { S.voice = b.checked; lsSet(LS_VOICE, S.voice ? '1' : '0'); if (S.voice) say('음성 안내를 켰어요'); else try { speechSynthesis.cancel(); } catch (e) {} };
  }
  function svLess(a, b) { a = String(a).split('.'); b = String(b).split('.'); for (var i = 0; i < 3; i++) { var x = +a[i] || 0, y = +b[i] || 0; if (x !== y) return x < y; } return false; }
  function svWarn() { return S.sv === 'old' || !!(S.sv && svLess(S.sv, MIN_SV)); }   // 서버가 아직 모를 때(확인 중)는 경고 안 함
  function verLine() {
    return '<div class="verline">화면 v' + APP_VER + ' · 서버 ' + (S.sv === 'old' ? '1.4 이전' : S.sv ? 'v' + esc(S.sv) : '확인 중') + (svWarn() ? ' <span class="warn">서버 새로 배포 필요</span>' : '') + (CFG.env && CFG.env !== 'prod' ? ' · ' + esc(CFG.env) : '') + '</div>';
  }

  function loadLobby(manual) {
    if (CFG.rt) return rtLobby(manual);
    api('lobby').then(function (r) {
      S.lobby = r.rooms; S.notice = r.notice || ''; S.ad = r.ad || null; if (r.user) S.user = r.user;
      if (S.route.name === 'lobby' && !S.modal) renderLobby();
      if (manual) toast('새로고침했어요');
    }, function (e) { if (S.route.name === 'lobby') toast(e.message, true); });
  }
  function seatLine(seats, i) {
    var s = seats[i];
    return '<span class="' + (i % 2 ? 'tB' : 'tA') + '">' + (s ? (s.b ? '🤖 ' : '') + esc(s.n) : '<i style="opacity:.5">빈자리</i>') + '</span>';
  }
  function lobbyBody() {
    var h = '';
    if (S.notice) h += '<div class="notice">📢 ' + esc(S.notice) + '</div>';
    h += themeTip();
    h += adHTML('ad-lobby');
    if (S.user && S.user.admin) h += '<div style="text-align:right;margin:-2px 0 8px"><button class="btn sm ghost" id="bAd">대회 광고 ' + (adNow() ? '바꾸기' : '만들기') + '</button></div>';
    h += '<div class="cta"><button class="btn primary" id="bPractice">AI와 연습<small>봇 3명과 바로 시작</small></button>' +
      '<button class="btn" id="bCreate">＋ 방 만들기<small>친구들과 2 대 2</small></button></div>';
    h += '<div class="sec-title"><span>열린 방</span><button class="btn sm ghost" id="bRefresh">↻ 새로고침</button></div>';
    if (!S.lobby) return h + '<div class="empty">불러오는 중…</div>';
    if (!S.lobby.length) return h + '<div class="empty">열린 방이 없어요.<br>방을 만들고 단톡방에 초대 링크를 보내 보세요!</div>';
    h += '<div class="rooms">' + S.lobby.map(function (r) {
      var filled = r.seats.filter(Boolean).length, st = r.st === 'wait' ? '<span class="st wait">대기 ' + filled + '/4</span>' : r.st === 'play' ? '<span class="st play">진행 중 · ' + r.round + '라운드</span>' : '<span class="st end">끝남</span>';
      // 관전은 시작 전(대기)에도 · 비밀방도 비밀번호를 알면 가능
      var btn = r.mine ? '<button class="btn sm primary" data-watch="' + r.id + '">돌아가기</button>' :
        (r.st === 'wait' && filled < 4 ? '<button class="btn sm primary" data-join="' + r.id + '" data-lock="' + (r.lock ? 1 : 0) + '">입장</button> ' : '') +
        '<button class="btn sm" data-watch="' + r.id + '" data-lock="' + (r.lock ? 1 : 0) + '">관전</button>';
      return '<div class="room-card' + (r.mine ? ' mine' : '') + '"><div class="top"><span class="name">' + (r.lock ? '🔒 ' : '') + (r.hide ? '🙈 ' : '') + esc(r.name) + '</span>' + st + '</div>' +
        '<div class="seats">' + seatLine(r.seats, 0) + seatLine(r.seats, 1) + seatLine(r.seats, 2) + seatLine(r.seats, 3) + '</div>' +
        '<div class="meta"><span>' + goalLabel(r) + '</span><span>⏱ ' + (r.timer ? r.timer + '초' : '없음') + '</span>' + (r.peek ? '<span title="관전자에게 패를 보여 주는 방">👀 패 공개</span>' : '') +
        (r.scores ? '<span><b class="tA">' + r.scores[0] + '</b> : <b class="tB">' + r.scores[1] + '</b></span>' : '') + '<span class="sp"></span>' + btn + '</div></div>';
    }).join('') + '</div>';
    return h;
  }

  // AI 연습: 목표 점수(또는 타임 어택) · 실력 고르기 → 바로 시작 (고른 값은 기억)
  function practicePref() { var v = {}; try { v = JSON.parse(lsGet(LS_PRACT) || '{}') || {}; } catch (e) {} return { target: [100, 200, 400, 500].indexOf(+v.target) >= 0 ? +v.target : 500, time: CFG.rt ? timeOf(v) : 0 }; }
  function practice(btn) {
    var cur = botLvPref(), pp = practicePref();
    openModal('<h2>🤖 AI와 연습<button class="x" data-x aria-label="닫기">✕</button></h2>' +
      '<div class="solo-note">🙈 연습 방은 <b>열린 방 목록에 안 보여요</b><small>나 혼자만 하는 방 · 다른 사람은 들어오거나 관전할 수 없어요</small></div>' +
      '<div class="field"><label>🎯 목표 점수</label>' + optSeg('ptarget', [100, 200, 400, 500], pp.target, function (v) { return v + '점'; }) + '</div>' +
      (CFG.rt ? '<div class="field"><label>⏱ 타임 어택 <span class="small">(고르면 목표 점수 대신 정한 시간 안에 점수를 많이 낸 팀이 승리)</span></label>' + optSeg('ptime', TIME_OPTS, pp.time, timeLabel) + '</div>' : '') +
      '<div class="small" style="margin:4px 0 2px">AI 실력을 누르면 바로 시작해요 · 턴 시간 제한 없음</div><div class="lv-pick">' + BOT_LVS.map(function (L) { var i = L[4];
      return '<button class="lv-card' + (i === cur ? ' on' : '') + '" data-lv="' + i + '"><span class="lv-ic">' + L[1] + '</span><span class="lv-tx"><b>' + L[0] + '</b><small>' + L[2] + '</small></span><span class="lv-xp">' + (L[3] ? '이기면<br><b>+' + L[3] + ' XP</b>' : '기본<br>경험치') + '</span></button>';
    }).join('') + '</div><div class="small">이기면 받는 추가 경험치는 상대 팀에 봇이 있을 때만 (내 전적 → 경험치 내역)</div>');
    bindSeg(modalEl);
    function dimTarget() { var f = $('[data-seg="ptarget"]', modalEl); if (f) f.parentNode.classList.toggle('dim', !!+segVal(modalEl, 'ptime')); }
    $$('[data-seg="ptime"] button', modalEl).forEach(function (b) { b.addEventListener('click', dimTarget); });
    $$('[data-seg="ptarget"] button', modalEl).forEach(function (b) { b.addEventListener('click', function () { var z = $('[data-seg="ptime"] button[data-v="0"]', modalEl); if (z) z.click(); }); });   // 목표 점수를 누르면 타임 어택은 끔
    dimTarget();
    $$('[data-lv]', modalEl).forEach(function (b) {
      b.onclick = function () {
        var lv = +b.getAttribute('data-lv'), tg = +segVal(modalEl, 'ptarget') || 500, tm = +segVal(modalEl, 'ptime') || 0;
        lsSet(LS_BOTLV, String(lv)); lsSet(LS_PRACT, JSON.stringify({ target: tg, time: tm }));
        $$('[data-lv]', modalEl).forEach(function (x) { x.disabled = true; });
        btn.disabled = true;
        api('create', { practice: true, target: tg, time: tm, timer: 0, botDelay: botDelayPref(), botLv: lv }).then(function (r) { closeModal(); applyRoom(r, true); location.hash = '#/room/' + r.id; toast('🙈 연습 방은 열린 방 목록에 안 보여요 (나 혼자만)'); },
          function (e) { btn.disabled = false; $$('[data-lv]', modalEl).forEach(function (x) { x.disabled = false; }); toast(e.message, true); });
      };
    });
  }
  // AI 실력 — 방 옵션 botLv (서버 Bot.js: 0 기본 · 1 마스터 · 2 신 · 3 고수). [이름, 아이콘, 설명, 이기면 추가 XP, 서버 코드] — 약한 순으로 보여 줌 (코드는 예전 화면과 안 어긋나게 그대로, 고수만 3)
  var BOT_LVS = [['기본', '🤖', '무난하게 · 처음 배울 때', 0, 0], ['고수', '🧠', '카드를 세며 상황을 읽는 AI', 5, 3],
    ['마스터', '🎓', '카드를 세고 끝판엔 경우의 수를 굴리는 AI · 티츄 판단까지', 15, 1],
    ['신', '⚡', '모든 사람의 패(나머지 6장까지, 사람 패도)를 다 보는 AI · 상대 둘은 신, 우리 팀 AI 는 마스터 — 거의 못 이겨요', 100, 2]];
  function botLvInfo(v) { return BOT_LVS.filter(function (L) { return L[4] === v; })[0] || BOT_LVS[0]; }
  function botLvPref() { var v = +lsGet(LS_BOTLV); return v === 1 || v === 2 || v === 3 ? v : 0; }
  function botLvOf(o) { var v = o && +o.botLv; return v === 1 || v === 2 || v === 3 ? v : 0; }
  function botLvLabel(v) { var L = botLvInfo(botLvOf({ botLv: v })); return L[1] + ' ' + L[0]; }
  function botLvSeg(cur) {
    return '<div class="field"><label>🎓 AI 실력 <span class="small">(이기면 고수 +5 · 마스터 +15 · 신 +100 XP)</span></label>' + optSeg('botLv', [0, 3, 1, 2], cur, botLvLabel) + '<div class="small">⚡ 신은 모든 사람의 패(내 패 포함)를 다 보는 AI예요 (사람의 파트너 AI 는 🎓 마스터, 상대 AI 는 ⚡ 신) — 거의 못 이겨요</div></div>';
  }
  function botLvVal(root) { var v = segVal(root, 'botLv'); v = v == null ? botLvPref() : +v; lsSet(LS_BOTLV, String(v)); return v; }

  function optSeg(name, vals, cur, fmt) {
    return '<div class="seg" data-seg="' + name + '">' + vals.map(function (v) { return '<button type="button" data-v="' + v + '" class="' + (String(v) === String(cur) ? 'on' : '') + '">' + fmt(v) + '</button>'; }).join('') + '</div>';
  }
  function bindSeg(root) {
    $$('[data-seg]', root).forEach(function (sg) { $$('button', sg).forEach(function (b) { b.onclick = function () { $$('button', sg).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); }; }); });
  }
  // 목표 점수: 직접 입력이 있으면 그 값, 없으면 고른 버튼
  function targetVal(root) {
    var inp = $('#oTarget', root), v = inp && inp.value.trim();
    if (v) return Math.max(100, Math.min(3000, Math.round(+v / 10) * 10)) || 500;
    return +segVal(root, 'target') || 500;
  }
  function bindTarget(root) {
    var inp = $('#oTarget', root); if (!inp) return;
    inp.oninput = function () { if (inp.value) $$('[data-seg="target"] button', root).forEach(function (x) { x.classList.remove('on'); }); };
    $$('[data-seg="target"] button', root).forEach(function (b) { b.addEventListener('click', function () { inp.value = ''; }); });
  }
  function segVal(root, name) { var b = $('[data-seg="' + name + '"] button.on', root); return b ? b.getAttribute('data-v') : null; }
  // 타임 어택 — 방 옵션 time(분, 0 = 목표 점수로). 실시간 서버 방만. 끝 시각이 되면 지금 라운드는 따 둔 카드 점수만 더하고 앞선 팀 승리 (같으면 연장 한 라운드)
  var TIME_OPTS = [0, 20, 30, 45, 60];
  function timeOf(o) { var v = o && +o.time; return v && TIME_OPTS.indexOf(v) > 0 ? v : 0; }
  function timeLabel(v) { return +v ? v + '분' : '안 함'; }
  function goalLabel(o) { return timeOf(o) ? '⏱ ' + o.time + '분 타임 어택' : '🎯 ' + o.target + '점'; }
  function clockText(r) {
    if (r.ot) return '연장';
    if (!r.endAt) return r.opt.time + '분';
    var sec = Math.max(0, Math.ceil((r.endAt - now()) / 1000));
    return Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2);
  }

  // AI 한 수 간격(초) — 방 옵션 botDelay. 0 = 바로. 마지막 고른 값을 기억해 다음 방·연습에 씀
  var BOT_DELAYS = [0, 0.5, 1, 1.5, 2, 3];
  function botDelayPref() { var v = parseFloat(lsGet(LS_BOTD)); return isNaN(v) ? 1.5 : Math.max(0, Math.min(5, v)); }
  function botDelayLabel(v) { v = +v || 0; return v ? v + '초' : '바로'; }
  function botDelayOf(o) { return o && o.botDelay != null ? +o.botDelay : 1.5; }
  function botDelaySeg(cur) {
    return '<div class="field"><label>🤖 AI 한 수 간격 <span class="small">(길수록 폭탄 끼어들 틈이 넉넉)</span></label>' + optSeg('botDelay', BOT_DELAYS, cur, botDelayLabel) + '</div>';
  }
  function botDelayVal(root) { var v = segVal(root, 'botDelay'); v = v == null ? botDelayPref() : +v; lsSet(LS_BOTD, String(v)); return v; }
  function roomOptForm(o) {
    o = o || { name: '', target: 500, time: 0, timer: 30, pw: '', botDelay: botDelayPref(), botLv: botLvPref(), peek: 1, pub: 0, hide: 0 };   // 새 방 기본: 턴 30초 · 관전자 패 보여 주기
    var preset = [100, 200, 400, 500].indexOf(+o.target) >= 0;
    return '<div class="field"><label>방 이름</label><input class="input" id="oName" aria-label="방 이름" maxlength="24" placeholder="' + esc(S.user.name) + '님의 방" value="' + esc(o.name) + '"></div>' +
      '<div class="field"><label>목표 점수</label>' + optSeg('target', [100, 200, 400, 500], preset ? o.target : '', function (v) { return v + '점'; }) +
        '<input class="input" id="oTarget" aria-label="목표 점수" type="number" inputmode="numeric" min="100" max="3000" step="10" placeholder="직접 입력 (100~3000점)" value="' + (preset ? '' : esc(o.target)) + '" style="margin-top:6px"></div>' +
      (CFG.rt ? '<div class="field"><label>⏱ 타임 어택 <span class="small">(고르면 목표 점수 대신 시간 안에 많이 낸 팀이 승리)</span></label>' + optSeg('time', TIME_OPTS, timeOf(o), timeLabel) +
        '<div class="small" style="margin-top:6px">게임 시작부터 정한 시간이 지나면 지금 라운드는 바로 멈추고 따 둔 카드 점수만 더해요 (티츄 · 1등 정산 없음) · 동점이면 연장 한 라운드</div></div>' : '') +
      '<div class="field"><label>턴 시간 (넘기면 자동 진행)</label>' + optSeg('timer', [0, 20, 30, 45, 60, 90], o.timer, function (v) { return v ? v + '초' : '없음'; }) + '</div>' +
      botLvSeg(botLvOf(o)) + botDelaySeg(botDelayOf(o)) +
      // 관전자 패 보기 (실시간 서버 방만) — 배우는 사람 · 대회 중계용
      (CFG.rt ? '<div class="field"><label>👀 관전자에게 패 보여 주기 <span class="small">(배우는 사람 · 대회 중계용)</span></label>' + optSeg('peek', [0, 1], o.peek ? 1 : 0, function (v) { return v ? '보여 주기' : '안 보여 주기'; }) +
        '<div class="small" style="margin-top:6px">켜면 관전자는 네 사람의 패를 모두 볼 수 있어요 · 공정하게 하려고 게임 중 관전자의 봇 자리 이어받기는 막혀요</div></div>' : '') +
      // 먹은 카드점수 (실시간 서버 방만) — 실제 티츄는 먹은 트릭이 비공개라 기본은 숨기기
      (CFG.rt ? '<div class="field"><label>🧮 먹은 카드점수 보여 주기 <span class="small">(실제 티츄는 비공개)</span></label>' + optSeg('pub', [0, 1], o.pub ? 1 : 0, function (v) { return v ? '보여 주기' : '숨기기'; }) +
        '<div class="small" style="margin-top:6px">켜면 점수판에 이번 라운드에 먹은 카드점수(사람별 · 팀 합계)가 나와요 · 끄면 직접 세야 해요 · 바닥에 놓인 카드 점수는 늘 보여요</div></div>' : '') +
      '<div class="field"><label>🙈 방 목록에 숨기기 <span class="small">(혼자 AI와 하거나 아는 사람만 초대할 때)</span></label>' + optSeg('hide', [0, 1], o.hide ? 1 : 0, function (v) { return v ? '숨기기' : '보이기'; }) +
        '<div class="small" style="margin-top:6px">숨기면 방 목록에 안 나와요 · 대기실의 초대 링크로 들어올 수 있어요 · 빈자리는 AI로 채워 바로 시작할 수 있어요</div></div>' +
      '<div class="field"><label>방 비밀번호 (선택, 숫자·영문)</label><input class="input" id="oPw" aria-label="방 비밀번호" maxlength="8" inputmode="text" autocomplete="off" value="' + esc(o.pw || '') + '"></div>';
  }
  function createRoomSheet() {
    openModal('<h2>방 만들기<button class="x" data-x aria-label="닫기">✕</button></h2>' + roomOptForm() + '<button class="btn primary block" id="oGo">만들기</button>');
    bindSeg(modalEl); bindTarget(modalEl);
    $('#oGo').onclick = function () {
      var b = $('#oGo'); b.disabled = true;
      api('create', { name: $('#oName').value, target: targetVal(modalEl), time: +segVal(modalEl, 'time') || 0, timer: +segVal(modalEl, 'timer'), botDelay: botDelayVal(modalEl), botLv: botLvVal(modalEl), peek: +segVal(modalEl, 'peek') || 0, pub: +segVal(modalEl, 'pub') || 0, hide: +segVal(modalEl, 'hide') || 0, pw: $('#oPw').value }).then(function (r) {
        closeModal(); applyRoom(r, true); location.hash = '#/room/' + r.id;
      }, function (e) { b.disabled = false; toast(e.message, true); });
    };
  }

  function joinRoom(id, lock, seat) {
    function go(pw) {
      return api('join', { room: id, pw: pw || '', seat: seat === undefined ? '' : seat }).then(function (r) {
        S.roomPw = pw || ''; closeModal(); applyRoom(r, true); location.hash = '#/room/' + id;
      }, function (e) { if (e.code === 'pw') { toast(e.message, true); ask(); } else toast(e.message, true); });
    }
    function ask() {
      openModal('<h2>비밀번호<button class="x" data-x aria-label="닫기">✕</button></h2><input class="input" id="jPw" aria-label="방 비밀번호" maxlength="8" autocomplete="off"><button class="btn primary block" id="jGo">입장</button>');
      $('#jPw').focus();
      $('#jGo').onclick = function () { go($('#jPw').value); };
    }
    if (lock && !S.roomPw) ask(); else go(S.roomPw || '');   // 관전하며 이미 비밀번호를 넣었으면 그대로 씀
  }

  // 관전: 자리에 앉지 않고 보기만. 비밀방이면 비밀번호를 먼저 물어봄 (대기 중이면 관전하다 빈자리를 눌러 앉을 수 있음)
  function watchRoom(id, lock, wrong) {
    if (!lock) return goRoom(id);
    if (S.route.name === 'room' && (!S.room || S.room.id !== id)) app.innerHTML = '<div class="boot"><div>🔒 비밀방이에요</div><a class="btn ghost" href="#/">로비로</a></div>';   // 링크로 들어온 경우 (창을 닫아도 갈 곳)
    openModal('<h2>' + (wrong ? '비밀번호가 맞지 않아요' : '비밀번호') + '<button class="x" data-x aria-label="닫기">✕</button></h2>' +
      '<div class="small" style="margin-bottom:8px">비밀방이에요. 비밀번호를 알면 관전할 수 있어요.</div>' +
      '<input class="input" id="jPw" aria-label="방 비밀번호" maxlength="8" autocomplete="off"><button class="btn primary block" id="jGo" style="margin-top:8px">관전하기</button>');
    $('#jPw').focus();
    $('#jGo').onclick = function () { S.roomPw = $('#jPw').value; closeModal(); goRoom(id); };
  }
  function goRoom(id) {
    if (location.hash === '#/room/' + id) { S.pollSeq++; S.polling = false; startPoll(0); }
    else location.hash = '#/room/' + id;
  }

  /* ----- 레벨 · 칭호 · 배지 (잠만보 트레이너 레벨처럼, 전적 숫자로 계산) ----- */
  // 경험치: 끝까지 한 판 10 · 사람 4명 대전 +20 · 승 10 · 라운드 1 · 1등 3 · 원투 8 · 스몰 성공 10 · 라지 성공 30 · 티츄 도전(실패) 2
  var XP_RULE = [['games', '끝까지 한 판', 10], ['ranked', '사람 4명 대전', 20], ['win', '승리', 10], ['rounds', '라운드', 1], ['fc', '1등으로 나감', 3],
    ['onetwo', '원투', 8], ['sts', '스몰 티츄 성공', 10], ['gts', '라지 티츄 성공', 30], ['tfail', '티츄 도전', 2],
    ['hw', '🧠 고수 AI전 승리', 5], ['mw', '🎓 마스터 AI전 승리', 15], ['gw', '⚡ 신 AI전 승리', 100]];   // 서버 apiSummary_ 의 xp 식과 같게
  // 레벨 L 까지 누적 필요 XP = 25·L·(L−1) (잠만보 트레이너 레벨과 같은 곡선)
  var TITLES = [[1, '🐣', '참새 견습생'], [3, '🐕', '개 조련사'], [5, '🃏', '트릭 수집가'], [8, '💣', '폭탄 장인'], [12, '🔥', '봉황 기사'], [16, '🐉', '용의 주인'], [19, '🌪️', '폭풍의 용기사'], [22, '👑', '티츄 마스터'], [26, '🏆', '전설의 승부사'], [31, '🌌', '신화 속 티츄'], [35, '🦅', '봉황을 길들인 자'], [39, '🐲', '용도 양보하는 자'], [43, '🌠', '별이 된 티츄'], [47, '🕳️', '트릭 먹는 블랙홀'], [51, '👽', '외계인도 패스'], [55, '♾️', '티츄 그 자체'], [59, '🐥', '다시, 참새']];
  function stats(p) {   // 랭킹 항목 / 내 전적 둘 다 받아서 같은 모양으로
    if (!p) return null;
    var rounds = p.rounds || 0, fc = p.fc != null ? p.fc : (S.rec && S.rec.me === p ? p.first : Math.round((p.first || 0) * rounds / 100));
    var st = p.st || [0, 0], gt = p.gt || [0, 0];
    return { games: p.games || 0, ranked: +p.ranked || 0, win: p.win || 0, lose: p.lose || 0, rounds: rounds, fc: fc, onetwo: p.onetwo || 0,
      sts: st[0], stf: st[1], gts: gt[0], gtf: gt[1], tfail: st[1] + gt[1], rating: p.rating || 1500,
      peak: p.peak != null ? +p.peak || 0 : (+p.ranked ? p.rating || 1500 : 0), mw: +p.mw || 0, gw: +p.gw || 0, hw: +p.hw || 0 };   // peak = 시즌 상관없이 최고 레이팅 (예전 서버면 지금 레이팅)
  }
  function xpOf(x) { return XP_RULE.reduce(function (a, r) { return a + (x[r[0]] || 0) * r[2]; }, 0); }
  function lvOf(xp) { var L = 1; while (25 * (L + 1) * L <= xp) L++; return L; }
  function titleOf(L) { var t = TITLES[0]; TITLES.forEach(function (x) { if (L >= x[0]) t = x; }); return t; }
  function level(p) {
    var x = stats(p); if (!x) return null;
    var xp = xpOf(x), L = lvOf(xp), lo = 25 * L * (L - 1), hi = 25 * (L + 1) * L;
    return { x: x, xp: xp, lv: L, cur: xp - lo, need: hi - lo, title: titleOf(L) };
  }
  function rankOf(name) {
    if (S.rec && S.rec.me && S.user && name === S.user.name && S.rec.me.games) return S.rec.me;
    return (S.rank || []).filter(function (p) { return p.name === name && p.fc != null; })[0] || null;
  }
  function lvTag(p) { var l = level(p); return l ? '<span class="lv" title="' + esc(l.title[2]) + '">' + l.title[1] + ' Lv.' + l.lv + '</span>' : ''; }
  // 배지: [아이콘, 이름, 설명, 진행도fn(x) → [현재, 목표], 히든]
  var BADGES = [
    ['🎴', '첫 판', '게임을 끝까지 1판', function (x) { return [x.games, 1]; }],
    ['🪑', '단골 손님', '끝까지 20판', function (x) { return [x.games, 20]; }],
    ['🏠', '티츄 하우스', '끝까지 100판', function (x) { return [x.games, 100]; }],
    ['🏅', '첫 승리', '1번 이기기', function (x) { return [x.win, 1]; }],
    ['🎖️', '승부사', '20번 이기기', function (x) { return [x.win, 20]; }],
    ['🏆', '전설의 팀플레이', '50번 이기기', function (x) { return [x.win, 50]; }],
    ['📣', '티츄!', '스몰 티츄 첫 성공', function (x) { return [x.sts, 1]; }],
    ['🎯', '티츄 사냥꾼', '스몰 티츄 10번 성공', function (x) { return [x.sts, 10]; }],
    ['🌋', '라지 한 방', '라지 티츄 첫 성공', function (x) { return [x.gts, 1]; }],
    ['🌠', '라지의 신', '라지 티츄 5번 성공', function (x) { return [x.gts, 5]; }],
    ['✌️', '원투!', '팀이 1·2등 (원투) 1번', function (x) { return [x.onetwo, 1]; }],
    ['⚡', '원투 콤비', '원투 10번', function (x) { return [x.onetwo, 10]; }],
    ['🥇', '빠른 손', '1등으로 나가기 30번', function (x) { return [x.fc, 30]; }],
    ['🤝', '진짜 대전', '사람 4명 대전 10판', function (x) { return [x.ranked, 10]; }],
    ['🧠', '정확한 선언', '티츄 성공률 70% 이상 (10번 이상 선언)', function (x) { var n = x.sts + x.stf + x.gts + x.gtf; return n < 10 ? [n, 10] : [(x.sts + x.gts) / n >= 0.7 ? 1 : 0, 1]; }],
    ['💎', '레이팅 1600', '사람 4명 대전 레이팅 1600 넘기기 (어느 시즌이든)', function (x) { return [Math.max(0, x.peak - 1500), 100]; }],
    ['🧠', '고수 격파', '고수 AI전 1번 이기기', function (x) { return [x.hw, 1]; }],
    ['🎓', '마스터 격파', '마스터 AI전 1번 이기기', function (x) { return [x.mw, 1]; }],
    ['⚡', '신을 이긴 자', '신 AI전 1번 이기기', function (x) { return [x.gw, 1]; }],
    ['🌌', '신의 영역', '신 AI전 10번 이기기', function (x) { return [x.gw, 10]; }, 1],
    ['🙈', '용감한 도전', '티츄 실패 10번 (그래도 또 외쳐요)', function (x) { return [x.tfail, 10]; }, 1],
    ['🌙', '밤샘 티츄', '라운드 300번', function (x) { return [x.rounds, 300]; }, 1]
  ];
  function badgeState(x) {
    return BADGES.map(function (b) { var pr = b[3](x), c = Math.min(pr[0], pr[1]); return { b: b, cur: c, goal: pr[1], got: pr[0] >= pr[1] }; });
  }
  function nextBadge(bs) { var best = null; bs.forEach(function (s) { if (!s.got && !s.b[4] && (!best || s.cur / s.goal > best.cur / best.goal)) best = s; }); return best; }
  // 새 레벨·배지 알림 (기기별 1회). 처음 보는 기기는 조용히 저장만
  function checkAch(p) {
    var l = level(p); if (!l || !S.user) return;
    var k = 'tichu_ach_' + S.user.uid, old = null;
    try { old = JSON.parse(lsGet(k) || 'null'); } catch (e) {}
    var got = badgeState(l.x).filter(function (s) { return s.got; }).map(function (s) { return s.b[1]; });
    lsSet(k, JSON.stringify({ lv: l.lv, b: got }));
    if (!old || S.modal) return;
    var nb = got.filter(function (n) { return old.b.indexOf(n) < 0; }), up = l.lv > old.lv;
    if (!nb.length && !up) return;
    sfx('win', 0); fx('confetti'); fx('haptic', 'win');
    openModal('<h2>🎉 축하해요!<button class="x" data-x aria-label="닫기">✕</button></h2><div class="ach">' +
      (up ? '<div class="ach-lv">' + l.title[1] + '<b>Lv.' + l.lv + '</b><span>' + esc(l.title[2]) + '</span></div><p class="small" style="text-align:center">레벨이 올랐어요!</p>' : '') +
      nb.map(function (n) { var b = BADGES.filter(function (x) { return x[1] === n; })[0]; return '<div class="ach-b"><span class="bi">' + b[0] + '</span><div><b>' + esc(b[1]) + '</b><div class="small">' + esc(b[2]) + '</div></div></div>'; }).join('') +
      '</div><button class="btn primary block" data-x>좋아요</button>');
  }

  /* ----- 랭킹 · 전적 · 규칙 ----- */
  // 랭킹: S.rankSeason 이 비면 이번 시즌(S.rank · S.rankInfo), 지난 시즌이면 S.rankPast
  function loadRank() {
    var want = S.rankSeason || '';
    api('ranking', want ? { season: want } : {}).then(function (r) {
      if (r.past) { if ((S.rankSeason || '') === r.season) { S.rankPast = r; if (S.route.name === 'rank' && !S.modal) renderLobby(); } return; }
      S.rank = r.list; S.rankInfo = r;
      if (S.route.name !== 'room' && !S.modal) renderLobby();
      var mine = S.user && r.list.filter(function (p) { return p.name === S.user.name; })[0];
      if (mine && mine.fc != null) checkAch(mine);
    }, function (e) { if (S.route.name === 'rank') toast(e.message, true); });
  }
  function loadRecords() { api('records').then(function (r) { S.rec = r; if (S.route.name === 'me') renderLobby(); if (r.me && r.me.games) checkAch(r.me); }, function (e) { toast(e.message, true); }); }
  function pct(a, b) { return a + b ? Math.round(a / (a + b) * 100) + '%' : '-'; }
  function md(d) { var p = String(d || '').split('-'); return p.length === 3 ? +p[1] + '월 ' + +p[2] + '일' : ''; }
  /* ⏱ 타임 어택 주간 기록판 (티츄 GAS timeBoard): 시간 · 상대 종류별로 사람마다 가장 높은 '우리 팀 점수' */
  function tbF() { return S.tbF || { m: 30, k: 'all', w: 0 }; }
  function loadTB() {
    var w = tbF().w;
    api('timeBoard', { week: w }).then(function (r) { S.tb = S.tb || {}; S.tb[w] = r; if (S.route.name === 'rank' && S.rankSort === 'time' && !S.modal) renderLobby(); },
      function (e) { if (S.route.name === 'rank') toast(e.message, true); });
  }
  var TB_KINDS = [['all', '전체'], ['사람', '👥 사람전'], ['신', '⚡ 신'], ['마스터', '🎓 마스터'], ['고수', '🧠 고수'], ['기본', '🤖 기본']];
  function tbBody(h) {
    var f = tbF(), d = S.tb && S.tb[f.w];
    function seg(k, opts) { return '<div class="seg mini">' + opts.map(function (o) { return '<button data-tbf="' + k + '" data-v="' + o[0] + '" class="' + (String(f[k]) === String(o[0]) ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
    h += '<div class="tb-filters">' + seg('w', [[0, '이번 주'], [1, '지난주']]) + seg('m', TIME_OPTS.slice(1).map(function (m) { return [m, m + '분']; })) + seg('k', TB_KINDS) + '</div>';
    h += '<div class="small">⏱ 타임 어택에서 우리 팀이 낸 점수 · 사람마다 가장 높은 기록 · 월~일 (한국 시각)' + (d && d.from ? ' · ' + md(d.from) + '부터' : '') + '</div>';
    if (!d) return h + '<div class="empty">불러오는 중…</div>';
    var best = {};
    d.list.forEach(function (x) {
      if (x.m !== f.m || (f.k !== 'all' && x.k !== f.k) || !x.n) return;
      var b = best[x.n];
      if (!b || x.sc > b.sc || (x.sc === b.sc && x.sc - x.op > b.sc - b.op)) best[x.n] = x;
    });
    var list = Object.keys(best).map(function (n) { return best[n]; }).sort(function (a, b) { return b.sc - a.sc || (b.sc - b.op) - (a.sc - a.op); });
    if (!list.length) return h + '<div class="empty">' + (f.w ? '지난주' : '이번 주') + ' ' + f.m + '분 타임 어택 기록이 아직 없어요.<br>AI와 연습이나 방 만들기에서 ⏱ 타임 어택을 골라 보세요!</div>';
    var KI = { '사람': '👥', '신': '⚡', '마스터': '🎓', '고수': '🧠', '기본': '🤖' };
    return h + '<div style="overflow-x:auto"><table class="table-list"><thead><tr><th>#</th><th>이름</th><th>점수</th><th>상대</th><th>날짜</th></tr></thead><tbody>' +
      list.slice(0, 50).map(function (x, i) {
        var med = i < 3 ? '<span class="medal">' + ['🥇', '🥈', '🥉'][i] + '</span>' : String(i + 1);
        return '<tr class="prof' + (S.user && x.n === S.user.name ? ' me' : '') + '" data-pname="' + esc(x.n) + '"><td>' + med + '</td><td class="n">' + thumbIn(x.n) + esc(x.n) + '</td><td><b>' + x.sc + '</b> <span class="small">: ' + x.op + '</span></td><td>' + (KI[x.k] || '') + ' ' + (x.w ? '승' : '패') + '</td><td class="small">' + esc(x.d) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  // 종합 점수 = 경험치(XP — AI전 · 사람전 · 티츄 모두 포함) + 사람전 레이팅이 1500 을 넘은 만큼 × 5 (사람 대전을 안 한 사람도 순위에 오르도록, 레이팅이 낮아도 깎지는 않음)
  function hasHuman(p) { var i = S.rankInfo; return ((i && i.season ? p.sr : p.ranked) || 0) > 0; }
  function totalOf(p) { return xpOf(stats(p)) + (hasHuman(p) ? Math.max(0, (p.rating || 1500) - 1500) * 5 : 0); }
  function rankBody() {
    var sort = S.rankSort || 'total', info = S.rankInfo, past = sort === 'rating' && S.rankSeason;
    var h = '<div class="sec-title">랭킹 <div class="seg mini">' + [['total', '종합'], ['rating', '레이팅'], ['level', '레벨']].concat(CFG.rt ? [['time', '⏱ 타임']] : []).map(function (x) { return '<button data-rsort="' + x[0] + '" class="' + (sort === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
    if (sort === 'time') return tbBody(h);
    if (sort === 'rating' && info && info.season) {   // 시즌 고르기 (예전 서버면 안 보임)
      h += '<div class="season-bar"><select id="rSeason" class="season-sel" aria-label="시즌"><option value="">🏁 이번 시즌 · ' + esc(info.label) + '</option>' +
        (info.seasons || []).map(function (s) { return '<option value="' + esc(s.id) + '"' + (S.rankSeason === s.id ? ' selected' : '') + '>지난 시즌 · ' + esc(s.label) + '</option>'; }).join('') + '</select>' +
        (past ? '' : '<span class="small">' + md(info.end) + '까지</span>') + '</div>';
    }
    h += '<div class="small">' + (sort === 'total' ? '종합 = 경험치(AI전 · 사람전 · 티츄 모두) + 사람전 레이팅이 1500 을 넘은 만큼 ×5 · 사람 대전을 안 해도 순위에 올라요'
      : sort !== 'rating' ? '레벨은 봇이 낀 판까지 모든 전적으로 쌓여요 (사람 4명 대전은 경험치 +20)'
      : past ? '시즌이 끝났을 때의 순위예요 · 승/패는 그 시즌 사람전'
      : '레이팅은 사람 4명이 끝까지 한 게임만 반영 · 점수 차와 팀 안 활약(1등·원투·티츄)에 따라 달라져요' + (info && info.season ? ' · 분기마다 새 시즌(모두 1500 에서 다시)' : '') + ' · 이름을 누르면 전적') + '</div>';
    if (past) {
      var P = S.rankPast;
      if (!P) return h + '<div class="empty">불러오는 중…</div>';
      if (!P.list.length) return h + '<div class="empty">그 시즌 기록이 없어요</div>';
      return h + '<div style="overflow-x:auto"><table class="table-list"><thead><tr><th>#</th><th>이름</th><th>레이팅</th><th>시즌(승/패)</th></tr></thead><tbody>' +
        P.list.map(function (p) {
          var med = p.rank <= 3 ? '<span class="medal">' + ['🥇', '🥈', '🥉'][p.rank - 1] + '</span>' : String(p.rank);
          return '<tr class="prof' + (S.user && p.name === S.user.name ? ' me' : '') + '" data-pname="' + esc(p.name) + '"><td>' + med + '</td><td class="n">' + thumbIn(p.name) + esc(p.name) + '</td><td>' + p.rating + '</td><td>' + wlCell(p.sw[0], p.sw[0] + p.sw[1]) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (!S.rank) return h + '<div class="empty">불러오는 중…</div>';
    if (!S.rank.length) return h + '<div class="empty">아직 기록이 없어요. 첫 판의 주인공이 되어 보세요!</div>';
    var list = S.rank.slice();
    if (sort === 'level') list.sort(function (a, b) { return xpOf(stats(b)) - xpOf(stats(a)) || b.win - a.win; });
    else if (sort === 'total') list.sort(function (a, b) { return totalOf(b) - totalOf(a) || b.win - a.win; });
    var ssn = sort === 'rating' && info && info.season;   // 이번 시즌: 레이팅 옆은 시즌 승/패 (sr = 시즌 사람전 판수)
    return h + '<div style="overflow-x:auto"><table class="table-list"><thead><tr><th>#</th><th>이름</th>' + (sort === 'level' ? '<th>XP</th>' : sort === 'total' ? '<th>종합</th><th>레이팅</th>' : '<th>레이팅</th>') + '<th>' + (ssn ? '시즌' : '사람') + '(승/패)</th><th>AI(승/패)</th><th>티츄</th><th>1등률</th></tr></thead><tbody>' +
      list.map(function (p, i) {
        var rk = ssn ? p.sr : p.ranked, lead = sort === 'level' || sort === 'total' || rk, med = i < 3 && lead ? '<span class="medal">' + ['🥇', '🥈', '🥉'][i] + '</span>' : String(i + 1);
        return '<tr class="prof' + (S.user && p.name === S.user.name ? ' me' : '') + '" data-pname="' + esc(p.name) + '"><td>' + med + '</td><td class="n">' + thumbIn(p.name) + lvTag(p) + ' ' + esc(p.name) + '</td><td>' +
          (sort === 'level' ? xpOf(stats(p)).toLocaleString() : sort === 'total' ? '<b>' + totalOf(p).toLocaleString() + '</b></td><td>' + (hasHuman(p) ? p.rating : '<span class="small">-</span>') : rk ? p.rating : '<span class="small">-</span>') + '</td>' + (p.wl ? '<td>' + (ssn && p.sw ? wlCell(p.sw[0], p.sw[0] + p.sw[1]) : wlCell(p.wl.hw, p.wl.hg)) + '</td><td>' + wlCell(p.wl.aw, p.wl.ag) + '</td>' : '<td>' + p.win + '/' + p.lose + '</td><td>' + p.rate + '%</td>') + '<td>' + pct(p.st[0] + p.gt[0], p.st[1] + p.gt[1]) + '</td><td>' + p.first + '%</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function levelCard(m) {
    var l = level(m), bs = badgeState(l.x), nb = nextBadge(bs), got = bs.filter(function (s) { return s.got; }).length;
    var h = '<div class="lvcard"><div class="lvtop"><div class="lvbig">' + l.title[1] + '</div><div style="flex:1;min-width:0"><div><b class="lvnum">Lv.' + l.lv + '</b> <span class="lvtitle">' + esc(l.title[2]) + '</span></div>' +
      '<div class="xpbar"><i style="width:' + Math.round(l.cur / l.need * 100) + '%"></i></div><div class="small">다음 레벨까지 ' + (l.need - l.cur) + ' XP · 누적 ' + l.xp.toLocaleString() + ' XP</div></div></div>';
    var nt = TITLES.filter(function (t) { return t[0] > l.lv; })[0];
    if (nt) h += '<div class="small" style="margin-top:6px">다음 칭호: ' + nt[1] + ' ' + esc(nt[2]) + ' (Lv.' + nt[0] + ')</div>';
    if (nb) h += '<div class="nextb"><span class="bi">' + nb.b[0] + '</span><div style="flex:1;min-width:0"><div><b>다음 배지</b> · ' + esc(nb.b[1]) + ' <span class="small">' + esc(nb.b[2]) + '</span></div><div class="xpbar sm"><i style="width:' + Math.round(nb.cur / nb.goal * 100) + '%"></i></div></div><span class="small">' + Math.floor(nb.cur) + '/' + nb.goal + '</span></div>';
    h += '<details class="xpd"><summary>경험치 내역</summary><table class="table-list">' + XP_RULE.map(function (r) { var n = l.x[r[0]] || 0; return '<tr><td style="text-align:left">' + r[1] + '</td><td>' + n + ' × ' + r[2] + '</td><td><b>' + (n * r[2]) + '</b></td></tr>'; }).join('') + '</table></details></div>';
    h += '<div class="sec-title">배지 <span class="small">' + got + ' / ' + BADGES.length + '</span></div><div class="badges">' + bs.map(function (s) {
      var hid = s.b[4] && !s.got;
      return '<div class="bdg' + (s.got ? ' got' : '') + '" title="' + esc(hid ? '숨겨진 배지' : s.b[2]) + '"><span class="bi">' + (hid ? '❔' : s.b[0]) + '</span><b>' + (hid ? '???' : esc(s.b[1])) + '</b>' +
        (s.got ? '<span class="small">' + esc(s.b[2]) + '</span>' : hid ? '<span class="small">숨겨진 배지</span>' : '<div class="xpbar sm"><i style="width:' + Math.round(s.cur / s.goal * 100) + '%"></i></div><span class="small">' + Math.floor(s.cur) + '/' + s.goal + '</span>') + '</div>';
    }).join('') + '</div>';
    return h;
  }
  // 사람전(사람 4명) / AI전(봇이 낀 판) 승패 칸
  function wlStat(label, w, g) {
    return '<div class="stat"><b>' + w + '승 ' + (g - w) + '패</b><span>' + label + (g ? ' · 승률 ' + Math.round(w / g * 100) + '%' : ' · 기록 없음') + '</span></div>';
  }
  function wlCell(w, g) { return g ? w + '/' + (g - w) + ' <span class="small">' + Math.round(w / g * 100) + '%</span>' : '<span class="small">-</span>'; }   // 승률은 같은 줄 오른쪽에 작게 (랭킹 줄 높이 그대로)
  // 다른 사람 전적·배지 보기 (랭킹에서 이름 누르기)
  function openProfile(name) {
    if (S.user && name === S.user.name) { location.hash = '#/me'; return; }
    openModal('<h2>' + esc(name) + '<button class="x" data-x aria-label="닫기">✕</button></h2><div id="pbody"><div class="empty">불러오는 중…</div></div>');
    api('records', { name: name }).then(function (r) {
      var b = $('#pbody'); if (b) b.innerHTML = recContent(r, false);
    }, function (e) { var b = $('#pbody'); if (b) b.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }
  function recBody() {
    var h = '<div class="sec-title">내 전적</div>';
    if (!S.rec) return h + '<div class="empty">불러오는 중…</div>';
    return h + recContent(S.rec, true);
  }
  // 전적 내용 (레벨·배지·기록·최근 게임) — 내 전적 탭과 다른 사람 전적 창이 같이 씀
  function recContent(rec, mine) {
    var h = '', m = rec.me;
    if (!m || !m.games) h += '<div class="empty">' + (mine ? '아직 끝까지 한 게임이 없어요. 한 판 끝내면 레벨과 배지가 열려요!' : '아직 끝까지 한 게임이 없어요') + '</div>';
    else h += levelCard(m) + '<div class="sec-title">기록</div><div class="stat-grid">' +
      (m.sr != null ? '<div class="stat"><b>' + (m.sr ? m.rating : '-') + '</b><span>이번 시즌 레이팅' + (m.peak > 1500 ? ' · 최고 ' + m.peak : '') + '</span></div>'
        : '<div class="stat"><b>' + (m.ranked ? m.rating : '-') + '</b><span>레이팅</span></div>') +
      (m.wl ? wlStat('👥 사람전', m.wl.hw, m.wl.hg) + wlStat('🤖 AI전', m.wl.aw, m.wl.ag)
        : '<div class="stat"><b>' + m.win + '승 ' + m.lose + '패</b><span>승률 ' + Math.round(m.win / m.games * 100) + '%</span></div>') +
      '<div class="stat"><b>' + (m.rounds ? Math.round(m.first / m.rounds * 100) : 0) + '%</b><span>1등으로 나감</span></div>' +
      '<div class="stat"><b>' + pct(m.st[0], m.st[1]) + '</b><span>스몰 티츄 ' + m.st[0] + '/' + (m.st[0] + m.st[1]) + '</span></div>' +
      '<div class="stat"><b>' + pct(m.gt[0], m.gt[1]) + '</b><span>라지 티츄 ' + m.gt[0] + '/' + (m.gt[0] + m.gt[1]) + '</span></div>' +
      '<div class="stat"><b>' + m.onetwo + '</b><span>원투(1·2등)</span></div></div>';
    if (rec.games.length) {
      h += '<div class="sec-title">최근 게임</div>' + rec.games.map(function (g) {
        return '<div class="game-row"><span class="wl ' + (g.win ? 'w' : 'l') + '">' + (g.win ? '승' : '패') + '</span><div class="mid"><div><span class="tA">' + esc(g.a) + '</span> vs <span class="tB">' + esc(g.b) + '</span></div>' +
          '<div class="small">' + esc(g.end.slice(0, 16)) + ' · ' + g.rounds + '라운드 · ' + (String(g.target).charAt(0) === '⏱' ? esc(g.target) + ' 타임 어택' : '목표 ' + g.target) + ' · <span class="gkind ' + (g.bot ? 'ai">🤖 AI전' : 'hu">👥 사람전') + '</span></div></div>' +
          '<div style="text-align:right"><b>' + g.sa + ' : ' + g.sb + '</b>' + (g.ranked && g.delta != null ? '<div class="small" style="color:' + (g.delta >= 0 ? '#86efac' : '#fda4af') + '">' + (g.delta >= 0 ? '+' : '') + g.delta + '</div>' : '') + '</div></div>';
      }).join('');
    }
    return h;
  }
  function ex(cards, label) { return '<div class="ex"><span class="lbl">' + label + '</span>' + cardsHTML(cards, 'sm') + '</div>'; }
  // 참새 콜 예시: 테이블(없으면 내가 선) · 내 손 · 판정 · 이유
  function wx(no, table, hand, must, why) {
    return '<div class="wx"><div class="wx-h"><b>예' + no + '</b><span class="wx-v ' + (must ? 'must' : 'free') + '">' + (must ? '반드시 내야 해요' : '안 내도 돼요') + '</span></div>' +
      '<div class="wx-row"><span class="wx-k">테이블</span>' + (table ? cardsHTML(table, 'sm') : '<span class="small">비어 있음 (내가 선)</span>') + '</div>' +
      '<div class="wx-row"><span class="wx-k">내 손</span>' + cardsHTML(hand, 'sm') + '</div><p class="wx-why">' + why + '</p></div>';
  }
  function rulesBody() {
    return '<div class="rules">' +
      '<div class="sec-title">티츄 규칙 한눈에</div>' +
      '<p>마주 앉은 두 사람이 한 팀(2 대 2)입니다. 손패를 먼저 비우고, 점수 카드를 모아 <b>목표 점수(방마다 정함, 기본 500점)</b>에 먼저 도달하는 팀이 이깁니다. ⏱ 타임 어택 방은 정한 시간(20~60분) 안에 점수를 더 많이 낸 팀이 이깁니다.</p>' +
      '<h3>1. 라운드 준비</h3><ul><li>처음 8장을 보고 <b>라지 티츄</b>(±200점)를 선언할 수 있어요.</li><li>나머지 6장을 받은 뒤 첫 카드를 내기 전까지 <b>스몰 티츄</b>(±100점)를 선언할 수 있어요.</li>' +
      '<li>왼쪽 상대·파트너·오른쪽 상대에게 한 장씩, 3장을 동시에 교환해요.</li><li><b>참새(1)</b>를 가진 사람이 먼저 시작해요.</li></ul>' +
      '<h3>2. 낼 수 있는 조합</h3>' + ex(['T9'], '싱글') + ex(['J8', 'S8'], '페어') + ex(['J12', 'P12', 'T12'], '트리플') + ex(['J5', 'S5', 'P5', 'T11', 'J11'], '풀하우스') +
      ex(['MA', 'J2', 'S3', 'P4', 'T5'], '스트레이트 (5장 이상, 참새는 1)') + ex(['J6', 'S6', 'P7', 'T7'], '연속 페어 (2쌍 이상)') +
      '<ul><li>앞 사람과 <b>같은 종류 · 같은 장수</b>이면서 더 높아야 낼 수 있어요. 언제든 패스할 수 있어요.</li><li>나머지가 모두 패스하면 마지막으로 낸 사람이 트릭(테이블 카드)을 가져가고 새로 시작해요.</li></ul>' +
      '<h3>3. 폭탄</h3>' + ex(['J9', 'S9', 'P9', 'T9'], '포카드 폭탄') + ex(['P3', 'P4', 'P5', 'P6', 'P7'], '스트레이트 플러시 폭탄 (같은 문양 5장 이상)') +
      '<ul><li>폭탄은 무엇이든 이기고, <b>내 차례가 아니어도</b> 테이블에 조합이 있으면 끼어들 수 있어요. (손패에서 고르면 ‘폭탄!’ 버튼이 켜져요)</li><li>스트레이트 플러시 &gt; 포카드, 같은 종류면 길거나 높은 쪽이 이겨요.</li></ul>' +
      '<h3>4. 특수 카드</h3>' +
      '<div class="ex">' + cardHTML('MA', '', 'sm') + '<span><b>참새(1)</b> 가장 낮은 싱글. 낼 때 숫자 하나(2~A)를 <b>콜(소원)</b>할 수 있어요. 자세한 건 아래 <b>6. 참새 콜</b>.</span></div>' +
      '<div class="ex">' + cardHTML('DO', '', 'sm') + '<span><b>개</b> 선일 때만 낼 수 있고, 차례를 파트너에게 넘겨요. 점수 0.</span></div>' +
      '<div class="ex">' + cardHTML('PH', '', 'sm') + '<span><b>봉황</b> 조커처럼 조합을 완성(폭탄 제외)하거나, 싱글로 앞 카드보다 ½ 높게 쓸 수 있어요. 용은 못 이겨요. <b>-25점</b>.</span></div>' +
      '<div class="ex">' + cardHTML('DR', '', 'sm') + '<span><b>용</b> 가장 높은 싱글(폭탄에만 짐). 용으로 딴 트릭은 <b>상대 팀 한 명</b>에게 줘야 해요. <b>25점</b>.</span></div>' +
      '<h3>5. 점수</h3><ul><li>5 = 5점, 10·K = 10점, 용 25점, 봉황 -25점 (한 라운드 총 100점)</li>' +
      '<li>꼴찌의 남은 손패는 상대 팀, 꼴찌가 딴 트릭은 1등에게 가요.</li><li>한 팀이 1·2등으로 나가면(<b>원투</b>) 카드 점수 대신 200점!</li>' +
      '<li>티츄 선언자가 1등으로 나가면 +100(라지 +200), 못 하면 같은 만큼 감점.</li></ul>' +
      '<h3>6. 참새 콜 (소원)</h3>' +
      '<div class="wish-sum">콜한 숫자는 <b>낼 수 있으면 반드시</b> 내야 해요.<br>누군가 그 숫자를 낼 때까지 계속 남아 있어요 (트릭이 바뀌어도).</div>' +
      '<p><b>내 차례에 이렇게 확인해요</b></p><ol class="wish-steps">' +
      '<li>콜한 숫자 카드가 <b>내 손에 있나요?</b> 없으면 자유예요. (봉황은 그 숫자로 치지 않아요)</li>' +
      '<li>지금 테이블과 <b>같은 조합</b>으로, 그 숫자를 넣어 낼 수 있나요? <b>봉황을 섞어도 돼요.</b> → 있으면 <b>반드시</b> 내요.</li>' +
      '<li>안 되면, 그 숫자가 들어간 <b>폭탄</b>으로 테이블을 이길 수 있나요? → 있으면 폭탄이라도 <b>반드시</b> 내요.</li>' +
      '<li>셋 다 아니면 → <b>패스</b>해도 돼요.</li></ol>' +
      '<p class="small">내가 선(테이블이 빈 상태)이면 그 숫자가 들어간 조합으로 시작해야 해요. 게임 화면 위에 <b>🐦 꼭 내야 해요</b>가 뜨면 지금 의무가 있는 거예요.</p>' +
      '<p><b>예시</b> <span class="small">— 모두 <b>9 콜</b>일 때</span></p>' +
      wx(1, ['P7'], ['T9', 'J3', 'S12'], true, '9 로 7 을 이길 수 있어요. Q 로 넘기거나 패스하면 안 돼요.') +
      wx(2, ['P11'], ['T9', 'J3', 'S12'], false, '9 로는 J 를 못 이기고 9 가 든 폭탄도 없어요. Q 를 내도 되고 패스해도 돼요.') +
      wx(3, ['P11'], ['J9', 'S9', 'P9', 'T9', 'J3'], true, '싱글 9 로는 못 이기지만 <b>9 포카드 폭탄</b>으로 이길 수 있어요 → 폭탄을 내야 해요.') +
      wx(4, ['S11'], ['P7', 'P8', 'P9', 'P10', 'P11', 'J3'], true, '같은 문양 7·8·9·10·J 는 9 가 든 <b>스트레이트 플러시 폭탄</b>이에요 → 내야 해요.') +
      wx(5, ['J3', 'S4', 'P5', 'T6', 'J7'], ['J6', 'S7', 'P8', 'T9', 'J11', 'S12', 'P13', 'PH'], true, '10 이 없지만 <b>봉황을 10 으로</b> 쓰면 7·8·9·봉황·J 로 이길 수 있어요 → 내야 해요.') +
      wx(6, ['J3', 'S4', 'P5', 'T6', 'J7'], ['J6', 'S7', 'P8', 'T10', 'J11', 'S12', 'P13', 'PH'], false, '손에 <b>9 가 없어요.</b> 봉황으로 9 자리를 채울 수는 있지만 봉황은 9 로 치지 않아요.') +
      wx(7, ['J3', 'S4', 'P5', 'T6', 'J7'], ['T9', 'S12', 'P13', 'J14', 'PH', 'J2'], false, '9 는 있지만 10 과 J 가 둘 다 비어서 봉황 한 장으로는 스트레이트를 못 이어요.') +
      wx(8, null, ['T9', 'J9', 'J3', 'S12'], true, '내가 선이에요. 9 가 들어간 조합으로 시작해야 해요 (싱글 9 도, 9 페어도 OK).') +
      '<h3>잠만보 티츄에서는</h3><ul><li>턴 시간을 넘기면 자동으로 진행돼요(낼 의무가 없으면 패스). ‘돌아왔어요’를 누르면 다시 직접 해요.</li>' +
      '<li>게임 중 나가면 봇이 대신하고, 그 판은 전적에 들어가지 않아요.</li><li>내가 먼저 나가고 파트너가 사람이면, 라운드가 끝날 때까지 파트너의 패를 구경할 수 있어요.</li><li>AI 실력은 🤖 기본 · 🧠 고수 · 🎓 마스터 · ⚡ 신 — 방 설정이나 ‘AI와 연습’에서 골라요. 기본 · 고수 · 마스터는 남의 패를 보지 않고, ⚡ 신만 모든 사람의 패(파트너 · 상대 · 나머지 6장까지, 사람 패도)를 다 봐요. 신 방에서는 사람의 파트너 AI 가 🎓 마스터, 상대 AI 는 ⚡ 신이에요. AI전에서 이기면 고수 +5 · 마스터 +15 · 신 +100 경험치를 더 받아요 (상대 팀에 봇이 있을 때). 자리를 비운 사람 대신 두는 자동 진행은 늘 기본이에요.</li><li>⏱ 타임 어택: 게임 시작부터 정한 시간(20 · 30 · 45 · 60분)이 지나면 지금 라운드를 바로 멈추고, 그 라운드에 따 둔 카드 점수만 더해요(티츄 · 1등 정산 없음). 점수가 더 많은 팀이 이기고, 동점이면 연장으로 한 라운드를 끝까지 더 해요. 경험치 · 레이팅은 보통 게임과 같아요(라운드가 많을수록 경험치도 많이).</li><li>레이팅은 사람 4명이 끝까지 한 게임만 반영돼요. 분기마다(1·4·7·10월 1일) 새 시즌이 시작되고 모두 1500 에서 다시 겨뤄요 — 지난 시즌 순위는 랭킹에서 볼 수 있어요.</li><li>라운드 중에는 각자 따간 점수가 보이지 않아요. 라운드가 끝나면 결과에서 확인해요.</li><li>판을 끝낼 때마다 경험치가 쌓여 레벨·칭호가 오르고, 조건을 채우면 배지를 받아요 (내 전적 탭).</li></ul>' +
      '<h3>🔎 참새 콜 — 특수 상황</h3><p class="small" style="margin-top:0">자주 나오진 않지만 헷갈리는 경우예요.</p><ul class="wish-special">' +
      '<li><b>차례가 아닐 때 폭탄:</b> 폭탄은 차례가 아니어도 낼 수 있으니, 콜 숫자가 든 폭탄을 먼저 내서 소원을 들어줘도 돼요. 단 ‘반드시’는 <b>내 차례에만</b> 확인해요 — 차례가 아닐 때 안 내도 반칙이 아니에요.</li>' +
      '<li><b>더 센 폭탄이 이미 나왔을 때:</b> 5 콜인데 테이블에 7 포카드가 있으면, 내 5 포카드로는 못 이기니 패스해도 돼요.' + cardsHTML(['J7', 'S7', 'P7', 'T7'], 'sm') + '</li>' +
      '<li><b>선인데 콜 숫자가 있으면 개를 낼 수 없어요.</b> 콜 숫자가 들어간 조합으로 시작해야 하니까요.</li>' +
      '<li><b>봉황 싱글로 대신할 수 없어요.</b> 9 콜인데 9 를 낼 수 있으면 9 대신 봉황을 내면 안 돼요.</li>' +
      '<li><b>콜이 끝나는 때:</b> 누구든(콜한 사람·같은 팀 포함) 그 숫자를 내면 끝나요. 라운드가 끝나도 사라져요.</li>' +
      '<li><b>콜은 안 해도 돼요.</b> 참새를 낼 때 ‘콜 안 함’을 고를 수 있어요. 콜할 수 있는 건 2~A 예요 (용·봉황·개는 안 돼요).</li></ul>' +
      '</div>';
  }

  /* ================= 모달 ================= */
  function openModal(html, onClose) {
    S.modal = { onClose: onClose };
    modalEl.innerHTML = '<div class="sheet" role="dialog">' + html + '</div>';
    modalEl.hidden = false;
    $$('[data-x]', modalEl).forEach(function (b) { b.onclick = closeModal; });
  }
  function closeModal() {
    if (!S.modal) return;
    var cb = S.modal.onClose; S.modal = null;
    modalEl.hidden = true; modalEl.innerHTML = '';
    if (cb) cb();
  }
  modalEl.addEventListener('click', function (e) { if (e.target === modalEl && !(S.modal && S.modal.sticky)) closeModal(); });

  /* ================= 방 ================= */
  function enterRoom(id) {
    if (S.roomId !== id) { S.room = null; S.lastSeq = 0; S.sel = []; S.exch = [null, null, null]; S.resultShown = ''; S.lastChat = 0; S.unread = 0; }
    S.roomId = id;
    setTimeout(armGuard, 0);
    if (S.room && S.room.id === id) render(); else app.innerHTML = '<div class="boot"><div class="logo-mark">T</div><div>방에 들어가는 중…</div></div>';
    if (isRt(id)) { if (RT.id !== id || !RT.ok) rtJoin(id); return; }   // 만들기·입장으로 이미 연결돼 있으면 그대로
    startPoll(0);
  }
  function stopPoll() { clearTimeout(S.pollT); S.pollT = 0; }
  function startPoll(delay) { stopPoll(); S.pollT = setTimeout(poll, delay || 0); }
  // 서버가 바뀔 때까지 최대 7초 기다렸다가 답함(롱 폴링) → 답이 오면 바로 다시 요청
  function pollWait() { return document.hidden ? 0 : 7000; }
  function pollDelay() {
    if (document.hidden) return 5000;
    var r = S.room;
    if (!r) return 1000;
    if (r.status === 'end') return 1500;
    return 30;
  }
  function poll() {
    if (S.route.name !== 'room' || !S.roomId) return;
    if (isRt(S.roomId)) { S.pollT = 0; if (!RT.ws || RT.id !== S.roomId) rtJoin(S.roomId); return; }   // ⚡ 방: poll 없음 (끊겼으면 다시 연결 — 5초 점검·화면 복귀·비밀번호 입력 뒤)
    if (S.busy) return startPoll(150);
    if (S.polling) return;
    var id = S.roomId, mySeq = ++S.pollSeq;
    S.polling = true; S.pollStart = Date.now(); S.pollT = 0;
    var wait = pollWait();
    api('poll', { room: id, v: S.room && S.room.id === id ? S.room.v : 0, pw: S.roomPw, wait: wait }, wait + 9000).then(function (r) {
      if (mySeq !== S.pollSeq) return;            // 그 사이 새 poll 이 시작됨 (화면 복귀·재시도) → 이 답은 버림
      S.polling = false;
      netOk();
      if (S.roomId !== id) return startPoll(pollDelay());
      if (r.same) {
        if (S.room && r.on) {
          var ch = false;
          r.on.forEach(function (o, i) { if (S.room.seats[i] && S.room.seats[i].on !== o) { S.room.seats[i].on = o; ch = true; } });
          if (r.w && r.w.join('\n') !== (S.room.watchers || []).join('\n')) { arrivals(S.room, S.room.seats, r.w); S.room.watchers = r.w; ch = true; }   // 관전자는 방 버전과 따로 옴
          if (ch) render();
        }
      }
      else applyRoom(r);
      startPoll(pollDelay());
    }, function (e) {
      if (mySeq !== S.pollSeq) return;
      S.polling = false;
      if (S.roomId !== id) return;
      if (e.code === 'gone' || e.code === 'kicked') { toast(e.message, true); location.hash = '#/'; return; }
      if (e.code === 'pw') { watchRoom(id, true, !!S.roomPw); return; }   // 초대 링크로 비밀방을 열었을 때: 관전 비밀번호 (예전엔 바로 자리에 앉혔음)
      if (e.code === 'auth' || e.code === 'maint') return;
      if (!S.room) app.innerHTML = '<div class="boot"><div>' + esc(e.message) + '</div><button class="btn" onclick="location.reload()">다시 시도</button><a class="btn ghost" href="#/">로비로</a></div>';
      netFail();
      startPoll(Math.min(5000, 800 * S.netFails));   // 끊기면 금방 다시 (0.8초 → 최대 5초)
    });
  }
  // 연결 상태 표시: 연속으로 실패하면 화면 위에 '다시 연결하는 중…' 띠를 띄움
  function netFail() {
    S.netFails = (S.netFails || 0) + 1;
    if (S.netFails >= 2 && !$('#netbar')) { var d = document.createElement('div'); d.id = 'netbar'; d.className = 'netbar'; d.textContent = '서버와 다시 연결하는 중…'; document.body.appendChild(d); }
  }
  function netOk() { S.netFails = 0; var d = $('#netbar'); if (d) d.remove(); }
  // 화면이 멈춘 것 같을 때 대비: 20초 넘게 poll 이 돌지 않으면 강제로 다시 시작
  setInterval(function () {
    if (S.route.name !== 'room' || !S.roomId || document.hidden) return;
    if (!S.pollT && !S.polling && !S.busy) startPoll(0);
    else if (S.polling && Date.now() - (S.pollStart || 0) > 25000) { S.pollSeq++; S.polling = false; startPoll(0); }
  }, 5000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) rtCheck(); sendVis(document.hidden); if (!document.hidden && S.route.name === 'room') { S.pollSeq++; S.polling = false; startPoll(0); } });
  window.addEventListener('pagehide', function () { sendVis(true); });
  // 홈으로 나가거나 다른 앱으로 가면 서버에 알림 → 다른 사람에게 '📱 화면 나감', 방장이면 1분 뒤 다음 사람에게 방장이 넘어감 (실시간 서버 방만)
  function sendVis(hidden) {
    if (!hidden && S.roomId && navigator.serviceWorker) navigator.serviceWorker.getRegistration(BOARD).then(function (g) { return g && g.getNotifications({ tag: 'board-' + S.roomId }); }).then(function (l) { (l || []).forEach(function (n) { n.close(); }); }, function () {});   // 돌아오면 떠 있던 '내 차례' 알림을 지움 (알림은 보드게임에서 켬)
    if (S.route.name !== 'room' || !S.room || S.room.me < 0 || !RT.ok || RT.id !== S.roomId || !RT.ws || RT.ws.readyState !== 1) return;
    rtSend('vis', { room: S.roomId, h: hidden ? 1 : 0 }).then(function (r) { if (!hidden && r && r.id) applyRoom(r); }, function () {});
  }

  function act(k, extra, btn) {
    if (S.busy) return Promise.resolve();
    S.busy = true;
    if (btn) btn.disabled = true;
    var a = extra || {}; a.room = S.roomId; a.k = k;
    // 서버 답을 기다리지 않고 내 화면에 먼저 보여 줌 (답이 오면 서버 상태로 바뀜)
    var g = S.room && S.room.g;
    if (g && (k === 'play' || k === 'pass' || k === 'grand' || k === 'exch' || k === 'dragon')) {
      var top = g.trick.plays.length ? g.trick.plays[g.trick.plays.length - 1].c : null;
      S.optim = { k: k, cards: k === 'play' ? a.cards.slice() : k === 'exch' ? a.cards.slice() : [], c: k === 'play' ? TE.bestPlay(a.cards, top) : null };
      if (k === 'play') { sfx(comboSound(S.optim.c, TE.isBomb(S.optim.c))); say(comboVoice(S.optim.c)); }
      else if (k === 'pass') { sfx('pass'); say('패스'); }
      S.hintI = -1;
      render();
    }
    return api('act', a).then(function (r) { S.busy = false; S.optim = null; netOk(); applyRoom(r, false, true); }, function (e) {
      S.busy = false; S.optim = null; if (btn) btn.disabled = false;
      toast(e.net ? '전송이 안 됐어요. 다시 눌러 주세요' : e.message, true);
      render();
      S.pollSeq++; S.polling = false; startPoll(0);   // 실패하면 바로 서버 상태를 다시 받아 화면을 맞춤
    });
  }
  function roomCall(fn, a, btn) {
    if (btn) btn.disabled = true;
    a = a || {}; a.room = S.roomId;
    return api(fn, a).then(function (r) { if (r && r.id) applyRoom(r); else render(); return r; }, function (e) { if (btn) btn.disabled = false; toast(e.message, true); });
  }

  function team(s) { return s % 2; }
  function pos(s, me) { return (s - (me < 0 ? 0 : me) + 4) % 4; }
  function myView() { return S.room && S.room.me >= 0 ? S.room.me : -1; }
  function seatName(s) { var st = S.room.seats[s]; return st ? st.name : '?'; }
  // '📱 화면 나감 · 3분' (연결은 살아 있지만 홈으로·다른 앱으로 간 사람)
  function awayText(st) {
    if (!st || st.bot || !st.away || !st.on) return '';
    var m = Math.floor((Date.now() + (S.offset || 0) - st.away) / 60000);
    return '📱 화면 나감' + (m >= 1 ? ' · ' + m + '분' : '');
  }

  // 서버 상태가 새로 왔을 때: 효과(배너·소리) → 선택 정리 → 그리기
  // 누가 들어오면 소리: 사람이 새로 앉으면 '딩동', 관전자가 새로 오면 작은 소리 (자리만 바뀐 건 소리 없음 · 나 자신 제외)
  function arrivals(prev, seats, watchers) {
    var mine = S.user && S.user.name;
    function names(list) { return (list || []).filter(Boolean).map(function (x) { return typeof x === 'string' ? x : x.bot ? '' : x.name; }).filter(function (n) { return n && n !== mine; }); }
    var hadSeat = names(prev.seats), had = hadSeat.concat(names(prev.watchers));
    var sat = names(seats).filter(function (n) { return hadSeat.indexOf(n) < 0; });   // 관전하다 앉아도 '들어옴'
    var came = names(watchers).filter(function (n) { return had.indexOf(n) < 0; });
    if (sat.length) { sfx('join'); toast('🙋 ' + sat.join(', ') + '님이 들어왔어요'); }
    else if (came.length) { sfx('watch'); toast('👀 ' + came.join(', ') + '님이 관전 중이에요'); }
  }
  function applyRoom(r, fresh, mine) {
    var prev = S.room;
    // 예전 상태(낮은 버전)가 오면 한 번은 무시(요청 순서가 뒤바뀐 경우). 연속으로 오면 서버가 되돌아간 것이므로 서버 상태를 따름
    if (prev && prev.id === r.id && r.v < prev.v && !fresh) {
      S.lowV = (S.lowV || 0) + 1;
      if (S.lowV < 2) return;
      S.lastSeq = 0;
    }
    S.lowV = 0;
    if (prev && prev.id === r.id) arrivals(prev, r.seats, r.watchers);
    S.room = r; S.roomId = r.id;
    var g = r.g, me = r.me;
    if (g) {
      var key = r.matchId;
      if (S.seqMatch !== key) { S.seqMatch = key; S.lastSeq = fresh || !prev ? g.seq : 0; }
      var evs = g.log.filter(function (e) { return e.n > S.lastSeq; });
      // 3등이 마지막 패를 내고 라운드가 끝났으면: 그 패를 테이블에 잠깐 보여 준 뒤 결과 화면 (2026-11-23 제보)
      var endKey = key + ':' + g.round;
      S.holdMs = 0;
      // 내가 꼴찌(4등)일 때만 — 1·2등으로 나간 사람은 보여 줄 필요 없음 (2026-11-24 제보)
      if (S.lastSeq && me >= 0 && g.out.indexOf(me) < 0 && (g.phase === 'roundEnd' || g.phase === 'gameEnd') && S.resultShown !== endKey && evs.some(function (e) { return e.k === 'out' && e.place === 3; })) {
        for (var li = g.log.length - 1; li >= 0 && g.log[li].k !== 'play'; li--);
        if (li >= 0) { S.holdMs = END_HOLD_MS; S.endHold = { n: g.log[li].n, until: Date.now() + END_HOLD_MS }; setTimeout(render, END_HOLD_MS + 50); }
      }
      if (S.lastSeq) effects(evs, r, mine);
      S.lastSeq = g.seq;
      // 선택 정리
      var hand = g.hand || [];
      S.sel = S.sel.filter(function (c) { return hand.indexOf(c) >= 0; });
      if (g.phase !== 'exchange' || S.exRound !== g.round) { if (g.phase === 'exchange') S.exRound = g.round; S.exch = [null, null, null]; S.exSlot = 0; }
      S.exch = S.exch.map(function (c) { return c && hand.indexOf(c) >= 0 ? c : null; });
      // 라운드 결과 · 게임 끝
      if ((g.phase === 'roundEnd' || g.phase === 'gameEnd') && S.resultShown !== key + ':' + g.round) { S.resultShown = key + ':' + g.round; setTimeout(function () { showResult(); }, 700 + S.holdMs); }
      if (g.phase === 'grand' && S.modal && S.modal.result) closeModal();
      // 받은 카드 안내
      if (g.phase === 'play' && g.recv && me >= 0 && !g.played[me] && S.recvShown !== key + ':' + g.round) {
        S.recvShown = key + ':' + g.round;
        var from = {}, who = {}; g.recv.forEach(function (x) { from[pos(x.f, me)] = x.c; who[pos(x.f, me)] = seatName(x.f); });
        toast('받은 카드 — 파트너 ' + who[2] + ': ' + TE.cardLabel(from[2]) + ' · 왼쪽 ' + who[3] + ': ' + TE.cardLabel(from[3]) + ' · 오른쪽 ' + who[1] + ': ' + TE.cardLabel(from[1]));
      }
    } else {
      if (S.modal && S.modal.result) closeModal();
    }
    // 채팅
    var lastChat = r.chat.length ? r.chat[r.chat.length - 1].i : 0;
    if (S.lastChat && lastChat > S.lastChat) {
      var news = r.chat.filter(function (c) { return c.i > S.lastChat; });
      if (S.chatOpen) paintChat();
      else {
        news.forEach(function (c) { if (c.s !== -2 && c.n !== (S.user && S.user.name)) { S.unread++; toast('💬 ' + c.n + ': ' + c.m); sfx('chat'); } });
      }
    }
    S.lastChat = lastChat;
    render();
  }

  function effects(evs, r, mine) {
    var me = r.me, myTurnBefore = false, order = 0;
    S.flash = {};
    // 한 번에 라운드 끝까지 온 경우(내가 나간 뒤 봇끼리 마저 친 판 등): 그 사이 카드 소리·음성은 건너뛰고 결과만
    var endAt = -1;
    evs.forEach(function (e, i) { if (endAt < 0 && (e.k === 'round' || e.k === 'gameEnd')) endAt = i; });
    var holdAt = -1;   // 결과를 늦추는 판: 마지막 패를 낸 이벤트는 소리 · 움직임을 살림
    if (S.holdMs) evs.forEach(function (e, i) { if (e.k === 'play') holdAt = i; });
    if (endAt >= 0) hush();
    evs.forEach(function (e, i) {
      var at = order * 0.28, quiet = endAt >= 0 && i < endAt && i !== holdAt;
      if (quiet) {
        if (e.k === 'out') toast((e.place === 1 ? '🥇 ' : '') + seatName(e.s) + ' ' + e.place + '등으로 나감!');
        return;
      }
      if (e.k === 'play') {
        if (!(mine && e.s === me)) S.flash[e.s] = order++;
        if (e.bomb) { banner('💣 폭탄!', 'bomb'); S.shake = true; fx('haptic', 'bomb'); }
        if (!(mine && e.s === me)) { sfx(comboSound(e.c, e.bomb), at); say(comboVoice(e.c), at); }
      } else if (e.k === 'pass') { if (!(mine && e.s === me)) { S.flash[e.s] = order++; sfx('pass', at); say('패스', at); } }
      else if (e.k === 'tichu') { banner(seatName(e.s) + (e.kind === 2 ? ' 라지 티츄!' : ' 티츄!')); sfx('tichu', at); say(e.kind === 2 ? '라지 티츄' : '티츄', at); }
      else if (e.k === 'closing') { if (me >= 0 && myBombs().length) { sfx('turn', at); say('폭탄 기회', at); } }
      else if (e.k === 'trick' && me >= 0 && team(e.to) === team(me)) sfx('trickUs', at + 0.1);
      else if (e.k === 'out' && e.place === 1) sfx('out', at + 0.15);
      else if (e.k === 'round') { sfx(e.res && e.res.dbl ? 'onetwo' : 'round', at + 0.3 + S.holdMs / 1000); if (e.res && e.res.dbl) say('원투', at + 0.3); }
      else if (e.k === 'gameEnd') sfx(me < 0 || team(me) === e.winner ? 'win' : 'lose', at + 0.6 + S.holdMs / 1000);
      if (e.k === 'wish') toast('🐦 ' + seatName(e.s) + ': 참새 콜 [' + TE.rankLabel(e.r) + ']');
      else if (e.k === 'wishDone') toast('참새 콜 [' + TE.rankLabel(e.r) + '] 완료 (' + seatName(e.s) + ')');
      else if (e.k === 'out') toast((e.place === 1 ? '🥇 ' : '') + seatName(e.s) + ' ' + e.place + '등으로 나감!');
      else if (e.k === 'dog') toast('🐕 개 → ' + seatName(e.to) + ' 선');
      else if (e.k === 'trick' && e.to !== e.s) toast('🐉 용 트릭 → ' + seatName(e.to));
    });
    var g = r.g;
    var mine = g && me >= 0 && ((g.phase === 'play' && g.turn === me) || (g.phase === 'dragon' && g.dragon && g.dragon.seat === me));
    if (mine && evs.length && !evs.every(function (e) { return e.s === me; })) { sfx('turn', order * 0.28 + 0.15); setTimeout(function () { fx('haptic', 'turn'); }, (order * 0.28 + 0.15) * 1000); say(g.phase === 'dragon' ? '용 트릭 줄 사람을 고르세요' : '마이 턴', order * 0.28 + 0.15); S.hintI = -1; }
  }

  /* ----- 그리기 ----- */
  function render() {
    if (S.route.name !== 'room' || !S.room) return;
    if (window.JMB_PROMO) JMB_PROMO.hide();   // (1.29.1) 대기실 · 게임 · 관전 화면에서는 홍보를 숨김
    var r = S.room;
    document.body.classList.toggle('ingame', r.status !== 'wait');
    if (r.status === 'wait') renderWait(); else renderGame();
  }

  function renderWait() {
    var r = S.room, me = r.me, view = me < 0 ? 0 : me;
    var seats = [0, 1, 2, 3].map(function (s) {
      var st = r.seats[s], p = pos(s, view), t = team(s) ? 'B' : 'A';
      var inner;
      if (st) {
        var th = thumb(st);
        inner = '<div class="av ' + t + (th ? ' pxav' : '') + (st.on ? '' : ' off') + '" style="width:40px;height:40px;font-size:16px">' + (th || initial(st.name)) + (st.bot ? '<span class="bot">🤖</span>' : '') + '</div>' +
          '<div class="nm">' + (st.host ? '👑 ' : '') + esc(st.name) + '</div>' + (st.bot ? '' : '<div class="small">' + (lvTag(rankOf(st.name)) || '<span class="lv">🐣 Lv.1</span>') + '</div>') + (awayText(st) ? '<div class="small">' + awayText(st) + '</div>' : '') + '<div class="tm ' + (t === 'A' ? 'tA' : 'tB') + '">' + t + '팀' + (s === me ? ' · 나' : '') + '</div>';
        if (r.host && s !== me) inner += '<div class="acts"><button class="btn sm ghost" data-kick="' + s + '">' + (st.bot ? '봇 빼기' : '내보내기') + '</button></div>';
      } else {
        inner = '<div class="tm ' + (t === 'A' ? 'tA' : 'tB') + '">' + t + '팀 빈자리</div><div class="acts">' +
          '<button class="btn sm primary" data-sit="' + s + '">' + (me >= 0 ? '여기로 옮기기' : '여기 앉기') + '</button>' +
          (r.host ? '<button class="btn sm" data-bot="' + s + '">봇 넣기</button>' : '') + '</div>';
      }
      return '<div class="wseat p' + p + (s === me ? ' me' : '') + '">' + inner + '</div>';
    }).join('');
    var full = r.seats.every(Boolean);
    var h = '<div class="shell"><div class="hdr"><button class="iconbtn" id="wBack" aria-label="' + (fromBoard() ? '온라인 보드게임으로' : '로비') + '">' + ico('back') + '</button><div class="title" style="min-width:0"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + (r.opt.lock ? '🔒 ' : '') + esc(r.name) + '</span></div>' +
      '<button class="iconbtn" id="wPeople" aria-label="참가자·관전자">' + ico('people') + '</button>' +
      '<button class="iconbtn" id="wChat" aria-label="채팅">' + ico('chat') + (S.unread ? '<span class="badge-dot">' + S.unread + '</span>' : '') + '</button></div>' +
      '<div class="content wait-wrap">' +
      '<div class="wait-info"><span class="chip">' + (timeOf(r.opt) ? '⏱ ' + r.opt.time + '분 타임 어택' : '🎯 목표 ' + r.opt.target + '점') + '</span><span class="chip">⏱ ' + (r.opt.timer ? '턴 ' + r.opt.timer + '초' : '시간 제한 없음') + '</span><span class="chip">' + botLvLabel(botLvOf(r.opt)) + ' AI · ' + botDelayLabel(botDelayOf(r.opt)) + '</span>' + (r.opt.lock ? '<span class="chip">🔒 비밀방</span>' : '') + (r.opt.hide ? '<span class="chip">🙈 목록에 숨김</span>' : '') + (r.opt.peek ? '<span class="chip">👀 관전자 패 보기</span>' : '') + '</div>' +
      watchersHTML(r) + '<div class="idle-note" id="wIdle" hidden></div>' +
      '<div class="wait-table">' + seats + '<div class="wait-center"><b style="font-size:20px">' + r.seats.filter(Boolean).length + ' / 4</b><br>마주 앉은<br>두 사람이 한 팀</div></div>' +
      (r.host ? '<button class="btn primary block" id="wStart" ' + (full ? '' : 'disabled') + '>' + (full ? '게임 시작' : '네 자리가 차면 시작할 수 있어요') + '</button>' +
        '<div class="row" style="display:flex;gap:8px"><button class="btn block" id="wFill" ' + (full ? 'disabled' : '') + '>봇 채우기</button>' +
        '<button class="btn block" id="wShuffle" ' + (r.seats.filter(Boolean).length < 2 ? 'disabled' : '') + '>랜덤 팀</button><button class="btn block" id="wOpt">방 설정</button></div>'
        : me >= 0 ? '<div class="empty" style="padding:14px">방장(' + esc(r.hostName) + ')이 시작하기를 기다리는 중…</div>' : '<div class="empty" style="padding:14px">관전 중이에요. 빈자리를 눌러 앉을 수 있어요.</div>') +
      '<div style="display:flex;gap:8px"><button class="btn block" id="wInvite">초대 링크 복사</button>' + (me >= 0 ? '<button class="btn danger block" id="wLeave">나가기</button>' : '') + '</div>' +
      '<div class="sec-title">채팅</div>' + adHTML('ad-chat') + '<div class="chatlist" id="wChatList">' + chatItems(r.chat.slice(-8)) + '</div>' +
      '<form class="chatform" id="wChatForm"><input class="input" id="wMsg" aria-label="메시지" maxlength="100" placeholder="메시지" autocomplete="off"><button class="btn" type="submit">보내기</button></form>' +
      '</div></div>';
    var focused = document.activeElement && document.activeElement.id === 'wMsg', val = focused ? $('#wMsg').value : '';
    app.innerHTML = h;
    if (focused) { var mi = $('#wMsg'); mi.value = val; mi.focus(); }
    $('#wBack').onclick = toLobby;
    $('#wChat').onclick = openChat;
    $('#wPeople').onclick = openPeople;
    $('#wInvite').onclick = copyInvite;
    var wl = $('#wLeave'); if (wl) wl.onclick = leaveRoom;
    var ws = $('#wStart'); if (ws) ws.onclick = function () { roomCall('start', {}, ws); };
    var wf = $('#wFill'); if (wf) wf.onclick = function () { fillBots(wf); };
    var wo = $('#wOpt'); if (wo) wo.onclick = optSheet;
    var wsh = $('#wShuffle'); if (wsh) wsh.onclick = function () { roomCall('shuffle', {}, wsh); };
    bindKickWatchers(app);
    $$('[data-sit]').forEach(function (b) { b.onclick = function () { var s = +b.getAttribute('data-sit'); if (r.me >= 0) roomCall('seat', { seat: s }, b); else joinRoom(r.id, r.opt.lock, s); }; });
    $$('[data-bot]').forEach(function (b) { b.onclick = function () { roomCall('addBot', { seat: +b.getAttribute('data-bot') }, b); }; });
    $$('[data-kick]').forEach(function (b) { b.onclick = function () { kickSeat(+b.getAttribute('data-kick'), b); }; });
    $('#wChatForm').onsubmit = function (e) { e.preventDefault(); sendChat($('#wMsg')); };
    var cl = $('#wChatList'); cl.scrollTop = cl.scrollHeight;
    S.unread = 0;
  }
  // 관전자 목록 한 줄 (없으면 빈 문자열 · always: 메뉴처럼 없을 때도 '없음'으로 보여 줄 곳)
  function watchersHTML(r, always) {
    var w = r.watchers || [];
    if (!w.length && !always) return '';
    var list = !w.length ? '<span>없음</span>'
      : r.host ? w.map(function (n) { return '<button class="wkick" data-kickw="' + esc(n) + '" title="내보내기">' + esc(n) + ' ✕</button>'; }).join('')   // 방장: 눌러서 내보내기
      : '<span>' + w.map(esc).join(', ') + '</span>';
    return '<div class="watchers">👀 관전 ' + w.length + '명' + list + '</div>';
  }
  // 게임 중 봇 자리 이어받기 (관전자): 그 자리 손패로 바로 이어서 함. 이 판은 내 전적에 안 남음
  function takeSeat(s, btn, yes) {
    var st = S.room.seats[s];
    if (!st) return;
    if (!yes) return JMB_ASK(st.name + ' 자리를 이어받아 지금 게임에 참여할까요?\n이 판은 내 전적에 남지 않아요.', '참여', function () { takeSeat(s, btn, true); });
    if (btn) btn.disabled = true;
    api('takeover', { room: S.roomId, seat: s, pw: S.roomPw || '' }).then(function (r) {
      S.sel = []; applyRoom(r, true); toast('이어서 해요! 내 손패를 확인하세요'); sfx('turn');
    }, function (e) {
      if (btn) btn.disabled = false;
      if (e.code === 'pw') return watchRoom(S.roomId, true, true);
      toast(e.message, true);
    });
  }
  // 👥 참가자 · 관전자 한눈에: 팀별 자리(방장·나·봇·접속 상태) + 관전자(방장은 눌러서 내보내기)
  function openPeople() {
    var r = S.room; if (!r) return;
    var w = r.watchers || [];
    function seatRow(s) {
      var st = r.seats[s];
      if (!st) return '<div class="prow empty">빈자리</div>';
      var state = st.bot ? '🤖 봇' : !st.on ? '⚪ 연결 끊김' : awayText(st) || (st.afk ? '💤 자리 비움' : '🟢 접속 중');
      return '<div class="prow"><b>' + (st.host ? '👑 ' : '') + esc(st.name) + (s === r.me ? ' (나)' : '') + '</b><span>' + state + '</span></div>';
    }
    openModal('<h2>👥 참가자 · 관전자<button class="x" data-x aria-label="닫기">✕</button></h2>' +
      '<div class="sec-title">참가자 ' + r.seats.filter(Boolean).length + '/4</div>' +
      '<div class="pteam"><div class="tm tA">A팀</div>' + seatRow(0) + seatRow(2) + '</div>' +
      '<div class="pteam"><div class="tm tB">B팀</div>' + seatRow(1) + seatRow(3) + '</div>' +
      '<div class="sec-title">관전자 ' + w.length + '명' + (r.host && w.length ? ' <small>· 이름을 누르면 내보내기</small>' : '') + '</div>' +
      watchersHTML(r, true).replace(/^<div class="watchers">👀 관전 \d+명/, '<div class="watchers">'));
    bindKickWatchers(modalEl);
  }
  // 내보내기 (방장): 다시 못 들어온다는 걸 확인받고 보냄. 게임 중인 사람은 봇이 이어서 함
  function kickSeat(s, btn) {
    var st = S.room.seats[s];
    if (!st) return;
    if (st.bot) return roomCall('kick', { seat: s }, btn);
    JMB_ASK(st.name + '님을 내보낼까요?\n이 방에는 다시 들어올 수 없어요.' + (S.room.status === 'play' ? '\n남은 게임은 봇이 이어서 해요.' : ''), '내보내기', function () {
      var c = S.room && S.room.seats[s]; if (!c || c.name !== st.name) return toast('그사이 자리가 바뀌었어요. 다시 확인해 주세요', true);   // 묻는 동안 다른 사람이 앉았으면 엉뚱한 사람을 내보내지 않게
      roomCall('kick', { seat: s }, btn);
    }, 1);
  }
  function bindKickWatchers(root) {
    $$('[data-kickw]', root).forEach(function (b) {
      b.onclick = function () {
        var n = b.getAttribute('data-kickw');
        JMB_ASK(n + '님을 관전에서 내보낼까요?\n이 방에는 다시 들어올 수 없어요.', '내보내기', function () { roomCall('kick', { watcher: n }, b); }, 1);
      };
    });
  }
  function fillBots(btn) {
    btn.disabled = true;
    var empty = [0, 1, 2, 3].filter(function (s) { return !S.room.seats[s]; });
    (function next() { var s = empty.shift(); if (s === undefined) return; roomCall('addBot', { seat: s }).then(next); })();
  }
  function optSheet() {
    var r = S.room;
    openModal('<h2>방 설정<button class="x" data-x aria-label="닫기">✕</button></h2>' + roomOptForm({ name: r.name, target: r.opt.target, time: timeOf(r.opt), timer: r.opt.timer, botDelay: botDelayOf(r.opt), botLv: botLvOf(r.opt), peek: r.opt.peek, pub: r.opt.pub, hide: r.opt.hide, pw: '' }) +
      '<div class="small">비밀번호 칸을 비우면 공개방이 돼요.</div><button class="btn primary block" id="oGo">저장</button>');
    bindSeg(modalEl); bindTarget(modalEl);
    $('#oGo').onclick = function () { var pk = segVal(modalEl, 'peek'), pb = segVal(modalEl, 'pub'); roomCall('opt', { name: $('#oName').value, target: targetVal(modalEl), time: CFG.rt ? +segVal(modalEl, 'time') || 0 : undefined, timer: +segVal(modalEl, 'timer'), botDelay: botDelayVal(modalEl), botLv: botLvVal(modalEl), peek: pk == null ? undefined : +pk, pub: pb == null ? undefined : +pb, hide: +segVal(modalEl, 'hide') || 0, pw: $('#oPw').value }, $('#oGo')).then(closeModal); };
  }
  function copyInvite() {
    // ?reset: 잠만보 앱의 예전 서비스 워커(v2.2)가 남은 기기에서도 티츄 페이지가 바로 열리게 (티츄는 이 값을 쓰지 않고 지움)
    var url = location.origin + location.pathname + '?reset#/room/' + S.room.id;
    var txt = '[잠만보 티츄] ' + S.room.name + ' 방에서 같이 해요! ' + url;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('초대 링크를 복사했어요. 단톡방에 붙여 넣어 주세요'); }, function () { JMB_ASK('초대 링크를 복사해서 보내 주세요', '', null, 0, txt); });
  }
  function leaveRoom(yes) {
    var playing = S.room.status === 'play' && S.room.me >= 0;
    if (playing && yes !== true) return JMB_ASK('게임 중에 나갈까요?\n봇이 대신하고, 이번 판은 전적에 남지 않아요.', '나가기', function () { leaveRoom(true); }, 1);
    api('leave', { room: S.roomId }).then(toLobby, function (e) { toast(e.message, true); });
  }

  /* ----- 채팅 ----- */
  function chatItems(list) {
    return list.map(function (c) {
      if (c.s === -2) return '<div class="m sys">' + esc(c.m) + '</div>';
      var cls = c.s >= 0 ? (team(c.s) ? 'tB' : 'tA') : '';
      return '<div class="m' + (c.pending ? ' pending' : '') + '"><b class="' + cls + '">' + esc(c.n) + '</b>' + esc(c.m) + '</div>';
    }).join('') || '<div class="m sys">아직 메시지가 없어요</div>';
  }
  /* ----- 대회 광고 (티츄 설정 '광고' · '광고링크' · '광고마감' — 운영진이 로비의 📣 버튼으로 바꿈) ----- */
  function kstToday() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
  function adNow() { var a = S.ad; return a && a.t && !(a.until && a.until < kstToday()) ? a : null; }   // 마감 지나면 바로 숨김 (서버 반영 전에도)
  function adHTML(cls) {
    var a = adNow(); if (!a) return '';
    var body = '<span class="ad-ic" aria-hidden="true">📣</span><span class="ad-t">' + esc(a.t) + '</span>' + (a.url ? '<span class="ad-go">자세히 ›</span>' : '');
    return /^https:\/\//.test(a.url || '') ? '<a class="ad ' + cls + '" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">' + body + '</a>'
      : '<div class="ad ' + cls + '">' + body + '</div>';
  }
  function openAdEditor() {
    var a = S.ad || {};
    openModal('<h2>📣 대회 광고<button class="x" data-x aria-label="닫기">✕</button></h2>' +
      '<p class="small" style="margin-top:0">로비 · 채팅창 맨 위 · 라운드 결과에 보여요. 다른 사람 화면에는 <b>최대 5분 뒤</b>에 바뀌어요.</p>' +
      '<label class="small" for="adT">문구 (80자까지)</label><input class="input" id="adT" maxlength="80" placeholder="예) 🏆 11/15(토) 잠만보 티츄 대회! 참가 신청 받아요" value="' + esc(a.t || '') + '">' +
      '<label class="small" for="adU" style="display:block;margin-top:10px">링크 (선택 · https:// 로 시작)</label><input class="input" id="adU" maxlength="300" inputmode="url" placeholder="https://open.kakao.com/…" value="' + esc(a.url || '') + '">' +
      '<label class="small" for="adD" style="display:block;margin-top:10px">마감일 (선택 · 지나면 저절로 숨겨져요)</label><input class="input" id="adD" type="date" value="' + esc(a.until || '') + '">' +
      '<div class="small" style="margin-top:12px">미리보기</div><div id="adPrev"></div><div class="err" id="adErr"></div>' +
      '<div style="display:flex;gap:8px;margin-top:12px">' + (a.t ? '<button class="btn danger block" id="adOff">광고 끄기</button>' : '') + '<button class="btn primary block" id="adSave">저장</button></div>');
    var val = function () { return { t: $('#adT').value.trim(), url: $('#adU').value.trim(), until: $('#adD').value }; };
    var prev = function () { var v = val(), keep = S.ad; S.ad = v.t ? v : null; $('#adPrev').innerHTML = adHTML('ad-lobby') || '<div class="small" style="opacity:.7">(문구가 없거나 마감일이 지났어요)</div>'; S.ad = keep; };
    ['#adT', '#adU', '#adD'].forEach(function (id) { $(id).oninput = prev; });
    prev();
    var save = function (v, btn) {
      if (v.url && !/^https:\/\//.test(v.url)) { $('#adErr').textContent = '링크는 https:// 로 시작해야 해요'; return; }
      btn.disabled = true;
      api('setAd', v).then(function (r) { S.ad = r.ad || null; closeModal(); toast(v.t ? '광고를 저장했어요 (다른 사람에게는 최대 5분 뒤)' : '광고를 껐어요'); if (S.route.name === 'lobby') renderLobby(); },
        function (e) { btn.disabled = false; var er = $('#adErr'); if (er) er.textContent = e.message; else toast(e.message, true); });   // 그 사이 창을 닫았으면 알림으로
    };
    $('#adSave').onclick = function () { save(val(), this); };
    var off = $('#adOff'); if (off) off.onclick = function () { JMB_ASK('광고를 끌까요?', '끄기', function () { save({ t: '', url: '', until: '' }, off); }); };
  }
  var QUICK = ['좋아요 👍', '나이스! 👏', '미안해요 🙏', 'ㅋㅋㅋ', '티츄 화이팅!', '폭탄 조심 💣', '잠깐만요', '한 판 더?'];
  function openChat() {
    S.chatOpen = true; S.unread = 0;
    openModal('<h2>채팅<button class="x" data-x aria-label="닫기">✕</button></h2>' + adHTML('ad-chat') + '<div class="chatlist" id="cl"></div>' +
      '<div class="quick">' + QUICK.map(function (q) { return '<button data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>' +
      '<form class="chatform" id="cf"><input class="input" id="cm" aria-label="메시지" maxlength="100" placeholder="메시지" autocomplete="off"><button class="btn primary" type="submit">보내기</button></form>',
      function () { S.chatOpen = false; render(); });
    paintChat();
    $$('[data-q]', modalEl).forEach(function (b) { b.onclick = function () { sendChat(null, b.getAttribute('data-q')); }; });
    $('#cf').onsubmit = function (e) { e.preventDefault(); sendChat($('#cm')); };
  }
  function paintChat() { var cl = $('#cl'); if (!cl || !S.room) return; cl.innerHTML = chatItems(S.room.chat); cl.scrollTop = cl.scrollHeight; }
  function sendChat(input, text) {
    var m = text || (input && input.value.trim());
    if (!m) return;
    if (input) input.value = '';
    // [속도] 내 메시지는 서버 답을 기다리지 않고 바로 보여 줌 (흐리게) → 답이 오면 서버 목록으로 바뀜
    var r0 = S.room, tmp = r0 ? { s: r0.me, n: S.user && S.user.name, m: m, i: 0, pending: 1 } : null;
    if (tmp) { r0.chat = (r0.chat || []).concat([tmp]); if (S.chatOpen) paintChat(); render(); }
    api('chat', { room: S.roomId, m: m }).then(function (r) { applyRoom(r); }, function (e) {
      if (tmp && S.room) { S.room.chat = S.room.chat.filter(function (c) { return c !== tmp; }); if (S.chatOpen) paintChat(); render(); }
      toast(e.message, true);
    });
  }

  /* ----- 게임 화면 ----- */
  function fakeG(g, me) {   // 엔진 함수용: 내 손패만 들어 있는 상태
    var hands = [[], [], [], []]; if (me >= 0) hands[me] = g.hand || [];
    return { hands: hands, trick: g.trick, wish: g.wish };
  }
  function pendingSeats(g) {
    var p = [];
    if (!g) return p;
    if (g.phase === 'grand') { for (var i = 0; i < 4; i++) if (g.grand[i] === null) p.push(i); }
    else if (g.phase === 'exchange') { for (i = 0; i < 4; i++) if (!g.exDone[i]) p.push(i); }
    else if (g.phase === 'play') p.push(g.turn);
    else if (g.phase === 'dragon' && g.dragon) p.push(g.dragon.seat);
    return p;
  }
  // 개로 선을 받은 사람 (그 사람이 낼 때까지). 아니면 -1
  function dogLead(g) {
    if (!g || g.phase !== 'play' || g.trick.plays.length) return -1;
    for (var i = g.log.length - 1; i >= 0; i--) {
      var e = g.log[i];
      if (e.k === 'dog') return e.to === g.turn ? e.to : -1;
      if (e.k === 'play' || e.k === 'trick') return -1;
    }
    return -1;
  }
  // 현재 트릭에서 각 자리의 마지막 행동 (낸 카드 / 패스)
  function trickState(g) {
    var st = {}, start = 0;
    for (var i = g.log.length - 1; i >= 0; i--) { var k = g.log[i].k; if (k === 'trick' || k === 'dog' || k === 'exchDone' || k === 'deal' || k === 'round') { start = i + 1; break; } }
    var played = {};
    for (i = start; i < g.log.length; i++) {
      var e = g.log[i];
      if (e.k === 'play') { played[e.s] = { play: e.c }; st[e.s] = played[e.s]; for (var k in st) if (st[k].pass) delete st[k]; }   // 새 카드가 나오면 그 전 패스는 지움
      else if (e.k === 'pass') st[e.s] = { pass: 1 };
    }
    // 로그가 잘렸을 때 대비: 트릭 기록으로 보충
    g.trick.plays.forEach(function (p) { if (!st[p.s]) st[p.s] = { play: p.c }; });
    // 패스했던 사람: 앞서 낸 카드가 있으면 그 카드를 계속 보여 줌. 지금 차례인 사람의 패스는 지움
    for (var s2 = 0; s2 < 4; s2++) {
      if (st[s2] && st[s2].pass && (g.phase !== 'play' || g.turn === s2)) delete st[s2];
      if (!st[s2] && played[s2]) st[s2] = played[s2];
    }
    return st;
  }

  // 관전자가 보는 자리 (누구 시점) — 방이 바뀌면 처음 자리로
  function watchSeat(r) { return S.wvRoom === r.id ? S.wv : 0; }
  function setWatchSeat(s) { S.wv = s; S.wvRoom = S.room.id; render(); if (S.peekOpen) renderPeekAll(); }
  // 3등이 나가 라운드가 끝난 직후 잠깐(END_HOLD_MS): 마지막 트릭을 끝나기 직전 모습(phase play)으로 되돌려 테이블에 보여 줌
  var END_HOLD_MS = 2500;
  function holdView(g, n) {
    var v = {}, k;
    for (k in g) v[k] = g[k];
    v.log = g.log.filter(function (e) { return e.n <= n; });
    var start = 0, plays = [];
    for (var i = v.log.length - 1; i >= 0; i--) { k = v.log[i].k; if (k === 'trick' || k === 'dog' || k === 'exchDone' || k === 'deal' || k === 'round') { start = i + 1; break; } }
    for (i = start; i < v.log.length; i++) if (v.log[i].k === 'play') plays.push({ s: v.log[i].s, c: v.log[i].c });
    v.phase = 'play'; v.turn = -1;
    v.trick = { plays: plays, last: plays.length ? plays[plays.length - 1].s : -1, passes: 0 };
    return v;
  }
  function renderGame() {
    var r = S.room, g = r.g, me = r.me, view = me < 0 ? watchSeat(r) : me;
    if (!g) return;
    var held = S.endHold && S.endHold.until > Date.now() && (g.phase === 'roundEnd' || g.phase === 'gameEnd');
    var gt = held ? holdView(g, S.endHold.n) : g;   // 테이블(낸 카드 칸)만 이 모습으로 그림
    var pend = pendingSeats(g), myTeam = team(view);
    var top = gt.trick.plays.length ? gt.trick.plays[gt.trick.plays.length - 1] : null;
    var ts = trickState(gt), op = S.optim, closing = isClosing(g);
    if (op && me >= 0 && op.k === 'play' && op.c) { ts[me] = { play: op.c }; S.flash[me] = 0; top = { s: me, c: op.c }; }
    if (op && me >= 0 && op.k === 'pass') { ts[me] = { pass: 1 }; S.flash[me] = 0; }
    var myTurn = me >= 0 && g.phase === 'play' && g.turn === me;
    var scoreUs = g.scores[myTeam], scoreThem = g.scores[1 - myTeam];
    // 이번 라운드에 먹었지만 아직 점수로 환산 안 된 카드점수 (서버 v1.17.8+ 가 g.ptsLive 로 알려 줌)
    var live = !!g.ptsLive && (g.phase === 'play' || g.phase === 'dragon'), rp = g.pts || [0, 0, 0, 0];
    var usS = [view, (view + 2) % 4], thS = [(view + 1) % 4, (view + 3) % 4];
    var nmP = function (x) { return live ? seatName(x).slice(0, 3) + ' ' + rp[x] : seatName(x); };   // 점수를 붙일 땐 이름을 3글자까지만 (줄이 좁아 파트너 점수가 잘리지 않게)
    var nmUs = usS.map(nmP).join('·'), nmThem = thS.map(nmP).join('·');
    var rpUs = live ? '<i class="rp" title="이번 라운드에 먹었지만 아직 점수로 환산 안 된 카드점수">' + plusN(rp[usS[0]] + rp[usS[1]]) + '</i>' : '', rpThem = live ? '<i class="rp" title="이번 라운드에 먹었지만 아직 점수로 환산 안 된 카드점수">' + plusN(rp[thS[0]] + rp[thS[1]]) + '</i>' : '';

    var h = '<div class="game">';
    // 상단: 점수
    h += '<div class="gbar"><button class="iconbtn" id="gMenu" aria-label="메뉴">' + ico('menu') + '</button>' +
      '<div class="score"><div class="tm ' + (myTeam ? 'tB' : 'tA') + (live ? ' live' : '') + '"><span>' + scoreUs + rpUs + '</span><small>' + (me >= 0 && !live ? '우리 · ' : '') + esc(nmUs) + '</small></div>' +
      '<div class="vs">' + g.round + 'R<small>' + (timeOf(r.opt) ? '<span id="gClock" title="타임 어택 남은 시간">⏱ ' + clockText(r) + '</span>' : '/' + g.target) + '</small></div>' +
      '<div class="tm ' + (myTeam ? 'tA' : 'tB') + (live ? ' live' : '') + '"><span>' + scoreThem + rpThem + '</span><small>' + (me >= 0 && !live ? '상대 · ' : '') + esc(nmThem) + '</small></div></div>' +
      '<button class="iconbtn" id="gSheet" aria-label="점수표">' + ico('sheet') + '</button>' +
      '<button class="iconbtn" id="gPeople" aria-label="참가자·관전자">' + ico('people') + ((r.watchers || []).length ? '<span class="cnt">' + r.watchers.length + '</span>' : '') + '</button>' +
      '<button class="iconbtn" id="gChat" aria-label="채팅">' + ico('chat') + (S.unread ? '<span class="badge-dot">' + S.unread + '</span>' : '') + '</button></div>';

    // 테이블
    h += '<div class="felt">';
    S.topSeat = top && (gt.phase === 'play' || gt.phase === 'dragon') ? top.s : -1;
    var fronts = ['', '', '', ''], fp = floorPts(gt, op, me);
    for (var s = 0; s < 4; s++) {
      var p = pos(s, view), st = r.seats[s];
      if (p !== 0) h += seatHTML(g, s, p, st, pend);
      fronts[p] = frontHTML(gt, s, p, ts[s], top && top.s === s, pend.indexOf(s) >= 0 && !closing && (g.phase === 'play' || g.phase === 'dragon') && !(op && s === me), fp.by[s]);
    }
    // 낸 카드 판: 위(맞은편) · 왼쪽 · 오른쪽 · 가운데 안내 · 아래(나) — 네 사람 카드가 서로 겹치지 않게 칸을 나눔
    h += '<div class="board">' + fronts[2] + fronts[3] + fronts[1] + '<div class="center">' + centerHTML(g, me, pend, fp) + '</div>' + fronts[0] + '</div>';
    h += panelHTML(g, me);
    h += '</div>';

    // 내 영역
    if (me >= 0) {
      var mst = r.seats[me];
      if (mst && mst.afk) h += '<div class="afkbar">자리 비움 · 자동 진행 중 <button class="btn sm primary" id="gBack">돌아왔어요</button></div>';
      h += '<div class="timerbar"><i id="myTimer" style="width:0"></i></div>';
      h += myBarHTML(g, me, pend, myTurn, top);
      h += '<div class="handwrap"><div id="recvBar"></div><div class="hand" id="hand"></div></div>';
    } else {
      // 관전: 누구 시점으로 볼지 고르는 큰 버튼 4개 (테이블 자리를 눌러도 됨) + 패 보기 방이면 그 사람 패 + 봇 자리 이어받기
      var takes = r.status === 'play' && !r.solo && !r.opt.peek ? r.seats.map(function (st, s) {
        return st && st.bot ? '<button class="btn sm primary" data-take="' + s + '">' + esc(st.name) + ' 자리 이어받기 (' + (team(s) ? 'B' : 'A') + '팀)</button>' : '';
      }).join('') : '';
      var peek = peekHands(r);
      h += '<div class="spect' + (peek ? ' peeking' : '') + '">' + watchPicker(g, r, view, pend) +
        (peek ? '<div class="handwrap peek"><div class="hand" id="peekHand"></div></div>' : '') +
        '<div class="sline">👀 관전 중 · ' + esc(r.name) + (r.status === 'play' ? '' : ' (게임 끝)') +
          (peek ? ' <button class="btn sm" id="gPeekAll">4명 한눈에</button>' : r.opt.peek ? '' : ' <span class="small">· 자리를 누르면 그 사람 시점</span>') + '</div>' +
        watchersHTML(r) + (takes ? '<div class="takes">' + takes + '</div>' : '') + '</div>';
    }
    h += '</div>';
    app.innerHTML = h;
    if (S.shake) { S.shake = false; $('.felt').classList.add('shake'); }
    S.flash = {};
    bindGame();
    layoutHand();
    layoutPeek(view);
    if (S.peekOpen) renderPeekAll();
    fitFronts();
    updateSelInfo();
    tickTimers();
  }

  /* ----- 관전자 패 보기 (방 옵션 peek) ----- */
  // 보이는 손패: 패 보기 방이면 서버가 관전자에게만 보낸 r.peek, 라운드가 끝나면 모두에게 공개되는 g.hands
  function peekHands(r) { return r.peek || (r.g && r.g.hands) || null; }
  function seatSum(g, s) {
    if (g.phase === 'roundEnd' || g.phase === 'gameEnd') return '';
    var place = g.out.indexOf(s);
    return (place >= 0 ? (place + 1) + '등' : g.counts[s] + '장') + (g.tichu[s] ? (g.tichu[s] === 2 ? ' · 라지' : ' · 티츄') : '');
  }
  // 누구 시점: 팀 색 · 이름 · 남은 장수 · 티츄, 지금 차례면 금색 점
  function watchPicker(g, r, view, pend) {
    var live = g.phase === 'play' || g.phase === 'dragon';
    return '<div class="wv" role="radiogroup" aria-label="누구 시점으로 볼까요">' + [0, 1, 2, 3].map(function (s) {
      var st = r.seats[s], t = team(s) ? 'B' : 'A', on = s === view, turn = live && pend.indexOf(s) >= 0;
      // 팀은 이름 색으로 (좁은 휴대폰에서 둘째 줄이 잘리지 않게 장수 · 티츄 · 상태만)
      var flag = st && !st.bot && !st.on ? '끊김' : awayText(st) ? '📱' : '', sum = seatSum(g, s) || t + '팀';
      return '<button type="button" role="radio" aria-checked="' + on + '" aria-label="' + esc((st ? st.name : '?') + ' (' + t + '팀) ' + sum + (flag ? ' ' + (flag === '📱' ? '화면 나감' : flag) : '')) + '" class="' + (on ? 'on ' : '') + (turn ? 'turn' : '') + '" data-wv="' + s + '">' +
        '<b class="t' + t + '">' + (st && st.bot ? '🤖 ' : '') + esc(st ? st.name : '?') + '</b><small>' + sum + (flag ? ' · ' + flag : '') + '</small></button>';
    }).join('') + '</div>';
  }
  // 고른 사람 패 (선수 손패와 같은 크기, 누를 수 없음)
  function layoutPeek(view) {
    var el = $('#peekHand'); if (!el || !S.room) return;
    var hands = peekHands(S.room), hand = hands ? hands[view] || [] : [];
    var wrap = el.parentNode, cs = getComputedStyle(wrap), W = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2, n = hand.length;
    var cw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cw')) || 46;
    var step = n > 1 ? Math.min(cw + 4, (W - cw) / (n - 1)) : 0;
    el.style.width = (cw + step * Math.max(0, n - 1)) + 'px';
    el.setAttribute('aria-label', seatName(view) + '의 패 ' + n + '장');
    el.innerHTML = hand.map(function (c, i) { return cardHTML(c, 'ro').replace('class="card', 'style="left:' + (i * step).toFixed(1) + 'px" class="card'); }).join('') ||
      '<div class="small" style="text-align:center;padding-top:26px">' + esc(seatName(view)) + ' — 패를 다 냈어요</div>';
  }
  // 4명 한눈에 (작은 카드) — 줄을 누르면 그 사람 시점으로
  function openPeekAll() {
    S.peekOpen = true;
    openModal('<h2>🃏 4명 패 한눈에<button class="x" data-x aria-label="닫기">✕</button></h2><div class="pv" id="pvList"></div><div class="small" style="margin-top:8px">줄을 누르면 그 사람 시점으로 바뀌어요</div>');
    renderPeekAll();
  }
  function renderPeekAll() {
    var box = $('#pvList'); if (!box) { S.peekOpen = false; return; }
    var r = S.room, g = r && r.g, hands = r && peekHands(r);
    if (!g || !hands) { closeModal(); S.peekOpen = false; return; }
    var cur = watchSeat(r), order = [cur, (cur + 1) % 4, (cur + 2) % 4, (cur + 3) % 4];
    box.innerHTML = order.map(function (s) {
      var st = r.seats[s], t = team(s) ? 'B' : 'A', h = hands[s] || [];
      return '<button type="button" class="pv-row' + (s === cur ? ' on' : '') + '" data-pv="' + s + '"><div class="pv-h"><b class="t' + t + '">' + esc(st ? st.name : '?') + '</b><small>' + t + '팀' + (seatSum(g, s) ? ' · ' + seatSum(g, s) : ' · ' + h.length + '장') + '</small></div>' +
        (h.length ? cardsHTML(h, 'sm') : '<div class="small">다 냈어요</div>') + '</button>';
    }).join('');
    $$('[data-pv]', box).forEach(function (b) { b.onclick = function () { closeModal(); S.peekOpen = false; setWatchSeat(+b.getAttribute('data-pv')); }; });
  }

  function seatHTML(g, s, p, st, pend) {
    var t = team(s) ? 'B' : 'A', isPend = pend.indexOf(s) >= 0, place = g.out.indexOf(s);
    var tags = '';
    if (g.phase !== 'roundEnd' && g.phase !== 'gameEnd') tags += place >= 0 ? '<span class="tag place">' + (place + 1) + '등</span>' : '<span class="tag cnt">' + g.counts[s] + '장</span>';
    if (g.tichu[s]) tags += '<span class="tag ' + (g.tichu[s] === 2 ? 'gt">라지' : 'ti">티츄') + '</span>';
    if (g.phase === 'grand' && g.grand[s] === false) tags += '<span class="tag">패스</span>';
    if (st && st.afk) tags += '<span class="tag afk">자동</span>';
    if (st && !st.on) tags += '<span class="tag afk">끊김</span>';
    else if (awayText(st)) tags += '<span class="tag afk">📱 나감</span>';
    if (s === S.topSeat) tags = '<span class="tag lead">👑 최고</span>' + tags;
    if (s === dogLead(g)) tags = '<span class="tag dog">🐕 개로 턴</span>' + tags;
    return '<div class="seat p' + p + (s === S.topSeat ? ' lead' : '') + (isPend && (g.phase === 'play' || g.phase === 'dragon') ? ' turn' : '') + '" data-seat="' + s + '"><div class="av ' + t + (thumb(st) ? ' pxav' : '') + (isPend ? ' turn' : '') + (st && !st.on ? ' off' : '') + '">' + (thumb(st) || initial(st ? st.name : '?')) +
      (isPend ? ringSVG() : '') + (st && st.bot ? '<span class="bot">🤖</span>' : '') + '</div>' +
      '<div class="nm ' + (t === 'A' ? 'tA' : 'tB') + '">' + esc(st ? st.name : '') + '</div><div class="info">' + tags + '</div></div>';
  }
  function ringSVG() { return '<svg class="ring" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" stroke-dasharray="113.1" stroke-dashoffset="0" data-ring="1"/></svg>'; }
  // 현재 트릭 바닥의 카드 점수 (공개된 카드라 합계는 숨길 게 없음). 자리별 = 그 사람이 이 트릭에 낸 카드 점수 전부
  function floorPts(g, op, me) {
    var by = [0, 0, 0, 0], tot = 0;
    g.trick.plays.forEach(function (p) { var v = TE.sumPoints(p.c.c); by[p.s] += v; tot += v; });
    if (op && op.k === 'play' && op.c && me >= 0) { var v2 = TE.sumPoints(op.c.c); by[me] += v2; tot += v2; }
    return { by: by, tot: tot };
  }
  function plusN(n) { return n >= 0 ? '+' + n : String(n); }
  function ptsFmt(n) { return (n > 0 ? '+' : '') + n + '점'; }
  // 바닥(낸 카드 칸). isTurn = 지금 이 사람 차례 → 금색 테두리 + '차례' 표시. pts = 이 자리가 이 트릭에 낸 카드 점수
  function frontHTML(g, s, p, st, isTop, isTurn, pts) {
    var mine = p === 0 && myView() >= 0;   // 관전자에게 아래 자리는 '나'가 아님
    var who = mine ? '나' : esc(seatName(s)), tc = team(s) ? 'B' : 'A', tn = isTurn ? ' turn' : '';
    var turnLbl = isTurn ? '<span class="turnlbl">' + (g.phase === 'dragon' ? '🐉 ' : '⏳ ') + (mine ? '내 차례' : who + ' 차례') + '</span>' : '';
    if (g.phase !== 'play' && g.phase !== 'dragon') return '<div class="front p' + p + ' none"></div>';
    if (!st) return isTurn ? '<div class="front p' + p + ' t' + tc + ' wait' + tn + '">' + turnLbl + '</div>' : '<div class="front p' + p + ' none"></div>';
    var fl = S.flash[s] !== undefined ? ' flash' : '', delay = fl ? ' style="animation-delay:' + (S.flash[s] * 0.28) + 's;--d:' + (S.flash[s] * 0.28) + 's"' : '';
    if (st.pass) return '<div class="front pass p' + p + fl + tn + '"' + delay + '><span class="lbl">' + who + ' · 패스</span>' + turnLbl + '</div>';
    var size = 'md';   // 크기는 같게, 칸이 좁으면 fitFronts 가 겹침만 늘림
    // 방금 낸 카드: 한 장씩 그 사람 자리 쪽에서 날아옴 (CSS .fly — --i 순서, 폭탄은 .bomb 쾅)
    var cards = fl ? '<div class="cards ' + size + '">' + st.play.c.map(function (c, i) { return cardHTML(c, '', size).replace('class="card', 'style="--i:' + i + '" class="card'); }).join('') + '</div>' : cardsHTML(st.play.c, size);
    if (fl) fl += ' fly' + (S.shake && isTop ? ' bomb' : '');
    return '<div class="front p' + p + ' t' + tc + (isTop ? ' top' : ' old') + fl + tn + '"' + delay + '>' + cards + '<span class="lbl">' + (isTop ? '👑 ' : '') + who + ' · ' + esc(TE.comboName(st.play)) + '</span>' + (pts ? '<span class="fpts' + (pts < 0 ? ' neg' : '') + '">' + ptsFmt(pts) + '</span>' : '') + turnLbl + '</div>';
  }
  function centerHTML(g, me, pend, fp) {
    var h = '', msg = '', isMe = false;
    if (g.phase === 'grand') msg = '라지 티츄 결정 중 · ' + g.grand.filter(function (x) { return x !== null; }).length + '/4';
    else if (g.phase === 'exchange') msg = '카드 교환 중 · ' + g.exDone.filter(Boolean).length + '/4';
    else if (g.phase === 'play' && isClosing(g)) {
      var tw = g.trick.plays[g.trick.plays.length - 1].s;
      msg = '모두 패스 · ' + (tw === me ? '내가' : seatName(tw)) + ' 가져가는 중' + (myBombs().length ? ' · 💣 지금 폭탄 가능!' : '');
    }
    else if (g.phase === 'play') {
      isMe = g.turn === me;
      msg = isMe ? (g.trick.plays.length ? '내 차례' : '내 차례 · 선') : seatName(g.turn) + (g.trick.plays.length ? ' 차례' : ' 선');
      if (dogLead(g) === g.turn) msg = '🐕 개로 턴 받음 · ' + msg;
    } else if (g.phase === 'dragon') { isMe = g.dragon.seat === me; msg = isMe ? '용 트릭을 줄 상대를 고르세요' : seatName(g.dragon.seat) + ': 용 트릭 줄 상대 고르는 중'; }
    else if (g.phase === 'roundEnd') msg = g.round + '라운드 끝';
    else if (g.phase === 'gameEnd') msg = '게임 끝';
    h += '<div class="turnmsg' + (isMe ? ' me' : '') + '">' + esc(msg) + '</div>';
    if (g.wish) {
      var must = me >= 0 && g.phase === 'play' && g.turn === me && !!TE.wishPlays(fakeG(g, me), me);
      h += '<div class="wish' + (must ? ' must' : '') + '">🐦 참새 콜 ' + TE.rankLabel(g.wish) + (must ? ' · 꼭 내야 해요' : '') + '</div>';
    }
    if (g.trick.plays.length && (g.phase === 'play' || g.phase === 'dragon')) {   // 지금 테이블 최고 카드를 낸 사람
      var tp = g.trick.plays[g.trick.plays.length - 1], tt = team(tp.s) ? 'B' : 'A';
      if (S.optim && S.optim.k === 'play' && S.optim.c && me >= 0) { tp = { s: me, c: S.optim.c }; tt = team(me) ? 'B' : 'A'; }
      h += '<div class="topwho ' + tt + '"><span class="dot"></span>' + (tp.s === me ? '내가 낸 카드' : esc(seatName(tp.s))) + ' · ' + esc(TE.comboName(tp.c)) + '</div>';
      h += '<div class="floorpts' + (fp.tot < 0 ? ' neg' : '') + '" title="이번 라운드에서 아직 점수로 환산되지 않은 카드점수 — 이 트릭을 이기면 가져가요">바닥 카드점수 ' + fp.tot + '점 · 미확정</div>';
    }
    return h;
  }
  function panelHTML(g, me) {
    if (me < 0) return '';
    if (S.optim && (S.optim.k === 'grand' || S.optim.k === 'exch' || S.optim.k === 'dragon')) return '';
    var r = S.room;
    if (g.phase === 'grand' && g.grand[me] === null) {
      return '<div class="panel"><h3>처음 8장 — 라지 티츄?</h3><p>1등으로 나가면 +200, 못 하면 -200점. 나머지 6장은 결정 뒤에 받아요.</p>' +
        '<div class="row"><button class="btn" id="gtPass">패스</button><button class="btn primary" id="gtCall">라지 티츄!</button></div>' + coachBtn() + '</div>';
    }
    if (g.phase === 'exchange' && !g.myExch) {
      var who = [(me + 3) % 4, (me + 2) % 4, (me + 1) % 4], label = ['왼쪽 상대', '파트너', '오른쪽 상대'];
      return '<div class="panel"><h3>카드 교환</h3><p>칸을 고르고 손패에서 카드를 눌러 넣으세요. 세 칸을 채우면 보내기!</p><div class="slots">' +
        who.map(function (s, i) {
          var c = S.exch[i];
          return '<div class="slot' + (S.exSlot === i ? ' on' : '') + '" data-slot="' + i + '"><div class="who ' + (team(s) ? 'B' : 'A') + '">' + label[i] + '<br>' + esc(seatName(s)) + '</div>' + (c ? cardHTML(c) : '<div class="ph">＋</div>') + '</div>';
        }).join('') + '</div><div class="row"><button class="btn primary block" id="exGo" ' + (S.exch.every(Boolean) ? '' : 'disabled') + '>보내기</button></div>' + coachBtn() + '</div>';
    }
    if (g.phase === 'dragon' && g.dragon && g.dragon.seat === me) {
      var a = (me + 3) % 4, b = (me + 1) % 4;
      return '<div class="panel"><h3>🐉 용 트릭을 누구에게?</h3><p>용으로 딴 트릭은 상대 팀 한 명에게 줘야 해요.</p><div class="row">' +
        '<button class="btn" data-dragon="' + a + '">← ' + esc(seatName(a)) + ' (' + g.counts[a] + '장)</button>' +
        '<button class="btn" data-dragon="' + b + '">' + esc(seatName(b)) + ' (' + g.counts[b] + '장) →</button></div></div>';
    }
    return '';
  }
  // 아래 조작판: 1줄 = 내 이름·상태 + 안내 글, 2줄 = 큰 버튼 (엄지로 누르기 쉽게)
  function myBarHTML(g, me, pend, myTurn, top) {
    var r = S.room, st = r.seats[me], t = team(me) ? 'B' : 'A', place = g.out.indexOf(me), isPend = pend.indexOf(me) >= 0;
    var tags = '';
    if (S.topSeat === me) tags += '<span class="tag lead">👑 최고</span>';
    if (dogLead(g) === me) tags += '<span class="tag dog">🐕 개로 턴</span>';
    if (g.tichu[me]) tags += '<span class="tag ' + (g.tichu[me] === 2 ? 'gt">라지' : 'ti">티츄') + '</span>';
    if (place >= 0 && g.phase === 'play') tags += '<span class="tag place">' + (place + 1) + '등</span>';
    var acts = '', wait = '';
    if (S.optim) wait = '보내는 중…';
    else if (g.phase === 'play' && g.counts[me] > 0) {
      var must = myTurn && TE.wishPlays(fakeG(g, me), me);
      if (myTurn) acts += '<button class="btn hint" id="bHint" aria-label="추천 조합">' + ico('hint') + '<small>추천</small></button>';
      if (myTurn && coachOn()) acts += '<button class="btn hint coach" id="bCoach" aria-label="마스터라면?">' + ico('cap') + '<small>마스터라면</small></button>';
      if (r.canTichu) acts += '<button class="btn tichu" id="bTichu">티츄<small>+100</small></button>';
      acts += '<button class="btn pass" id="bPass" ' + (myTurn && top && !must ? '' : 'disabled') + '>패스</button>';
      acts += '<button class="btn primary play" id="bPlay" disabled>내기</button>';
      if (myBombs().length) acts += '<button class="btn bomb" id="bBomb" title="단축키 B">💣<small>폭탄 B</small></button>';
    } else if (g.phase === 'play' && place >= 0) wait = '손패를 다 냈어요 · ' + (place + 1) + '등';
    else if (g.phase === 'exchange') wait = g.myExch ? '다른 사람 교환 기다리는 중…' : '위 칸을 고르고 카드를 넣어 주세요';
    else if (g.phase === 'grand') wait = g.grand[me] !== null ? '다른 사람 결정 기다리는 중…' : '라지 티츄를 할지 골라 주세요';
    else if (g.phase === 'dragon') wait = isPend ? '용 트릭 줄 상대를 고르세요' : '용 트릭 주는 중…';
    else if (g.phase === 'roundEnd') wait = '라운드 끝 · 곧 다음 라운드';
    else if (g.phase === 'gameEnd') wait = '게임 끝';
    var tbtn = '';
    if (r.canTichu && g.phase !== 'play') { tbtn = '<button class="btn sm tichu" id="bTichu">스몰 티츄 +100</button>'; acts = acts.replace(/<button class="btn tichu" id="bTichu">[^]*?<\/button>/, ''); }
    return '<div class="dock' + (isPend ? ' turn' : '') + '"><div class="dk-top"><span class="av sm ' + t + (thumb(st) ? ' pxav' : '') + '">' + (thumb(st) || initial(st.name)) + '</span><b class="dk-name">' + esc(st.name) + '</b>' + tags +
      '<span class="dk-msg" id="selinfo">' + (myTurn ? '<b class="myturn">내 차례예요</b>' : '') + '</span><span class="dk-sec" id="mySec"></span></div>' +
      (acts ? '<div class="dk-acts">' + acts + '</div>' : '<div class="dk-wait"><span>' + esc(wait) + '</span>' + tbtn + '</div>') + '</div>';
  }
  // 모두 패스했지만 트릭을 아직 안 가져간 짧은 틈 (서버 v1.5+ 의 g.trick.closing). 이때도 폭탄 가능
  function isClosing(g) { return !!(g && g.phase === 'play' && g.trick && g.trick.closing && g.trick.plays.length); }
  // 지금 테이블 위에 낼 수 있는 내 폭탄 (약한 것부터)
  function myBombs() {
    var r = S.room, g = r && r.g, me = r ? r.me : -1;
    if (!g || me < 0 || g.phase !== 'play' || !g.hand || !g.hand.length || !g.trick.plays.length) return [];
    if (S.optim && S.optim.k === 'play') return [];
    var top = g.trick.plays[g.trick.plays.length - 1];
    // 내가 낸 패 위에도 폭탄은 낼 수 있음 (규칙상 합법 · 폭탄만 남았을 때 나가는 유일한 길 — 2026-11-23 제보)
    return TE.plays(g.hand, top.c).filter(TE.isBomb).sort(function (a, b) { return TE.power(a) - TE.power(b); });
  }
  // 💣 버튼 / B 키: 고른 카드가 폭탄이면 그걸, 아니면 가장 약한 폭탄을 바로 냄
  function quickBomb(btn) {
    if (S.busy) return;
    var list = myBombs();
    if (!list.length) { toast('지금 낼 수 있는 폭탄이 없어요'); return; }
    var st = selState(), pick = st && st.ok && st.c && TE.isBomb(st.c) ? S.sel.slice() : list[0].c.slice();
    S.sel = [];
    act('play', { cards: pick, wish: 0 }, btn);
  }
  // 키보드 단축키 (PC): B 폭탄 · Enter 내기 · P 패스 · H 추천
  document.addEventListener('keydown', function (e) {
    if (S.route.name !== 'room' || !S.room || !S.room.g || S.modal || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    var k = (e.key || '').toLowerCase(), b;
    if (k === 'b' || k === 'ㅠ') { e.preventDefault(); quickBomb($('#bBomb')); }
    else if (k === 'enter') { b = $('#bPlay'); if (b && !b.disabled) { e.preventDefault(); playSelected(b); } }
    else if (k === 'p' || k === 'ㅔ') { b = $('#bPass'); if (b && !b.disabled) { e.preventDefault(); S.sel = []; act('pass', {}, b); } }
    else if (k === 'h' || k === 'ㅗ') { b = $('#bHint'); if (b) { e.preventDefault(); useHint(); } }
  });
  // 💡 추천: 낼 수 있는 조합을 낮은 것부터 하나씩 골라 줌 (누를 때마다 다음 것)
  function hintList() {
    var r = S.room, g = r.g, me = r.me, top = g.trick.plays.length ? g.trick.plays[g.trick.plays.length - 1].c : null;
    var list = TE.wishPlays(fakeG(g, me), me) || TE.plays(g.hand || [], top);
    return list.slice().sort(function (a, b) {
      return (TE.isBomb(a) ? 1 : 0) - (TE.isBomb(b) ? 1 : 0) || (a.ph ? 1 : 0) - (b.ph ? 1 : 0) || (top ? 0 : b.n - a.n) || a.r - b.r;
    });
  }
  function useHint() {
    var list = hintList();
    if (!list.length) { toast('낼 수 있는 조합이 없어요 · 패스하세요'); return; }
    S.hintI = (S.hintI + 1) % list.length;
    S.sel = list[S.hintI].c.slice();
    sfx('tap');
    $$('#hand .card').forEach(function (el) { el.classList.toggle('sel', S.sel.indexOf(el.getAttribute('data-c')) >= 0); });
    updateSelInfo();
  }

  /* 🧠 연습 힌트 (AI와 연습 방 · 실시간 서버만): 마스터 AI(남의 패를 안 봄)라면 어떻게 할지 서버에 물어 봄 */
  function coachOn() { var r = S.room; return !!(CFG.rt && r && r.solo && r.rt && r.me >= 0); }
  function coachBtn() { return coachOn() ? '<button class="btn sm ghost block coach" id="bCoach" style="margin-top:8px">마스터라면 어떻게 할까?</button>' : ''; }
  function coach(btn) {
    if (S.busy || !S.room) return;
    if (btn) btn.disabled = true;
    api('hint', { room: S.roomId }).then(function (r) {
      if (btn) btn.disabled = false;
      var x = r && r.hint, me = S.room.me;
      if (!x) return;
      var ti = x.tichu ? ' · 그리고 스몰 티츄를 불러요' : '';
      if (x.k === 'grand') toast('🎓 마스터라면 ' + (x.call ? '라지 티츄!' : '라지 티츄는 패스'));
      else if (x.k === 'exch') {
        S.exch = [x.cards[2], x.cards[1], x.cards[0]];   // 화면 칸 = [왼쪽 상대, 파트너, 오른쪽 상대], 서버 = [오른쪽, 파트너, 왼쪽]
        render(); toast('🎓 마스터라면 이렇게 줘요 · 보내기를 누르거나 바꿔 보세요' + ti);
      } else if (x.k === 'pass') { S.sel = []; render(); toast('🎓 마스터라면 패스' + ti); }
      else if (x.k === 'play') {
        S.sel = x.cards.slice();
        $$('#hand .card').forEach(function (el) { el.classList.toggle('sel', S.sel.indexOf(el.getAttribute('data-c')) >= 0); });
        updateSelInfo();
        toast('🎓 마스터라면 이걸 내요' + (x.wish ? ' (참새 콜 ' + TE.rankLabel(x.wish) + ')' : '') + ti);
      } else toast(x.tichu ? '🎓 마스터라면 스몰 티츄를 불러요' : '🧠 지금은 내 차례가 아니에요');
      sfx('tap');
    }, function (e) { if (btn) btn.disabled = false; toast(e.message, true); });
  }

  function bindGame() {
    var r = S.room, g = r.g, me = r.me;
    var bco = $('#bCoach'); if (bco) bco.onclick = function () { coach(bco); };
    $('#gMenu').onclick = gameMenu;
    $('#gSheet').onclick = scoreSheet;
    $('#gPeople').onclick = openPeople;
    $$('[data-take]').forEach(function (b) { b.onclick = function () { takeSeat(+b.getAttribute('data-take'), b); }; });
    $('#gChat').onclick = openChat;
    var gb = $('#gBack'); if (gb) gb.onclick = function () { act('back', {}, gb); };
    var t1 = $('#gtPass'); if (t1) t1.onclick = function () { act('grand', { call: false }, t1); };
    var t2 = $('#gtCall'); if (t2) t2.onclick = function () { JMB_ASK('라지 티츄를 선언할까요?\n1등으로 나가면 +200, 못 하면 -200점이에요.', '선언', function () { act('grand', { call: true }, t2); }); };
    var bt = $('#bTichu'); if (bt) bt.onclick = function () { JMB_ASK('스몰 티츄를 선언할까요?\n1등으로 나가면 +100, 못 하면 -100점이에요.', '선언', function () { act('tichu', {}, bt); }); };
    var bp = $('#bPass'); if (bp) bp.onclick = function () { S.sel = []; act('pass', {}, bp); };
    var bh = $('#bHint'); if (bh) bh.onclick = useHint;
    var bb = $('#bBomb'); if (bb) bb.onclick = function () { quickBomb(bb); };
    var bpl = $('#bPlay'); if (bpl) bpl.onclick = function () { playSelected(bpl); };
    $$('[data-slot]').forEach(function (el) {
      el.onclick = function () { var i = +el.getAttribute('data-slot'); if (S.exSlot === i && S.exch[i]) S.exch[i] = null; S.exSlot = i; render(); };
    });
    var eg = $('#exGo'); if (eg) eg.onclick = function () { act('exch', { cards: [S.exch[2], S.exch[1], S.exch[0]] }, eg); };
    $$('[data-dragon]').forEach(function (b) { b.onclick = function () { act('dragon', { to: +b.getAttribute('data-dragon') }, b); }; });
    $$('[data-wv]').forEach(function (b) { b.onclick = function () { setWatchSeat(+b.getAttribute('data-wv')); }; });
    var pa = $('#gPeekAll'); if (pa) pa.onclick = openPeekAll;
    $$('.seat[data-seat]').forEach(function (el) {
      el.onclick = function () {
        var s = +el.getAttribute('data-seat'), st = r.seats[s];
        if (r.me < 0) { setWatchSeat(s); return; }   // 관전: 그 사람 시점으로
        if (r.host && st && !st.bot && !st.on && r.status === 'play') JMB_ASK(st.name + '님을 봇으로 바꿀까요?\n지금 연결이 끊겨 있어요.', '봇으로 바꾸기', function () {
          var c = S.room && S.room.seats[s]; if (!c || c.bot || c.on || c.name !== st.name) return toast('그사이 다시 들어왔어요');
          roomCall('replace', { seat: s });
        });
      };
    });
  }

  function layoutHand() {
    var el = $('#hand'); if (!el || !S.room || !S.room.g) return;
    var r = S.room, g = r.g, hand = g.hand || [], me = r.me;
    if (S.optim && S.optim.k === 'play') hand = hand.filter(function (c) { return S.optim.cards.indexOf(c) < 0; });
    var ally = !hand.length && !(S.optim && S.optim.k === 'play') && Array.isArray(r.partnerHand) && (g.phase === 'play' || g.phase === 'dragon');
    var p = (me + 2) % 4, cards = ally ? r.partnerHand : hand;
    var wrap = el.parentNode;
    wrap.classList.toggle('ally', !!ally);
    el.classList.toggle('ally', !!ally);
    var recvSet = {}, recvBy = {}, RF = { 2: ['p', '파트너'], 3: ['l', '왼쪽'], 1: ['r', '오른쪽'] };   // (1.24.0) 누가 준 카드인지: p 파트너 · l 왼쪽 · r 오른쪽
    if (!ally && g.phase === 'play' && g.recv && !g.played[me]) g.recv.forEach(function (x) { recvSet[x.c] = 1; recvBy[x.c] = (RF[pos(x.f, me)] || ['', ''])[0]; });
    var rb = $('#recvBar');
    if (rb) {
      if (ally) {
        var pt = team(p) ? 'B' : 'A', pTurn = (g.phase === 'play' && g.turn === p) || (g.phase === 'dragon' && g.dragon && g.dragon.seat === p);
        rb.innerHTML = '<div class="pbar' + (pTurn ? ' turn' : '') + '"><b>👀 우리팀 <span class="t' + pt + '">' + esc(seatName(p)) + '</span>님의 패</b><small>' + cards.length + '장' + (pTurn ? ' · 차례' : '') + '</small></div>';
      } else {
        rb.innerHTML = !g.recv || g.phase !== 'play' || g.played[me] ? '' : '<div class="rbar"><b>🎁 받은 카드</b>' + g.recv.slice().sort(function (a, b) { return [2, 3, 1].indexOf(pos(a.f, me)) - [2, 3, 1].indexOf(pos(b.f, me)); }).map(function (x) {
          var r2 = RF[pos(x.f, me)] || ['', '']; return '<span class="rf ' + r2[0] + '"><i>' + r2[1] + ' · ' + esc(seatName(x.f)) + '</i>' + cardHTML(x.c, '', 'xs') + '</span>'; }).join('') + '</div>';
      }
    }
    var inEx = {}; S.exch.forEach(function (c) { if (c) inEx[c] = 1; });
    var cs = getComputedStyle(wrap), W = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2, n = cards.length;
    var cw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cw')) || 46;
    var step = n > 1 ? Math.min(cw + 4, (W - cw) / (n - 1)) : 0, total = cw + step * Math.max(0, n - 1);
    el.style.width = total + 'px';
    el.setAttribute('aria-label', ally ? seatName(p) + '님의 패 ' + n + '장' : '내 패 ' + n + '장');
    el.innerHTML = cards.map(function (c, i) {
      var cls = ally ? 'ro' : (S.sel.indexOf(c) >= 0 ? 'sel' : '') + (recvSet[c] ? ' new' : '') + (inEx[c] ? ' sel dim' : '');
      return cardHTML(c, cls).replace('class="card', (!ally && recvBy[c] ? 'data-rf="' + recvBy[c] + '" ' : '') + 'style="left:' + (i * step).toFixed(1) + 'px" class="card');
    }).join('') || '<div class="small" style="text-align:center;padding-top:28px">' + (ally ? esc(seatName(p)) + ' — 패를 다 냈어요' : g.phase === 'play' && g.out.indexOf(me) >= 0 ? '손패를 다 냈어요! 🎉' : '') + '</div>';
    if (!ally) bindHandDrag(el);
    else { el.onpointerdown = el.onpointermove = el.onpointerup = el.onpointercancel = el.onpointerleave = null; }
  }
  // 손패: 탭 = 한 장, 손가락으로 쓸면 여러 장 한 번에 고르기/풀기
  function bindHandDrag(el) {
    var drag = null;
    function cardAt(x, y) { var t = document.elementFromPoint(x, y); t = t && t.closest ? t.closest('#hand .card') : null; return t; }
    el.onpointerdown = function (e) {
      var c = cardAt(e.clientX, e.clientY); if (!c) return;
      var id = c.getAttribute('data-c'), g = S.room.g;
      if (g.phase === 'exchange' || g.phase !== 'play') { tapCard(id); return; }
      e.preventDefault();
      drag = { on: S.sel.indexOf(id) < 0, seen: {} };
      drag.seen[id] = 1; setSel(id, drag.on);
    };
    el.onpointermove = function (e) {
      if (!drag) return;
      var c = cardAt(e.clientX, e.clientY); if (!c) return;
      var id = c.getAttribute('data-c'); if (drag.seen[id]) return;
      drag.seen[id] = 1; setSel(id, drag.on);
    };
    el.onpointerup = el.onpointercancel = el.onpointerleave = function () { drag = null; };
  }
  function setSel(id, on) {
    var i = S.sel.indexOf(id);
    if (on && i < 0) S.sel.push(id); else if (!on && i >= 0) S.sel.splice(i, 1); else return;
    sfx('tap'); S.hintI = -1;
    $$('#hand .card').forEach(function (el) { el.classList.toggle('sel', S.sel.indexOf(el.getAttribute('data-c')) >= 0); });
    updateSelInfo();
  }
  // 낸 카드가 칸 너비를 넘지 않게 카드 겹침 간격 조절 (짧으면 넉넉히, 길면 촘촘히)
  function fitFronts() {
    $$('.board .front .cards').forEach(function (el) {
      var cs = el.children, n = cs.length; if (n < 2) return;
      var W = el.parentNode.clientWidth - 2, cw = cs[0].offsetWidth || 38;
      var step = Math.max(9, Math.min(cw * 0.62, (W - cw) / (n - 1)));
      for (var i = 1; i < n; i++) cs[i].style.marginLeft = (step - cw).toFixed(1) + 'px';
    });
  }
  window.addEventListener('resize', function () { if (S.route.name === 'room') { layoutHand(); fitFronts(); } });

  function tapCard(c) {
    var g = S.room.g;
    if (g.phase === 'exchange' && !g.myExch) {
      var at = S.exch.indexOf(c);
      if (at >= 0) { S.exch[at] = null; S.exSlot = at; }
      else {
        S.exch[S.exSlot] = c;
        for (var k = 1; k <= 3; k++) { var j = (S.exSlot + k) % 3; if (!S.exch[j]) { S.exSlot = j; break; } }
      }
      render();
      return;
    }
    var i = S.sel.indexOf(c);
    sfx('tap');
    if (i >= 0) S.sel.splice(i, 1); else S.sel.push(c);
    $$('#hand .card').forEach(function (el) { el.classList.toggle('sel', S.sel.indexOf(el.getAttribute('data-c')) >= 0); });
    updateSelInfo();
  }

  function selState() {
    var r = S.room, g = r && r.g, me = r ? r.me : -1;
    if (!g || me < 0 || g.phase !== 'play' || !g.counts[me]) return null;
    var top = g.trick.plays.length ? g.trick.plays[g.trick.plays.length - 1].c : null;
    var myTurn = g.turn === me, must = myTurn ? TE.wishPlays(fakeG(g, me), me) : null;
    var res = { myTurn: myTurn, top: top, must: must, c: null, ok: false, msg: '', cls: '' };
    if (!S.sel.length) {
      if (myTurn) {
        var any = (must || TE.plays(g.hand, top)).length;
        res.msg = must ? '참새 콜 [' + TE.rankLabel(g.wish) + '] 를 포함해서 내야 해요' : !any ? '낼 수 있는 조합이 없어요 → 패스' : top ? '더 높은 같은 조합을 고르거나 패스하세요' : '선이에요! 낼 조합을 골라 주세요';
      } else if (top) {
        res.msg = myBombs().length ? '💣 폭탄은 차례가 아니어도 낼 수 있어요 (B 키)' : '';
      }
      return res;
    }
    var c = TE.bestPlay(S.sel, top);
    if (!c) { res.msg = !TE.analyze(S.sel).length ? '조합이 아니에요' : TE.isBomb(top) ? '폭탄은 더 높은 폭탄으로만 이겨요' : '앞 조합(' + TE.comboName(top) + ')보다 높은 같은 종류여야 해요'; res.cls = 'no'; return res; }
    res.c = c;
    var bomb = TE.isBomb(c);
    if (!myTurn) {
      if (bomb && top) { res.ok = true; res.msg = '💣 ' + TE.comboName(c) + ' — 지금 끼어들 수 있어요'; res.cls = 'ok'; }
      else { res.msg = TE.comboName(c) + ' (내 차례가 아니에요)'; }
      return res;
    }
    if (must && !bomb && !TE.hasNatural(S.sel, g.wish)) { res.msg = '참새 콜 [' + TE.rankLabel(g.wish) + '] 를 포함해야 해요 (💣 폭탄은 그냥 낼 수 있어요)'; res.cls = 'no'; return res; }
    if (must && bomb && !TE.hasNatural(S.sel, g.wish)) { res.ok = true; res.msg = '💣 ' + TE.comboName(c) + ' — 소원 [' + TE.rankLabel(g.wish) + '] 는 남아요'; res.cls = 'ok'; return res; }
    if (c.t === 'dog' && top) { res.msg = '개는 선일 때만'; res.cls = 'no'; return res; }
    res.ok = true; res.msg = '✓ ' + TE.comboName(c); res.cls = 'ok';
    return res;
  }
  function updateSelInfo() {
    var el = $('#selinfo'), b = $('#bPlay'), bp = $('#bPass');
    var st = selState();
    if (el) {
      var turn = st && st.myTurn ? '<b class="myturn">내 차례</b>' : '';
      el.innerHTML = turn + (st && st.msg ? '<span class="' + (st.cls || '') + '">' + esc(st.msg.replace(/^✓ /, '')) + '</span>' : '');
    }
    if (b && st) {
      b.disabled = !st.ok || S.busy;
      b.innerHTML = st.ok ? (st.myTurn ? '내기' : '💣 폭탄!') + '<small>' + esc(TE.comboName(st.c)) + '</small>' : '내기';
      b.classList.toggle('danger', st.ok && !st.myTurn);
    }
    // 낼 게 없으면 패스 버튼을 강조
    if (bp && st) bp.classList.toggle('suggest', !!(st.myTurn && st.top && !S.sel.length && !(st.must || TE.plays(S.room.g.hand || [], st.top)).length));
  }
  function playSelected(btn) {
    var st = selState();
    if (!st || !st.ok) return;
    var cards = S.sel.slice();
    function send(w) { S.sel = []; act('play', { cards: cards, wish: w || 0 }, btn); }
    if (cards.indexOf('MA') >= 0) return wishPicker(send);
    send(0);
  }
  function wishPicker(cb) {
    var ranks = []; for (var r = 2; r <= 14; r++) ranks.push(r);
    openModal('<h2>🐦 참새 콜<button class="x" data-x aria-label="닫기">✕</button></h2><p class="small" style="margin:0">숫자를 고르면, 그 숫자를 가진 사람은 낼 수 있을 때 반드시 내야 해요.</p>' +
      '<div class="wishgrid">' + ranks.map(function (r) { return '<button data-w="' + r + '">' + TE.rankLabel(r) + '</button>'; }).join('') + '<button class="none" data-w="0">콜 안 함</button></div>');
    $$('[data-w]', modalEl).forEach(function (b) { b.onclick = function () { var w = +b.getAttribute('data-w'); closeModal(); cb(w); }; });
  }

  function gameMenu() {
    var r = S.room, offline = [];
    r.seats.forEach(function (st, s) { if (st && !st.bot && !st.on && s !== r.me) offline.push(s); });
    openModal('<h2>메뉴<button class="x" data-x aria-label="닫기">✕</button></h2><div class="menu-list">' +
      '<button class="btn block" id="mRules">규칙 보기</button>' +
      watchersHTML(r, true) +
      '<button class="btn block" id="mInvite">관전 링크 복사</button>' +

      (r.host && r.status === 'play' ? offline.map(function (s) { return '<button class="btn block" data-rep="' + s + '">' + esc(seatName(s)) + ' (끊김) → 봇으로</button>'; }).join('') : '') +
      (r.host && r.status === 'play' ? r.seats.map(function (st, s) { return st && !st.bot && s !== r.me ? '<button class="btn block" data-mkick="' + s + '">' + esc(st.name) + ' 내보내기 (봇이 대신)</button>' : ''; }).join('') : '') +
      (r.host ? botDelaySeg(botDelayOf(r.opt)) : '') +
      (r.admin ? '<button class="btn danger block" id="mClose">운영진: 방 닫기</button>' : '') +
      '<button class="btn block" id="mLobby">로비로 (방은 그대로)</button>' +
      (r.me >= 0 ? '<button class="btn danger block" id="mLeave">방에서 나가기</button>' : '') + '</div>' + soundRows() + verLine());
    bindSoundRows();
    $$('[data-seg="botDelay"] button', modalEl).forEach(function (b) {   // 게임 중에도 방장이 바로 바꿈
      b.onclick = function () {
        var v = +b.getAttribute('data-v');
        $$('button', b.parentNode).forEach(function (x) { x.classList.toggle('on', x === b); });
        lsSet(LS_BOTD, String(v));
        api('botDelay', { room: S.roomId, botDelay: v }).then(function (rr) { if (rr && rr.id) applyRoom(rr); toast('AI 한 수 간격: ' + botDelayLabel(v)); }, function (e) { toast(e.message, true); });
      };
    });
    $('#mRules').onclick = function () { openModal('<h2>규칙<button class="x" data-x aria-label="닫기">✕</button></h2>' + rulesBody()); };
    $('#mInvite').onclick = function () { closeModal(); copyInvite(); };
    $('#mLobby').onclick = function () { closeModal(); toLobby(); };
    var ml = $('#mLeave'); if (ml) ml.onclick = function () { closeModal(); leaveRoom(); };
    var mc = $('#mClose'); if (mc) mc.onclick = function () { var id = S.roomId; JMB_ASK('이 방을 닫을까요?\n안에 있는 사람도 모두 나가게 돼요.', '방 닫기', function () { api('adminClose', { room: id }).then(function () { closeModal(); location.hash = '#/'; }, function (e) { toast(e.message, true); }); }, 1); };
    $$('[data-rep]', modalEl).forEach(function (b) { b.onclick = function () { closeModal(); roomCall('replace', { seat: +b.getAttribute('data-rep') }); }; });
    $$('[data-mkick]', modalEl).forEach(function (b) { b.onclick = function () { closeModal(); kickSeat(+b.getAttribute('data-mkick')); }; });
    bindKickWatchers(modalEl);
  }

  function scoreSheet() {
    var r = S.room, g = r.g, view = r.me < 0 ? 0 : r.me, us = team(view), them = 1 - us;
    var rows = g.history.map(function (h) {
      return '<tr><td>' + h.round + 'R' + (h.dbl ? ' 원투' : '') + (h.cut ? ' ⏱' : '') + '</td><td>' + signed(h.total[us]) + '</td><td>' + signed(h.total[them]) + '</td><td>' + h.scores[us] + '</td><td>' + h.scores[them] + '</td></tr>';
    }).join('');
    openModal('<h2>점수표<button class="x" data-x aria-label="닫기">✕</button></h2><table class="result-table"><thead><tr><th>라운드</th><th>' + (r.me >= 0 ? '우리' : 'A팀') + '</th><th>' + (r.me >= 0 ? '상대' : 'B팀') + '</th><th>누적</th><th>누적</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="5">아직 끝난 라운드가 없어요</td></tr>') + '</tbody></table><div class="small">' + (timeOf(r.opt) ? '⏱ ' + r.opt.time + '분 타임 어택 · 시간이 끝났을 때 앞선 팀이 승리 (⏱ = 시간이 끝나 멈춘 라운드, 따 둔 카드 점수만)' + (r.ot ? ' · 동점이라 연장 중' : '') : '목표 ' + g.target + '점 · 먼저 넘고 앞선 팀이 승리') + '</div>');
  }
  function signed(n) { return (n > 0 ? '+' : '') + n; }

  function showResult() {
    var r = S.room, g = r && r.g;
    if (!g || (g.phase !== 'roundEnd' && g.phase !== 'gameEnd')) return;
    var h = g.history[g.history.length - 1]; if (!h) return;
    var view = r.me < 0 ? 0 : r.me, us = team(view), them = 1 - us, ended = g.phase === 'gameEnd';
    var order = h.out.concat(h.last >= 0 ? [h.last] : []);
    var html = '<h2>' + (ended ? '🏁 게임 끝' : h.round + '라운드 결과') + '<button class="x" data-x aria-label="닫기">✕</button></h2>';
    if (ended) {
      var won = g.winner === us;
      html += '<div class="big-win"><div class="t" style="color:' + (r.me < 0 ? 'var(--gold2)' : won ? '#86efac' : '#fda4af') + '">' + (r.me < 0 ? (g.winner === 0 ? 'A팀 승리' : 'B팀 승리') : won ? '🎉 우리 팀 승리!' : '아쉽게 졌어요') + '</div>' +
        '<div class="s"><span class="' + (us ? 'tB' : 'tA') + '">' + g.scores[us] + '</span> : <span class="' + (us ? 'tA' : 'tB') + '">' + g.scores[them] + '</span></div><div class="small">' + g.round + '라운드 · ' + (timeOf(r.opt) ? '⏱ ' + r.opt.time + '분 타임 어택' + (h.cut ? '' : ' · 연장') : '목표 ' + g.target + '점') + '</div></div>';
    }
    if (h.cut) html += '<div class="notice" style="text-align:center">⏱ 시간이 끝나 라운드를 멈췄어요 — 따 둔 카드 점수만 더해요 (티츄 · 1등 정산 없음)</div>';
    else if (r.ot && !ended) html += '<div class="notice" style="text-align:center">⚖️ 아직 동점 — 한 라운드 더!</div>';
    html += adHTML('ad-result');
    if (h.dbl) html += '<div class="notice" style="text-align:center">🎊 원투! ' + esc(seatName(h.out[0])) + ' · ' + esc(seatName(h.out[1])) + ' 팀 +200</div>';
    html += '<div class="order">' + order.map(function (s, i) {
      var call = h.calls.filter(function (c) { return c.s === s; })[0];
      return '<div><span class="pl">' + (i < h.out.length ? (i + 1) + '등' : '꼴찌') + '</span><span class="' + (team(s) ? 'tB' : 'tA') + '" style="flex:1;font-weight:800">' + esc(seatName(s)) + '</span>' +
        (call ? '<span class="tag ' + (call.ok ? 'ti' : '') + '">' + (call.kind === 2 ? '라지' : '스몰') + ' ' + (call.ok ? '성공 +' : '실패 -') + (call.kind === 2 ? 200 : 100) + '</span>' : '') + '</div>';
    }).join('') + '</div>';
    html += '<table class="result-table"><thead><tr><th></th><th>' + (r.me >= 0 ? '우리' : 'A팀') + '</th><th>' + (r.me >= 0 ? '상대' : 'B팀') + '</th></tr></thead><tbody>' +
      '<tr><td>카드 점수</td><td>' + h.card[us] + '</td><td>' + h.card[them] + '</td></tr>' +
      '<tr><td>티츄</td><td>' + signed(h.tichu[us]) + '</td><td>' + signed(h.tichu[them]) + '</td></tr>' +
      '<tr><td>이번 라운드</td><td>' + signed(h.total[us]) + '</td><td>' + signed(h.total[them]) + '</td></tr>' +
      '<tr class="tot"><td>누적</td><td>' + h.scores[us] + '</td><td>' + h.scores[them] + '</td></tr></tbody></table>';
    if (!h.dbl && h.last >= 0 && g.hands) html += '<div class="small">꼴찌 ' + esc(seatName(h.last)) + '의 남은 손패 (' + h.lastHand + '점 → 상대 팀)</div>' + cardsHTML(g.hands[h.last] || [], 'xs');
    if (ended) {
      html += r.me >= 0 ? '<div style="display:flex;gap:8px"><button class="btn primary block" id="rAgain">한 판 더</button><button class="btn block" id="rLobby">로비로</button></div>' : '<button class="btn block" id="rLobby">로비로</button>';
    } else if (r.me >= 0) {
      html += '<button class="btn primary block" id="rNext">' + (r.ready && r.ready[r.me] ? '다른 사람 기다리는 중…' : '다음 라운드') + ' <span id="rCount"></span></button>';
    }
    html += '<button class="btn ghost block" id="rImg" style="margin-top:8px">' + (ended ? '게임' : '라운드') + ' 결과 이미지</button>';
    openModal(html);
    S.modal.result = true;
    if (r.me >= 0 && ((ended && g.winner === us) || (h.dbl && team(h.out[0]) === us))) { fx('confetti'); fx('haptic', 'win'); fx('celebrate', { kind: 'win', el: $('h2', modalEl) }); }   // 🎉 우리 팀 승리 · 원투
    else if (r.me >= 0 && ended && g.winner !== us) fx('celebrate', { kind: 'lose', root: $('.sheet', modalEl) });   // 졌을 땐 창이 흔들림
    var ri = $('#rImg'); if (ri) ri.onclick = function () {
      if (!window.JMB_FX) return toast('이미지 저장을 쓸 수 없어요', true);
      toast('이미지를 만드는 중…');
      JMB_FX.capture(modalEl.querySelector('.sheet'), '티츄_' + (ended ? '게임' : h.round + '라운드') + '_결과', { exclude: '.btn,[data-x],#rCount', bg: '#10251c', title: '잠만보 티츄' })
        .then(function (x) { if (x === 'saved') toast('이미지를 저장했어요'); }, function (e) { toast(e.message || '이미지를 만들지 못했어요', true); });
    };
    var rn = $('#rNext'); if (rn) rn.onclick = function () { act('ready', {}, rn).then(function () { rn.textContent = '다른 사람 기다리는 중…'; }); };
    var ra = $('#rAgain'); if (ra) ra.onclick = function () { closeModal(); roomCall('rematch', {}, ra); };
    var rl = $('#rLobby'); if (rl) rl.onclick = function () { closeModal(); toLobby(); };
  }

  /* ----- 타이머 (0.25초마다 링·막대만 갱신) ----- */
  // 대기실: 아무 변화 없이 5분이 지나면 서버가 방을 닫음 → 마지막 1분은 남은 시간을 보여 줌 (채팅·자리 이동 등을 하면 다시 5분)
  function idleTick(r) {
    var el = $('#wIdle'); if (!el) return;
    var left = r.idleEnd ? r.idleEnd - now() : Infinity;
    if (left > 60000 || left <= 0) { el.hidden = true; return; }
    var sec = Math.ceil(left / 1000);
    el.hidden = false;
    el.textContent = '⏳ 아무 움직임이 없어 ' + Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2) + ' 뒤에 방이 닫혀요 · 채팅을 보내면 연장돼요';
  }
  function tickTimers() {
    var r = S.room;
    if (r && S.route.name === 'room' && r.status === 'wait') idleTick(r);
    if (!r || S.route.name !== 'room' || !r.g) return;
    var dl = r.dl, total = r.opt.timer * 1000, g = r.g;
    if (g.phase === 'exchange') total = Math.max(total * 2, 40000);
    if (g.phase === 'grand') total = Math.max(total, 20000);
    if (g.phase === 'roundEnd') total = 12000;
    var left = dl ? Math.max(0, dl - now()) : 0, frac = dl && total ? Math.min(1, left / total) : 0;
    $$('[data-ring]').forEach(function (c) {
      c.setAttribute('stroke-dashoffset', dl ? (113.1 * (1 - frac)).toFixed(1) : '0');
      c.parentNode.classList.toggle('low', !!dl && left < 6000);
    });
    var mt = $('#myTimer');
    if (mt) {
      var mine = pendingSeats(g).indexOf(r.me) >= 0;
      mt.style.width = mine && dl && g.phase !== 'roundEnd' ? (frac * 100).toFixed(1) + '%' : '0';
      mt.classList.toggle('low', left < 6000);
      var sec = Math.ceil(left / 1000), ms = $('#mySec');
      if (ms) ms.textContent = mine && dl && g.phase !== 'roundEnd' && left > 0 ? sec + '초' : '';
      if (ms) ms.classList.toggle('low', left < 6000);
      if (mine && dl && g.phase !== 'roundEnd' && left > 0 && sec <= 5 && sec !== S.tickSec) { S.tickSec = sec; sfx('tick'); }
    }
    var gc = $('#gClock'); if (gc) { gc.textContent = '⏱ ' + clockText(r); gc.classList.toggle('low', !r.ot && !!r.endAt && r.endAt - now() < 60000); }
    if (timeOf(r.opt) && r.endAt && !r.ot && r.status === 'play') {   // 5분 · 1분 남음: 알림 · 소리 · 진동 (들어왔을 때 이미 지난 단계는 안 울림)
      var tl = r.endAt - now(), wl = tl <= 0 ? 3 : tl <= 60000 ? 2 : tl <= 300000 ? 1 : 0, wk = r.id + ':' + r.endAt;
      if (S.cwKey !== wk) { S.cwKey = wk; S.cw = wl; }
      else if (wl > S.cw) { S.cw = wl; if (wl < 3) { toast(wl === 2 ? '⏱ 1분 남았어요!' : '⏱ 5분 남았어요'); sfx('turn'); fx('haptic', 'warn'); } }
    }
    var rc = $('#rCount'); if (rc) rc.textContent = r.nextAt && g.phase === 'roundEnd' ? '(' + Math.ceil(Math.max(0, r.nextAt - now()) / 1000) + ')' : '';
  }
  setInterval(tickTimers, 250);

  /* ================= 시작 ================= */
  // 카카오톡 안의 브라우저는 화면이 꺼지거나 앱을 잠깐 나가면 연결이 자주 끊김 → 기본 브라우저로 열도록 안내 (닫으면 이번 접속 동안 안 띄움)
  function kakaoInAppNotice() {
    if (!/KAKAOTALK/i.test(navigator.userAgent || '')) return;
    try { if (sessionStorage.getItem('tichu_kakao_hide')) return; } catch (e) {}
    var d = document.createElement('div');
    d.className = 'kakaobar';
    d.innerHTML = '<span>카톡 안 브라우저에서는 게임이 멈출 수 있어요</span><a href="kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href) + '">기본 브라우저로 열기</a><button type="button" aria-label="닫기">✕</button>';
    d.querySelector('button').onclick = function () { d.remove(); try { sessionStorage.setItem('tichu_kakao_hide', '1'); } catch (e) {} };
    document.body.appendChild(d);
  }
  function boot() {
    if (location.search) try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    if (CFG.env && CFG.env !== 'prod') { var b = document.createElement('div'); b.className = 'env-badge'; b.textContent = 'TEST · ' + CFG.env; document.body.appendChild(b); }
    if (!window.TE) { app.innerHTML = '<div class="boot">엔진 파일(engine.js)을 불러오지 못했어요</div>'; return; }
    kakaoInAppNotice();
    seasonTheme();
    var t = lsGet(LS_TOKEN), info = t && tokenInfo(t);
    var ks = kakaoSession();
    if (info && info.x > Date.now()) {
      S.token = t; S.user = { uid: info.u, name: info.n, kind: info.k, admin: info.k === '운영진' };
      syncTheme(); loadChars();
      var syncKey = 'tichu_admsync' + ENV_SFX, mainAdm = !!(ks && ks.user && ks.user.admin);
      // 잠만보에서 운영진이 됐거나 빠졌는데 티츄 토큰은 예전 것 → 카카오로 한 번 다시 받음 (안 맞아도 이 탭에서 한 번만)
      if (ks && /^k:/.test(info.u) && mainAdm !== S.user.admin && !sessionStorage.getItem(syncKey)) {
        try { sessionStorage.setItem(syncKey, '1'); } catch (e) {}
        return api('loginKakao', { token: ks.token }).then(function (r) { setLogin(r); if (r.user.admin) toast('운영진으로 들어왔어요'); route(); }, function () { route(); });
      }
      return route();
    }
    lsSet(LS_TOKEN, null);
    if (ks && ks.user && ks.user.nickname && lsGet(LS_NOAUTO) !== '1') { renderLogin(); var kg = $('#kGo'); return loginKakao(kg); }
    renderLogin();
  }
  // 접속 기록: 기기마다 30분에 한 번 잠만보 서버(logVisit)에 남김 → 잠만보 운영진 메뉴 '📈 접속 기록' (페이지 = 티츄). 실패해도 게임과 상관없음
  function logVisit() {
    try {
      if (!CFG.mainApi) return;
      var key = 'tichu_visit_at' + ENV_SFX;
      if (Date.now() - (+lsGet(key) || 0) < 30 * 60e3) return;
      lsSet(key, String(Date.now()));
      var cid = lsGet('jmb_vid');   // 잠만보 화면과 같은 기기 구분 값 (개인 정보 아님)
      if (!cid) { cid = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); lsSet('jmb_vid', cid); }
      var info = { page: '티츄', cid: cid, ua: navigator.userAgent, w: screen.width, h: screen.height, touch: navigator.maxTouchPoints || 0,
        app: (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone ? 1 : 0 };
      var ks = kakaoSession(), tok = ks ? ks.token : '';
      var send = function () { fetch(CFG.mainApi, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'logVisit', args: [info, tok], env: CFG.env && CFG.env !== 'prod' ? 'beta' : undefined }) }).catch(function () {}); };
      var uad = navigator.userAgentData;
      if (uad && uad.getHighEntropyValues) { info.mobile = !!uad.mobile; uad.getHighEntropyValues(['model']).then(function (h) { info.model = h.model || ''; send(); }, send); }
      else send();
    } catch (e) {}
  }
  setTimeout(logVisit, 3000);   // 화면이 뜬 뒤에
  window.TICHU_DEBUG = { state: function () { return S; } };   // 개발자 도구에서 상태 확인용 (읽기 전용으로만 쓰세요)
  boot();
})();
