/* 참새 마작 — 게임 화면. 규칙 판정은 서버가 하고, 여기서는 view 를 그리고 고른 것을 보냄 (형식: board_rt/규격.txt) */
const HATSU = 9, CHUN = 10, WIND = ['동', '남', '서', '북'];
const kind = t => t >> 2, isRed = t => t >= 40 || (t < 36 && t % 4 === 0);
const kname = k => k < 9 ? String(k + 1) : k === HATSU ? '발' : '중';
const tname = t => (isRed(t) && t < 36 ? '빨간 ' : '') + kname(kind(t));
const ITEM = { seq: '이어진 셋', tri: '같은 셋', tan: '탕야오', cha: '찬타', dora: '도라', aka: '빨간 패', green: '올그린', chin: '친야오', red: '슈퍼레드' };
/** '3 4 5r 발' → 패 번호 (r = 빨간 패) */
const T = s => { const n = {}; return s.split(' ').map(x => { const k = x[0] === '발' ? HATSU : x[0] === '중' ? CHUN : +x[0] - 1; if (x[1] === 'r') return k * 4; n[k] = (n[k] || 0) + 1; return k * 4 + (k < 9 ? n[k] : n[k] - 1); }); };

/* ── 패 그림: 60×84 칸. 앞면(아이보리) 아래로 옆면과 초록 등이 보이는 두꺼운 패. 그림은 모두 여기서 그린 것 ── */
const G = '#0B7344', R = '#C1212B', INK = '#2A2622';
const P = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`, L = (d, s, w) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}"/>`;
/** 대나무 한 마디: 가운데가 (x, y), 높이 h, 기울기 a */
const stick = (x, y, c, h = 21, a = 0) => { const t = h / 2; return `<g transform="translate(${x} ${y})rotate(${a})"><rect x="-3.6" y="${-t}" width="7.2" height="${h}" rx="3.2" fill="${c}"/><rect x="-4.700" y="${-t}" width="9.400" height="3.600" rx="1.800" fill="${c}"/><rect x="-4.700" y="-1.800" width="9.400" height="3.600" rx="1.800" fill="${c}"/><rect x="-4.700" y="${t - 3.6}" width="9.400" height="3.600" rx="1.800" fill="${c}"/><path d="M-.9 ${-t + 5}V-3.200M-.9 3.200V${t - 5}" stroke="#fff" stroke-opacity=".6" stroke-width="1.300" fill="none"/></g>`; };
/** 1번: 가지에 앉은 참새 (옆모습) */
const sparrow = r => {
  const cap = r ? R : '#8C4A1E', back = r ? '#A5161F' : '#A86532', wing = r ? '#8E0F18' : G, belly = r ? '#F6CFCB' : '#F3E3C6', dark = r ? '#7A0A12' : INK, leg = R, leaf = r ? R : G;
  return P('M41 47L55 57L51 60L37 54Z', wing) + P('M43 45L54 51L50 53Z', back)
    + P('M13 38C12 27 20 20 28 21C35 22 37 27 40 33C45 39 47 45 43 52C38 60 25 61 19 54C15 49 13 44 13 38Z', belly) + P('M13 36C11 25 19 18 27 19C35 20 38 26 40 32C36 36 32 33 28 31C23 29 17 31 13 36Z', cap)
    + P('M27 33C35 31 43 38 46 50C38 55 28 50 26 42C25 38 25 35 27 33Z', back) + P('M29 38C35 37 41 42 44 50C37 52 31 48 29 38Z', wing) + L('M33 41C36 43 38 45 40 49', belly, 1.4)
    + P('M14 31L6 34L14 37Z', dark) + `<circle cx="20" cy="30" r="2.300" fill="${dark}"/><circle cx="19.300" cy="29.300" r=".8" fill="#fff"/>` + P('M15 37C19 36 21 39 20 43C17 43 15 41 15 37Z', dark) + `<circle cx="25" cy="36" r="2" fill="${dark}"/>`
    + L('M26 58V65M33 58V65', leg, 2.2) + L('M10 66.500C22 63.500 38 69 51 64.500', leaf, 3) + P('M48 64C49 58 54 57 56 58C56 63 53 66 48 64Z', leaf);
};
const hatsu = c => `<g fill="none" stroke="${c}" stroke-width="3.300" stroke-linecap="round" stroke-linejoin="round">${['M18 20H28C26 28 20 34 11 38', 'M15 25L21 29', 'M34 17C37 27 42 33 50 37', 'M43 18L38 23', 'M49 24L42 28', 'M23 35H37', 'M16 42H28V48H17L15 55H28C28 62 26 66 20 65', 'M36 42V46C36 49 34 51 32 52M36 42H45V48C45 50 47 50 49 50', 'M33 55H47C44 62 39 66 32 68', 'M36 58C40 63 44 66 50 68'].map(d => `<path d="${d}"/>`).join('')}</g>`;
const chun = c => `<g fill="none" stroke="${c}" stroke-linejoin="round" stroke-linecap="round"><path d="M14 30H46V50H14Z" stroke-width="5.500"/><path d="M30 17V69" stroke-width="6"/></g>`;
const AT = {
  2: [[30, 28], [30, 54]], 3: [[30, 28], [19, 54], [41, 54]], 4: [[19, 28], [41, 28], [19, 54], [41, 54]], 5: [[17, 28], [43, 28], [30, 41, 1], [17, 54], [43, 54]],
  6: [[16, 28], [30, 28], [44, 28], [16, 54], [30, 54], [44, 54]], 7: [[30, 22.500, 1], [16, 41], [30, 41], [44, 41], [16, 60], [30, 60], [44, 60]],
  8: [[14, 28], [46, 28], [24.5, 29, 0, -28], [35.5, 29, 0, 28], [14, 54], [46, 54], [24.5, 53, 0, 28], [35.5, 53, 0, -28]], 9: [[16, 22.5], [30, 22.5, 1], [44, 22.5], [16, 41], [30, 41, 1], [44, 41], [16, 60], [30, 60, 1], [44, 60]],
};
const art = (k, r) => k === HATSU ? hatsu(G) : k === CHUN ? chun(R) : k === 0 ? sparrow(r) : AT[k + 1].map(([x, y, red, a]) => stick(x, y, r || red ? R : G, k === 6 || k === 8 ? 17 : 22, a || 0)).join('');
const slab = `<rect x=".5" y="6" width="59" height="77.500" rx="8" fill="#0E6B49"/><rect x=".5" y="4" width="59" height="75" rx="8" fill="#D9CDB0"/>`;
const FACES = [...Array.from({ length: 11 }, (_, k) => [k, k === CHUN]), ...Array.from({ length: 9 }, (_, k) => [k, true])];
const sprite = p => `<svg width="0" height="0" class="sj-sp" aria-hidden="true"><defs>${FACES.map(([k, r]) => `<g id="${p}${k}${r ? 'r' : ''}">${slab}<rect x=".5" y=".5" width="59" height="74" rx="8" fill="${r ? '#FFF4EE' : '#FFFDF5'}" stroke="#B9AC8C"/><g transform="translate(2.400 .8)scale(.92)">${art(k, r)}</g>${r ? `<path d="M41 1H51.500A8 8 0 0 1 59.500 9V19.500Z" fill="${R}"/><path d="M52.500 4.500L55.500 7.500L52.500 10.500L49.500 7.500Z" fill="#fff"/>` : ''}</g>`).join('')}
<g id="${p}b"><rect x=".5" y="6" width="59" height="77.500" rx="8" fill="#D9CDB0"/><rect x=".5" y=".5" width="59" height="76" rx="8" fill="#14825A" stroke="#0A5239"/><path d="M8 11Q8 8 11 8H49Q52 8 52 11V66Q52 69 49 69H11Q8 69 8 66Z" fill="none" stroke="#4FAE88" stroke-width="1.500"/><path d="M30 24L41 38.500L30 53L19 38.500Z" fill="#4FAE88"/></g></defs></svg>`;
let digits = 1; try { digits = localStorage.getItem('jmb_sj_num') === '0' ? 0 : 1; } catch (e) { /* 저장소를 못 쓰면 켠 채로 */ }
const face = (t, p = 'sj') => { const k = kind(t); return `<svg class="tl" viewBox="0 0 60 84" aria-hidden="true"><use href="#${p}${k}${isRed(t) ? 'r' : ''}"/>${digits ? `<text class="dg" x="4.500" y="15.500"${isRed(t) ? ` fill="${R}"` : ''}>${kname(k)}</text>` : ''}</svg>`; };
const back = (p = 'sj') => `<svg class="tl" viewBox="0 0 60 84" aria-hidden="true"><use href="#${p}b"/></svg>`;
const pic = (t, p, x = '') => `<span class="t${x}" role="img" aria-label="${tname(t)}">${face(t, p)}</span>`;
const row = (s, p) => `<span class="ex">${s.split(' | ').map(g => `<span>${T(g).map(t => pic(t, p)).join('')}</span>`).join('')}</span>`;

