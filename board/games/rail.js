/* 팔도 기차여행 — 게임판 화면. 규칙 판정은 서버가 하고, 여기서는 view 를 그리고 고른 수만 보냄 (view / move 설명: board_rt/규격.txt)
 * 지도(rail-map.json)는 엔진에서 내보낸 사본. 땅 모양 · 카드 그림 · 배치는 모두 직접 그린 것 */
const W = 8, NAME = ['사과', '감귤', '유채', '녹차', '고등어', '포도', '김', '쌀', '보따리'], PTS = [0, 1, 2, 4, 7, 10, 15];
const WHY = {
  cards: '카드가 모자라요.', sea: '뱃길에는 보따리가 1장 이상 필요해요.', trains: '남은 기차가 모자라요.',
  single: '2~3명일 때는 나란한 노선 중 하나만 쓸 수 있어요.', mine: '나란한 노선은 한 사람이 둘 다 가질 수 없어요.',
  wild2: '두 번째로는 깔린 보따리를 가져올 수 없어요.', empty: '빈 자리예요.'
};
/* 특산물 그림(24칸). 카드 · 손패 · 노선 칸에 같은 그림을 씀 → 색을 구분하기 어려워도 짝을 맞출 수 있음 */
const ICON = [
  '<path d="M12 7C10 5 5 5.400 4 10c-.9 4.600 2.500 11.500 5.500 11.500 1.200 0 1.600-.6 2.500-.6s1.300.6 2.500.6c3 0 6.400-6.900 5.500-11.500-1-4.600-6-5-8-3zM12.200 5.600C12 3.500 13.600 1.500 16.200 1.500c.2 2.400-1.500 4.100-4 4.100z"/>',
  '<g fill="none" stroke="currentColor" stroke-width="2.300"><circle cx="12" cy="12" r="9.300"/><path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/></g>',
  '<circle cx="7.300" cy="7.300" r="5"/><circle cx="16.700" cy="7.300" r="5"/><circle cx="7.300" cy="16.700" r="5"/><circle cx="16.700" cy="16.700" r="5"/>',
  '<path d="M2.500 21.500C1.500 9 9 2 22 2c.5 12-6 19.500-16 17.500l6.500-8L4.600 18z"/>',
  '<path d="M1 12c4-7 11-8 15-2.500L23 5v14l-7-4.500C12 20 5 19 1 12z"/>',
  '<circle cx="5" cy="8" r="3.400"/><circle cx="12" cy="8" r="3.400"/><circle cx="19" cy="8" r="3.400"/><circle cx="8.500" cy="14" r="3.400"/><circle cx="15.500" cy="14" r="3.400"/><circle cx="12" cy="20" r="3.400"/><path d="M11 1h2v4h-2z"/>',
  '<path fill-rule="evenodd" d="M3 3h18v18H3zM6 7.500h12v2H6zM6 14.500h12v2H6z"/>',
  '<ellipse cx="12" cy="7" rx="3.200" ry="5.600"/><ellipse cx="6" cy="16" rx="3.200" ry="5.600" transform="rotate(28 6 16)"/><ellipse cx="18" cy="16" rx="3.200" ry="5.600" transform="rotate(-28 18 16)"/>',
  '<path d="M3 15c0-3 4-5 9-5s9 2 9 5c0 4.500-4 7.500-9 7.500S3 19.500 3 15zM12 10C8 9 4.500 6.500 3.500 1.500 8 1.500 11.300 4 12 7.500c.7-3.500 4-6 8.500-6C19.500 6.500 16 9 12 10z"/>'
];
const SEA = '<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M2 9c3-4.500 6-4.500 9 0s7 4.500 11 0M2 17c3-4.500 6-4.500 9 0s7 4.500 11 0"/>';
const GLY = {
  train: '<path fill-rule="evenodd" d="M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM7 6v5h10V6zM6 22l2-3h8l2 3z"/>',
  card: '<path fill-rule="evenodd" d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM8 5v14h8V5z"/>',
  flag: '<path d="M5 2h2.500v1H20l-3 5 3 5H7.500v9H5z"/>',
  check: '<path fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" d="M4 12.500l5.500 5.500L20 6.500"/>',
  ring: '<circle fill="none" stroke="currentColor" stroke-width="2.500" cx="12" cy="12" r="8"/>',
  x: '<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/>'
};
const svg = (s, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`;
const ic = (k, c) => svg(k < 0 ? '' : ICON[k], c), gl = (k, c) => svg(GLY[k], c);
const chip = (k) => `<i class="kc k${k}">${k < 0 ? '' : ic(k)}</i>`;

/* 땅 모양: 도시 바깥을 따라 직접 찍은 점 → 부드러운 곡선 */
const LAND = [[120, -400], [690, -400], [672, -40], [712, 50], [732, 120], [798, 190], [838, 292], [876, 430], [888, 540], [912, 640], [930, 730], [908, 800], [910, 890], [880, 960], [845, 1042], [760, 1062], [700, 1042], [668, 1090], [634, 1140], [590, 1110], [540, 1090], [505, 1120], [484, 1172], [446, 1140], [400, 1108], [330, 1130], [280, 1180], [232, 1206], [186, 1160], [120, 1130], [66, 1096], [90, 1020], [130, 930], [150, 830], [165, 742], [118, 670], [108, 600], [84, 520], [78, 430], [120, 398], [200, 400], [236, 350], [150, 318], [126, 268], [172, 210], [172, 120], [120, 60]];
function blob(p) {
  const n = p.length, f = (x) => Math.round(x * 10) / 10; let d = 'M' + p[0];
  for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n]; d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(f).join(' '); }
  return d + 'z';
}

/* 지도 자료: 한 번만 읽고 노선 모양을 계산해 둠. 실패하면 다음에 다시 읽음 */
let mapJob = null;
const loadMap = () => mapJob || (mapJob = fetch(Object.assign(new URL('rail-map.json', import.meta.url), { search: new URL(import.meta.url).search }))
  .then((r) => { if (!r.ok) throw new Error('지도 ' + r.status); return r.json(); }).then(shape).catch((e) => { mapJob = null; throw e; }));
function shape(M) {
  const C = Object.fromEntries(M.cities.map((c) => [c.id, c]));
  for (const r of M.routes) {
    const a = C[r.a], b = C[r.b], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L, c = r.curve || 0;
    const off = r.pair === undefined ? 0 : r.pair > r.id ? -10.5 : 10.5, qx = (a.x + b.x) / 2 + nx * c, qy = (a.y + b.y) / 2 + ny * c, P = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24, u = 1 - t; P.push([u * u * a.x + 2 * u * t * qx + t * t * b.x + nx * off, u * u * a.y + 2 * u * t * qy + t * t * b.y + ny * off]); }
    const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const at = (s) => { let i = 1; while (i < 24 && D[i] < s) i++; const p = P[i - 1], q = P[i], t = (s - D[i - 1]) / (D[i] - D[i - 1]); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI]; };
    const T = D[24], step = (T - 26) / r.len, m = (r.len - 1) >> 1, second = r.pair !== undefined && r.pair < r.id;
    r.P = P; r.w = step - 4; r.cells = Array.from({ length: r.len }, (_, i) => at(13 + step * (i + .5)));
    r.tag = r.pair === undefined ? r.cells[m] : r.len === 1 ? at(T * (second ? .7 : .3)) : r.cells[second ? m + 1 : m];
    r.name = a.name + '–' + b.name; r.ca = a; r.cb = b;
  }
  return Object.assign(M, { C });
}
const kindOf = (r) => r.sea ? '뱃길' : r.color < 0 ? '아무 색' : NAME[r.color];
const kcls = (r) => r.sea ? 'ks' : r.color < 0 ? 'kg' : 'k' + r.color;

function drawMap(M) {
  const cell = (r, c, i) => { const s = Math.min(16, r.w - 2), k = r.sea ? 's' : r.color; return `<g transform="translate(${c[0].toFixed(1)} ${c[1].toFixed(1)}) rotate(${c[2].toFixed(1)})"><rect x="${(-r.w / 2).toFixed(1)}" y="-9.500" width="${r.w.toFixed(1)}" height="19" rx="5"/>${k === -1 ? '' : `<use href="#rl-${r.sea && !i ? 8 : k}" x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" transform="rotate(${(-c[2]).toFixed(1)})"/>`}</g>`; };
  const line = (r) => 'M' + r.P.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  const pos = (x, y) => `style="--x:${x.toFixed(1)}px;--y:${y.toFixed(1)}px"`;
  return `<svg class="map" aria-hidden="true"><defs>${ICON.concat(SEA).map((s, i) => `<symbol id="rl-${i === 9 ? 's' : i}" viewBox="0 0 24 24">${s}</symbol>`).join('')}</defs><g class="wd">
  <path class="land" d="${blob(LAND)}"/><ellipse class="land" cx="215" cy="1338" rx="112" ry="46"/><ellipse class="land" cx="925" cy="330" rx="34" ry="28"/>
  <g class="hs">${M.routes.map((r) => `<path d="${line(r)}"/>`).join('')}</g><g class="us">${M.routes.map((r) => `<path d="${line(r)}"/>`).join('')}</g>
  <g class="rs">${M.routes.map((r) => `<g data-r="${r.id}" class="${kcls(r)}">${r.cells.map((c, i) => cell(r, c, i)).join('')}</g>`).join('')}</g>
  <g class="gs">${M.routes.map((r) => r.color < 0 && !r.sea ? '' : `<g class="fx ${kcls(r)}" data-g="${r.id}" ${pos(r.tag[0], r.tag[1])}><circle r="6.500"/><use href="#rl-${r.sea ? 's' : r.color}" x="-4.500" y="-4.500" width="9" height="9"/></g>`).join('')}</g>
  <g class="ts"></g><g class="bs"></g><g class="cs">${M.cities.map((c) => `<g class="fx" ${pos(c.x, c.y)}><circle r="4"/><text x="${((c.lx - c.x) * .42).toFixed(1)}" y="${((c.ly - c.y) * .42).toFixed(1)}" text-anchor="${c.anchor}" dominant-baseline="central">${c.name}</text></g>`).join('')}</g></g></svg>`;
}

function mount(root, ctx) {
  const { esc } = ctx, $ = (s) => root.querySelector(s), nm = (i) => esc(ctx.name(i));
  let M = null, v = null, room = null, dead = false, busy = false, evN = -1, close = null, tm = 0, linked = null;
  const S = { sel: null, way: 0, cand: null, tk: null, pick: [], path: null };   // 화면에서만 쓰는 고른 것: 노선 · 낼 카드 · 후보 노선 · 목적지 표 · 받을 표 · 끝난 뒤 가장 긴 길
  root.innerHTML = `<div class="mapb"><div class="mv" tabindex="0" role="group" aria-label="노선 지도. 화살표 키로 움직이고 더하기 · 빼기 키로 크기를 바꿔요. 노선은 노선 목록 단추에서도 고를 수 있어요."><p class="ld">지도를 불러오고 있어요…</p></div>
  <div class="mb"><button type="button" data-a="in" aria-label="지도 확대">${svg('<path fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" d="M12 5v14M5 12h14"/>')}</button><button type="button" data-a="out" aria-label="지도 축소">${svg('<path fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" d="M5 12h14"/>')}</button><button type="button" data-a="all" aria-label="지도 전체 보기">전체</button><button type="button" data-a="list"><span>노선<span class="sr"> 목록</span></span><small class="lc" hidden></small></button><button type="button" data-a="log" aria-label="점수표와 기록">기록</button></div></div>
  <div class="side"><ul class="pl" aria-label="사람들"></ul><p class="lb" role="status" hidden></p><ul class="hand" aria-label="내 카드"></ul><div class="dock"><div class="pr"></div><div class="mk" role="group" aria-label="가져올 카드"></div><div class="tk"></div></div><section class="sel" aria-label="고른 노선" hidden></section><section class="off" aria-label="목적지 고르기" hidden></section><section class="fin" aria-label="마지막 점수" hidden></section><section class="lg" aria-label="기록"></section></div>`;
  const mv = $('.mv');

  /* ── 바뀐 곳만 다시 그림: 같은 상태가 두 번 와도 그대로, 초점과 옆으로 민 자리도 지킴 ── */
  const seen = new Map(); let lost = '';
  function set(q, html) {
    const el = $(q); if (seen.get(q) === html) return; seen.set(q, html);
    const f = document.activeElement, k = f && el.contains(f) && f.dataset.k, sc = [...el.querySelectorAll('[data-sc]')].map((x) => x.scrollLeft);
    el.innerHTML = html; el.hidden = !html;
    el.querySelectorAll('[data-sc]').forEach((x, i) => { if (sc[i]) x.scrollLeft = sc[i]; });
    if (k) { const n = el.querySelector(`[data-k="${k}"]`); if (n && !n.disabled) n.focus({ preventScroll: true }); else lost = k; }
  }
  function refocus() {   // 누른 단추가 사라지거나 잠기면 초점을 잃음 → 다시 켜질 때 그 단추로, 없어졌으면 노선 단추로
    if (!lost) return; const f = document.activeElement; if (f && f !== document.body) { lost = ''; return; }
    const n = root.querySelector(`[data-k="${lost}"]`) || $('[data-a=list]'); if (!n.disabled) { lost = ''; n.focus({ preventScroll: true }); }
  }

  /* ── 지도 움직이기: 화면 자리 = 지도 자리 × k + (x, y) ── */
  const X0 = 6, X1 = 984, Y0 = 0, Y1 = 1400, COL = 56;
  const V = { k: .3, x: 0, y: 0, w: 0, h: 0, auto: true }; let raf = 0, anim = 0, lab = '';
  const fitK = () => Math.max(.05, Math.min((V.w - COL - 8) / (X1 - X0), (V.h - 22) / (Y1 - Y0)));
  function clamp() {
    V.k = Math.min(1.8, Math.max(fitK(), V.k));
    const ax = (p, size, lo, hi, m) => { const c = (hi - lo) * V.k; return c <= size - 8 ? (size - c) / 2 - lo * V.k : Math.min(m - lo * V.k, Math.max(size - m - hi * V.k, p)); };
    V.x = ax(V.x, V.w - COL, X0, X1, 24); V.y = ax(V.y, V.h, Y0, Y1, 24);
  }
  function put() {
    if (!M || dead) return; clamp();
    const g = $('.wd'); g.setAttribute('transform', `translate(${V.x.toFixed(2)} ${V.y.toFixed(2)}) scale(${V.k.toFixed(4)})`); g.style.setProperty('--ik', (1 / V.k).toFixed(4));
    mv.classList.toggle('near', V.k >= .62); mv.classList.toggle('mid', V.k >= .42); mv.classList.toggle('tiny', V.k < .205); labels();
    root.querySelector('[data-a=out]').disabled = V.k <= fitK() + .001; root.querySelector('[data-a=in]').disabled = V.k >= 1.799;
  }
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; put(); }); };
  function go(k, x, y) {   // 단추 · 목록으로 옮길 때만 짧게 움직임
    cancelAnimationFrame(anim); const a = { ...V }, t0 = performance.now(); V.k = k; V.x = x; V.y = y; clamp(); const b = { k: V.k, x: V.x, y: V.y };
    if (ctx.reduced) return put();
    const f = (t) => { const p = Math.min(1, (t - t0) / 200), e = 1 - (1 - p) ** 3; for (const i of ['k', 'x', 'y']) V[i] = a[i] + (b[i] - a[i]) * e; put(); if (p < 1 && !dead) anim = requestAnimationFrame(f); };
    Object.assign(V, { k: a.k, x: a.x, y: a.y }); anim = requestAnimationFrame(f);
  }
  function zoom(f, cx = (V.w - COL) / 2, cy = V.h / 2, soft) {
    const k = Math.min(1.8, Math.max(fitK(), V.k * f)), r = k / V.k, x = cx - (cx - V.x) * r, y = cy - (cy - V.y) * r; V.auto = k <= fitK() + .001;
    if (soft) go(k, x, y); else { cancelAnimationFrame(anim); Object.assign(V, { k, x, y }); later(); }
  }
  function show(pts) {   // 고른 것이 화면 밖이면 보이게
    if (!V.w) return; const m = 36, w = V.w - COL, xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
    if (a * V.k + V.x > m && b * V.k + V.x < w - m && c * V.k + V.y > m && d * V.k + V.y < V.h - m) return;
    const k = Math.max(fitK(), Math.min(V.k, (w - 2 * m) / Math.max(1, b - a), (V.h - 2 * m) / Math.max(1, d - c))); V.auto = false; go(k, w / 2 - (a + b) / 2 * k, V.h / 2 - (c + d) / 2 * k);
  }
  function labels() {   // 도시 이름: 겹치면 덜 중요한 쪽을 숨김 (내 목적지 · 고른 도시가 먼저)
    const fs = V.k >= .42 ? 14 : 12, key = V.k.toFixed(3) + [...hot].join() + '|' + [...pin].join(); if (key === lab) return; lab = key;
    const box = [], cs = $('.cs').children;
    const ord = M.cities.map((c, i) => ({ c, i, p: (hot.has(c.id) ? 200 : pin.has(c.id) ? 100 : 0) + M.routes.filter((r) => r.a === c.id || r.b === c.id).length })).sort((a, b) => b.p - a.p);
    for (const { c, i, p } of ord) {
      const w = c.name.length * fs * .92, x = c.x * V.k + (c.lx - c.x) * .42 - (c.anchor === 'end' ? w : c.anchor === 'middle' ? w / 2 : 0), y = c.y * V.k + (c.ly - c.y) * .42 - fs / 2, b = [x, y, x + w, y + fs];
      const hit = p < 200 && box.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] - 1 && b[3] > o[1] + 1); if (!hit) box.push(b); cs[i].classList.toggle('no', hit);
    }
  }
  const ro = new ResizeObserver(() => { const w = mv.clientWidth, h = mv.clientHeight; if (!w || (w === V.w && h === V.h)) return; if (!V.auto) { V.x += (w - V.w) / 2; V.y += (h - V.h) / 2; } V.w = w; V.h = h; if (V.auto) V.k = 0; put(); });
  ro.observe(mv);

  /* 손가락 · 마우스: 끌기, 두 손가락 벌리기, 휠, 누르기 */
  const pt = new Map(); let moved = false, start = null;
  const loc = (e) => { const b = mv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  mv.addEventListener('pointerdown', (e) => { if (e.button) return; cancelAnimationFrame(anim); pt.set(e.pointerId, loc(e)); try { mv.setPointerCapture(e.pointerId); } catch (x) {} if (pt.size === 1) { moved = false; start = loc(e); } else moved = true; });
  mv.addEventListener('pointermove', (e) => {
    const o = pt.get(e.pointerId); if (!o) return; const p = loc(e);
    if (pt.size === 1) { if (!moved && Math.hypot(p[0] - start[0], p[1] - start[1]) < 8) return; moved = true; V.x += p[0] - o[0]; V.y += p[1] - o[1]; pt.set(e.pointerId, p); if (V.k > fitK() + .001) V.auto = false; later(); return; }
    const q = [...pt].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(o[0] - q[0], o[1] - q[1]), d1 = Math.hypot(p[0] - q[0], p[1] - q[1]); pt.set(e.pointerId, p);
    V.x += (p[0] - o[0]) / 2; V.y += (p[1] - o[1]) / 2; zoom(d1 / Math.max(1, d0), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  });
  mv.addEventListener('pointerup', (e) => { const had = pt.delete(e.pointerId); if (had && !moved && !pt.size) tap(...loc(e)); });
  mv.addEventListener('pointercancel', (e) => { pt.delete(e.pointerId); moved = true; });
  mv.addEventListener('wheel', (e) => { const f = Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0015)); if ((f < 1 && V.k <= fitK() + .001) || (f > 1 && V.k >= 1.799)) return; e.preventDefault(); zoom(f, ...loc(e)); }, { passive: false });
  mv.addEventListener('keydown', (e) => { const d = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (e.ctrlKey || e.metaKey || e.altKey) return; if (d) { V.auto = false; go(V.k, V.x + d[0] * 80, V.y + d[1] * 80); } else if (e.key === '+' || e.key === '=') zoom(1.5, undefined, undefined, true); else if (e.key === '-') zoom(1 / 1.5, undefined, undefined, true); else if (e.key === '0') whole(); else return; e.preventDefault(); });
  const whole = () => { V.auto = true; go(fitK(), 0, 0); };
  const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
  function tap(sx, sy) {   // 손끝 24px 안의 노선. 비슷하게 가까운 것이 여럿이면 아래 칸에서 고르게 함
    if (!M || !v) return; const x = (sx - V.x) / V.k, y = (sy - V.y) / V.k;
    const c = M.cities.find((c) => Math.hypot(c.x - x, c.y - y) * V.k < 11); let near;
    if (c) near = M.routes.filter((r) => r.a === c.id || r.b === c.id);
    else {
      const all = M.routes.map((r) => { let d = 1e9; for (let i = 1; i < r.P.length; i++) d = Math.min(d, segD(x, y, r.P[i - 1], r.P[i])); return { r, d: d * V.k }; }).filter((o) => o.d < 24).sort((a, b) => a.d - b.d);
      near = all.filter((o) => o.d < all[0].d + 9).map((o) => o.r);
    }
    const free = near.filter((r) => v.owner[r.id] < 0); if (free.length) near = free;
    if (!near.length) { if (S.sel != null || S.cand || S.tk != null) unsel(); return; }
    if (near.length === 1) pick(near[0].id); else { S.cand = near.map((r) => r.id); S.sel = null; S.tk = null; paint(); }
  }
  function pick(id, focus) { S.sel = id; S.way = 0; S.cand = null; S.tk = null; S.was = v.owner[id]; paint(); show([M.routes[id].ca, M.routes[id].cb]); if (focus) { const h = $('.sel h3'); if (h) h.focus({ preventScroll: true }); } }
  function unsel() { S.sel = S.cand = S.tk = null; paint(); }

  /* ── 그리기 ── */
  const mine = () => room.me >= 0 && room.status === 'play' && v.pend.includes(room.me) && !!v.legal, legal = () => (mine() ? v.legal : null);
  let hot = new Set(), pin = new Set();
  const shut = (r) => r.pair !== undefined && v.owner[r.pair] >= 0 && (v.n < 4 || v.owner[r.pair] === room.me);
  function lastClaim() {   // 가장 최근에 놓인 노선: 기록에서 찾아 다시 접속해도 보임
    for (let i = v.log.length - 1; i >= 0; i--) { const m = /님이 (\S+?)–(\S+?) 노선을 놓고/.exec(v.log[i].t); if (m) { const r = M.routes.find((r) => r.name === m[1] + '–' + m[2] && v.owner[r.id] === v.log[i].s); return r ? r.id : -1; } }
    return -1;
  }
  function paintMap() {
    const L = legal(), ok = new Set(L && L.routes ? L.routes.map((r) => r.id) : []), last = lastClaim(), path = new Set(v.final && S.path != null ? v.final.find((f) => f.seat === S.path).path : []);
    const hs = $('.hs').children, us = $('.us').children, rs = $('.rs').children;
    const mark = (el, c, base = '') => { const s = (base + ' ' + c).trim(); if (el.getAttribute('class') !== s) el.setAttribute('class', s); };
    M.routes.forEach((r, i) => {
      const o = v.owner[i], c = [o >= 0 && 'own', o < 0 && shut(r) && 'shut', ok.has(i) && 'ok', i === last && 'last', (i === S.sel || (S.cand && S.cand.includes(i))) && 'pick', path.has(i) && 'path'].filter(Boolean).join(' ');
      mark(hs[i], c); mark(us[i], c); mark(rs[i], c, kcls(r));
      if (o >= 0) for (const el of [us[i], rs[i]]) if (el.dataset.o !== String(o)) { el.dataset.o = o; el.style.setProperty('--sc', ctx.color(o)); }
      const g = root.querySelector(`.gs [data-g="${i}"]`); if (g) mark(g, c, 'fx ' + kcls(r));
    });
    set('.bs', M.routes.filter((r) => v.owner[r.id] >= 0).map((r) => `<g class="fx${r.id === last ? ' last' : ''}" style="--x:${r.tag[0].toFixed(1)}px;--y:${r.tag[1].toFixed(1)}px;--sc:${ctx.color(v.owner[r.id])}"><circle r="8"/><text text-anchor="middle" dominant-baseline="central">${v.owner[r.id] + 1}</text></g>`).join(''));
    // 목적지: 고르는 중이면 받은 표 전부, 아니면 고른 표 하나
    const open = v.offer && mine() ? v.offer : [], tk = S.tk != null ? (v.tickets || []).filter((t) => t.id === S.tk) : [], line = open.length ? open : tk;
    hot = new Set(line.filter((t) => !open.length || S.pick.includes(t.id) || !S.pick.length).flatMap((t) => [t.a, t.b])); if (S.sel != null) { hot.add(M.routes[S.sel].a); hot.add(M.routes[S.sel].b); }
    pin = new Set([...(v.tickets || []).filter((t) => !t.done), ...open].flatMap((t) => [t.a, t.b]));
    set('.ts', line.map((t, i) => { const a = M.C[t.a], b = M.C[t.b], on = !open.length || S.pick.includes(t.id); return `<g class="${on ? 'on' : ''}"><path d="M${a.x} ${a.y}L${b.x} ${b.y}"/>${open.length ? `<g class="fx" style="--x:${(a.x + b.x) / 2}px;--y:${(a.y + b.y) / 2}px"><circle r="9"/><text text-anchor="middle" dominant-baseline="central">${i + 1}</text></g>` : ''}</g>`; }).join(''));
    M.cities.forEach((c, i) => { const el = $('.cs').children[i]; el.classList.toggle('hot', hot.has(c.id)); el.classList.toggle('pin', pin.has(c.id)); });
    labels();
  }
  const card = (r, full) => `<span class="ri"><b>${r.name}</b><small>${r.len}칸${full ? `(기차 ${r.len}량)` : ''} · ${kindOf(r)} · ${PTS[r.len]}점</small></span>`;
  function lack(r) {   // 내 카드로 모자란 만큼을 말로
    if (!v.hand) return ''; const h = v.hand, w = h[W], sea = r.sea && v.opt.sea, best = r.color >= 0 ? r.color : h.slice(0, W).reduce((b, n, i, a) => (n > a[b] ? i : b), 0), miss = r.len - w - h[best];
    if (v.players[room.me].trains < r.len) return '남은 기차가 모자라요.';
    if (sea && !w) return `보따리가 1장 이상 필요해요. 모두 ${r.len}장을 내요.`;
    if (miss > 0) return `${r.color >= 0 ? NAME[best] + (/[가-힣]/.test(NAME[best]) && (NAME[best].charCodeAt(NAME[best].length - 1) - 44032) % 28 ? '이나' : '나') + ' 보따리가' : '같은 색 카드나 보따리가'} ${miss}장 더 필요해요.`;
    return '';
  }
  function reason(r) {
    const o = v.owner[r.id], L = legal(); if (o >= 0) return o === room.me ? '내가 놓은 노선이에요.' : `${nm(o)}님이 놓은 노선이에요.`;
    if (shut(r)) return v.n < 4 ? WHY.single : WHY.mine; if (v.over) return '주인 없이 끝난 노선이에요.'; if (room.me < 0) return '아직 주인이 없는 노선이에요.';
    const l = lack(r); if (l) return l; if (L && v.step === 'draw2') return '이번 차례에는 카드를 한 장 더 가져와야 해요.'; return '카드가 충분해요. 내 차례가 되면 놓을 수 있어요.';
  }
  const X = `<button type="button" class="ibtn" data-a="close" data-k="close" aria-label="닫기">${gl('x')}</button>`;
  function paintSel() {
    if (S.cand) {
      const L = legal(), ok = new Set(L && L.routes ? L.routes.map((r) => r.id) : []), ids = S.cand.slice().sort((a, b) => ok.has(b) - ok.has(a));
      return set('.sel', `<div class="sh"><h3 tabindex="-1" data-k="h">어느 노선인가요?</h3>${X}</div><div class="cl" data-sc>${ids.map((i) => { const r = M.routes[i], o = v.owner[i]; return `<button type="button" class="opt${ok.has(i) ? ' ok' : ''}" data-a="route" data-r="${i}" data-k="r${i}">${o >= 0 ? `<i class="no" style="--c:${ctx.color(o)}">${o + 1}</i>` : `<i class="kc ${kcls(r)}">${r.sea ? svg(SEA) : ic(r.color)}</i>`}${card(r)}${ok.has(i) ? gl('check', 'yes') + '<span class="sr">놓을 수 있어요</span>' : ''}</button>`; }).join('')}</div>`);
    }
    if (S.sel == null) return set('.sel', '');
    const r = M.routes[S.sel], L = legal(), w = L && L.routes && (L.routes.find((x) => x.id === r.id) || {}).ways; if (w && S.way >= w.length) S.way = 0;
    const txt = (x) => (x.n ? `${chip(x.color)}${NAME[x.color]} ${x.n}` : '') + (x.n && x.wild ? '<em>+</em>' : '') + (x.wild ? `${chip(W)}보따리 ${x.wild}` : '');
    set('.sel', `<div class="sh"><i class="kc ${kcls(r)}">${r.sea ? svg(SEA) : ic(r.color)}</i><h3 tabindex="-1" data-k="h">${card(r, true)}</h3>${X}</div>` + (w ? `<div class="ways" role="group" aria-label="낼 카드 고르기" data-sc>${w.map((x, i) => `<button type="button" class="opt" data-a="way" data-i="${i}" data-k="w${i}" aria-pressed="${i === S.way}">${txt(x)}</button>`).join('')}</div><button type="button" class="btn pri big" data-a="claim" data-k="claim">${[w[S.way].n && `${NAME[w[S.way].color]} ${w[S.way].n}`, w[S.way].wild && `보따리 ${w[S.way].wild}`].filter(Boolean).join(' + ')}장 내고 ${PTS[r.len]}점 받기</button>` : `<p class="note">${reason(r)}</p>`));
  }
  const glab = (k, n, t) => `<i title="${n}${t}">${gl(k)}${n}<span class="sr">${t}</span></i>`;
  function paintPlayers() {
    for (const n of [2, 5]) $('.pl').classList.toggle('n' + n, v.n === n);
    set('.pl', v.players.map((p, i) => { const s = room.seats[i] || {}, tag = s.afk ? '자동 · ' : s.on === false && !s.bot ? '끊김 · ' : ''; return `<li class="${(v.pend.includes(i) ? 'turn ' : '') + (i === room.me ? 'me' : '')}" style="--c:${ctx.color(i)}"${v.turn === i ? ' aria-current="true"' : ''}><span class="nl"><i class="no">${i + 1}</i><b title="${nm(i)}">${tag}${nm(i)}</b></span><span class="st"><b>${p.score}<span class="pt">점</span></b>${glab('train', p.trains, '량 남은 기차')}${glab('card', p.cards, '장 카드')}${glab('flag', p.tickets, '장 목적지')}</span></li>`; }).join(''));
  }
  function news() {
    if (v.over) return names(v.log[v.log.length - 1].t.replace('여행이 끝났어요. ', ''));
    const e = v.ev.filter((e) => /^(claim|draw|tickets|keep)$/.test(e.k)).pop(); if (!e) { const l = v.log[v.log.length - 1]; return l ? names(l.t) : ''; }
    const t = e.k === 'claim' ? `${M.routes[e.r].name} 노선 +${e.pts}점` : e.k === 'draw' ? (e.slot < 0 ? `더미에서 ${e.s === room.me && v.got.length ? NAME[v.got[v.got.length - 1]] + ' ' : ''}1장` : `${NAME[e.c]} 카드 1장`) : e.k === 'tickets' ? '목적지를 고르고 있어요' : `목적지 ${e.count}장 고름`;
    return `${nm(e.s)} · ${t}${v.ev.some((e) => e.k === 'sweep') ? ' · 보따리가 많아 새로 깔았어요' : ''}`;
  }
  const names = (t) => esc(t).replace(/\{p(\d)\}/g, (_, i) => nm(+i));
  function paint() {
    if (!M || !v || dead) return;
    const L = legal(), me = room.me, offer = !!(L && L.keep), over = v.over;
    if (S.sel != null && v.owner[S.sel] !== S.was) S.sel = null;   // 그사이 누가 놓음
    if (S.tk != null && !(v.tickets || []).some((t) => t.id === S.tk)) S.tk = null;
    S.pick = offer ? S.pick.filter((i) => L.keep.ids.includes(i)) : [];
    const sel = S.sel != null || !!S.cand; root.classList.toggle('is-sel', sel); root.classList.toggle('is-off', offer); root.classList.toggle('is-over', over); root.classList.toggle('is-watch', me < 0);
    paintMap(); paintPlayers(); paintSel();
    set('.lb', v.last > 0 ? `<b>마지막 바퀴</b> ${me < 0 ? `지금 차례를 넣어 ${v.last}번 남았어요.` : v.turn === me ? '이번이 내 마지막 차례예요.' : (me - v.turn + v.n) % v.n < v.last ? '내 차례는 한 번 남았어요.' : '내 차례는 모두 끝났어요.'}` : '');
    const lastMine = me >= 0 && v.log.filter((l) => l.s === me).pop(), got = lastMine && /뽑았|가져갔/.test(lastMine.t) ? v.got : [];
    set('.hand', v.hand && !over ? v.hand.map((n, k) => { const g = got.filter((c) => c === k).length; return `<li class="${n ? 'k' + k : 'nil'}">${ic(k)}<b>${n}</b><span class="hn"><span class="sr">장 </span>${NAME[k]}</span>${g ? `<em>+${g}<span class="sr">장 방금 받음</span></em>` : ''}</li>`; }).join('') : '');
    const p = over ? '여행이 끝났어요.' : me < 0 ? '구경 중이에요. 노선을 누르면 자세히 볼 수 있어요.' : !L ? (v.phase === 'start' ? '다른 사람이 목적지를 고르고 있어요.' : '기다리는 동안 노선을 눌러 살펴보세요.') : L.pass ? '할 수 있는 일이 없어요. 차례를 넘겨 주세요.' : v.step === 'draw2' ? '카드를 한 장 더 가져와요.' : '카드 2장, 노선, 목적지 중 하나를 골라요.';
    set('.pr', `<b>${p}</b><small>${news()}</small>`);
    const flip = new Set(v.ev.filter((e) => e.k === 'flip').map((e) => e.slot));
    set('.mk', over ? '' : v.open.map((c, i) => { const w = L && L.why && L.why.slots[i]; return c < 0 ? '<span class="mc none">빈 자리</span>' : `<button type="button" class="mc k${c}${flip.has(i) ? ' new' : ''}" data-a="slot" data-i="${i}" data-k="s${i}"${!L || offer ? ' disabled' : w ? ` aria-disabled="true"` : ''}>${ic(c)}<span>${NAME[c]}</span>${c === W && L && v.step === 'choose' ? '<em>1장만</em>' : ''}</button>`; }).join('') + `<button type="button" class="mc deck" data-a="slot" data-i="-1" data-k="deck"${L && L.deck ? '' : ' disabled'}><b>더미</b><span>${v.deck ? v.deck + '장' : v.disc ? '새로 섞기' : '없음'}</span></button>`);
    const tb = L && L.pass ? '<button type="button" class="btn pri" data-a="pass" data-k="pass">넘기기</button>' : `<button type="button" class="btn" data-a="more" data-k="more"${L && L.tickets ? '' : ' disabled'}>${v.tdeck ? '목적지 더 받기' : '목적지 없음'}</button>`;
    set('.tk', over || me < 0 ? '' : `<div class="tl" role="group" aria-label="내 목적지" data-sc>${v.tickets.map((t) => `<button type="button" class="tc${t.done ? ' done' : ''}" data-a="tkt" data-i="${t.id}" data-k="t${t.id}" aria-pressed="${S.tk === t.id}">${gl(t.done ? 'check' : 'ring')}<span>${M.C[t.a].name}–${M.C[t.b].name}</span><b>${t.pts}</b><span class="sr">점, ${t.done ? '이었어요' : '아직 못 이었어요'}</span></button>`).join('') || '<small>아직 목적지가 없어요.</small>'}</div>${tb}`);
    if (offer) {
      const need = L.keep.min - S.pick.length;
      set('.off', `<div class="pr"><b>목적지 ${v.offer.length}장 중 ${L.keep.min}장 이상을 골라요.</b><small>두 도시를 이으면 점수를 얻고, 못 이으면 그만큼 깎여요.</small></div><div class="ol">${v.offer.map((t, i) => `<button type="button" class="oc" data-a="offer" data-i="${t.id}" data-k="o${t.id}" aria-pressed="${S.pick.includes(t.id)}"><i class="on">${S.pick.includes(t.id) ? gl('check') : i + 1}</i><span>${M.C[t.a].name}</span><span>${M.C[t.b].name}</span><b>${t.pts}점</b>${t.done ? '<small>이미 이음</small>' : ''}</button>`).join('')}</div><button type="button" class="btn pri big" data-a="keep" data-k="keep"${need > 0 ? ' disabled' : ''}>${need > 0 ? `${need}장 더 골라 주세요` : `${S.pick.length}장 가져가기`}</button>`);
    } else set('.off', '');
    set('.fin', over ? `<h3>마지막 점수</h3><ol>${v.final.slice().sort((a, b) => a.rank - b.rank || a.seat - b.seat).map((f) => `<li class="${f.seat === me ? 'me' : ''}"><div class="fh"><i class="no" style="--c:${ctx.color(f.seat)}">${f.seat + 1}</i><b>${f.rank}등 ${nm(f.seat)}</b><b class="num">${f.score}점</b></div><p>${[`노선 ${v.players[f.seat].routePts}`, `이은 목적지 +${f.plus}`, `못 이은 목적지 ${f.minus ? '−' + f.minus : 0}`, `가장 긴 길 ${f.len}칸${f.bonus ? ` +${f.bonus}` : ''}`].map((t) => `<span class="nw">${t}</span>`).join(' · ')}</p><ul>${f.tickets.map((t) => `<li class="${t.done ? 'done' : ''}">${gl(t.done ? 'check' : 'x')}${M.C[t.a].name}–${M.C[t.b].name} ${t.done ? '+' : '−'}${t.pts}</li>`).join('')}</ul>${f.len ? `<button type="button" class="btn sm" data-a="path" data-i="${f.seat}" data-k="p${f.seat}" aria-pressed="${S.path === f.seat}">${S.path === f.seat ? '길 표시 끄기' : '가장 긴 길 보기'}</button>` : ''}</li>`).join('')}</ol>` : '');
    set('.lg', `<h3>기록</h3><ol>${v.log.slice(-12).reverse().map((l) => `<li>${names(l.t)}</li>`).join('')}</ol>`);
    const can = L && L.routes ? L.routes.length : 0; set('.mb .lc', can ? `<span class="sr">지금 놓을 수 있는 노선 </span>${can}개` : '');
    refocus();
  }

  /* ── 창: 노선 목록(지도 대신 쓸 수 있는 길) · 점수표와 기록 ── */
  function openList() {
    const L = legal(), ok = L && L.routes ? L.routes.map((r) => r.id) : [], cs = M.cities.slice().sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    const row = (i) => { const r = M.routes[i], o = v.owner[i], can = ok.includes(i); return `<li><button type="button" class="opt" data-r="${i}">${o >= 0 ? `<i class="no" style="--c:${ctx.color(o)}">${o + 1}</i>` : `<i class="kc ${kcls(r)}">${r.sea ? svg(SEA) : ic(r.color)}</i>`}<span class="ri"><b>${r.name}</b><small>${r.len}칸 · ${kindOf(r)} · ${PTS[r.len]}점</small><small class="${can ? 'can' : ''}">${can ? '지금 놓을 수 있어요.' : reason(r)}</small></span></button></li>`; };
    close = ctx.sheet('노선 목록', `<div class="g-rail-sheet"><label class="sl">어디에서 시작하나요?<select class="inp"><option value="">지금 놓을 수 있는 노선 (${ok.length}개)</option>${cs.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label><ul class="rl"></ul></div>`, (el, shutIt) => {
      const s = el.querySelector('select'), ul = el.querySelector('.rl'), fill = () => { const ids = s.value ? M.routes.filter((r) => r.a === s.value || r.b === s.value).map((r) => r.id) : ok; ul.innerHTML = ids.map(row).join('') || '<li class="empty">지금 놓을 수 있는 노선이 없어요. 도시를 골라 살펴보세요.</li>'; };
      s.onchange = fill; fill(); ul.onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) { shutIt(); pick(+b.dataset.r, true); } };
    });
  }
  function openLog() {
    close = ctx.sheet('점수표와 기록', `<div class="g-rail-sheet"><div class="tw"><table class="tbl"><thead><tr><th>이름</th><th class="n">점수</th><th class="n">기차</th><th class="n">카드</th><th class="n">목적지</th><th class="n">긴 길</th></tr></thead><tbody>${v.players.map((p, i) => `<tr class="${i === room.me ? 'me' : ''}"><td><i class="no" style="--c:${ctx.color(i)}">${i + 1}</i> ${nm(i)}</td><td class="n">${p.score}</td><td class="n">${p.trains}</td><td class="n">${p.cards}</td><td class="n">${p.tickets}</td><td class="n">${p.len}</td></tr>`).join('')}</tbody></table></div><h3>최근 기록</h3><ol class="ll">${v.log.slice().reverse().map((l) => `<li>${names(l.t)}</li>`).join('')}</ol></div>`);
  }

  /* ── 누르기 ── */
  function send(m, el) {   // 보내는 동안과 답이 온 직후 0.25초는 다시 눌러도 무시 (두 번 눌러 두 장을 가져가지 않게)
    if (busy) return; if (!mine()) return ctx.toast('내 차례가 지나갔어요.'); busy = true; root.classList.add('busy'); if (el) el.classList.add('sent');
    const done = () => { if (el) el.classList.remove('sent'); clearTimeout(tm); tm = setTimeout(() => { busy = false; root.classList.remove('busy'); }, 250); };
    Promise.resolve(ctx.send(m)).then(() => { if (m.a === 'claim' || m.a === 'keep') { S.sel = S.cand = null; paint(); } done(); }, done);
  }
  const ACT = {
    in: () => zoom(1.5, undefined, undefined, true), out: () => zoom(1 / 1.5, undefined, undefined, true), all: whole, list: openList, log: openLog, close: unsel, retry: () => boot(), reload: () => location.reload(),
    route: (b) => pick(+b.dataset.r, true), way: (b) => { S.way = +b.dataset.i; paint(); },
    claim: (b) => { const L = legal(), w = L && L.routes.find((x) => x.id === S.sel); if (w) send({ a: 'claim', r: S.sel, ...w.ways[S.way] }, b); },
    slot: (b) => { const i = +b.dataset.i, L = legal(); if (!L) return; const w = L.why && L.why.slots[i]; if (w) return ctx.toast(WHY[w]); send({ a: 'draw', slot: i }, b); },
    more: () => ctx.ask(`목적지를 더 받을까요?\n${Math.min(3, v.tdeck)}장을 받아 1장 이상 꼭 골라요. 이번 차례는 이것으로 끝나고, 못 이은 목적지는 점수가 깎여요.`, '목적지 받기', () => send({ a: 'tickets' })),
    pass: (b) => send({ a: 'pass' }, b),
    tkt: (b) => { const i = +b.dataset.i; S.tk = S.tk === i ? null : i; S.sel = S.cand = null; paint(); const t = v.tickets.find((t) => t.id === S.tk); if (t) show([M.C[t.a], M.C[t.b]]); },
    offer: (b) => { const i = +b.dataset.i; S.pick = S.pick.includes(i) ? S.pick.filter((x) => x !== i) : [...S.pick, i]; paint(); if (S.pick.includes(i)) { const t = v.offer.find((t) => t.id === i); show([M.C[t.a], M.C[t.b]]); } },
    keep: (b) => send({ a: 'keep', ids: v.offer.map((t) => t.id).filter((i) => S.pick.includes(i)) }, b),
    path: (b) => { const i = +b.dataset.i; S.path = S.path === i ? null : i; paint(); if (S.path != null) { whole(); $('.mapb').scrollIntoView({ block: 'nearest' }); } }
  };
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && root.contains(b) && !b.disabled && (M || b.dataset.a === 'retry')) ACT[b.dataset.a](b); });

  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (S.sel != null || S.cand || S.tk != null)) unsel(); });

  function boot() {
    mv.innerHTML = '<p class="ld">지도를 불러오고 있어요…</p>';
    loadMap().then((m) => { if (dead) return; M = m; mv.innerHTML = drawMap(m); V.w = 0; const w = mv.clientWidth; V.w = w; V.h = mv.clientHeight; V.k = 0; if (v) check(); paint(); put(); },
      () => { if (!dead) mv.innerHTML = '<div class="ld"><p>지도를 불러오지 못했어요.</p><button type="button" class="btn" data-a="retry">다시 불러오기</button></div>'; });
  }
  function check() { if (M && v.map !== M.ver && !$('.old')) mv.insertAdjacentHTML('beforeend', '<div class="ld old"><p>지도가 새로 바뀌었어요.</p><button type="button" class="btn" data-a="reload">다시 열기</button></div>'); }
  boot();

  return {
    update(nv, nr) {
      v = nv; room = nr; if (M) check();
      const top = v.ev.length ? v.ev[v.ev.length - 1].n : 0; if (evN >= 0 && top > evN) { const k = v.ev.filter((e) => e.n > evN).map((e) => e.k); if (k.includes('claim')) ctx.sfx('chip'); else if (k.includes('draw') || k.includes('tickets')) ctx.sfx('card'); }
      evN = Math.max(evN, top); paint();
      const now = new Set((v.tickets || []).filter((t) => t.done).map((t) => t.id)); if (M && linked && !v.over) for (const t of v.tickets || []) if (t.done && !linked.has(t.id)) ctx.toast(`목적지를 이었어요. ${M.C[t.a].name}–${M.C[t.b].name} +${t.pts}점은 끝날 때 더해요.`);
      linked = now;
    },
    destroy() { dead = true; clearTimeout(tm); cancelAnimationFrame(raf); cancelAnimationFrame(anim); ro.disconnect(); if (close) close(); root.innerHTML = ''; }
  };
}

const rgl = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" style="width:16px;height:16px;fill:currentColor;stroke:none;vertical-align:-3px">${GLY[k]}</svg>`;   // 규칙 글 속의 작은 그림 (게임판 밖이라 모양을 직접 적음)
const rules = () => `<h3>목표</h3><p>기차 카드를 모아 도시 사이에 노선을 놓고, 나만 보는 목적지 표에 적힌 두 도시를 이어요. 끝났을 때 점수가 가장 높은 사람이 이겨요. 2~5명이 해요.</p>
<h3>시작</h3><p>카드 4장과 목적지 3장을 받고, 목적지는 2장 이상 골라 가져요. 기차는 45량이에요(짧게 하는 방은 30량).</p>
<h3>내 차례에는 셋 중 하나만</h3><ul><li><b>카드 가져오기</b> 깔린 5장이나 더미에서 2장을 가져와요. 깔린 보따리는 첫 장으로만 가져올 수 있고, 그 한 장으로 차례가 끝나요. 더미에서 나온 보따리는 보통 카드처럼 세요.</li><li><b>노선 놓기</b> 칸 수만큼 같은 카드를 내고 내 기차를 놓아요. 한 차례에 노선 하나예요.</li><li><b>목적지 더 받기</b> 3장을 받아 1장 이상 골라요. 나머지는 돌려줘요.</li></ul>
<h3>카드</h3><p>사과 · 감귤 · 유채 · 녹차 · 고등어 · 포도 · 김 · 쌀이 12장씩, 보따리가 14장이에요. 보따리는 어떤 카드로도 쓸 수 있고, 보따리만 내도 돼요. 보따리가 3장 이상 깔리면 다섯 장을 모두 새로 깔아요.</p>
<h3>노선</h3><ul><li>색이 있는 노선은 그 색 카드로, 회색 노선은 아무 색이나 한 가지로 맞춰 내요.</li><li>뱃길에는 보따리가 1장 이상 꼭 들어가요(방 설정에서 끌 수 있어요).</li><li>나란히 놓인 두 노선은 2~3명이면 하나만 쓸 수 있어요. 4~5명이면 둘 다 쓰지만, 한 사람이 둘 다 가질 수는 없어요.</li></ul>
<table><tr><th>칸 수</th>${[1, 2, 3, 4, 5, 6].map((i) => `<td>${i}</td>`).join('')}</tr><tr><th>점수</th>${[1, 2, 3, 4, 5, 6].map((i) => `<td>${PTS[i]}</td>`).join('')}</tr></table>
<h3>끝나는 때</h3><p>차례를 마친 사람의 기차가 2량 이하면 마지막 바퀴예요. 그 사람까지 모두 한 번씩 더 하고 끝나요. 할 수 있는 일이 없으면 차례를 넘기고, 모두 이어서 넘겨도 끝나요.</p>
<h3>마지막 점수</h3><ul><li>이은 목적지는 적힌 점수를 더하고, 못 이은 목적지는 그만큼 빼요.</li><li>가장 긴 길을 만든 사람은 10점을 더 받아요. 같으면 모두 받아요. 같은 도시는 여러 번 지나도 되지만 노선은 한 번씩만 세요.</li><li>점수가 같으면 이은 목적지가 많은 사람, 그다음은 가장 긴 길이 더 긴 사람이 앞서요. 그래도 같으면 공동 순위예요.</li></ul>
<h3>지도 보기</h3><p>두 손가락이나 + − 단추로 크기를 바꾸고, 노선이나 도시를 누르면 자세히 볼 수 있어요. 파란 테두리는 지금 놓을 수 있는 노선이고, 숫자는 노선 주인의 번호예요. 방금 놓인 노선에는 노란 띠가 있어요.</p><p>사람마다 점수와 함께 ${rgl('train')} 남은 기차, ${rgl('card')} 손에 든 카드, ${rgl('flag')} 가진 목적지 수가 보여요.</p>`;

export default { mount, rules };
