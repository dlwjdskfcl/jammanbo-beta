/* 운하와 철길 — 게임판 화면. 규칙 판정은 서버가 하고, 여기서는 view 를 그리고 고른 수만 보냄 (view / move 설명: board_rt/규격.txt)
 * 고정 자료(brass-map.json)는 엔진에서 내보낸 사본. 지도 그림 · 산업 그림 · 배치는 모두 직접 그린 것 */
const W = 1000, H = 1226, DY = 18, Z = 50, G4 = 4, KS = ['w', 'h', 'p', 'c', 'i', 'b'];
const REG = { t: ['#1E7A74', '#fff'], u: ['#2C5FA6', '#fff'], r: ['#A4322B', '#fff'], y: ['#D9AE34', '#241A05'], p: ['#6C4396', '#fff'], f: ['#5C4A2C', '#fff'], m: ['#2B2620', '#F2D9A0'] };
/* 산업 그림(24칸). d = 바탕색으로 파낸 자리 */
const PIC = {
  c: '<path d="M2 9h20l-3 8.500H5z"/><circle cx="8" cy="20" r="2.300"/><circle cx="16" cy="20" r="2.300"/><path d="M4.500 7.800 7 4l3 1.600L13 2.500l3 2.300 3.500 3z"/>',
  i: '<path d="M2 6h5V4h15v4.500c-4.500 0-7 2-7 5h2.500V16H20v4H6v-4h2.500v-2.500H11c0-2.500-2-3.500-4-3.500-3 0-5-1.500-5-4z"/>',
  b: '<path d="M7 2.500h10c1.700 3 2.300 6.200 2.300 9.500s-.6 6.500-2.300 9.500H7C5.300 18.500 4.700 15.300 4.700 12S5.300 5.500 7 2.500z"/><path class="d" d="M5.500 7h13v1.700h-13zM5.500 15.300h13V17h-13z"/>',
  w: '<path d="M4 2.500h16v3.200H4zM4 18.300h16v3.200H4zM7 6.700h10v2.200H7zM7 10.900h10v2.200H7zM7 15.100h10v2.200H7z"/>',
  p: '<path d="M8.500 2h7v2.200l-1.200 2.300c3 1.300 5.200 3.900 5.200 7.300 0 3.600-2 6.200-4 8.200h-7c-2-2-4-4.600-4-8.200 0-3.400 2.200-6 5.200-7.300L8.500 4.200z"/><path class="d" d="M5 12h14v1.600H5z"/>',
  h: '<path d="M2.500 4.500h19v15h-19z"/><path class="d" d="M5 7h14v1.600H5zM5 15.400h14V17H5zM6.200 14.600 16.800 8.600l1 1.300L7.200 16z"/>',
  '*': '<path d="M12 2.200l2.900 6.300 6.900.8-5.100 4.700 1.400 6.800-6.100-3.400-6.100 3.400 1.400-6.800L2.200 9.300l6.900-.8z"/>',
  t: '<path d="M3 21V10l5-4 5 4v11zM15 21V4h6v17z"/><path class="d" d="M6.500 12.500h3v3h-3zM17 7h2v2h-2zM17 11h2v2h-2zM17 15h2v2h-2z"/>',
};
const GL = {   // 단추 그림
  build: '<path d="M4 21V10l6 4v-4l6 4V3h4v18z"/>', link: '<path class="l" d="M4 20 20 4M7 9l8 8M10.500 5.500l8 8"/>', develop: '<path class="l" d="M12 20V5M6 11l6-6 6 6M5 21h14"/>', sell: '<path class="l" d="M4 8h16l-1.500 12h-13zM8.500 8a3.500 3.500 0 0 1 7 0"/>',
  loan: '<circle class="l" cx="12" cy="12" r="8.500"/><path class="l" d="M15.500 8.500c-3-2-5.500-.5-5 2.500l.5 5H8.500h7M8.500 12.500h5"/>', scout: '<path class="l" d="M6 6h9v13H6zM9 3h9v13M8.500 12.500l2 2 3-4"/>', pass: '<path class="l" d="M5 5l7 7-7 7M12 5l7 7-7 7"/>',
  x: '<path class="l" d="M6 6l12 12M18 6 6 18"/>', plus: '<path class="l" d="M12 5v14M5 12h14"/>', all: '<path class="l" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', list: '<path class="l" d="M5 6h14M5 12h14M5 18h14"/>', undo: '<path class="l" d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/>', mat: '<path class="l" d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', check: '<path class="l" d="M5 12.500 10 17l9-10"/>',
};
const MARK = ['<circle cx="6" cy="6" r="4.600"/>', '<path d="M6 .8 11.200 10.600H.8z"/>', '<path d="M1.400 1.400h9.200v9.200H1.400z"/>', '<path d="M6 .3 11.700 6 6 11.700.3 6z"/>'];   // 자리마다 다른 모양(색과 함께)
const pic = (k, c = 'pi') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${PIC[k]}</svg>`, gl = (k) => `<svg class="gi" viewBox="0 0 24 24" aria-hidden="true">${GL[k]}</svg>`, mark = (s) => `<svg class="mk" viewBox="0 0 12 12" aria-hidden="true">${MARK[s]}</svg>`;
const cube = (k, n) => (n ? `<i class="cu ${k}" aria-hidden="true"></i>`.repeat(n) : '');
const jong = (s) => (s.charCodeAt(s.length - 1) - 0xac00) % 28 > 0, eul = (s) => s + (jong(s) ? '을' : '를');
const ACTS = [['build', '짓기'], ['link', '길'], ['develop', '개량'], ['sell', '팔기'], ['loan', '대출'], ['scout', '만능'], ['pass', '쉬기']], RES = [['coal', '석탄'], ['iron', '철'], ['beer', '맥주']];

let job = null;
const load = () => job || (job = fetch(Object.assign(new URL('brass-map.json', import.meta.url), { search: new URL(import.meta.url).search })).then((r) => { if (!r.ok) throw 0; return r.json(); }).then(shape).catch((e) => { job = null; throw e; }));
function gap(a, b) {   // 길 표시를 놓을 자리: 두 도시의 칸과 이름표에 가리지 않는 부분의 가운데
  const t = [], on = (p, x, y) => Math.abs(x - p.x) < p.w / 2 + 6 && y > p.top - 36 && y < p.top + p.h + 6; for (let i = 1; i < 60; i++) { const x = a.x + (b.x - a.x) * i / 60, y = a.y + (b.y - a.y) * i / 60; if (!on(a, x, y) && !on(b, x, y)) t.push([x, y]); }
  return t[t.length >> 1] || [(a.x + b.x) / 2, (a.y + b.y) / 2];
}
function shape(J) {
  const P = {}; J.T = {}; J.K = {};
  for (const t of J.map.towns) { const n = t.slots.length, cols = n === 4 ? 2 : n, rows = n === 4 ? 2 : 1, w = cols * (Z + G4) - G4, h = rows * (Z + G4) - G4, y = t.y + DY, top = y - h / 2 + 12; P[t.id] = J.T[t.id] = { ...t, y, w, h, top, cell: t.slots.map((_, i) => [t.x - w / 2 + (i % cols) * (Z + G4), top + Math.floor(i / cols) * (Z + G4)]) }; }
  for (const m of J.map.markets) { const w = m.stalls * (Z + G4) - G4, y = m.y + DY, top = y - 13; P[m.id] = J.K[m.id] = { ...m, y, w, h: Z, top, cell: Array.from({ length: m.stalls }, (_, i) => [m.x - w / 2 + i * (Z + G4), top]) }; }
  J.P = P; J.L = J.map.links.map((l) => { const a = P[l.a], b = P[l.b], c = l.c && P[l.c], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; const [x, y] = c ? [mx, my] : gap(a, b); return { ...l, x, y, seg: [[a.x, a.y, b.x, b.y], ...(c ? [[mx, my, c.x, c.y]] : [])], name: a.name + '–' + b.name }; });
  return J;
}
const path = (l) => l.seg.map((s) => `M${s[0]} ${s[1]}L${s[2]} ${s[3]}`).join('');
/* 움직이지 않는 바탕: 어두운 양피지 땅, 언덕과 들판 무늬 */
function ground() {
  const hill = (x, y, s) => `<path d="M${x} ${y}q${14 * s} ${-26 * s} ${28 * s} 0M${x + 20 * s} ${y}q${11 * s} ${-19 * s} ${22 * s} 0"/>`, field = (x, y) => `<path d="M${x} ${y}h44M${x + 6} ${y + 9}h44M${x + 12} ${y + 18}h44"/>`;
  return `<rect class="sea" x="-900" y="-900" width="2800" height="3000"/><path class="land" d="M14 40Q20 12 60 12H930Q988 12 988 60V1160Q988 1214 930 1214H70Q12 1214 12 1160Z"/><path class="land2" d="M12 300Q240 330 420 250T760 300T988 250V640Q780 700 560 640T200 720T12 690Z"/><g class="deco">${[[420, 330, 1.2], [470, 180, 1], [905, 520, 0], [180, 330, 1.3], [90, 380, 1], [600, 480, 1.1], [30, 780, 1], [420, 900, 1], [860, 940, 1.4], [900, 1080, 1.1], [140, 1130, 1.2], [600, 1140, 1]].filter((a) => a[2]).map((a) => hill(...a)).join('')}${[[170, 200], [560, 330], [640, 640], [410, 610], [700, 880], [220, 760], [880, 1010], [110, 870], [560, 1070]].map((a) => field(...a)).join('')}</g>`;
}

function mount(root, ctx) {
  const { esc } = ctx, $ = (s) => root.querySelector(s), nm = (i) => esc(ctx.name(i));
  let J = null, v = null, room = null, dead = false, busy = false, evN = -1, close = null, tm = 0, asking = false, stepAt = 0, stepKey = '', lift = null, prev = null;
  const S0 = () => ({ act: null, card: null, t: null, k: null, s: null, l: null, l2: null, ks: [], id: null, m: null, j: 0, drop: [], way: {}, see: null, tip: false }), S = { ...S0(), at: 0 }, chg = { t: {}, l: {} };
  root.innerHTML = `<div class="rb"><ol class="pl" aria-label="이번 라운드 순서"></ol><div class="bar2"></div>
  <div class="mapb"><div class="mv" tabindex="0" role="group" aria-label="지도. 화살표 키로 움직이고 더하기 · 빼기 키로 크기를 바꿔요. 고를 곳은 목록 단추로도 고를 수 있어요."></div><p class="news" role="status" hidden></p><button type="button" class="zb" data-a="zoom" data-k="zoom"></button></div>
  <section class="dock" aria-label="할 일"><div class="dk"></div></section><ul class="hand" aria-label="내 카드"></ul><section class="mat" aria-label="내 개인판"></section><ol class="lg" aria-label="기록"></ol></div>`;
  const mv = $('.mv'), dk = $('.dk');

  const seen = new Map(); let lost = '';
  function set(q, html) {   // 바뀐 곳만 다시 그림. 초점과 민 자리는 지킴
    const el = $(q); if (!el || seen.get(q) === html) return; seen.set(q, html);
    const f = document.activeElement, k = f && el.contains(f) && f.dataset.k, sc = [...el.querySelectorAll('[data-sc]')].map((x) => x.scrollLeft);
    el.innerHTML = html; el.hidden = !html; el.querySelectorAll('[data-sc]').forEach((x, i) => { if (sc[i]) x.scrollLeft = sc[i]; });
    if (k) { const n = el.querySelector(`[data-k="${k}"]`); if (n && !n.disabled) n.focus({ preventScroll: true }); else lost = k; }
  }
  function refocus() { if (!lost) return; const f = document.activeElement; if (f && f !== document.body) { lost = ''; return; } const n = root.querySelector(`[data-k="${lost}"]:not(:disabled)`) || dk.querySelector('.pri:not(:disabled),button:not(:disabled)') || mv; lost = ''; n.focus({ preventScroll: true }); }

  /* ── 지도 움직이기: 화면 자리 = 지도 자리 × k + (x, y). fit = 전체, pad = 아래 칸이 지도를 가린 높이 ── */
  const V = { k: 0, x: 0, y: 0, w: 0, h: 0, pad: 0, fit: true }, KMAX = 1.7; let raf = 0, anim = 0, lab = '';
  const fitK = () => Math.min(V.w / W, V.h / H), nearK = () => Math.min(KMAX, Math.max(fitK() * 1.9, .72));
  function clamp() {
    const lo = fitK(); V.k = Math.min(Math.max(KMAX, lo), Math.max(lo, V.k)); if (V.k <= lo * 1.001) V.fit = true;
    const ax = (p, size, len, pad) => { const c = len * V.k, all = c <= size, hi = all ? (size - c) / 2 : 0; return Math.min(hi, Math.max(all && !pad ? hi : Math.min(hi, size - pad - c), p)); };
    V.x = ax(V.x, V.w, W, 0); V.y = ax(V.y, V.h, H, V.pad);
  }
  function put() {
    if (!J || dead || !V.w || !$('.wd')) return; if (V.fit) { V.k = fitK(); V.y = 1e9; } clamp();
    const g = $('.wd'), t = `translate(${V.x.toFixed(2)} ${V.y.toFixed(2)}) scale(${V.k.toFixed(4)})`; if (g.getAttribute('transform') !== t) g.setAttribute('transform', t);
    mv.classList.toggle('near', V.k >= .56); labels(Math.min(15, Math.max(12, 21 * V.k)) / V.k);
    const b = $('[data-a=zoom]'); if (b.dataset.f !== String(V.fit)) { b.dataset.f = V.fit; b.innerHTML = gl(V.fit ? 'plus' : 'all'); b.setAttribute('aria-label', V.fit ? '지도 크게 보기' : '지도 전체 보기'); }
  }
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; put(); }); };
  function go(k, x, y) {
    cancelAnimationFrame(anim); const a = { k: V.k, x: V.x, y: V.y }, t0 = performance.now(), fit = V.fit; Object.assign(V, { k, x, y }); clamp(); const b = { k: V.k, x: V.x, y: V.y };
    if (ctx.reduced || !a.k) return put();
    const f = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / 200)), e = 1 - (1 - p) ** 3; for (const i of ['k', 'x', 'y']) V[i] = a[i] + (b[i] - a[i]) * e; V.fit = fit && p === 1; put(); if (p < 1 && !dead) anim = requestAnimationFrame(f); };
    V.fit = false; anim = requestAnimationFrame(f);
  }
  function zoom(f, cx = V.w / 2, cy = V.h / 2, soft) { const k = Math.min(KMAX, Math.max(fitK(), V.k * f)), r = k / V.k, x = cx - (cx - V.x) * r, y = cy - (cy - V.y) * r; V.fit = k <= fitK() * 1.001; if (soft) go(k, x, y); else { cancelAnimationFrame(anim); Object.assign(V, { k, x, y }); later(); } }
  const whole = () => { V.fit = true; go(fitK(), (V.w - W * fitK()) / 2, (V.h - H * fitK()) / 2); };
  const near = (x, y) => { const k = nearK(); V.fit = false; go(k, V.w / 2 - x * k, (V.h - V.pad) / 2 - y * k); };
  function show(pts) {   // 고른 곳이 화면 밖이나 아래 칸에 가리면 보이게
    if (!V.w || !pts.length) return; const m = 34, w = V.w, h = V.h - V.pad, xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys) - 40, d = Math.max(...ys) + 40;
    if (a * V.k + V.x > 4 && b * V.k + V.x < w - 4 && c * V.k + V.y > 0 && d * V.k + V.y < h) return;
    const k = Math.max(fitK(), Math.min(V.k, (w - 2 * m) / Math.max(1, b - a), (h - m) / Math.max(1, d - c))); V.fit = false; go(k, a * k + V.x > 4 && b * k + V.x < w - 4 && k === V.k ? V.x : w / 2 - (a + b) / 2 * k, h / 2 - (c + d) / 2 * k);
  }
  function cover() { const p = V.pad, d = $('.dock'); V.pad = Math.max(0, dk.offsetHeight - d.clientHeight); if (p !== V.pad) { $('.mapb').style.setProperty('--pad', V.pad + 'px'); if (V.fit || !V.pad) put(); } }
  const ro = new ResizeObserver(() => { const w = mv.clientWidth, h = mv.clientHeight; if (!w || (w === V.w && h === V.h)) return; V.x += (w - V.w) / 2; V.y += (h - V.h) / 2; V.w = w; V.h = h; lab = ''; cover(); put(); }); ro.observe(mv);

  const pt = new Map(); let moved = false, start = null, tapped = null;
  const loc = (e) => { const b = mv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  mv.addEventListener('pointerdown', (e) => { if (e.button || !J) return; cancelAnimationFrame(anim); pt.set(e.pointerId, loc(e)); try { mv.setPointerCapture(e.pointerId); } catch (x) {} if (pt.size === 1) { moved = false; start = loc(e); } else moved = true; });
  mv.addEventListener('pointermove', (e) => {
    const o = pt.get(e.pointerId); if (!o) return; const p = loc(e);
    if (pt.size === 1) { if (!moved && Math.hypot(p[0] - start[0], p[1] - start[1]) < 8) return; moved = true; V.x += p[0] - o[0]; V.y += p[1] - o[1]; pt.set(e.pointerId, p); later(); return; }
    const q = [...pt].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(o[0] - q[0], o[1] - q[1]), d1 = Math.hypot(p[0] - q[0], p[1] - q[1]); pt.set(e.pointerId, p); V.x += (p[0] - o[0]) / 2; V.y += (p[1] - o[1]) / 2; zoom(d1 / Math.max(1, d0), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  });
  mv.addEventListener('pointerup', (e) => {
    if (!pt.delete(e.pointerId) || moved || pt.size) return; const [x, y] = loc(e), t = performance.now();
    if (tapped && t - tapped.t < 300 && Math.hypot(x - tapped.x, y - tapped.y) < 30) { Object.assign(S, tapped.S); tapped = null; paint(); if (V.fit) near((x - V.x) / V.k, (y - V.y) / V.k); else whole(); return; }
    tapped = { t, x, y, S: { ...S } }; tap(x, y, e.pointerType === 'mouse' ? 14 : 26);
  });
  mv.addEventListener('pointercancel', (e) => { pt.delete(e.pointerId); moved = true; });
  mv.addEventListener('wheel', (e) => { if (!J) return; e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0015)), ...loc(e)); }, { passive: false });
  mv.addEventListener('keydown', (e) => { if (!J || e.ctrlKey || e.metaKey || e.altKey) return; const d = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d) go(V.k, V.x + d[0] * 80, V.y + d[1] * 80); else if (e.key === '+' || e.key === '=') zoom(1.5, undefined, undefined, true); else if (e.key === '-') zoom(1 / 1.5, undefined, undefined, true); else return; e.preventDefault(); });

  /* ── 지금 할 수 있는 것 ── */
  const mine = () => room.me >= 0 && room.status === 'play' && v.pend.includes(room.me) && !!v.legal, L = () => (mine() ? v.legal : null);
  const cname = (c) => (c === '*t' ? '아무 도시' : c === '*i' ? '아무 산업' : c[0] === 't' ? J.T[c.slice(2)].name : [...c.slice(2)].map((k) => J.kind[k].name).join(' · '));
  const town = (id) => id.split('.')[0], kn = (k) => J.kind[k].name, pname = (id) => J.P[id].name;
  const keep = (c) => { if (c[0] === '*') return 9; const d = v.hand.filter((x) => x === c).length - 1; return (c[0] === 'i' ? 3 : J.T[c.slice(2)].slots.some((_, i) => !v.tiles[c.slice(2) + '.' + i]) ? 2 : 0) - d; };   // 아낄 카드일수록 큼
  const cheap = (l) => [...l].sort((a, b) => keep(a) - keep(b))[0];
  const builds = () => { const l = L(); return l && l.build ? l.build.filter((e) => !S.card || e.cards.includes(S.card)) : []; };
  const kinds = (e) => [...J.T[e.t].slots[e.s]].sort().join('');
  function options(t) {   // 한 도시에 지을 수 있는 것. 똑같은 빈자리는 하나로
    const o = []; for (const e of builds()) if (e.t === t && !(o.some((x) => x.k === e.k && !x.over && !e.over && kinds(x) === kinds(e)))) o.push(e); return o;
  }
  const links = () => { const l = L(); return l ? l.link || [] : []; }, pairs = (a) => { const l = L(); return l && l.pair ? l.pair.filter((p) => a == null || p.l === a || p.m === a) : []; };
  function entry() {   // 고른 것에 맞는 할 일 하나
    const l = L(); if (!l) return null;
    if (S.act === 'build') return S.t && S.k ? (l.build || []).find((e) => e.t === S.t && e.k === S.k && e.s === S.s) : null;
    if (S.act === 'link') return S.l == null ? null : S.l2 != null ? pairs(S.l).find((p) => p.l === S.l2 || p.m === S.l2) : links().find((x) => x.l === S.l);
    if (S.act === 'develop') return S.ks.length ? (l.develop || []).find((d) => [...d.ks].sort().join() === [...S.ks].sort().join()) : null;
    if (S.act === 'sell') { const e = (l.sell || []).find((x) => x.id === S.id), to = e && e.to.find((x) => x.m === S.m && x.j === S.j); return to ? { ...e, to, beer: to.beer } : null; }
    return null;
  }
  const waysOf = (e, r) => (e && e[r] !== undefined ? v.legal.res[e[r]] : null);
  function plan() {   // 보낼 수와 확인 단추 글
    const l = L(), e = entry(), a = S.act; if (!l) return null;
    const res = (m) => { for (const [r] of RES) { const w = waysOf(e, r); if (w) m[r] = w[Math.min(S.way[r] || 0, w.length - 1)].src; } return m; };
    if (a === 'build' && e) return { m: res({ a, card: S.card || cheap(e.cards), t: e.t, s: e.s, k: e.k }), t: `${pname(e.t)}에 ${kn(e.k)} ${e.lv}단계`, w: e.total };
    if (a === 'link' && e) return { m: res(S.l2 != null ? { a, card: S.card, l: S.l, l2: S.l2 } : { a, card: S.card, l: S.l }), t: `${v.era ? '철길' : '운하'} ${S.l2 != null ? '두 줄' : '놓기'}`, w: e.total };
    if (a === 'develop' && e) return { m: res({ a, card: S.card, ks: [...S.ks] }), t: `${S.ks.length}장 치우기`, w: e.total };
    if (a === 'sell' && e) return { m: res(v.selling ? { a, id: e.id, m: S.m, j: S.j } : { a, card: S.card, id: e.id, m: S.m, j: S.j }), t: `${pname(town(e.id))} ${J.kind[e.k].good} 팔기` };
    if (a === 'loan') return { m: { a, card: S.card }, t: '30파운드 빌리기' };
    if (a === 'scout' && S.drop.length === 3) return { m: { a, card: v.hand[S.drop[0]], drop: [v.hand[S.drop[1]], v.hand[S.drop[2]]] }, t: '3장 내고 만능 카드 받기' };
    if (a === 'pass') return { m: { a, card: S.card }, t: '카드만 내고 쉬기' };
    return null;
  }
  const isLit = () => {   // 지도에서 밝힐 곳
    const l = L(), o = { t: new Set(), l: new Set(), tile: new Set(), m: new Set() }; if (!l || busy) return o;
    if (l.step === 'debt') l.raze.forEach((x) => o.tile.add(x.id));
    else if (S.act === 'build' || (l.step === 'act' && !S.act)) builds().forEach((e) => o.t.add(e.t));
    if (S.act === 'link') { if (S.l == null || S.l2 != null) links().forEach((x) => o.l.add(x.l)); else pairs(S.l).forEach((p) => o.l.add(p.l === S.l ? p.m : p.l)); if (S.l == null) pairs().forEach((p) => { o.l.add(p.l); o.l.add(p.m); }); }
    if (S.act === 'sell') (l.sell || []).forEach((x) => { o.tile.add(x.id); if (x.id === S.id) x.to.forEach((t) => o.m.add(t.m)); });
    return o;
  };

  /* ── 지도 누르기 ── */
  const segD = (x, y, [a, b, c, d]) => { const dx = c - a, dy = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a - dx * t, y - b - dy * t); };
  function tap(sx, sy, R) {
    if (!v || !J) return; const x = (sx - V.x) / V.k, y = (sy - V.y) / V.k, r = R / V.k, lit = isLit();
    const box = (p) => Math.hypot(Math.max(0, Math.abs(x - p.x) - p.w / 2), Math.max(0, p.top - 34 - y, y - p.top - p.h));
    const pl = Object.values(J.P).map((p) => ({ p, d: box(p) + Math.hypot(x - p.x, y - p.y) * .12 - ((lit.t.has(p.id) || lit.m.has(p.id) || [...lit.tile].some((i) => town(i) === p.id)) ? r * .45 : 0) })).sort((a, b) => a.d - b.d)[0];
    const ls = J.L.filter((l) => (v.era ? l.rail : l.water)).map((l) => ({ l, d: Math.min(...l.seg.map((s) => segD(x, y, s))) * .6 + Math.hypot(x - l.x, y - l.y) * .3 - (lit.l.has(l.id) ? r * .5 : 0) })).sort((a, b) => a.d - b.d)[0];
    const link = S.act === 'link' || (S.act !== 'build' && S.act !== 'sell' && v.phase !== 'debt' && box(pl.p) > 4 && (ls.d < 8 || ls.d + 10 < pl.d));
    if (link) return ls.d < r * 1.3 ? pickLink(ls.l.id) : clear();
    if (pl.d < r) pickPlace(pl.p.id); else clear();
  }
  function pickLink(id) {
    const l = L(); if (!l || l.step !== 'act') { sel({ see: 'l' + id }); return show([J.L[id]]); }
    const can = links().some((x) => x.l === id), two = pairs(id).length > 0;
    if (S.act === 'link' && S.l === id) return sel(S.l2 != null ? { l: S.l2, l2: null } : { l: null });
    if (S.act === 'link' && S.l2 === id) return sel({ l2: null });
    if (S.act === 'link' && S.l != null && pairs(S.l).some((p) => p.l === id || p.m === id)) { sel({ l2: id, way: {} }); return show([J.L[S.l], J.L[id]]); }
    if (!can && !two) { sel({ see: 'l' + id }); return ctx.toast(v.links[id] !== undefined ? `${ctx.name(v.links[id])}님의 길이에요.` : (l.why && l.why.link) || '내 길에 닿은 곳부터 이을 수 있어요.'); }
    if (!can) return ctx.toast('이 길은 다른 길과 두 줄로 함께 놓을 수 있어요. 닿은 길을 먼저 골라요.');
    sel({ act: 'link', l: id, l2: null, way: {}, t: null, k: null, id: null, see: null, card: S.card || cheap(v.hand) }); show([J.L[id]]);
  }
  function pickPlace(id) {
    const l = L(), P = J.P[id];
    if (l && l.step === 'debt') { const r = l.raze.filter((x) => town(x.id) === id); if (r.length) { const n = r[(r.findIndex((x) => x.id === S.id) + 1) % r.length]; sel({ id: n.id }); return show([P]); } }
    if (l && S.act === 'sell') {
      if (S.id && J.K[id]) { const e = l.sell.find((x) => x.id === S.id), to = e && e.to.filter((x) => x.m === id); if (to && to.length) return sel({ m: id, j: to[(to.findIndex((x) => x.j === S.j && S.m === id) + 1) % to.length].j, way: {} }); }
      const r = l.sell.filter((x) => town(x.id) === id); if (r.length) { pickSell(r[(r.findIndex((x) => x.id === S.id) + 1) % r.length].id); return show([P]); }
      return ctx.toast('여기에는 지금 팔 수 있는 것이 없어요.');
    }
    if (l && l.step === 'act' && J.T[id]) {
      const o = options(id), one = o.length === 1 ? o[0] : null; if (!o.length && S.act === 'build') { const w = (l.no || []).find((x) => x.t === id); ctx.toast(`${P.name}: ${w ? w.why : '이 카드로는 지을 수 없어요'}`); }
      sel({ act: o.length ? 'build' : S.act === 'build' ? 'build' : null, t: id, k: one && one.k, s: one && one.s, l: null, l2: null, id: null, way: {}, see: null, card: S.card }); return show([P]);
    }
    sel({ see: S.see === id ? null : id }); if (S.see) show([P]);
  }
  function pickSell(id) { const e = v.legal.sell.find((x) => x.id === id), jar = e.to.find((t) => v.legal.res[t.beer].some((w) => w.src.some((s) => s.includes(':')))) || e.to[0]; sel({ act: 'sell', id, m: jar.m, j: jar.j, way: {}, card: v.selling ? null : S.card || cheap(v.hand) }); }
  function sel(o) { Object.assign(S, { tip: false }, o, { at: performance.now() }); paint(); }
  function clear() { if (!v) return; sel(S0()); }

  /* ── 지도 그리기 ── */
  const RX = 7, use = (k, x, y, z, c = '') => `<svg class="${c}" x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 24 24">${PIC[k]}</svg>`;
  function tileSvg(id, t, [x, y], lit) {
    const q = J.tiles[t.k][t.lv], c = ctx.color(t.p), fin = t.f, on = S.id === id;
    const pip = !fin && t.c ? Array.from({ length: t.c }, (_, i) => (t.k === 'b' ? `<circle class="cb b" cx="${x + 9 + i * 13}" cy="${y + 42}" r="5.500"/>` : `<rect class="cb ${t.k}" x="${x + 4 + (i % 5) * 8.700}" y="${y + 38 - Math.floor(i / 5) * 9}" width="7.600" height="7.600"/>`)).join('') : '';
    return `<g class="tl${fin ? ' fin' : ''}" style="--sc:${c}">${lit ? `<rect class="hl" x="${x - 5}" y="${y - 5}" width="${Z + 10}" height="${Z + 10}" rx="10"/>` : ''}<rect class="bg" x="${x + 1.5}" y="${y + 1.5}" width="${Z - 3}" height="${Z - 3}" rx="${RX}"/>${use(t.k, x + (fin ? 12 : 11), y + (fin ? 4 : pip ? 5 : 11), fin ? 25 : 28, 'ti')}<svg class="tm" x="${x + 3.5}" y="${y + 3.5}" width="12" height="12" viewBox="0 0 12 12">${MARK[t.p]}</svg><text class="tn" x="${x + Z - 5}" y="${y + 15}">${t.lv + 1}</text>${pip}${fin ? `<path class="fb" d="M${x + 1.5} ${y + 31}h${Z - 3}v${Z - 32.5 - RX}q0 ${RX} -${RX} ${RX}h-${Z - 3 - 2 * RX}q-${RX} 0 -${RX} -${RX}z"/><text class="tv" x="${x + Z / 2}" y="${y + 45}">${q.pts}${q.lp ? ' · ' + q.lp : ''}</text><path class="tk" d="M${x + 15} ${y + 40}l6 5 13-11"/>` : ''}${on ? `<rect class="se" x="${x - 3}" y="${y - 3}" width="${Z + 6}" height="${Z + 6}" rx="9"/>` : ''}${chg.t[id] !== undefined && !on ? `<rect class="nw" x="${x - 2}" y="${y - 2}" width="${Z + 4}" height="${Z + 4}" rx="9"/>` : ''}</g>`;
  }
  function paintMap() {
    const lit = isLit(), ln = [], tw = [], sp = spots(lit), dz = (ok) => (sp && !ok ? ' dz' : ''); vis = sp && sp.p;
    for (const l of J.L) {
      const o = v.links[l.id], now = v.era ? l.rail : l.water, d = path(l); if (!now && v.era) continue;
      const on = S.l === l.id || S.l2 === l.id || S.see === 'l' + l.id;
      ln.push(`<g class="ln ${v.era ? 'ra' : 'ca'}${now ? '' : ' no'}${o !== undefined ? ' own' : ''}${dz(sp && sp.l(l.id))}"${o !== undefined ? ` style="--sc:${ctx.color(o)}"` : ''}>${lit.l.has(l.id) ? `<path class="hl" d="${d}"/>` : ''}${on ? `<path class="se" d="${d}"/>` : ''}<path class="e" d="${d}"/><path class="f" d="${d}"/>${o !== undefined ? `<g transform="translate(${l.x} ${l.y})">${v.era ? '<path class="pc" d="M-23-9h30v-7h10v7h6v16h-46z"/><circle class="wh" cx="-13" cy="9" r="5"/><circle class="wh" cx="0" cy="9" r="5"/><circle class="wh" cx="13" cy="9" r="5"/>' : '<path class="pc" d="M-25-3h50l-7 13h-36zM-14-13h24v10h-24z"/>'}<svg class="tm" x="-6" y="-9" width="12" height="12" viewBox="0 0 12 12">${MARK[o]}</svg></g>${chg.l[l.id] !== undefined ? `<circle class="nw" cx="${l.x}" cy="${l.y}" r="29"/>` : ''}` : ''}</g>`);
    }
    for (const t of Object.values(J.T)) {
      const on = S.t === t.id || S.see === t.id; let s = '';
      if (lit.t.has(t.id) || on) s += `<rect class="${on ? 'se' : 'hl'}" x="${t.x - t.w / 2 - 7}" y="${t.top - 7}" width="${t.w + 14}" height="${t.h + 14}" rx="13"/>`;
      s += `<rect class="tb" x="${t.x - t.w / 2 - 4}" y="${t.top - 4}" width="${t.w + 8}" height="${t.h + 8}" rx="10"/>`;
      t.slots.forEach((q, i) => {
        const id = t.id + '.' + i, T = v.tiles[id], [x, y] = t.cell[i]; if (T) return void (s += tileSvg(id, T, [x, y], lit.tile.has(id)));
        const pk = S.act === 'build' && S.t === t.id && S.s === i && S.k; s += `<rect class="sl${pk ? ' pk' : ''}" x="${x + 1}" y="${y + 1}" width="${Z - 2}" height="${Z - 2}" rx="${RX}"/>` + (pk ? use(pk, x + 9, y + 9, 32, 'si') : q.length > 1 ? `<path class="cut" d="M${x + 6} ${y + Z - 6}L${x + Z - 6} ${y + 6}"/>` + use(q[0], x + 4, y + 4, 21, 'si') + use(q[1], x + 25, y + 25, 21, 'si') : use(q[0], x + 11, y + 11, 28, 'si'));
      });
      tw.push(`<g class="tw${dz(sp && sp.p.has(t.id))}">${s}</g>`);
    }
    for (const m of Object.values(J.K)) {
      const st = v.stalls[m.id], on = S.m === m.id || S.see === m.id;
      tw.push(`<g class="mt${dz(sp && sp.p.has(m.id))}">${lit.m.has(m.id) || on ? `<rect class="${on ? 'se' : 'hl'}" x="${m.x - m.w / 2 - 7}" y="${m.top - 7}" width="${m.w + 14}" height="${Z + 14}" rx="13"/>` : ''}<rect class="tb" x="${m.x - m.w / 2 - 4}" y="${m.top - 4}" width="${m.w + 8}" height="${Z + 8}" rx="10"/>${m.cell.map(([x, y], i) => { const g = st.g[i]; return `<circle class="ms${g && g !== '-' ? '' : ' none'}" cx="${x + 25}" cy="${y + 25}" r="23.500"/>${g && g !== '-' ? use(g, x + 11, y + 8, 28, 'mi') : ''}${st.jar[i] ? `<g class="jar"><circle cx="${x + 40}" cy="${y + 40}" r="11"/>${use('b', x + 32, y + 32, 16, 'ji')}</g>` : ''}`; }).join('')}</g>`);
    }
    const cell = (M, have, X, c) => M.price.map((_, i) => `<rect class="${i >= M.price.length - have ? c : 'hole'}" x="${X + (i % 2) * 27}" y="${346 + (i >> 1) * 30}" width="22" height="22" rx="3"/>`).join('') + M.price.filter((_, i) => i % 2 === 0).map((p, i) => `<text class="mp" x="${X - 6}" y="${363 + i * 30}">${p}</text>`).join('');
    set('.dy', ln.join('') + `<g class="mk2${dz(S.act === 'build' || S.act === 'link')}"><rect class="tb" x="834" y="296" width="158" height="${64 + 7 * 30}" rx="12"/>${use('c', 868, 306, 34, 'mi')}${use('i', 940, 306, 34, 'mi')}${cell(J.coal, v.coal.have, 862, 'cb c')}${cell(J.iron, v.iron.have, 936, 'cb i')}</g>` + tw.join(''));
    lab = ''; put();
  }
  let vis = null;
  function labels(fs) {   // 이름표: 글자가 12px 아래로 작아지지 않게 지도 배율에 맞춰 다시 그림
    const key = fs.toFixed(2) + V.fit + (vis ? [...vis].join() : ''); if (key === lab || !$('.lb')) return; lab = key; const rh = fs * (V.k < .32 ? 1.15 : 1.3), o = [];
    const tag = (p, n, r, cy, c = '') => { const w = Math.max(c ? 0 : Math.min(p.w, 104), n.length * fs * .9 + fs * .5), x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, p.x)); o.push(`<g class="${c}${vis && !vis.has(p.id) ? ' dz' : ''}" fill="${REG[r][0]}"><rect x="${x - w / 2}" y="${cy}" width="${w}" height="${rh}" rx="${fs * .25}"/><text x="${x}" y="${cy + rh / 2 + fs * .35}" fill="${REG[r][1]}">${n}</text></g>`); };
    const small = V.k < .32; for (const t of Object.values(J.T)) if (!small || t.region !== 'f') tag(small && t.id === 'wolver' ? { ...t, x: 366 } : t, t.region === 'f' ? '농장' : t.name, t.region, t.top - 3 - rh);   // 작게 볼 때는 겹치는 이름표를 피함
    for (const m of Object.values(J.K)) { tag(m, m.name, 'm', m.top - 3 - rh); const [k, n] = m.bonus; if (V.k >= .33 && v.stalls[m.id].g.length) tag(m, { pts: `+${n}점`, dev: '개량', inc: `소득+${n}`, money: `+${n}파운드` }[k], 'm', m.top + Z + 5, 'bo'); }
    const g = $('.lb'); g.style.fontSize = fs + 'px'; g.innerHTML = o.join('');
  }

  /* ── 글과 표 ── */
  const names = (t) => esc(t).replace(/\{p(\d)\}/g, (_, i) => nm(+i));
  const tileText = (t) => `${kn(t.k)} ${t.lv + 1}단계`, stat = (q) => `<span class="st"><i title="점수">${q.pts}점</i><i>소득 +${q.inc}칸</i><i>길 ${q.lp}</i></span>`;
  const costOf = (q) => `<b>${q.money}</b><small>파운드</small>${cube('c', q.coal)}${cube('i', q.iron)}`;
  function matHtml(p) {
    const P = v.players[p];
    return `<div class="mh"><b>${nm(p)}</b><span>소득 ${P.income}단계 · ${P.space}칸 · 길 ${P.links}개 남음</span></div><ul class="ml">${KS.map((k) => { const s = P.stack[k], lv = s.findIndex((n) => n > 0), q = lv >= 0 ? J.tiles[k][lv] : null; return `<li><span class="mi2" style="--sc:${ctx.color(p)}">${pic(k)}</span><span class="mb"><span class="m1"><b>${kn(k)}</b>${q ? `<em>${lv + 1}단계</em>${costOf(q)}${q.beer ? `<span class="br">${pic('b', 'bi')}${q.beer}</span>` : ''}` : '<em>모두 지었어요</em>'}</span><span class="m2">${q ? `${q.pts}점 · 소득 +${q.inc} · 길 ${q.lp}${q.cubes && k !== 'b' ? ` · ${J.kind[k].res} ${q.cubes}개` : ''}${q.only === 2 ? ' · 운하만' : q.only === 1 ? ' · 철길만' : ''}${q.bulb ? ' · 개량 못 함' : ''}` : ''}</span><span class="pip" aria-label="단계별 남은 장수 ${s.join(', ')}">${s.map((n, i) => `<i class="${i === lv ? 'now' : n ? '' : 'zero'}">${n}</i>`).join('')}</span></span></li>`; }).join('')}</ul>`;
  }
  function paintPlayers() {
    const l0 = L();
    set('.pl', v.order.map((i, at) => { const p = v.players[i], s = room.seats[i] || {}, tag = s.afk ? '자동 · ' : s.on === false && !s.bot ? '끊김 · ' : '';
      return `<li class="${(v.pend.includes(i) ? 'turn ' : '') + (i === room.me ? 'me ' : '') + (at < v.ti && !v.over ? 'done' : '')}" style="--sc:${ctx.color(i)}"${v.turn === i ? ' aria-current="true"' : ''}><button type="button" data-a="who" data-i="${i}" data-k="p${i}"><span class="n1"><span class="od">${mark(i)}</span><b>${tag}${nm(i)}</b></span><span class="n2"><strong>${p.score}</strong>점<span class="mo">${p.money < 0 ? '−' + -p.money : p.money}</span></span><span class="n3"><span>소득 ${p.income > 0 ? '+' : ''}${p.income}</span><span>씀 ${p.spent}</span><span class="hd">카드 ${p.hand}</span></span></button></li>`; }).join(''));
    set('.bar2', `<button type="button" data-a="market" data-k="mk1" aria-label="석탄 시장 ${v.coal.have}개, 다음 값 ${v.coal.next}파운드">${cube('c', 1)}<span>석탄 ${v.coal.have}</span><b>${v.coal.next}파운드</b></button><button type="button" data-a="market" data-k="mk2" aria-label="철 시장 ${v.iron.have}개, 다음 값 ${v.iron.next}파운드">${cube('i', 1)}<span>철 ${v.iron.have}</span><b>${v.iron.next}파운드</b></button>${room.me >= 0 ? `<button type="button" class="bm" data-a="mat" data-k="mat">${gl('mat')}<span>내 판</span></button>` : ''}<button type="button" class="bl" data-a="log" data-k="log">${gl('list')}<span>기록</span></button>`);
    const lg = v.log.slice(-14).reverse(); set('.lg', lg.map((l) => `<li${l.s >= 0 ? ` style="--sc:${ctx.color(l.s)}"` : ' class="sys"'}>${names(l.t)}</li>`).join(''));
    const last = v.log[v.log.length - 1]; set('.news', last && l0 && !v.over ? `<span>${names(last.t)}</span>` : '');
    if (room.me >= 0) set('.mat', matHtml(room.me)); else set('.mat', '');
  }
  function paintHand() {
    const l = L(), dis = !l || busy || l.step !== 'act', use1 = plan(), used = use1 && use1.m.card, e = S.act === 'build' && S.t ? new Set(options(S.t).flatMap((x) => x.cards)) : null; let one = false;
    set('.hand', v.hand && !v.over ? v.hand.map((c, i) => {
      const on = S.act === 'scout' ? S.drop.includes(i) : !one && c === (S.card || used) && (one = true), w = c[0] === '*', r = c[0] === 't' ? REG[J.T[c.slice(2)].region] : null, n = cname(c);
      const body = c[0] === 't' ? `<span class="ct" style="background:${r[0]};color:${r[1]}">${pic('t')}</span><span class="cn">${n}</span>` : `<span class="ct ${w ? 'w' : ''}">${w ? pic('*') + pic(c === '*t' ? 't' : 'h') : [...c.slice(2)].map((k) => pic(k)).join('')}</span><span class="cn">${c === 'i:wh' ? '방직<br>공장' : n}</span>`;
      return `<li><button type="button" class="hc${on ? ' on' : ''}${e && !e.has(c) ? ' dim' : ''}" data-a="card" data-i="${i}" data-k="h${i}" aria-pressed="${on}"${dis ? ' disabled' : ''} aria-label="${n} 카드">${body}${on ? '<em>낼 카드</em>' : ''}</button></li>`;
    }).join('') : '');
  }
  const X = `<button type="button" class="ib" data-a="close" data-k="close" aria-label="고른 것 취소">${gl('x')}</button>`, top = (t, more = '') => `<div class="dt"><p tabindex="-1">${t}</p>${more}</div>`, B = (a, t, c = '', x = '') => `<button type="button" class="btn ${c}" data-a="${a}" data-k="${a}"${x}>${t}</button>`;
  const lbtn = `<button type="button" class="ib" data-a="list" data-k="list" aria-label="목록에서 고르기">${gl('list')}</button>`;
  const srcText = (src, e) => { const c = {}; src.forEach((s) => { c[s] = (c[s] || 0) + 1; }); return Object.entries(c).map(([s, n]) => `${s === 'm' ? '시장' : s.includes(':') ? pname(s.split(':')[0]) + ' 상인' : `${pname(town(s))}${v.tiles[s] ? (v.tiles[s].p === room.me ? '(내 것)' : `(${nm(v.tiles[s].p)})`) : ''}`}${n > 1 ? ' ' + n + '개' : ''}`).join(' + '); };
  const far = (t) => !Object.entries(v.tiles).some(([id, x]) => x.p === room.me && town(id) === t) && !Object.entries(v.links).some(([l, p]) => p === room.me && [J.L[l].a, J.L[l].b, J.L[l].c].includes(t)) && (Object.values(v.tiles).some((x) => x.p === room.me) || Object.values(v.links).includes(room.me));   // 내 길 · 산업이 안 닿은 도시
  const from = (e) => RES.slice(0, 2).map(([r, t]) => { const w = waysOf(e, r); return w && w.length === 1 ? `${t}은 ${r !== 'coal' ? '' : S.act === 'build' && w[0].src.every((x) => town(x) === S.t) ? '같은 도시 탄광인 ' : '길로 이어진 '}${srcText(w[0].src)}에서` : ''; }).filter(Boolean).join(', ');   // 가져올 곳이 하나뿐이면 고르지 않는 대신 어디서 오는지 알려 줌
  const BON = { pts: (n) => `점수 +${n}`, dev: () => '타일 한 장 치우기', inc: (n) => `소득 +${n}칸`, money: (n) => `+${n}파운드` };
  function resRow(e) {   // 자원을 가져올 곳이 둘 이상일 때만 고름
    return RES.map(([r, t]) => { const w = waysOf(e, r); if (!w || w.length < 2) return ''; const at = Math.min(S.way[r] || 0, w.length - 1); return `<div class="rr"><span class="rl">${t}</span><div class="chips" data-sc role="group" aria-label="${t} 가져올 곳">${w.map((x, i) => `<button type="button" class="cp" data-a="way" data-r="${r}" data-i="${i}" data-k="w${r}${i}" aria-pressed="${i === at}">${srcText(x.src)}</button>`).join('')}</div></div>`; }).join('');
  }
  function confirm(p) { return `<div class="go">${S.tip ? '<span class="tip">추천</span>' : ''}${B('go', p ? `${p.t}${p.w !== undefined ? ` · <b>${p.w}파운드</b>` : ''}` : '아직 다 고르지 않았어요', 'pri', p && !busy ? '' : ' disabled')}</div>`; }
  function placeInfo(id) {   // 지도에서 누른 곳 살펴보기
    if (id[0] === 'l' && J.L[+id.slice(1)]) { const l = J.L[+id.slice(1)], o = v.links[l.id]; return top(`<b>${l.name}</b>${l.c ? ' · 남쪽 농장' : ''}`, X) + `<p class="ds">${o !== undefined ? `${nm(o)}님의 ${v.era ? '철길' : '운하'} · 지금 끝나면 ${v.linkPts[l.id]}점` : `비어 있어요. ${l.water && l.rail ? '두 시대 모두' : l.water ? '운하 시대에만' : '철길 시대에만'} 놓을 수 있어요.`}</p>`; }
    if (J.K[id]) { const m = J.K[id], s = v.stalls[id]; return top(`<b>${m.name}</b> · 상인 도시`, X) + `<p class="ds">${s.g.length ? '사는 물건: ' + s.g.map((g, i) => (g === '-' ? '빈 칸' : (g === '*' ? '무엇이든' : J.kind[g].good) + (s.jar[i] ? ' (맥주 있음)' : ' (맥주 없음)'))).join(', ') + `<br>이곳 맥주로 팔면 ${BON[m.bonus[0]](m.bonus[1])}` : '이 인원에서는 상인이 오지 않아요.'}<br>길을 이으면 시장에서 석탄을 살 수 있어요.</p>`; }
    const t = J.T[id]; return top(`<b>${t.name}</b>`, X) + `<ul class="sls">${t.slots.map((q, i) => { const T = v.tiles[id + '.' + i]; if (!T) return `<li><span class="em">${q.map((k) => pic(k)).join('')}</span><span><b>빈자리</b><small>${q.map(kn).join(' · ')}</small></span></li>`; const x = J.tiles[T.k][T.lv]; return `<li><span class="mi2${T.f ? ' f' : ''}" style="--sc:${ctx.color(T.p)}">${pic(T.k)}</span><span><b>${tileText(T)}</b><small>${nm(T.p)} · ${T.f ? `뒤집힘 ${x.pts}점 · 길 ${x.lp}` : T.c ? `${J.kind[T.k].res} ${T.c}개 남음` : '아직 안 팔았어요'}</small></span></li>`; }).join('')}</ul>`;
  }
  function dock() {
    const l = L(), me = room.me;
    if (v.over) { const r = v.players.map((p, i) => ({ p, i })).sort((a, b) => b.p.score - a.p.score || b.p.income - a.p.income || b.p.money - a.p.money); return (S.see ? placeInfo(S.see) : top('<b>게임이 끝났어요</b>')) + `<table class="fin"><thead><tr><th>이름</th><th>운하</th><th>철길</th><th>산업</th><th>그밖</th><th>합계</th></tr></thead><tbody>${r.map(({ p, i }) => { const q = p.parts, n = (k) => q[k] || 0, a = n('link0'), b = n('link1'), t = n('tile0') + n('tile1'); return `<tr class="${i === me ? 'me' : ''}" style="--sc:${ctx.color(i)}"><th>${mark(i)}${nm(i)}</th><td>${a}</td><td>${b}</td><td>${t}</td><td>${p.score - a - b - t}</td><td><b>${p.score}</b></td></tr>`; }).join('')}</tbody></table>`; }
    if (v.phase === 'era') return top('<b>운하 시대가 끝났어요</b>') + `<table class="fin"><thead><tr><th>이름</th><th>운하</th><th>산업</th><th>합계</th></tr></thead><tbody>${v.sum.map((x, i) => `<tr class="${i === me ? 'me' : ''}" style="--sc:${ctx.color(i)}"><th>${mark(i)}${nm(i)}</th><td>+${x.link}</td><td>+${x.tile}</td><td><b>${v.players[i].score}</b></td></tr>`).join('')}</tbody></table><p class="ds">이어서 운하와 1단계 산업을 치우고 철길 시대를 열어요.</p>`;
    if (!l) { if (S.see) return placeInfo(S.see); const ls = v.log.filter((x) => x.s >= 0).slice(-3); return top(v.turn >= 0 ? `<b>${nm(v.turn)}</b>님이 ${v.phase === 'debt' ? '빚 갚을 산업을 고르고' : '생각하고'} 있어요` : '잠시 기다려요') + `<ul class="rc">${ls.map((x) => `<li style="--sc:${ctx.color(x.s)}">${names(x.t)}</li>`).join('')}</ul>`; }
    const hint = ctx.hint && !S.tip && !busy ? `<button type="button" class="btn sm ht" data-a="hint" data-k="hint"${asking ? ' disabled' : ''}>${asking ? '생각 중' : '추천'}</button>` : '', undo = l.undo ? `<button type="button" class="ib tx" data-a="undo" data-k="undo">${gl('undo')}<span>되돌리기</span><span class="sr">: 이번 차례 처음으로</span></button>` : '';
    if (l.step === 'debt') { const x = l.raze.find((r) => r.id === S.id); return top(`<b>${l.owe}파운드가 모자라요.</b> 팔 산업을 골라요`, hint) + `<div class="chips" data-sc>${l.raze.map((r) => `<button type="button" class="cp" data-a="raze1" data-i="${r.id}" data-k="z${r.id}" aria-pressed="${r.id === S.id}">${pic(r.k)}${pname(town(r.id))} ${r.lv}단계 <b>+${r.get}</b></button>`).join('')}</div>` + `<div class="go">${B('go', x ? `${pname(town(x.id))} ${kn(x.k)} 팔고 ${x.get}파운드 받기` : '팔 산업을 골라요', 'dng', x ? '' : ' disabled')}</div>`; }
    if (l.step === 'bonus') return top('<b>덤이에요!</b> 개인판에서 한 장을 그냥 치워요', hint) + `<div class="chips" data-sc>${l.free.map((k) => { const lv = v.players[me].stack[k].findIndex((n) => n > 0); return `<button type="button" class="cp" data-a="free1" data-i="${k}" data-k="f${k}" aria-pressed="${S.k === k}">${pic(k)}${kn(k)} ${lv + 1}단계</button>`; }).join('')}<button type="button" class="cp" data-a="free1" data-i="-" data-k="f-" aria-pressed="${S.k === '-'}">안 치우기</button></div>` + `<div class="go">${B('go', S.k === '-' ? '안 치우고 넘어가기' : S.k ? `${kn(S.k)} 한 장 치우기` : '치울 산업을 골라요', 'pri', S.k ? '' : ' disabled')}</div>`;
    const card = (t) => `<p class="ds">${t}</p>`;
    if (l.step === 'end' && !(S.act === 'sell' && l.sell && l.sell.length)) return top('<b>행동을 다 했어요.</b> 넘기면 카드를 새로 뽑아요', undo) + `<div class="go">${l.sell && l.sell.length ? B('more', '이어서 팔기') : ''}${B('end', '차례 넘기기', 'pri')}</div>`;
    if (!S.act) {
      if (S.see) return placeInfo(S.see); if (S.t && S.t in J.T) return placeInfo(S.t);
      const dead1 = (a) => (a === 'build' ? !l.build.length : a === 'link' ? !l.link.length && !l.pair.length : a === 'develop' ? !l.develop.length : a === 'sell' ? !l.sell.length : !l[a]);
      return top(S.card ? `<b>${cname(S.card)}</b> 카드로 무엇을 할까요?` : `<b>행동 ${l.left}번 남았어요.</b> 무엇을 할까요?`, (S.card ? X : '') + undo + hint) + `<div class="ac">${ACTS.map(([a, t]) => `<button type="button" data-a="act" data-i="${a}" data-k="a${a}"${dead1(a) ? ' aria-disabled="true"' : ''}>${gl(a)}<span>${t}</span></button>`).join('')}</div>`;
    }
    const p = plan(), e = entry();
    if (S.act === 'build') {
      if (!S.t) return top(`<b>${S.card ? cname(S.card) + ' 카드로 ' : ''}지을 도시를 눌러요.</b> 밝은 곳에 지을 수 있어요`, lbtn + X) + confirm(null);
      const o = options(S.t), q = e && J.tiles[e.k][e.lv - 1], no = (l.no || []).filter((x) => x.t === S.t);
      return top(`<b>${pname(S.t)}</b> ${o.length ? '무엇을 지을까요?' : '지금은 지을 수 없어요'}`, lbtn + X) + (o.length ? `<div class="chips" data-sc>${o.map((x) => `<button type="button" class="cp" data-a="opt" data-i="${x.k}" data-s="${x.s}" data-k="o${x.k}${x.s}" aria-pressed="${S.k === x.k && S.s === x.s}">${pic(x.k)}${kn(x.k)} ${x.lv}단계${x.over ? ' 바꿔 짓기' : o.some((y) => y !== x && y.k === x.k && !y.over) ? ` (${J.T[x.t].slots[x.s].map((k) => kn(k)[0]).join('/')} 칸)` : ''} <b>£${x.total}</b></button>`).join('')}</div>` : '') + (q ? card(`타일 ${q.money}파운드${q.coal ? ` + 석탄 ${q.coal}` : ''}${q.iron ? ` + 철 ${q.iron}` : ''} · 뒤집히면 ${q.pts}점, 소득 +${q.inc}칸${e.from !== undefined ? ` · ${nm(e.from)}님 것을 바꿔 지어요` : ''}${from(e) ? `<br>${from(e)} 가져와요` : ''}${far(S.t) ? '<br>내 길이 안 닿은 곳이라 도시 카드로만 지어요' : ''}`) : no.length && !o.length ? card(no.slice(0, 2).map((x) => `${kn(x.k)}: ${x.why}`).join('<br>')) : '') + resRow(e) + confirm(p);
    }
    if (S.act === 'link') { const pr = S.l != null && S.l2 == null && pairs(S.l).length; return top(S.l == null ? `<b>놓을 길을 눌러요.</b> ${v.era ? '5파운드와 석탄 1' : '3파운드'}` : `<b>${J.L[S.l].name}</b>${S.l2 != null ? ` · <b>${J.L[S.l2].name}</b>` : ''}`, lbtn + X) + (pr ? card('한 줄 더 누르면 두 줄을 15파운드 + 석탄 2 + 맥주 1로 놓아요.') : from(e) ? card(from(e) + ' 가져와요') : '') + resRow(e) + confirm(p); }
    if (S.act === 'develop') { const ks = [...new Set(l.develop.flatMap((d) => d.ks))]; return top('<b>치울 산업을 골라요.</b> 두 장까지, 한 장에 철 1개', X) + `<div class="chips" data-sc>${ks.map((k) => { const n = S.ks.filter((x) => x === k).length, lv = v.players[me].stack[k].findIndex((c) => c > 0); return `<button type="button" class="cp" data-a="dev" data-i="${k}" data-k="d${k}" aria-pressed="${n > 0}">${pic(k)}${kn(k)} ${lv + 1}단계${n > 1 ? ' <b>×2</b>' : ''}</button>`; }).join('')}</div>` + resRow(e) + confirm(p); }
    if (S.act === 'sell') {
      const x = (l.sell || []).find((q) => q.id === S.id);
      return top(v.selling ? '<b>이어서 더 팔 수 있어요</b>' : '<b>팔 산업을 골라요</b>', v.selling ? undo + '<button type="button" class="ib tx" data-a="close" data-k="close">그만 팔기</button>' : X) + `<div class="chips" data-sc>${(l.sell || []).map((q) => `<button type="button" class="cp" data-a="sell1" data-i="${q.id}" data-k="s${q.id}" aria-pressed="${q.id === S.id}">${pic(q.k)}${pname(town(q.id))} ${v.tiles[q.id].lv + 1}단계</button>`).join('')}</div>`
        + (x && x.to.length > 1 ? `<div class="rr"><span class="rl">상인</span><div class="chips" data-sc>${x.to.map((t) => `<button type="button" class="cp" data-a="to" data-i="${t.m}" data-j="${t.j}" data-k="t${t.m}${t.j}" aria-pressed="${t.m === S.m && t.j === S.j}">${pname(t.m)}${v.stalls[t.m].jar[t.j] ? pic('b', 'bi') : ''}${x.to.filter((q) => q.m === t.m).length > 1 ? ' ' + (t.j + 1) + '번' : ''}</button>`).join('')}</div></div>` : '') + resRow(e) + (e && p && p.m.beer.some((b) => b.includes(':')) ? card(`${pname(S.m)} 맥주를 써서 덤: ${BON[J.K[S.m].bonus[0]](J.K[S.m].bonus[1])}`) : e && !e.need ? card('맥주 없이 팔 수 있어요.') : '') + confirm(p);
    }
    if (S.act === 'scout') return top(`<b>낼 카드 3장을 골라요</b> (${S.drop.length}/3)`, X) + card("'아무 도시'와 '아무 산업' 카드를 한 장씩 받아요.") + confirm(p);
    if (S.act === 'loan') return top(`<b>30파운드를 빌려요</b>`, X) + card(`소득이 ${v.players[me].income}단계에서 ${v.players[me].income - 3}단계로 내려가요. 낼 카드는 아래에서 바꿀 수 있어요.`) + confirm(p);
    return top('<b>카드만 한 장 내고 쉬어요</b>', X) + card('낼 카드는 아래에서 바꿀 수 있어요.') + confirm(p);
  }
  function tidy() {   // 상태가 바뀌어 맞지 않게 된 고르기를 버림
    const l = L(), k = v.tn + v.phase + v.left + v.selling + mine(); if (k !== stepKey) { stepKey = k; stepAt = performance.now(); const sell = l && v.selling && l.sell && l.sell.length, see = S.see; Object.assign(S, S0(), { act: sell ? 'sell' : null, see: l ? null : see }); }
    if (!l) { const see = S.see; Object.assign(S, S0(), { see }); return; }
    if (S.card && !v.hand.includes(S.card)) S.card = null;
    if (['link', 'develop', 'sell', 'loan', 'pass'].includes(S.act) && !S.card && !v.selling) S.card = cheap(v.hand);
    if (S.act === 'build' && S.t && S.k && !(options(S.t).some((e) => e.k === S.k && e.s === S.s))) S.k = S.s = null;
    if (S.act === 'build' && S.t && !S.k) { const o = options(S.t); if (o.length === 1) { S.k = o[0].k; S.s = o[0].s; } }
    if (S.act === 'sell' && !S.id && l.sell && l.sell.length === 1) { const x = l.sell[0]; Object.assign(S, { id: x.id, m: x.to[0].m, j: x.to[0].j }); }
  }
  function paint() {
    if (!J || !v || dead) return; tidy(); const l = L(), rb = $('.rb'), c = ['rb', 'era' + v.era, l && 'my', v.over && 'is-over', !v.hand && 'is-watch', busy && 'busy', ctx.hint && 'hintr'].filter(Boolean).join(' '); if (rb.className !== c) rb.className = c;
    paintPlayers(); paintHand(); set('.dk', dock()); cover(); paintMap(); refocus(); const f = focus(); for (const z of ZONES) $('.' + z).classList.toggle('dz', !!f && !f.includes(z));
  }

  /** 지금 볼 칸: 내가 정할 게 있을 때만 그 칸을 또렷하게 두고 나머지는 옅게. 옅은 칸을 누르면 그 할 일이 끝날 때까지 모두 또렷 (null = 모두 또렷) */
  const ZONES = ['pl', 'bar2', 'mv', 'hand', 'mat', 'lg'];
  function focus() {
    const l = L(), a = S.act; if (!l || v.over || lift === stepKey || S.see) return null;
    if (l.step === 'debt') return ['mv']; if (l.step === 'bonus') return ['mat', 'bar2']; if (l.step === 'end' && a !== 'sell') return [];
    if (!a) return ['mv', 'hand']; if (a === 'build') return ['mv', 'hand', 'mat', 'bar2'];
    const card = plan() && !v.selling ? ['hand'] : [];
    return a === 'link' ? ['mv', 'bar2', ...card] : a === 'develop' ? ['mat', 'bar2', ...card] : a === 'sell' ? ['mv', ...card] : ['hand'];
  }
  function spots(lit) {   // 지도 안에서 또렷하게 둘 곳: 고를 수 있는 곳과 고른 곳
    const f = focus(), n = lit.t.size + lit.l.size + lit.tile.size; if (!f || !f.includes('mv') || !n || (!S.act && v.legal.step === 'act')) return null;
    const p = new Set([...lit.t, ...lit.m, ...[...lit.tile].map(town), S.t, S.m, S.id && town(S.id)]); for (const i of [...lit.l, S.l, S.l2]) if (i != null) for (const x of [J.L[i].a, J.L[i].b, J.L[i].c]) p.add(x);
    return { p, l: (i) => lit.l.has(i) || i === S.l || i === S.l2 || v.links[i] === room.me };
  }

  /* ── 창 ── */
  const sheet = (t, h, on) => { close = ctx.sheet(t, `<div class="g-brass-s">${h}</div>`, on || (() => {})); };
  function openList() {
    const l = L(); if (!l) return; let h = '';
    if (S.act === 'link') h = links().map((x) => `<li><button type="button" class="cp" data-l="${x.l}">${J.L[x.l].name} <b>${x.total}파운드</b></button></li>`).join('') || '<li class="empty">지금 놓을 수 있는 길이 없어요.</li>';
    else { const ts = [...new Set(builds().map((e) => e.t))].sort((a, b) => pname(a).localeCompare(pname(b), 'ko')); h = ts.map((t) => `<li><button type="button" class="cp" data-t="${t}">${pname(t)}<span>${options(t).map((e) => pic(e.k)).join('')}</span></button></li>`).join('') || '<li class="empty">지금 지을 수 있는 도시가 없어요.</li>'; }
    sheet(S.act === 'link' ? '놓을 수 있는 길' : '지을 수 있는 도시', `<ul class="li">${h}</ul>`, (el, shut) => { el.querySelector('.li').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; shut(); if (b.dataset.l) pickLink(+b.dataset.l); else pickPlace(b.dataset.t); const n = dk.querySelector('.pri:not(:disabled)') || dk.querySelector('button'); if (n) n.focus({ preventScroll: true }); }; });
  }
  function openWho(i) {
    const p = v.players[i], ls = v.log.filter((l) => l.s === i).slice(-6).reverse(), ts = Object.entries(v.tiles).filter(([, t]) => t.p === i);
    sheet(ctx.name(i), `<p class="wi">점수 <b>${p.score}</b> · 돈 <b>${p.money}파운드</b> · 이번 라운드에 쓴 돈 ${p.spent} · 카드 ${p.hand}장${p.wild.length ? ' · 만능 ' + p.wild.map(cname).join(', ') : ''}</p><h3>최근에 한 일</h3><ul class="ll">${ls.map((l) => `<li>${names(l.t)}</li>`).join('') || '<li>아직 없어요.</li>'}</ul><h3>판에 놓은 산업 ${ts.length}채</h3><p class="wi">${ts.map(([id, t]) => `${pname(town(id))} ${tileText(t)}${t.f ? '(뒤집힘)' : ''}`).join(', ') || '아직 없어요.'}</p><div class="mat">${matHtml(i)}</div>`);
  }
  const ladder = (M, have, c, t) => `<div class="ld1"><h3>${t} ${have}개</h3><ol>${M.price.filter((_, i) => i % 2 === 0).map((p, i) => `<li><span>${p}파운드</span>${[0, 1].map((j) => `<i class="cu ${i * 2 + j >= M.price.length - have ? c : 'hole'}"></i>`).join('')}</li>`).join('')}<li><span>${M.over}파운드</span><small>다 떨어지면</small></li></ol></div>`;

  /* ── 보내기 ── */
  function send(m) {
    if (busy) return; if (!mine()) return ctx.toast('내 차례가 지나갔어요.'); busy = true; root.classList.add('busy'); paint();
    const done = () => { clearTimeout(tm); tm = setTimeout(() => { busy = false; root.classList.remove('busy'); if (!dead) paint(); }, 250); };
    Promise.resolve(ctx.send(m)).then(() => { chg.t = {}; chg.l = {}; done(); }, done);
  }
  function take(m) {   // 추천받은 수를 골라 놓기만 함
    const n = { ...S0(), tip: true }; if (m.a === 'raze') n.id = m.id; else if (m.a === 'free') n.k = m.k || '-'; else if (m.a !== 'end') {
      n.act = m.a; n.card = m.card || null; if (m.a === 'build') Object.assign(n, { t: m.t, s: m.s, k: m.k }); if (m.a === 'link') Object.assign(n, { l: m.l, l2: m.l2 === undefined ? null : m.l2 }); if (m.a === 'develop') n.ks = m.ks; if (m.a === 'sell') Object.assign(n, { id: m.id, m: m.m, j: m.j });
      if (m.a === 'scout') { const u = []; for (const c of [m.card, ...m.drop]) u.push(v.hand.findIndex((x, i) => x === c && !u.includes(i))); n.drop = u; n.card = null; } }
    Object.assign(S, n, { at: performance.now() }); if (n.act === 'build') { const e = v.legal.build.find((x) => x.t === n.t && x.k === n.k && x.s === n.s), o = options(n.t).find((x) => x.k === n.k); if (o && e && !e.over && o.s !== e.s) S.s = o.s; }
    const e = entry(); if (e) for (const [r] of RES) { const w = waysOf(e, r); if (w && m[r]) S.way[r] = Math.max(0, w.findIndex((x) => [...x.src].sort().join() === [...m[r]].sort().join())); }
    paint(); if (n.t) show([J.P[n.t]]); if (n.l != null) show([J.L[n.l], J.L[n.l2 == null ? n.l : n.l2]]);
  }
  const ACT = {
    zoom: () => { if (!V.fit) return whole(); const o = S.t || (S.id && town(S.id)); if (o) return near(J.P[o].x, J.P[o].y); const l = isLit(), a = [...[...l.t].map((i) => J.P[i]), ...[...l.l].map((i) => J.L[i])], own = Object.keys(v.tiles).filter((i) => v.tiles[i].p === room.me).map((i) => J.P[town(i)]), c = a.length && a.length < 9 ? a : own.length ? own : [{ x: 500, y: 640 }]; near(c.reduce((s, p) => s + p.x, 0) / c.length, c.reduce((s, p) => s + p.y, 0) / c.length); },
    close: () => clear(), list: openList, who: (b) => openWho(+b.dataset.i), mat: () => sheet('내 개인판', `<div class="mat">${matHtml(room.me)}</div>`),
    log: () => sheet('기록', `<ul class="ll">${v.log.slice().reverse().map((l) => `<li${l.s >= 0 ? ` style="--sc:${ctx.color(l.s)}"` : ''}>${names(l.t)}</li>`).join('')}</ul>`),
    market: () => sheet('석탄과 철 시장', `<div class="lds">${ladder(J.coal, v.coal.have, 'c', '석탄')}${ladder(J.iron, v.iron.have, 'i', '철')}</div><p class="wi">싼 칸부터 사고, 탄광과 제철소를 지으면 비싼 빈칸부터 채우면서 그 값을 받아요. 석탄은 상인 도시까지 길이 이어져야 사고팔 수 있어요.</p>`),
    act: (b) => { const a = b.dataset.i, l = L(); if (!l || busy) return; if (b.getAttribute('aria-disabled')) return ctx.toast((l.why && l.why[a]) || '지금은 할 수 없어요.'); const c = S.card; sel({ ...S0(), act: a, card: a === 'build' ? c : a === 'scout' ? null : c || cheap(v.hand) }); if (a === 'build' && c && !builds().length) { S.card = null; paint(); ctx.toast(`${cname(c)} 카드로는 지을 곳이 없어 다른 카드도 보여요.`); } if (a === 'sell' && S.id) pickSell(S.id); },
    card: (b) => { const i = +b.dataset.i, c = v.hand[i]; if (busy) return;
      if (S.act === 'scout') return sel({ drop: S.drop.includes(i) ? S.drop.filter((x) => x !== i) : S.drop.length < 3 ? [...S.drop, i] : S.drop });
      if (S.act === 'build') { if (S.card === c) return sel({ card: null }); const ok = S.t && v.legal.build.some((e) => e.t === S.t && e.cards.includes(c)); if (!v.legal.build.some((e) => e.cards.includes(c))) return ctx.toast(`${cname(c)} 카드로 지금 지을 수 있는 곳이 없어요.`); return sel({ card: c, ...(ok ? {} : { t: null, k: null, s: null }) }); }
      sel({ card: S.card === c && !S.act ? null : c, see: null, t: null }); },
    way: (b) => sel({ way: { ...S.way, [b.dataset.r]: +b.dataset.i } }), opt: (b) => sel({ k: b.dataset.i, s: +b.dataset.s, way: {} }), dev: (b) => { const k = b.dataset.i, l = L(), n = S.ks.filter((x) => x === k).length, two = [...S.ks, k], ok = two.length < 3 && l.develop.some((d) => [...d.ks].sort().join() === [...two].sort().join()); sel({ ks: ok ? two : n ? S.ks.filter((x) => x !== k) : l.develop.some((d) => d.ks.join() === k) ? [k] : S.ks, way: {} }); },
    sell1: (b) => { pickSell(b.dataset.i); show([J.P[town(b.dataset.i)]]); }, to: (b) => sel({ m: b.dataset.i, j: +b.dataset.j, way: {} }), raze1: (b) => { sel({ id: b.dataset.i }); show([J.P[town(b.dataset.i)]]); }, free1: (b) => sel({ k: b.dataset.i }), more: () => sel({ ...S0(), act: 'sell' }),
    go: (b, e) => { if (e.detail && performance.now() - Math.max(S.at, stepAt) < 350) return; const l = L(); if (!l) return; if (l.step === 'debt') return S.id && send({ a: 'raze', id: S.id }); if (l.step === 'bonus') return S.k && send({ a: 'free', k: S.k === '-' ? null : S.k }); const p = plan(); if (p) send(p.m); },
    end: (b, e) => { if (e.detail && performance.now() - stepAt < 600) return; send({ a: 'end' }); }, undo: () => send({ a: 'undo' }),   // 확인을 두 번 눌러도 차례가 넘어가지 않게
    hint: () => { if (asking || busy) return; const k = stepKey; asking = true; paint(); ctx.hint().then((m) => { asking = false; if (!dead && v && mine() && stepKey === k) take(m); }, () => { asking = false; }).then(() => { if (!dead) paint(); }); },
    retry: () => boot(), reload: () => location.reload(),
  };
  for (const t of ['pointerdown', 'click']) root.addEventListener(t, (e) => { if (e.target.closest(':is(.rb,.mapb)>.dz')) { lift = stepKey; paint(); } }, true);
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && root.contains(b) && !b.disabled && (v && J || b.dataset.a === 'retry')) ACT[b.dataset.a](b, e); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && v && J) clear(); });

  /* ── 연출 ── */
  function rise(x, y, t, c = '') { const f = $('.fl'); if (!f) return; const e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('class', c); e.style.fontSize = 15 / V.k + 'px'; e.textContent = t; f.append(e); e.onanimationend = () => e.remove(); setTimeout(() => e.remove(), 1600); }
  function ring(x, y, w, h) { const f = $('.fl'), e = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); for (const [k, q] of Object.entries({ x, y, width: w, height: h, rx: 10 })) e.setAttribute(k, q); f.append(e); e.onanimationend = () => e.remove(); setTimeout(() => e.remove(), 1200); }
  function show1(e) {
    const at = (id) => { const [t, i] = id.split('.'); return J.P[t].cell[+i]; };
    if (e.k === 'build' || e.k === 'link' || e.k === 'develop') ctx.sfx('chip'); else if (e.k === 'sell' || e.k === 'stock' || e.k === 'loan' || e.k === 'raze') ctx.sfx('coin'); else if (e.k === 'card') ctx.sfx('card'); else if (e.k === 'era' || e.k === 'over') ctx.sfx('boom');
    if (ctx.reduced) return;
    if (e.k === 'build') { const [x, y] = at(e.id); ring(x, y, Z, Z); } else if (e.k === 'link') ring(J.L[e.l].x - 28, J.L[e.l].y - 22, 56, 44);
    else if (e.k === 'flip') { const [x, y] = at(e.id), t = v.tiles[e.id]; ring(x, y, Z, Z); if (t) rise(x + 25, y - 4, `소득 +${J.tiles[t.k][t.lv].inc}칸`); } else if (e.k === 'stock') { const [x, y] = at(e.id); rise(x + 25, y + 80, `+${e.got}파운드`, 'gold'); }
    else if (e.k === 'sell') { const [x, y] = J.K[e.m].cell[e.j]; ring(x, y, Z, Z); } else if (e.k === 'bonus') rise(J.K[e.m].x, J.K[e.m].y + 90, BON[e.kind](e.v), 'gold');
  }

  const say = (t, a, b) => { mv.innerHTML = `<div class="ld"><p>${t}</p>${a ? `<button type="button" class="btn" data-a="${a}">${b}</button>` : ''}</div>`; };
  function boot() { say('지도를 불러오고 있어요…'); load().then((j) => { if (dead) return; J = j; seen.delete('.dy'); mv.innerHTML = `<svg class="map" aria-hidden="true"><g class="wd">${ground()}<g class="dy"></g><g class="lb"></g><g class="fl"></g></g></svg>`; V.w = mv.clientWidth; V.h = mv.clientHeight; paint(); }, () => { if (!dead) say('지도를 불러오지 못했어요.', 'retry', '다시 불러오기'); }); }
  boot();
  return {
    update(nv, nr) {
      const o = v; v = nv; room = nr;
      if (o && nv.tn !== o.tn && nr.me >= 0 && o.turn === nr.me) { chg.t = {}; chg.l = {}; }   // 내 차례가 끝나면 그때부터 바뀐 곳에 표시
      if (o && o.era === nv.era) { for (const i in nv.tiles) if (nv.tiles[i].p !== nr.me && (!o.tiles[i] || o.tiles[i].p !== nv.tiles[i].p || o.tiles[i].lv !== nv.tiles[i].lv)) chg.t[i] = 1; for (const i in nv.links) if (nv.links[i] !== nr.me && o.links[i] === undefined) chg.l[i] = 1; } else if (o) { chg.t = {}; chg.l = {}; }
      for (const i in chg.t) if (!nv.tiles[i]) delete chg.t[i]; for (const i in chg.l) if (nv.links[i] === undefined) delete chg.l[i];
      const top1 = v.ev.length ? v.ev[v.ev.length - 1].n : 0, fresh = evN >= 0 && !v.ev.some((e) => e.k === 'undo') ? v.ev.filter((e) => e.n > evN) : []; evN = Math.max(evN, top1); paint(); if (J) fresh.slice(0, 14).forEach(show1);
      if (o && v.era && !o.era && J && !V.fit) whole();
    },
    destroy() { dead = true; clearTimeout(tm); cancelAnimationFrame(raf); cancelAnimationFrame(anim); ro.disconnect(); if (close) close(); root.innerHTML = ''; }
  };
}

