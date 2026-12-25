// 국립공원 한 바퀴 — 화면. 규칙은 서버가 알려 주는 view.legal 만 따라 그려요 (모양은 parks.css)
const K = ['f', 'm', 's', 'w', 'a'], KN = { f: '숲', m: '산', s: '햇살', w: '물', a: '야생동물' };
const sum = (b) => K.reduce((x, k) => x + (b[k] || 0), 0);
const say = (b) => K.filter((k) => b[k]).map((k) => KN[k] + ' ' + b[k]).join(' · ') || '없음';
const count = (list) => list.reduce((b, k) => { b[k] = (b[k] || 0) + 1; return b; }, {});

/* ---------- 아이콘 (24칸, 채움) ---------- */
const P = {
  f: '<path d="M12 2l6 8h-3l4 6h-5.5v6h-3v-6H5l4-6H6z"/>', m: '<path d="M1.5 20L9 5l4.2 7.6L15.8 9 22.5 20z"/>',
  s: '<circle cx="12" cy="12" r="5"/><path class="ln" d="M12 1.8v2.8M12 19.4v2.8M1.8 12h2.8M19.4 12h2.8M4.8 4.8l2 2M17.2 17.2l2 2M4.8 19.2l2-2M17.2 6.8l2-2"/>',
  w: '<path d="M12 2c4 5 7 8.8 7 12.6a7 7 0 0 1-14 0C5 10.8 8 7 12 2z"/>',
  a: '<ellipse cx="5" cy="11" rx="2.3" ry="3"/><ellipse cx="9.3" cy="6" rx="2.3" ry="3.2"/><ellipse cx="14.7" cy="6" rx="2.3" ry="3.2"/><ellipse cx="19" cy="11" rx="2.3" ry="3"/><path d="M12 11.5c3 0 6 3.5 6 6.3 0 2-1.5 3.2-3.2 3.2-1 0-1.8-.5-2.8-.5s-1.8.5-2.8.5C7.5 21 6 19.8 6 17.8c0-2.8 3-6.3 6-6.3z"/>',
  can: '<path d="M8.5 2h7v3H14v1.6c2.5.7 4 2.5 4 5V20a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8.4c0-2.5 1.5-4.3 4-5V5H8.5zM8 13v5h8v-5z" fill-rule="evenodd"/>',
  cam: '<path d="M9 4h6l1.6 3H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3.4zM12 9.3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" fill-rule="evenodd"/>',
  gear: '<path d="M8.5 5a3.5 3.5 0 0 1 7 0c2.5 1 3.5 3 3.5 6v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-9c0-3 1-5 3.5-6zM8 13v5h8v-5z" fill-rule="evenodd"/>',
  flag: '<path d="M5 2h2.2v1.5H20L16.5 8l3.5 4.5H7.2V22H5z"/>', fire: '<path d="M12.5 1.5c.8 4.5 6 6.5 6 12.5a6.5 6.5 0 0 1-13 0c0-2.6 1.2-4.3 2.6-5.5.2 1.7.8 2.6 1.7 3 0-4 .9-7.3 2.7-10z"/>',
  park: '<path d="M12 3l10.5 18H15l-3-6-3 6H1.5z"/>', swap: '<path class="ln" d="M4 8h15l-4-4M20 16H5l4 4"/>',
  copy: '<ellipse cx="5.5" cy="18" rx="4" ry="3"/><ellipse cx="12" cy="11.5" rx="4" ry="3"/><ellipse cx="18.5" cy="5" rx="4" ry="3"/>',
  bag: '<path d="M8.5 2h7L14 6c3.8 1.5 6.5 5.6 6.5 10 0 4-2.8 6-8.5 6s-8.5-2-8.5-6c0-4.4 2.7-8.5 6.5-10z"/>', or: ''
};
const ic = (k, c = '') => k === 'or' ? '<i class="or">/</i>' : '<svg class="ic i-' + k + ' ' + c + '" viewBox="0 0 24 24" aria-hidden="true">' + P[k] + (c === 'off' ? '<path class="cut" d="M3 3l18 18"/>' : '') + '</svg>';
/** 자원 묶음. have 를 주면 모자란 자원에 점선 테두리 */
const toks = (b, have) => '<span class="toks" role="img" aria-label="' + say(b) + '">' + K.filter((k) => b[k]).map((k) => '<span class="tk' + (have && have[k] < b[k] ? ' lack' : '') + '">' + ic(k) + b[k] + '</span>').join('') + (sum(b) ? '' : '<span class="tk">없음</span>') + '</span>';
// 장소 효과를 그림으로
const FX = { forest: 'f', rock: 'm', meadow: 's s', spring: 'w w', deck: 'can or cam', falls: 's w', wildlife: 'swap a', lodge: 'swap swap', office: 'park or gear', stones: 'copy', flower: 's f or m', sunrise: 's cam', market: 's gear', hut: 'can w' };