/* 점수표: 창과 규칙이 함께 씀 */
const TABLE = [
  ['이어진 셋', '1', '숫자가 하나씩 커지는 셋', '4 5 6'], ['같은 셋', '2', '똑같은 패 셋. 빨간 패도 같은 숫자로 쳐요', '발 발 발'],
  ['빨간 패', '1개마다 1', '귀퉁이에 빨간 표시가 있는 패. 중은 모두 빨간 패', '7r 중'], ['도라', '1개마다 1', '판마다 정해지는 보너스 패와 같은 패', ''],
  ['탕야오', '1', '여섯 개가 모두 2~8', '2 3 4 | 6 6 6'], ['찬타', '2', '두 묶음에 모두 1 · 9 · 발 · 중이 들어감', '1 2 3 | 발 발 발'],
];
const BIG = [['올그린', '10', '초록으로만 된 2 · 3 · 4 · 6 · 8 · 발만. 빨간 패는 안 돼요', '2 3 4 | 발 발 발'], ['친야오', '15', '1 · 9 · 발 · 중만', '1 1 1 | 9 9 9'], ['슈퍼레드', '20', '여섯 개가 모두 빨간 패', '7r 8r 9r | 중 중 중']];
const tableHtml = (p, dora) => { const tr = ([a, b, c, e]) => `<li><b>${a}</b><strong>${b}점</strong><p>${c}</p>${e ? row(e, p) : dora == null ? '' : `<span class="ex"><span>${pic(dora, p)}</span></span>`}</li>`; return `<ul class="pt">${TABLE.map(tr).join('')}</ul><h3>특별한 손</h3><p>이 점수에는 이어진 셋 · 같은 셋 점수만 더해요. 빨간 패 · 도라 · 탕야오 · 찬타는 안 더해요.</p><ul class="pt">${BIG.map(tr).join('')}</ul>`; };

