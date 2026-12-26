// 국립공원 한 바퀴 — 화면. 규칙은 서버가 알려 주는 view.legal 만 따라 그려요 (모양은 parks.css)
const K = ['f', 'm', 's', 'w', 'a'], KN = { f: '숲', m: '산', s: '햇빛', w: '물', a: '야생동물' };
const count = (list) => [...list].reduce((b, k) => { b[k] = (b[k] || 0) + 1; return b; }, {});
const sum = (b) => K.reduce((x, k) => x + (b[k] || 0), 0);
const say = (b) => K.filter((k) => b[k]).map((k) => KN[k] + ' ' + b[k] + '개').join(', ') || '없음';

/* ---------- 그림 1: 토큰 · 표식 (24칸). 색은 parks.css 의 .t-* ---------- */
const P = {
  f: '<path d="M12 1.5l5 6.2h-2.4l3.9 5h-2.7l4.2 5.6h-6.4v4.2h-3.2v-4.2H4l4.2-5.6H5.5l3.9-5H7z"/>',
  m: '<path d="M1 20.5L8.6 5.2l4.3 7.4 3-4.6L23 20.5z"/>',
  s: '<path d="M12 1l2.7 4.5 5.1-1.3-1.3 5.1L23 12l-4.5 2.7 1.3 5.1-5.1-1.3L12 23l-2.7-4.5-5.1 1.3 1.3-5.1L1 12l4.5-2.7-1.3-5.1 5.1 1.3z"/>',
  w: '<path d="M12 1.5c4.3 5.3 7.2 9 7.2 13.2a7.2 7.2 0 0 1-14.4 0C4.8 10.5 7.7 6.8 12 1.5z"/>',
  a: '<path d="M1.2 13.3c.2-1 1.5-1.6 2.3-2.7.3-1.7 1.1-2.7 2.2-2.9l.5-1.6 1.7 1.1c1.9-.3 3.3-1.9 6.3-1.9 4.7 0 8.3 2.7 8.6 7.5l-.6 6.7h-3.9l.2-2.3-1.3-1.5c-1.9.8-4.2.8-6 .4l.4 3.4H7.7l-.9-4.6c-1.7.2-4.4.3-5.6-1.6z"/>',
  can: '<path class="c1" d="M9 1.5h6v3.2H9z"/><circle class="c1" cx="12" cy="13.5" r="9"/><path class="c2" d="M12 7.3c2.7 3.3 4.3 5.4 4.3 7.8a4.3 4.3 0 0 1-8.6 0c0-2.4 1.6-4.5 4.3-7.8z"/>',
  cam: '<path d="M8.5 4.5h7L17 7.3h3.5A1.8 1.8 0 0 1 22.3 9v9.2a1.8 1.8 0 0 1-1.8 1.8h-17a1.8 1.8 0 0 1-1.8-1.8V9a1.8 1.8 0 0 1 1.8-1.7H7z"/><circle class="hol" cx="12" cy="13.2" r="4"/>',
  lit: '<path class="fl1" d="M12.6 1.5c.6 4.2 6 6 6 11.7a6.6 6.6 0 0 1-13.2 0c0-2.7 1.3-4.2 2.6-5.3.2 1.7.7 2.5 1.6 2.9 0-3.9.9-6.9 3-9.3z"/><path class="fl2" d="M12.2 9.5c.3 2 2.6 2.7 2.6 5a2.8 2.8 0 0 1-5.6 0c0-2 2-2.7 3-5z"/><path class="log" d="M4 21.5l16-3M4 18.5l16 3"/>',
  out: '<path class="smk" d="M9 15c-3-3 3-4.5 0-8M14.5 15c-3-3.5 3.5-6 0-11"/><path class="log" d="M4 21.5l16-3M4 18.5l16 3"/>',
  first: '<path d="M12 2.5L23 21H1z"/>', swap: '<path class="ln" d="M4 8h14l-4-4M20 16H6l4 4"/>', bag: '<path d="M8.3 4.8a3.7 3.7 0 0 1 7.4 0c2.5 1 3.5 3 3.5 6v9.4a1.8 1.8 0 0 1-1.8 1.8H6.6a1.8 1.8 0 0 1-1.8-1.8v-9.4c0-3 1-5 3.5-6z"/><path class="hol" d="M8 13.5h8v5H8zM10.3 5a1.7 1.7 0 0 1 3.4 0z"/>',
  park: '<path d="M2 4h20v16H2z"/><path class="hol" d="M4 17.8l5-8 3.3 4.7 2.2-3 5.5 6.3z"/>', rsv: '<path d="M5 2h14v20l-7-5-7 5z"/>', hik: '<circle cx="12" cy="5" r="3.7"/><path d="M5 22c0-7 1.5-11.5 7-11.5S19 15 19 22z"/>',
  go: '<path class="ln" d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>', log: '<path class="ln" d="M5 6h14M5 12h14M5 18h9"/>', ok: '<path class="ln" d="M4.5 12.5l5 5 10-11"/>', goal: '<path d="M12 1.5l3.2 6.8 7.3.9-5.4 5.1 1.4 7.3-6.5-3.6-6.5 3.6 1.4-7.3L1.5 9.2l7.3-.9z"/>'
};
const ic = (k, cls = '') => '<svg class="ic t-' + k + ' ' + cls + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[k] || '') + '</svg>';
const any = (n) => '<b class="any">' + n + '</b>', bagIc = (b, cls) => K.flatMap((k) => Array(b[k] || 0).fill(ic(k, cls))).join('');

/* ---------- 그림 2: 장비 (32칸) ---------- */
const G = {
  scope: '<path class="d" d="M5 10h8v4h6v-4h8l3 13a4.5 4.5 0 0 1-9 1.5V19h-10v5.5A4.5 4.5 0 0 1 2 23z"/><path class="l" d="M6 6h6v4H6zM20 6h6v4h-6z"/><circle class="l" cx="6.5" cy="23" r="2.3"/><circle class="l" cx="25.5" cy="23" r="2.3"/>',
  lens: '<path class="d" d="M2 11h5l2-3h6l2 3h2v14H2z"/><path class="l" d="M17 12h13v12H17z"/><path class="d" d="M21 12h2v12h-2zM27 11h3v14h-3z"/><circle class="l" cx="7" cy="15" r="1.8"/>',
  bottle: '<path class="d" d="M11 2h10v6H11z"/><path class="l" d="M9 8h14v20a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z"/><path class="d" d="M9 13h14v3H9zM9 23h14v3H9z"/>',
  sunscreen: '<path class="d" d="M12 2h8v6h-8z"/><path class="l" d="M9 8h14l2 21H7z"/><circle class="fl1" cx="16" cy="18.5" r="4"/><path class="s" d="M16 11.5v1.5M16 24v1.5M9.5 18.5H11M21 18.5h1.5"/>',
  poncho: '<path class="l" d="M16 3c4 0 5 3 5 6l8 14-5 3v3H8v-3l-5-3L11 9c0-3 1-6 5-6z"/><path class="d" d="M13 8a3 3 0 0 1 6 0c0 3-1.5 4-3 4s-3-1-3-4zM15 14h2v15h-2z"/>',
  boots: '<path class="l" d="M9 3h10v11l9 5c2 1 2 3 2 5H9z"/><path class="d" d="M8 24h22v4H8zM9 6h7v2H9zM9 10h7v2H9zM9 14h9v2H9z"/>',
  journal: '<path class="d" d="M6 3h18a3 3 0 0 1 3 3v23H9a3 3 0 0 1-3-3z"/><path class="l" d="M10 6h14v19H10z"/><path class="d" d="M12 9.5h10v2H12zM12 14h10v2H12zM12 18.5h6v2h-6z"/>',
  torch: '<path class="fl1" d="M15 12L28 2l2 16z"/><path class="d" d="M10 11l8-2 3 11-8 1z"/><path class="l" d="M3 17l8-4 3 7-8 6z"/>',
  compass: '<circle class="d" cx="16" cy="17" r="13"/><circle class="l" cx="16" cy="17" r="9.5"/><path class="d" d="M13 1h6v4h-6z"/><path class="fl1" d="M22 11l-4 8-4-4z"/><path class="d" d="M10 23l4-8 4 4z"/>',
  bag: '<path class="l" d="M7 6h18a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H7z"/><circle class="d" cx="8.5" cy="17" r="7.5"/><circle class="l" cx="8.5" cy="17" r="4"/><path class="d" d="M17 6h3v22h-3zM24 6h2v22h-2z"/>',
  pass: '<path class="l" d="M2 8h28v5a3 3 0 0 0 0 6v5H2v-5a3 3 0 0 0 0-6z"/><path class="d" d="M8 21l5-9 3 5 2-3 5 7z"/>',
  tent: '<path class="l" d="M16 5l14 22H2z"/><path class="d" d="M16 12l7 15H9z"/><path class="s" d="M16 5l3-3M16 5l-3-3"/>',
  filter: '<path class="l" d="M7 8h18v16H7z"/><path class="d" d="M5 4h22v5H5zM9 13h14v2H9zM9 18h14v2H9zM13 24h6v3h-6z"/><path class="t-w" d="M16 26.5c1.5 2 2 2.7 2 3.5a2 2 0 0 1-4 0c0-.8.5-1.5 2-3.5z"/>',
  map: '<path class="l" d="M3 7l8-3 10 3 8-3v21l-8 3-10-3-8 3z"/><path class="d" d="M11 4l1 0v21h-1zM20.5 7h1v21h-1z"/><path class="rt" d="M6 20c3-6 8 2 12-5l6-4"/><circle class="fl1" cx="25" cy="11" r="2.4"/>',
};
const NEAR = { forest: ['숲', 'f'], mountain: ['산', 'm'], sun2: ['계곡', 'ss'], water2: ['바다', 'ww'] }, icons = (x) => [...x].map((k) => ic(k)).join('');
const gearFx = (c) => { const f = c.fx, a = NEAR[f.at], t = icons; return { disc: () => '공원 ' + t(f.c) + ' 덜 내요', sub: () => '공원 ' + t(f.x) + ' 대신 ' + t(f.c), alt: () => a[0] + ': ' + t(a[1]) + ' 대신 ' + t(f.get), lens: () => a[0] + ': ' + ic('cam') + '도 찍어요', bottle: () => a[0] + ': ' + ic('can') + ' 1개 채워요', gear: () => '장비 ' + ic('s') + ' 덜 내요', pass: () => '방문하면 ' + ic('park') + ' 1곳 더', tent: () => ic('lit') + ' 끄고 장소 한 번 더' }[f.k]() + (c.now ? ' <em>⚡' + ic({ lens: 'cam', bottle: 'can' }[c.kind]) + '</em>' : ''); };
const gearPic = (k) => '<svg class="gi" viewBox="0 0 32 32" aria-hidden="true">' + G[k] + '</svg>';