/* ---------- 공원 풍경: seed 로 늘 같은 그림 ---------- */
function scene({ type, palette, seed }) {
  let x = seed * 7919 + 13; const r = (a, b) => { x = (x * 48271) % 2147483647; return Math.round(a + (x / 2147483647) * (b - a)); };
  const poly = (c, p) => '<path class="' + c + '" d="M' + p.map((q) => q.join(' ')).join('L') + 'z"/>', box = (c, y) => '<path class="' + c + '" d="M0 ' + y + 'h120V60H0z"/>';
  const ridge = (c, y, amp) => { const p = [[0, 60]]; for (let i = 0; i <= 6; i++) p.push([i * 20, y + (i % 2 ? -r(amp / 2, amp) : r(0, amp / 3))]); return poly(c, [...p, [120, 60]]); };
  const peak = (c, cx, y, w) => poly(c, [[cx - w, 60], [cx, y], [cx + w, 60]]) + (c === 'p2' ? '' : poly('sn', [[cx - w * .2, y + (60 - y) * .2], [cx, y], [cx + w * .2, y + (60 - y) * .2], [cx + 2, y + 6]]));
  const tree = (c, tx, y, h) => poly(c, [[tx - h * .3, y], [tx, y - h], [tx + h * .3, y]]), wave = (y) => '<path class="wv" d="M' + r(4, 30) + ' ' + y + 'h' + r(14, 26) + 'M' + r(60, 80) + ' ' + (y + 3) + 'h' + r(12, 26) + '"/>';
  const hump = (c, cx, y, rx, ry) => '<path class="' + c + '" d="M' + (cx - rx) + ' ' + y + 'a' + rx + ' ' + ry + ' 0 0 1 ' + rx * 2 + ' 0z"/>', sun = '<circle class="su" cx="' + r(14, 106) + '" cy="' + r(9, 15) + '" r="6"/>';
  const S = {
    mountain: () => peak('p1', r(24, 40), r(20, 26), 34) + peak('p1', r(84, 100), r(18, 26), 32) + peak('p3', r(54, 68), r(8, 14), 38) + ridge('p4', 54, 6),
    ridge: () => ridge('p1', 30, 14) + ridge('p2', 40, 14) + ridge('p4', 52, 12),
    coast: () => box('wa', 36) + poly('p3', [[120, 60], [120, r(12, 20)], [r(92, 100), r(14, 20)], [r(78, 86), 32], [r(70, 78), 60]]) + poly('p4', [[r(48, 56), 60], [r(54, 58), 38], [r(60, 64), 42], [68, 60]]) + wave(42) + wave(52),
    valley: () => poly('p2', [[0, 60], [0, r(8, 16)], [r(20, 30), r(18, 24)], [58, 60]]) + poly('p3', [[120, 60], [120, r(8, 16)], [r(88, 98), r(18, 24)], [60, 60]]) + poly('wa', [[56, 34], [61, 34], [r(68, 74), 46], [80, 60], [44, 60], [r(58, 62), 46]]) + tree('p4', r(12, 22), 60, 20) + tree('p4', r(98, 108), 60, 22),
    island: () => box('wa', 38) + hump('p2', r(24, 34), 40, 20, r(10, 14)) + hump('p3', r(70, 86), 44, 30, r(20, 26)) + tree('p4', r(66, 72), 32, 12) + tree('p4', r(82, 90), 34, 12) + wave(48),
    cave: () => '<path class="p4" d="M0 0h120v60H0z"/><path class="sk" d="M' + r(22, 28) + ' 60C22 26 44 12 60 12s38 14 ' + r(34, 40) + ' 48z"/>' + [36, 48, 62, 76, 88].map((q) => poly('p4', [[q - 5, 10], [q, r(24, 36)], [q + 5, 10]])).join('') + '<path class="wa" d="M30 60a32 8 0 0 1 60 0z"/>',
    forest: () => ridge('p1', 34, 12) + [8, 24, 40, 56, 72, 88, 104].map((q) => tree('p2', q + r(0, 8), 52, r(20, 30))).join('') + [0, 18, 38, 58, 80, 100, 118].map((q) => tree('p4', q + r(-3, 5), 62, r(20, 28))).join(''),
    lake: () => ridge('p1', 30, 14) + ridge('p2', 36, 8) + box('p3', 38) + '<ellipse class="wa" cx="60" cy="50" rx="' + r(42, 52) + '" ry="10"/>' + wave(47) + '<path class="rd" d="M' + [10, 14, 19, 103, 108, 113].map((q) => q + ' 60V' + r(38, 46)).join('M') + '"/>'
  };
  return '<svg class="scn pal' + palette + '" viewBox="0 0 120 60" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="sk" d="M0 0h120v60H0z"/>' + (type === 'cave' ? '' : sun) + S[type]() + '</svg>';
}

/* ---------- 규칙 ---------- */
const rules = () => `<h3>목표</h3><p>등산객 둘을 앞으로만 움직여 자원을 모으고, 그 자원으로 공원을 방문해요. 마지막에 점수가 가장 높으면 이겨요.</p>
<h3>시작</h3><p>목표 카드 2장 중 1장을 몰래 골라요. 물통 1개를 받고, 출발 순서가 4 · 5번째면 햇살 1개를 더 받아요.</p>
<h3>내 차례</h3><ul><li>등산객 하나를 앞쪽 장소로 원하는 만큼 옮겨요. 뒤로는 못 가요.</li><li>날씨 자원이 놓여 있으면 줍고, 장소 효과를 써요. 날씨 자원은 계절마다 두 번째 장소부터 하나씩 놓이고, 먼저 선 사람이 주워요.</li><li>누가 서 있는 장소에는 <b>모닥불</b>을 써야 들어가요. 내 등산객이어도 같아요. 내 등산객이 도착점에 닿으면 다시 켜져요. 도착점은 누가 있어도 그냥 들어가요.</li><li>지금 효과를 쓸 수 없는 장소에는 설 수 없어요. 예를 들어 낼 물이 없으면 징검다리에 못 서요.</li><li>길에 등산객이 딱 하나 남으면 도착점으로만 갈 수 있어요.</li><li>배낭에는 자원을 12개까지 담아요. 차례 끝에 넘치면 골라서 버려요.</li></ul>
<h3>도착점</h3><p>아래에서 하나를 하거나 건너뛰어요.</p><ul><li><b>공원 방문</b>: 비용을 내고 점수를 얻어요. 모자란 자원은 야생동물로 대신 내요.</li><li><b>공원 예약</b>: 펼쳐진 공원이나 더미 맨 위 공원을 맡아 두고 나중에 방문해요. 계절마다 도착점에서 처음 예약하면 앞장 깃발을 받아 다음 계절에 먼저 걸어요. 방문하지 못한 예약은 0점이에요.</li><li><b>장비 구입</b>: 햇살로 사요. 계절마다 도착점 첫 구매는 햇살 1개를 깎아 줘요. 4명부터는 두 번째까지예요. 야생동물로는 못 사요.</li></ul>
<h3>물통과 사진</h3><ul><li>물을 얻을 때 빈 물통에 1개씩 부으면 물통 효과를 바로 써요. 물통을 새로 얻으면 이번 차례에 얻은 물도 부을 수 있어요. 부은 물은 배낭에 안 들어가고, 계절이 끝나면 물통이 비워져요.</li><li>사진은 자원 2개로 1장 찍고 1점이에요. 카메라가 있으면 1개만 내요. 전망 데크나 해돋이 쉼터에서 찍으면 카메라도 가져와요.</li></ul>
<h3>장소</h3><table><tr><th>이름</th><th>효과</th></tr>${[['솔숲길', '숲 1'], ['바윗길', '산 1'], ['양지 들판', '햇살 2'], ['약수터', '물 2'], ['전망 데크', '물통 1개 또는 사진'], ['작은 폭포', '햇살 1 + 물 1 (4명부터 나와요)'], ['동물 관찰소', '자원 1개를 야생동물로 바꾸기'], ['산장 나눔터', '자원 2개까지 다른 종류로 바꾸기 (야생동물은 못 받아요)'], ['탐방 안내소', '방문 · 예약 · 장비 중 하나'], ['징검다리', '물 1개를 내고, 등산객이 있는 다른 장소 효과 쓰기 ("…에 서면" 보너스는 못 받아요)'], ['야생화 언덕', '햇살 1 + 숲이나 산 1'], ['해돋이 쉼터', '햇살 1 + 사진을 1개 싸게'], ['산 아래 장터', '햇살 1 + 장비를 1개 싸게'], ['샘물 대피소', '물통 1개 + 물 1']].map((x) => '<tr><td>' + x.join('</td><td>') + '</td></tr>').join('')}</table><p>동물 관찰소부터는 고급 장소예요. 첫 계절에 1곳이 나오고, 계절마다 1곳씩 늘어요.</p>
<h3>계절</h3><p>모두 도착하면 카메라를 가진 사람이 자원 1개로 사진을 1장 찍을 수 있고, 계절이 끝나요. 계절 카드마다 모두에게 적용되는 효과가 하나 있어요. 보통 4계절이고, 방 설정에서 3계절이나 2계절로 줄일 수 있어요.</p>
<h3>점수</h3><p>방문한 공원 + 사진 1장당 1점 + 완주 배지 2점 + 앞장 깃발 1점 + 개인 목표(최대 4점). 같으면 개인 목표 점수가 높은 쪽이 앞서고, 그것도 같으면 공동 순위예요.</p>`;

