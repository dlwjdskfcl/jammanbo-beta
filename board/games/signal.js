/* 외계 신호 탐사 — 게임판 화면. 규칙 판정은 서버가 하고, 여기서는 view 를 그리고 legal 에 있는 수(m)만 그대로 보냄 (view / move 설명: board_rt/규격.txt)
 * 누를 수 있는 것은 두 가지뿐: data-m(서버로 보낼 수) · data-go(아래 칸을 다음 단계로). 그림은 모두 직접 그린 것 */
const NAME = { cr: '자금', en: '에너지', pub: '인지도', data: '데이터', card: '카드' };
const ICON = {
  cr: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4.500a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11z"/>',
  en: '<path d="M14 1L4 14h6.500L9 23l11-13.500h-7z"/>',
  pub: '<path d="M2 8.500h5L18 3v18L7 15.500H2zM20 8c3 1.500 3 6.500 0 8z"/>',
  data: '<path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z"/>',
  card: '<path fill-rule="evenodd" d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1 4v5h8V6z"/>',
  star: '<path d="M12 1.500l3.200 6.800 7.300 1-5.300 5.200 1.300 7.400L12 18.300l-6.500 3.600 1.300-7.400L1.500 9.300l7.300-1z"/>',
  back: '<path class="ln" d="M15 5l-7 7 7 7"/>', help: '<path class="ln" d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1-1.500 2.300M12 18.500v.1"/>',
  arrow: '<path class="ln" d="M4 12h15M13 6l6 6-6 6"/>', done: '<path class="ln" d="M4 12.500l5.500 5.500L20 6.500"/>',
  radio: '<path class="ln" d="M2 12c2-8 4-8 5 0s3 8 5 0 3-8 5 0 3 8 5 0"/>', bio: '<path d="M3 21C2 9 9 3 21 3c.5 11-6 17-14 15l6-7-8 6z"/>', math: '<path class="ln" d="M18 5H6l7 7-7 7h12"/>'
};
const SHAPE = ['<circle cx="12" cy="12" r="9.500"/>', '<path d="M3.500 3.500h17v17h-17z"/>', '<path d="M12 1.500L23 21H1z"/>', '<path d="M12 .8L23.200 12 12 23.200.8 12z"/>'];
const TRACE = { radio: '전파', bio: '생체', math: '수식' }, TYPE = { i: '즉시', m: '임무', e: '끝 점수' };
const TABS = [['solar', '태양계'], ['star', '별 신호'], ['tech', '기술'], ['alien', '종족·목표'], ['mine', '내 카드']];
const TABOF = { sig: 'star', rowsig: 'star', t2: 'star', t3: 'star', trace: 'alien', color: 'alien', goal: 'alien', tech: 'tech', move: 'solar', orbit: 'solar', land: 'solar' };
/* 주요 행동: [단추 이름, 하는 일, 실행 단추] */
const MAIN = {
  launch: ['발사', '지구에 내 탐사선을 놓아요. 그다음 자유 행동으로 바로 움직일 수 있어요.', '발사하기'],
  orbit: ['궤도 진입', '행성에 있는 탐사선이 궤도선이 돼요. 보상을 받고 손패 1장을 수입으로 깔아요.'],
  land: ['착륙', '행성에 있는 탐사선이 내려앉아요. 보상과 생체 흔적 1개를 받아요.'],
  scan: ['별 스캔', '인지도 +1. 지구 쪽 구역에 신호 1개, 펼친 카드 1장을 버려 그 색 구역에 신호 1개를 놓아요.', '스캔하기'],
  analyze: ['분석', '꽉 찬 컴퓨터를 비우고 수식 흔적 1개를 남겨요.', '분석하기'],
  play: ['카드 사용', '손패 1장을 자금을 내고 써요.'],
  tech: ['기술 연구', '먼저 태양계가 한 번 돌고, 고른 기술과 보너스를 받아요.'],
  pass: ['라운드 마치기', '이번 라운드에서 빠져요.', '이번 라운드 마치기']
};
/* 자유 행동: [이름, 하는 일, 안 될 때 까닭(v, 나)] — 되는 것은 서버가 legal.free 로 알려 줌 */
const FREE = {
  move: ['탐사선 이동', '한 칸에 에너지 1, 소행성대를 떠날 때는 2', (v, p) => p.probes.length ? '에너지가 모자라요' : '우주에 있는 탐사선이 없어요'],
  place: ['데이터 놓기', '컴퓨터 칸에 데이터 1개', (v, p) => p.data ? '놓을 칸이 없어요' : '데이터가 없어요'],
  trade: ['2 → 1 교환', '자금 · 에너지 · 카드끼리 바꾸기', () => '같은 것이 2개 있어야 해요'],
  buy: ['카드 1장 받기', '인지도 3을 내요', () => '인지도 3이 있어야 해요'],
  corner: ['손패 버려 보너스', '카드에 적힌 보너스 1개 받기', () => '손패가 없어요'],
  sample: ['셈이끼 먹이기', '데이터 2개를 내고 견본 1개', (v, p) => p.samples >= 6 ? '견본을 다 모았어요' : '데이터 2개가 있어야 해요']
};
/* 고르기마다 한 줄 도움말 (제목은 서버가 줌) */
const HINT = {
  income: '깐 카드의 효과는 쓰지 못해요. 대신 그 자원을 지금 1, 라운드마다 1씩 더 받아요.', card: '손패로 가져와요.', offer: '손패로 가져와서 다음 라운드부터 쓸 수 있어요.',
  sig: '놓으면 데이터 1개를 받아요. 구역이 다 차면 신호가 많은 사람이 점수를 받아요.', rowsig: '고른 카드는 버리고, 그 색 구역에 신호를 놓아요.', t3: '버린 카드와 같은 색 구역에 신호를 놓아요.',
  trace: '세 가지 흔적이 모두 모이면 종족이 드러나요.', goal: '게임이 끝날 때 점수를 받아요. 먼저 고른 사람이 유리해요.', orbit: '비용 없이 궤도에 들어가요.', tech: '인지도 없이 연구해요.'
};
/* 처음 하는 사람용: 도움말 창과 규칙에 함께 나옴 */
const WAYS = '<ul><li>탐사선: 발사 → 이동 → 행성에서 궤도 진입이나 착륙</li><li>별 신호: 별 스캔 → 구역에 신호를 가장 많이 놓기</li><li>컴퓨터: 신호로 받은 데이터 놓기 → 5칸이 차면 분석</li><li>세 길 모두 외계 생명의 흔적으로 이어지고, 흔적도 점수가 돼요.</li></ul>';
const svg = (s, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`, ic = (k, c) => svg(ICON[k], c);
const KIND = { rock: '소행성대', comet: '혜성', earth: '지구', empty: '빈 우주' };
/* 태양계 좌표: 구역 s 의 가운데 = 12시에서 시계 방향 s × 45°, 고리 r 의 안팎 반지름 = EDGE */
const EDGE = [18, 56, 92, 127, 161], mid = (r) => (EDGE[r - 1] + EDGE[r]) / 2, pt = (R, s) => [R * Math.sin(s * Math.PI / 4), -R * Math.cos(s * Math.PI / 4)], f1 = (n) => n.toFixed(1), xy = (R, s) => pt(R, s).map(f1).join(' ');
const arc = (a, b, s, w = .5) => `M${xy(b, s - w)}A${b} ${b} 0 0 1 ${xy(b, s + w)}L${xy(a, s + w)}A${a} ${a} 0 0 0 ${xy(a, s - w)}z`;
const PLANET = { mercury: [6.5, '#B9AFA3'], venus: [8, '#E8C27A'], earth: [8.5, '#4E9BEA'], mars: [7.5, '#E0714A'], jupiter: [11, '#D9A777'], saturn: [9, '#E3CC91'], uranus: [9, '#8FD6DA'], neptune: [9, '#6C8DF0'] };

export default {
  mount(root, ctx) {
    const { esc, color } = ctx, wide = matchMedia('(min-width:840px),(orientation:landscape) and (min-width:600px) and (max-height:480px)');
    let v = null, tab = 'solar', stack = [], busy = false, lastEv = 0, lastKey = '', shut = null;
    root.innerHTML = `<div class="sg"><div class="L"><div class="tabs" role="tablist" aria-label="게임판">${TABS.map(([k, t]) => `<button type="button" role="tab" id="sgt-${k}" aria-controls="sgp-${k}" data-tab="${k}">${t}</button>`).join('')}</div>
      ${TABS.slice(0, 4).map(([k, t]) => `<section class="pane p-${k}" id="sgp-${k}" role="tabpanel" aria-label="${t}"></section>`).join('')}</div>
      <div class="R"><section class="who" aria-label="참가자"></section><div class="last"></div><section class="dock" tabindex="-1" aria-label="내 자원과 행동"></section><section class="pane p-mine" id="sgp-mine" aria-label="내 카드와 컴퓨터"></section></div></div>`;
    const $ = (q) => root.querySelector(q), html = new Map();

    /* ---------- 조각 ---------- */
    const nm = (i) => esc(ctx.name(i)), sh = (i, c = '') => `<svg class="ic sh ${c}" viewBox="0 0 24 24" style="--c:${color(i)}" aria-hidden="true">${SHAPE[i % 4]}</svg>`;
    const say = (t) => esc(t).replace(/\{p(\d)\}/g, (_, i) => nm(+i));
    const me = () => v.players[v.me], card = (id) => v.cards[id], names = (l) => l.length ? l.map((s) => `<span class="own">${sh(s)}${nm(s)}</span>`).join(' ') : '';
    const costs = (c, p, long) => Object.keys(c).filter((k) => c[k]).map((k) => { const have = p ? (k === 'card' ? p.handN : p[k]) : 99, bad = have < c[k]; return `<span class="co${bad ? ' bad' : ''}">${ic(k)}${long ? NAME[k] + ' ' : `<i class="vh">${NAME[k]} </i>`}${c[k]}${bad && long ? ` <small>(지금 ${have})</small>` : ''}</span>`; }).join('') || (long ? '<span class="co">비용 없음</span>' : '');
    const have = (o) => Object.keys(o).map((k) => `<span class="co">${ic(k)}${NAME[k]} ${o[k]}</span>`).join('');
    const what = (k) => {   // 주요 행동 설명: 지금 상황에 맞게
      if (k === 'scan') return `인지도 +1. 지구 쪽(${v.sectors[v.earth.sector].name})${me().tech.includes('t1') ? '이나 바로 옆' : ''} 구역에 신호 1개, 펼친 카드 1장을 버려 그 색 구역에 신호 1개를 놓아요.`;
      if (k === 'pass') return MAIN.pass[1] + (v.round === v.rounds ? ' 마지막 라운드라 카드는 그대로예요.' : ' 손패를 4장까지 줄이고 마감 카드 1장을 받아요.') + (v.passedCount ? '' : ' 처음 마치는 사람이라 태양계가 돌아요.');
      return MAIN[k][1];
    };
    const costOf = (a) => a.a === 'land' && !a.targets.length ? { en: me().tech.includes('p3') ? 2 : 3 } : a.cost;   // 행성에 있는 탐사선이 없으면 서버가 비용을 안 주므로 기본값
    const star = (c, n) => `<span class="st s-${c}">${ic('star')}${n}</span>`;
    const tag = (t, c = '') => `<span class="tg ${c}">${t}</span>`;
    const prog = (c, p) => c.type === 'm' ? tag(`${Math.min(p.m[c.k], c.need)}/${c.need}`) : c.type === 'e' ? tag(`지금 ${Math.min(c.cap, p.m[c.k] * c.rate)}점`) : '';
    const body = (c, o = {}) => `<b>${esc(c.name)}</b>${tag(TYPE[c.type])}${o.prog ? prog(c, o.prog) : ''}<span class="tx">${esc(c.text)}</span>${o.foot === false ? '' : `<span class="ft">${star(c.color, c.colorName)}<span>버리면 ${c.cornerText}</span><span>수입 ${c.incomeName}</span></span>`}`;
    const pips = (S) => Array.from({ length: S.size }, (_, i) => S.marks[i] === undefined ? '<i class="hole"></i>' : sh(S.marks[i])).join('');
    const btn = (o) => `<button type="button" class="opt ${o.cls || ''}" ${o.go !== undefined ? `data-go="${o.go}"` : `data-m="${esc(JSON.stringify(o.m))}"`}${o.off ? ' disabled' : ''}>${o.h}${o.off ? `<span class="why">${esc(o.off)}</span>` : ''}</button>`;
    const cellName = (r, s) => { const k = v.spaces[(r - 1) * 8 + s].k; return KIND[k] || v.planets.find((x) => x.id === k).name; };
    function gain(r, s) {   // 그 칸에 들어가면 얻는 것
      const k = v.spaces[(r - 1) * 8 + s].k, a = [];
      if (k !== 'empty' && k !== 'earth' && (k !== 'rock' || me().tech.includes('p2')) && me().pub < 10) a.push('인지도 +1');
      if (v.seeds.some((d) => d.r === r && d.s === s)) a.push('홀씨 3점');
      return a.join(' · ');
    }
    function stepBtn(m, x, free) {
      const pr = me().probes[x.p], a = pt(mid(pr.r), pr.s), b = pt(mid(x.r), x.s), turn = Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI);
      const dir = x.r > pr.r ? '바깥쪽' : x.r < pr.r ? '태양 쪽' : (x.s - pr.s + 8) % 8 === 1 ? '시계 방향' : '반시계 방향', g = gain(x.r, x.s);
      return btn({ m, cls: 'step', h: `<svg class="ic" viewBox="0 0 24 24" style="transform:rotate(${turn}deg)" aria-hidden="true">${ICON.arrow}</svg><span><b>${cellName(x.r, x.s)}</b> ${free ? `<span class="co">이동력 ${x.cost}</span>` : costs({ en: x.cost })}<span class="tx">${me().probes.length > 1 ? `탐사선 ${x.p + 1} · ` : ''}${dir}${g ? ' · ' + g : ''}</span></span>` });
    }
    function visit(planet, to, land) {   // 궤도 · 착륙 보상 한 줄
      const P = v.planets.find((x) => x.id === planet), M = P.moons.find((x) => x.id === to), first = land ? !M && !P.landers.length : !P.orbiters.length;
      return `<b>${M ? `${P.name}의 위성 ${M.name}` : P.name}</b><span class="tx">${M ? M.text : land ? P.landText : P.orbText}${first ? ' · 첫 번째 +2점' : ''}${v.whale === planet ? ' · 고래 +5점' : ''}</span>`;
    }
    const techBody = (t) => `<b>${t.name}</b><span class="tx">${t.text}</span><span class="ft"><span>보너스 ${t.bonusText}</span>${t.firstVp ? `<span>첫 연구 +${t.firstVp}점</span>` : ''}</span>`;
    const goalBody = (G, rate) => `<b>${G.name}</b><span class="tx">${G.kName}마다 ${rate}점${v.me >= 0 ? ` · 지금 ${me().m[G.k]}개라 ${me().m[G.k] * rate}점` : ''}</span>`;

    /* ---------- 고르기: 서버가 준 선택지 하나를 단추로 ---------- */
    function choiceBtn(C, o) {
      const c = o.card && card(o.card), none = o.m.v === 'none';
      if (none || o.m.v === 'deck') return btn({ m: o.m, cls: 'plain', h: `<b>${none ? o.label : '더미에서 1장'}</b>${none ? '' : '<span class="tx">무엇이 나올지 몰라요</span>'}` });
      if (C.kind === 'income') return btn({ m: o.m, h: `<b>${esc(c.name)}</b><span class="tx">${esc(c.text)}</span><span class="ft"><span class="hi">지금과 라운드마다 ${c.incomeName} +1</span></span>` });
      if (C.kind === 'rowsig' || C.kind === 't3') return btn({ m: o.m, h: `<b>${esc(c.name)}</b><span class="tx">${v.sectors.filter((S) => S.color === c.color).map((S) => `${S.name} ${S.marks.length}/${S.size}`).join(', ')}</span><span class="ft">${star(c.color, c.colorName)}</span>` });
      if (c) return btn({ m: o.m, h: (C.kind === 'drop' ? '' : `<span class="cc">${costs({ cr: c.cost }, me()) || ic('cr') + '0'}</span>`) + body(c) });
      if (C.kind === 'sig') { const S = v.sectors[o.sector]; return btn({ m: o.m, cls: 'sec', h: `<b>${star(S.color, `<i class="vh">${S.colorName} </i>`)}${S.name} ${S.vp}점</b><span class="pips">${pips(S)}</span>${S.echo || S.marks.length === S.size - 1 ? `<span class="ft">${S.echo ? '<span class="hi">공명 +2점</span>' : ''}${S.marks.length === S.size - 1 ? '<span class="hi">마지막 칸</span>' : ''}</span>` : ''}` }); }
      if (o.step) return stepBtn(o.m, o.step, true);
      if (C.kind === 'trace') { const [a, b] = o.label.split(': '); return btn({ m: o.m, h: `<b>${esc(a)}</b><span class="tx">${esc(b)}</span>` }); }
      if (C.kind === 'color') return btn({ m: o.m, cls: 'step', h: `${ic(o.trace)}<b>${o.label}</b>` });
      if (o.tech) return btn({ m: o.m, h: techBody(v.techs.find((t) => t.id === o.tech)) });
      if (C.kind === 'goal') { const G = v.goals[o.goal]; return btn({ m: o.m, h: goalBody(G, G.rates[Math.min(2, G.by.length)]) }); }
      if (o.planet) return btn({ m: o.m, h: visit(o.planet, o.to, C.kind === 'land') + (C.kind === 'land' ? `<span class="ft">${costs({ en: o.en }, me(), true)}</span>` : '') });
      return btn({ m: o.m, cls: 'plain', h: `<b>${esc(o.label)}</b>` });
    }
    const two = (l) => l.every((o) => o.step || o.sector !== undefined && !o.card || o.trace) || (l.length === 2 && l.every((o) => o.alien !== undefined));

    /* ---------- 아래 칸(dock): 내 자원 + 지금 할 일 ---------- */
    const F = (a) => v.legal.free.filter((x) => x.a === a), M = (a) => v.legal.main.find((x) => x.a === a);
    function valid(s) {
      const [k, id] = s.split(':'), L = v.legal; if (!L || L.choice) return false;
      if (k === 'main') return !!M(id);
      if (k === 'free') return id ? !!F(id).length : true;
      if (k === 'card') return v.hand.includes(id);
      return !!M('tech') && M('tech').targets.some((t) => t.tech === id);   // tech:id
    }
    function panel() {   // {t 제목, s 설명, l 선택지 html, g 두 줄로, b 뒤로}
      const L = v.legal, C = L.choice, p = me();
      if (C) return { t: C.prompt + (v.phase === 'setup' && v.rounds === 3 ? ` (${p.tuck.length + 1}/2)` : ''), s: HINT[C.kind] || '', l: C.options.map((o) => choiceBtn(C, o)).join(''), g: two(C.options.filter((o) => o.m.v !== 'none')) };
      const s = stack[stack.length - 1]; if (!s) return null;
      const [k, id] = s.split(':');
      if (k === 'card') {
        const c = card(id), x = M('play') && M('play').targets.find((t) => t.card === id), k2 = F('corner').find((t) => t.card === id);
        return { t: c.name, s: esc(c.text), b: 1, foot: (k2 ? `<button type="button" class="btn" data-m="${esc(JSON.stringify(k2.m))}">버리고 ${c.cornerText}</button>` : '') + (x ? `<button type="button" class="btn pri" data-m="${esc(JSON.stringify(x.m))}"${x.ok ? '' : ' disabled'}>사용 ${costs(x.cost, p) || '무료'}</button>` : ''), w: x ? x.why : '카드 사용은 주요 행동이라 다음 차례에 할 수 있어요' };
      }
      if (k === 'tech') { const t = v.techs.find((x) => x.id === id), x = M('tech').targets.find((y) => y.tech === id); return { t: t.name, s: `${t.text}. 보너스 ${t.bonusText}${t.firstVp ? ` · 첫 연구 +${t.firstVp}점` : ''}. 먼저 태양계가 돌아요.`, b: 1, w: x.why, foot: `<button type="button" class="btn pri" data-m="${esc(JSON.stringify(x.m))}"${x.ok ? '' : ' disabled'}>연구 ${costs(x.cost, p)}</button>` }; }
      if (k === 'main') {
        const a = M(id), D = MAIN[id];
        if (D[2]) { const x = a.targets[0]; return { t: D[0], s: what(id), b: 1, w: x.why, foot: `<button type="button" class="btn pri" data-m="${esc(JSON.stringify(x.m))}"${x.ok ? '' : ' disabled'}>${D[2]} ${costs(x.cost, p)}</button>` }; }
        const l = a.targets.map((x) => btn({ m: x.m, off: x.ok ? '' : x.why, h: id === 'play' ? `<span class="cc">${costs(x.cost, p) || ic('cr') + '0'}</span>` + body(card(x.card), { foot: false }) : id === 'tech' ? techBody(v.techs.find((t) => t.id === x.tech)) : visit(x.planet, x.to, id === 'land') + `<span class="ft">${costs(x.cost, p, true)}</span>` }));
        return { t: D[0], s: D[1], b: 1, w: l.length ? '' : a.why, l: l.join('') };
      }
      if (!id) return { t: '자유 행동', s: '차례 동안 몇 번이든 할 수 있어요.', b: 1, g: 1, l: Object.keys(FREE).filter((a) => a !== 'sample' || v.aliens.some((x) => x.id === 'moss')).map((a) => { const l = F(a), D = FREE[a]; return btn({ ...(l.length && (a === 'buy' || a === 'sample') ? { m: l[0].m } : { go: 'free:' + a }), off: l.length ? '' : D[2](v, p), h: `<b>${D[0]}</b>${l.length ? `<span class="tx">${D[1]}</span>` : ''}` }); }).join('') };
      const l = F(id);
      return { t: { move: '탐사선을 어디로 옮길까요?', place: '데이터를 어디에 놓을까요?', trade: '무엇을 바꿀까요?', corner: '버릴 카드를 골라 주세요' }[id], b: 1, g: id !== 'corner' && id !== 'place',
        l: l.map((x) => id === 'move' ? stepBtn(x.m, x.step) : id === 'trade' ? btn({ m: x.m, cls: 'swap', h: `<span class="co">${ic(x.give)}${NAME[x.give]} 2</span>${ic('arrow')}<span class="co">${ic(x.get)}${NAME[x.get]} 1</span>` }) : id === 'corner' ? btn({ m: x.m, h: `<b>${esc(card(x.card).name)}</b><span class="tx">${esc(card(x.card).text)}</span><span class="ft"><span class="hi">${card(x.card).cornerText}</span></span>` }) : btn({ m: x.m, cls: 'plain', h: `<b>${esc(x.label)}</b>` })).join('') };
    }
    function dock() {
      if (v.over) return `<h3>최종 순위</h3><ol class="fin">${v.result.rows.map((r) => `<li class="${r.seat === v.me ? 'me' : ''}"><b>${r.rank}</b>${sh(r.seat)}<span class="nm">${nm(r.seat)}</span><b>${r.score}점</b></li>`).join('')}</ol><button type="button" class="btn" data-a="parts">점수 자세히 보기</button>`;
      if (v.me < 0) return '';
      const p = me(), res = `<ul class="res5">${['cr', 'en', 'pub', 'data', 'card'].map((k) => `<li>${ic(k)}<b>${k === 'card' ? p.handN : p[k]}${k === 'data' ? `<small>/${v.computer.dataMax}</small>` : k === 'pub' ? '<small>/10</small>' : ''}</b><span>${NAME[k]}</span></li>`).join('')}</ul>`;
      if (!v.legal) return res + (p.passed || (v.phase === 'setup' && p.ready) ? `<p class="cap">${p.passed ? '이번 라운드를 마쳤어요. 다음 라운드를 기다려요.' : '수입 카드를 깔았어요. 다른 사람을 기다려요.'}</p>` : '');
      const P = panel(), help = `<button type="button" class="ico" data-a="help" aria-label="이번 차례에 할 수 있는 일">${ic('help')}</button>`, nf = new Set(v.legal.free.map((x) => x.a)).size;
      if (P) return res + `<div class="hd">${P.b ? `<button type="button" class="ico" data-go="" aria-label="뒤로">${ic('back')}</button>` : ''}<h3 tabindex="-1">${esc(P.t)}</h3></div>${P.s ? `<p class="ds">${P.s}</p>` : ''}${P.w ? `<p class="warn">${esc(P.w)}</p>` : ''}${P.l ? `<div class="opts${P.g ? ' two' : ''}${stepsNow().length ? ' go' : ''}">${P.l}</div>` : ''}${P.foot ? `<div class="acts">${P.foot}</div>` : ''}`;
      const free = `<button type="button" class="btn sm" data-go="free">자유 행동${nf ? `<span class="tg">${nf}<i class="vh">가지 가능</i></span>` : ''}</button>`;
      if (v.legal.end) return res + `<div class="hd"><h3 tabindex="-1">자유 행동을 더 하거나 차례를 마쳐요</h3>${help}</div><div class="acts">${free}<button type="button" class="btn pri" data-m="${esc(JSON.stringify(v.legal.end.m))}">차례 마치기</button></div>`;
      return res + `<div class="hd"><h3 tabindex="-1">주요 행동 1개를 골라요</h3>${free}${help}</div><div class="main8">${v.legal.main.map((a) => `<button type="button" class="act${a.ok ? '' : ' no'}" data-go="main:${a.a}"><b>${MAIN[a.a][0]}</b>${a.a === 'pass' ? '' : `<span class="cs">${a.a === 'play' ? `손패 ${v.hand.length}` : costs(costOf(a), p)}</span>`}${a.ok ? '' : `<span class="why">${esc(a.why)}</span><i class="vh">지금은 안 돼요</i>`}</button>`).join('')}</div>`;
    }

    /* ---------- 태양계 ---------- */
    const stepsNow = () => { const L = v.legal; if (!L) return []; if (L.choice) return L.choice.kind === 'move' ? L.choice.options.filter((o) => o.step).map((o) => ({ m: o.m, ...o.step })) : []; return stack[stack.length - 1] === 'free:move' ? F('move').map((x) => ({ m: x.m, ...x.step })) : []; };
    const sigNow = () => { const C = v.legal && v.legal.choice; return C && (C.kind === 'sig' || C.kind === 't2') ? C.options.filter((o) => o.sector !== undefined) : []; };
    function lastCell(ev) {   // 방금 움직이거나 쏘거나 도착한 칸
      const e = ev.filter((x) => ['move', 'launch', 'orbit', 'land'].includes(x.k)).pop(); if (!e || ev.some((x) => x.k === 'rotate')) return null;
      if (e.k === 'move') return { r: e.r, s: e.sector }; if (e.k === 'launch') return { r: v.earth.ring, s: v.earth.sector };
      const P = v.planets.find((x) => x.id === e.planet); return { r: P.ring, s: P.sector };
    }
    function sky() {
      const go = stepsNow(), sig = sigNow(), ev = v.ev, mv = lastCell(ev), lit = new Set(ev.filter((e) => e.k === 'signal' || e.k === 'sector').map((e) => e.sector));
      const ring = [1, 2, 3, 4].map((r) => `<g class="gl gl${r}">${v.spaces.slice((r - 1) * 8, r * 8).map(({ s, k }) => {
        const [x, y] = pt(mid(r), s); let h = '';
        if (k === 'rock') h = [[-7, -3, 4], [2, -7, 3], [7, 1, 4.500], [-2, 5, 3.500]].map((a) => `<circle class="rk" cx="${f1(x + a[0])}" cy="${f1(y + a[1])}" r="${a[2]}"/>`).join('');
        else if (k === 'comet') h = `<path class="cm" d="M${f1(x - 1)} ${f1(y + 1)}l11-10-5 12z"/><circle class="cm" cx="${f1(x - 3)}" cy="${f1(y + 3)}" r="4.500"/>`;
        else if (PLANET[k]) {
          const P = v.planets.find((q) => q.id === k), [R, c] = PLANET[k], up = flip(r, s), cy = f1(up ? y + 6 : y - 5);
          h = `<circle cx="${f1(x)}" cy="${cy}" r="${R}" fill="${c}"/>${k === 'saturn' ? `<ellipse class="or" cx="${f1(x)}" cy="${cy}" rx="14.500" ry="4"/>` : ''}${v.whale === k ? `<path class="wh" d="M${f1(x - 20)} ${f1(+cy - 4)}c3-6 11-5 12 0l4-3v7l-4-2c-2 4-9 4-12-2z"/>` : ''}<text x="${f1(x)}" y="${f1(up ? y - 9 : y + 15)}">${P ? P.name : '지구'}</text>`;
        }
        return h;
      }).join('')}${v.seeds.filter((d) => d.r === r).map((d) => { const [x, y] = pt(mid(r), d.s); return `<path class="sd" d="M${f1(x)} ${f1(y + 8)}v-7c-6 1-8-2-8-6 5-1 8 1 8 5 0-5 3-7 8-7 0 5-3 7-8 8"/>`; }).join('')}${cells(r)}</g>`).join('');
      const sec = v.sectors.map((S) => {
        const low = S.i > 2 && S.i < 6, R = low ? 194 : 183.5, w = .48, d = low ? `M${xy(R, S.i + w)}A${R} ${R} 0 0 0 ${xy(R, S.i - w)}` : `M${xy(R, S.i - w)}A${R} ${R} 0 0 1 ${xy(R, S.i + w)}`;
        return `<g class="sc s-${S.color}${sig.some((o) => o.sector === S.i) ? ' go' : ''}${lit.has(S.i) ? ' lit' : ''}"><path class="bg" d="${arc(165, 199, S.i, .485)}"/><path id="sga${S.i}" d="${d}" fill="none"/><text><textPath href="#sga${S.i}" startOffset="50%">${S.name} ${S.vp}점</textPath></text>${S.echo ? ((q) => `<g class="ec"><circle cx="${q[0]}" cy="${q[1]}" r="2.500"/><circle cx="${q[0]}" cy="${q[1]}" r="6"/></g>`)(pt(174, S.i - .4).map(f1)) : ''}${Array.from({ length: S.size }, (_, j) => { const [x, y] = pt(174, S.i + (j - (S.size - 1) / 2) * .118), o = S.marks[j]; return o === undefined ? `<circle class="hl" cx="${f1(x)}" cy="${f1(y)}" r="3.500"/>` : token(o, x, y, 11); }).join('')}</g>`;
      }).join('');
      function cells(r) {   // 탐사선: 같은 칸이면 옆으로 나란히
        const at = {}; v.players.forEach((p, i) => p.probes.forEach((x, j) => { if (x.r === r) (at[x.s] = at[x.s] || []).push([i, j, p.probes.length]); }));
        return Object.keys(at).map((s) => { const k = v.spaces[(r - 1) * 8 + +s].k, [x, y] = pt(mid(r), +s); return at[s].map(([i, j, n], q) => { const px = x + (q - (at[s].length - 1) / 2) * 13 + (k === 'empty' || at[s].length > 1 ? 0 : 11), py = y - (k === 'empty' ? 0 : flip(r, +s) ? -16 : 13); return token(i, px, py, 17, 'pb' + (i === v.me ? ' me' : '')) + (i === v.me && n > 1 ? `<text class="pn" x="${f1(px)}" y="${f1(py + 5)}">${j + 1}</text>` : ''); }).join(''); }).join('');
      }
      return `<div class="skyb"><svg class="sky${go.length || sig.length ? ' pick' : ''}" viewBox="-200 -200 400 400" role="img" aria-label="${skyLabel()}">${sec}<g class="rg">${[4, 3, 2, 1].map((r) => `<circle class="r${r}" r="${EDGE[r]}"/>`).join('')}</g><path class="grid" d="${[0, 1, 2, 3, 4, 5, 6, 7].map((s) => `M${xy(EDGE[0], s + .5)}L${xy(EDGE[4], s + .5)}`).join('')}"/><path class="see" d="M${xy(EDGE[2] - 2, v.earth.sector)}L${xy(164, v.earth.sector)}"/><circle class="next" r="${EDGE[v.nextRot]}"/><circle class="sun" r="13"/>${mv && !go.length ? `<path class="was" d="${arc(EDGE[mv.r - 1] + 1.500, EDGE[mv.r] - 1.500, mv.s, .47)}"/>` : ''}${go.map((x) => `<path class="tgt" d="${arc(EDGE[x.r - 1] + 1.500, EDGE[x.r] - 1.500, x.s, .47)}"/>`).join('')}${ring}</svg></div>
        <div class="leg"><p class="cap">${v.over ? '탐사가 끝났어요.' : `다음에는 점선 안쪽 고리 ${v.nextRot}개가 반시계 방향으로 한 칸 돌아요. 지구에서 뻗은 점선이 닿는 곳이 지구 쪽 구역이에요.`}${v.echo === null ? '' : ` 겹친 동그라미가 있는 ${v.sectors[v.echo].name} 구역이 공명이에요(신호를 놓으면 +2점).`}${v.whale ? ` 유리고래는 ${v.planets.find((P) => P.id === v.whale).name}에 있어요(+5점).` : ''}${v.seeds.length ? ' 새싹은 홀씨예요(3점 · 데이터 +1).' : ''}</p><button type="button" class="btn sm" data-a="planets">행성 보상</button></div>`;
    }
    const flip = (r, s) => s % 4 === 2 && r % 2 === 1;   // 가로로 나란한 이름이 겹치지 않게 한 고리 걸러 위에 씀
    const token = (i, x, y, z, c = '') => `<svg class="tk ${c}" x="${f1(x - z / 2)}" y="${f1(y - z / 2)}" width="${z}" height="${z}" viewBox="-3 -3 30 30" style="--c:${color(i)}">${SHAPE[i % 4]}</svg>`;
    const skyLabel = () => '태양계 지도. ' + v.players.map((p, i) => p.probes.map((x) => `${nm(i)} 탐사선은 ${cellName(x.r, x.s)}, 고리 ${x.r}, ${v.sectors[x.s].name} 쪽`).join('. ')).filter(Boolean).join('. ');

    /* ---------- 별 신호 · 기술 · 종족과 목표 · 내 카드 ---------- */
    function stars() {
      const sig = sigNow();
      return `<p class="cap">칸이 다 차면 1등은 적힌 점수와 전파 흔적, 2등은 ${v.sectors[0].secondVp}점을 받아요. 신호를 놓을 때마다 데이터도 1개 받아요.</p><ul class="secs">${v.sectors.map((S) => {
        const o = sig.find((x) => x.sector === S.i), h = `<b>${S.name}</b>${star(S.color, S.colorName)}<span class="pips">${pips(S)}</span><span class="tx">1등 ${S.vp}점${S.earth ? tag('지구 쪽', 'hi') : ''}${S.echo ? tag('공명 2점', 'hi') : ''}</span>`;
        return `<li>${o ? btn({ m: o.m, cls: 'sec', h }) : `<div class="box sec">${h}</div>`}</li>`;
      }).join('')}</ul><h3>펼친 카드</h3><ul class="cards">${v.row.map((id) => `<li class="box">${cardBox(id)}</li>`).join('')}</ul>${v.offer.length ? `<h3>라운드 마감 카드</h3><p class="cap">라운드를 마칠 때 1장을 골라 가져가요.</p><ul class="cards">${v.offer.map((id) => `<li class="box">${cardBox(id)}</li>`).join('')}</ul>` : ''}`;
    }
    const cardBox = (id, o) => `<span class="cc">${costs({ cr: card(id).cost }) || ic('cr') + '0'}</span>${body(card(id), o)}`;
    function techs() {
      const on = v.legal && v.legal.main.length;
      return `<p class="cap">인지도 6으로 연구해요. 연구하기 전에 태양계가 한 번 돌아요.</p>${['p', 't', 'c'].map((f) => { const l = v.techs.filter((t) => t.fam === f); return `<h3>${l[0].famName}</h3><ul class="tl">${l.map((t) => { const own = v.me >= 0 && me().tech.includes(t.id), h = techBody(t) + `<span class="ft">${own ? tag('연구함', 'hi') : ''}${t.by.map((s) => sh(s)).join('')}<i class="vh">${t.by.map(nm).join(', ')}</i></span>`; return `<li>${on && !own ? btn({ go: 'tech:' + t.id, h }) : `<div class="box${own ? ' got' : ''}">${h}</div>`}</li>`; }).join('')}</ul>`; }).join('')}`;
    }
    function aliens() {
      const C = v.legal && v.legal.choice;
      return `<h3>외계 종족</h3><ul class="al">${v.aliens.map((a) => {
        const o = C && C.kind === 'trace' && C.options.find((x) => x.alien === a.i), more = v.players.map((_, s) => [s, a.more.filter((x) => x.s === s).length]).filter((x) => x[1]);
        const h = `<b>${a.name}</b><span class="tx">${a.rule}</span><span class="slots">${Object.keys(TRACE).map((c) => `<span class="${a.slots[c] < 0 ? 'no' : ''}">${ic(c)}${TRACE[c]}${a.slots[c] < 0 ? '<small>비었어요</small>' : `<small class="own">${sh(a.slots[c])}${nm(a.slots[c])}</small>`}</span>`).join('')}</span><span class="tx">${a.open ? '흔적을 남기면 ' + a.bonusText : a.bonusText}${a.open ? ` · 남은 종족 카드 ${a.deckN}장` : ''}</span>${more.length ? `<span class="ft">추가 흔적 ${more.map(([s, n]) => `<span>${sh(s)}${n}</span>`).join('')}</span>` : ''}`;
        return `<li>${o ? btn({ m: o.m, h }) : `<div class="box">${h}</div>`}</li>`;
      }).join('')}</ul><h3>최종 목표</h3><p class="cap">${v.miles.join('점 · ')}점이 될 때마다 하나씩 골라요. 먼저 고른 사람이 배율이 높아요.</p><ul class="tl">${v.goals.map((G) => { const o = C && C.kind === 'goal' && C.options.find((x) => x.goal === G.i), h = `<b>${G.name}</b><span class="tx">${G.text}${v.me >= 0 ? ` · 지금 ${me().m[G.k]}` : ''}</span><span class="ft">${G.by.map((s, i) => `<span class="own">${sh(s)}${nm(s)} ${G.rates[Math.min(2, i)]}점</span>`).join('') || '아직 고른 사람이 없어요'}</span>`; return `<li>${o ? btn({ m: o.m, h }) : `<div class="box">${h}</div>`}</li>`; }).join('')}</ul>`;
    }
    function mine() {
      if (v.me < 0) return '';
      const p = me(), L = v.legal, my = L && !L.choice, C = v.computer, put_ = (s) => my && F('place').find((x) => x.slot === s), slot = (on, m, t, off) => m ? `<button type="button" class="sl go" data-m="${esc(JSON.stringify(m.m))}" aria-label="${esc(m.label)}에 데이터 놓기">놓기</button>` : `<span class="sl${on ? ' on' : off ? ' off' : ''}">${on ? ic('data') + '<i class="vh">채움</i>' : ''}</span>`;
      const list = (t, l, o) => l.length ? `<h3>${t}</h3><ul class="cards">${l.map((id) => `<li class="box">${body(card(id), o)}</li>`).join('')}</ul>` : '';
      return `<h3>손패 ${v.hand.length}장</h3>${v.hand.length ? `<ul class="cards">${v.hand.map((id) => `<li>${my ? btn({ go: 'card:' + id, cls: stack[stack.length - 1] === 'card:' + id ? 'on' : '', h: cardBox(id, { prog: p }) }) : `<div class="box">${cardBox(id, { prog: p })}</div>`}</li>`).join('')}</ul>` : '<p class="cap">손패가 없어요.</p>'}
        <h3>컴퓨터 ${p.up}/${C.up}</h3><p class="cap">윗줄 5칸을 다 채우면 분석해서 수식 흔적을 남길 수 있어요.</p><div class="pc">${C.upText.map((t, i) => { const lo = C.low.find((x) => x.under === i + 1), own = lo && p.tech.includes(lo.id); return `<div>${slot(i < p.up, i === p.up && put_('up'))}<small>${t || ''}</small>${lo ? slot(p.low.includes(lo.id), own && put_(lo.id), '', !own) + `<small>${own ? lo.text : '기술 필요'}</small>` : ''}</div>`; }).join('')}</div>
        ${list('진행 중인 임무', p.mis, { prog: p, foot: false })}${list('끝 점수 카드', p.ends, { prog: p, foot: false })}
        <h3>라운드 수입</h3>${v.round === v.rounds ? '<p class="cap">마지막 라운드라서 더 받지 않아요.</p>' : `<p>${have(p.inc)}</p>`}${p.tuck.length ? `<p class="cap">깔아 둔 카드: ${p.tuck.map((id) => `${esc(card(id).name)}(${card(id).incomeName})`).join(', ')}</p>` : ''}`;
    }
    const who = () => v.players.map((p, i) => `<button type="button" class="pl${v.turn === i ? ' on' : ''}${i === v.me ? ' me' : ''}" data-p="${i}" aria-label="${nm(i)}${v.turn === i ? ', 차례' : ''}${p.passed && !v.over ? ', 라운드 마침' : ''}, ${p.score}점, 자금 ${p.cr}, 에너지 ${p.en}, 자세히 보기"><span class="nm">${sh(i)}<span>${nm(i)}</span></span><b>${p.score}점${p.passed && !v.over ? tag('마침') : ''}</b><span class="rs">${ic('cr')}${p.cr}${ic('en')}${p.en}</span></button>`).join('');
    const last = () => `<button type="button" data-a="log"><b>${v.round}/${v.rounds}라운드</b><span>${v.log.slice(-3).reverse().map((l) => `<span>${say(l.t)}</span>`).join('')}</span><u>기록</u></button>`;   // 폰은 맨 위 하나만 보임

    /* ---------- 창 ---------- */
    const open = (t, h, on) => { shut = ctx.sheet(t, `<div class="g-signal-sheet">${h}</div>`, on); };
    const SHEET = {
      log: () => open('기록', `<ol class="lg">${v.log.slice().reverse().map((l) => `<li>${l.s >= 0 ? sh(l.s) : '<i class="ic"></i>'}<span>${say(l.t)}</span></li>`).join('')}</ol>`),
      planets: (id) => open(id ? KIND[id] || v.planets.find((P) => P.id === id).name : '행성 보상', `${KIND[id] ? '' : '<p class="cap">행성에 있는 탐사선이 궤도에 들어가거나 착륙할 수 있어요. 처음 들어가거나 내리면 2점을 더 받아요. 누구든 궤도선이 있으면 착륙이 에너지 1 싸요.</p>'}${v.planets.filter((P) => !id || P.id === id).map((P) => `<section><h3>${P.name} <small>고리 ${P.ring} · ${v.sectors[P.sector].name} 쪽${v.whale === P.id ? ' · 유리고래 +5점' : ''}</small></h3><dl><dt>궤도</dt><dd>${P.orbText} <span class="own">${names(P.orbiters)}</span></dd><dt>착륙</dt><dd>${P.landText} ${names(P.landers)}</dd>${P.moons.map((m) => `<dt>위성</dt><dd>${m.name}: ${m.text} ${m.by < 0 ? '' : names([m.by])}</dd>`).join('')}</dl></section>`).join('')}<h3>다른 칸</h3><dl><dt>혜성</dt><dd>들어가면 인지도 +1</dd><dt>소행성대</dt><dd>${v.me >= 0 && me().tech.includes('p2') ? '들어가면 인지도 +1, 떠날 때 에너지 1 (소행성 항법)' : '떠날 때 에너지 2'}</dd><dt>지구</dt><dd>탐사선이 출발하는 곳이에요. 들어가도 인지도는 오르지 않아요.</dd>${v.seeds.length ? '<dt>홀씨</dt><dd>들어가면 3점 · 데이터 +1</dd>' : ''}</dl>`),
      parts: () => { const R = v.result.rows; open('점수 자세히', `<div class="tblw"><table class="tbl"><thead><tr><th></th>${R.map((r) => `<th class="n">${sh(r.seat)}<br>${nm(r.seat)}</th>`).join('')}</tr></thead><tbody>${R[0].parts.map((x, i) => `<tr><td>${x[0]}</td>${R.map((r) => `<td class="n">${r.parts[i][1]}</td>`).join('')}</tr>`).join('')}<tr><td><b>합계</b></td>${R.map((r) => `<td class="n"><b>${r.score}</b></td>`).join('')}</tr></tbody></table></div>`); },
      help: () => {
        const L = v.legal; if (!L) return; const line = (n, d, ok, w, c) => `<li><b>${n}</b> ${ok ? tag('지금 돼요', 'hi') : tag('안 돼요')}${c ? ` ${c}` : ''}<p>${d}</p>${ok ? '' : `<p class="warn">${esc(w)}</p>`}</li>`;
        open('이번 차례에 할 수 있는 일', `<p class="cap">주요 행동은 딱 1개, 자유 행동은 앞뒤로 몇 번이든 할 수 있어요.</p><h3>점수를 얻는 길</h3>${WAYS}<h3>주요 행동</h3>${L.main.length ? `<ul class="hp">${L.main.map((a) => line(MAIN[a.a][0], what(a.a), a.ok, a.why, a.a === 'play' || a.a === 'pass' ? '' : costs(costOf(a), null, true))).join('')}</ul>` : '<p>이번 차례에는 이미 했어요. 차례를 마치면 돼요.</p>'}<h3>자유 행동</h3><ul class="hp">${Object.keys(FREE).filter((a) => a !== 'sample' || v.aliens.some((x) => x.id === 'moss')).map((a) => line(FREE[a][0], FREE[a][1], F(a).length, FREE[a][2](v, me()))).join('')}</ul>`);
      },
      player: (i) => {
        const p = v.players[i], pn = (x) => { const P = v.planets.find((q) => q.id === x || q.moons.some((m) => m.id === x)); return P.id === x ? P.name : P.moons.find((m) => m.id === x).name; }, li = (l, e) => l.length ? l.join(', ') : e || '없음', cd = (l) => l.length ? `<ul>${l.map((id) => `<li><b>${esc(card(id).name)}</b> ${prog(card(id), p)}<br>${esc(card(id).text)}</li>`).join('')}</ul>` : '없음';
        open(ctx.name(i), `<p class="big">${sh(i)}<b>${p.score}점</b>${p.mile ? `<small>다음 목표 고르기 ${p.mile}점</small>` : ''}${i === v.first && !v.over ? tag('이번 라운드 시작') : ''}</p><p class="cs">${have({ cr: p.cr, en: p.en, pub: p.pub, data: p.data, card: p.handN })}</p><dl>
          <dt>라운드 수입</dt><dd>${v.round === v.rounds ? '마지막 라운드라서 더 받지 않아요' : p.inc ? `자금 ${p.inc.cr} · 에너지 ${p.inc.en} · 카드 ${p.inc.card}` : '모두 고르면 보여요'}</dd><dt>탐사선</dt><dd>${li(p.probes.map((x) => `${cellName(x.r, x.s)}(고리 ${x.r})`), '우주에 없음')} · 최대 ${p.probeMax}대</dd><dt>궤도선</dt><dd>${li(p.orb.map(pn))}</dd><dt>착륙선</dt><dd>${li(p.land.map(pn))}</dd><dt>차지한 구역</dt><dd>${li(p.wins.map((s) => v.sectors[s].name))}</dd><dt>생명 흔적</dt><dd>전파 ${p.traces.radio} · 생체 ${p.traces.bio} · 수식 ${p.traces.math}</dd><dt>컴퓨터</dt><dd>윗줄 ${p.up}/${v.computer.up}${p.low.length ? ` · 아랫줄 ${p.low.length}` : ''}</dd><dt>기술</dt><dd>${li(p.tech.map((t) => v.techs.find((x) => x.id === t).name))}</dd><dt>최종 목표</dt><dd>${li(p.goals.map((o) => { const G = v.goals[o.g]; return `${G.name}(${G.kName} ${p.m[G.k]} × ${o.rate} = ${p.m[G.k] * o.rate}점)`; }))}</dd>${p.samples ? `<dt>이끼 견본</dt><dd>${p.samples}개 · ${v.sampleVp[p.samples]}점</dd>` : ''}<dt>끝낸 임무</dt><dd>${li(p.done.map((id) => esc(card(id).name)))}</dd><dt>진행 중인 임무</dt><dd>${cd(p.mis)}</dd><dt>끝 점수 카드</dt><dd>${cd(p.ends)}</dd></dl>`);
      }
    };

    /* ---------- 그리기 ---------- */
    const focusOn = (el, show) => { el.focus({ preventScroll: true }); if (show && wide.matches) el.scrollIntoView({ block: 'nearest' }); };   // 넓은 화면은 아래 칸이 고정이 아니라서, 보이던 초점이 위 막대 뒤로 숨지 않게
    const inView = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    function put(q, h) {   // 바뀐 칸만 다시 그림. 초점은 같은 단추로, 없으면 아래 칸 제목으로
      if (html.get(q) === h) return false; const el = $(q), a = document.activeElement, had = el.contains(a) && a !== document.body ? [a.dataset.m, a.dataset.go, a.dataset.a, a.dataset.p] : null, was = had && inView(a);
      html.set(q, h); el.innerHTML = h;
      if (had) { const same = [...el.querySelectorAll('button')].find((b) => !b.disabled && had.some(Boolean) && [b.dataset.m, b.dataset.go, b.dataset.a, b.dataset.p].join('|') === had.join('|')) || $('.dock h3') || $('.dock:not([hidden])'); if (same) focusOn(same, was); }
      return true;
    }
    function paint() {
      while (stack.length && !valid(stack[stack.length - 1])) stack.pop();
      const C = v.legal && v.legal.choice, s = stack[stack.length - 1] || '', key = C ? C.kind + (C.options[0].m.c || '') : s;
      if (key !== lastKey) { const t = C ? TABOF[C.kind] : s.startsWith('tech:') ? 'tech' : TABOF[s.split(':')[1]]; if (t) tab = t; }
      const see = v.me < 0 || wide.matches; if (see && tab === 'mine') tab = 'solar';
      const sg = root.firstElementChild, cl = 'sg' + (v.me < 0 ? ' watch' : ''); if (sg.className !== cl) sg.className = cl;
      put('.p-solar', sky()); put('.p-star', stars()); put('.p-tech', techs()); put('.p-alien', aliens()); put('.p-mine', mine()); put('.who', who()); put('.last', last());
      const D = dock(), dk = $('.dock'); if ($('.who').style.getPropertyValue('--n') !== String(v.n)) $('.who').style.setProperty('--n', v.n); if (dk.hidden === !!D) dk.hidden = !D; put('.dock', D);
      if (key !== lastKey) { const o = $('.dock .opts'); if (o) o.scrollTop = 0; } lastKey = key;
      for (const [k] of TABS) { const on = k === tab, b = $('#sgt-' + k), pn = $('#sgp-' + k); if (b.getAttribute('aria-selected') !== String(on)) { b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; } if (pn.classList.contains('show') !== on) pn.classList.toggle('show', on); }
    }
    function update(nv) {
      v = nv; const top = v.ev.length ? v.ev[v.ev.length - 1].n : 0, first = !lastEv, fresh = v.ev.filter((e) => e.n > lastEv); lastEv = Math.max(lastEv, top); paint();
      if (first || !fresh.length) return;
      const rot = fresh.find((e) => e.k === 'rotate'); if (rot && !ctx.reduced) for (let i = 1; i <= rot.rings; i++) $(`.gl${i}`).classList.add('spin');
      const has = (...k) => fresh.some((e) => k.includes(e.k)); if (has('reveal', 'sector', 'mission')) ctx.sfx('win'); else if (has('launch', 'orbit', 'land', 'signal', 'trace', 'move', 'place', 'tech')) ctx.sfx('chip'); else if (has('play', 'draw', 'income', 'corner')) ctx.sfx('card');
    }
    function send(m) {
      if (busy) return; busy = true; root.classList.add('busy');
      const end = () => { busy = false; root.classList.remove('busy'); }; ctx.send(m).then(end, end);
    }
    function go(s) {
      if (busy) return; if (!s) stack.pop(); else { if (/^(card|tech)/.test(s)) stack = stack.filter((x) => !/^(card|tech)/.test(x)); stack.push(s); }
      paint(); const h = $('.dock h3'); if (h) focusOn(h, true);
      if (!wide.matches && s && TABOF[s.split(':')[1]] === 'solar') $('.L .tabs').scrollIntoView({ block: 'start' });
    }
    function tapSky(e) {   // 칸이 손가락보다 작아서, 누른 곳에서 가장 가까운 것을 고름
      const el = $('.sky'), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM().inverse()), near = (l, max) => { let b = null, d = max; for (const x of l) { const [a, c] = pt(x.R || mid(x.r), x.s), k = Math.hypot(a - q.x, c - q.y); if (k < d) { d = k; b = x; } } return b; };
      const g = near(stepsNow(), 34); if (g) return stepsNow().filter((x) => x.r === g.r && x.s === g.s).length > 1 ? ctx.toast('어느 탐사선인지 아래에서 골라 주세요') : send(g.m);
      const o = near(sigNow().map((x) => ({ m: x.m, R: 180, s: x.sector })), 60); if (o) return send(o.m);
      if (stepsNow().length || sigNow().length) return;
      if (v.legal && !v.legal.choice && F('move').length && near(me().probes, 20)) return go('free:move');
      const P = near(v.spaces.filter((x) => x.k !== 'empty'), 24); if (P) return SHEET.planets(P.k);
      if (near(v.sectors.map((S) => ({ R: 180, s: S.i })), 60)) { tab = 'star'; paint(); }
    }
    function click(e) {
      const b = e.target.closest('button'); if (!b) { if (e.target.closest('.sky')) tapSky(e); return; }
      const d = b.dataset; if (b.disabled) return;
      if (d.tab) { tab = d.tab; paint(); } else if (d.m) send(JSON.parse(d.m)); else if (d.go !== undefined) go(d.go); else if (d.p) SHEET.player(+d.p); else if (d.a) SHEET[d.a]();
    }
    function keys(e) {   // 탭 줄은 화살표로 옮김
      if (!e.target.dataset.tab || !/^Arrow(Left|Right)$/.test(e.key)) return;
      const l = [...root.querySelectorAll('[data-tab]')].filter((x) => x.offsetWidth), i = l.indexOf(e.target), n = l[(i + (e.key === 'ArrowRight' ? 1 : l.length - 1)) % l.length]; n.click(); n.focus();
    }
    const resize = () => v && paint();
    root.addEventListener('click', click); root.addEventListener('keydown', keys); wide.addEventListener('change', resize);
    return { update, destroy() { wide.removeEventListener('change', resize); root.removeEventListener('click', click); root.removeEventListener('keydown', keys); if (shut) shut(); root.innerHTML = ''; } };
  },

  rules: () => `<p>탐사 기관을 이끌어 탐사선을 보내고, 별의 신호를 듣고, 외계 생명의 흔적을 찾아요. 5라운드(짧은 판은 3라운드) 뒤 점수가 가장 높은 사람이 이겨요.</p>
  <h3>점수를 얻는 길</h3>${WAYS}
  <h3>준비</h3><p>카드 5장(짧은 판은 6장)을 받고 1장(짧은 판은 2장)을 수입으로 깔아요. 자금 3 · 에너지 3 · 인지도 4에 깐 카드의 자원을 더해 시작하고, 시작 자리부터 0 · 1 · 2 · 3점을 받아요.</p>
  <h3>내 차례</h3><p>주요 행동을 딱 1개 하고, 자유 행동은 그 앞뒤로 몇 번이든 해요. 그다음 차례를 마쳐요.</p>
  <table><tr><th>주요 행동</th><th>비용</th><th>하는 일</th></tr>
  <tr><td>발사</td><td>자금 2</td><td>지구에 탐사선을 놓아요. 우주에는 1대(기술이 있으면 2대)까지 둘 수 있어요.</td></tr>
  <tr><td>궤도 진입</td><td>자금 1 · 에너지 1</td><td>행성의 탐사선이 궤도선이 돼요. 보상을 받고 손패 1장을 수입으로 깔아요. 깐 카드의 자원은 바로 1, 그 뒤 라운드마다 1씩 받아요. 그 행성의 첫 궤도선이면 +2점이에요.</td></tr>
  <tr><td>착륙</td><td>에너지 3</td><td>보상과 생체 흔적을 받아요. 누구든 궤도선이 있으면 에너지 1 싸요. 그 행성의 첫 착륙이면 +2점이에요. 위성은 기술이 필요하고 한 번만 내릴 수 있어요.</td></tr>
  <tr><td>별 스캔</td><td>자금 1 · 에너지 2</td><td>인지도 +1. 지구 쪽 구역에 신호 1개, 펼친 카드 1장을 버려 그 색 구역에 신호 1개를 놓아요.</td></tr>
  <tr><td>분석</td><td>에너지 1</td><td>컴퓨터 윗줄 5칸이 찼을 때 해요. 컴퓨터를 비우고 수식 흔적을 남겨요.</td></tr>
  <tr><td>카드 사용</td><td>카드의 자금</td><td>즉시 효과, 임무, 끝 점수 카드가 있어요. 임무는 조건을 채우면 저절로 끝나요.</td></tr>
  <tr><td>기술 연구</td><td>인지도 6</td><td>태양계가 먼저 돌고, 기술과 보너스를 받아요. 그 기술을 처음 연구하면 +2점이에요.</td></tr>
  <tr><td>라운드 마치기</td><td>없음</td><td>이번 라운드에서 빠져요. 처음 마친 사람은 태양계를 돌려요. 손패를 4장까지 줄이고 마감 카드 1장을 받아요. 마지막 라운드에는 둘 다 하지 않아요.</td></tr></table>
  <h3>자유 행동</h3><ul><li>이동: 한 칸에 에너지 1, 소행성대를 떠날 때는 2예요. 지구 말고 다른 행성이나 혜성에 들어가면 인지도 +1이에요. 태양은 지나갈 수 없어요.</li><li>데이터 놓기: 컴퓨터 왼쪽 칸부터 채워요. 2번 칸은 인지도 +1, 4번 칸은 2점이에요. 컴퓨터 기술이 있으면 그 아래 칸도 채울 수 있어요.</li><li>교환: 자금 · 에너지 · 카드 중 같은 것 2개를 다른 것 1개로 바꿔요.</li><li>카드 받기: 인지도 3을 내고 펼친 카드나 더미에서 1장을 가져와요.</li><li>손패 버리기: 손패 1장을 버리고 카드에 적힌 데이터 1, 이동력 1, 인지도 1 중 하나를 받아요.</li></ul>
  <p>데이터는 6개, 인지도는 10까지만 가질 수 있어요. 넘치면 사라져요.</p>
  <h3>도는 태양계</h3><p>안쪽 고리 1개 → 2개 → 3개 → 다시 1개 순서로 반시계 방향으로 한 칸씩 돌아요. 고리 위의 탐사선도 함께 움직여요. 가장 바깥 고리와 별 구역은 돌지 않아요.</p>
  <h3>별 신호</h3><p>신호를 놓을 때마다 데이터 1개를 받아요. 구역이 다 차면 신호가 가장 많은 사람이 구역 점수(5점 또는 7점)와 전파 흔적을 받고, 2등은 3점을 받고 신호 1개를 남겨요. 수가 같으면 나중에 놓은 사람이 앞서요.</p>
  <h3>흔적과 외계 종족</h3><p>전파 · 생체 · 수식 흔적을 두 종족 중 하나에 남겨요. 빈 칸이면 5점과 인지도 +1, 이미 찬 칸이면 2점이에요. 세 칸이 다 차면 종족이 드러나고, 세 칸의 주인이 종족 카드를 1장씩 받아요. 그 뒤로는 흔적마다 2점, 종족 카드 1장(남아 있으면), 종족 보너스를 받아요.</p>
  <ul><li>메아리새: 공명 구역에 신호를 놓으면 2점이에요. 공명은 다음 구역으로 옮겨 가요. 보너스는 데이터 1개예요.</li><li>홀씨방랑자: 홀씨가 있는 칸에 들어가면 3점과 데이터 1개예요. 라운드마다 2개씩 늘어요. 보너스는 이동력 2예요.</li><li>유리고래: 고래가 있는 행성에 궤도 진입하거나 착륙하면 +5점이에요. 태양계가 돌 때마다 다음 행성으로 가요. 보너스는 에너지 1이에요.</li><li>셈이끼: 자유 행동으로 데이터 2개를 내면 견본 1개예요. 견본 1~6개는 끝날 때 2 · 5 · 9 · 14 · 20 · 26점이에요. 보너스는 견본 1개예요.</li></ul>
  <h3>라운드가 끝나면</h3><p>모두 마치면 자금 2 · 에너지 2 · 카드 1장에 깔아 둔 수입 카드 1장마다 1씩 더 받아요. 시작 자리는 한 칸 옮겨 가요. 마지막 라운드 뒤에는 수입이 없어요.</p>
  <h3>끝 점수</h3><p>25점 · 50점 · 70점이 될 때마다 최종 목표를 1개 골라요. 먼저 고를수록 배율이 높아요. 끝나면 지금까지의 점수에 최종 목표, 끝 점수 카드, 이끼 견본을 더해요. 점수가 같으면 같은 순위예요.</p>`
};
