/* 잠만보 온라인 보드게임 — 화면 껍데기 (로그인 · 로비 · 방 · 채팅 · 통합 순위 · 내 기록)
 * 서버: 3_서버_AppsScript/board_rt (Cloudflare). 규칙 판정 · 패 나눠 주기는 모두 서버가 하고, 화면은 받은 것(view)만 그림
 * 게임판: games/<id>.js + .css 를 그 게임을 열 때만 불러옴. 새 게임 = 파일 두 개 + 아래 INFO 한 줄 (규격은 board_rt/규격.txt)
 * 주소: #/ 놀기 · #/rank 순위 · #/me 내 기록 · #/g/<게임> 방 만들기 · #/room/<방ID> 방
 */
const VER = '1.9.2';
const CFG = window.JMB_CONFIG || {}, ENV = CFG.env || 'prod', SFX = ENV !== 'prod' ? '_' + ENV : '';
const RT = ENV === 'prod' ? 'https://jmb-board-prod.dlwjd.workers.dev' : ENV === 'beta' ? 'https://jmb-board-beta.dlwjd.workers.dev' : 'http://127.0.0.1:8787';
const ROOT = (() => { const s = location.pathname.split('/')[1] || ''; return /\.github\.io$/.test(location.hostname) && s ? '/' + s + '/' : ENV === 'local' && s === 'jammanbo-beta' ? '/jammanbo-beta/' : '/'; })();
const LS = { auth: 'jmb_kakao_v2' + SFX, state: 'jmb_kakao_state' + SFX, test: 'jmb_board_test', opt: 'jmb_board_opt', mute: 'jmb_board_mute', still: 'jmb_board_still', seen: 'jmb_board_rules', note: 'jmb_board_note' + SFX };
const FX = window.JMB_FX || {}, REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 게임 소개 (인원 · 시간 · 고를 것은 서버가 알려 줌) */
const INFO = {
  skull: { t: 'light', name: '스컬킹', like: '', desc: '이번 라운드에 몇 번 이길지 먼저 말하고, 딱 그만큼만 이기는 카드게임', c: '#364a8a', ic: '<path d="M6 11a6 6 0 0 1 12 0c0 2.2-1 3.6-2.4 4.5V18H8.4v-2.5C7 14.6 6 13.2 6 11z"/><circle cx="9.6" cy="11.4" r="1.3"/><circle cx="14.4" cy="11.4" r="1.3"/><path d="M4 20l16-1.6M20 20L4 18.4"/>' },
  rail: { t: 'plan', name: '티켓 투 라이드', like: '', desc: '기차 카드를 모아 도시를 잇고, 비밀 목적지 카드를 완성하는 게임', c: '#c2407e', ic: '<rect x="6" y="4" width="12" height="13" rx="2.5"/><path d="M6 11h12M9 17l-2 3M15 17l2 3"/><circle cx="9.3" cy="14" r=".9"/><circle cx="14.7" cy="14" r=".9"/>' },
  parks: { t: 'plan', name: '파크스', like: '1판 규칙', desc: '하이커 둘이 트레일을 걸으며 토큰을 모아 국립공원을 방문하는 게임', c: '#2f7d46', ic: '<path d="M3 19l6-10 4 6 2.5-4L21 19z"/><circle cx="17" cy="6" r="1.8"/>' },
  wolf: { t: 'guess', team: 1, name: '한밤의 늑대인간', like: '', desc: '하룻밤 사이 바뀐 역할을 추리해 늑대인간을 찾아요', c: '#2F6673', ic: '<path d="M4 4l5 4h6l5-4-1 9-7 8-7-8z"/><path d="M9 12h.01M15 12h.01M11 16h2"/>' },
  tiles: { t: 'plan', name: '아줄', like: '', desc: '접시에서 타일을 가져와 내 벽을 무늬로 채워요', c: '#0b7285', ic: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z"/><path d="M16.5 13l3.5 3.5-3.5 3.5-3.5-3.5z"/>' },
  bulls: { t: 'light', name: '젝스님트', like: '', desc: '동시에 한 장씩 내고, 줄의 여섯 번째만 피하는 카드게임', c: '#8a4b12', ic: '<path d="M9 5a3 3 0 0 1 6 0"/><path d="M7.5 6h9l3 11h-15z"/><path d="M10.5 20h3"/>' },
  flip: { t: 'light', name: '플립 7', like: '', desc: '한 장 더? 같은 숫자가 나오면 꽝이에요', c: '#0b6e7a', ic: '<path d="M5 4h14v16H5z"/><path d="M9 8h6l-4 8"/>' },
  quest: { t: 'guess', team: 1, name: '아발론', like: '', desc: '정체를 숨긴 채 원정대를 뽑고 투표해 악의 편을 찾는 추리 게임', c: '#8a5a14', ic: '<path d="M12 3l7 2.6v5.6c0 4.6-2.8 7.6-7 9.8-4.2-2.2-7-5.2-7-9.8V5.6z"/><path d="M12 7v9M9 10h6"/>' },
  sparrow: { t: 'light', name: '참새작', like: '', desc: '패 여섯 개로 하는 작은 마작. 세 개씩 두 묶음을 먼저 만들어요', c: '#495057', ic: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9.5 7v4M14.5 7v4M9.5 13.5v4M14.5 13.5v4"/>' },
  brass: { t: 'plan', name: '브라스 버밍엄', like: '', desc: '도시에 산업을 짓고 운하와 철길을 이어 두 시대 동안 점수를 모아요', c: '#8a4b1f', ic: '<path d="M3 20h18M5 20V10l5 3v-3l5 3V5h4v15M8 16h2M13 16h2"/>' },
  signal: { t: 'plan', name: '세티', like: '카드는 새로 만듦', desc: '탐사선을 띄우고 별을 살펴 외계 생명의 흔적을 찾는 전략 게임', c: '#7048e8', ic: '<path d="M5 9a8 8 0 0 0 10 10zM10 14l4-4"/><circle cx="14.6" cy="9.4" r="1.2"/><path d="M15 5.5A4.5 4.5 0 0 1 18.5 9M15 2.8A7.2 7.2 0 0 1 21.2 9M7 17l-1.5 4h6"/>' },
  mighty: { t: 'light', name: '마이티', like: '', desc: '점수를 몇 장 모을지 부르고, 숨은 프렌드와 함께 지키는 카드게임', c: '#8a2f4f', ic: '<path d="M12 3c-2.500 4.200-7 6.300-7 10.300a3.700 3.700 0 0 0 6.200 2.700M12 3c2.500 4.200 7 6.300 7 10.300a3.700 3.700 0 0 1-6.200 2.700"/><path d="M12 14c0 3-1 5-3 6.500h6c-2-1.500-3-3.500-3-6.500z"/>' },
  tichu: { t: 'light', name: '티츄', like: '', desc: '2 대 2로 편을 나눠, 손에 든 카드를 먼저 터는 팀 카드게임', c: '#c5353a', ic: '<rect x="4.5" y="4" width="11" height="16" rx="2"/><path d="M15.5 7.4l3.2.9a1.5 1.5 0 0 1 1 1.9L18 18.4"/>' }
};
const IDS = Object.keys(INFO).filter((k) => k !== 'tichu');
const opened = () => IDS.filter((k) => S.games && S.games[k]);   // 여는 게임은 서버(OPEN_GAMES)가 정함 — 화면에 따로 적지 않음
const KIND = [['light', '가볍게'], ['guess', '속이고 맞히기'], ['plan', '느긋하게 전략']];   // INFO 의 t: 로비에서 묶는 갈래
const LV = ['쉬움', '보통', '어려움'];

const $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => [...(el || document).querySelectorAll(s)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
const lsJSON = (k) => { try { return JSON.parse(lsGet(k) || 'null'); } catch (e) { return null; } };
const V = $('#view'), band = $('#band'), toastEl = $('#toast');
const S = { token: '', me: null, off: 0, games: null, tichu: 1.5, lobby: null, trooms: [], route: { n: 'boot' }, room: null, roomId: '', pw: '', rank: {}, mute: lsGet(LS.mute) === '1', still: lsGet(LS.still) === '1' };
const now = () => Date.now() + S.off;
const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const gname = (id) => (INFO[id] ? INFO[id].name : id);
const icon = (id, px = 48) => '<span class="gic" style="--c:' + INFO[id].c + ';width:' + px + 'px;height:' + px + 'px"><svg viewBox="0 0 24 24" aria-hidden="true">' + INFO[id].ic + '</svg></span>';
const av = (name, px = 28) => (FX.avatar ? FX.avatar(name, px) : '');
const bot = (s) => (s.bot ? '<i class="tag">AI</i>' : '');

/* ================= 알림 · 창 · 소리 ================= */
let toastT = 0;
/** 결과는 5초 뒤 사라지고, 오류는 닫을 때까지 남음 (B4) */
function toast(msg, err) {
  clearTimeout(toastT); toastEl.hidden = false; toastEl.className = 'btoast' + (err ? ' err' : '');
  toastEl.innerHTML = '<span>' + esc(msg) + '</span>' + (err ? '<button type="button">닫기</button>' : '');
  if (err) { $('button', toastEl).onclick = () => { toastEl.hidden = true; }; sfx('bad'); } else toastT = setTimeout(() => { toastEl.hidden = true; }, 5000);
  const top = $$('dialog[open]').pop(); (top || document.body).appendChild(toastEl);   // 열린 창이 있으면 그 위에 보이게
}
function clearErr() { if (toastEl.classList.contains('err')) toastEl.hidden = true; }
function ask(t, ok, yes, danger) { (window.JMB_ASK || ((m, o, y) => { if (confirm(m)) y(); }))(t, ok, yes, danger ? 1 : 0); }
/** 폰은 아래에서 올라오는 시트, 넓으면 가운데 창. 바깥 · Esc · 닫기로 닫힘 */
function sheet(title, html, onMount, onClose) {
  const d = document.createElement('dialog'), t0 = performance.now(); let done = false;
  d.className = 'bsheet';
  d.innerHTML = '<div class="shd"><h2 tabindex="-1">' + esc(title) + '</h2><button type="button" class="ibtn" data-x aria-label="닫기"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="sbd">' + html + '</div>';
  const close = () => { if (done) return; done = true; if (d.contains(toastEl)) document.body.appendChild(toastEl); d.close(); d.remove(); if (onClose) onClose(); };
  let down = false;
  d.addEventListener('pointerdown', (e) => { down = e.target === d && performance.now() - t0 > 350; });   // 여는 단추를 두 번 눌러도 바로 닫히지 않게
  d.addEventListener('click', (e) => { if (e.target === d && down) close(); });
  d.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  $('[data-x]', d).onclick = close;
  document.body.appendChild(d); d.showModal(); $('h2', d).focus();
  if (onMount) onMount($('.sbd', d), close);
  return close;
}
/** 지금 보이는 화면 높이 → --app-h (한 화면 게임 · 창 높이). 두 손가락으로 확대한 동안은 그대로 둠 */
function fitH() { const vv = window.visualViewport; if ((vv && vv.scale > 1.01) || innerHeight < 100) return; document.documentElement.style.setProperty('--app-h', innerHeight + 'px'); }
fitH(); addEventListener('resize', fitH); addEventListener('orientationchange', () => setTimeout(fitH, 300)); addEventListener('pageshow', fitH); if (window.visualViewport) visualViewport.addEventListener('resize', fitH);
const closeSheets = () => $$('dialog.bsheet').forEach((d) => $('[data-x]', d).click());
let actx = null;
function tone(f, t, d, type, vol, f2) {
  const o = actx.createOscillator(), g = actx.createGain(), T = actx.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, T); if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + d);
  g.gain.setValueAtTime(.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + .012); g.gain.exponentialRampToValueAtTime(.0001, T + d);
  o.connect(g); g.connect(actx.destination); o.start(T); o.stop(T + d + .05);
}
/** 녹음 소리: sfx.json = {이름: [[크기, base64 mp3], …]} — Kenney(kenney.nl) Casino Audio 1.1 · RPG Audio, CC0. 못 받으면 아래 합성음이 남 */
const REC = {};
(async () => {
  try {
    const d = await (await fetch('sfx.json?v=' + VER, { priority: 'low' })).json(), c = new OfflineAudioContext(1, 1, 44100);
    for (const k in d) REC[k] = await Promise.all(d[k].map(async ([v, b]) => [v, await c.decodeAudioData(Uint8Array.from(atob(b), (x) => x.charCodeAt(0)).buffer)]));
  } catch (e) {}
})();
function sfx(n) {
  if (S.mute || document.hidden || !(navigator.userActivation ? navigator.userActivation.hasBeenActive : true)) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') actx.resume();
    if (REC[n]) {
      const r = REC[n].shift(), s = actx.createBufferSource(), g = actx.createGain(); REC[n].push(r);   // 여러 개면 번갈아
      g.gain.value = r[0]; s.buffer = r[1]; s.connect(g); g.connect(actx.destination); s.start();
    }
    else if (n === 'card') tone(360, 0, .08, 'triangle', .05, 260);
    else if (n === 'chip') { tone(900, 0, .05, 'triangle', .04); tone(1200, .05, .07, 'triangle', .03); }
    else if (n === 'turn') { tone(660, 0, .14, 'sine', .06); tone(880, .12, .2, 'sine', .06); }
    else if (n === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .28, 'triangle', .05));
    else if (n === 'bad') tone(200, 0, .16, 'sine', .05, 150);
    else if (n === 'sword') { tone(2400, 0, .09, 'sawtooth', .018, 700); tone(2900, .09, .1, 'sawtooth', .018, 900); }
    else if (n === 'splash') { tone(520, 0, .2, 'sine', .05, 1100); tone(760, .1, .22, 'sine', .035, 1500); }
    else if (n === 'boom') { tone(150, 0, .35, 'triangle', .1, 45); tone(90, .03, .4, 'sine', .1, 35); }
    else if (n === 'coin') { tone(1320, 0, .07, 'triangle', .04); tone(1760, .07, .16, 'triangle', .04); }
    else if (n === 'tick') tone(1300, 0, .03, 'square', .012);
  } catch (e) {}
}
const haptic = (k) => { if (FX.haptic) FX.haptic(k); };