/* ---------- 그림 3: 풍경 포스터 (100 x 130). 색 묶음 하나 + 모양 하나, seed 로 늘 같은 그림 ---------- */
//            하늘     하늘아래   해       먼 산     중간      가까이    가장 앞   물        바위     바위그늘   눈
const PAL = [['#8CC5D6', '#D8EBDD', '#FFF1B8', '#7FA6B4', '#4F8580', '#3C6E4A', '#1F4238', '#3E9BB0', '#C98F60', '#96613F', '#FFFDF3'],
  ['#EE9A54', '#FAD79A', '#FFF3C0', '#C4737A', '#8F4C66', '#5C3552', '#321F42', '#D97B62', '#D56F3F', '#9A412F', '#FFE9CC'],
  ['#B4D3A6', '#EAF0CB', '#FFFADB', '#8DB38E', '#548C64', '#316A4A', '#173F31', '#55AAA0', '#ADA585', '#78735A', '#F7FBEA'],
  ['#5FA9B8', '#CBE7E4', '#FFFFFF', '#8DBBCA', '#4C8CA0', '#2B677A', '#123D4D', '#2B8899', '#94A5AE', '#637782', '#FFFFFF'],
  ['#F2CF8E', '#FCEFD0', '#EE8748', '#DDA86E', '#C4814C', '#8F5538', '#573226', '#6FB0AC', '#D48D57', '#A15A38', '#FFF6E2'],
  ['#272B5A', '#64549A', '#F8EDC4', '#6D62A6', '#4B4588', '#2D2F66', '#15183A', '#3F74A8', '#9274AE', '#5F4A89', '#E6E3FA']];
