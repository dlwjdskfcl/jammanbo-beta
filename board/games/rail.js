/* 기차여행 — 게임판 화면. 규칙 판정은 서버가 하고, 여기서는 view 를 그리고 고른 수만 보냄 (view / move 설명: board_rt/규격.txt)
 * 지도(rail-map.json)는 엔진에서 내보낸 사본. 땅 모양 · 카드 그림 · 배치는 모두 직접 그린 것 */
const W = 8, NAME = ['빨강', '주황', '노랑', '초록', '파랑', '분홍', '검정', '하양', '기관차'], PTS = [0, 1, 2, 4, 7, 10, 15];
const WHY = { single: '2~3명일 때는 나란한 노선 중 하나만 쓸 수 있어요.', mine: '나란한 노선은 한 사람이 둘 다 가질 수 없어요.', wild2: '두 번째로는 깔린 기관차를 가져올 수 없어요.' };
/* 차 그림(48×27): 색마다 다른 차. d = 카드 바탕색으로 파낸 자리 */
const WH = '<path d="M2 17.500h44V20H2z"/><circle cx="12" cy="22" r="3.600"/><circle cx="36" cy="22" r="3.600"/>';
const CAR = [
  WH + '<path d="M4 7.500h40V10h-3v8H7v-8H4zM17 2h14v5.500H17z"/><path class="d" d="M11 11h6v4h-6zM21 11h6v4h-6zM31 11h6v4h-6zM20 4h8v2h-8z"/>',
  WH + '<rect x="4" y="6" width="40" height="11" rx="5.500"/><path d="M20 2.500h8V6h-8z"/><path class="d" d="M13 6h1.500v11H13zM33.500 6H35v11h-1.500z"/>',
  WH + '<path d="M3 5h42l-5 9h-5l-2 4h-5l-2-4h-4l-2 4h-5l-2-4H8z"/><path class="d" d="M13 7h1.500v6H13zM20 7h1.500v6H20zM26.500 7H28v6h-1.500zM33.500 7H35v6h-1.500z"/>',
  WH + '<path d="M5 8h10v8.500H5zM17 4h14v12.500H17zM33 9h10v7.500H33z"/><path class="d" d="M17 9h14v1.300H17zM23.300 4h1.400v12.500h-1.400zM9.300 8h1.400v8.500H9.300zM37.300 9h1.400v7.500h-1.400z"/>',
  WH + '<path d="M6 5h36q3 0 3 3v9H3V8q0-3 3-3z"/><path class="d" d="M6 8.500h5v4H6zM13 8.500h5v4h-5zM20 8.500h8v4h-8zM30 8.500h5v4h-5zM37 8.500h5v4h-5zM3 14.500h42v1.200H3z"/>',
  WH + '<path d="M3 3.500h42V6h-1.500v11h-39V6H3z"/><path class="d" d="M17 6.500h1.200V17H17zM29.800 6.500H31V17h-1.200zM23.400 6.500h1.200V17h-1.200zM9 6.500h1.200V17H9zM37.800 6.500H39V17h-1.200z"/>',
  WH + '<path d="M3 9h42l-2 8.500H5zM6 8q2-5 7-3 3-4 8-1 4-4 9 0 5-2 7 1 4 0 5 3z"/><path class="d" d="M12 10.500h1.400V16H12zM20 10.500h1.400V16H20zM27 10.500h1.400V16H27zM35 10.500h1.400V16H35z"/>',
  WH + '<path d="M4 5h40v12H4zM8 2.500h6V5H8zM34 2.500h6V5h-6z"/><path class="d" d="M4 8h13v1.200H4zM4 12.500h13v1.200H4zM31 8h13v1.200H31zM31 12.500h13v1.200H31zM19.500 7h9v8h-9z"/><path d="M21 8.500h6v5h-6z"/>',
  '<path d="M30 3h14v2h-1.500v13H30zM12 8h18v10H12q-4.500 0-4.500-5T12 8zM12 2h6l-1 6h-4zM21.500 5h5v3h-5zM2 20l6-5v5z"/><path d="M6 17.500h38V20H6z"/><circle cx="14" cy="22" r="3.600"/><circle cx="24" cy="22" r="3.600"/><circle cx="37" cy="21" r="4.600"/><path class="d" d="M33.500 7h6v4.500h-6z"/>'
];
/* 색마다 다른 기호(10×10): 카드 구석과 노선 칸에 같은 것을 씀 → 색을 구분하기 어려워도 짝을 맞출 수 있음 */
const SYM = ['<circle cx="5" cy="5" r="4"/>', '<path d="M5 .8 9.500 9H.5z"/>', '<path d="M5 .3 6.400 3.700 10 4 7.300 6.300 8.100 9.800 5 7.900 1.900 9.800 2.700 6.300 0 4 3.600 3.700z"/>', '<path d="M3.500 1h3v2.500H9v3H6.500V9h-3V6.500H1v-3h2.500z"/>', '<path fill-rule="evenodd" d="M5 .8a4.200 4.200 0 1 1 0 8.400A4.200 4.200 0 0 1 5 .8zm0 2.300a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800z"/>',
  '<path d="M5 0l4 5-4 5-4-5z"/>', '<path d="M1.300 1.300h7.400v7.400H1.300z"/>', '<path d="M2.600.8 5 3.200 7.400.8l1.800 1.800L6.800 5l2.400 2.400-1.800 1.800L5 6.800 2.600 9.200.8 7.400 3.200 5 .8 2.600z"/>', '<path d="M4 0h2v3.300L8.900 1.600l1 1.700L7 5l2.900 1.700-1 1.700L6 6.700V10H4V6.700L1.100 8.400l-1-1.700L3 5 .1 3.300l1-1.700L4 3.300z"/>'];