/* ================= 로그인 (잠만보 · 티츄와 같은 카카오 로그인) ================= */
function session() {
  if (ENV !== 'prod' && lsGet(LS.test)) return { token: lsGet(LS.test), user: { nickname: 'test' } };   // 시험용 계정 (테스트 · 내 PC 에서만, 서버에도 시험 키가 있어야 통함)
  const s = lsJSON(LS.auth); return s && s.token ? s : null;
}
function startKakao() {
  if (!CFG.kakaoRestKey) return toast('카카오 로그인 설정을 찾지 못했어요', true);
  const st = [...crypto.getRandomValues(new Uint32Array(4))].join('');
  lsSet(LS.state, JSON.stringify({ s: st, t: Date.now() }));
  try { sessionStorage.setItem('jmb_after_login', location.pathname + location.hash); } catch (e) {}
  location.href = 'https://kauth.kakao.com/oauth/authorize?client_id=' + encodeURIComponent(CFG.kakaoRestKey) + '&redirect_uri=' + encodeURIComponent(location.origin + ROOT) + '&response_type=code&state=' + encodeURIComponent(st);
}
function renderLogin(msg, code) {
  lobbyClose(); roomClose(); leaveScreen(); closeSheets(); S.route = { n: 'login' }; head('온라인 보드게임', '', true);
  const link = code === 'nolink', left = code === 'left', retry = code === 'retry';
  V.innerHTML = '<div class="login"><div class="lics"></div><h2>잠만보 회원끼리 하는 보드게임</h2><p>티츄처럼 카카오로 로그인하면 바로 들어와요. 기록은 티츄와 합쳐 통합 순위에 올라가요.</p>' +
    (msg ? '<p class="note warn" role="alert">' + esc(msg) + '</p>' : '') +
    (link || left ? '<a class="btn pri" href="' + ROOT + '">잠만보로 가기</a>' : retry ? '<button type="button" class="btn pri" id="again">다시 시도</button>' : '<button type="button" class="btn kakao" id="kakao">카카오 로그인</button>') +
    (left ? '' : '<p class="cap">모임 닉네임이 연결된 활동 회원만 들어올 수 있어요.</p>') + '</div>';
  const k = $('#kakao'); if (k) k.onclick = startKakao;
  fetch(RT + '/ping').then((r) => r.json()).then((j) => { const L = $('.lics'); if (L) L.innerHTML = (j.open || []).filter((x) => IDS.includes(x)).map((x) => icon(x, 56)).join(''); }).catch(() => {});   // 로그인 전에는 여는 게임 그림만 (못 받으면 그림 없이)
  const a = $('#again'); if (a) a.onclick = () => { V.innerHTML = skel(); boot(); };
}
/** 서버가 로그인 문제라고 답했을 때 */
function authFail(e) {
  if (e.code === 'auth') { if (!lsGet(LS.test)) lsSet(LS.auth, null); S.token = ''; }
  renderLogin(e.message, e.code);
}
const isAuth = (c) => c === 'auth' || c === 'nolink' || c === 'left';

/* ================= 서버 ================= */
const NET = '서버와 연결하지 못했어요. 인터넷 연결을 확인해 주세요';
function errOf(j) { const e = new Error((j && j.e) || NET); e.code = (j && j.code) || (j ? '' : 'net'); return e; }
async function api(fn, a) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 20000);
  let j; try { j = await (await fetch(RT + '/api', { method: 'POST', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, a: a || {}, t: S.token }), signal: ac.signal })).json(); } catch (e) { throw errOf(null); } finally { clearTimeout(tm); }
  if (!j.ok) { const e = errOf(j); if (isAuth(e.code)) authFail(e); throw e; }
  return j.r;
}
/** 끊기면 알아채는 연결 하나. 20초마다 ping, 50초 동안 아무것도 안 오면 죽은 것으로 봄 */
function sock(path, on, down) {
  const ws = new WebSocket(RT.replace(/^http/, 'ws') + path), c = { ws, rx: Date.now(), dead: false };
  const die = () => { if (c.dead) return; c.dead = true; clearInterval(hb); try { ws.close(); } catch (e) {} down(); };
  const hb = setInterval(() => { if (ws.readyState === 1) { if (Date.now() - c.rx > 50000) return die(); ws.send('ping'); } else if (Date.now() - c.rx > 15000) die(); }, 20000);
  c.close = () => { c.dead = true; clearInterval(hb); try { ws.close(); } catch (e) {} };
  c.send = (o) => ws.send(JSON.stringify(o));
  c.check = () => { if (c.dead || ws.readyState !== 1) return; const at = Date.now(); try { ws.send('ping'); } catch (e) { return die(); } setTimeout(() => { if (!c.dead && c.rx < at) die(); }, 3000); };
  ws.onmessage = (ev) => { c.rx = Date.now(); let j; try { j = JSON.parse(ev.data); } catch (e) { return; } if (c.dead) return; if (j.now) S.off = j.now - Date.now(); on(j); };
  ws.onclose = die; ws.onopen = () => { c.rx = Date.now(); if (c.onopen) c.onopen(); };
  return c;
}
/* 로비: 목록이 바뀔 때마다 서버가 보내 줌 */
let LB = null, lbFail = 0, lbT = 0;
function lobbyOpen() {
  if (LB) return; clearTimeout(lbT);
  LB = sock('/lobby', (j) => {
    if (j.e) { const e = errOf(j); if (isAuth(e.code)) return authFail(e); lobbyClose(); netBand(true); lbT = setTimeout(lobbyOpen, 5000); if (!S.me) renderLogin(e.message, 'retry'); return; }
    lbFail = 0; netBand(false);
    if (j.me) { S.me = j.me; noteSync(); } const had = opened().join(); if (j.games) { S.games = j.games; S.tichu = j.tichu; }
    if (j.trooms) { S.trooms = j.trooms; if (!j.lobby) return paintRooms(); }
    if (j.lobby) { S.lobby = j.lobby; if (S.route.n === 'boot') return route(); if (had !== opened().join() && /^(home|rank)$/.test(S.route.n)) return route(); if (/^(home|tichu)$/.test(S.route.n)) paintRooms(); if (S.route.n === 'game' && j.games && !$('#make')) route(); }
  }, () => { LB = null; if (S.route.n === 'login' || S.route.n === 'room') return; lbFail++; netBand(true); if (S.route.n === 'boot' && lbFail >= 3) { renderLogin(NET, 'retry'); netBand(false); return; } lbT = setTimeout(lobbyOpen, Math.min(8000, 700 * lbFail)); });
  LB.onopen = () => LB && LB.send({ fn: 'hello', t: S.token });
}
setInterval(() => { if (/^(home|tichu)$/.test(S.route.n) && !document.hidden && LB && LB.ws.readyState === 1 && S.me) LB.send({ fn: 'tichu' }); }, 15000);   // 티츄 방은 다른 서버에 있어 바뀔 때 알려 오지 않음
function lobbyClose() { clearTimeout(lbT); if (LB) { LB.close(); LB = null; } }
/* 방 */
let RM = null, rmFail = 0, rmT = 0, seq = 0; const wait = new Map();
function roomClose() { clearTimeout(rmT); if (RM) { RM.close(); RM = null; } wait.forEach((w) => w.bad(errOf(null))); wait.clear(); }
function roomOpen(id, hello) {
  roomClose();
  const c = RM = sock('/room/' + id, (j) => {
    if (RM !== c) return;
    if (j.bye) { roomClose(); S.room = null; S.roomId = ''; leaveScreen(); closeSheets(); toast(j.bye.e, j.bye.code === 'kicked'); location.replace('#/'); return; }
    if (j.push) return applyRoom(j.push);
    const w = wait.get(j.re); if (!w) return; wait.delete(j.re); clearTimeout(w.tm);
    if (j.ok) w.ok(j.r); else w.bad(errOf(j));
  }, () => { if (RM !== c) return; RM = null; wait.forEach((w) => { clearTimeout(w.tm); w.bad(errOf(null)); }); wait.clear(); if (S.roomId === id && S.route.n === 'room') { rmFail++; netBand(true); rmT = setTimeout(() => join(id), Math.min(5000, 600 * rmFail)); } });
  c.ready = new Promise((ok) => { c.onopen = ok; });
  c.away = noted() ? away() : 0; return raw('hello', noted() ? { ...hello, p: 1, h: c.away } : hello, S.token);
}
function raw(fn, a, t) {
  const c = RM; if (!c) return Promise.reject(errOf(null));
  return new Promise((ok, bad) => {
    const id = ++seq, tm = setTimeout(() => { if (wait.delete(id)) { bad(errOf(null)); if (RM === c) { if (fn === 'hello') c.ws.close(); else c.check(); } } }, 15000);
    wait.set(id, { ok, bad, tm }); c.ready.then(() => { if (!c.dead) c.send({ id, fn, a: a || {}, t }); });
  });
}
/** 방에서 누른 일 하나. 답(방 상태)을 바로 그리고, 거절은 까닭을 보여 준 뒤 던짐 */
async function call(fn, a) {
  try { const r = await raw(fn, a); clearErr(); if (r && r.id) applyRoom(r); return r; } catch (e) { if (isAuth(e.code)) authFail(e); else if (e.code === 'net') netBand(true); else toast(e.message, true); throw e; }
}
const go = (fn, a) => call(fn, a).catch(() => {});
async function join(id) {
  try { const r = await roomOpen(id, { pw: S.pw }); rmFail = 0; netBand(false); if (S.roomId === id) applyRoom(r); } catch (e) {
    if (S.roomId !== id || S.route.n !== 'room' || e.code === 'net') return;
    if (e.code === 'pw') { roomClose(); return askPw(id, e.message, !!S.pw); }
    if (isAuth(e.code)) return authFail(e);
    if (e.code === 'gone' || e.code === 'kicked') { roomClose(); S.room = null; S.roomId = ''; leaveScreen(); closeSheets(); toast(e.message, true); location.replace('#/'); return; }
    roomClose(); netBand(true); rmT = setTimeout(() => join(id), 5000);   // 로그인 확인 서버가 바쁨 등
  }
}
function askPw(id, msg, wrong) {
  V.innerHTML = '<form class="card narrow" id="pwf"><h2>비밀번호가 있는 방이에요</h2><label for="pw">비밀번호</label><input class="inp" id="pw" maxlength="8" autocomplete="off" autocapitalize="off"><p class="ferr" id="pwe">' + (wrong ? esc(msg) : '') + '</p><div class="acts"><a class="btn" href="#/">로비로</a><button class="btn pri">들어가기</button></div></form>';
  $('#pw').focus();
  $('#pwf').onsubmit = (e) => { e.preventDefault(); const v = $('#pw').value.trim(); if (!v) { $('#pwe').textContent = '비밀번호를 입력해 주세요'; $('#pw').focus(); return; } S.pw = v; V.innerHTML = skel(); join(id); };
}
function netBand(on) {
  const inapp = !on && /KAKAOTALK/i.test(navigator.userAgent) && !sessionStorage.getItem('jmb_board_inapp');
  band.hidden = !on && !inapp; band.className = 'band' + (on ? ' warn' : '');
  band.innerHTML = on ? '연결이 끊겼어요. 다시 연결하고 있어요' : inapp ? '<span>카카오톡 안에서는 게임이 멈출 수 있어요</span><a href="kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href) + '">기본 브라우저로 열기</a><button type="button" aria-label="닫기">닫기</button>' : '';
  const b = $('button', band); if (b) b.onclick = () => { try { sessionStorage.setItem('jmb_board_inapp', '1'); } catch (e) {} band.hidden = true; };
}