const memo = new Map();
function scene(type, palette, seed) {
  const id = type + palette + '.' + seed; if (memo.has(id)) return memo.get(id);
  const [sky, low, sun, far, mid, near, dark, wat, rock, shade, snow] = PAL[palette]; let x = seed * 7919 + 13;
  const r = (a, b) => { x = (x * 48271) % 2147483647; return Math.round(a + (x / 2147483647) * (b - a)); }, p = (c, d) => '<path fill="' + c + '" d="' + d + '"/>', poly = (c, ...q) => p(c, 'M' + q.join(' ') + 'z');
  const box = (c, y, h = 130 - y) => p(c, 'M0 ' + y + 'h100v' + h + 'H0z'), ln = (c, w, d) => '<path fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" d="' + d + '"/>', disc = (c, cx, cy, q) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + q + '" fill="' + c + '"/>';
  const hill = (c, y, a) => p(c, 'M0 ' + (y + a) + 'C20 ' + (y - a) + ' 38 ' + (y - a / 2) + ' 54 ' + (y + a / 2) + 'S86 ' + (y + a) + ' 100 ' + (y - a / 2) + 'V130H0z');
  const ridge = (c, y, a) => { let d = 'M0 130V' + y; for (let i = 0; i < 100; i += 14) d += 'L' + (i + 7) + ' ' + (y - r(a / 2, a)) + 'L' + (i + 14) + ' ' + (y - r(0, a / 3)); return p(c, d + 'V130z'); };
  const peak = (cx, y, w, b, a = far, c = mid) => poly(a, cx - w, b, cx, y, cx + w, b) + poly(c, cx, y, cx + w, b, cx + w * .12, b, cx - w * .1, (y + b) / 2, cx + w * .08, y + (b - y) * .28) + poly(snow, cx - w * .28, y + (b - y) * .28, cx, y, cx + w * .26, y + (b - y) * .26, cx + w * .12, y + (b - y) * .22, cx, y + (b - y) * .36, cx - w * .13, y + (b - y) * .23);
  const pine = (c, cx, b, h) => poly(c, cx, b - h, cx + h * .16, b - h * .62, cx + h * .09, b - h * .62, cx + h * .24, b - h * .3, cx + h * .12, b - h * .3, cx + h * .31, b, cx - h * .31, b, cx - h * .12, b - h * .3, cx - h * .24, b - h * .3, cx - h * .09, b - h * .62, cx - h * .16, b - h * .62);
  const pines = (c, y, h, n = 7) => Array.from({ length: n + 1 }, (_, i) => pine(c, i * 100 / n + r(-3, 3), y + r(-2, 3), r(h * .75, h))).join('') + box(c, y), wave = (y, n = 3) => Array.from({ length: n }, (_, i) => ln(snow, 1.2, 'M' + r(6, 70) + ' ' + (y + i * 8) + 'h' + r(10, 24))).join('');
  const cloud = (cx, y) => '<g fill="' + snow + '" opacity=".75"><rect x="' + (cx - 16) + '" y="' + y + '" width="34" height="5" rx="2.5"/><rect x="' + (cx - 8) + '" y="' + (y - 5) + '" width="20" height="6" rx="3"/></g>', cx = r(24, 76), sx = r(20, 80);
  const stripes = (d, y0, y1, c, n = 5) => '<clipPath id="c' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#c' + id + ')">' + Array.from({ length: n }, (_, i) => p(c, 'M0 ' + (y0 + (i + .5) * (y1 - y0) / n) + 'h100v' + (y1 - y0) / n / 2.4 + 'H0z')).join('') + '</g>', slab = (c, d, y0, y1, n) => p(c, d) + stripes(d, y0, y1, shade, n);
  const cactus = (c, q, b, h) => ln(c, h * .16, 'M' + q + ' ' + b + 'v-' + h) + ln(c, h * .11, 'M' + q + ' ' + (b - h * .4) + 'h-' + h * .24 + 'v-' + h * .28 + 'M' + q + ' ' + (b - h * .28) + 'h' + h * .24 + 'v-' + h * .34);
  const S = {
    alpine: () => peak(r(16, 26), r(48, 56), 36, 104) + peak(r(76, 86), r(44, 54), 36, 104) + peak(r(44, 56), r(20, 28), 44, 108, mid, near) + hill(near, 98, 6) + pines(dark, 116, 26),
    glacier: () => peak(18, r(26, 34), 40, 110, mid, near) + peak(84, r(22, 32), 42, 110, mid, near) + poly(snow, 44, 40, 56, 40, 60, 62, 76, 88, 80, 104, 20, 104, 28, 86, 42, 62) + poly(low, 50, 44, 55, 64, 50, 104, 40, 104, 46, 66) + ln(far, 1.5, 'M34 86l-4 18M58 70l8 34M48 84v20') + box(wat, 103) + poly(snow, r(8, 14), 114, 22, 105, 32, 115) + poly(snow, 62, 118, 72, 108, 84, 119) + wave(110, 2),
    volcano: () => '<g fill="' + low + '">' + disc(low, 50, 30, 10) + disc(low, 59, 21, 12) + disc(low, 73, 13, 13) + '</g>' + poly(mid, 2, 108, 41, 42, 59, 42, 98, 108) + poly(near, 59, 42, 98, 108, 56, 108, 50, 74, 54, 54) + poly('#F0532D', 42, 42, 58, 42, 55, 52, 57, 66, 51, 60, 49, 78, 46, 58, 43, 52) + hill(near, 100, 5) + pines(dark, 118, 18, 9),
    canyon: () => slab(rock, 'M0 130V' + r(34, 40) + 'h26l3 14 9 4 2 22 8 10v46z', 36, 124, 7) + slab(shade, 'M100 130V' + r(26, 34) + 'H78l-4 18-10 4-2 26-8 12v36z', 30, 126, 1) + poly(rock, 100, 60, 84, 60, 82, 76, 74, 80, 72, 130, 100, 130) + poly(wat, 48, 92, 54, 92, 62, 110, 78, 130, 30, 130, 46, 110) + wave(116, 1) + pine(dark, 12, 130, 24) + pine(dark, 90, 130, 20),
    arch: () => poly(far, 0, 92, 20, 84, 30, 92, 70, 92, 84, 82, 100, 90, 100, 130, 0, 130) + slab(rock, 'M6 112C8 70 20 34 50 32s42 34 44 80H74C74 82 68 58 50 58S28 82 28 112z', 34, 112, 6) + hill(shade, 108, 4) + hill(dark, 119, 4) + cactus(dark, 82, 118, 12),
    cliff: () => ridge(far, 64, 16) + slab(rock, 'M0 130V44l20-14 34 4 20-6 26 14v88z', 34, 100, 6) + poly(shade, 10, 88, 22, 68, 78, 66, 92, 88) + '<g fill="' + low + '">' + [20, 34, 50, 66].map((q, i) => '<rect x="' + q + '" y="' + (76 - i % 2 * 3) + '" width="11" height="' + (12 + i % 2 * 3) + '"/>').join('') + '</g><g fill="' + dark + '">' + [24, 38, 54, 70].map((q) => '<rect x="' + q + '" y="79" width="3" height="5"/>').join('') + '</g>' + pines(dark, 112, 20, 6),
    badlands: () => ridge(far, 70, 14) + slab(rock, 'M-4 130L14 58l9 10 9-26 12 24 8-12 10 22 12-30 12 24 9-8 16 68z', 44, 126, 9) + hill(near, 116, 4) + hill(dark, 124, 3),
    desert: () => poly(shade, 0, 96, 0, 66, 22, 66, 27, 96) + poly(rock, 66, 98, 70, 58, 96, 58, 100, 70, 100, 98) + hill(far, 88, 4) + hill(mid, 100, 5) + cactus(dark, r(34, 46), 122, r(58, 66)) + cactus(near, 82, 112, 28) + cactus(near, 12, 114, 22) + hill(near, 118, 4),
    dunes: () => ridge(mid, 62, 22) + p(far, 'M0 84C24 60 40 60 56 74s30 12 44 0v56H0z') + p(mid, 'M56 74C48 92 70 108 100 112V74C86 86 70 86 56 74z') + p(rock, 'M0 104C26 78 52 92 66 104s24 10 34 2v24H0z') + p(shade, 'M0 104C26 78 34 100 28 130H0z') + ln(dark, 1.3, 'M44 100l3 5 3 6 1 8') + pine(dark, 88, 128, 14),
    geyser: () => ridge(far, 78, 16) + pines(mid, 88, 18, 9) + '<g>' + [[50, 24, 14], [38, 34, 10], [63, 36, 11], [46, 48, 10], [56, 54, 9]].map((q) => disc(snow, ...q)).join('') + '</g>' + poly(snow, 45, 104, 43, 50, 58, 50, 55, 104) + poly(low, 51, 104, 53, 50, 58, 50, 55, 104) + hill(rock, 104, 3) + '<ellipse cx="50" cy="114" rx="34" ry="8" fill="' + wat + '"/><ellipse cx="50" cy="114" rx="34" ry="8" fill="none" stroke="#FCC03F" stroke-width="3"/>' + hill(near, 124, 2),
    forest: () => ridge(far, 58, 18) + pines(mid, 84, 36, 6) + pines(near, 104, 42, 5) + pines(dark, 124, 34, 4),
    redwood: () => box(mid, 0) + poly(low, 34, 0, 62, 0, 78, 130, 14, 130) + pines(mid, 104, 30, 6) + [[-6, 24], [28, 17], [64, 26], [96, 16]].map(([q, w], i) => poly(i % 2 ? shade : near, q, 0, q + w, 0, q + w + 7, 130, q - 7, 130) + ln(dark, 1.3, 'M' + (q + w * .35) + ' 6L' + (q + w * .3) + ' 96M' + (q + w * .68) + ' 26L' + (q + w * .74) + ' 118')).join('') + hill(dark, 118, 4) + ln(low, 2, 'M46 116v-7') + disc(low, 46, 105, 2.2),
    ridge: () => ridge(far, 58, 12) + hill(mid, 66, 8) + hill(near, 82, 9) + p(rock, 'M0 104c16-10 30-12 46-5s36 4 54-6v37H0z') + pines(dark, 118, 28, 5),
    valley: () => peak(50, 44, 30, 100) + poly(mid, 0, 108, 0, 18, 18, 14, 34, 34, 36, 108) + poly(near, 18, 14, 34, 34, 36, 108, 22, 108) + poly(near, 100, 108, 100, 24, 78, 28, 66, 56, 62, 108) + poly(snow, 24, 42, 29, 42, 31, 106, 23, 106) + hill(near, 100, 4) + p(wat, 'M24 104h10c14 6 30 8 26 14s-10 6-6 12H22c2-8 20-8 18-12s-14-8-16-14z') + pine(dark, 82, 126, 34) + pine(dark, 95, 130, 26) + pine(dark, 8, 130, 26),
    lake: () => peak(24, 40, 34, 82) + peak(74, 34, 36, 82, mid, near) + pines(near, 84, 14, 11) + '<ellipse cx="50" cy="106" rx="64" ry="24" fill="' + wat + '"/>' + poly(mid, 48, 98, 60, 84, 72, 98) + pine(dark, 58, 90, 12) + pine(dark, 65, 92, 9) + wave(102, 3) + pine(dark, 6, 130, 42) + pine(dark, 96, 130, 36),
    swamp: () => pines(far, 72, 28, 8) + box(wat, 82) + [[20, 9], [50, 7], [80, 10]].map(([q, w], i) => p(i === 1 ? mid : dark, 'M' + (q - w * .4) + ' 0h' + w * .8 + 'L' + (q + w * .5) + ' 84q2 14 ' + w + ' 20h-' + w * 3 + 'q' + w * .9 + '-6 ' + w * .9 + '-20z') + ln(near, 3, 'M' + (q - 14) + ' ' + (14 + i * 6) + 'q14-8 28 0')).join('') + [6, 34, 38, 64, 68, 94].map((q) => ln(near, 1.8, 'M' + q + ' 128v-' + r(14, 24))).join('') + wave(110, 2),
    coast: () => box(wat, 66) + p(low, 'M0 74h100v3H0z') + poly(mid, 100, 62, 76, 58, 66, 68, 100, 74) + p(rock, 'M0 130V60l16-6 12 10 6 16 14 8 2 14 18 10 6 18z') + p(shade, 'M16 54l12 10 6 16 14 8 2 14 18 10 6 18H48c2-20-18-22-20-40z') + pine(dark, 8, 64, 30) + pine(dark, 19, 62, 24) + wave(92, 1) + ln(snow, 2, 'M54 100q8 4 14 0t14 2') + ln(snow, 2, 'M74 118q8 4 14 0t14 2'),
    reef: () => p(rock, 'M56 40c8-9 26-9 34 0z') + ln(dark, 2, 'M72 34q1-8 5-13') + p(dark, 'M77 21q-9-4-12 3 7-3 12-3 0-7-8-9 7 2 8 9 6-5 12-1-7-1-12 1 5 2 6 8-4-6-6-8z') + box(wat, 40) + box(mid, 76) + ln(snow, 1.5, 'M0 43q12-5 25 0t25 0 25 0 25 0') + [[34, 64, '#FCC03F'], [66, 74, '#F0532D'], [44, 88, snow]].map(([a, b, c]) => '<ellipse cx="' + a + '" cy="' + b + '" rx="7" ry="4" fill="' + c + '"/>' + poly(c, a + 5, b, a + 12, b - 4, a + 12, b + 4)).join('') + p('#E0705C', 'M10 122q-6-18 2-28 1 10 4 12 0-10 6-14-2 12 0 16 6-4 6-10 4 12-4 24z') + p('#F0A24A', 'M70 124q-2-22 6-26-1 10 3 12 2-8 8-8-4 10 0 22z') + hill(low, 118, 3),
    cave: () => box(dark, 0) + p(near, 'M8 130C6 60 22 22 52 20s44 40 40 110z') + p(mid, 'M20 130C20 74 32 40 52 38s32 36 28 92z') + p(sun, 'M36 130c0-34 6-54 16-55s16 24 14 55z') + [[14, 48], [28, 34], [40, 24], [58, 30], [72, 40], [86, 52]].map(([q, h]) => poly(rock, q - 5, 0, q + 5, 0, q, h)).join('') + [[18, 34], [30, 20], [74, 28], [86, 40]].map(([q, h]) => poly(shade, q - 6, 130, q + 6, 130, q, 130 - h)).join('') + p(wat, 'M38 122h30v8H34z'),
    gateway: () => ridge(far, 78, 8) + '<g fill="' + mid + '">' + [[4, 74, 9], [15, 66, 8], [26, 78, 10], [62, 72, 9], [73, 62, 8], [84, 76, 12]].map(([a, b, w]) => '<rect x="' + a + '" y="' + b + '" width="' + w + '" height="40"/>').join('') + '</g>' + p(snow, 'M14 112C18 48 34 20 50 20s32 28 36 92h-7C75 56 62 26 50 26S25 56 21 112z') + p(shade, 'M50 20c16 0 32 28 36 92h-4C78 54 64 23 50 23z') + hill(near, 106, 4) + pines(dark, 120, 14, 10),
    // 트레일 장소 그림
    sunny: () => disc(sun, 50, 44, 22) + ln(sun, 4, 'M50 8v8M50 72v8M14 44h8M78 44h8M25 19l5 5M75 19l-5 5M25 69l5-5M75 69l-5-5') + hill(far, 86, 6) + hill(mid, 98, 6) + hill(near, 112, 4),
    river: () => ridge(far, 56, 18) + hill(near, 74, 5) + p(wat, 'M46 72h10c16 8-14 14 0 24s34 14 30 34H18c4-18 22-20 20-32s-2-20 8-26z') + wave(104, 3) + pine(dark, 14, 104, 34) + pine(dark, 88, 98, 30),
    wild: () => ridge(far, 58, 20) + pines(mid, 82, 26, 7) + hill(near, 88, 4) + '<g transform="translate(14 44) scale(3)" fill="' + dark + '">' + P.a + '</g>' + hill(dark, 112, 4),
    sea: () => box(wat, 40) + hill(mid, 44, 5).replace('V130H0z', 'V52H0z') + p(near, 'M100 34C78 34 66 44 58 54h42z') + ln(snow, 2, 'M10 72q8 4 16 0t16 2M54 88q8 4 16 0t16 2M14 104q8 4 16 0t16 2') + [[26, 92, 1], [70, 70, .6]].map(([a, b, q]) => poly(snow, a, b - 34 * q, a, b, a - 15 * q, b) + poly(sun, a + 2, b - 28 * q, a + 2, b, a + 13 * q, b) + p(shade, 'M' + (a - 16 * q) + ' ' + (b + 2) + 'h' + 32 * q + 'l-' + 5 * q + ' ' + 6 * q + 'h-' + 22 * q + 'z')).join('') + p(dark, 'M100 130V104c-14 2-24 12-28 26z'),
    vista: () => ridge(far, 52, 16) + hill(mid, 62, 6) + p(rock, 'M0 78C24 62 48 74 62 84s26 6 38-2v48H0z') + p(low, 'M0 92C26 80 44 92 58 100s28 6 42 0v30H0z') + hill(near, 112, 5) + ln(snow, 2.5, 'M58 130c-2-14 14-16 8-28s-12-10-8-20'),
    falls: () => box(near, 0) + p(dark, 'M0 0h26v130H0zM76 0h24v130H76z') + p(snow, 'M26 14h50l4 84H22z') + ln(low, 3, 'M34 16v80M46 16l-1 82M58 16l2 82M69 16l3 78') + ln(wat, 2, 'M40 24v60M52 30v64M64 22v66') + '<ellipse cx="50" cy="108" rx="46" ry="16" fill="' + wat + '"/>' + ln(snow, 3, 'M18 102q8-6 16 0t16 0 16 0 16 0') + pine(dark, 8, 130, 40) + pine(dark, 93, 130, 34) + p('#C8552E', 'M0 0h20c-2 12-10 16-20 16zM100 0H82c2 14 10 20 18 20z'),
    barn: () => peak(22, 30, 34, 78) + peak(80, 26, 36, 78, mid, near) + box(snow, 78) + p('#8E2F22', 'M26 60h46v34H26z') + p('#6E2219', 'M72 60h12v34H72z') + p(dark, 'M20 62L49 38l39 24-6 2-33-20-25 20z') + p(dark, 'M42 72h14v22H42z') + ln('#8E2F22', 3, 'M0 98h100M0 106h100M12 94v18M38 94v18M64 94v18M90 94v18') + hill(low, 116, 3) + pine(dark, 8, 96, 30),
    spires: () => p(low, 'M30 0h40l-8 130H40z') + '<g fill="' + sun + '" opacity=".85">' + [[50, 22, 11], [42, 36, 10], [56, 46, 11], [46, 60, 9]].map((q) => disc(sun, ...q)).join('') + '</g>' + p(near, 'M0 26l14-6 10 8 6 26-4 24 8 52H0z') + p(dark, 'M100 14L84 20l-8 18 2 26-10 20-4 46h36z') + p(mid, 'M34 130c0-20 4-34 12-34s14 14 16 34z') + ln(dark, 1.6, 'M44 14q4-4 6 0 3-4 6 0'),
    rapids: () => slab(rock, 'M0 130V24l22 6 6 26 10 12-4 28 6 34z', 26, 130, 7) + slab(shade, 'M100 130V16L80 26l-6 26-10 14 6 30-8 34z', 20, 130, 7) + p(wat, 'M42 40h20c4 20-14 26-6 44s18 24 16 46H26c2-24 10-28 8-46s6-28 8-44z') + wave(70, 4) + p('#D9432A', 'M42 98q12 9 24 0-2 9-12 9t-12-9z') + disc(snow, 54, 93, 3.4),
    aurora: () => '<g opacity=".75">' + p('#4FC3A1', 'M0 54C24 20 40 60 62 26S92 16 100 6v38C82 54 76 44 58 64S24 60 0 88z') + p('#8FE0B8', 'M0 70C24 40 42 72 62 42s28-12 38-20v14C84 46 78 40 60 60S26 58 0 84z') + '</g>' + [[14, 14], [40, 10], [78, 20], [90, 50], [26, 34], [60, 8]].map(([a, b]) => disc(snow, a, b, 1)).join('') + ridge(near, 96, 16) + pines(dark, 118, 22, 8)
  };
  const moon = palette === 5, body = S[type](), html = '<svg class="scn" viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + box(sky, 0) + box(low, r(34, 44)) + (['cave', 'redwood', 'sunny', 'falls', 'aurora'].includes(type) ? '' : disc(sun, sx, r(20, 32), moon ? 8 : 10) + (moon ? disc(sky, sx + 4, 22, 7) : cloud(cx, r(12, 22)))) + body + '</svg>';
  memo.set(id, html); return html;
}
/* ---------- 장소 ---------- */
const SITE = { forest: ['redwood', 2], mountain: ['alpine', 1], sun2: ['sunny', 1], water2: ['sea', 0], choice: ['vista', 4], sunwater: ['falls', 2], wild: ['wild', 4], swap: ['barn', 3], hub: ['spires', 5], copy: ['rapids', 1] };
const PILL = { forest: ic('f'), mountain: ic('m'), sun2: ic('s') + ic('s'), water2: ic('w') + ic('w'), choice: ic('can') + '<i>/</i>' + ic('cam'), sunwater: ic('s') + ic('w'), wild: any(1) + ic('go') + ic('a'), swap: any(1) + ic('swap') + any('?'), hub: ic('rsv') + gearPic('boots') + ic('park'), copy: ic('w') + ic('go') + ic('hik') };
const SHORT = { choice: '수통 1장 뽑기 또는 사진 찍기', wild: '토큰 1개를 야생동물 1개로 바꿔요', swap: '1개씩 두 번까지 바꿔요', hub: '예약 · 장비 · 방문 중 하나를 해요', copy: '물 1개로 다른 하이커의 장소 행동을 해요', end: '예약 · 장비 · 방문 중 하나를 해요' };
const canFx = ({ k, c }) => (k === 'gain' ? [...c].map((x) => ic(x)).join('') : ic({ swap: 'swap', photo: 'cam' }[k] || 'a') + (k === 'wild' ? '<i>/</i>' + ic('rsv') : ''));
const CAN = { gainf: ['coast', 2], gainm: ['canyon', 1], gainss: ['cave', 1], swap: ['alpine', 5], wild: ['falls', 2] };
const SEA = { s01: ['ridge', 2], s02: ['glacier', 3], s03: ['cave', 1], s04: ['falls', 0], s05: ['alpine', 4], s06: ['redwood', 2], s07: ['sea', 0], s08: ['reef', 3], s09: ['alpine', 5], s10: ['canyon', 1] };