const GLY = {
  card: '<path fill-rule="evenodd" d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM8 5v14h8V5z"/>',
  flag: '<path d="M5 2h2.500v1H20l-3 5 3 5H7.500v9H5z"/>',
  check: '<path class="l" d="M4 12.500l5.500 5.500L20 6.500"/>', ring: '<circle class="l" cx="12" cy="12" r="7.500"/>', x: '<path class="l" d="M6 6l12 12M18 6L6 18"/>',
  menu: '<path class="l" d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', plus: '<path class="l" d="M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20.500 20.500M10.500 8v5M8 10.500h5"/>', all: '<path class="l" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'
};
const gl = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${GLY[k]}</svg>`, sym = (k) => `<svg class="sy" viewBox="0 0 10 10" aria-hidden="true">${k < 0 ? '' : SYM[k]}</svg>`, car = (k) => `<svg class="car" viewBox="0 0 48 27" aria-hidden="true">${CAR[k]}</svg>`;
const kc = (c) => 'k' + (c < 0 ? 'g' : c), chip = (c, n = '') => `<i class="chip ${kc(c)}">${sym(c)}${n}</i>`;

/* 칸 · 기차 도형: 칸 가운데를 원점으로 적은 점을 지도 자리로 옮김 */
const box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
const at = ([x, y, deg], pts) => { const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return 'M' + pts.map(([a, b]) => (x + a * c - b * s).toFixed(1) + ' ' + (y + a * s + b * c).toFixed(1)).join('L') + 'z'; };
const HULL = (l, w) => [[3 - l, -w], [l - 3, -w], [l, 3 - w], [l, w - 3], [l - 3, w], [3 - l, w], [-l, w - 3], [-l, 3 - w]];
const ROOF = [   // 자리마다 다른 지붕 무늬 (자리 색과 함께 씀)
  (l, w) => [box(-l * .6, -w * .24, l * .6, w * .24)], (l, w) => [box(-l * .55, -w * .6, -l * .3, w * .6), box(l * .3, -w * .6, l * .55, w * .6)], (l, w) => [[[0, -w * .66], [w * .7, 0], [0, w * .66], [-w * .7, 0]]],
  (l, w) => [-.55, 0, .55].map((k) => box(l * k - w * .27, -w * .27, l * k + w * .27, w * .27)), (l, w) => [[[-l * .6, -w * .6], [-l * .25, -w * .6], [l * .6, w * .6], [l * .25, w * .6]]]
];
const piece = (s) => `<svg class="pc" style="--c:var(--sc)" viewBox="-15 -8 30 16" aria-hidden="true"><path class="b" d="${at([0, 0, 0], HULL(14, 7))}"/><path class="m" d="${ROOF[s](14, 7).map((p) => at([0, 0, 0], p)).join('')}"/></svg>`;

/* 땅 모양: 직접 찍은 점 → 부드러운 곡선. 지도 틀(0~w · 0~h) 밖까지 그려 두어 남는 자리도 지도로 채움. fs = 이름이 서로 안 겹치는 글자 크기 */
const LOOK = {
  na: { fs: 17.5,
    land: [[[-500, -700], [1500, -700], [1420, -260], [1230, -110], [1075, -35], [1022, 38], [1024, 92], [996, 118], [976, 168], [966, 215], [962, 285], [972, 345], [957, 400], [968, 456], [948, 500], [962, 548], [1000, 596], [1004, 634], [984, 650], [952, 622], [926, 572], [884, 546], [834, 554], [800, 586], [782, 634], [738, 640], [694, 634], [644, 646], [596, 686], [566, 760], [572, 850], [622, 930], [708, 936], [748, 880], [812, 876], [800, 940], [760, 1010], [820, 1120], [560, 1130], [430, 1000], [330, 860], [262, 750], [196, 664], [160, 640], [184, 720], [252, 850], [240, 880], [186, 810], [120, 700], [70, 604], [40, 520], [12, 440], [20, 350], [24, 260], [14, 190], [32, 110], [40, 50], [-10, -50], [-130, -190], [-330, -330]]],
    tint: [[[-500, -700], [1500, -700], [1420, -260], [1230, -110], [1060, -30], [985, 14], [930, 66], [860, 78], [830, 124], [770, 146], [728, 124], [700, 76], [640, 84], [560, 100], [470, 92], [250, 90], [20, 90], [-600, 60]], [[30, 604], [200, 596], [330, 632], [420, 664], [500, 716], [600, 690], [900, 900], [900, 1200], [0, 1200]]],
    water: [[[566, 112], [590, 84], [630, 74], [664, 92], [640, 112], [600, 112]], [[688, 150], [706, 160], [704, 200], [694, 236], [676, 234], [676, 190]], [[712, 84], [748, 96], [752, 128], [728, 146], [712, 118]], [[772, 168], [806, 146], [826, 142], [812, 162], [782, 180]], [[808, 118], [846, 98], [858, 104], [836, 122]], [[620, -420], [800, -440], [850, -300], [780, -230], [740, -130], [700, -230], [610, -300]]] },
  kr: { fs: 27,
    land: [[[60, -500], [860, -500], [800, -300], [705, -60], [728, 60], [788, 175], [838, 300], [880, 430], [900, 560], [925, 690], [918, 800], [912, 900], [880, 980], [846, 1064], [780, 1080], [712, 1066], [672, 1110], [640, 1160], [590, 1140], [548, 1096], [512, 1130], [486, 1184], [446, 1150], [404, 1112], [336, 1134], [284, 1186], [236, 1206], [188, 1160], [124, 1132], [66, 1104], [90, 1020], [134, 930], [152, 830], [164, 742], [118, 670], [112, 600], [84, 520], [84, 430], [120, 398], [196, 396], [232, 350], [150, 320], [122, 268], [168, 210], [172, 110], [90, 20], [40, -200]], [[130, 1330], [180, 1296], [250, 1290], [320, 1316], [326, 1350], [270, 1380], [180, 1378]], [[886, 312], [918, 288], [950, 310], [940, 338], [904, 342]]], tint: [], water: [] }
};
function blob(p) {
  const n = p.length, f = (x) => Math.round(x * 10) / 10; let d = 'M' + p[0];
  for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n]; d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(f).join(' '); }
  return d + 'z';
}

/* 지도 자료: 한 번만 읽고 도형을 계산해 둠. 실패하면 다음에 다시 읽음 */
let mapJob = null;
const loadMap = () => mapJob || (mapJob = fetch(Object.assign(new URL('rail-map.json', import.meta.url), { search: new URL(import.meta.url).search }))
  .then((r) => { if (!r.ok) throw new Error('지도 ' + r.status); return r.json(); }).then((J) => (shape(J.na), shape(J.kr), J)).catch((e) => { mapJob = null; throw e; }));
function shape(M) {
  const C = M.C = Object.fromEntries(M.cities.map((c) => [c.id, c])), w = M.strip.w / 2;
  for (const r of M.routes) {
    const l = r.cell / 2, end = ([x, y, d], k) => [x + Math.cos(d * Math.PI / 180) * l * k, y + Math.sin(d * Math.PI / 180) * l * k];
    r.P = [end(r.cells[0], -1), ...r.cells, end(r.cells[r.len - 1], 1)]; r.line = 'M' + r.P.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    r.d = r.cells.map((c) => at(c, box(-l, -w * .72, l, w * .72))).join('');   // 빈 칸은 얇은 선로, 놓은 기차는 띠 위에 얹어 두껍게
     r.hull = r.cells.map((c) => at(c, HULL(l, w + .5))).join(''); r.roof = ROOF.map((f) => r.cells.map((c) => f(l, w).map((p) => at(c, p)).join('')).join(''));
    r.ca = C[r.a]; r.cb = C[r.b]; r.name = r.ca.name + '–' + r.cb.name;
  }
}
const kind = (r) => (r.color < 0 ? '아무 색' : NAME[r.color]);

function drawMap(M, key) {
  const L = LOOK[key], s = M.strip.w * .6, all = (a) => a.map(blob).join('');
  return `<svg class="map" aria-hidden="true"><defs>${SYM.map((s, i) => `<symbol id="rl-${i}" viewBox="0 0 10 10">${s}</symbol>`).join('')}<path id="rl-land" d="${all(L.land)}"/><clipPath id="rl-clip"><use href="#rl-land"/></clipPath></defs><g class="wd">
  <use class="shelf" href="#rl-land"/><use class="land" href="#rl-land"/><g clip-path="url(#rl-clip)"><path class="tint" d="${all(L.tint)}"/></g><path class="lake" d="${all(L.water)}"/>
  <g class="hs">${M.routes.map((r) => `<path d="${r.line}"/>`).join('')}</g><g class="rs">${M.routes.map((r) => `<path class="${kc(r.color)}" d="${r.d}"/>`).join('')}</g>
  <g class="ys">${M.routes.map((r) => (r.color < 0 ? '' : `<g class="${kc(r.color)}" data-y="${r.id}">${r.cells.map((c) => `<use href="#rl-${r.color}" x="${(c[0] - s / 2).toFixed(1)}" y="${(c[1] - s / 2).toFixed(1)}" width="${s}" height="${s}"/>`).join('')}</g>`)).join('')}</g>
  <g class="tr"></g><g class="ts"></g><g class="cs">${M.cities.map((c) => `<g><circle class="rg" cx="${c.x}" cy="${c.y}" r="11"/><circle cx="${c.x}" cy="${c.y}" r="6.500"/><text x="${c.lx}" y="${c.ly}" text-anchor="${c.anchor}" dominant-baseline="central">${c.name}</text></g>`).join('')}</g><g class="tn"></g><g class="fl"></g></g></svg>`;
}

const PK = 'jmb_rail_pin', SK = 'jmb_rail_sym', store = (v) => { try { if (v === undefined) return localStorage.getItem(SK) === '1'; localStorage.setItem(SK, v ? '1' : '0'); } catch (e) {} return false; };

function mount(root, ctx) {
  const { esc } = ctx, $ = (s) => root.querySelector(s), nm = (i) => esc(ctx.name(i));
  let J = null, M = null, v = null, room = null, dead = false, busy = false, evN = -1, close = null, tm = 0, linked = null, wasOff = false, lift = null, asking = false;
  // 화면에서만 쓰는 고른 것: 노선 · 낼 카드 · 후보 노선 · 손패 색 · 목적지 표 · 표 창 열림 · 받을 표 · 끝난 뒤 살펴볼 사람
  const S = { sel: null, way: 0, cand: null, col: null, dr: null, tk: null, tix: false, pick: [], who: null, see: null, t: 0, tip: null };   // tip: 추천이 골라 준 일(draw · claim · tickets · keep) · dr: 가져오려고 고른 자리(−1 더미), drc: 그때 그 자리의 카드
  root.innerHTML = `<div class="rb"><div class="left"><ul class="pl" aria-label="사람들"></ul><p class="lb" role="status" hidden></p><div class="tix" role="group" aria-label="내 목적지" hidden></div></div>
  <div class="mapb"><div class="mv" tabindex="0" role="group" aria-label="노선 지도. 화살표 키로 움직이고 더하기 · 빼기 키로 크기를 바꿔요. 노선은 노선 목록 단추에서도 고를 수 있어요."></div><section class="pnl" aria-label="고른 것" hidden></section><div class="pins" hidden></div><div class="mb"><button type="button" data-a="zoom" data-k="zoom"></button><button type="button" data-a="menu" data-k="menu" aria-label="노선 목록과 기록">${gl('menu')}</button></div></div>
  <div class="inf x-act"></div><ul class="hand" aria-label="내 카드"></ul><div class="sup" role="group" aria-label="가져올 카드"></div><section class="off" aria-label="목적지 고르기" hidden></section><section class="fin" aria-label="마지막 점수" hidden></section></div>`;
  const rb = $('.rb'), mv = $('.mv');
  /* 체크한 목적지: 풀 때까지 지도에 계속 보임. 이 기기에만, 방마다 적어 두어 다시 열어도 그대로 */
  const pins = new Set(), pinSave = () => { try { sessionStorage.setItem(PK, JSON.stringify([location.hash, ...pins])); } catch (e) {} };
  try { const a = JSON.parse(sessionStorage.getItem(PK) || '[]'); if (a[0] === location.hash) a.slice(1).forEach((i) => pins.add(i)); } catch (e) {}

  /* ── 바뀐 곳만 다시 그림: 같은 상태가 두 번 와도 그대로, 초점과 옆으로 민 자리도 지킴 ── */
  const seen = new Map(); let lost = '';
  function set(q, html) {
    const el = $(q); if (seen.get(q) === html) return; seen.set(q, html);
    const f = document.activeElement, k = f && el.contains(f) && f.dataset.k, sc = [...el.querySelectorAll('[data-sc]')].map((x) => x.scrollLeft);
    el.innerHTML = html; el.hidden = !html;
    el.querySelectorAll('[data-sc]').forEach((x, i) => { if (sc[i]) x.scrollLeft = sc[i]; });
    if (k) { const n = el.querySelector(`[data-k="${k}"]`); if (n && !n.disabled) n.focus({ preventScroll: true }); else lost = k; }
  }
  function refocus() {   // 누른 단추가 사라지거나 잠기면 초점을 잃음 → 다시 켜질 때 그 단추로, 없어졌으면 노선 목록 단추로
    if (!lost) return; const f = document.activeElement; if (f && f !== document.body) { lost = ''; return; }
    const n = root.querySelector(`[data-k="${lost}"]`) || $('[data-a=menu]'); if (!n.disabled) { lost = ''; n.focus({ preventScroll: true }); }
  }

  /* ── 지도 움직이기: 화면 자리 = 지도 자리 × k + (x, y). fit = 전체, 아니면 크게 본 상태, pad = 아래 칸이 가린 높이(그만큼 더 올릴 수 있음) ── */
  const V = { k: 0, x: 0, y: 0, w: 0, h: 0, pad: 0, fit: true }, KMAX = 2.4; let raf = 0, anim = 0, lab = '';
  const fitK = () => Math.min((V.w - 8) / M.w, (V.h - 8) / M.h), nearK = () => { const f = fitK(), c = Math.max(V.w / M.w, V.h / M.h); return Math.min(KMAX, c > f * 1.25 ? Math.min(c, f * 2.1) : f * 1.6); };
  function clamp() {
    const lo = fitK(); V.k = Math.min(Math.max(KMAX, lo), Math.max(lo, V.k)); if (V.k <= lo * 1.001) V.fit = true;
    const ax = (p, size, len, pad) => { const c = len * V.k, all = c <= size, hi = all ? (size - c) / 2 : 6; return Math.min(hi, Math.max(all && !pad ? hi : Math.min(hi, size - pad - 6 - c), p)); };
    V.x = ax(V.x, V.w, M.w, 0); V.y = ax(V.y, V.h, M.h, V.pad);
  }
  function put() {
    if (!M || dead || !V.w) return; if (V.fit) V.k = fitK(); clamp();
    const g = $('.wd'), f = LOOK[v.map].fs, fs = Math.min(18, Math.max(12, f * V.k)) / V.k;
    const t = `translate(${V.x.toFixed(2)} ${V.y.toFixed(2)}) scale(${V.k.toFixed(4)})`; if (g.getAttribute('transform') !== t) g.setAttribute('transform', t); if (g.style.getPropertyValue('--fs') !== fs.toFixed(2) + 'px') g.style.setProperty('--fs', fs.toFixed(2) + 'px');
    mv.classList.toggle('sym', store() || V.k * M.strip.w >= 17); labels(fs);
    const h = `${gl(V.fit ? 'plus' : 'all')}`, b = $('[data-a=zoom]'); if (b.dataset.f !== String(V.fit)) { b.dataset.f = V.fit; b.innerHTML = h; b.setAttribute('aria-label', V.fit ? '지도 크게 보기' : '지도 전체 보기'); }
  }
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; put(); }); };
  function go(k, x, y) {   // 단추 · 목록으로 옮길 때만 짧게 움직임
    cancelAnimationFrame(anim); const a = { k: V.k, x: V.x, y: V.y }, t0 = performance.now(), fit = V.fit; Object.assign(V, { k, x, y }); clamp(); const b = { k: V.k, x: V.x, y: V.y };
    if (ctx.reduced || !a.k) return put();
    const f = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / 200)), e = 1 - (1 - p) ** 3; for (const i of ['k', 'x', 'y']) V[i] = a[i] + (b[i] - a[i]) * e; V.fit = fit && p === 1; put(); if (p < 1 && !dead) anim = requestAnimationFrame(f); };
    V.fit = false; anim = requestAnimationFrame(f);
  }
  function zoom(f, cx = V.w / 2, cy = V.h / 2, soft) {
    const k = Math.min(KMAX, Math.max(fitK(), V.k * f)), r = k / V.k, x = cx - (cx - V.x) * r, y = cy - (cy - V.y) * r; V.fit = k <= fitK() * 1.001;
    if (soft) go(k, x, y); else { cancelAnimationFrame(anim); Object.assign(V, { k, x, y }); later(); }
  }
  const whole = () => { V.fit = true; go(fitK(), 0, 0); };
  function near(x, y) { const k = nearK(); V.fit = false; go(k, V.w / 2 - x * k, V.h / 2 - y * k); }   // 지도 자리 (x, y) 를 가운데로 크게
  function home(jump) {   // 처음 크기: 전체로 보면 칸이 너무 작은 화면(폰)에서는 내 목적지 쪽을 크게
    if (!V.w) return; if (V.fit = fitK() * M.strip.w >= 6.4) return jump ? put() : whole();
    const c = (v.tickets || []).filter((t) => !t.done).flatMap((t) => [M.C[t.a], M.C[t.b]]), m = (k, d) => (c.length ? c.reduce((s, p) => s + p[k], 0) / c.length : d); if (jump) V.k = 0; near(m('x', M.w * .6), m('y', M.h / 2));
  }
  function show(pts) {   // 고른 것이 화면 밖이나 아래 칸에 가리면 보이게
    if (!V.w || V.fit && !V.pad) return; const m = 28, w = V.w, h = V.h - V.pad, xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
    if (a * V.k + V.x > 8 && b * V.k + V.x < w - 8 && c * V.k + V.y > 8 && d * V.k + V.y < h - 8) return;
    const k = Math.max(fitK(), Math.min(V.k, (w - 2 * m) / Math.max(1, b - a), (h - 2 * m) / Math.max(1, d - c))); V.fit = k <= fitK() * 1.001; go(k, w / 2 - (a + b) / 2 * k, h / 2 - (c + d) / 2 * k);
  }
  function labels(fs) {   // 도시 이름: 지도가 작아 겹치면 덜 중요한 쪽을 숨김 (내 목적지 · 고른 도시가 먼저)
    const key = fs.toFixed(1) + V.fit + V.w + [...hot].join() + '|' + [...pin].join(); if (key === lab) return; lab = key;
    const bs = [], cs = $('.cs').children, tight = fs > LOOK[v.map].fs * 1.02;
    const ord = M.cities.map((c, i) => ({ c, i, p: (hot.has(c.id) ? 200 : pin.has(c.id) ? 100 : 0) + M.routes.filter((r) => r.a === c.id || r.b === c.id).length })).sort((a, b) => b.p - a.p);
    for (const { c, i, p } of ord) {
      const w = c.name.length * fs * .93, x = c.lx - (c.anchor === 'end' ? w : c.anchor === 'middle' ? w / 2 : 0), b = [x - 2, c.ly - fs * .55, x + w + 2, c.ly + fs * .55];
      const hit = tight && p < 200 && bs.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]); if (!hit) bs.push(b); cs[i].classList.toggle('no', hit);
      const over = V.fit ? Math.max(0, (3 - V.x) / V.k - b[0]) || Math.min(0, (V.w - 3 - V.x) / V.k - b[2]) : 0; cs[i].lastChild.setAttribute('x', (c.lx + over).toFixed(1));   // 전체로 볼 때 가장자리 이름이 잘리지 않게
    }
  }
  const cover = () => { const e = $('.pnl'); V.pad = e.hidden ? 0 : mv.clientHeight - e.offsetTop; };
  const ro = new ResizeObserver(() => { const w = mv.clientWidth, h = mv.clientHeight; if (!w || !M || (w === V.w && h === V.h)) return; const first = !V.w; V.x += (w - V.w) / 2; V.y += (h - V.h) / 2; V.w = w; V.h = h; cover(); if (first) home(true); else put(); });
  ro.observe(mv);

  /* 손가락 · 마우스: 끌기, 두 손가락 벌리기, 휠, 누르기, 두 번 누르면 크게 / 전체 */
  const pt = new Map(); let moved = false, start = null, prev = null;
  const loc = (e) => { const b = mv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  mv.addEventListener('pointerdown', (e) => { if (e.button || !M) return; cancelAnimationFrame(anim); pt.set(e.pointerId, loc(e)); try { mv.setPointerCapture(e.pointerId); } catch (x) {} if (pt.size === 1) { moved = false; start = loc(e); } else moved = true; });
  mv.addEventListener('pointermove', (e) => {
    const o = pt.get(e.pointerId); if (!o) return; const p = loc(e);
    if (pt.size === 1) { if (!moved && Math.hypot(p[0] - start[0], p[1] - start[1]) < 8) return; moved = true; V.x += p[0] - o[0]; V.y += p[1] - o[1]; pt.set(e.pointerId, p); later(); return; }
    const q = [...pt].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(o[0] - q[0], o[1] - q[1]), d1 = Math.hypot(p[0] - q[0], p[1] - q[1]); pt.set(e.pointerId, p);
    V.x += (p[0] - o[0]) / 2; V.y += (p[1] - o[1]) / 2; zoom(d1 / Math.max(1, d0), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  });
  mv.addEventListener('pointerup', (e) => {
    if (!pt.delete(e.pointerId) || moved || pt.size) return; const [x, y] = loc(e), t = performance.now();
    if (prev && t - prev.t < 300 && Math.hypot(x - prev.x, y - prev.y) < 30) { Object.assign(S, prev.S); prev = null; paint(); if (V.fit) near((x - V.x) / V.k, (y - V.y) / V.k); else whole(); return; }
    prev = { t, x, y, S: { ...S } }; tap(x, y, e.pointerType === 'mouse' ? 14 : 28);
  });
  mv.addEventListener('pointercancel', (e) => { pt.delete(e.pointerId); moved = true; });
  mv.addEventListener('wheel', (e) => { if (!M) return; e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0015)), ...loc(e)); }, { passive: false });
  mv.addEventListener('keydown', (e) => { if (!M || e.ctrlKey || e.metaKey || e.altKey) return; const d = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d) go(V.k, V.x + d[0] * 80, V.y + d[1] * 80); else if (e.key === '+' || e.key === '=') zoom(1.5, undefined, undefined, true); else if (e.key === '-') zoom(1 / 1.5, undefined, undefined, true); else return; e.preventDefault(); });

  const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
  function tap(sx, sy, R) {   // 손끝에서 가장 가까운 노선. 놓을 수 있는 노선을 조금 먼저 치고, 비슷하게 가까운 것이 여럿이면 물어봄
    if (!v) return; S.tip = null; const x = (sx - V.x) / V.k, y = (sy - V.y) / V.k, ok = lit();
    const all = M.routes.map((r) => { let d = 1e9; for (let i = 1; i < r.P.length; i++) d = Math.min(d, segD(x, y, r.P[i - 1], r.P[i])); return { r, d: d * V.k - (ok.has(r.id) ? R * .4 : 0) }; }).filter((o) => o.d < (ok.has(o.r.id) ? R * .8 : R * .6)).sort((a, b) => a.d - b.d);
    if (!all.length) return clear();
    let near = all.filter((o) => o.d < all[0].d + Math.min(6, R * .25)).map((o) => o.r); const can = near.filter((r) => ok.has(r.id)); if (can.length) near = can;
    near = near.filter((r) => !(r.color < 0 && r.pair !== undefined && r.pair < r.id && near.some((o) => o.id === r.pair && v.owner[o.id] < 0 && v.owner[r.id] < 0)));   // 똑같은 회색 짝은 하나만
    if (near.length === 1) pick(near[0].id); else { S.cand = near.slice(0, 4).map((r) => r.id); S.t = performance.now(); S.sel = null; S.tix = false; S.tk = null; paint(); }
  }
  function pick(id, focus) {
    const r = M.routes[id], w = waysOf(id); Object.assign(S, { tip: null, sel: id, cand: null, tk: null, tix: false, was: v.owner[id], t: performance.now(), way: 0 }); if (S.col != null && !w.length) S.col = null;
    paint(); show(r.P.map((p) => ({ x: p[0], y: p[1] }))); if (focus) { const h = $('.pnl h3'); if (h) h.focus({ preventScroll: true }); }
  }
  function clear() { S.tip = null; if (S.sel == null && !S.cand && S.tk == null && S.col == null && S.dr == null && !S.tix && S.who == null && S.see == null) return; Object.assign(S, { sel: null, cand: null, tk: null, col: null, dr: null, tix: false, who: null, see: null }); paint(); }

  /* ── 그리기 ── */
  const mine = () => room.me >= 0 && room.status === 'play' && v.pend.includes(room.me) && !!v.legal, legal = () => (mine() ? v.legal : null);
  const pays = (w, c) => (c === W ? w.wild > 0 : w.color === c), routesOf = (c) => ((legal() || {}).routes || []).filter((r) => c == null || r.ways.some((w) => pays(w, c)));
  const lit = () => new Set(routesOf(S.col).map((r) => r.id)), waysOf = (id) => ((routesOf(S.col).find((r) => r.id === id) || {}).ways || []).filter((w) => S.col == null || pays(w, S.col));
  let hot = new Set(), pin = new Set();
  const shut = (r) => r.pair !== undefined && v.owner[r.pair] >= 0 && (v.n < 4 || v.owner[r.pair] === room.me);
  function lastClaim() {   // 가장 최근에 놓인 노선: 기록에서 찾아 다시 접속해도 보임
    for (let i = v.log.length - 1; i >= 0; i--) { const m = /님이 (\S+?)–(\S+?) 노선을 놓고/.exec(v.log[i].t); if (m) { const r = M.routes.find((r) => r.name === m[1] + '–' + m[2] && v.owner[r.id] === v.log[i].s); return r ? r.id : -1; } }
    return -1;
  }
  const cls = (el, c) => { if ((el.getAttribute('class') || '') !== c) el.setAttribute('class', c); };
  function paintMap() {
    const ok = lit(), last = v.over ? -1 : lastClaim(), f = v.final && S.who != null ? v.final.find((x) => x.seat === S.who) : null, path = new Set(f ? f.path : []), hs = $('.hs').children, rs = $('.rs').children, ys = $('.ys'), on = (i) => i === S.sel || (S.cand && S.cand.includes(i));
    const see = S.sel == null && !S.cand && S.col == null && !v.over ? S.see : null, dim = S.sel != null || S.cand || S.col != null || path.size > 0 || see != null;   // see: 이름을 눌러 그 사람 기차만 봄
    M.routes.forEach((r, i) => {
      const o = v.owner[i], hide = o >= 0 ? 'own' : shut(r) ? 'shut' : dim && !on(i) && (S.col == null || S.sel != null || !ok.has(i)) ? 'dim' : '';
      cls(hs[i], on(i) ? 'pick' : path.has(i) ? 'path' : see != null ? (i === last && o === see ? 'last' : '') : ok.has(i) && S.sel == null && !S.cand ? 'ok' : i === last ? 'last' : ''); cls(rs[i], (kc(r.color) + ' ' + hide).trim());
      const y = ys.querySelector(`[data-y="${i}"]`); if (y) cls(y, (kc(r.color) + ' ' + hide).trim());
    });
    set('.tr', M.routes.filter((r) => v.owner[r.id] >= 0).map((r) => { const o = v.owner[r.id]; return `<g style="--c:${ctx.color(o)}"${path.size && !path.has(r.id) || (S.sel != null || S.cand) && !on(r.id) || see != null && see !== o ? ' class="dim"' : ''}><path class="lo" d="${r.line}"/><path class="ln" d="${r.line}"/><path class="b" d="${r.hull}"/><path class="m" d="${r.roof[o]}"/></g>`; }).join(''));
    // 목적지: 체크해 둔 표는 늘 보이고, 고르는 중이면 받은 표도 모두, 끝난 뒤에는 고른 표 하나
    const open = legal() && v.offer || [], tk = S.tk != null ? (f ? f.tickets : v.tickets || []).filter((t) => t.id === S.tk) : [], line = open.length ? open : tk;
    const pt = v.over ? [] : (v.tickets || []).filter((t) => pins.has(t.id)), way = (a, b) => `<path class="cs0" d="M${a.x} ${a.y}L${b.x} ${b.y}"/><path d="M${a.x} ${a.y}L${b.x} ${b.y}"/>`;
    hot = new Set(line.filter((t) => !open.length || S.pick.includes(t.id) || !S.pick.length).concat(pt).flatMap((t) => [t.a, t.b])); if (S.sel != null) { hot.add(M.routes[S.sel].a); hot.add(M.routes[S.sel].b); }
    pin = new Set([...(v.over ? [] : v.tickets || []).filter((t) => !t.done), ...open].flatMap((t) => [t.a, t.b]));
    const tl = (f) => line.map((t, i) => `<g class="${!open.length || S.pick.includes(t.id) ? 'on' : ''}">${f(M.C[t.a], M.C[t.b], i + 1)}</g>`).join('');
    set('.ts', pt.map((t) => `<g class="on${t.done ? ' dn' : ''}">${way(M.C[t.a], M.C[t.b])}</g>`).join('') + tl(way)); set('.tn', open.length ? tl((a, b, n) => `<circle cx="${(a.x + b.x) / 2}" cy="${(a.y + b.y) / 2}"/><text x="${(a.x + b.x) / 2}" y="${(a.y + b.y) / 2}" text-anchor="middle" dominant-baseline="central">${n}</text>`) : '');
    M.cities.forEach((c, i) => { const e = $('.cs').children[i].classList; e.toggle('hot', hot.has(c.id)); e.toggle('pin', pin.has(c.id)); });
    if (V.k) put();
  }
  function lack(r) {   // 내 카드로 모자란 만큼을 말로
    if (!v.hand) return ''; const h = v.hand, best = r.color >= 0 ? r.color : h.slice(0, W).reduce((b, n, i, a) => (n > a[b] ? i : b), 0), miss = r.len - h[W] - h[best];
    return v.players[room.me].trains < r.len ? '남은 기차가 모자라요.' : miss > 0 ? `${r.color >= 0 ? NAME[best] : '같은 색'}이나 기관차가 ${miss}장 더 필요해요.` : '';
  }
  function reason(r) {
    const o = v.owner[r.id]; if (o >= 0) return o === room.me ? '내가 놓은 노선이에요.' : `${nm(o)}님이 놓은 노선이에요.`;
    if (shut(r)) return v.n < 4 ? WHY.single : WHY.mine; if (v.over) return '주인 없이 끝난 노선이에요.'; if (room.me < 0) return '아직 주인이 없어요.';
    return lack(r) || (legal() ? v.step === 'draw2' ? '이번에는 카드를 한 장 더 가져와야 해요.' : '먼저 목적지를 골라 주세요.' : '카드가 충분해요. 내 차례에 놓을 수 있어요.');
  }
  const X = `<button type="button" class="ibtn" data-a="close" data-k="close" aria-label="닫기">${gl('x')}</button>`, head = (h, x = X) => `<div class="sh"><h3 tabindex="-1" data-k="h">${h}</h3>${x}</div>`;
  const tcard = (t, i, cl = '', num = '') => `<button type="button" class="tc${t.done ? ' done' : ''}${cl}" data-k="t${t.id}" ${i}>${num}<span>${M.C[t.a].name}<br>${M.C[t.b].name}</span><b>${t.pts}<span class="sr">점, ${t.done ? '이었어요' : '아직 못 이었어요'}</span></b>${gl(t.done ? 'check' : 'ring')}</button>`;
  const mini = (t) => { const a = M.C[t.a], b = M.C[t.b]; return `<svg class="mini" viewBox="-20 -20 ${M.w + 40} ${M.h + 40}" aria-hidden="true"><use class="land" href="#rl-land"/><path d="M${a.x} ${a.y}L${b.x} ${b.y}"/><circle cx="${a.x}" cy="${a.y}" r="${M.h / 18}"/><circle cx="${b.x}" cy="${b.y}" r="${M.h / 18}"/></svg>`; };
  const tkBtn = (t) => tcard(t, `data-a="tkt" data-i="${t.id}" aria-pressed="${v.over ? S.tk === t.id : pins.has(t.id)}"`), mineT = () => (v.tickets || []).slice().sort((a, b) => a.done - b.done);
  const tipB = () => (S.tip ? '<b class="x-tip">추천</b> ' : ''), hintB = () => (ctx.hint && !S.tip ? `<button type="button" class="btn x-hint" data-a="hint" data-k="hint"${asking ? ' disabled' : ''}>추천</button>` : '');
  const words = (x) => [x.n && `${NAME[x.color]} ${x.n}장`, x.wild && `기관차 ${x.wild}장`].filter(Boolean).join(', ');   // 낼 카드를 말로
  function paintSel() {
    if (v.over && S.who != null) { const f = v.final.find((x) => x.seat === S.who); return set('.pnl', head(`${nm(S.who)} <small>가장 긴 길 ${f.len}칸${f.bonus ? ' +' + f.bonus + '점' : ''}</small>`) + `<div class="tg">${f.tickets.map(tkBtn).join('')}</div>`); }
    if (S.cand) return set('.pnl', head('어느 노선인가요?') + `<div class="ways" data-sc>${S.cand.map((i) => { const r = M.routes[i], o = v.owner[i], same = S.cand.every((k) => M.routes[k].name === r.name); return `<button type="button" class="opt" data-a="route" data-r="${i}" data-k="r${i}">${o >= 0 ? `<i style="--sc:${ctx.color(o)}">${piece(o)}</i>` : chip(r.color)}${same ? kind(r) : r.name} ${r.len}칸</button>`; }).join('')}</div>`);
    if (S.sel != null) {
      const r = M.routes[S.sel], w = waysOf(r.id); if (S.way >= w.length) S.way = 0;
      return set('.pnl', head(`${r.name} <small>${w.length ? '' : kind(r) + ' '}${r.len}칸 · ${PTS[r.len]}점</small>`) + (w.length ? `<div class="pay"><div class="ways" role="group" aria-label="낼 카드 고르기" data-sc>${w.map((x, i) => `<button type="button" class="opt" data-a="way" data-i="${i}" data-k="w${i}" aria-pressed="${i === S.way}" aria-label="${words(x)}">${x.n ? chip(x.color, x.n) : ''}${x.wild ? chip(W, x.wild) : ''}</button>`).join('')}</div></div>` : `<p>${reason(r)}</p>`));
    }
    set('.pnl', S.tix && v.tickets && v.tickets.length ? `<div class="tg">${mineT().map(tkBtn).join('')}</div><p class="pt">누른 목적지는 다시 누를 때까지 지도에 남아요.</p>` : '');
  }
  function paintPlayers() {
    set('.pl', v.players.map((p, i) => {
      const s = room.seats[i] || {}, tag = s.afk ? '자동 · ' : s.on === false && !s.bot ? '끊김 · ' : '', it = (g, n, t) => `<i>${g}${n}<span class="sr">${t}</span></i>`;
      return `<li class="${i === room.me ? 'me' : ''}" style="--sc:${ctx.color(i)}"${v.turn === i ? ' aria-current="true"' : ''}><button type="button" class="x-p${v.pend.includes(i) ? ' on' : ''}${i === room.me ? ' me' : ''}" data-a="see" data-i="${i}" data-k="p${i}" aria-pressed="${S.see === i}"><span class="nl"><b>${tag}${nm(i)}</b><strong>${p.score}<span class="sr">점</span></strong></span><span class="st">${it(piece(i), p.trains, '량 남은 기차')}${it(gl('card'), p.cards, '장 카드')}${it(gl('flag'), p.tickets, '장 목적지')}</span><span class="sr">누르면 이 사람 기차만 지도에 보여요</span></button></li>`;
    }).join(''));
  }
  const names = (t) => esc(t).replace(/\{p(\d)\}/g, (_, i) => nm(+i));
  function news() {
    const e = v.ev.filter((e) => /^(claim|draw|tickets|keep)$/.test(e.k)).pop(); if (!e || v.over) { const l = v.log[v.log.length - 1]; return l ? names(l.t.replace('여행이 끝났어요. ', '')) : ''; }
    const t = e.k === 'claim' ? `${M.routes[e.r].name} +${e.pts}점` : e.k === 'draw' ? e.s === room.me && v.got.length ? `${NAME[v.got[v.got.length - 1]]} 1장 받았어요` : (e.slot < 0 ? '더미에서 1장' : `${NAME[e.c]} 카드`) : e.k === 'tickets' ? '목적지 고르는 중' : `목적지 ${e.count}장 고름`;
    return `<b>${nm(e.s)}</b> ${t}${v.ev.some((e) => e.k === 'sweep') ? ' · 기관차 3장, 새로 깔림' : ''}`;
  }
  function paintSup(L, offer) {
    const flip = new Set(v.ev.filter((e) => e.k === 'flip').map((e) => e.slot)), on = !!L && !offer;
    set('.sup', v.over || offer ? '' : `<button type="button" class="mc deck" data-a="slot" data-i="-1" data-k="deck" aria-pressed="${S.dr === -1}"${on && L.deck ? '' : ' disabled'} aria-label="기차 카드 더미에서 뽑기, ${v.deck}장 남음">${car(W)}<span>${v.deck ? '더미 ' + v.deck : v.disc ? '섞기' : '없음'}</span></button>`
      + v.open.map((c, i) => { const w = on && L.why.slots[i]; return c < 0 ? '<span class="mc none">빈 자리</span>' : `<button type="button" class="mc k${c}${flip.has(i) ? ' new' : ''}" data-a="slot" data-i="${i}" data-k="s${i}" aria-pressed="${S.dr === i}"${!on ? ' disabled' : w ? ' aria-disabled="true"' : ''}>${sym(c)}${car(c)}<span>${NAME[c]}</span></button>`; }).join('')
      + `<button type="button" class="mc deck tick${S.tip === 'tickets' ? ' tipd' : ''}" data-a="more" data-k="more"${on && L.tickets ? '' : ' disabled'} aria-label="목적지 더 받기, ${v.tdeck}장 남음">${gl('flag')}<span>목적지</span><span>${v.tdeck}</span></button>`);
  }
  /** 지금 볼 칸: 내가 정할 게 있을 때만 그 칸을 또렷하게 두고 나머지는 옅게. 옅은 칸을 누르면 그 할 일이 끝날 때까지 모두 또렷 (null = 모두 또렷) */
  const ZONES = ['pl', 'tix', 'mv', 'pins', 'sup', 'hand'];
  function focus() {
    const L = legal(); if (!L || L.pass || v.over || lift === v.step || S.see != null || S.tix || S.tk != null) return null;
    if (L.keep) return ['mv', 'pins', 'tix']; if (S.tip === 'tickets') return ['sup']; if (S.sel != null || S.cand || S.col != null) return ['mv', 'pins', 'hand'];
    return S.dr != null || v.step === 'draw2' ? ['sup', 'hand'] : ['sup', 'mv', 'pins', 'hand', 'tix'];
  }
  function paint() {
    if (!M || !v || dead) return; if (lift !== null && (!legal() || lift !== v.step)) lift = null;
    const L = legal(), me = room.me, offer = !!(L && L.keep), over = v.over;
    if (S.sel != null && v.owner[S.sel] !== S.was) S.sel = null;   // 그사이 누가 놓음
    if (S.col != null && !routesOf(S.col).length) S.col = null;
    if (S.tk != null && !(over ? v.final.flatMap((f) => f.tickets) : v.tickets || []).some((t) => t.id === S.tk)) S.tk = null;
    if (!over) S.who = null; else S.sel = S.cand = null;
    if (S.dr != null && (!L || offer || S.sel != null || S.cand || S.col != null || S.tk != null || S.tix || (S.dr < 0 ? !L.deck : v.open[S.dr] !== S.drc || L.why.slots[S.dr]))) S.dr = null;   // 다른 것을 골랐거나 그 카드가 바뀜
    if (offer) S.tix = false; if (over) S.see = null;
    if (v.tickets && !over) { const own = v.tickets.map((t) => t.id), n = pins.size; pins.forEach((i) => { if (!own.includes(i)) pins.delete(i); }); if (n !== pins.size) pinSave(); }   // 새 판이면 비워짐
    S.pick = offer ? S.pick.filter((i) => L.keep.ids.includes(i)) : [];
    cls(rb, ['rb', 'n' + v.n, L && v.step === 'draw2' && 'is-draw2', offer && 'is-off', over && 'is-over', me < 0 && 'is-watch', S.col != null && 'is-col'].filter(Boolean).join(' '));
    paintPlayers(); paintSel(); cover(); paintSup(L, offer); paintMap();
    set('.lb', v.last > 0 ? `<b>마지막 바퀴</b> ${me < 0 ? `${v.last}번 남았어요.` : v.turn === me ? '이번이 내 마지막 차례예요.' : (me - v.turn + v.n) % v.n < v.last ? '내 차례는 한 번 남았어요.' : '내 차례는 끝났어요.'}` : '');
    const T = over || me < 0 ? [] : mineT(), done = T.filter((t) => t.done).length;
    set('.pins', T.filter((t) => pins.has(t.id)).map((t) => `<span${t.done ? ' class="done"' : ''}>${gl(t.done ? 'check' : 'flag')}${M.C[t.a].name}–${M.C[t.b].name} <b>${t.pts}</b></span>`).join(''));
    set('.tix', T.map(tkBtn).join(''));
    const lastMine = me >= 0 && v.log.filter((l) => l.s === me).pop(), got = lastMine && /뽑았|가져갔/.test(lastMine.t) ? v.got : [];
    set('.hand', v.hand && !over ? v.hand.map((n, k) => { if (!n) return ''; const g = got.filter((c) => c === k).length; return `<li><button type="button" class="hc x-c k${k}${n > 1 ? ' many' : ''}${g ? ' got' : ''}" data-a="hand" data-i="${k}" data-k="h${k}" aria-pressed="${S.col === k}"${L && L.routes && v.step === 'choose' ? '' : ' disabled'}>${sym(k)}${car(k)}<b>${n}</b><span class="hn">${NAME[k]}</span>${g ? `<em>+${g}<span class="sr">장 방금 받음</span></em>` : ''}</button></li>`; }).join('') : '');
    const ways = S.sel != null ? waysOf(S.sel).length : 0, need = offer ? L.keep.min - S.pick.length : 0, B = (a, t, x = '') => `<button type="button" class="btn pri" data-a="${a}" data-k="${a}"${x}>${t}</button>`;
    const pri = !L || over ? '' : L.pass ? B('pass', '넘기기') : offer ? B('keep', need > 0 ? `${need}장 더 골라요` : `${S.pick.length}장 가져가기`, need > 0 ? ' disabled' : '') : ways ? B('claim', '놓기', ` aria-label="${words(waysOf(S.sel)[S.way])} 내고 놓기"`) : S.dr != null ? B('take', S.dr < 0 ? '더미에서 뽑기' : NAME[S.drc] + ' 가져오기') : '';
    const p = !L || over ? '' : S.tip === 'tickets' ? '목적지를 더 받아요' : L.pass ? '할 수 있는 일이 없어요.' : offer ? `목적지를 ${L.keep.min}장 이상 골라요` : ways ? (ways > 1 ? '낼 카드를 고르고 놓아요' : '이 카드를 내고 놓아요') : S.dr != null ? (v.step === 'draw2' || S.drc === W ? '가져오면 차례 끝' : '2장 중 첫 번째') : v.step === 'draw2' ? '한 장 더 골라요' : S.col != null ? `${NAME[S.col]}${S.col === W ? '로' : '으로'} 놓을 노선을 눌러요.` : '카드 · 노선 · 목적지 중 하나';
    set('.inf', over ? '' : `<p>${p ? `<b class="do">${tipB()}${p}</b>` : ''}${pri && !L.pass ? '' : `<span>${news()}</span>`}</p>${T.length && !pri ? `<button type="button" class="btn" data-a="tix" data-k="tix" aria-expanded="${S.tix}" aria-label="내 목적지 ${T.length}장 중 ${done}장 이었어요">${gl('flag')}<span><u>목적지 </u>${done}/${T.length}</span></button>` : ''}${L && !L.pass && S.dr == null && S.sel == null && !S.cand && S.col == null ? hintB() : ''}${pri}`);
    set('.off', offer ? `<div class="ol">${v.offer.map((t, i) => tcard(t, `data-a="offer" data-i="${t.id}" aria-pressed="${S.pick.includes(t.id)}"`, ' oc', mini(t) + `<i class="on">${i + 1}</i>`)).join('')}</div>` : '');
    if ((offer || over) !== wasOff) { wasOff = offer || over; requestAnimationFrame(() => { if (!dead) wasOff ? whole() : home(); }); }   // 목적지를 고르는 동안과 끝난 뒤에는 지도 전체
    set('.fin', over ? `<ol>${v.final.slice().sort((a, b) => a.rank - b.rank || a.seat - b.seat).map((f) => `<li class="${f.seat === me ? 'me' : ''}" style="--sc:${ctx.color(f.seat)}"><button type="button" data-a="who" data-i="${f.seat}" data-k="f${f.seat}" aria-pressed="${S.who === f.seat}"><span class="rk">${f.rank}<span class="sr">등</span></span>${piece(f.seat)}<span class="fn"><b>${nm(f.seat)}</b><small>노선 ${v.players[f.seat].routePts} · 목적지 +${f.plus}${f.minus ? ' −' + f.minus : ''}${f.bonus ? ' · 긴 길 +' + f.bonus : ''}</small></span><strong>${f.score}<span class="sr">점</span></strong></button></li>`).join('')}</ol>` : '');
    refocus(); const f = focus(); for (const z of ZONES) $('.' + z).classList.toggle('dz', !!f && !f.includes(z));
  }

  /* ── 연출: 가져간 카드가 날아감 · 놓은 노선 위로 점수가 떠오름 ── */
  function fly(e, from) {
    const to = e.s === room.me ? $(`.hc.k${v.got[v.got.length - 1]}`) || $('.hand') : root.querySelectorAll('.pl li')[e.s]; if (!from || !to || !root.animate) return;
    const a = root.getBoundingClientRect(), b = to.getBoundingClientRect(), c = e.slot >= 0 ? e.c : e.s === room.me ? v.got[v.got.length - 1] : -1, d = document.createElement('i'); if (!b.width) return;
    d.className = 'mc fly ' + (c < 0 ? 'deck' : 'k' + c); d.innerHTML = car(c < 0 ? W : c); d.style.cssText = `left:${from.left - a.left}px;top:${from.top - a.top}px;width:${from.width}px;height:${from.height}px`; root.append(d);
    d.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - from.left - from.width / 2}px,${b.top + b.height / 2 - from.top - from.height / 2}px) scale(.5)`, opacity: .4 }], { duration: 300, easing: 'cubic-bezier(.2,0,0,1)' }).onfinish = () => d.remove();
  }
  function rise(e) { const c = M.routes[e.r].cells[M.routes[e.r].len >> 1], t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('x', c[0]); t.setAttribute('y', c[1]); t.textContent = '+' + e.pts; $('.fl').append(t); t.onanimationend = () => t.remove(); }

  /* ── 창: 노선 목록(지도 대신 쓸 수 있는 길) · 점수표와 기록 ── */
  function openMenu(tab) {
    const ok = [...lit()], cs = M.cities.slice().sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    const row = (i) => { const r = M.routes[i], o = v.owner[i], can = ok.includes(i); return `<li><button type="button" class="opt" data-r="${i}">${o >= 0 ? `<i style="--sc:${ctx.color(o)}">${piece(o)}</i>` : chip(r.color)}<span class="ri"><b>${r.name}</b><small>${kind(r)} ${r.len}칸 · ${PTS[r.len]}점${can ? '' : ' · ' + reason(r)}</small></span></button></li>`; };
    const list = `<label class="sl">어디에서 시작하나요?<select class="inp"><option value="">지금 놓을 수 있는 노선 (${ok.length}개)</option>${cs.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label><label class="chk"><input type="checkbox"${store() ? ' checked' : ''}>노선 칸에 색 기호 보기</label><ul class="rl"></ul>`;
    const log = `<div class="tw"><table class="tbl"><thead><tr><th>이름</th><th class="n">점수</th><th class="n">기차</th><th class="n">카드</th><th class="n">목적지</th><th class="n">긴 길</th></tr></thead><tbody>${v.players.map((p, i) => `<tr class="${i === room.me ? 'me' : ''}" style="--sc:${ctx.color(i)}"><td>${piece(i)} ${nm(i)}</td><td class="n">${p.score}</td><td class="n">${p.trains}</td><td class="n">${p.cards}</td><td class="n">${p.tickets}</td><td class="n">${p.len}</td></tr>`).join('')}</tbody></table></div><ol class="ll">${v.log.slice().reverse().map((l) => `<li>${names(l.t)}</li>`).join('')}</ol>`;
    close = ctx.sheet('노선과 기록', `<div class="g-rail-sheet"><div class="seg"><button type="button" data-t="list">노선 목록</button><button type="button" data-t="log">점수표와 기록</button></div><div class="bd"></div></div>`, (el, shutIt) => {
      const bd = el.querySelector('.bd'), show = (t) => {
        el.querySelectorAll('[data-t]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === t)); bd.innerHTML = t === 'log' ? log : list; if (t === 'log') return;
        const s = bd.querySelector('select'), ul = bd.querySelector('.rl'), fill = () => { const ids = s.value ? M.routes.filter((r) => r.a === s.value || r.b === s.value).map((r) => r.id) : ok; ul.innerHTML = ids.map(row).join('') || '<li class="empty">지금 놓을 수 있는 노선이 없어요. 도시를 골라 살펴보세요.</li>'; };
        s.onchange = fill; fill(); ul.onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) { shutIt(); pick(+b.dataset.r, true); } }; bd.querySelector('input').onchange = (e) => { store(e.target.checked); put(); };
      };
      el.querySelector('.seg').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) show(b.dataset.t); }; show(tab);
    });
  }

  /* ── 누르기 ── */
  function send(m, el) {   // 보내는 동안과 답이 온 직후 0.25초는 다시 눌러도 무시 (두 번 눌러 두 장을 가져가지 않게)
    if (busy) return; if (!mine()) return ctx.toast('내 차례가 지나갔어요.'); busy = true; root.classList.add('busy'); if (el) el.classList.add('sent');
    const done = () => { if (el) el.classList.remove('sent'); clearTimeout(tm); tm = setTimeout(() => { busy = false; root.classList.remove('busy'); }, 250); };
    Promise.resolve(ctx.send(m)).then(() => { if (m.a !== 'pass') Object.assign(S, { sel: null, cand: null, col: null, dr: null, tip: null }); if (!dead) paint(); done(); }, done);
  }
  /** 추천: 엔진의 가장 센 AI 가 고른 수를 화면에 골라만 둠. 보내는 것은 내가 누를 때 */
  function hint() {
    if (asking || busy || !ctx.hint) return; const k = evN + v.step; asking = true; paint();
    ctx.hint().then((m) => { if (dead || !mine() || evN + v.step !== k) return; clear();
      if (m.a === 'claim') { pick(m.r); S.way = Math.max(0, waysOf(m.r).findIndex((w) => w.color === m.color && w.n === m.n && w.wild === m.wild)); }
      else if (m.a === 'draw') Object.assign(S, { dr: m.slot, drc: m.slot < 0 ? -1 : v.open[m.slot], t: performance.now() });
      else if (m.a === 'keep') S.pick = m.ids.slice(); S.tip = m.a; }, () => ctx.toast('추천을 받지 못했어요. 잠시 뒤 다시 눌러 주세요.', true)).then(() => { asking = false; if (!dead) paint(); });
  }
  const ACT = {
    hint,
    zoom: () => { if (V.fit) { const c = [...(hot.size ? hot : pin)].map((i) => M.C[i]), m = (k, d) => (c.length ? c.reduce((s, p) => s + p[k], 0) / c.length : d); near(m('x', M.w / 2), m('y', M.h / 2)); } else whole(); },
    menu: () => openMenu('list'), see: (b) => { const i = +b.dataset.i, on = S.see === i ? null : i; clear(); S.see = on; paint(); if (on != null) { const p = M.routes.filter((r) => v.owner[r.id] === i).flatMap((r) => r.P.map((q) => ({ x: q[0], y: q[1] }))); if (p.length) show(p); else ctx.toast(`${ctx.name(i)}님은 아직 놓은 기차가 없어요.`); } }, close: (b, e) => { if (!e.detail || performance.now() - S.t > 350) clear(); },   // 노선을 누른 손가락 밑에 닫기 단추가 뜨면 같은 누르기로 바로 닫히지 않게
    retry: () => boot(), reload: () => location.reload(),
    route: (b) => pick(+b.dataset.r, true), way: (b) => { S.way = +b.dataset.i; paint(); },
    claim: (b, e) => { if (e.detail && performance.now() - S.t < 350) return; const w = waysOf(S.sel); if (w.length) send({ a: 'claim', r: S.sel, ...w[S.way] }, b); },   // 지도를 두 번 누르다가 바로 놓이지 않게
    slot: (b) => { const i = +b.dataset.i, L = legal(); if (!L) return; const w = L.why && L.why.slots[i]; if (w) return ctx.toast(WHY[w]);   // 누르면 고르기만 하고, '가져오기' 나 같은 카드를 한 번 더 눌러야 가져옴
      if (S.dr === i) { if (performance.now() - S.t > 350) send({ a: 'draw', slot: i }, b); return; } Object.assign(S, { dr: i, drc: i < 0 ? -1 : v.open[i], t: performance.now(), sel: null, cand: null, col: null, tk: null, tix: false }); paint(); },
    take: (b) => { if (S.dr != null) send({ a: 'draw', slot: S.dr }, b); },
    hand: (b) => { const c = +b.dataset.i; if (S.col !== c && !routesOf(c).length) return ctx.toast(`${NAME[c]} 카드로 놓을 수 있는 노선이 아직 없어요.`); Object.assign(S, { col: S.col === c ? null : c, sel: null, cand: null, tk: null, tix: false }); paint(); if (S.col != null && !V.fit && !routesOf(c).some((r) => M.routes[r.id].cells.every((p) => { const x = p[0] * V.k + V.x, y = p[1] * V.k + V.y; return x > 8 && y > 8 && x < V.w - 8 && y < V.h - 8; }))) whole(); },   // 놓을 노선이 화면 밖에만 있으면 전체로
    more: () => ctx.ask(`목적지를 더 받을까요?\n${Math.min(3, v.tdeck)}장을 받아 1장 이상 꼭 골라요. 이번 차례는 이것으로 끝나고, 못 이은 목적지는 점수가 깎여요.`, '목적지 받기', () => send({ a: 'tickets' })),
    pass: (b) => send({ a: 'pass' }, b),
    tix: () => { if (busy) return; const on = !S.tix; clear(); S.tix = on; paint(); },
    tkt: (b) => { const i = +b.dataset.i; if (!v.over) { const on = !pins.has(i), t = v.tickets.find((x) => x.id === i); if (on) pins.add(i); else pins.delete(i); pinSave(); paint(); if (on && t) show([M.C[t.a], M.C[t.b]]); return; } Object.assign(S, { tk: S.tk === i ? null : i, sel: null, cand: null, col: null }); paint(); const t = [...(v.tickets || []), ...(v.final || []).flatMap((f) => f.tickets)].find((t) => t.id === S.tk); if (t) show([M.C[t.a], M.C[t.b]]); },
    offer: (b) => { const i = +b.dataset.i; S.pick = S.pick.includes(i) ? S.pick.filter((x) => x !== i) : [...S.pick, i]; paint(); },
    keep: (b) => send({ a: 'keep', ids: v.offer.map((t) => t.id).filter((i) => S.pick.includes(i)) }, b),
    who: (b) => { const i = +b.dataset.i; S.who = S.who === i ? null : i; S.tk = null; paint(); if (S.who != null) show(v.final.find((f) => f.seat === i).path.flatMap((id) => M.routes[id].P.map((p) => ({ x: p[0], y: p[1] })))); }
  };
  for (const t of ['pointerdown', 'click']) root.addEventListener(t, (e) => { if (v && M && e.target.closest(':is(.rb,.left,.mapb)>.dz')) { lift = v.step; paint(); } }, true);
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && root.contains(b) && !b.disabled && (v && M || b.dataset.a === 'retry')) { if (['slot', 'hand', 'offer'].includes(b.dataset.a) && b.getAttribute('aria-pressed') !== 'true' || b.dataset.a === 'offer') S.tip = null; ACT[b.dataset.a](b, e); } });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { clear(); if (document.activeElement === document.body) $('[data-a=menu]').focus({ preventScroll: true }); } });

  const say = (t, a, b) => { mv.innerHTML = `<div class="ld"><p>${t}</p>${a ? `<button type="button" class="btn" data-a="${a}">${b}</button>` : ''}</div>`; };
  function boot() { say('지도를 불러오고 있어요…'); loadMap().then((j) => { if (dead) return; J = j; if (v) ready(); }, () => { if (!dead) say('지도를 불러오지 못했어요.', 'retry', '다시 불러오기'); }); }
  function ready() {
    if (M || !J) return; const m = J[v.map]; if (!m || m.ver !== v.mapVer) return say('지도가 새로 바뀌었어요.', 'reload', '다시 열기');
    M = m; mv.innerHTML = drawMap(m, v.map); wasOff = v.over || !!(legal() && v.legal.keep); paint(); V.w = mv.clientWidth; V.h = mv.clientHeight; if (wasOff) put(); else home(true);
  }
  boot();

  return {
    update(nv, nr) {
      const slot = {}; root.querySelectorAll('.sup [data-a=slot]').forEach((b) => { slot[b.dataset.i] = b.getBoundingClientRect(); });
      v = nv; room = nr; ready(); if (!M) return;
      const top = v.ev.length ? v.ev[v.ev.length - 1].n : 0, fresh = evN >= 0 ? v.ev.filter((e) => e.n > evN) : []; if (top > evN) S.tip = null; evN = Math.max(evN, top); paint();
      for (const e of fresh) { if (e.k === 'claim') ctx.sfx('chip'); else if (e.k === 'draw' || e.k === 'tickets') ctx.sfx('card'); if (!ctx.reduced && e.k === 'draw') fly(e, slot[e.slot]); if (!ctx.reduced && e.k === 'claim') rise(e); }
      const now = new Set((v.tickets || []).filter((t) => t.done).map((t) => t.id)); if (linked && !v.over) for (const t of v.tickets || []) if (t.done && !linked.has(t.id)) ctx.toast(`목적지를 이었어요. ${M.C[t.a].name}–${M.C[t.b].name} ${t.pts}점`);
      linked = now;
    },
    destroy() { dead = true; clearTimeout(tm); cancelAnimationFrame(raf); cancelAnimationFrame(anim); ro.disconnect(); if (close) close(); root.innerHTML = ''; }
  };
}