/* ================= 화면 틀 ================= */
const skel = () => '<div class="skel" aria-label="불러오는 중"><i></i><i></i><i></i></div>';
function head(t, sub, home) {
  $('#ttl').textContent = t; $('#sub').textContent = sub || ''; $('#sub').hidden = !sub;
  $('#back').setAttribute('aria-label', home ? '잠만보 홈으로' : '뒤로');
  const inRoom = S.route.n === 'room' && !!S.room; $('#btnMenu').hidden = $('#btnChat').hidden = !inRoom;
  document.documentElement.toggleAttribute('data-play', inRoom && S.room.status !== 'wait'); if (!inRoom) document.title = '잠만보 온라인 보드게임';
}
const tabs = (on) => '<nav class="tabs" aria-label="화면">' + [['', '놀기'], ['rank', '순위'], ['me', '내 기록']].map(([k, n]) => '<a href="#/' + k + '"' + (k === on ? ' class="on" aria-current="page"' : '') + '>' + n + '</a>').join('') + '</nav>';
function route() {
  const p = location.hash.replace(/^#\/?/, '').split('/'), was = S.route;
  if (was.n === 'room' && !(p[0] === 'room' && p[1] === S.roomId)) exitRoom();
  closeSheets(); window.scrollTo(0, 0);
  if (p[0] === 'room' && /^B[0-9A-Z]{6,14}$/.test(p[1] || '')) return openRoom(p[1]);
  lobbyOpen();
  if (p[0] === 'g' && Object.hasOwn(INFO, p[1]) && p[1] !== 'tichu') { S.route = { n: 'game', id: p[1] }; return renderGame(p[1]); }
  if (p[0] === 'g' && p[1] === 'tichu') { S.route = { n: 'tichu' }; return renderTichu(); }
  if (p[0] === 'rank') { S.route = { n: 'rank' }; return renderRank(); }
  if (p[0] === 'me') { S.route = { n: 'me' }; return renderMine(); }
  S.route = { n: 'home' }; renderHome();
}

/* ---------- 놀기 ---------- */
const howMany = (m) => (m.min === m.max ? m.min + '명(빈자리는 AI)' : m.min + '~' + m.max + '명');
function renderHome() {
  const solo = S.games && !S.games.mighty ? ['mighty'] : [];   // 서버가 마이티 방을 아직 안 열었으면(운영) AI 연습 화면으로
  const show = opened().concat(solo, 'tichu'), kinds = KIND.map(([t, tn]) => [tn, show.filter((k) => INFO[k].t === t)]).filter((x) => x[1].length);
  head('온라인 보드게임', S.me ? S.me.name : '', true);
  V.innerHTML = tabs('') + '<div class="wrap"><section id="rooms" aria-live="polite"></section><section><h2>게임 고르기</h2>' + kinds.map(([tn, ks]) => { return ks.length ? (kinds.length > 1 ? '<h3 class="gk">' + tn + '</h3>' : '') + '<div class="games">' +
    ks.map((k) => { const g = INFO[k], m = S.games && S.games[k]; return '<a class="game" href="' + (solo.includes(k) ? ROOT + k + '/?reset' : '#/g/' + k) + '">' + icon(k) + '<span class="gtx"><b>' + g.name + '</b><small>' + (k === 'tichu' ? '4명(빈자리는 AI) · 40분' : solo.includes(k) ? '나와 AI 4명 · 연습' : (g.like ? '<b class="lk">' + g.like + '</b> ' : '') + (m ? howMany(m) + ' · ' + m.minutes + '분' : '')) + '</small><span>' + g.desc + '</span></span></a>'; }).join('') + '</div>' : ''; }).join('') +
    '</section><section><h2>의견 보내기</h2><div class="fbs">' + Object.keys(FB).map((k) => '<button type="button" data-fb="' + k + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + FB[k].ic + '</svg>' + FB[k].name + '</button>').join('') + '</div></section></div>';
  $$('[data-fb]', V).forEach((b) => { b.onclick = () => openFeedback(b.dataset.fb); });
  paintRooms();
}

/* ---------- 의견 보내기: 게임 추가 요청 · 버그 제보 · 개선 제안 ----------
 * 본체의 '익명 건의' 로 들어감(addPost) → 운영진 알림 · 접수/검토중/완료 · 답변을 그대로 씀. 이 서버(board_rt)는 거치지 않음 */
const FB = {
  game: { name: '게임 추가 요청', ph: '하고 싶은 게임 이름과 까닭을 적어 주세요', ic: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8.5v7M8.5 12h7"/>' },
  bug: { name: '버그 제보', ph: '무엇을 했을 때 어떻게 되었는지 적어 주세요', ic: '<path d="M8 9a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0zM9.5 5.5 8 3.500M14.500 5.500 16 3.500M8 11H4M20 11h-4M8 15l-3 2.500M16 15l3 2.500M8 8 5 6M16 8l3-2"/>' },
  idea: { name: '개선 제안', ph: '바꾸면 좋을 점을 적어 주세요', ic: '<path d="M9 17.500h6M10 20.500h4M8.500 14.500a6 6 0 1 1 7 0c-.6.5-.9 1.200-.9 3h-5.200c0-1.800-.3-2.500-.9-3z"/>' }
};
const fbD = { t: '', g: '', nick: true };   // 쓰던 글: 창을 닫거나 보내기에 실패해도 남음
function fbInfo(r) {   // 버그를 찾는 데 필요한 것만
  const app = $('#app').getBoundingClientRect(), vv = window.visualViewport;
  return ['화면 v' + VER + (ENV === 'prod' ? '' : ' (' + ENV + ')') + (r ? ' · 방 ' + r.id + ' · ' + (r.status === 'play' ? '게임 중' : r.status) : ''),
    '크기 ' + innerWidth + 'x' + innerHeight + ' · 문서 ' + document.documentElement.clientHeight + ' · 보임 ' + (vv ? Math.round(vv.height) + ' x' + vv.scale.toFixed(2) : '-') + ' · 판 끝 ' + Math.round(app.bottom) + ' · 화면 ' + screen.width + 'x' + screen.height + ' · 글자 ' + parseFloat(getComputedStyle(document.documentElement).fontSize) + (matchMedia('(display-mode: standalone)').matches ? ' · 앱' : ''),
    navigator.userAgent.slice(0, 180)].join('\n');
}
function openFeedback(kind) {
  const r = S.route.n === 'room' ? S.room : null, info = fbInfo(r); let k = kind, busy = false; if (r) fbD.g = r.gid;
  sheet('의견 보내기', '<form class="fb"><div class="seg" role="group" aria-label="종류">' + Object.keys(FB).map((x) => '<button type="button" data-v="' + x + '">' + FB[x].name + '</button>').join('') + '</div>' +
    '<label class="sel" id="fbgl">어느 게임인가요?<select class="inp" id="fbg"><option value="">게임과 상관없음</option>' + [...new Set([fbD.g, ...opened(), 'tichu'])].filter(Boolean).map((x) => '<option value="' + x + '"' + (x === fbD.g ? ' selected' : '') + '>' + gname(x) + '</option>').join('') + '</select></label>' +
    '<div class="fld"><label for="fbt">내용</label><textarea class="inp" id="fbt" maxlength="600" required></textarea></div>' +
    (S.me ? '<label class="chk"><input type="checkbox" id="fbn"' + (fbD.nick ? ' checked' : '') + '> 내 닉네임(' + esc(S.me.name) + ')도 함께 보내기</label>' : '') +
    '<p class="cap"><span id="fbc"></span>운영진에게 전달돼요. 답변은 잠만보 소통의 ‘익명 건의’에 올라오고, 답변이 공개되면 보낸 글도 함께 보여요.</p><p class="err" role="alert"></p><button type="submit" class="btn pri">보내기</button></form>', (el, close) => {
    const t = $('#fbt', el), g = $('#fbg', el), n = $('#fbn', el), er = $('.err', el), go = $('[type=submit]', el);
    const show = () => { $$('.seg button', el).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === k)); t.placeholder = FB[k].ph; $('#fbgl', el).hidden = k === 'game'; $('#fbc', el).textContent = k === 'bug' ? '화면 크기 · 기기 종류' + (r ? ' · 방 번호' : '') + '도 함께 보내요. ' : ''; go.disabled = busy || !t.value.trim(); };
    t.value = fbD.t; $('.seg', el).onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) { k = b.dataset.v; show(); } }; t.oninput = () => { fbD.t = t.value; show(); }; g.onchange = () => { fbD.g = g.value; }; if (n) n.onchange = () => { fbD.nick = n.checked; };
    $('.fb', el).onsubmit = async (e) => {
      e.preventDefault(); if (busy || !t.value.trim()) return; busy = true; go.textContent = '보내는 중'; er.textContent = ''; show();
      const body = '[보드게임 ' + FB[k].name + ']' + (k !== 'game' && g.value ? ' ' + gname(g.value) : '') + (n && n.checked ? '\n보낸 사람: ' + S.me.name : '') + '\n\n' + t.value.trim() + (k === 'bug' ? '\n\n' + info : '');
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 30000); let j = null;
      try { j = await (await fetch(CFG.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'addPost', args: ['건의', '', body.slice(0, 1000), ''], slim: 1, env: ENV !== 'prod' ? 'beta' : undefined }), signal: ac.signal })).json(); } catch (x) {} finally { clearTimeout(tm); }
      if (j && j.ok) { fbD.t = ''; close(); toast('보냈어요. 운영진이 확인할게요.'); return; }
      busy = false; go.textContent = '다시 보내기'; er.textContent = j ? j.e || '보내지 못했어요.' : '보냈는지 확인하지 못했어요. 연결을 확인하고 다시 보내 주세요.'; show();
    };
    show();
  });
}
function paintRooms() {
  const el = $('#rooms'); if (!el) return;
  const only = S.route.n === 'tichu', L = S.lobby && (only ? [] : S.lobby).concat(S.trooms).sort((a, b) => (b.mine - a.mine) || ((a.st === 'wait' ? 0 : 1) - (b.st === 'wait' ? 0 : 1)) || (b.upd - a.upd)), st = { wait: '기다리는 중', play: '게임 중', end: '끝난 판' };
  const row = (r) => {
    const n = r.seats.filter(Boolean).length, full = n >= r.cap;
    return '<li><a class="room' + (r.mine ? ' mine' : '') + '" href="' + (r.gid === 'tichu' ? ROOT + 'tichu/' : '') + '#/room/' + r.id + '">' + icon(r.gid, 40) + '<span class="gtx"><b>' + esc(r.name) + '</b><small>' + gname(r.gid) + ' · ' + n + '/' + r.cap + '명' + (r.lock ? ' · 비밀번호' : '') + '</small><small class="who">' + r.seats.filter(Boolean).map((s) => esc(s.n)).join(', ') + '</small></span><span class="st">' + (r.st === 'play' && r.brief ? esc(r.brief) : st[r.st]) + '<em>' + (r.mine ? '이어서 하기' : r.st === 'wait' && !full ? '들어가기' : '구경하기') + '</em></span></a></li>';
  };
  const key = JSON.stringify(L && L.map(({ upd, ...x }) => x)); if (el.dataset.k === key) return; el.dataset.k = key || '';
  el.innerHTML = '<h2>열린 방</h2>' + (!L ? skel() : L.length ? '<ul class="rooms">' + L.map(row).join('') + '</ul>' : '<p class="empty">' + (only ? '지금 열린 티츄 방이 없어요. 방을 만들거나 AI와 연습해 보세요.' : '지금 열린 방이 없어요. 아래에서 게임을 골라 방을 만들거나 AI와 연습해 보세요.') + '</p>');
}