/* ---------- 규칙 ---------- */
const rules = () => `<h3>목표</h3><p>하이커 둘을 트레일 오른쪽으로 옮기며 토큰을 모으고, 그 토큰으로 공원을 방문해요. 4계절(짧은 판은 2·3계절)이 끝났을 때 점수가 가장 높은 사람이 이겨요.</p>
<h3>시작</h3><ul><li>개인 목표 2장 중 1장을 몰래 골라요. 수통 1장을 받고 캠프파이어를 켜요.</li><li>첫 하이커 표식(초록 세모)을 가진 사람부터 자리 순서대로 해요. 카메라는 차례가 마지막인 사람이 받아요.</li></ul>
<h3>내 차례</h3><ul><li>하이커 하나를 오른쪽으로 원하는 만큼 옮기고, 선 장소의 행동을 <b>꼭</b> 해요. 뒤로는 못 가요. 행동을 다 할 수 없는 장소에는 설 수 없어요.</li><li>장소에 날씨 토큰이 있으면 먼저 주워요. 주운 토큰은 바로 낼 수 있어요.</li><li>다른 하이커가 선 장소(내 하이커 포함)에 들어가려면 <b>캠프파이어</b>를 써서 꺼요. 꺼져 있으면 못 들어가요. 내 하이커가 트레일 엔드에 닿으면 다시 켜져요.</li><li>토큰은 12개까지예요. 차례 끝에 넘치면 골라서 버려요.</li><li>토큰 수에는 한도가 있어요(숲 16, 산 16, 햇빛 30, 물 30, 야생동물 12). 남은 토큰이 모자란 장소는 잠시 닫혀요.</li></ul>
<h3>장소</h3><table><tr><th>그림</th><th>행동</th></tr>${[['forest', '숲: 숲 1개'], ['mountain', '산: 산 1개'], ['sun2', '계곡: 햇빛 2개'], ['water2', '바다: 물 2개'], ['sunwater', '폭포: 햇빛 1개와 물 1개 (4~5명일 때)'], ['choice', '절경: 수통을 1장 뽑거나, 사진을 찍고 카메라를 가져와요'], ['wild', '야생동물*: 토큰 1개를 내고 야생동물 1개'], ['swap', '산장*: 토큰 1개를 내고 원하는 토큰 1개. 두 번까지 (야생동물은 안 돼요)'], ['hub', '전망대*: 예약 · 장비 · 방문 중 하나 (표식과 할인은 없어요)'], ['copy', '강*: 물 1개를 내고, 하이커가 있는 다른 장소의 행동']].map(([k, t]) => '<tr><td><span class="g-parks-sheet pill">' + PILL[k] + '</span></td><td>' + t + '</td></tr>').join('')}</table><p>*는 고급 장소예요. 첫 계절에 1곳, 계절마다 1곳씩 늘어요. 계절마다 장소를 새로 섞어요.</p>
<h3>트레일 엔드</h3><p>누가 있어도 언제나 갈 수 있어요. 셋 중 <b>하나를 꼭</b> 해요.</p><ul><li><b>예약</b>: 펼쳐진 공원이나 더미 맨 위 공원을 맡아 둬요. 계절마다 첫 예약이 첫 하이커 표식을 받아요.</li><li><b>장비</b>: 햇빛을 내고 사요. 계절마다 처음 산 1명(4~5명은 2명)은 햇빛 1개를 덜 내요. 효과는 끝까지 이어져요.</li><li><b>방문</b>: 펼쳐진 공원이나 예약한 공원의 토큰을 내고 점수를 얻어요.</li></ul>
<h3>야생동물 · 수통 · 사진</h3><ul><li><b>야생동물</b>은 공원 · 장비 · 사진 값과 강에서 내는 물 대신 1개씩 쓸 수 있어요.</li><li><b>수통</b>: 이번 차례에 얻은 물을 배낭 대신 빈 수통에 1개 부으면 수통 효과를 써요. 계절이 끝나면 비워져요.</li><li><b>사진</b>: 아무 토큰 2개를 내고 1점. 카메라가 있으면 1개만 내요.</li></ul>
<h3>계절 끝</h3><p>길에 하이커가 하나만 남으면 바로 트레일 엔드로 가요. 모두 도착하면 카메라를 가진 사람이 사진을 1장 더 찍을 수 있고, 표식을 가진 사람부터 다음 계절을 시작해요. 계절 카드의 효과는 그 계절 내내 모두에게 적용돼요. 날씨 토큰은 두 번째 장소부터 계절 카드 순서대로 하나씩 놓여요.</p>
<h3>점수</h3><p>방문한 공원 + 사진 1장당 1점 + 첫 하이커 표식 1점 + 개인 목표(2점 또는 3점). 같으면 공원을 많이 방문한 사람이 앞서고, 그것도 같으면 공동 순위예요. 방문하지 못한 예약은 0점이에요.</p>`;

const NOTE = '<svg class="lf" viewBox="0 0 60 30" aria-hidden="true"><path d="M2 28C8 10 22 2 40 4 36 18 20 28 2 28zM26 28c6-10 16-16 32-14-6 10-16 16-32 14z"/><path class="ln" d="M4 27Q20 14 38 5M28 27q14-4 28-12"/></svg><p><b>계절 끝</b>카메라는 사진 1장. 수통을 비우고 장소를 1곳 더해 다시 섞어요</p><p><b>한 해 끝</b>공원 + 사진 + 목표, ' + ic('first') + ' 1점</p>';
const back = (type, pal, l, n) => scene(type, pal, 11) + '<span class="rb">' + l + '</span><b>' + n + '</b>';   // 카드 뒷면