const num = x => x < 0 ? '−' + -x : '' + x, sign = x => x > 0 ? '+' + x : x < 0 ? num(x) : '±0';

function mount(root, ctx) {
  const esc = ctx.esc;
  let v = null, room = null, pick = null, sent = null, heard = -1, close = null, since = 0, picked = 0, tip = null, asking = false;
  root.innerHTML = sprite('sj') + '<div class="w"><section class="tb" aria-label="탁자"></section><section class="me"><div class="wt"></div><div class="ac x-act"></div><div class="hd" role="group" aria-label="내 패"></div></section><aside class="sd"></aside><section class="rs" aria-label="이번 판 결과"></section><div class="fx" aria-hidden="true"></div></div>';
  const w = root.lastElementChild, [tb, meBox, sd, rs, fx] = w.children, [wt, ac, hd] = meBox.children;

  const live = () => !ctx.reduced && !document.hidden && !!w.animate, timers = new Set();
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (v) f(); }, ms); timers.add(t); };
  const nm = i => i === v.me ? '나' : esc(ctx.name(i)), who = i => i === v.me ? '내가' : `${esc(ctx.name(i))}님이`;
  const av = i => `<i class="av s${i % 4}" style="--c:${ctx.color(i)}" aria-hidden="true">${esc([...String(ctx.name(i))][0] || '?')}</i>`;
  const mine = () => v.me >= 0 && v.pend.includes(v.me), claim = () => mine() && v.legal && v.legal.k === 'claim', turn = () => mine() && v.legal && v.legal.k === 'turn';
  const sig = () => [v.no, v.turnNo, v.phase, v.legal ? v.legal.k : '', v.held, v.called].join(), busy = () => sent !== null && sent === sig();
  const put = (el, h) => { if (el.__h !== h) { el.__h = h; el.innerHTML = h; } };

  /* ── 탁자 ── */
  // 자리 이름: 나 b, 다음 차례가 오른쪽(원작처럼 반시계로 돎)
  const SPOT = { 2: ['t'], 3: ['r', 'l'], 4: ['r', 't', 'l'], 5: ['r', 'tr', 'tl', 'l'] };
  const base = () => Math.max(0, v.me);
  function pile() {      // 섞어 둔 더미: 남은 수만큼 흩어 놓음 (자리는 번호로 정해서 그대로 있음)
    let h = '';
    for (let i = 0; i < v.wall; i++) { const q = (i * 13) % 36, c = q % 9, r = Math.floor(q / 9), a = (i * 73 + 19) % 41; h += `<i style="--x:${(c * 11 + (a % 5) + (r % 2) * 4).toFixed(0)}%;--y:${(r * 24 + (a % 9)).toFixed(0)}%;--r:${a - 20}deg"></i>`; }
    return h;
  }
  const mid = () => `<div class="mid x-top"><p class="wd"><b>${WIND[v.wind]} ${v.kyoku}국</b><span>${v.no}/${v.hands}판</span></p>
    <div class="dr" title="도라: 이 패와 같은 패는 하나에 1점"><span class="dm">${pic(v.dora, 'sj', ' dt')}</span><b>도라</b></div>
    <div class="pl" role="img" aria-label="남은 패 ${v.wall}개"><div>${pile()}</div><b>남은 패 ${v.wall}</b></div>
    <button type="button" class="btn" data-a="score">점수표</button></div>`;
  function seat(i, spot) {
    const q = v.players[i], st = room.seats[i] || {}, off = st.afk ? '자동' : st.on === false && !st.bot ? '끊김' : '', on = v.phase === 'play' && v.turn === i;
    const rv = q.river.map((t, k) => pic(t, 'sj', v.last && v.last.s === i && k === q.river.length - 1 ? ' last' : '')).join('');
    return `<li class="s s-${spot}${i === v.me ? ' my' : ''}" data-s="${i}"><div class="who x-p${on ? ' on' : ''}${i === v.me ? ' me' : ''}">${av(i)}<span class="nm"><b>${nm(i)}</b><span class="pt_"><b>${q.score}</b>점${q.dealer ? '<em class="dl">선</em>' : ''}${off ? `<em class="off">${off}</em>` : ''}</span></span>${on ? '<span class="vh">고르는 중</span>' : ''}</div>
      ${i === v.me ? '' : `<div class="bk" aria-hidden="true">${'<i></i>'.repeat(q.hand)}</div>`}<div class="rv" role="group" aria-label="${nm(i)} 버린 패">${rv}</div></li>`;
  }
  const table = () => { const b = base(), sp = SPOT[v.n]; return mid() + `<ul class="sts">${sp.map((s, k) => seat((b + 1 + k) % v.n, s)).join('')}${seat(b, 'b')}</ul>`; };

  /* ── 기다리는 패 ── */
  const amDealer = () => v.me >= 0 && v.players[v.me].dealer;
  function wait(x, _, all) {
    const n = x.n, r = x.r, ok = q => q && q.pts >= v.need, best = Math.max(n ? n.pts : 0, r ? r.pts : 0), left = (n ? n.left : 0) + (r ? r.left : 0);
    const cls = !ok(n) && !ok(r) ? 'low' : x.own ? 'own' : 'ok';
    const pts = ok(n) || !ok(r) ? (n && r && n.pts !== r.pts ? `${n.pts}~${r.pts}점` : `${best}점`) : `${r.pts}점`;
    const why = cls === 'low' ? `${v.need - best}점 ${all.length > 2 ? '부족' : '모자라요'}` : x.own ? (all.length > 2 ? '쯔모만 돼요' : '버린 패라 쯔모만') : ok(n) ? `남은 ${left}개` : `빨강만 ${r.left}개`;
    return `<li class="${cls}">${pic(x.k * 4 + (x.k === CHUN || !n ? 0 : 1), 'sj')}<span><b><i aria-hidden="true">${cls === 'ok' ? '○' : cls === 'own' ? '△' : '✕'}</i> ${pts}</b><small>${why}</small></span></li>`;
  }
  function waiting() {
    if (v.me < 0) return '<p class="see">구경하는 중이에요. 손에 든 패는 보이지 않아요.</p>';
    const sel = turn() && pick !== null && v.legal.after[pick], a = sel || (turn() ? null : { waits: v.waits, miss: v.miss });
    if (!a) {
      const r = Object.values(v.legal.after).some(x => x.waits.some(good));
      return `<p>${v.legal.low ? `<b>모양은 됐지만 ${v.legal.low.pts}점이에요.</b> ${v.need}점이 되어야 날 수 있어요.` : r ? '<b class="mk">대기</b> 표시를 버리면 하나만 더 오면 나요.' : '세 개씩 두 묶음, 5점 이상을 만들어요. 필요 없는 패를 버려요.'}</p>`;
    }
    const h = sel ? `${tname(pick)} 버리면` : '기다리는 패';
    if (!a.waits.length) return `<p><b>${sel ? h + ' ' : ''}${a.miss}개 더 필요해요.</b> ${a.miss === 1 ? '그런데 그 패가 이제 없어요.' : '이어진 셋이나 같은 셋을 두 묶음 모아요.'}</p>`;
    return `<h3>${h}${amDealer() ? '<small>선은 나면 +2점</small>' : ''}</h3><ul class="ws">${a.waits.map(wait).join('')}</ul>`;
  }
  const good = x => (x.n && x.n.pts >= v.need) || (x.r && x.r.pts >= v.need);

  /* ── 내 패 · 단추 ── */
  function hand() {
    if (v.me < 0) return '';
    const my = turn(), b = (t, x = '') => { const g = my && v.legal.after[t].waits.some(good); return `<button type="button" class="h x-c${x}${kind(t) === kind(v.dora) ? ' isd' : ''}" data-t="${t}" aria-pressed="${pick === t}"${my && !busy() ? '' : ' aria-disabled="true"'} aria-label="${tname(t)}${x ? ', 방금 가져옴' : ''}${kind(t) === kind(v.dora) ? ', 도라' : ''}${g ? ', 버리면 대기' : ''}">${face(t)}${kind(t) === kind(v.dora) ? '<span class="dt_">도라</span>' : ''}${g ? '<span class="mk">대기</span>' : ''}</button>`; };
    return v.hand.map(t => b(t)).join('') + (v.drawn !== null ? b(v.drawn, ' nw') : '<span class="h none" aria-hidden="true"></span>');
  }
  const tipped = () => !!tip && tip.at === sig() && tip.m.t === pick;
  function action() {
    if (v.me < 0) return `<p>${v.turn >= 0 ? who(v.turn) + ' 고르고 있어요.' : '이번 판을 마무리하고 있어요.'}</p>`;
    const B = (a, t, c = ' pri', on = true) => `<button type="button" class="btn${c}" data-a="${a}"${on && !busy() ? '' : ' disabled'}>${t}</button>`;
    if (claim()) return `<p class="cm">${pic(v.legal.t, 'sj')}<span><b>론할까요?</b><small>${who(v.legal.from)} 버림</small></span></p>${B('pass', '넘기기', '')}${B('ron', `론! ${v.legal.win.total}점`, ' pri go')}`;
    if (turn()) {
      const hint = ctx.hint && !tipped() && !busy() ? B('hint', '추천', ' x-hint', !asking) : '', d = pick === null ? '버리기' : `${tname(pick)} 버리기`;
      if (v.legal.tsumo) return `<p><b>다 모았어요!</b> 가져온 패로 났어요.</p>${B('go', d, '', pick !== null)}${B('tsumo', `쯔모! ${v.legal.tsumo.total}점`, ' pri go')}`;
      return `<p>${pick === null ? '<b>버릴 패를 골라요.</b>' : `${tipped() ? '<b class="x-tip">추천</b> ' : ''}${kind(pick) === kind(v.dora) ? '도라예요. ' : ''}한 번 버린 패로는 론할 수 없어요.`}</p>${hint}${B('go', d, ' pri', pick !== null)}`;
    }
    if (v.held || v.called) return '<p>버린 패를 확인하고 있어요. 곧 이어져요.</p>';
    if (v.no_ron) return `<p><b>${tname(v.no_ron.t)}로 모양은 됐지만</b> ${v.no_ron.why === 'own' ? '내가 버린 적 있는 패라 론할 수 없어요.' : `${v.no_ron.pts}점이라 못 나요. 5점이 필요해요.`}</p>`;
    return `<p>${v.turn >= 0 ? who(v.turn) + ' 고르고 있어요.' : '마지막 패예요. 곧 이번 판이 끝나요.'}</p>`;
  }

  /* ── 결과 ── */
  function result() {
    const r = v.res, one = r.wins.length < 2; let d = 0;
    const win = x => {
      const lastT = r.tile; let used = false;
      const tiles = x.sets.map(s => `<span class="set">${s.map(t => { const hit = !used && t === lastT; if (hit) used = true; return `<span class="fl${hit ? ' hit' : ''}" style="--d:${(d++) * 90}ms" role="img" aria-label="${tname(t)}${hit ? (r.how === 'ron' ? ', 론한 패' : ', 가져온 패') : ''}">${face(t)}${back()}${hit ? `<em>${r.how === 'ron' ? '론' : '쯔모'}</em>` : ''}</span>`; }).join('')}</span>`).join('');
      const its = [...x.items.map(i => [ITEM[i.k] + (i.x > 1 ? ` ×${i.x}` : ''), i.pts, i.k === x.yaku]), ...(x.dealer ? [['선 보너스', x.dealer]] : [])];
      return `<article class="wn"><h3>${av(x.s)}<span>${nm(x.s)}</span><em>${r.how === 'ron' ? '론!' : '쯔모!'}</em>${x.yaku ? `<em class="yk">${ITEM[x.yaku]}</em>` : ''}</h3><div class="ts">${tiles}</div>
        <ul class="it">${its.map(([a, b, y], i) => `<li class="${y ? 'yk' : ''}" style="--d:${620 + i * 170}ms"><span>${a}</span><b>${b}점</b></li>`).join('')}</ul><p class="tot"><b data-to="${x.total}">${x.total}</b>점${r.how === 'tsumo' ? `<small>한 사람이 ${x.each}점씩</small>` : `<small>${who(r.from)} 모두 내요</small>`}</p></article>`;
    };
    const order = v.players.map((_, i) => (base() + i) % v.n);
    const rank = v.over ? i => 1 + r.total.filter(x => x > r.total[i]).length : null;
    const short = r.wins.some(x => x.pay.some(p => p.short));
    const ps = order.map(i => `<li class="${i === v.me ? 'me' : ''}" data-r="${i}">${av(i)}<span class="nm"><b>${nm(i)}</b>${rank ? `<small>${rank(i)}등</small>` : ''}</span><span class="dt ${r.delta[i] > 0 ? 'up' : r.delta[i] < 0 ? 'dn' : ''}">${r.delta[i] ? sign(r.delta[i]) : '그대로'}</span><b>${r.total[i]}점</b></li>`).join('');
    return `<div class="rb"><h2>${WIND[v.wind]} ${v.kyoku}국 ${v.over ? '· 마지막 판이에요' : `· ${v.no}/${v.hands}판`}</h2><div class="ws_${one ? '' : ' many'}">${r.wins.map(win).join('') || `<article class="wn none"><h3>패가 다 떨어졌어요</h3><p>아무도 못 나서 점수는 그대로예요.</p><div class="ts"><span class="set">${`<span class="bk_">${back()}</span>`.repeat(3)}</span></div></article>`}</div>
      <ul class="py">${ps}</ul>${short ? '<p class="nt">점수가 모자란 사람은 0점까지만 냈어요. 0점이어도 계속해요.</p>' : ''}</div>`;
  }

  const side = () => `<h3>점수</h3><ul>${TABLE.map(x => `<li><span>${x[0]}</span><b>${x[1]}점</b></li>`).join('')}${BIG.map(x => `<li><span>${x[0]}</span><b>${x[1]}점</b></li>`).join('')}</ul><p>모두 더해 5점부터 날 수 있어요. 선이 나면 2점을 더 받아요.</p>${logs()}`;
  const logs = () => '<h3>진행 기록</h3><ol class="lg">' + v.log.slice(-30).reverse().map(l => `<li>${esc(l.t).replace(/\{p(\d+)\}/g, (_, i) => `<b>${esc(ctx.name(+i))}</b>`)}</li>`).join('') + '</ol>';

  function paint() {
    const f = document.activeElement, had = f && f !== root && root.contains(f), key = had && (f.dataset.t ? `[data-t="${f.dataset.t}"]` : f.dataset.a ? `[data-a="${f.dataset.a}"]` : '');
    const end = v.phase !== 'play';
    w.className = `w n${v.n}${end ? ' end' : ''}${v.me < 0 ? ' see' : ''}${mine() ? ' go' : ''}${claim() ? ' cl' : ''}`;
    put(tb, table()); put(wt, end ? '' : waiting()); put(hd, end ? '' : hand()); put(ac, end ? '' : action()); put(rs, end ? result() : ''); put(sd, side()); focus();
    if (had && !root.contains(document.activeElement)) { const x = (key && root.querySelector(key + ':not(:disabled)')) || ac.querySelector('.pri:not(:disabled)') || hd.querySelector('button') || tb.querySelector('button'); if (x) x.focus({ preventScroll: true }); }
  }

  /* ── 움직임: 패가 날아가 놓이고, 나면 외침 → 점수 세기 → 점봉이 오감. 위에 얹은 층이라 누르기를 막지 않음 ── */
  const at = el => { const a = w.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2, w: b.width, h: b.height }; };
  const EASE = 'cubic-bezier(.2,0,0,1)';
  const fly = (el, from, ms) => { const p = at(el); if (p.w) el.animate([{ transform: `translate(${from.x - p.x}px,${from.y - p.y}px) scale(${Math.max(.4, Math.min(1.7, from.h / p.h))})`, zIndex: 3 }, { transform: 'none', zIndex: 3 }], { duration: ms, easing: EASE }); };
  function bit(cls, x, y, frames, o, html = '') {
    const d = document.createElement('i'); d.className = cls; d.style.cssText = `left:${x}px;top:${y}px`; d.innerHTML = html; fx.append(d);
    d.animate(frames.map(({ t = '', ...k }) => ({ ...k, transform: 'translate(-50%,-50%) ' + t })), { easing: EASE, fill: 'both', ...o }).finished.then(() => d.remove(), () => d.remove());
  }
  function shout(text, me) {
    const b = at(w); bit('sh' + (me ? ' me' : ''), b.w / 2, b.h * .4, [{ t: 'scale(1.6)', opacity: 0 }, { t: 'scale(1)', opacity: 1, offset: .2 }, { t: 'scale(1)', opacity: 1, offset: .75 }, { t: 'scale(.95)', opacity: 0 }], { duration: 900 }, text);
  }
  function showEnd() {
    const r = v.res, last = r.wins.reduce((a, x) => Math.max(a, x.items.length + (x.dealer ? 1 : 0)), 0), t1 = 620 + last * 170;
    if (!r.wins.length) return;
    shout(r.how === 'ron' ? '론!' : '쯔모!', r.wins.some(x => x.s === v.me));
    rs.querySelectorAll('[data-to]').forEach((el, k) => {
      const x = r.wins[k], steps = [...x.items.map(i => i.pts), ...(x.dealer ? [x.dealer] : [])]; let sum = 0;
      el.textContent = '0'; steps.forEach((p, i) => { later(() => { if (!el.isConnected) return; sum += p; el.textContent = i === steps.length - 1 ? el.dataset.to : sum; if (!k) ctx.sfx('tick'); el.animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 160, easing: EASE }); }, 620 + i * 170); });
    });
    r.wins.forEach((x, k) => x.pay.forEach(p => { if (p.x) later(() => {
      const a = rs.querySelector(`[data-r="${p.s}"] .dt`), b = rs.querySelector(`[data-r="${x.s}"] .dt`); if (!a || !b || v.phase === 'play') return;
      const A = at(a), C = at(b), n = Math.min(6, Math.ceil(p.x / 2));
      for (let i = 0; i < n; i++) bit('stk', A.x, A.y, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { t: `translate(${C.x - A.x}px,${C.y - A.y}px)`, opacity: 1, offset: .9 }, { t: `translate(${C.x - A.x}px,${C.y - A.y}px)`, opacity: 0 }], { duration: 520, delay: i * 60 });
      ctx.sfx('coin');
    }, t1 + 120 + k * 260); }));
    if (r.wins.some(x => x.s === v.me)) { ctx.sfx('win'); if (ctx.haptic) ctx.haptic('win'); } else if (r.how === 'ron' && r.from === v.me) { ctx.sfx('bad'); if (ctx.haptic) ctx.haptic('warn'); } else ctx.sfx('chip');
  }

  /* 지금 할 일과 상관없는 곳은 옅게. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷 */
  let lift = '';
  function focus() {
    const f = mine() && v.legal && !v.over && lift !== sig(), dz = (el, off) => el.classList.toggle('dz', !!(f && off));
    const c = f && claim() ? v.legal.from : -1;
    for (const x of tb.querySelectorAll('.s:not(.my)')) { dz(x, c >= 0 && +x.dataset.s !== c); for (const y of x.querySelectorAll('.who,.bk')) dz(y, c < 0); }
    dz(tb.querySelector('.pl'), true); dz(sd, true);
  }
  for (const t of ['pointerdown', 'click']) w.addEventListener(t, e => { if (v && e.target.closest('.dz')) { lift = sig(); focus(); } }, true);

  /* ── 누르기 ── */
  function send(m) {
    if (busy()) return;
    sent = sig(); paint();
    ctx.send(m).catch(() => { sent = null; if (v) paint(); });
  }
  function hint() {
    const s = sig(), take = m => { tip = { at: s, m }; if (m.k === 'discard') { pick = m.t; picked = ctx.now(); } };
    if (tip && tip.at === s) { take(tip.m); return paint(); }
    if (asking) return; asking = true; paint();
    ctx.hint().then(m => { asking = false; if (v && sig() === s && mine()) take(m); }, () => { asking = false; }).then(() => { if (v) paint(); });
  }
  const discard = () => { if (turn() && pick !== null && v.legal.tiles.includes(pick)) send({ k: 'discard', t: pick }); };
  function click(e) {
    const b = e.target.closest('button'); if (!b || !v || b.disabled) return;
    const a = b.dataset.a;
    if (a === 'score') close = ctx.sheet('점수표', scoreSheet(), el => { const c = el.querySelector('#sjnum'); if (c) c.onchange = () => { digits = c.checked ? 1 : 0; try { localStorage.setItem('jmb_sj_num', String(digits)); } catch (e) { /* 이번만 적용 */ } if (v) paint(); }; });
    else if (busy()) return;
    else if (a === 'ron' || a === 'pass') { if (claim() && ctx.now() - since > 350) send({ k: a }); }       // 갑자기 뜬 단추를 다른 것을 누르다 잘못 누르지 않게
    else if (a === 'tsumo') { if (turn() && v.legal.tsumo && ctx.now() - since > 350) send({ k: 'tsumo' }); }
    else if (a === 'hint') hint();
    else if (a === 'go') discard();
    else if (b.dataset.t && turn()) {
      const t = +b.dataset.t;
      if (pick === t) { if (ctx.now() - picked > 450) discard(); return; }                                  // 같은 패를 한 번 더(빠른 두 번 누르기는 빼고) 눌러도 버림
      pick = t; picked = ctx.now(); paint();
    }
  }
  root.addEventListener('click', click);

  function scoreSheet() {
    const hs = v.hist.slice().reverse().map(h => `<tr><th scope="row">${WIND[Math.floor((h.no) / v.n)]} ${h.no % v.n + 1}</th><td>${h.wins.length ? h.wins.map(x => `<b>${nm(x.s)}</b> ${h.how === 'ron' ? '론' : '쯔모'} ${x.total}점${x.yaku ? ` ${ITEM[x.yaku]}` : ''}`).join('<br>') : '아무도 못 남'}${h.from >= 0 ? `<br><small>${who(h.from)} 냄</small>` : ''}</td><td>${v.me >= 0 ? sign(h.delta[v.me]) : ''}</td></tr>`).join('');
    return `<div class="g-sparrow-sheet"><p>세 개씩 두 묶음을 만들고, 아래 점수를 더해 <b>5점부터</b> 날 수 있어요. 선은 나면 2점을 더 받지만 5점을 채우는 데에는 안 쳐요.</p>${tableHtml('sj', v.dora)}
      <h3>못 나는 까닭</h3><ul class="dot"><li>○ 론과 쯔모 모두 돼요.</li><li>△ 내가 버린 적 있는 패라 쯔모로만 나요.</li><li>✕ 모양은 되지만 5점이 안 돼요.</li></ul>
      <label class="chk"><input type="checkbox" id="sjnum"${digits ? ' checked' : ''}> 패에 숫자 표시하기</label>${hs ? `<h3>지난 판</h3><table><thead><tr><th scope="col">판</th><th scope="col">결과</th><th scope="col">${v.me >= 0 ? '나' : ''}</th></tr></thead><tbody>${hs}</tbody></table>` : ''}${logs()}</div>`;
  }

  return {
    update(nv, nr) {
      const old = v, oldSig = old && sig(); v = nv; room = nr;
      if (sig() !== oldSig) { since = ctx.now(); if (!old || old.no !== v.no || old.turnNo !== v.turnNo) pick = null; }
      if (sent !== null && sent !== sig()) sent = null;
      if (!turn() || !v.legal.tiles.includes(pick)) pick = null;
      const top = v.ev.reduce((a, e) => Math.max(a, e.n), -1), news = heard >= 0 ? v.ev.filter(e => e.n > heard) : [], go = news.length && live();
      const dis = news.find(e => e.k === 'discard'), win = news.find(e => e.k === 'win');
      let from = null;
      if (go && dis) { const el = dis.s === v.me ? hd.querySelector(`[data-t="${dis.t}"]`) : tb.querySelector(`[data-s="${dis.s}"] .bk`) || null, el2 = el && el.getBoundingClientRect().width ? el : tb.querySelector(`[data-s="${dis.s}"] .who`); if (el2) { from = at(el2); from.h = dis.s === v.me ? from.h : 40; } }
      const drew = old && v.drawn !== null && (old.drawn !== v.drawn || old.no !== v.no);
      heard = Math.max(heard, top, 0);
      paint();
      if (dis) ctx.sfx('card');
      if (go && dis && v.phase === 'play') { const el = tb.querySelector(`[data-s="${dis.s}"] .rv .t:last-child`); if (el && from) fly(el, from, 240); }
      if (go && drew && v.phase === 'play') { const el = hd.querySelector('.nw'), p = tb.querySelector('.pl'); if (el && p) { const f = at(p); f.h = 40; fly(el, f, 260); } }
      if (win && v.phase !== 'play') { if (live()) { rs.classList.add('show'); showEnd(); } else ctx.sfx(v.res.wins.some(x => x.s === v.me) ? 'win' : 'chip'); }
      else if (v.phase === 'play') rs.classList.remove('show');
    },
    destroy() { timers.forEach(clearTimeout); timers.clear(); root.removeEventListener('click', click); if (close) close(); close = null; v = null; root.innerHTML = ''; },
  };
}