const rules = () => `<h3>목표</h3><p>기차 카드를 모아 도시 사이에 노선을 놓고, 나만 보는 목적지 표에 적힌 두 도시를 이어요. 끝났을 때 점수가 가장 높은 사람이 이겨요. 2~5명이 해요.</p>
<h3>시작</h3><p>카드 4장과 목적지 3장을 받고, 목적지는 2장 이상 골라 가져요. 기차는 45량이에요(짧게 하는 방은 30량). 지도는 북미와 우리나라 중에서 방을 만들 때 골라요.</p>
<h3>내 차례에는 셋 중 하나만</h3><ul><li><b>카드 가져오기</b> 깔린 5장이나 더미에서 2장을 가져와요. 깔린 기관차는 첫 장으로만 가져올 수 있고, 그 한 장으로 차례가 끝나요. 더미에서 나온 기관차는 보통 카드처럼 세요.</li><li><b>노선 놓기</b> 칸 수만큼 같은 색 카드를 내고 내 기차를 놓아요. 한 차례에 노선 하나예요. 내 노선과 떨어진 곳에 놓아도 돼요.</li><li><b>목적지 더 받기</b> 3장을 받아 1장 이상 골라요. 나머지는 더미 맨 밑으로 돌려줘요.</li></ul>
<h3>카드</h3><p>빨강 · 주황 · 노랑 · 초록 · 파랑 · 분홍 · 검정 · 하양이 12장씩, 기관차가 14장이에요. 기관차는 어떤 색으로도 쓸 수 있고, 기관차만 내도 돼요. 기관차가 3장 이상 깔리면 다섯 장을 모두 새로 깔아요. 손에 드는 장수에는 제한이 없어요.</p>
<h3>노선</h3><ul><li>색이 있는 노선은 그 색 카드로, 회색 노선은 아무 색이나 한 가지로 맞춰 내요.</li><li>나란히 놓인 두 노선은 2~3명이면 하나만 쓸 수 있어요. 4~5명이면 둘 다 쓰지만, 한 사람이 둘 다 가질 수는 없어요.</li></ul>
<table><tr><th>칸 수</th>${[1, 2, 3, 4, 5, 6].map((i) => `<td>${i}</td>`).join('')}</tr><tr><th>점수</th>${[1, 2, 3, 4, 5, 6].map((i) => `<td>${PTS[i]}</td>`).join('')}</tr></table>
<h3>끝나는 때</h3><p>차례를 마친 사람의 기차가 2량 이하면 마지막 바퀴예요. 그 사람까지 모두 한 번씩 더 하고 끝나요. 할 수 있는 일이 없으면 차례를 넘기고, 모두 이어서 넘겨도 끝나요.</p>
<h3>마지막 점수</h3><ul><li>이은 목적지는 적힌 점수를 더하고, 못 이은 목적지는 그만큼 빼요.</li><li>가장 긴 길을 만든 사람은 10점을 더 받아요. 같으면 모두 받아요. 같은 도시는 여러 번 지나도 되지만 노선은 한 번씩만 세요.</li><li>점수가 같으면 이은 목적지가 많은 사람, 그다음은 가장 긴 길이 더 긴 사람이 앞서요. 그래도 같으면 공동 순위예요.</li></ul>
<h3>화면 쓰는 법</h3><ul><li>내 차례에는 지금 볼 곳만 또렷하고 나머지는 옅어요. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷해져요.</li><li>‘추천’을 누르면 가장 센 AI가 고를 수를 골라 둬요. 그대로 해도 되고 바꿔도 돼요.</li><li>카드나 더미를 누르면 골라지고, ‘가져오기’ 단추나 같은 카드를 한 번 더 누르면 가져와요. 방금 받은 카드는 손패에 +1로 보여요.</li><li>내 차례에 빛나는 노선이 지금 놓을 수 있는 노선이에요. 노선을 누르고 낼 카드를 고른 뒤 놓기를 눌러요. 손패의 색을 먼저 누르면 그 색으로 놓을 수 있는 노선만 남아요.</li><li>지도를 끌거나 두 손가락으로 벌려요. 두 번 누르면 크게 보거나 전체로 돌아와요.</li><li>동그란 테가 있는 도시는 아직 못 이은 내 목적지예요. 목적지 표를 누르면 다시 누를 때까지 두 도시를 잇는 선이 지도에 남아요.</li><li>놓은 기차는 사람 색 띠 위에 있고 지붕의 무늬도 사람마다 달라요. 위쪽의 이름을 누르면 그 사람 기차만 남고, 다시 누르면 돌아와요.</li></ul>`;

export default { mount, rules, fit: true };