function mount(root, ctx) {
  const { esc, name, color } = ctx, off = new AbortController(), on = (el, ev, f) => el.addEventListener(ev, f, { signal: off.signal });
  const none = () => ({ h: null, sel: null, got: [], take: null, pay: null, tip: null });   // 보내기 전에 화면에서만 고른 것: 하이커 · 카드/장소 · 낼 토큰 · 받을 토큰 · 바꾼 값
  let v = null, key = '', lit = '', seen = -1, last = null, busy = false, tm = 0, shut = null, kb = false, U = none(), B = [], tap = null, again = false, asking = false;
  const zone = (c, a = '') => '<div class="' + c + '" ' + a + '></div>', grp = (l) => 'role="group" aria-label="' + l + '"';
  root.innerHTML = '<div class="pk">' + zone('pls', grp('사람들')) + zone('tray', 'role="img"') + zone('cd') + zone('sz') + '<div class="nt">' + NOTE + '</div>' + zone('pks', grp('공원')) + zone('grs', grp('장비')) + zone('tr', grp('트레일')) + '<div class="mine" ' + grp('내 토큰과 카드') + '>' + zone('tks') + zone('grp') + zone('rs') + zone('pick') + '</div>' + zone('ab x-act', grp('할 일') + ' tabindex="-1"') + '</div>';
  const $ = (q) => root.querySelector(q), pk = $('.pk');
  /** 바뀐 칸만 다시 그리고 초점은 제자리로 */
  function put(q, html) {
    const el = $(q); if (el._h === html) return; const a = document.activeElement, f = el.contains(a) && a.dataset.f;
    el._h = html; el.innerHTML = html; if (f) { const t = [...el.querySelectorAll('[data-f]')].find((x) => x.dataset.f === f); if (t) t.focus({ preventScroll: true }); }
  }
  const my = () => v.me >= 0 && v.pend.includes(v.me), L = () => (my() && v.legal) || {}, me = () => v.players[v.me], C = (id) => v.cards[id], is = (t, id) => !!U.sel && U.sel.t === t && U.sel.id === id;
  const btn = (a, id, cls, label, html, pressed) => '<button type="button" data-a="' + a + '" data-id="' + id + '" data-f="' + a + id + '" class="' + cls + '"' + (pressed == null ? '' : ' aria-pressed="' + !!pressed + '"') + ' aria-label="' + esc(label) + '">' + html + '</button>';
  const say1 = (x) => esc(x.t).replace(/\{p(\d+)\}/g, (_, i) => '<b>' + esc(name(+i)) + '</b>');
  const pawn = (s, h) => '<svg class="pw' + (s === v.me ? ' me' : '') + (last && last.s === s && last.h === h ? ' lt' : '') + '"' + (h == null ? '' : ' data-hk="' + s + '-' + h + '"') + ' style="--c:' + color(s) + '" viewBox="0 0 24 28" aria-hidden="true"><path d="M8.2 3.6C8.8 1.7 10.6 1 12.4 1s3.500.8 4 2.600l3 .7c.7.2.6 1.300-.1 1.300h-2.500c-.2 1.900-1 3-2 3.600 3 .6 4.600 2.200 5.400 4.600l1.300-6h1.500L21.500 27H2.600v-6.500C1 19.500.8 17.5.8 15.200c0-3.700 1.600-5.700 4.700-5.700.8 0 1.700-.1 2.700-.4-.9-.7-1.500-1.900-1.700-3.500H5.300c-.8 0-.9-1.100-.1-1.300z"/><text x="12" y="23">' + (s === v.me ? '나' : esc([...String(name(s)).trim()][0] || '?')) + '</text></svg>';

  /* ---------- 위: 계절 · 사람들 ---------- */
  function season() {
    const s = C(v.card), sc = SEA[s.id] || ['lake', 0];
    return btn('season', 0, 'se', v.season + '번째 계절 ' + s.name + ', ' + s.text + ' 날씨 ' + s.weather.map((k) => KN[k]).join(', '), scene(...sc, 7) + '<span class="s1"><b>' + esc(s.name) + '</b><i>' + v.season + '/' + v.seasons + '</i></span><span class="ef"><span>' + esc(s.text) + '</span></span><span class="wt">' + s.weather.map((k) => ic(k)).join('') + '</span>');
  }
  /** 토큰 상자: 공급처에 남은 수 (넓은 화면에서만 보임) */
  const tray = () => ['w', 'f', 's', 'm', 'a'].map((k) => '<span>' + '<i>' + Array.from({ length: Math.min(6, Math.ceil(v.stock[k] / 3)) }, () => ic(k)).join('') + '</i><b>' + v.stock[k] + '</b></span>').join('');
  const people = () => v.players.map((p, s) => btn('who', s, 'pl x-p' + (v.pend.includes(s) ? ' on' : '') + (s === v.me ? ' me' : ''),
    name(s) + (s === v.me ? ' (나)' : '') + (v.pend.includes(s) ? ', 지금 차례' : '') + ', ' + p.score + '점, 토큰 ' + p.total + '개, 캠프파이어 ' + (p.fire ? '켜짐' : '꺼짐') + (p.first ? ', 첫 하이커 표식' : '') + (p.camera ? ', 카메라' : ''),
    '<span class="p1">' + pawn(s) + '<span class="nm">' + esc(name(s)) + '</span><b>' + p.score + '</b>' + (p.first ? ic('first') : '') + '</span><span class="p2"><span class="tt">' + ic('bag') + p.total + '</span>' + ic(p.fire ? 'lit' : 'out') + (p.camera ? ic('cam') : '') + '</span><span class="p3">' + K.map((k) => '<span>' + ic(k) + p.tok[k] + '</span>').join('') + '</span>')).join('');

  /* ---------- 공원 · 장비 ---------- */
  function costs(id) {
    const base = C(id).cost, now = v.costs && v.costs[id] ? v.costs[id].cost : base;
    return ['f', 'm', 's', 'w'].flatMap((k) => Array.from({ length: base[k] }, (_, i) => ic(k, i < now[k] ? '' : 'cut'))).join('');
  }
  const canPark = (id) => { const l = L(); return [...(l.reserve || []), ...(l.visit || []).map((x) => x.id)].includes(id); };
  /** 목표가 어디까지 왔는지: 3/5. 조건이 둘이면 4/6 · 1/3 (2점을 채우면 3점 기준으로 바뀌어요) */
  const now = (g, full) => { const k = full || g.pts ? 'hi' : 'lo'; return g.parts.map((x) => x.have + '/' + x[k]).join(full ? ' 그리고 ' : '·'); };
  function park(id, cls = '') {
    const c = C(id), k = v.costs && v.costs[id], can = canPark(id), g = v.gifts[id], ok = k && (k.pay ? '방문할 수 있어요' : '토큰 ' + k.lack + '개 부족');
    return btn('park', id, 'pc ' + cls + (can ? ' can' : '') + (is('park', id) ? ' sel' : '') + (k && k.pay ? ' aff' : ''), c.name + ', ' + c.pts + '점, 값 ' + say(k ? k.cost : c.cost) + (ok ? ', ' + ok : '') + (g ? ', 위에 ' + KN[g] + ' 1개' : ''),
      '<span class="pi">' + scene(c.scene.type, c.scene.palette, c.scene.seed) + (g ? '<span class="gf">+' + ic(g) + '</span>' : '') + (k ? '<span class="okb' + (k.pay ? ' y' : '') + '">' + (k.pay ? ic('ok') : k.lack + ' 부족') + '</span>' : '') + '<span class="nm">' + esc(c.name) + '</span></span><span class="cs"><b>' + c.pts + '</b><span>' + costs(id) + '</span></span><span class="rg">' + esc(c.region) + '</span>', can ? is('park', id) : null);
  }
  const deck = (a, id, html, n, label, can) => (can ? btn(a, id, 'dk can' + (is(a, id) ? ' sel' : ''), label + ', ' + n + '장 남음', html, is(a, id)) : '<div class="dk" role="img" aria-label="' + label + ', ' + n + '장 남음">' + html + '</div>');
  function parks() {
    const l = L(), n = v.decks.parks;
    return v.parks.map((id) => (id ? park(id) : '<div class="pc gone">빈 칸</div>')).join('') + deck('park', 'deck', back('redwood', 1, '공원', n), n, '공원 더미', (l.reserve || []).includes('deck'));
  }
  function gear(id) {
    const c = C(id), k = v.costs && v.costs[id], can = (L().gear || []).some((x) => x.id === id), price = k ? k.cost : c.cost;
    return btn('gear', id, 'gc w-' + c.tone + (can ? ' can' : '') + (is('gear', id) ? ' sel' : ''), '장비 ' + c.name + ', 햇빛 ' + price + '개, ' + c.text + (c.now ? ' 살 때 한 번: ' + c.now : ''),
      '<b class="nm">' + esc(c.name) + '</b><span class="su">' + Array.from({ length: c.cost }, (_, i) => ic('s', i < price ? '' : 'cut')).join('') + '</span>' + gearPic(c.kind) + '<span class="ef"><span>' + gearFx(c) + '</span></span>', can ? is('gear', id) : null);
  }
  const gears = () => v.gear.map((id) => (id ? gear(id) : '<div class="gc gone">빈 칸</div>')).join('') + deck('gdeck', 0, back('ridge', 5, '장비', v.decks.gear), v.decks.gear, '장비 더미', false);
  const cans = () => deck('cdeck', 0, back('lake', 1, '수통', v.decks.canteens), v.decks.canteens, '수통 더미', !!L().canteen);

  /* ---------- 트레일 ---------- */
  const spots = () => [...new Set((L().hikes || []).map((x) => me().hikers[x.h]))];   // 움직일 수 있는 내 하이커가 선 칸
  const opts = (pos) => (L().hikes || []).filter((x) => x.to === pos && (U.h == null || x.h === U.h));
  const why = (pos) => L().hikes && L().why.find((x) => x.to === pos && (U.h == null || x.h === U.h));
  const spot = (pos) => (pos ? v.trail[pos - 1].name : '출발점');
  const siteName = (pos) => (pos === 0 ? '트레일 입구' : pos === v.end ? '트레일 엔드' : v.trail[pos - 1].name);
  function tile(pos) {
    const l = L(), end = pos === v.end, t = pos && !end ? v.trail[pos - 1] : null, o = opts(pos), can = l.copy ? l.copy.some((x) => x.pos === pos) : o.length > 0, sel = is('site', pos);
    const hs = v.players.flatMap((p, s) => p.hikers.map((x, h) => (x === pos ? pawn(s, h) : ''))).join(''), who = v.players.map((p, s) => [s, p.hikers.filter((x) => x === pos).length]).filter((x) => x[1]).map(([s, n]) => name(s) + (n > 1 ? ' ' + n + '명' : '')).join(', ');
    const w = l.hikes && !can && why(pos), own = l.hikes && spots().length > 1 && spots().includes(pos), pick = own && U.h != null && me().hikers[U.h] === pos;
    const lb = (t ? pos + '번째 장소 ' : '') + siteName(pos) + (t ? ', ' + t.text : end ? ', ' + SHORT.end : '') + (t && t.weather ? ' 날씨 토큰 ' + KN[t.weather] : '') + (who ? ' 하이커 ' + who : '') + (can ? ', 갈 수 있어요' + (o.length && o.every((x) => x.fire) ? ' (캠프파이어 사용)' : '') : w ? ', ' + w.why : '') + (own ? ', 내 하이커 고르기' : '');
    return btn('site', pos, 'st' + (pos ? end ? ' end' + (hs ? '' : ' zero') : '' : ' head') + (can ? ' can' : '') + (sel ? ' sel' : '') + (pick ? ' pk1' : own && U.h == null ? ' own' : '') + ((l.hikes || l.copy) && !can && !own ? ' dim' : ''), lb,
      (t ? scene(...SITE[t.kind], 5) + '<span class="nm">' + esc(t.name) + (t.adv ? '<i>✪</i>' : '') + '</span>' + (t.weather ? '<span class="we">' + ic(t.weather) + '</span>' : '') : end ? scene('aurora', 5, 5) : scene('arch', 4, 5)) +
      '<span class="hs" style="--n:' + (hs.split('</svg>').length - 1) + '">' + hs + (sel && o.length ? '<span class="gh">' + pawn(v.me) + '</span>' : '') + '</span>' +
      (can && o.length && o.every((x) => x.fire) ? '<span class="fi">' + ic('lit') + '</span>' : w && w.code === 'fire' ? '<span class="fi">' + ic('out') + '</span>' : t && t.out ? '<span class="shutd">닫힘</span>' : '') +
      (t ? '<span class="pill">' + PILL[t.kind] + '</span>' : end ? '<span class="nm">트레일 엔드</span><span class="bx"><span>' + ic('rsv') + '<em>공원 예약</em>' + (v.flagFree ? ic('first') : '') + '</span><span>' + gearPic('boots') + '<em>장비</em>' + Array.from({ length: v.sale.slots }, (_, i) => ic('s', i < v.sale.used ? 'cut' : '')).join('') + '</span><span>' + ic('park') + '<em>공원 방문</em></span></span>' : '<span class="nm">트레일 입구</span>'), can || own ? sel || !!pick : null);
  }
  function trail() {
    const n = v.end - 1, a = Math.ceil(n / 2), row = (f, t) => Array.from({ length: t - f + 1 }, (_, i) => tile(f + i)).join('');
    return '<div class="r1">' + row(0, a) + '<span class="turn">' + ic('go') + '</span></div><div class="r2"><span class="turn">' + ic('go') + '</span>' + row(a + 1, v.end) + '</div>';
  }

  /* ---------- 내 자리 ---------- */
  /** 지금 내 토큰에서 골라 내야 하는 수와 종류 */
  function need() {
    const l = L(), n = l.discard || (l.photo ? l.photo.cost : l.give || l.swap ? 1 : 0), t = n ? me().tok : null;
    return n ? { n, of: (l.give || (l.swap ? l.swap.give : K)).filter((k) => t[k] > 0) } : null;
  }
  function tokens() {
    const p = me(), q = need(), b = count(U.got);
    return K.map((k) => { const inn = ic(k) + '<b>' + p.tok[k] + '</b>' + (b[k] ? '<em>-' + b[k] + '</em>' : ''); return q && q.of.includes(k) ? btn('tok', k, 'tk can' + (b[k] ? ' sel' : ''), KN[k] + ' ' + p.tok[k] + '개 중 ' + (b[k] || 0) + '개 고름', inn, !!b[k]) : '<div class="tk' + (p.tok[k] ? '' : ' z') + '" role="img" aria-label="' + KN[k] + ' ' + p.tok[k] + '개">' + inn + '</div>'; }).join('') +
      '<div class="tk bg" role="img" aria-label="배낭 ' + p.total + '/' + v.cap + '">' + ic('bag') + '<b>' + p.total + '<small>/' + v.cap + '</small></b></div><div class="tk fr' + (p.fire ? '' : ' off') + '" style="--c:' + color(v.me) + '" role="img" aria-label="내 캠프파이어 ' + (p.fire ? '켜짐' : '꺼짐') + '">' + ic(p.fire ? 'lit' : 'out') + '<small>' + (p.fire ? '켜짐' : '꺼짐') + '</small></div>' + (p.camera ? '<div class="tk xw" role="img" aria-label="내 카메라">' + ic('cam') + '<small>카메라</small></div>' : '') + (p.first ? '<div class="tk xw" role="img" aria-label="내 첫 하이커 표식">' + ic('first') + '<small>첫 하이커</small></div>' : '');
  }
  const flaskIn = (x) => { const f = C(x.id).fx; return scene(...CAN[f.k + (f.c || '')], 3) + ic('can', x.full ? 'full' : '') + '<span class="fe">' + canFx(f) + '</span>'; }, flask = (x) => '<span class="fk">' + flaskIn(x) + '</span>';
  function groups() {
    const p = me(), g = v.goalNow, empty = p.canteens.filter((x) => !x.full).length, n = root.clientWidth < 600 ? (g && g.parts.length > 1 ? 4 : 5) - (root.clientWidth < 350) : Math.max(2, Math.floor(($('.grp').clientWidth - 100) / 116)), few = (a, f) => a.slice(0, a.length > n ? n - 1 : n).map(f).join('') + (a.length > n ? '<i>+' + (a.length - n + 1) + '</i>' : '');
    return btn('who', v.me, 'gb go1', '내 기록. 목표 ' + (g ? now(g, true) : '') + ', 방문한 공원 ' + p.parks.length + '곳, 사진 ' + p.photos + '장', '<span>' + ic('goal') + '<b>' + (g ? now(g) : '-') + '</b></span><span>' + ic('park') + '<b>' + p.parks.length + '</b>' + ic('cam') + '<b>' + p.photos + '</b></span>') +
      btn('cans', 0, 'gb', '내 수통 ' + p.canteens.length + '개, 빈 수통 ' + empty + '개', '<span class="xs">' + ic('can') + '<b>' + p.canteens.length + '</b></span><span class="xs"><small>빈 것 ' + empty + '</small></span><span class="xl">' + few(p.canteens, flask) + '</span>') +
      btn('gears', 0, 'gb', '내 장비 ' + p.gear.length + '개', '<span class="xs">' + gearPic(p.gear.length ? C(p.gear[0]).kind : 'boots') + '<b>' + p.gear.length + '</b></span><span class="xs"><small>장비</small></span><span class="xl">' + (few(p.gear, (id) => '<span class="gp w-' + C(id).tone + '">' + gearPic(C(id).kind) + '</span>') || '<small>장비 없음</small>') + '</span>');
  }
  function held() {
    const r = me().reserved, cap = Math.max(1, Math.floor(($('.rs').clientWidth + 4) / getComputedStyle($('.rs')).getPropertyValue('--m'))), over = r.length > cap, n = r.filter((id) => (L().visit || []).some((x) => x.id === id)).length;
    return r.slice(0, over ? cap - 1 : cap).map((id) => park(id, 'mini')).join('') + (over ? btn('res', 0, 'gb more' + (n ? ' can' : ''), '예약한 공원 ' + r.length + '곳 모두 보기', '<b>+' + (r.length - cap + 1) + '</b><small>예약</small>') : '') || '<span class="hint">예약한 공원이 없어요</span>';
  }
  function choices() {
    const l = L();
    if (l.goals) return l.goals.map((id) => { const c = C(id); return btn('goal', id, 'gl can' + (is('goal', id) ? ' sel' : ''), '목표 ' + c.name + ', ' + c.text, '<b>' + esc(c.name) + '</b><span>' + esc(c.what) + '</span><span class="lv">' + c.lv.map((x, i) => '<i>' + esc(x) + ' <b>' + (i + 2) + '점</b></i>').join('') + '</span>', is('goal', id)); }).join('');
    if (!l.fill) return '';
    const g = {}; for (const id of l.fill) { const f = C(id).fx, k = f.k + (f.c || ''); (g[k] = g[k] || []).push(id); }
    return Object.values(g).map((a) => btn('can', a[0], 'fk can' + (a.includes(U.sel && U.sel.id) ? ' sel' : ''), C(a[0]).name + ', ' + C(a[0]).text, flaskIn({ id: a[0] }) + (a.length > 1 ? '<i>×' + a.length + '</i>' : ''), a.includes(U.sel && U.sel.id))).join('');
  }

  /* ---------- 할 일 막대: 한 문장 + 단추 ---------- */
  const go = (l, m) => ({ l, m, p: 1 }), pays = (b) => '<span class="py">' + bagIc(b) + '</span>';
  function todo() {
    const l = L(), s = U.sel, q = need(), got = U.got.length, full = q && got === q.n, pay = count(U.got), c = s && C(s.id), skip = l.skip ? [{ l: '건너뛰기', m: { t: 'skip' } }] : [], back = { l: '취소', f: () => { U = none(); } };
    if (l.goals) return s ? ['<b>' + esc(c.name) + '</b> 다른 사람에게는 안 보여요', [go('이 목표로 하기', { t: 'goal', id: s.id })]] : ['개인 목표 1장을 고르세요', []];
    if (l.hikes) {
      const two = spots().length > 1, hs = me().hikers;
      if (!s) return U.h != null && two ? ['<b>' + spot(hs[U.h]) + '</b> 하이커가 갈 곳을 고르세요', [back]] : [(two ? '보낼 하이커나 갈 곳을 고르세요' : '하이커가 갈 곳을 고르세요') + (C(v.card).fx.k === 'gift' ? '' : '<span class="sfx">' + esc(C(v.card).text) + '</span>'), []];
      const o = opts(s.id), w = why(s.id), t = v.trail[s.id - 1], head = '<b>' + esc(siteName(s.id)) + '</b> ';
      if (!o.length) return [head + (w ? w.why : '뒤로는 갈 수 없어요'), []];
      const get = [...o[0].get].map((k) => ic(k)).join(''), text = head + (get ? '<span class="py">' + get + '</span>' : '') + (t ? SHORT[t.kind] || '' : SHORT.end) + (o.every((x) => x.fire) ? ' <span class="py">' + ic('lit') + '꺼져요</span>' : '');
      return o.length > 1 && hs[0] !== hs[1] ? [text + '<span class="fx">누가 갈까요?</span>', o.map((x) => ({ l: spot(hs[x.h]) + '에서', m: { t: 'hike', h: x.h, to: x.to } }))] : [text, [go('가기', { t: 'hike', h: o[0].h, to: s.id })]];
    }
    if (l.fill) return s ? [esc(c.text), [go('채우기', { t: 'fill', id: s.id })]] : [l.free ? '물 없이 채울 수통을 고르세요' : '얻은 물 <b>' + l.n + '개</b>. 부을 수통을 고르세요', [{ l: l.free ? '안 채우기' : '배낭에 넣기', m: { t: 'keep' } }]];
    if (l.discard) return ['<b>12개</b>까지 가질 수 있어요. 버릴 토큰을 누르세요 (' + got + '/' + q.n + ')', full ? [go('버리기', { t: 'discard', drop: pay })] : []];
    if ('photo' in l) {
      const shot = go('사진 찍기', { t: 'photo', pay }), draw1 = go('수통 뽑기', { t: 'canteen' });
      if (got || is('shoot', 0)) return ['사진에 낼 토큰을 누르세요 (' + got + '/' + q.n + ')', full ? [back, shot] : [back]];
      if (is('cdeck', 0)) return ['더미 맨 위 수통 1장을 뽑아요', [draw1]];
      if (!l.canteen) return ['토큰 ' + q.n + '개를 내고 사진을 찍어요 (1점)', [...skip, { ...go('사진 찍기'), f: () => { U.sel = { t: 'shoot', id: 0 }; } }]];
      return [l.photo ? '하나를 고르세요. 사진은 토큰 ' + l.photo.cost + '개' : '더미 맨 위 수통 1장을 뽑아요', [...(l.photo ? [{ l: '사진 찍기', f: () => { U.sel = { t: 'shoot', id: 0 }; } }] : []), draw1]];
    }
    if (l.give && (got || !l.reserve)) return [full ? pays(pay) + ' 1개를 야생동물 1개로 바꿔요' : '야생동물로 바꿀 토큰을 누르세요', full ? [go('바꾸기', { t: 'give', k: U.got[0] })] : skip];
    if (l.swap) {
      const of = ['f', 'm', 's', 'w'].filter((k) => l.swap.take.includes(k) || k === U.got[0]);
      if (!got) return ['바꿀 토큰을 누르세요 (' + l.swap.n + '번 남음)', skip];
      return [pays(pay) + ' 대신 받을 토큰', of.map((k) => ({ l: ic(k), al: '받을 토큰 ' + KN[k], c: 'pt' + (U.take === k ? ' sel' : ''), f: () => { U.take = U.take === k ? null : k; } })).concat({ ...go('바꾸기', { t: 'swap', give: U.got[0], take: U.take }), no: !U.take })];
    }
    if (l.pick) return ['얻을 것을 고르세요', l.pick.map((k) => { const n = k.length > 1 ? ' ' + k.length : '', few = l.pick.length < 3; return { l: ic(k[0]) + (few ? KN[k[0]] + n : n && '<b>' + k.length + '</b>'), al: few ? '' : KN[k[0]] + (n || ' 1') + '개', c: few ? '' : 'pt', m: { t: 'pick', k } }; })];
    if (l.again) return ['<b>' + esc(v.trail.find((t) => t.kind === l.again).name) + '</b> 한 번 더 쓸까요? <span class="py">' + ic('lit') + '꺼져요</span>', [...skip, go('텐트 치기', { t: 'again' })]];
    if (l.copy) {
      if (!s) return ['따라 할 장소를 고르세요', []];
      const o = l.copy.find((x) => x.pos === s.id), t = v.trail[s.id - 1]; if (!o) return ['<b>' + esc(siteName(s.id)) + '</b> 지금은 따라 할 수 없어요', []];
      return ['<b>' + esc(t.name) + '</b> <span class="py">' + PILL[t.kind] + '</span>' + (o.pay.length > 1 ? '' : KN[o.pay[0]] + ' 1개를 내요'), o.pay.map((k, i) => ({ ...go(o.pay.length > 1 ? ic(k) + '내기' : '따라 하기', { t: 'copy', pos: s.id, k }), p: !i }))];
    }
    if (l.reserve) {
      if (!s) return [v.ctx === 'pass' ? '공원 패스: 공원 한 곳을 더 방문할 수 있어요' : v.ctx === 'can' ? (l.give.length ? '야생동물로 바꿀 토큰이나, 예약할 공원을 고르세요' : '예약할 공원을 고르세요') : '예약 · 장비 · 방문 중 하나: 카드를 고르세요', skip];
      if (s.id === 'deck') return ['더미 맨 위 공원을 모르는 채로 예약해요', [go('예약하기', { t: 'reserve', id: 'deck' })]];
      const o = [...l.visit, ...l.gear].find((x) => x.id === s.id), no = l.why[s.id], cost = o ? (o.alt ? '<button type="button" class="py alt" data-a="pay" data-f="pay" aria-label="낼 토큰 바꾸기. 지금 ' + say(U.pay || o.pay) + '">' + bagIc(U.pay || o.pay) + '<u>바꾸기</u></button>' : pays(o.pay)) : '', m = o && { id: s.id, ...(U.pay ? { pay: U.pay } : {}) };
      if (s.t === 'gear') return ['<b>' + esc(c.name) + '</b> ' + cost + '<span class="fx">' + esc(c.text) + '</span>' + (no ? ' ' + no : ''), o ? [go('사기', { t: 'gear', ...m })] : []];
      const rs = l.reserve.includes(s.id) ? { ...go('예약', { t: 'reserve', id: s.id }), p: !o } : null;
      return ['<b>' + esc(c.name) + ' ' + c.pts + '점</b> ' + cost + (no || ''), [...(rs ? [rs] : []), ...(o ? [go('방문', { t: 'visit', ...m })] : [])]];
    }
    const x = v.log[v.log.length - 1], res = v.me >= 0 && v.over && v.cards[v.players[v.me].goal];
    if (v.over) return [res ? '내 목표 <b>' + esc(res.name) + '</b> ' + me().goalPts + '점' : '한 해가 끝났어요', []];
    if (v.phase === 'pause') return ['계절이 끝났어요. 다음 계절은 <b>' + esc(name(v.first)) + '</b>님이 먼저 걸어요', []];
    return [x ? say1(x) : '', []];
  }
  function bar() {
    const [t, b] = todo(), l = L(), m = U.tip, same = (x) => m && x.m && x.m.t === m.t && ['h', 'k', 'to'].every((f) => x.m[f] === undefined || String(x.m[f]) === String(m[f])); B = b;
    const ht = ctx.hint && my() && Object.keys(l).length && !l.goals && !m && !U.sel && !U.got.length && U.h == null ? '<button type="button" class="btn x-hint" data-a="hint" data-f="hint"' + (asking ? ' disabled' : '') + '>추천</button>' : '';   // 개인 목표는 AI 도 아무거나 골라서 뺌
    const one = (x, i) => '<button type="button" class="btn ' + (x.p ? 'pri ' : '') + (x.c || '') + (same(x) ? ' tipd' : '') + '" data-a="do" data-i="' + i + '" data-f="do' + (x.p ? 'p' : i) + '"' + (x.no ? ' disabled' : '') + (x.al ? ' aria-label="' + x.al + '"' : '') + '>' + x.l + '</button>', part = (p) => b.map((x, i) => (!x.p === !p ? one(x, i) : '')).join('');
    return '<button type="button" class="lg" data-a="log" data-f="log" aria-label="지난 일">' + ic('log') + '</button><p>' + (m ? '<b class="x-tip">추천</b> ' : '') + t + '</p>' + (b.length || ht ? '<span class="bs">' + part(0) + ht + part(1) + '</span>' : '');   // 기록 단추는 늘 왼쪽 끝: 확인을 누른 손가락 밑으로 옮겨 오지 않게. 그다음 설명 · 다른 단추 · 추천 · 확인
  }
  /** 지금 볼 칸: 내가 정할 게 있을 때만 그 칸을 또렷하게 두고 나머지는 옅게. 옅은 칸을 누르면 그 할 일이 끝날 때까지 모두 또렷 */
  const ZONES = ['tray', 'cd', 'sz', 'nt', 'pls', 'pks', 'grs', 'tr', 'tks', 'grp', 'rs', 'pick'];
  function focus() {
    const l = L(); if (l.goals || lit === key || !Object.keys(l).length) return null;
    if (l.hikes || l.copy) return ['tr', 'tks']; if (l.fill) return ['pick']; if (l.again) return ['tr'];
    if (l.discard || l.swap || l.pick) return ['tks'];
    if ('photo' in l) return [...(l.canteen ? ['cd'] : []), ...(l.photo ? ['tks'] : [])];
    if (l.reserve || l.give) return ['tks', ...(l.reserve ? ['pks'] : []), ...((l.visit || []).length ? ['rs'] : []), ...(l.gear && !['can', 'pass'].includes(v.ctx) ? ['grs'] : [])];
    return null;
  }
  function draw() {
    if (!v) return; const l = L();
    pk.className = 'pk' + (v.me < 0 ? ' watch' : '') + (l.goals ? ' goal' : l.fill ? ' fill' : '') + (my() ? ' go' : '') + (busy ? ' busy' : '');
    put('.tray', tray()); $('.tray').setAttribute('aria-label', '공급처에 남은 토큰 ' + say(v.stock)); put('.cd', cans()); put('.sz', season()); put('.pls', people()); put('.pks', parks()); put('.grs', gears()); put('.tr', trail());
    if (v.me >= 0) { put('.tks', tokens()); put('.grp', groups()); put('.rs', held()); put('.pick', choices()); }
    put('.ab', bar()); const f = focus(); for (const z of ZONES) $('.' + z).classList.toggle('dz', !!f && !f.includes(z));
  }

  /* ---------- 창 ---------- */
  const open = (t, html, f) => { shut = ctx.sheet(t, '<div class="g-parks-sheet">' + html + '</div>', f); };
  const row = (pic, c, extra = '') => '<li class="rw">' + pic + '<div><b>' + esc(c.name) + '</b>' + extra + '<p>' + esc(c.text) + (c.now ? '<br>살 때 한 번: ' + esc(c.now) : '') + '</p></div></li>', list = (a, no) => (a.length ? '<ul>' + a.join('') + '</ul>' : '<p class="cap">' + no + '</p>');
  const canRow = (x) => row(ic('can', x.full ? 'full' : ''), C(x.id), ' <span class="cap">' + (x.full ? '이번 계절에 썼어요' : '비어 있어요') + '</span>'), gearRow = (id) => row('<span class="gp w-' + C(id).tone + '">' + gearPic(C(id).kind) + '</span>', C(id), ' <span class="cap">햇빛 ' + C(id).cost + '개</span>');
  const logs = (n) => '<ul class="lgs">' + v.log.slice(-n).reverse().map((x) => '<li>' + say1(x) + '</li>').join('') + '</ul>';
  const goalOf = (c, g) => '<h3>개인 목표</h3><p><b>' + esc(c.name) + '</b> ' + esc(c.text) + (g ? '<br>지금 ' + g.parts.map((x) => esc(x.what) + ' ' + x.have + x.unit).join(', ') : '') + '</p>';
  const flat = (h) => h.replace('<button type="button"', '<div role="img"').replace(/<\/button>$/, '</div>'), many = (ids) => '<div class="cards">' + ids.map((id) => flat(park(id))).join('') + '</div>';
  const SH = {
    season: () => { const s = C(v.card); open(s.name, '<p>' + esc(s.text) + '</p><h3>날씨 토큰</h3><p class="big">' + s.weather.map((k) => ic(k)).join('') + '</p><p class="cap">두 번째 장소부터 이 순서로 놓였어요.</p><h3>남은 토큰</h3><p class="big">' + K.map((k) => '<span>' + ic(k) + v.stock[k] + '</span>').join('') + '</p><p class="cap">남은 카드: 공원 ' + v.decks.parks + ', 장비 ' + v.decks.gear + ', 수통 ' + v.decks.canteens + ', 사진 ' + v.decks.photos + '</p>'); },
    who: (s) => { s = +s; const p = v.players[s], g = s === v.me ? v.goal : p.goal; open(name(s), '<p class="big">' + K.map((k) => '<span>' + ic(k) + p.tok[k] + '</span>').join('') + '</p><p>' + p.score + '점' + (v.over ? '' : ' (개인 목표는 끝에 더해요)') + ' · 사진 ' + p.photos + '장 · 캠프파이어 ' + (p.fire ? '켜짐' : '꺼짐') + (p.first ? ' · 첫 하이커 표식 1점' : '') + (p.camera ? ' · 카메라' : '') + '</p>' + (g ? goalOf(C(g), s === v.me && v.goalNow) : '') + '<h3>방문한 공원 ' + p.parks.length + '곳</h3>' + (p.parks.length ? many(p.parks) : '<p class="cap">아직 없어요</p>') + '<h3>예약한 공원 ' + p.reserved.length + '곳</h3>' + (p.reserved.length ? many(p.reserved) : '<p class="cap">아직 없어요</p>') + '<h3>장비 ' + p.gear.length + '개</h3>' + list(p.gear.map(gearRow), '아직 없어요') + '<h3>수통 ' + p.canteens.length + '개</h3>' + list(p.canteens.map(canRow), '아직 없어요')); },
    cans: () => open('내 수통', '<p class="cap">이번 차례에 얻은 물을 부으면 효과를 써요. 계절마다 한 번이에요.</p>' + list(me().canteens.map(canRow), '아직 없어요')),
    gears: () => open('내 장비', list(me().gear.map(gearRow), '트레일 엔드에서 햇빛으로 살 수 있어요')),
    res: () => open('예약한 공원', '<div class="cards">' + me().reserved.map((id) => (canPark(id) ? park(id) : flat(park(id)))).join('') + '</div>', (el) => el.addEventListener('click', (e) => { const b = e.target.closest('[data-a=park]'); if (tap && e.timeStamp - tap.t < 350 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 16) return; tap = { f: '', t: e.timeStamp, x: e.clientX, y: e.clientY }; if (b && canPark(b.dataset.id)) { shut(); pick('park', b.dataset.id); } })),
    log: () => open('지난 일', logs(40)),
    park: (id) => { const c = C(id), k = v.costs && v.costs[id]; if (c) open(c.name, '<div class="one">' + flat(park(id)) + '</div><p>' + esc(c.region) + ' · ' + c.pts + '점</p><p>적힌 값: ' + say(c.cost) + (k && sum(k.cost) !== sum(c.cost) ? '<br>할인한 값: ' + say(k.cost) : '') + '</p>' + (k ? '<p>' + (k.pay ? '지금 가진 토큰으로 방문할 수 있어요.' : '토큰 ' + k.lack + '개가 모자라요.') + '</p>' : '')); },
    gear: (id) => open('장비', list([gearRow(id)])),
    site: (pos) => { pos = +pos; const t = v.trail[pos - 1]; open(siteName(pos), t ? '<div class="one">' + scene(...SITE[t.kind], 5) + '</div><p>' + esc(t.text) + '</p>' + (t.out ? '<p>남은 토큰이 모자라 지금은 닫혔어요.</p>' : '') + (t.adv ? '<p class="cap">고급 장소예요.</p>' : '') : pos ? '<p>언제나 올 수 있고, 캠프파이어가 다시 켜져요. 셋 중 하나를 꼭 해요.</p><ul class="dot"><li><b>예약</b> ' + (v.flagFree ? '첫 하이커 표식이 남아 있어요.' : '첫 하이커 표식은 이미 가져갔어요.') + '</li><li><b>장비</b> ' + (v.sale.used < v.sale.slots ? '지금은 햇빛 1개를 덜 내요.' : '이번 계절 할인은 끝났어요.') + '</li><li><b>방문</b> 펼쳐진 공원이나 예약한 공원의 토큰을 내요.</li></ul>' : '<p>계절마다 하이커 둘이 여기서 출발해요.</p>'); }
  };
  /** 낼 토큰 바꾸기: 값 한 칸마다 눌러서 야생동물이나 대신 내는 토큰으로 */
  function paySheet() {
    const id = U.sel.id, o = [...L().visit, ...L().gear].find((x) => x.id === id), cost = typeof o.cost === 'number' ? { s: o.cost } : o.cost, tok = { ...me().tok }, subs = U.sel.t === 'gear' ? {} : v.subs, rem = { ...(U.pay || o.pay) };
    if (v.gifts[id]) tok[v.gifts[id]]++;
    const sl = K.flatMap((k) => Array.from({ length: cost[k] || 0 }, () => ({ k, x: rem[k] > 0 ? (rem[k]--, k) : null }))); for (const q of sl) if (!q.x) { q.x = [...(subs[q.k] || '')].find((y) => rem[y] > 0) || 'a'; rem[q.x]--; }
    open('낼 토큰', '', (el) => {
      const box = el.firstChild, paint = () => { box.innerHTML = '<p>칸을 누르면 다른 토큰으로 바뀌어요.</p><div class="slots">' + sl.map((q, i) => '<button type="button" class="tk can" data-i="' + i + '" aria-label="' + KN[q.k] + ' 칸에 ' + KN[q.x] + ' 내기">' + ic(q.x) + '<small>' + KN[q.k] + '</small></button>').join('') + '</div><div class="acts"><button type="button" class="btn pri" data-ok>이대로 내기</button></div>'; };
      paint(); box.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return; if ('ok' in b.dataset) { shut(); if (is('park', id) || is('gear', id)) { U.pay = count(sl.map((q) => q.x)); draw(); } return; }
        const i = +b.dataset.i, q = sl[i], can = [q.k, ...(subs[q.k] || ''), 'a'].filter((k) => sl.filter((z) => z !== q && z.x === k).length < tok[k]); q.x = can[(can.indexOf(q.x) + 1) % can.length]; paint(); box.querySelector('[data-i="' + i + '"]').focus();
      };
    });
  }

  /** 추천: 엔진의 가장 센 AI 가 고른 수를 화면에 골라만 둠. 보내는 것은 내가 누를 때 */
  function hint() {
    if (asking || !ctx.hint) return; const k = key; asking = true; draw(); const many = (b) => K.flatMap((x) => Array(b[x] || 0).fill(x));
    ctx.hint().then((m) => {
      if (off.signal.aborted || !my() || key !== k) return; U = none(); U.tip = m; const sel = (t, id) => { U.sel = { t, id }; };
      if (m.t === 'hike') { U.h = m.h; sel('site', m.to); } else if (m.t === 'copy') sel('site', m.pos); else if (m.t === 'fill') sel('can', m.id); else if (m.t === 'canteen') sel('cdeck', 0);
      else if (m.t === 'photo') { U.got = many(m.pay); } else if (m.t === 'discard') U.got = many(m.drop); else if (m.t === 'give') U.got = [m.k]; else if (m.t === 'swap') { U.got = [m.give]; U.take = m.take; }
      else if (['visit', 'gear', 'reserve'].includes(m.t)) { sel(m.t === 'gear' ? 'gear' : 'park', m.id); const o = [...(L().visit || []), ...(L().gear || [])].find((x) => x.id === m.id); if (o && m.pay && say(m.pay) !== say(o.pay)) U.pay = m.pay; }
    }, () => ctx.toast('추천을 받지 못했어요. 잠시 뒤 다시 눌러 주세요.', true)).then(() => { asking = false; if (!off.signal.aborted) draw(); });
  }

  /* ---------- 누르기 ---------- */
  function send(m) {
    if (busy) return; busy = true; pk.classList.add('busy'); const free = () => { busy = false; pk.classList.remove('busy'); };
    ctx.send(m).then(() => { clearTimeout(tm); if (busy) tm = setTimeout(free, 1500); }, free);   // 새 판이 오면 update 가 먼저 풀어요
  }
  function pick(t, id) {
    if (again && is(t, id)) return;
    U.sel = is(t, id) ? null : { t, id }; U.pay = null; if (t === 'park') U.got = []; draw();
    if (kb && U.sel) { const b = $('.ab .btn.pri') || $('.ab .btn'); if (b) b.focus(); }
  }
  function tapSite(pos) {
    const l = L(); if (!l.hikes && !l.copy) return SH.site(pos);
    const hs = me().hikers, h = l.hikes && spots().length > 1 ? hs.indexOf(pos) : -1;
    if (h >= 0 && h === U.h) { if (again) return; U = none(); return draw(); }
    if (h >= 0 && (U.h == null || !opts(pos).length)) { U = { ...none(), h }; return draw(); }
    pick('site', pos);
  }
  function tapTok(k) {
    const q = need(), g = U.got, n = g.filter((x) => x === k).length; if (!q) return;
    if (n && (g.length >= q.n || n >= me().tok[k])) { if (again) return; U.got = g.filter((x) => x !== k); } else U.got = [...g.slice(g.length >= q.n ? 1 : 0), k];
    U.take = null; if (L().reserve) U.sel = null; if (kb && U.got.length === q.n) { draw(); const b = $('.ab .btn.pt,.ab .btn.pri'); if (b) b.focus(); } else draw();
  }
  on(root, 'click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b || !v || busy) return; const { a, id, i } = b.dataset, l = L(); kb = e.detail === 0;
    // 같은 자리를 빨리 두 번 누르면: 고른 것을 풀지 않고, 그새 바뀐 다른 단추도 누르지 않아요
    const o = tap; again = !kb && !!o && e.timeStamp - o.t < 350 && Math.hypot(e.clientX - o.x, e.clientY - o.y) < 16; if (again && (a === 'do' || o.f !== b.dataset.f)) return;
    tap = { f: b.dataset.f, t: e.timeStamp, x: e.clientX, y: e.clientY };
    if (b.closest('.dz')) { lit = key; draw(); } if (a === 'hint') return hint(); if (['site', 'tok', 'can', 'goal', 'cdeck', 'park', 'gear', 'do'].includes(a)) U.tip = null;
    if (a === 'do') { const x = B[i]; if (!x) return; if (x.m) return send(x.m); x.f(); draw(); if (kb && !$('.ab').contains(document.activeElement)) $('.ab').focus(); return; }
    if (a === 'site') return tapSite(+id); if (a === 'tok') return tapTok(id); if (a === 'pay') return paySheet();
    if (a === 'can' || a === 'goal') return pick(a, id); if (a === 'cdeck') return pick(a, 0);
    if (a === 'park' ? canPark(id) || (l.reserve && id !== 'deck' && id in l.why) : a === 'gear' && l.gear && !['can', 'pass'].includes(v.ctx)) return pick(a, id);
    if (SH[a]) SH[a](id);
  });
  // 길게 누르기 · 오른쪽 클릭 · 메뉴 키 = 크게 보기
  on(root, 'contextmenu', (e) => { const b = e.target.closest('[data-a=park],[data-a=gear],[data-a=site]'); if (!b) return; e.preventDefault(); if (b.dataset.id !== 'deck') SH[b.dataset.a](b.dataset.id); });
  const ro = new ResizeObserver(() => draw()); ro.observe(root);

  function update(nv, r) {
    const ev = (nv.ev || []).filter((x) => x.n > seen), first = seen < 0, k = JSON.stringify([nv.phase, nv.turn, nv.season, nv.legal]), at = {};
    if (!first && !ctx.reduced) root.querySelectorAll('[data-hk]').forEach((x) => { at[x.dataset.hk] = x.getBoundingClientRect(); });
    v = nv; if (k !== key || busy) { key = k; U = none(); } busy = false; clearTimeout(tm);   // 보낸 뒤에는 비워요: 사진을 이어 찍을 때처럼 같은 단계가 또 올 수 있어요
    for (const x of ev) { seen = Math.max(seen, x.n); if (x.k === 'hike') last = x; if (x.k === 'season') last = null; }
    if (nv.log.length) seen = Math.max(seen, nv.log[nv.log.length - 1].n);
    // 낼 토큰이 한 종류뿐이면 미리 골라 둬요 (안 해도 되는 것 · 사진은 빼고)
    const q = need(); if (q && !U.got.length && q.of.length === 1 && L().discard) U.got = Array(q.n).fill(q.of[0]);
    const lost = kb && root.contains(document.activeElement); draw();
    if (lost && !root.contains(document.activeElement) && my()) { const f = $('.can') || $('.ab .btn'); if (f) f.focus(); }
    if (first || !ev.length) return;
    ctx.sfx(ev.some((x) => ['visit', 'gear', 'reserve', 'canteen'].includes(x.k)) ? 'card' : 'chip'); if (ctx.reduced) return;
    root.querySelectorAll('[data-hk]').forEach((x) => { const o = at[x.dataset.hk], n = x.getBoundingClientRect(); if (o && ev.some((y) => y.k === 'hike' && y.s + '-' + y.h === x.dataset.hk)) { const st = x.closest('.st'); st.style.zIndex = 5; x.animate([{ transform: 'translate(' + (o.left - n.left) + 'px,' + (o.top - n.top) + 'px)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,0,0,1)' }).onfinish = () => { st.style.zIndex = ''; }; } });
  }
  return { update, destroy() { off.abort(); ro.disconnect(); clearTimeout(tm); if (shut) shut(); } };
}
export default { fit: true, mount, rules };