/* ---------- 게임 하나: 방 만들기 · 연습 · 규칙 ---------- */
const seg = (name, vals, cur) => vals.length <= 5
  ? '<div class="seg" role="group" data-k="' + name + '">' + vals.map(([v, n]) => '<button type="button" data-v="' + esc(v) + '" aria-pressed="' + (String(v) === String(cur)) + '">' + esc(n) + '</button>').join('') + '</div>'
  : '<select class="inp" data-k="' + name + '">' + vals.map(([v, n]) => '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select>';
const field = (n, html, cap) => '<div class="fld" role="group" aria-label="' + esc(n) + '"><b>' + esc(n) + '</b>' + html + (cap ? '<small>' + cap + '</small>' : '') + '</div>';
const secs = (s) => (!s ? '제한 없음' : s < 60 ? s + '초' : s % 60 ? Math.floor(s / 60) + '분 ' + (s % 60) + '초' : s / 60 + '분');
function optForm(gid, o, room) {
  const m = S.games[gid], caps = []; for (let i = m.min; i <= m.max; i++) caps.push([i, i + '명']);
  return field('자리', seg('cap', caps, o.cap)) + m.opts.map((x) => field(x.name, seg('g.' + x.k, x.vals, o.g[x.k]))).join('') +
    field('차례 시간', seg('timer', [0, 30, 60, 90, 120, 180, 300].concat([0, 30, 60, 90, 120, 180, 300].includes(o.timer) ? [] : [o.timer]).sort((a, b) => a - b).map((s) => [s, secs(s)]), o.timer), '시간이 끝나면 자동으로 무난한 선택을 해요') +
    field('AI 실력', seg('lv', LV.map((n, i) => [i, n]), o.lv)) +
    '<details class="more"' + (room && (o.lock || o.hide) ? ' open' : '') + '><summary>방 이름 · 비밀번호</summary>' +
    '<div class="fld"><label for="oname">방 이름 (선택)</label><input class="inp" id="oname" maxlength="24" value="' + esc(room ? room.name : '') + '" autocomplete="off"></div>' +
    '<div class="fld"><label for="opw">비밀번호 (선택)</label><input class="inp" id="opw" maxlength="8" autocomplete="off" autocapitalize="off" value=""><small>' + (o.lock ? '지금 비밀번호가 걸려 있어요. 비워 두면 그대로예요. ' : '') + '영문 · 숫자 8자까지</small></div>' +
    (o.lock ? '<label class="chk"><input type="checkbox" id="ounl"> 비밀번호 없애기</label>' : '') +
    '<label class="chk"><input type="checkbox" id="ohide"' + (o.hide ? ' checked' : '') + '> 목록에 안 보이게 (초대 링크로만)</label></details>';
}
function bindOpt(el) { el.addEventListener('click', (e) => { const b = e.target.closest('.seg button'); if (b) $$('button', b.parentNode).forEach((x) => x.setAttribute('aria-pressed', x === b)); }); }
function readOpt(el) {
  const o = { g: {} };
  $$('[data-k]', el).forEach((x) => { const v = x.tagName === 'SELECT' ? x.value : ($('[aria-pressed=true]', x) || {}).dataset.v, k = x.dataset.k; if (k.startsWith('g.')) o.g[k.slice(2)] = v; else o[k] = +v; });
  const nm = $('#oname', el), pw = $('#opw', el), un = $('#ounl', el); if (nm) o.name = nm.value.trim();
  if (pw && pw.value.trim() && !/^[0-9a-zA-Z]+$/.test(pw.value.trim())) { toast('비밀번호는 영문과 숫자로 8자까지예요', true); pw.closest('details').open = true; pw.focus(); return null; }
  if (pw && pw.value.trim()) o.pw = pw.value.trim(); else if (un && un.checked) o.pw = '';
  o.hide = !!($('#ohide', el) || {}).checked; return o;
}
function renderGame(id) {
  const g = INFO[id], m = S.games && S.games[id]; head(g.name, g.like, false);
  if (!m) { V.innerHTML = S.games ? '<div class="wrap"><p class="empty">지금은 열지 않은 게임이에요. <a href="#/">다른 게임 보기</a></p></div>' : skel(); return; }
  const sv = (lsJSON(LS.opt) || {})[id] || {}, o = { cap: sv.cap >= m.min && sv.cap <= m.max ? sv.cap : Math.max(m.min, Math.min(4, m.max)), timer: sv.timer == null ? m.timer : sv.timer, lv: sv.lv == null ? 1 : sv.lv, g: {} };
  m.opts.forEach((x) => { const v = (sv.g || {})[x.k]; o.g[x.k] = x.vals.some((y) => String(y[0]) === String(v)) ? v : x.def; });
  V.innerHTML = '<div class="wrap two"><section class="card"><div class="ghead">' + icon(id, 56) + '<div><h2>' + g.name + '</h2><p>' + g.desc + '</p><small>' + howMany(m) + ' · 약 ' + m.minutes + '분 · 시즌 점수 ' + m.weight + '배</small></div></div>' + optForm(id, o) +
    '<div class="acts cta"><button type="button" class="btn" id="solo">AI와 연습</button><button type="button" class="btn pri" id="make">방 만들기</button></div><p class="cap">AI와 연습한 판은 내 기록에만 남고 순위에는 들어가지 않아요.' + (id === 'mighty' ? ' <a href="' + ROOT + 'mighty/?reset">혼자 하는 마이티와 모임 랭킹 보기</a>' : '') + '</p></section><section class="card rules" id="rules"><h2>규칙</h2>' + skel() + '</section></div>';
  bindOpt(V);
  const make = async (practice, b) => {
    const a = readOpt(V); if (!a) return; lsSet(LS.opt, JSON.stringify({ ...(lsJSON(LS.opt) || {}), [id]: { cap: a.cap, timer: a.timer, lv: a.lv, g: a.g } }));
    $$('.acts button', V).forEach((x) => { x.disabled = true; }); const was = b.textContent; b.textContent = '만드는 중…';
    const rid = 'B' + Date.now().toString(36).toUpperCase().slice(-7) + [...crypto.getRandomValues(new Uint8Array(3))].map((x) => (x % 36).toString(36).toUpperCase()).join('');
    try { const r = await roomOpen(rid, { create: { ...a, gid: id, practice: practice ? 1 : 0 } }); S.pw = ''; S.room = r; S.roomId = rid; location.hash = '#/room/' + rid; } catch (e) { roomClose(); if (isAuth(e.code)) return authFail(e); toast(e.message, true); $$('.acts button', V).forEach((x) => { x.disabled = false; }); b.textContent = was; }
  };
  $('#solo').onclick = (e) => make(true, e.currentTarget); $('#make').onclick = (e) => make(false, e.currentTarget);
  loadMod(id).then((M) => { const r = $('#rules'); if (r && S.route.id === id) r.innerHTML = '<h2>규칙</h2>' + M.rules(); }, () => { const r = $('#rules'); if (r) r.innerHTML = '<h2>규칙</h2><p class="empty">규칙을 불러오지 못했어요.</p>'; });
}
/* 티츄는 화면 · 서버 · 기록이 따로 있음 → 여기서는 입구만. 나가면 이 화면으로 돌아옴(tichu/app.js 의 toLobby) */
function renderTichu() {
  const g = INFO.tichu, t = ROOT + 'tichu/#/'; head(g.name, '', false);
  V.innerHTML = '<div class="wrap two"><section class="card"><div class="ghead">' + icon('tichu', 56) + '<div><h2>티츄</h2><p>' + g.desc + '</p><small>4명(빈자리는 AI) · 약 40분 · 시즌 점수 ' + S.tichu + '배</small></div></div>' +
    '<div class="acts cta"><a class="btn" href="' + t + 'ai">AI와 연습</a><a class="btn pri" href="' + t + 'make">방 만들기</a></div><p class="cap">티츄 화면으로 이어지고, 나가면 여기로 돌아와요. 전적과 레벨은 티츄에 그대로 쌓여요.</p>' +
    '<div class="acts"><a class="btn" href="' + t + 'me">내 전적</a><a class="btn" href="' + t + 'rank">티츄 순위</a><a class="btn" href="' + t + 'rules">규칙</a></div>' + noteLine(1) + '</section><section id="rooms" aria-live="polite"></section></div>';
  const nb = $('#note'); if (nb) nb.onclick = noteToggle; paintRooms();
}
const MODS = {};
function loadMod(id) {
  if (MODS[id]) return MODS[id];
  const css = new Promise((ok, bad) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'games/' + id + '.css?v=' + VER; l.onload = ok; l.onerror = bad; document.head.appendChild(l); });
  return (MODS[id] = Promise.all([import('./games/' + id + '.js?v=' + VER), css]).then(([m]) => m.default, (e) => { delete MODS[id]; throw e; }));
}