const rules = () => `${sprite('sjr')}<div class="g-sparrow-sheet"><h3>목표</h3><p>패 여섯 개로 하는 작은 마작이에요. 세 개씩 두 묶음을 먼저 만들어 점수를 가져와요. 모두 40점으로 시작하고, 선이 네 바퀴 돌았을 때 점수가 가장 많은 사람이 이겨요. 같은 점수면 공동 순위예요.</p>
<h3>패 44개</h3><p>대나무 1~9, 발, 중이 네 개씩 있어요. 1은 참새예요. 대나무는 숫자마다 하나씩 빨간 패가 섞여 있고, 중은 네 개 모두 빨간 패예요. 빨간 패는 귀퉁이에 빨간 표시가 있어요.</p>${row('1 2 3 | 4 5 6 | 7 8 9', 'sjr')}${row('5r 발 중', 'sjr')}
<h3>차례</h3><ol><li>패를 다섯 개씩 받아요. 선이 하나를 더 펼쳐 이번 판의 <b>도라</b>로 놓아요.</li><li>선부터 오른쪽으로 돌아가며, 하나를 가져오고(자동) 하나를 버려요. 버린 패는 자기 앞에 순서대로 놓여요.</li><li>여섯 개가 두 묶음이 되고 5점 이상이면 날 수 있어요. 누가 나거나 패가 다 떨어지면 판이 끝나고, 언제나 선이 오른쪽 사람으로 넘어가요.</li></ol>
<h3>나는 방법</h3><ul><li><b>쯔모</b>: 내가 가져온 패로 나요. 나머지 사람이 점수를 똑같이 나눠 내고, 나누어떨어지지 않으면 올려요.</li><li><b>론</b>: 남이 버린 패로 나요. 버린 사람이 점수를 모두 내요.</li><li>내가 이번 판에 버린 적 있는 패와 같은 패로는 론할 수 없어요. 빨간 패도 같은 숫자로 쳐요. 쯔모는 돼요.</li><li>여럿이 함께 론하면 버린 사람의 오른쪽부터 차례로 받아요. 점수가 떨어지면 0점까지만 내고, 뒤 사람은 못 받아요. 0점이어도 계속해요.</li></ul>
<h3>점수</h3><p>더해서 <b>5점부터</b> 날 수 있어요. 선이 나면 2점을 더 받지만, 이 2점은 5점을 채우는 데 못 써요.</p>${tableHtml('sjr', 2)}
<h3>화면 보는 법</h3><ul><li>내 차례에는 지금 볼 곳만 또렷하고 나머지는 옅어요. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷해져요.</li><li>패를 누르면 그 패를 버렸을 때 무엇을 기다리는지, 났을 때 몇 점인지 먼저 보여 줘요. 버리기를 눌러야 버려져요.</li><li><b>대기</b> 표시는 버리면 하나만 더 오면 나는 패예요.</li><li>남이 버린 패로 날 수 있으면 나에게만 론 단추가 떠요. 넘겨도 다른 사람에게는 알리지 않아요.</li></ul></div>`;

export default { fit: true, mount, rules };