function mount(root, ctx) {
  const { esc, name, color } = ctx, off = new AbortController();
  let v = null, room = null, last = '', dkey = '', seen = -1, busy = false, tm = 0, shut = null, kb = false;
  let U = { tab: 'parks', sel: null, pay: [], get: [], h: null, last: null };   // 화면에서만 쓰는 고른 값
  root.innerHTML = '<div class="pk" data-tab="parks"><div class="top"><div class="head"></div><div class="who"></div></div><div class="main"><ol class="trail" tabindex="-1" aria-label="길"></ol><button type="button" class="tick" data-a="log" data-f="log"></button><div class="tabs mtabs"></div><section class="mk m-parks" tabindex="-1" aria-label="공원"></section><section class="mk m-gear" tabindex="-1" aria-label="장비"></section><section class="mk m-can" aria-label="물통"></section></div><div class="side"><section class="dock" aria-label="내 자원과 고르기"><div class="pn" tabindex="-1" role="group" aria-label="고르기"></div><div class="res"></div></section><section class="mk mine"></section></div></div>';
  const $ = (q) => root.querySelector(q), pk = $('.pk');
  /** 바뀐 칸만 다시 그리고 초점은 제자리로 */
  function put(q, html) {
    const el = $(q); if (el._h === html) return; const a = document.activeElement, f = el.contains(a) && a.dataset.f;
    el._h = html; el.innerHTML = html; if (f) { const t = [...el.querySelectorAll('[data-f]')].find((x) => x.dataset.f === f); if (t) t.focus({ preventScroll: true }); }
  }
  const my = () => v.me >= 0 && v.pend.includes(v.me), L = () => (my() && v.legal) || {}, me = () => v.players[v.me], C = (id) => v.cards[id];
  const site = (pos) => pos === 0 ? { name: '출발점', text: '계절마다 등산객 둘이 여기서 출발해요.' } : pos === v.end ? { name: '도착점', text: '공원 방문 · 예약 · 장비 구입 중 하나를 해요. 모닥불도 다시 켜져요.' + (v.flagFree ? ' 지금 첫 예약을 하면 앞장 깃발을 받아요.' : '') + (v.gearSale ? ' 장비는 햇살 1개를 깎아 줘요.' : '') } : v.trail[pos - 1];
  const crew = (pos) => v.players.map((p, s) => ({ s, c: p.hikers.filter((h) => h === pos).length })).filter((x) => x.c);
  const initial = (s) => esc([...String(name(s)).trim()][0] || '?');
  const meeple = (s, c = 1) => { const b = '<path d="M12 1.5a5 5 0 0 1 3.5 8.5c3.5 1 5.5 3.5 5.5 7v6H3v-6c0-3.5 2-6 5.5-7A5 5 0 0 1 12 1.5z"/>'; return '<svg class="mp' + (s === v.me ? ' me' : '') + (c > 1 ? ' two' : '') + '" data-s="' + s + '" style="--c:' + color(s) + '" viewBox="' + (c > 1 ? '-5 0 27' : '1 0 22') + ' 24.5" aria-hidden="true">' + (c > 1 ? '<g transform="translate(-5 0)">' + b + '</g>' : '') + b + '<text x="12" y="20.5">' + initial(s) + '</text></svg>'; };
  const costOf = (id) => (v.costs && v.costs[id]) || C(id).cost;
  /** 계절 카드와 내 장비의 지속 효과. perk: 조건에 맞는 보너스 자원을 글로 */
  const perks = () => [C(v.card), ...(v.me >= 0 ? me().gear.map(C) : [])].map((c) => c.fx);
  const perk = (f) => { const b = count(perks().filter(f).map((e) => e.c)); return sum(b) ? ' <b>효과로 ' + say(b) + '개를 더 얻어요.</b>' : ''; };
  const price = (id) => Math.max(1, C(id).cost - perks().filter((e) => e.k === 'gear').length);
  const where = (c) => esc(c.region) + (c.region === c.area ? '' : ' (' + esc(c.area) + ')');
  /** 야생동물로 대신 내고도 모자란 개수 */
  const short = (id) => { const c = costOf(id), t = me().tok, y = ['f', 'm', 's', 'w'].reduce((x, k) => x + Math.max(0, c[k] - t[k]), 0); return Math.max(0, y + c.a - t.a); };

  /* ---------- 위: 계절 · 사람들 ---------- */
  function head() {
    const s = C(v.card); return '<p><b>' + v.season + '/' + v.seasons + ' 계절 · ' + esc(s.name) + '</b><span class="wth" role="img" aria-label="날씨 순서 ' + s.weather.map((k) => KN[k]).join(', ') + '">날씨 ' + s.weather.map((k) => ic(k)).join('') + '</span></p><p class="cap">' + esc(s.text) + '</p>';
  }
  const who = () => v.players.map((p, s) => {
    const lb = name(s) + (s === v.me ? ' (나)' : '') + (v.pend.includes(s) ? ', 지금 차례' : '') + ', ' + p.score + '점, 자원 ' + p.total + '개, 모닥불 ' + (p.fire ? '켜짐' : '꺼짐') + (p.camera ? ', 카메라' : '') + (p.first ? ', 앞장 깃발' : '');
    return '<button type="button" class="pl' + (v.pend.includes(s) ? ' on' : '') + (s === v.me ? ' me' : '') + '" data-a="who" data-s="' + s + '" data-f="who' + s + '" aria-label="' + esc(lb) + '"><span class="l1">' + meeple(s) + '<b>' + p.score + '<small>점</small></b></span><span class="nm">' + esc(name(s)) + '</span><span class="l3"><span class="tk">' + ic('bag') + p.total + '</span>' + ic('fire', p.fire ? '' : 'off') + (p.camera ? ic('cam') : '') + (p.first ? ic('flag') : '') + '</span><span class="pt">' + K.map((k) => '<span class="tk">' + ic(k) + p.tok[k] + '</span>').join('') + '</span></button>';
  }).join('');

  /* ---------- 길 ---------- */
  function trail() {
    const l = L(), go = l.hikes ? l.hikes.map((x) => x.to) : l.copy || [], out = [];
    for (let i = 0; i <= v.end; i++) {
      const t = site(i), can = go.includes(i), fire = l.hikes && l.hikes.some((x) => x.to === i && x.fire), pick = U.sel && U.sel.t === 'site' && U.sel.id === i, cr = crew(i);
      const lt = U.last && v.players[U.last.s].hikers[U.last.h] === i && U.last.to === i;
      const at = [4, 6].map((c) => { const r = Math.floor(i / c), k = i % c; return '--r' + c + ':' + (r + 1) + ';--c' + c + ':' + (r % 2 ? c - k : k + 1); }).join(';'), dir = i === v.end ? '' : [4, 6].map((c) => 'a' + c + (i % c === c - 1 ? 'd' : Math.floor(i / c) % 2 ? 'l' : 'r')).join(' ');
      const lb = t.name + ', ' + t.text + (can ? ', 고를 수 있어요' : '') + (fire ? ', 모닥불 필요' : '') + (t.weather ? ', 날씨 ' + KN[t.weather] : '') + (cr.length ? ', 등산객 ' + cr.map((x) => name(x.s) + ' ' + x.c + '명').join(', ') : '');
      out.push('<li class="' + dir + '" style="' + at + '"><button type="button" class="st' + (can ? ' can' : '') + (pick ? ' sel' : '') + (i === 0 || i === v.end ? ' gate' : '') + (go.length && !can ? ' no' : '') + '" data-a="site" data-p="' + i + '" data-f="site' + i + '" aria-pressed="' + !!pick + '" aria-label="' + esc(lb) + '">' +
        '<span class="fx">' + (i === 0 ? '' : i === v.end ? ic('park') + ic('flag') : FX[t.kind].split(' ').map((k) => ic(k)).join('')) + '</span><span class="sn">' + esc(t.name) + '</span><span class="cr">' + cr.map((x) => meeple(x.s, x.c)).join('') + (t.weather ? '<span class="we">+' + ic(t.weather) + '</span>' : '') + '</span>' + (fire ? '<span class="fi">' + ic('fire') + '</span>' : '') + (lt ? '<span class="lt">방금</span>' : '') + '</button></li>');
    }
    return out.join('');
  }
  const say1 = (x) => esc(x.t).replace(/\{p(\d+)\}/g, (_, i) => '<b>' + esc(name(+i)) + '</b>');

  /* ---------- 카드 ---------- */
  const canPark = (id) => { const l = L(); return !!l.reserve && (l.reserve.includes(id) || l.visit.some((x) => x.id === id) || (v.ctx !== 'market' && id in l.why)); };
  const canGear = (id) => { const l = L(); return !!l.gear && (l.gear.some((x) => x.id === id) || id in l.why); };
  function park(id, held) {
    const c = C(id), n = v.me >= 0 ? short(id) : -1, on = U.sel && U.sel.t === 'park' && U.sel.id === id;
    return '<button type="button" class="pc' + (canPark(id) ? ' can' : '') + (on ? ' sel' : '') + '" data-a="park" data-id="' + id + '" data-f="' + id + '" aria-pressed="' + !!on + '">' + scene(c.scene) + '<span class="pp">' + c.pts + '점</span><b class="pn2">' + esc(c.name) + '</b>' + toks(costOf(id), v.me >= 0 ? me().tok : null) + (n < 0 ? '' : '<span class="ok' + (n ? '' : ' y') + '">' + (n ? n + '개 부족' : K.some((k) => costOf(id)[k] > me().tok[k]) ? '야생동물로 가능' : '비용 충분') + '</span>') + (held ? '<span class="lt">예약</span>' : '') + '</button>';
  }
  const none = '<p class="empty">더미가 비었어요.</p>';
  function parks() {
    const l = L(), dk = l.reserve && l.reserve.includes('deck'), on = U.sel && U.sel.id === 'deck', r = v.me >= 0 ? me().reserved : [];
    return '<div class="grp" style="--k:4"><h3>공원</h3><div class="pg">' + (v.parks.filter(Boolean).map((x) => park(x)).join('') || none) + (dk ? '<button type="button" class="pc dk can' + (on ? ' sel' : '') + '" data-a="park" data-id="deck" data-f="deck" aria-pressed="' + !!on + '">' + ic('park') + '<span><b>더미 맨 위 공원</b><small>모르는 채로 예약 · ' + v.decks.parks + '장 남음</small></span></button>' : '<p class="cap dkn">' + (v.decks.parks ? '더미 ' + v.decks.parks + '장 남음' : '더미가 비었어요') + '</p>') + '</div></div>' + (r.length ? '<div class="grp" style="--k:' + r.length + '"><h3 class="rh">내 예약 공원 ' + r.length + '곳</h3><div class="pg">' + r.map((x) => park(x, 1)).join('') + '</div></div>' : '');
  }
  const row = (icon, c, right, attr, cls = '') => (attr ? '<button type="button" ' + attr : '<div') + ' class="rw ' + cls + '">' + ic(icon) + '<span class="tx"><b>' + esc(c.name) + '</b><small>' + esc(c.text) + '</small></span>' + (right || '') + (attr ? '</button>' : '</div>');
  const gears = () => '<h3>장비</h3>' + (v.gear.filter(Boolean).map((id) => { const l = L(), g = l.gear && l.gear.find((x) => x.id === id), on = U.sel && U.sel.id === id, c = C(id), need = g ? g.cost : l.gear && l.why[id] ? +(l.why[id].match(/\d+/) || [c.cost])[0] : price(id); return row('gear', c, '<span class="tk pr' + (v.me >= 0 && me().tok.s < need ? ' lack' : '') + '" role="img" aria-label="햇살 ' + need + '">' + ic('s') + need + '</span>', 'data-a="gear" data-id="' + id + '" data-f="' + id + '" aria-pressed="' + !!on + '"', (canGear(id) ? 'can' : '') + (on ? ' sel' : '')); }).join('') || none) + (v.gearSale && !L().gear ? '<p class="cap">지금 도착점에서 사면 햇살 1개를 깎아 줘요. (최소 1개)</p>' : '');
  const cans = () => '<h3>물통</h3>' + (v.canteens.filter(Boolean).map((id) => row('can', C(id))).join('') || none) + '<p class="cap">전망 데크나 샘물 대피소에서 가져와요.</p>';
  function mine() {
    if (v.me < 0) return ''; const p = me(), g = v.goal && C(v.goal);
    return '<h3>내 카드</h3>' + (g ? '<div class="goal"><b>목표 · ' + esc(g.name) + '</b><span class="now">지금 ' + v.goalNow + '점</span><small>' + esc(g.text) + '</small></div>' : '') + '<p class="ln2"><span>사진 ' + p.photos + '장 (다음은 자원 ' + p.photoCost + '개)</span><span>방문한 공원 ' + p.parks.length + '곳</span></p>' + (p.parks.length ? '<ul class="vis">' + p.parks.map((id) => '<li>' + scene(C(id).scene) + '<span>' + esc(C(id).name) + '</span><b>' + C(id).pts + '점</b></li>').join('') + '</ul>' : '') + p.canteens.map((c) => row('can', C(c.id), '<span class="lb">' + (c.full ? '채움' : '비었음') + '</span>')).join('') + p.gear.map((id) => row('gear', C(id))).join('');
  }

  /* ---------- 아래: 내 자원 · 고르기 ---------- */
  function res() {
    if (v.me < 0) return ''; const p = me(), full = p.total >= p.cap;
    return K.map((k) => '<button type="button" class="rs" data-a="tip" data-k="' + k + '" data-f="r' + k + '" aria-label="' + KN[k] + ' ' + p.tok[k] + '개">' + ic(k) + '<b>' + p.tok[k] + '</b></button>').join('') + '<button type="button" class="rs bg' + (full ? ' full' : '') + '" data-a="tip" data-k="bag" data-f="rbag" aria-label="배낭 ' + p.total + '/' + p.cap + '">' + ic('bag') + '<b>' + p.total + '/' + p.cap + '</b></button><button type="button" class="rs" data-a="tip" data-k="fire" data-f="rfire" aria-label="모닥불 ' + (p.fire ? '켜짐' : '꺼짐') + '">' + ic('fire', p.fire ? '' : 'off') + '</button>';
  }
  const ttl = (a, b) => '<h3>' + a + '</h3>' + (b ? '<p class="sub">' + b + '</p>' : '');
  const btn = (t, m, pri, no) => '<button type="button" class="btn' + (pri ? ' pri' : '') + '" data-a="send" data-f="b' + esc(t) + '" data-m="' + esc(JSON.stringify(m)) + '"' + (no ? ' disabled' : '') + '>' + t + '</button>';
  const acts = (...b) => '<div class="acts">' + b.filter(Boolean).join('') + '</div>', skip = (t = '건너뛰기') => L().skip ? btn(t, { t: 'skip' }).replace('class="btn"', 'class="btn txt"') : '';
  const opt = (id, icon, a, b) => { const on = U.sel && U.sel.t === 'opt' && U.sel.id === id; return '<button type="button" class="op' + (on ? ' sel' : '') + '" data-a="opt" data-id="' + id + '" data-f="o' + id + '" aria-pressed="' + !!on + '">' + (icon ? ic(icon) : '') + '<span class="tx"><b>' + esc(a) + '</b><small>' + esc(b) + '</small></span></button>'; };
  const canTx = (id) => C(id).text.replace('물을 채우면 ', ''), canSh = (id) => canTx(id).replace(/ \(.*\)/, '');   // canSh: 고르는 칸에 넣을 짧은 글
  /** 자원 고르기: 누르면 하나 더하고, 고른 칸을 누르면 뺌 */
  function picker(key, title, kinds, n, have, no = []) {
    const c = count(U[key]);
    return '<div class="pick" data-b="' + key + '"><div class="sl"><p class="pt1">' + title + ' <b>' + U[key].length + '/' + n + '</b></p>' + U[key].map((k, i) => '<button type="button" data-a="del" data-i="' + i + '" data-f="' + key + 's' + i + '" aria-label="' + KN[k] + ' 빼기">' + ic(k) + KN[k] + ic0 + '</button>').join('') + '</div><div class="ks">' + kinds.map((k) => { const left = have ? have[k] - (c[k] || 0) : 9; return '<button type="button" class="kb" data-a="add" data-k="' + k + '" data-f="' + key + k + '" aria-label="' + KN[k] + ' 고르기' + (have ? ', ' + left + '개 남음' : '') + '"' + (left < 1 || no.includes(k) ? ' disabled' : '') + '>' + ic(k) + (have ? '<b>' + left + '</b>' : '<b>' + KN[k] + '</b>') + '</button>'; }).join('') + '</div></div>';
  }
  const ic0 = '<svg class="x" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  const photoPick = (cost) => picker('pay', '사진에 낼 자원', K, cost, me().tok), photoBtn = (cost) => btn('사진 찍기', { t: 'photo', pay: count(U.pay) }, 1, U.pay.length !== cost);
  const D = {
    goal: (l) => ttl('개인 목표를 하나 골라 주세요', '고른 목표는 끝날 때까지 나만 볼 수 있어요.') + '<div class="ops one">' + l.goals.map((id) => opt(id, '', C(id).name, C(id).text)).join('') + '</div>' + acts(btn('이 목표로 하기', { t: 'goal', id: U.sel && U.sel.id }, 1, !U.sel)),
    hike(l) {
      if (!U.sel) { const only = l.hikes.every((x) => x.to === v.end) && l.why.find((x) => x.why.startsWith('마지막')); return ttl('갈 장소를 골라 주세요', only ? esc(only.why) + '.' : '굵은 테두리 장소로 갈 수 있어요.' + (l.hikes.some((x) => x.fire) ? ' ' + ic('fire') + ' 표시는 모닥불을 써요.' : '')); }
      const to = U.sel.id, t = site(to), w = l.hikes.filter((x) => x.to === to), hk = me().hikers, y = l.why.find((x) => x.to === to), cr = crew(to);
      if (!w.length) return ttl(esc(t.name), esc(t.text)) + '<p class="wn">' + (y ? esc(y.why) + '.' : '이미 지나온 곳이에요. 앞으로만 갈 수 있어요.') + '</p>';
      const o = w.find((x) => x.h === U.h) || w[0], two = w.length > 1 && hk[0] !== hk[1], ord = w.slice().sort((a, b) => hk[a.h] - hk[b.h]);
      return ttl(esc(t.name), esc(t.text) + (t.weather ? ' <b>날씨 ' + KN[t.weather] + ' 1개도 주워요.</b>' : '') + perk((e) => (e.k === 'site' && e.at === t.kind) || (e.k === 'weather' && e.x === t.weather))) + (o.fire ? '<p class="wn">' + ic('fire') + '모닥불을 써야 해요. 도착점에 닿으면 다시 켜져요.</p>' : '') + (cr.length && to < v.end ? '<p class="sub">여기 있는 사람: ' + cr.map((x) => esc(name(x.s))).join(', ') + '</p>' : '') +
        (two ? '<div class="seg" role="group" aria-label="보낼 등산객">' + ord.map((x, i) => '<button type="button" data-a="hk" data-h="' + x.h + '" data-f="hk' + x.h + '" aria-pressed="' + (x.h === o.h) + '">' + (i ? '앞' : '뒤') + ' 등산객 (' + esc(site(hk[x.h]).name) + ')</button>').join('') + '</div>' : hk[0] !== hk[1] ? '<p class="sub">' + esc(site(hk[o.h]).name) + '에 있는 등산객이 가요.</p>' : '') + acts(btn(to === v.end ? '도착점으로 가기' : '이 장소로 가기', { t: 'hike', h: o.h, to }, 1));
    },
    fill: (l) => ttl('이번 차례에 얻은 물 ' + l.n + '개를 어디에 담을까요?', '물통에 1개 부으면 효과를 바로 써요.' + perk((e) => e.k === 'fill')) + '<div class="ops">' + l.fill.map((id) => '<button type="button" class="op do" data-a="send" data-f="f' + id + '" data-m="' + esc(JSON.stringify({ t: 'fill', id })) + '">' + ic('can') + '<span class="tx"><b>' + esc(C(id).name) + ' 채우기</b><small>' + esc(canSh(id)) + '</small></span></button>').join('') + '</div>' + acts(btn('배낭에 ' + l.n + '개 넣기', { t: 'keep' })),
    deck(l) {
      const s = U.sel && U.sel.id, ph = s === 'photo';
      return ttl('물통이나 사진 중 하나를 골라 주세요') + '<div class="ops">' + l.canteens.map((id) => opt(id, 'can', C(id).name, canSh(id))).join('') + (l.photo ? opt('photo', 'cam', '사진 1장', '자원 ' + l.photo.cost + '개를 내고 1점' + (v.camera === v.me ? '' : ', 카메라도 가져와요')) : '') + '</div>' + (ph ? photoPick(l.photo.cost) : '') + acts(ph ? photoBtn(l.photo.cost) : btn('물통 가져가기', { t: 'canteen', id: s }, 1, !s), skip());
    },
    draw: (l) => ttl('가져갈 물통을 골라 주세요', '고른 뒤 물 1개도 얻어요.') + '<div class="ops">' + l.canteens.map((id) => opt(id, 'can', C(id).name, canSh(id))).join('') + '</div>' + acts(btn('물통 가져가기', { t: 'canteen', id: U.sel && U.sel.id }, 1, !U.sel), skip()),
    photo: (l) => ttl('사진을 1장 찍을까요?', (v.ctx === 'season' ? '계절이 끝나 카메라를 가진 사람이 찍을 차례예요. ' : '') + '자원 ' + l.photo.cost + '개를 내면 1점이에요.' + (v.ctx === 'site' && v.camera !== v.me ? ' 카메라도 가져와요.' : '')) + photoPick(l.photo.cost) + acts(photoBtn(l.photo.cost), skip()),
    give: (l) => ttl('야생동물로 바꿀 자원을 골라 주세요', '누르면 1개를 내고 야생동물 1개를 받아요.') + '<div class="acts w">' + l.give.map((k) => btn(ic(k) + KN[k] + ' 1개', { t: 'give', k })).join('') + '</div>' + acts(skip()),
    swap(l) {
      const n = U.pay.length, ok = n > 0 && n === U.get.length;
      return ttl('자원을 ' + l.swap.max + '개까지 바꿀 수 있어요', ok ? say(count(U.pay)) + ' → ' + say(count(U.get)) : '서로 다른 종류를 같은 수로 골라 주세요.') + picker('pay', '낼 자원', K, l.swap.max, me().tok, U.get) + picker('get', '받을 자원', l.swap.take, l.swap.max, null, U.pay) + acts(btn('바꾸기', { t: 'swap', give: count(U.pay), take: count(U.get) }, 1, !ok), skip());
    },
    pick: (l) => ttl('받을 자원을 골라 주세요') + acts(...l.pick.map((k) => btn(ic(k) + KN[k] + ' 1개 받기', { t: 'pick', k }))),
    copy(l) {
      const t = U.sel && site(U.sel.id);
      return (t ? ttl(esc(t.name) + ' 효과 쓰기', esc(t.text)) : ttl('효과를 쓸 장소를 골라 주세요', '등산객이 서 있는 다른 장소예요.')) + acts(btn(l.cost ? '물 1개 내고 쓰기' : '효과 쓰기', { t: 'copy', pos: U.sel && U.sel.id }, 1, !t), skip());
    },
    discard: (l) => ttl('배낭이 넘쳐요. ' + l.discard + '개를 버려 주세요') + picker('pay', '버릴 자원', K, l.discard, me().tok) + acts(btn(l.discard + '개 버리기', { t: 'discard', drop: count(U.pay) }, 1, U.pay.length !== l.discard)),
    act(l) {
      const s = U.sel, only = v.ctx === 'market' ? 'g' : v.ctx === 'can' ? 'r' : '';
      if (!s) return ttl(only === 'g' ? '살 장비를 골라 주세요' : only === 'r' ? '예약할 공원을 골라 주세요' : '공원이나 장비를 하나 골라 주세요', only === 'g' ? '이번에는 햇살 1개를 깎아 줘요.' : only ? '예약한 공원은 나중에 방문해요.' + perk((e) => e.k === 'reserve') : v.ctx === 'end' ? [v.flagFree && '지금 예약하면 앞장 깃발을 받아요.', v.gearSale && '장비는 햇살 1개를 깎아 줘요.'].filter(Boolean).join(' ') || '방문 · 예약 · 구입 중 하나를 할 수 있어요.' : '방문 · 예약 · 구입 중 하나를 할 수 있어요.') + acts(skip());
      if (s.t === 'gear') { const g = l.gear.find((x) => x.id === s.id); return ttl(esc(C(s.id).name), esc(C(s.id).text)) + (g ? '' : '<p class="wn">' + esc(l.why[s.id]) + '.</p>') + acts(btn(g ? '햇살 ' + g.cost + '개로 사기' : '햇살이 모자라요', { t: 'gear', id: s.id }, 1, !g), skip()); }
      const rv = l.reserve.includes(s.id), rp = rv ? perk((e) => e.k === 'reserve') : '', flag = (rv && v.ctx === 'end' && v.flagFree ? '예약하면 앞장 깃발도 받아요.' : '') + rp.replace('효과로', '예약 효과로');
      if (s.id === 'deck') return ttl('더미 맨 위 공원', '어떤 공원인지 모르는 채로 예약해요. ' + flag) + acts(btn('예약하기', { t: 'reserve', id: 'deck' }, 1), skip());
      const c = C(s.id), o = l.visit.find((x) => x.id === s.id), sub = o ? o.pay.a - o.cost.a : 0;
      return ttl(esc(c.name) + ' · ' + c.pts + '점', where(c) + (c.gift ? ' · 방문하면 ' + KN[c.gift] + ' 1개를 받아요' : '')) + (o ? '<p class="sub payl">방문 비용 ' + toks(o.pay) + (sub ? ' 야생동물 ' + sub + '개로 대신 내요.' : '') + perk((e) => e.k === 'visit') + '</p>' : only ? '' : '<p class="wn">자원이 ' + short(s.id) + '개 모자라 방문은 못 해요.</p>') + (flag ? '<p class="sub">' + flag + '</p>' : '') + acts(o && btn('방문하기', { t: 'visit', id: s.id }, 1), rv && btn('예약하기', { t: 'reserve', id: s.id }, !o), skip());
    }
  };
  function panel() {
    if (v.over) { const g = v.me >= 0 && v.goal && C(v.goal); return g ? ttl('개인 목표 ' + v.goalNow + '점', esc(g.name) + ' · ' + esc(g.text)) : ''; }
    if (v.phase === 'pause') return v.season < v.seasons ? ttl(v.season + '번째 계절이 끝났어요', '다음 계절에는 ' + esc(name(v.first)) + '님이 먼저 걸어요.') : '';
    if (!my()) return '';
    return D[v.phase](v.legal);
  }

  /* ---------- 자세히 보기 ---------- */
  const inSheet = (title, h, on) => { shut = ctx.sheet(title, '<div class="g-parks-sheet">' + h + '</div>', on); };
  function people(s0) {
    const list = (t, a) => '<dt>' + t + '</dt><dd>' + (a.length ? a.join('<br>') : '없음') + '</dd>';
    inSheet('사람들', v.players.map((p, s) => '<section data-s="' + s + '"><h3>' + meeple(s) + '<span>' + esc(name(s)) + (s === v.me ? ' (나)' : '') + '</span><b>' + p.score + '점</b></h3><p class="toks">' + K.map((k) => '<span class="tk" role="img" aria-label="' + KN[k] + ' ' + p.tok[k] + '">' + ic(k) + p.tok[k] + '</span>').join('') + '</p><p class="cap">배낭 ' + p.total + '/' + p.cap + ' · 모닥불 ' + (p.fire ? '켜짐' : '꺼짐') + ' · 사진 ' + p.photos + '장' + (p.camera ? ' · 카메라' : '') + (p.first ? ' · 앞장 깃발' : '') + '</p><dl>' +
      (p.goal ? list('목표', [esc(C(p.goal).name) + ' ' + p.goalPts + '점']) : '') + list('방문', p.parks.map((id) => esc(C(id).name) + ' ' + C(id).pts + '점')) + list('예약', p.reserved.map((id) => esc(C(id).name) + ' ' + C(id).pts + '점')) + list('물통', p.canteens.map((c) => esc(C(c.id).name) + (c.full ? ' (채움)' : ' (비었음)') + ' <small>' + esc(canTx(c.id)) + '</small>')) + list('장비', p.gear.map((id) => esc(C(id).name) + ' <small>' + esc(C(id).text) + '</small>')) + '</dl></section>').join(''),
      (el) => { const t = el.querySelector('section[data-s="' + s0 + '"]'); if (t && s0 > 0) t.scrollIntoView({ block: 'start' }); });
  }
  function tip(k) {
    const p = me(); ctx.toast(k === 'bag' ? '배낭에 자원 ' + p.total + '개가 있어요. ' + p.cap + '개까지 담아요.' : k === 'fire' ? (p.fire ? '모닥불이 켜져 있어요. 누가 있는 장소에 한 번 들어갈 수 있어요.' : '모닥불이 꺼졌어요. 내 등산객이 도착점에 닿으면 다시 켜져요.') : KN[k] + ' ' + p.tok[k] + '개' + (k === 'a' ? '. 공원 비용에서 모자란 자원 대신 낼 수 있어요.' : k === 's' ? '. 공원 비용과 장비 값으로 내요.' : '. 공원을 방문할 때 내요.'));
  }

  /* ---------- 누르기 ---------- */
  function send(m) {
    if (busy) return; busy = true; pk.classList.add('busy'); const free = () => { busy = false; pk.classList.remove('busy'); };
    ctx.send(m).then(() => { clearTimeout(tm); if (busy) tm = setTimeout(free, 1500); }, free);   // 새 판이 오면 update 가 먼저 풀어요
  }
  /** 키보드로 골랐으면 고르기 칸으로 초점을 옮김 (Esc 로 되돌아옴) */
  const pick = (t, id, el) => { U.sel = U.sel && U.sel.t === t && U.sel.id === id ? null : { t, id }; U.h = null; paint(); if (U.sel && el) { U.at = el; reveal(root.querySelector('[data-f="' + el + '"]')); if (kb) $('.pn').focus({ preventScroll: true }); } };
  const A = {
    send: (d) => send(JSON.parse(d.m)), log: () => inSheet('지난 일', '<ol class="logs">' + v.log.slice().reverse().map((x) => '<li' + (x.s < 0 ? ' class="sys"' : ' style="--c:' + color(x.s) + '"') + '>' + say1(x) + '</li>').join('') + '</ol>'),
    who: (d) => people(+d.s), tip: (d) => tip(d.k), tab: (d) => { U.tab = d.t; paint(); }, opt(d) { pick('opt', d.id); if (v.phase === 'deck' && v.legal.photo) { U.pay = auto(v.legal.photo.cost); paint(); } }, hk: (d) => { U.h = +d.h; paint(); },
    site(d) {
      const p = +d.p, l = L(), t = site(p); if ((l.hikes && p > 0) || (l.copy && l.copy.includes(p))) return pick('site', p, 'site' + p);
      const cr = crew(p); inSheet(t.name, '<p>' + esc(t.text) + '</p>' + (t.weather ? '<p>날씨 자원 ' + KN[t.weather] + ' 1개가 놓여 있어요. 처음 온 사람이 주워요.</p>' : '') + '<p class="cap">' + (cr.length ? '여기 있는 등산객: ' + cr.map((x) => esc(name(x.s)) + ' ' + x.c + '명').join(', ') : '지금은 아무도 없어요.') + '</p>');
    },
    park(d) {
      const id = d.id; if (canPark(id)) return pick('park', id, id);
      const c = C(id); inSheet(c.name, scene(c.scene) + '<p>' + where(c) + ' · <b>' + c.pts + '점</b></p><p>방문 비용 ' + toks(costOf(id), v.me >= 0 ? me().tok : null) + '</p>' + (c.gift ? '<p>방문하면 ' + KN[c.gift] + ' 1개를 바로 받아요.</p>' : '') + (v.me >= 0 && short(id) ? '<p class="wn">자원이 ' + short(id) + '개 모자라요. 야생동물은 모자란 자원 대신 낼 수 있어요.</p>' : '') + '<p class="cap">도착점이나 탐방 안내소에서 방문하거나 예약해요.</p>');
    },
    gear(d) { if (canGear(d.id)) return pick('gear', d.id, d.id); const c = C(d.id); inSheet(c.name, '<p>' + esc(c.text) + '</p><p>값 ' + toks({ s: price(d.id) }) + '</p><p class="cap">도착점 · 탐방 안내소 · 산 아래 장터에서 사요.</p>'); },
    add(d, b) { const q = U[b.closest('.pick').dataset.b], l = L(), n = l.swap ? l.swap.max : l.discard || l.photo.cost; if (q.length >= n) q.shift(); q.push(d.k); paint(); },
    del(d, b) { U[b.closest('.pick').dataset.b].splice(+d.i, 1); paint(); }
  };
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && v && !b.disabled) { kb = e.detail === 0; A[b.dataset.a](b.dataset, b); } }, { signal: off.signal });
  $('.pn').addEventListener('keydown', (e) => { const t = e.key === 'Escape' && U.sel && U.at && root.querySelector('[data-f="' + U.at + '"]'); if (t) { reveal(t); t.focus({ preventScroll: true }); } });
  /** 단추가 사라져 초점을 잃었으면 다음에 고를 자리로 */
  const HOME = () => { const l = L(); return !my() || l.hikes || l.copy ? '.trail' : l.reserve ? '.m-' + U.tab : '.pn'; };
  function refocus(lost, fresh) {
    const a = document.activeElement, idle = a === document.body || (a.tabIndex < 0 && pk.contains(a));
    if (lost ? idle : fresh && my() && idle && a !== document.body) $(HOME()).focus({ preventScroll: true });
  }
  /** 많은 자원부터 미리 골라 둠 (야생동물은 맨 나중) */
  const auto = (n) => { const t = { ...me().tok }, r = []; while (r.length < n) { const k = K.filter((x) => t[x] > 0).sort((a, b) => (a === 'a') - (b === 'a') || t[b] - t[a])[0]; if (!k) break; t[k]--; r.push(k); } return r; };
  /** 고를 것이 위 막대나 아래 칸에 가렸으면 보이게 옮김 */
  function reveal(el) {
    if (!el) return; const r = el.getBoundingClientRect(), st = document.querySelector('.status'), dk = $('.dock'), side = getComputedStyle($('.side')).display !== 'contents';
    const top = (st && getComputedStyle(st).position === 'sticky' ? 104 : 48) + 8, bot = (side ? innerHeight : dk.getBoundingClientRect().top) - 8, y = r.top < top ? r.top - top : r.bottom > bot ? Math.min(r.bottom - bot, r.top - top) : 0;
    if (y) scrollBy({ top: y, behavior: ctx.reduced ? 'auto' : 'smooth' });
  }

  function paint() {
    pk.dataset.tab = v.me < 0 && U.tab === 'mine' ? 'parks' : U.tab; pk.classList.toggle('watch', v.me < 0);
    put('.head', head()); put('.who', who()); $('.who').style.setProperty('--n', v.n); put('.trail', trail()); put('.res', res()); put('.pn', panel());
    const lg = v.log[v.log.length - 1]; put('.tick', lg ? '<span>' + say1(lg) + '</span><small>지난 일</small>' : '');
    put('.mtabs', [['parks', '공원'], ['gear', '장비'], ['can', '물통'], ...(v.me >= 0 ? [['mine', '내 카드']] : [])].map((x) => '<button type="button" data-a="tab" data-t="' + x[0] + '" data-f="t' + x[0] + '" aria-pressed="' + (U.tab === x[0]) + '" class="' + (U.tab === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join(''));
    put('.m-parks', parks()); put('.m-gear', gears()); put('.m-can', cans()); put('.mine', mine());
    $('.dock').hidden = v.me < 0 && !panel(); $('.pn').hidden = !$('.pn')._h; $('.res').hidden = v.me < 0;
  }
  function update(nv, r) {
    const j = JSON.stringify([nv, r]); if (j === last) return; last = j;
    const old = v; v = nv; room = r; busy = false; clearTimeout(tm); pk.classList.remove('busy');
    const k = JSON.stringify([v.season, v.phase, v.ctx, v.turn, v.legal || 0]), fresh = k !== dkey;
    if (fresh) {                                                    // 새로 고를 때만 고른 값을 비움
      dkey = k; U.sel = U.at = null; U.h = null; U.get = []; const l = L(), n = l.photo && v.phase === 'photo' ? l.photo.cost : l.discard || 0; U.pay = n ? auto(n) : [];
      if (l.reserve) U.tab = v.ctx === 'market' ? 'gear' : 'parks';
    }
    const evs = v.ev.filter((e) => e.n > seen); let mv = null;
    evs.forEach((e) => { if (e.k === 'season') U.last = null; if (e.k === 'hike') { mv = e; U.last = e; } if (old) { if (e.k === 'hike') ctx.sfx('chip'); else if (['visit', 'reserve', 'gear', 'canteen', 'photo'].includes(e.k)) ctx.sfx('card'); } });
    seen = Math.max(seen, ...v.ev.map((e) => e.n), 0);
    const inPn = $('.pn').contains(document.activeElement); paint(); refocus(inPn, fresh);
    if (old && mv && !ctx.reduced && old.season === v.season) {        // 등산객이 걸어온 길
      const a = $('[data-p="' + old.players[mv.s].hikers[mv.h] + '"]'), b = $('[data-p="' + mv.to + '"]'), m = b && b.querySelector('.mp[data-s="' + mv.s + '"]');
      if (a && m) { const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); m.animate([{ transform: 'translate(' + (x.left - y.left) + 'px,' + (x.top - y.top) + 'px)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,0,0,1)' }); }
    }
    if (old && v.me >= 0 && old.me === v.me) K.forEach((q) => {        // 내 자원이 늘고 준 만큼 잠깐 표시
      const d = v.players[v.me].tok[q] - old.players[v.me].tok[q]; if (!d) return; const b = $('.rs[data-k="' + q + '"]'); b.querySelectorAll('.dl').forEach((x) => x.remove()); const i = document.createElement('i'); i.className = 'dl' + (d < 0 ? ' neg' : ''); i.setAttribute('aria-hidden', 'true'); i.textContent = (d > 0 ? '+' : '−') + Math.abs(d); b.appendChild(i);
      i.animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 1800 }).onfinish = () => i.remove();
    });
    if (fresh && my() && room.status === 'play') { const l = L(); if (!l.reserve && matchMedia('(max-height:480px)').matches && innerWidth > innerHeight) reveal($('.main')); else if (l.hikes || l.copy) reveal($('.trail')); else if (l.reserve) reveal($('.mk.m-' + U.tab)); }
  }
  return { update, destroy() { off.abort(); clearTimeout(tm); if (shut) shut(); root.getAnimations({ subtree: true }).forEach((a) => a.cancel()); root.innerHTML = ''; } };
}
export default { mount, rules };