/* ================= 방 ================= */
let G = null, shown = '', turnKey = '', chatSeen = 0, chatOpen = null, leaving = false;   // G: 그려 둔 게임판 {id, gid, mod}
/* 앉아서 하는 동안 폰 화면이 꺼지지 않게 (남의 차례를 기다릴 때). 탭을 가리면 브라우저가 스스로 풀어서, 돌아오면 다시 켬 */
let lock = null, lockOn = false;
function awake(on) {
  lockOn = on; if (!on) { if (lock && lock.release) { const l = lock; lock = null; l.release().catch(() => {}); } return; }
  if (lock || document.hidden || !navigator.wakeLock) return;
  lock = {}; navigator.wakeLock.request('screen').then((l) => { if (!lockOn) { lock = null; l.release().catch(() => {}); return; } lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); }, () => { lock = null; });
}
const awakeRoom = () => { const r = S.room, s = r && r.me >= 0 ? r.seats[r.me] : null; awake(S.route.n === 'room' && !!s && r.status === 'play' && !s.afk); };
function leaveScreen() { awake(false); delete document.documentElement.dataset.fit; if (G && G.mod) try { G.mod.destroy(); } catch (e) { console.error(e); } G = null; }
function openRoom(id) {
  lobbyClose(); S.route = { n: 'room' }; shown = turnKey = ''; leaving = false; chatTick.told = 0;
  const r = S.room && S.room.id === id ? S.room : null;
  S.roomId = id; if (!r) { S.room = null; S.pw = ''; }
  chatSeen = r ? r.chat.reduce((a, c) => Math.max(a, c.i), 0) : -1; head(r ? r.name : '방', '', false);
  if (r && RM) { V.innerHTML = ''; return applyRoom(r); }
  V.innerHTML = skel(); join(id);
}
/** 주소가 바뀌어 방 화면을 떠남: 기다리는 방 · 끝난 방이면 자리에서 일어나고, 게임 중이면 자리를 둠(로비에서 이어서 하기) */
function exitRoom() {
  if (S.roomId) clearErr();   // 내보내짐 · 닫힘(roomId 를 먼저 비움)의 까닭은 로비에서도 남겨 둠
  const r = S.room; if (r && RM && !leaving && r.me >= 0 && r.status !== 'play') try { RM.send({ id: ++seq, fn: 'leave', a: { from: r.status } }); } catch (e) {}
  const c = RM; RM = null; if (c) setTimeout(c.close, 300);
  clearTimeout(rmT); wait.clear(); leaveScreen(); S.room = null; S.roomId = ''; S.pw = ''; rmFail = 0; netBand(false);
}
const seatName = (i) => { const s = S.room && S.room.seats[i]; return s ? s.name : '?'; };
const seatColor = (i) => 'var(--seat-' + ((i % 10) + 10) % 10 + ')';
function applyRoom(r) {
  if (S.route.n !== 'room' || r.id !== S.roomId || (S.room && S.room.id === r.id && r.v < S.room.v)) return;   // 늦게 온 예전 상태는 버림
  const was = S.room; S.room = r; netBand(false);
  head(r.name, gname(r.gid) + (r.watch.length ? ' · 구경 ' + r.watch.length + '명' : ''), false);
  if (r.status === 'wait') { leaveScreen(); shown = ''; paintWait(r); } else paintPlay(r);
  awakeRoom(); see(); chatTick(r, was); if (chatOpen) chatOpen();
  if (r.status === 'end' && shown !== r.matchId) { shown = r.matchId; setTimeout(() => { if (S.room && S.room.matchId === r.matchId) showResult(true); }, REDUCED ? 0 : 900); } else if (resultPaint) resultPaint();
}
/* ---------- 기다리는 방 ---------- */
function paintWait(r) {
  const n = r.seats.filter(Boolean).length, m = (S.games && S.games[r.gid]) || null, min = m ? m.min : 2, sig = JSON.stringify([r.seats, r.opt, r.host, r.me, r.name, r.watch, noted()]);
  if (V.dataset.w === r.id + sig && $('.seats', V)) return; V.dataset.w = r.id + sig;
  const f = document.activeElement, fk = f && f !== V && V.contains(f) ? (f.id ? '#' + f.id : ['sit', 'bot', 'kick'].filter((k) => f.dataset[k] !== undefined).map((k) => '[data-' + k + '="' + f.dataset[k] + '"]').join('')) : null;
  const o = r.opt, optTx = [...(m ? m.opts.map((x) => x.name + ' ' + ((x.vals.find((y) => String(y[0]) === String(o.g[x.k])) || [])[1] || '')) : []), '차례 ' + secs(o.timer), 'AI ' + LV[o.lv], ...(o.lock ? ['비밀번호 있음'] : []), ...(o.hide ? ['목록에 숨김'] : [])];
  V.innerHTML = '<div class="wrap two"><section class="card"><div class="ghead">' + icon(r.gid, 48) + '<div><h2>' + gname(r.gid) + '</h2><small>' + esc(optTx.join(' · ')) + '</small></div></div><h3 id="seath" tabindex="-1">자리 ' + n + '/' + r.seats.length + '</h3><ul class="seats">' +
    r.seats.map((s, i) => '<li class="' + (s ? '' : 'none') + (i === r.me ? ' me' : '') + '">' + (s ? av(s.name, 32) + '<span class="nm">' + esc(s.name) + '<small>' + (s.host ? '방장' : s.bot ? 'AI ' + LV[o.lv] : s.on ? '준비됨' : '연결 끊김') + '</small></span>' + (r.host && i !== r.me ? '<button type="button" class="btn sm" data-kick="' + i + '" aria-label="' + esc(s.name) + (s.bot ? ' 빼기' : ' 내보내기') + '">' + (s.bot ? '빼기' : '내보내기') + '</button>' : '')
      : '<span class="nm">빈자리</span>' + (r.me < 0 ? '<button type="button" class="btn sm" data-sit="' + i + '">앉기</button>' : r.host ? '<button type="button" class="btn sm" data-bot="' + i + '">AI 넣기</button>' : '')) + '</li>').join('') + '</ul>' +
    (r.watch.length ? '<p class="cap">구경: ' + r.watch.map(esc).join(', ') + '</p>' : '') +
    '<div class="acts"><button type="button" class="btn" id="inv">초대 링크 보내기</button>' + (r.host ? '<button type="button" class="btn" id="opt">방 설정</button>' : '') + '</div>' + (r.me >= 0 ? noteLine() : '') +
    '<div class="acts cta">' + (r.host ? '<button type="button" class="btn pri" id="start"' + (n < min ? ' disabled' : '') + '>게임 시작</button>' : r.me < 0 && n < r.seats.length ? '<button type="button" class="btn pri" data-sit="">자리에 앉기</button>' : '') + '</div>' +
    '<p class="cap">' + (r.host ? (n < min ? '최소 ' + min + '명이 있어야 시작할 수 있어요. 빈자리에 AI를 넣어도 돼요.' : '앉는 순서는 시작할 때 무작위로 섞어요.') : r.me < 0 ? '구경하는 중이에요.' : esc(r.hostName) + '님이 시작하기를 기다리고 있어요.') + '</p></section><section class="card rules" id="rules"><h2>규칙</h2></section></div>';
  if (fk !== null) ((fk && $(fk, V)) || $('#seath')).focus({ preventScroll: true });   // 다시 그려도 누르던 자리를 잃지 않게 (키보드 · 화면 읽어주기)
  $$('[data-kick]').forEach((b) => { b.onclick = () => { const i = +b.dataset.kick, s = r.seats[i]; if (s.bot) go('kick', { seat: i }); else ask(s.name + '님을 내보낼까요?\n' + (s.on ? '이 방에는 다시 들어올 수 없어요' : '연결이 끊긴 상태예요. 돌아오면 다시 앉을 수 있어요'), '내보내기', () => go('kick', { seat: i, n: s.name }), true); }; });
  $$('[data-bot]').forEach((b) => { b.onclick = () => go('bot', { seat: +b.dataset.bot }); });
  $$('[data-sit]').forEach((b) => { b.onclick = () => go('join', b.dataset.sit === '' ? {} : { seat: +b.dataset.sit }); });
  $('#inv').onclick = invite; const nb = $('#note'); if (nb) nb.onclick = noteToggle;
  const op = $('#opt'); if (op) op.onclick = () => sheet('방 설정', optForm(r.gid, r.opt, r) + '<div class="acts cta"><button type="button" class="btn pri" id="osave">저장</button></div>', (el, close) => { bindOpt(el); $('#osave', el).onclick = () => { const a = readOpt(el); if (a) call('opt', a).then(() => { close(); toast('방 설정을 바꿨어요'); }, () => {}); }; });
  const st = $('#start'); if (st) st.onclick = () => { st.disabled = true; call('start').catch(() => { st.disabled = false; }); };
  loadMod(r.gid).then((M) => { const x = $('#rules'); if (x) x.innerHTML = '<h2>규칙</h2>' + M.rules(); }, () => {});
}
function invite() {
  const url = location.origin + location.pathname + '#/room/' + S.roomId, r = S.room, text = '잠만보 ' + gname(r.gid) + ' 같이 해요 · ' + r.name;
  const copy = () => navigator.clipboard.writeText(url).then(() => toast('초대 링크를 복사했어요'), () => window.JMB_ASK && window.JMB_ASK('초대 링크\n아래 주소를 복사해 주세요', '', null, 0, url));
  if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ title: '잠만보 보드게임', text, url }).catch((e) => { if (e.name !== 'AbortError') copy(); }); else copy();
}
/* ---------- 게임 중 ---------- */
function paintPlay(r) {
  delete V.dataset.w;
  if (!G || G.id !== r.id || G.match !== r.matchId) {
    leaveScreen(); G = { id: r.id, gid: r.gid, match: r.matchId, mod: null }; const mine = G;
    V.innerHTML = '<div class="play" data-t="' + r.gid + '"><div class="status" id="status"><span id="stx" role="status" aria-live="polite"></span><b id="cnt" aria-hidden="true"></b><span id="sbt"></span></div><div class="g g-' + r.gid + '" id="board">' + skel() + '</div><div class="nxt" id="nxt"></div></div>';
    loadMod(r.gid).then((M) => {
      if (G !== mine) return; const root = $('#board'); root.innerHTML = ''; if (M.fit) document.documentElement.dataset.fit = 1;
      mine.mod = M.mount(root, {
        send: (m) => call('act', { m, k: S.room.key }), name: seatName, color: seatColor, esc, toast, ask, sheet: (t, h, f) => sheet(t, h, f), sfx, haptic, now, chat: openChat, get hint() { return S.room && S.room.hint ? () => call('hint').then((x) => x.m) : null; }, get reduced() { return REDUCED || S.still; }
      });
      paintPlay(S.room);
      const seen = lsJSON(LS.seen) || {}; if (S.room.me >= 0 && S.room.status === 'play' && !seen[r.gid]) { seen[r.gid] = 1; lsSet(LS.seen, JSON.stringify(seen)); showRules(); }
    }, () => { if (G === mine) { G = null; $('#board').innerHTML = '<p class="empty">게임 화면을 불러오지 못했어요.</p><div class="acts"><button type="button" class="btn pri" id="re">다시 불러오기</button></div>'; $('#re').onclick = () => applyRoom(S.room); } });
  }
  if (G && G.mod) try { G.mod.update(r.g, { me: r.me, status: r.status, seats: r.seats, paused: r.paused }); } catch (e) { console.error('게임판 그리기 오류', e); }
  paintStatus(r);
}
function paintStatus(r) {
  const el = $('#status'); if (!el) return;
  const g = r.g || {}, pend = g.pend || [], mine = r.me >= 0 && pend.includes(r.me), st = r.me >= 0 ? r.seats[r.me] : null, P = r.paused;
  let t = '', b = '';
  if (r.status === 'end') { t = '게임이 끝났어요'; b = '<button type="button" class="btn sm" data-a="res">결과 보기</button>'; }
  else if (st && st.afk) { t = '자리를 비운 동안 자동으로 진행하고 있어요'; b = '<button type="button" class="btn pri sm" data-a="back">직접 하기</button>'; }
  else if (P) { const hs = r.seats.filter((s) => s && !s.bot && !s.afk).length, d = P.done.includes(r.me); t = P.ready ? (d ? '다른 사람을 기다리고 있어요 (' + P.done.length + '/' + hs + ')' : '결과를 확인하고 계속해 주세요') : '잠시 뒤 이어져요'; if (P.ready && r.me >= 0 && !d) b = '<button type="button" class="btn pri sm" data-a="ready">계속</button>'; }
  else if (mine) t = '내 차례예요';
  else if (pend.length === 1) t = seatName(pend[0]) + '님 차례예요';
  else if (pend.length) t = pend.length + '명이 고르고 있어요';
  else if (g.waiting) t = g.waiting + '명이 남았어요';   // 누구인지는 숨기는 단계 (늑대마을의 밤)
  if (r.canBack && r.status === 'play') b = '<button type="button" class="btn pri sm" data-a="join">내 자리로</button>';
  else if (r.me < 0 && r.status === 'play') t = '구경 중 · ' + t;
  el.className = 'status' + (mine && !(st && st.afk) ? ' my' : ''); const tx = $('#stx'); if (tx.textContent !== t) tx.textContent = t;
  // '계속' · '결과 보기' 는 카드를 내던 손 가까이(게임판 아래), 나머지는 위 줄 오른쪽
  const low = /data-a="(ready|res)"/.test(b); for (const [sb, h] of [[$('#sbt'), low ? '' : b], [$('#nxt'), low ? b : '']]) if (sb.innerHTML !== h) { sb.innerHTML = h; const x = $('button', sb); if (x) x.onclick = () => { const a = x.dataset.a; if (a === 'res') showResult(); else { x.disabled = true; call(a).catch(() => { x.disabled = false; }); } }; }
  const k = mine && r.status === 'play' ? r.matchId + r.key : ''; if (k && k !== turnKey && !(st && st.afk)) { sfx('turn'); haptic('turn'); if (!turnKey) turnPop(); } turnKey = k; if (!k && $('.tpop')) $('.tpop').remove();
  document.title = (mine ? '● 내 차례 · ' : '') + gname(r.gid); tick();
}
/** 남의 차례에서 내 차례로 막 바뀐 때: 게임판 가운데에 1초쯤 크게 (움직임 줄이기면 안 띄움. 위 줄과 테두리는 늘 있음) */
function turnPop() {
  const p = $('.play'); if (!p || REDUCED || S.still) return; $$('.tpop', p).forEach((x) => x.remove());
  const d = document.createElement('div'); d.className = 'tpop'; d.setAttribute('aria-hidden', 'true'); d.textContent = '내 차례예요'; d.onanimationend = () => d.remove(); p.appendChild(d);
}
function tick() {
  const c = $('#cnt'), r = S.room; if (!c || !r) return;
  const end = r.paused ? r.paused.until : r.dl, left = Math.max(0, Math.ceil((end - now()) / 1000)), on = r.status === 'play' && end && !(r.paused && left > 90);
  const t = on ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') : ''; if (c.textContent === t) return; c.textContent = t;
  const hot = on && !r.paused && left <= 10; c.classList.toggle('hot', !!hot); if (hot && left > 0 && r.me >= 0 && r.g.pend.includes(r.me)) sfx('tick');
}
setInterval(tick, 250);
/* ---------- 결과 ---------- */
let resultPaint = null;
function showResult(first) {
  const r = S.room; if (!r || !r.res || resultPaint) return;
  closeSheets();
  const rows = r.res.rows.slice().sort((a, b) => a.rank - b.rank || a.seat - b.seat), my = rows.find((x) => x.seat === r.me);
  if (first && my) { sfx(my.rank === 1 ? 'win' : 'turn'); if (my.rank === 1 && FX.celebrate && !REDUCED) try { FX.celebrate({ kind: 'win' }); } catch (e) {} }
  const team = (INFO[r.gid] || {}).team;   // 편 게임: 등수 대신 승패
  sheet(my ? (team ? (my.rank === 1 ? '이겼어요' : '졌어요') : my.rank === 1 ? '1등이에요' : my.rank + '등으로 끝났어요') : '게임 결과', '<ol class="res">' + rows.map((x) => { const s = r.seats[x.seat]; return '<li class="' + (x.seat === r.me ? 'me' : '') + '"><span class="rk">' + (team ? (x.rank === 1 ? '승' : '패') : x.rank) + '</span>' + av(s.name, 32) + '<span class="nm">' + esc(s.name) + bot(s) + '<small>' + x.parts.map((p) => esc(p[0]) + ' ' + p[1]).join(' · ') + '</small></span>' + (team ? '' : '<b>' + num(x.score) + '점</b>') + '</li>'; }).join('') + '</ol><p class="cap" id="rsv"></p><div class="acts cta"><button type="button" class="btn" id="rhome">로비로</button>' + (r.me >= 0 ? '<button type="button" class="btn pri" id="rmore">한 판 더</button>' : '') + '</div>', (el, close) => {
    const hs = r.seats.filter((s) => s && !s.bot).length;
    resultPaint = () => { const n = S.room; if (!n || n.matchId !== r.matchId || n.status === 'play') return close(); const b = $('#rmore', el); if (b && n.status === 'wait') b.textContent = '대기방 보기'; $('#rsv', el).textContent = n.saved === 'retry' ? '기록을 저장하지 못해 다시 시도하고 있어요. 자동으로 이어서 저장해요.' : n.saved === 'ok' ? (hs < 2 ? '내 기록에 저장했어요. 사람이 둘 이상인 판만 순위에 올라가요.' : '기록을 저장했어요. 통합 순위에 바로 올라가요.') : '기록을 저장하고 있어요…'; };
    resultPaint(); $('#rhome', el).onclick = () => { close(); location.hash = '#/'; };
    const m = $('#rmore', el); if (m) m.onclick = () => { if (S.room && S.room.status === 'wait') return close(); m.disabled = true; call('again').then(close, () => { m.disabled = false; }); };
  }, () => { resultPaint = null; });
}
const showRules = () => loadMod(S.room.gid).then((M) => sheet(gname(S.room.gid) + ' 규칙', '<div class="rules">' + M.rules() + '</div>'), () => toast('규칙을 불러오지 못했어요', true));
/* ---------- 채팅 · 메뉴 ---------- */
function chatTick(r, was) {
  const last = r.chat.reduce((a, c) => Math.max(a, c.i), 0); if (chatSeen < 0 || (was && was.id !== r.id)) chatSeen = last;
  if (chatOpen) { chatSeen = last; } else { const fresh = r.chat.filter((c) => c.i > chatSeen && c.n && c.n !== (S.me && S.me.name)); if (fresh.length && fresh[fresh.length - 1].i > (chatTick.told || 0)) { const c = fresh[fresh.length - 1]; chatTick.told = c.i; if (toastEl.hidden || !toastEl.classList.contains('err')) toast(c.n + ': ' + c.m); } $('#btnChat .dot').hidden = !fresh.length; }
}
let chatDraft = null;   // 쓰던 글: 판이 끝나 결과 창이 뜨거나 창을 닫아도 같은 방에서 다시 열면 이어 씀
const QUICK = ['안녕하세요', '좋아요', '아깝다', '잠깐만요', '고마워요', '한 판 더 해요'];
function openChat() {
  if (chatOpen) return; chatTick.told = 0; $('#btnChat .dot').hidden = true;
  const line = (c) => (c.n ? '<li><b' + (c.s >= 0 ? ' style="--sc:' + seatColor(c.s) + '" class="sc"' : '') + '>' + esc(c.n) + '</b>' + esc(c.m) + '</li>' : '<li class="sys">' + esc(c.m) + '</li>');
  sheet('채팅', '<ul class="chat" id="clist" aria-live="polite"></ul><div class="cq" role="group" aria-label="바로 보내기">' + QUICK.map((t) => '<button type="button" class="btn sm">' + t + '</button>').join('') + '</div><form class="cform" id="cf"><input class="inp" id="ci" maxlength="100" aria-label="채팅 내용" placeholder="메시지" autocomplete="off" enterkeyhint="send"><button class="btn pri">보내기</button></form>', (el) => {
    chatOpen = () => { const u = $('#clist', el), end = u.scrollHeight - u.scrollTop - u.clientHeight < 40; u.innerHTML = S.room.chat.map(line).join('') || '<li class="sys">아직 대화가 없어요</li>'; if (end || !u.dataset.on) u.scrollTop = u.scrollHeight; u.dataset.on = 1; };
    chatOpen(); chatTick(S.room); const i = $('#ci', el), id = S.roomId, keep = () => { chatDraft = i.value ? { id, t: i.value } : null; }; if (chatDraft && chatDraft.id === id) i.value = chatDraft.t; i.oninput = keep; if (matchMedia('(pointer:fine)').matches) i.focus();
    $$('.cq button', el).forEach((b) => { b.onclick = () => { b.disabled = true; call('chat', { m: b.textContent }).catch(() => {}).then(() => { b.disabled = false; }); }; });
    $('#cf', el).onsubmit = (e) => { e.preventDefault(); const m = i.value.trim(); if (!m) return; i.value = ''; keep(); call('chat', { m }).catch(() => { if (!i.value && !chatDraft) { i.value = m; keep(); } }); };
  }, () => { chatOpen = null; });
}
/* ---------- 내 차례 알림 (웹 푸시: 다른 앱을 보거나 화면을 닫아도 서버가 보냄) ---------- */
const canNote = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const noted = () => canNote && lsGet(LS.note) === '1' && Notification.permission === 'granted';
const away = () => (document.hidden || !document.hasFocus() ? 1 : 0);
/** 못 켜는 까닭 (켤 수 있으면 빈 글) */
function noteWhy() {
  if (canNote) return Notification.permission === 'denied' ? '알림이 막혀 있어요. 브라우저 설정에서 이 사이트의 알림을 허용해 주세요' : '';
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  return ios ? '아이폰은 잠만보를 홈 화면에 추가하고, 거기서 열면 켤 수 있어요' : '이 브라우저에서는 알림을 쓸 수 없어요. 크롬 · 엣지 · 삼성 인터넷에서 열어 주세요';
}
const noteLine = (sw) => { if (sw && noted()) return '<div class="acts"><button type="button" class="btn" id="note">내 차례 알림 끄기</button></div><p class="cap">이 기기에 온라인 보드게임과 티츄의 내 차례를 알려 줘요.</p>'; const why = noted() ? '' : noteWhy(); return why || noted() ? '<p class="cap">' + (why || '내 차례 알림이 켜져 있어요. 메뉴에서 끌 수 있어요.') + '</p>' : '<div class="acts"><button type="button" class="btn" id="note">내 차례 알림 켜기</button></div><p class="cap">다른 앱을 보고 있어도 내 차례가 오면 알려 줘요.</p>'; };
/** 지금 화면을 보고 있는지 서버에 알림 (알림을 켠 기기만). 돌아오면 떠 있던 알림을 지움 */
function see(p) {
  const c = RM, h = away(); if (!c || !S.room || c.ws.readyState !== 1 || (p === undefined && (!noted() || h === c.away))) return;
  c.away = h; c.send({ id: ++seq, fn: 'see', a: { h, p } });
  if (!h && canNote) navigator.serviceWorker.getRegistration().then((g) => g && g.getNotifications({ tag: 'board-' + S.roomId })).then((l) => l && l.forEach((n) => n.close())).catch(() => {});
}
const noteReg = async () => { const g = await navigator.serviceWorker.register('sw.js'), w = g.active || g.waiting || g.installing; if (w.state !== 'activated') await new Promise((ok) => w.addEventListener('statechange', () => { if (w.state === 'activated' || w.state === 'redundant') ok(); })); return g; };
async function noteOn() {
  const [g, { key }] = await Promise.all([noteReg(), api('push')]), want = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0));
  let sub = await g.pushManager.getSubscription(); const has = sub && sub.options && sub.options.applicationServerKey;
  if (has && String(new Uint8Array(has)) !== String(want)) { await sub.unsubscribe(); sub = null; }   // 서버 열쇠가 바뀜
  sub = sub || await g.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want });
  await api('push', { sub: sub.toJSON() }); lsSet(LS.note, '1');
}
/** 켜 둔 기기는 열 때마다 한 번 받는 주소를 다시 맞춤 (브라우저가 바꾸기도 함) */
let synced = false;
function noteSync() { if (synced || !canNote || lsGet(LS.note) !== '1') return; synced = true; if (Notification.permission !== 'granted') return lsSet(LS.note, null); noteOn().catch((e) => { synced = false; console.warn('알림 등록', e.message); }); }
let noteBusy = false;
async function noteToggle() {
  if (noteBusy) return; const why = noted() ? '' : noteWhy(); if (why) return toast(why, true);
  noteBusy = true;
  try {
    if (noted()) {
      lsSet(LS.note, null); see(0); const g = await navigator.serviceWorker.getRegistration(), sub = g && g.pushManager && await g.pushManager.getSubscription();
      if (sub) { api('push', { off: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }   // 서버에 못 알려도 이 기기에는 더 오지 않음
      toast('내 차례 알림을 껐어요');
    } else {
      if (await Notification.requestPermission() !== 'granted') return toast(noteWhy() || '알림을 허용해야 켤 수 있어요', true);
      await noteOn(); see(1); toast('내 차례 알림을 켰어요');
    }
  } catch (e) { if (!isAuth(e.code)) toast(e.code !== undefined ? e.message : '알림을 켜지 못했어요. 잠시 후 다시 시도해 주세요', true); } finally { noteBusy = false; if (S.room) applyRoom(S.room); else if (S.route.n === 'tichu') { renderTichu(); $('#rooms').dataset.k = ''; paintRooms(); } }
}
if (canNote) navigator.serviceWorker.addEventListener('message', (e) => { const id = e.data && e.data.room; if (id && id !== S.roomId && S.route.n !== 'login') location.hash = '#/room/' + id; });   // 알림을 누름
function openMenu() {
  const r = S.room; if (!r) return;
  const alone = r.solo || r.seats.filter((s) => s && !s.bot).length < 2;   // 혼자면 그만둘 때 방이 닫히고 기록이 안 남음
  const it = (id, t, c) => '<button type="button" class="mi" id="' + id + '">' + t + (c ? '<small>' + c + '</small>' : '') + '</button>';
  sheet('메뉴', '<div class="menu">' + it('m1', '규칙 보기') + it('m8', '의견 보내기', '버그 제보 · 개선 제안 · 게임 추가 요청') + it('m2', '소리 ' + (S.mute ? '켜기' : '끄기')) + it('m3', '진동 ' + (FX.hapticOn && FX.hapticOn() ? '끄기' : '켜기')) + it('m9', '카드 효과 ' + (S.still || REDUCED ? '켜기' : '끄기'), REDUCED ? '기기 설정에서 움직임 줄이기를 켜 두어 꺼져 있어요' : '') + it('m10', '내 차례 알림 ' + (noted() ? '끄기' : '켜기'), noted() ? '' : noteWhy() || '다른 앱을 보고 있어도 알려 줘요') + it('m4', '초대 링크 보내기', r.status === 'play' ? '들어온 사람은 구경할 수 있어요' : '') +
    it('m5', '로비로', r.status === 'play' && r.me >= 0 ? '자리는 그대로 두고, 차례 시간이 끝나면 자동으로 진행해요' : '') + (r.status === 'play' && r.me >= 0 ? it('m6', '게임 그만두기', alone ? '' : 'AI가 자리를 이어받고, 이 판은 0점으로 남아요') : '') + (r.admin && !r.solo ? it('m7', '방 닫기 (운영진)') : '') + '</div><p class="cap mver">잠만보 · 화면 v' + VER + '</p>', (el, close) => {
    const on = (id, f) => { const b = $('#' + id, el); if (b) b.onclick = () => { close(); f(); }; };
    on('m1', showRules); on('m8', () => openFeedback('bug')); on('m2', () => { S.mute = !S.mute; lsSet(LS.mute, S.mute ? '1' : null); toast(S.mute ? '소리를 껐어요' : '소리를 켰어요'); sfx('chip'); });
    on('m3', () => { const v = !FX.hapticOn(); FX.setHaptic(v); toast(v ? '진동을 켰어요' : '진동을 껐어요'); haptic('tap'); }); on('m4', invite); on('m10', noteToggle); on('m9', () => { if (REDUCED) return toast('기기의 움직임 줄이기 설정을 끄고 다시 열면 보여요'); S.still = !S.still; lsSet(LS.still, S.still ? '1' : null); toast(S.still ? '카드 효과를 껐어요' : '카드 효과를 켰어요'); }); on('m5', () => { location.hash = '#/'; });
    on('m6', () => ask(alone ? '게임을 그만둘까요?\n지금까지 한 내용은 남지 않아요' : '게임을 그만둘까요?\nAI가 자리를 이어받고, 이 판은 0점으로 기록돼요', '그만두기', () => call('leave').then(() => { leaving = true; location.hash = '#/'; }, () => {}), true));
    on('m7', () => ask('이 방을 닫을까요?\n진행 중인 판은 기록되지 않고 모두 나가게 돼요', '방 닫기', () => call('close').then(() => { leaving = true; location.hash = '#/'; }, () => {}), true));
  });
}

/* ================= 순위 ================= */
const selBox = (id, label, list, cur) => '<label class="sel">' + label + '<select class="inp" id="' + id + '">' + list.map(([v, n]) => '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>';
const seasonName = (s) => (s.length === 4 ? s + '년 전체' : s.slice(0, 4) + '년 ' + ['1~3월', '4~6월', '7~9월', '10~12월'][+s.slice(6) - 1]);   // '2027' 한 해 통합 · '2027-Q1' 분기 시즌
let rankN = 0, rankBusy = false;   // 요청 번호: 기간을 잇달아 바꾸면 마지막 요청의 답만 그림
async function renderRank(season) {
  const n = ++rankN; rankBusy = true; head('통합 순위', S.me ? S.me.name : '', true);
  if (!$('#rk')) V.innerHTML = tabs('rank') + '<div class="wrap" id="rk">' + skel() + '</div>';
  let r; try { r = await api('rank', { season: season || S.rkS || '' }); } catch (e) { if (n !== rankN) return; rankBusy = false; const el = $('#rk'); if (el) { el.innerHTML = '<p class="empty">' + esc(e.message) + '</p><div class="acts"><button type="button" class="btn pri" id="re">다시 불러오기</button></div>'; $('#re').onclick = () => { el.innerHTML = skel(); renderRank(season); }; } return; }
  if (n !== rankN) return; rankBusy = false; if (S.route.n === 'rank') { S.rkS = r.season; paintRank(r); }
}
/** 받은 순위를 고른 게임으로 그림 — 게임만 바꿀 때는 다시 요청하지 않음 */
function paintRank(r) {
  const el = $('#rk'), gid = S.rkG || 'all'; if (!el) return;
  const list = gid === 'all' ? r.all : r.by[gid] || [], me = S.me && S.me.name, score = gid !== 'all' && gid !== 'tichu', mine = list.find((x) => x.name === me);
  el.innerHTML = '<div class="sels">' + selBox('rg', '게임', [['all', '통합'], ['tichu', '티츄'], ...opened().map((k) => [k, gname(k)])], gid) + selBox('rs', '기간', r.seasons.map((s) => [s, seasonName(s)]), r.season) + '</div>' +
    (r.tichuOk ? '' : '<p class="note warn">티츄 기록을 읽지 못해 빼고 계산했어요. 잠시 뒤 다시 열어 주세요.</p>') +
    (mine ? '<p class="myr">내 순위 <b>' + mine.r + '위</b> · ' + num(mine.pts) + '점 · ' + mine.n + '판 ' + mine.w + '승</p>' : list.length ? '<p class="myr">이 기간에는 내 기록이 아직 없어요. 사람 둘 이상이 끝까지 한 판부터 올라가요.</p>' : '') +
    (list.length ? '<div class="tblw"><table class="tbl"><thead><tr><th class="n">순위</th><th>닉네임</th><th class="n">점수</th><th class="n">판</th><th class="n">승</th>' + (score ? '<th class="n">최고 기록</th>' : '') + '</tr></thead><tbody>' + list.map((x) => '<tr' + (x.name === me ? ' class="me"' : '') + '><td class="n">' + x.r + '</td><td><span class="who">' + av(x.name, 28) + '<span>' + esc(x.name) + (gid === 'all' ? '<small>' + Object.entries(x.g).filter((e) => e[1]).sort((a, b) => b[1] - a[1]).map((e) => esc(gname(e[0])) + ' ' + num(e[1])).join(' · ') + '</small>' : '') + '</span></span></td><td class="n"><b>' + num(x.pts) + '</b></td><td class="n">' + x.n + '</td><td class="n">' + x.w + '</td>' + (score ? '<td class="n">' + (x.best == null ? '없음' : num(x.best)) + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>' : '<p class="empty">이 기간에는 아직 기록이 없어요. 사람 둘 이상이 끝까지 한 판부터 올라가요.</p>') +
    '<details class="more"><summary>점수는 이렇게 계산해요</summary><p>한 판을 끝내면 참가 10점, 나보다 순위가 낮은 사람 1명마다 10점, 비긴 사람 1명마다 5점을 더하고 게임 길이에 맞춘 배수를 곱해요. 도중에 나가면 0점이고, AI는 이겨도 점수에 넣지 않아요.</p><table class="tbl sm"><thead><tr><th>게임</th><th class="n">배수</th><th class="n">4명 중 1등</th></tr></thead><tbody>' +
    [['tichu', S.tichu, Math.round(S.tichu * 30)], ...opened().map((k) => [k, S.games[k].weight, Math.round(S.games[k].weight * 40)])].map((x) => '<tr><td>' + gname(x[0]) + '</td><td class="n">' + x[1] + '배</td><td class="n">' + x[2] + '점</td></tr>').join('') + '</tbody></table><p>티츄는 두 팀이 겨루므로 이기면 상대 2명을 이긴 것으로 봐요. 티츄 기록은 카드 기록이 남기 시작한 2026년 11월 13일부터, 사람 4명이 시작해 승부가 난 판만 들어가요. 티츄 레이팅과는 따로예요.</p></details>';
  $('#rg').onchange = (e) => { S.rkG = e.target.value; if (!rankBusy) paintRank(r); }; $('#rs').onchange = (e) => renderRank(e.target.value);   // 기간을 받는 중이면 그 답이 고른 게임으로 그려짐
}

/* ================= 내 기록 ================= */
async function renderMine(year) {
  head('내 기록', S.me ? S.me.name : '', true); V.innerHTML = tabs('me') + '<div class="wrap" id="mine">' + skel() + '</div>';
  let r; try { r = await api('mine', { year: year || S.myY || '' }); } catch (e) { const el = $('#mine'); if (el) { el.innerHTML = '<p class="empty">' + esc(e.message) + '</p><div class="acts"><button type="button" class="btn pri" id="re">다시 불러오기</button></div>'; $('#re').onclick = () => renderMine(year); } return; }
  const el = $('#mine'); if (!el || S.route.n !== 'me') return;
  if (r.year) S.myY = r.year;
  const day = (t) => { const d = new Date(t); return (d.getFullYear() === new Date().getFullYear() ? '' : d.getFullYear() + '년 ') + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const sums = [...new Set((r.sum || []).map((x) => x.gid))].map((gid) => ({ gid, a: r.sum.find((x) => x.gid === gid && x.real), b: r.sum.find((x) => x.gid === gid && !x.real) })).sort((x, y) => ((y.a || {}).n || 0) - ((x.a || {}).n || 0) || ((y.b || {}).n || 0) - ((x.b || {}).n || 0));
  const cell = (x) => (x ? x.n + '판 ' + x.w + '승' : '-');
  // 모든 게임을 합친 전적 (AI 연습은 승률에 안 넣음)
  const tot = (k) => (r.sum || []).filter((x) => x.real === k).reduce((o, x) => ({ n: o.n + x.n, w: o.w + x.w }), { n: 0, w: 0 }), T = tot(true), P = tot(false);
  el.innerHTML = ((r.years || []).length ? '<div class="sels">' + selBox('ry', '기간', [...r.years.map((y) => [y, y + '년']), ['all', '전체 기간']], r.year) + '</div>' : '') +
    (r.tichuOk === false ? '<p class="note warn">티츄 기록을 읽지 못해 빼고 보여 드려요. 잠시 뒤 다시 열어 주세요.</p>' : '') +
    (sums.length ? '<h2>통합 전적</h2><p class="myr">' + (T.n ? '회원과 <b>' + num(T.n) + '판 ' + num(T.w) + '승</b> · 승률 ' + Math.round(T.w / T.n * 100) + '%' : '아직 회원과 끝낸 판이 없어요') + (P.n ? ' · AI 연습 ' + num(P.n) + '판' : '') + '</p>' : '') +
    (sums.length ? '<h2>게임별</h2><div class="tblw"><table class="tbl"><thead><tr><th>게임</th><th class="n">회원과</th><th class="n">AI 연습</th><th class="n">최고 점수</th></tr></thead><tbody>' + sums.map((x) => { const v = [x.a, x.b].filter((y) => y && y.best != null); return '<tr><td><b>' + gname(x.gid) + '</b></td><td class="n">' + cell(x.a) + '</td><td class="n">' + cell(x.b) + '</td><td class="n">' + (v.length ? num((v[0].low ? Math.min : Math.max)(...v.map((y) => y.best))) : '-') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') +
    (/^test:/.test(S.token) ? '' : '<h2>매일 하는 게임</h2><div id="wd">' + skel() + '</div>') +
    (r.games.length ? '<h2>최근 ' + r.games.length + '판</h2><ul class="hist">' + r.games.map((g) => { const tm = (INFO[g.gid] || {}).team || g.gid === 'tichu'; return '<li>' + icon(Object.hasOwn(INFO, g.gid) ? g.gid : 'tichu', 40) + '<span class="gtx"><b>' + gname(g.gid) + ' · ' + (g.left ? '도중에 나감' : tm ? (g.rank === 1 ? '승리' : '패배') : g.rank + '등') + '</b><small>' + day(g.at) + (g.humans < 2 ? ' · 연습' : '') + '</small><small>' + g.seats.map((s) => esc(s.name) + ' ' + (s.left ? '나감' : tm ? (s.rank === 1 ? '승' : '패') : num(s.score))).join(' · ') + '</small></span><b class="pt">' + (g.left || tm ? '' : num(g.score) + '점') + '</b></li>'; }).join('') + '</ul>' : '<p class="empty">' + (r.year && r.year !== 'all' ? r.year + '년에는 ' : '') + '아직 끝낸 판이 없어요. 놀기에서 게임을 골라 시작해 보세요.</p>');
  words(r.year);
  const ry = $('#ry'); if (ry) ry.onchange = (e) => renderMine(e.target.value);
  el.insertAdjacentHTML('beforeend', '<p class="cap">티츄는 승부가 난 판을 2026년 11월 13일부터 세요. 레벨과 레이팅은 <a href="' + ROOT + 'tichu/#/me">티츄의 내 전적</a>에서 볼 수 있어요.</p>');
}

/** 꼬맨틀 · 꼬들 · 숫자야구: 승패가 아니라 정답 · 점수라 통합 전적과 따로. 메인 서버에서 늦게 와도 나머지는 먼저 보임. 1분 동안은 받은 것을 다시 씀 */
async function words(year) {
  const el = $('#wd'); if (!el) return;
  let w = S.wd; if (!w || w.t !== S.token || Date.now() - w.at > 60e3) {
    const t = S.token, ac = new AbortController(), tm = setTimeout(() => ac.abort(), 30000); let j = null;
    try { j = await (await fetch(CFG.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'semYears', args: [t], env: ENV !== 'prod' ? 'beta' : undefined }), signal: ac.signal })).json(); } catch (e) {} finally { clearTimeout(tm); }
    if (!j || !j.ok || !j.r || !j.r.sem) {
      if (!el.isConnected) return;
      el.innerHTML = '<p class="note warn">매일 하는 게임 기록을 불러오지 못했어요.</p><div class="acts"><button type="button" class="btn">다시 불러오기</button></div>'; $('button', el).onclick = () => { el.innerHTML = skel(); words(year); }; return;
    }
    w = S.wd = { t, at: Date.now(), r: j.r };
  }
  if (!el.isConnected) return;
  const pick = (o) => Object.entries(o || {}).filter(([y]) => !year || year === 'all' || y === year).reduce((a, [, x]) => { for (const k in a) a[k] += x[k] || 0; return a; }, { n: 0, w: 0, p: 0, g: 0, gn: 0 });
  const L = [['꼬맨틀', pick(w.r.sem)], ['꼬들', pick(w.r.kodle)], ['숫자야구', pick(w.r.bb)]].filter((x) => x[1].n), go = '<a href="' + ROOT + 'semantle/?reset">매일 하는 게임으로 가기</a>';
  el.innerHTML = L.length ? '<div class="tblw"><table class="tbl"><thead><tr><th>게임</th><th class="n">정답</th><th class="n">평균 추측</th><th class="n">점수</th></tr></thead><tbody>' + L.map(([n, x]) => '<tr><td><b>' + n + '</b></td><td class="n">' + num(x.n) + '판 중 ' + num(x.w) + '</td><td class="n">' + (x.gn ? Math.round(x.g / x.gn * 10) / 10 + '번' : '-') + '</td><td class="n">' + num(x.p) + '</td></tr>').join('') + '</tbody></table></div><p class="cap">끝낸 판만 세고, 통합 전적과 순위에는 넣지 않아요. ' + go + '</p>'
    : '<p class="cap">' + (year && year !== 'all' ? year + '년에는 ' : '') + '아직 끝낸 판이 없어요. ' + go + '</p>';
}

/* ================= 시작 ================= */
/* 게임 중 나가기는 한 번 물음: 화면의 뒤로 단추와 기기 · 브라우저의 뒤로가기 모두. 구경 · 끝난 판 · 대기방은 묻지 않음 */
const playing = () => S.route.n === 'room' && !!S.room && S.room.status === 'play' && S.room.me >= 0;
let goOut = false;
const askOut = (go) => ask('게임 화면에서 나갈까요?\n판은 계속되고, 그동안 내 차례는 자동으로 진행돼요. 놀기 화면의 \'이어서 하기\'로 돌아올 수 있어요', '나가기', () => { goOut = true; go(); });
$('#back').onclick = () => { const n = S.route.n; if (playing()) askOut(() => location.replace('#/')); else if (n === 'game' || n === 'room') location.hash = '#/'; else location.href = ROOT; };
$('#btnChat').onclick = openChat; $('#btnMenu').onclick = openMenu;
addEventListener('hashchange', () => {
  const out = goOut; goOut = false; if (S.route.n === 'login' || S.route.n === 'boot') return;
  if (playing() && !out && !leaving && location.hash !== '#/room/' + S.roomId) {   // 뒤로가기: 주소를 되돌려 놓고, 창이 열려 있으면 창만 닫음
    history.pushState(null, '', '#/room/' + S.roomId);
    return $('dialog.bsheet') ? closeSheets() : askOut(() => history.back());
  }
  route();
});
/* 초대 링크로 바로 들어온 방: 뒤로가기가 사이트 밖으로 나가지 않게 앞에 놀기 화면을 끼워 둠 (브라우저는 한 번 누른 뒤에 넣은 것만 인정) */
if (/^#\/room\//.test(location.hash)) addEventListener('click', () => { const h = location.hash; if (/^#\/room\//.test(h)) { history.replaceState(null, '', '#/'); history.pushState(null, '', h); } }, { capture: true, once: true });
for (const e of ['focus', 'blur']) addEventListener(e, () => see());
document.addEventListener('visibilitychange', () => { see(); if (document.hidden) return; awakeRoom(); if (RM) RM.check(); if (LB) LB.check(); });
addEventListener('online', () => { if (RM) RM.check(); if (LB) LB.check(); });
function boot() {
  if (location.search) try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
  netBand(false); const s = session(); if (!s) return renderLogin();
  S.token = s.token; S.route = { n: 'boot' }; lbFail = 0; lobbyClose(); lobbyOpen();
}
/** 접속 기록: 티츄와 같은 방식 (기기마다 30분에 한 번, 실패해도 게임과 상관없음) */
setTimeout(() => {
  try {
    const key = 'jmb_board_visit' + SFX; if (!CFG.api || ENV === 'local' || Date.now() - (+lsGet(key) || 0) < 30 * 60e3) return; lsSet(key, String(Date.now()));
    let cid = lsGet('jmb_vid'); if (!cid) { cid = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); lsSet('jmb_vid', cid); }
    const s = lsJSON(LS.auth), info = { page: '보드게임', cid, ua: navigator.userAgent, w: screen.width, h: screen.height, touch: navigator.maxTouchPoints || 0, app: matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 1 : 0 };
    fetch(CFG.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'logVisit', args: [info, (s && s.token) || ''], env: ENV !== 'prod' ? 'beta' : undefined }) }).catch(() => {});
  } catch (e) {}
}, 3000);
if (window.JMB_GVER) window.JMB_GVER(VER);
boot();