const rules = () => `<h3>목표</h3><p>운하 시대와 철길 시대, 두 시대에 걸쳐 도시에 산업을 짓고 길을 이어요. <b>뒤집힌 산업 타일</b>과 <b>내 길</b>이 점수가 돼요.</p>
<h3>차례</h3><p>카드 한 장을 내고 행동 하나, 이것을 두 번 해요. 맨 첫 라운드만 한 번이에요. 끝나면 8장까지 다시 뽑아요.</p>
<ul><li><b>짓기</b> <b>도시 카드</b>는 적힌 도시에 지어요. 내 길이 안 닿아도 돼요. <b>산업 카드</b>는 내 산업이나 길이 닿은 도시에만 지어요(판에 내 것이 하나도 없으면 어디나). 낮은 단계부터 짓고, 운하 시대에는 한 도시에 한 채만 돼요.</li><li><b>길</b> 운하는 3파운드, 철길은 5파운드와 석탄 1개예요. 철길 두 줄을 한꺼번에 놓으면 15파운드 + 석탄 2개 + 양조장 맥주 1개예요.</li><li><b>개량</b> 철 1개마다 개인판에서 가장 낮은 타일 한 장을 치워요. 두 장까지예요.</li><li><b>팔기</b> 물건을 받는 상인까지 길이 이어져 있고 맥주가 있으면 타일을 뒤집어요. 카드 한 장으로 몇 채든 팔아요.</li><li><b>대출</b> 30파운드를 받고 소득이 3단계 내려가요.</li><li><b>만능</b> 카드 3장을 내고 '아무 도시'와 '아무 산업' 카드를 받아요.</li></ul>
<h3>석탄 · 철 · 맥주</h3><ul><li><b>석탄</b>은 운하나 철길로 이어져 있어야 써요. 누구의 길이든 괜찮고, 가장 가까운 탄광부터 가져와요. 이어진 탄광이 없으면 상인 도시까지 이어졌을 때 시장에서 사요.</li><li><b>철</b>은 이어지지 않아도 돼요. 아무 제철소에서나 쓰고, 다 떨어지면 시장에서 사요.</li><li><b>맥주</b>는 내 양조장이면 어디서든, 남의 양조장은 이어져 있어야 써요. 상인의 맥주를 쓰면 덤이 있어요.</li><li>탄광 · 제철소 · 양조장은 자원이 다 떨어지면 뒤집혀요. 남이 써 줘도 내 소득이 올라요.</li></ul>
<h3>라운드 끝</h3><p>돈을 적게 쓴 사람이 다음 라운드에 먼저 해요. 소득 단계만큼 돈을 받고, 마이너스면 내요. 모자라면 지은 산업을 반값에 팔아야 해요.</p>
<h3>시대 끝</h3><p>내 길마다 양쪽 도시의 뒤집힌 타일에 적힌 길 점수를 더하고(상인 도시는 2점), 뒤집힌 타일 점수를 받아요. 운하 시대가 끝나면 운하와 1단계 타일은 치우고, 2단계부터는 남아서 한 번 더 점수가 돼요.</p>
<h3>같은 점수</h3><p>소득 단계가 높은 사람, 그다음은 돈이 많은 사람이 이겨요. '운하 시대만' 판은 남은 돈 4파운드마다 1점(15점까지), 소득 단계만큼, 뒤집힌 2단계 이상 타일 점수를 한 번 더 받아요.</p>
<h3>화면 쓰는 법</h3><p>내 차례에는 지금 볼 곳만 또렷하고 나머지는 옅어요. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷해져요.</p>`;
export default { mount, rules, fit: true };
