/* 해골 해적단 — 게임 화면. 규칙 판정은 서버가 하고, 여기서는 view 를 그리고 고른 것을 보냄 (형식: board_rt/규격.txt) */
const SUIT = ['산호', '나침반', '등불', '검은 파도'], TRUMP = 3;
const suit = c => c < 56 ? Math.floor(c / 14) : -1, val = c => c % 14 + 1;
const KIND = c => c < 56 ? 'num' : c < 61 ? 'esc' : c < 66 ? 'pir' : ['dis', 'cap', 'mer', 'mer', 'oct', 'wha', 'loot', 'loot'][c - 66];
const SP = {   // 특수 카드: 이름, 고르면 보이는 한 줄 설명
  esc: ['도망', '거의 언제나 져요. 트릭을 피하고 싶을 때 내요.'],
  pir: ['해적', '숫자 카드와 인어를 이겨요. 유령 선장에게는 져요.'],
  dis: ['변장꾼', '해적이나 도망 중에서 골라 내요.'],
  cap: ['유령 선장', '숫자 카드와 해적을 이겨요. 인어에게만 져요.'],
  mer: ['인어', '숫자 카드와 유령 선장을 이겨요. 해적에게는 져요.'],
  oct: ['대왕 문어', '이 트릭은 아무도 못 가져가요.'],
  wha: ['안개 고래', '특수 카드가 힘을 잃고, 무늬와 상관없이 가장 큰 수가 이겨요.'],
  loot: ['보물 자루', '도망처럼 져요. 딴 사람과 동맹이 되고, 둘 다 비딩을 맞히면 20점씩 받아요.'],
};
const BONUS = { n14: '14 카드', t14: '검은 파도 14', mermaid: '인어 잡기', pirate: '해적 잡기', captain: '유령 선장 잡기', loot: '보물 동맹' };

/* 그림: f = 채움, h = 종이색 채움, 나머지는 선 */
const GLYPH = [
  '<path d="M12 21.5c0-4-.5-6 0-9 .4-3 2.5-4 2-8M12 15c-1-3.5-5.5-2.5-6-7M12 18c4 .5 6.5-1.5 6-5M7.5 11.5c-2 .5-3.5-.5-4.5-2M18 14.5c1.5-1 2.5-2 2.5-4M13.5 8.5c2 0 3.5-1 4-3"/>',
  '<circle cx="12" cy="12" r="9.5"/><path class="f" d="M12 4.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z"/>',
  '<path d="M12 1.5v3M12 19v4"/><path class="f" d="M8.5 4h7v2h-7zM8.5 18h7v2h-7zM7.5 6.5h9c2.5 1.5 4 3.300 4 5.5s-1.5 4-4 5.5h-9c-2.5-1.5-4-3.300-4-5.5s1.5-4 4-5.5z"/><path class="p" d="M9 7c-1.5 3-1.5 7 0 10M15 7c1.5 3 1.5 7 0 10"/>',
  '<path class="f" d="M2 20c5-1 5-14 13-14 4 0 6.5 2.700 6.5 5.5 0 2.200-1.600 3.700-3.5 3.700-1.5 0-2.5-1-2.5-2.200-2.5-.5-4.5 1.5-3.5 4 .6 1.5 2 3 4 3z"/>',
].map(p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`);
const ART = Object.fromEntries(Object.entries({
  esc: '<path d="M3 13h7M2 19h6"/><circle class="f" cx="24" cy="13" r="4"/><path class="f" d="M17 28c0-6 2-8 7-8s7 2 7 8zM6 28h36l-6 9H12z"/><path d="M34 16L20 42M4 43c4-3 7-3 10 0s7 3 10 0 7-3 10 0 7 3 10 0"/>',
  pir: '<path class="f" d="M5 20c7-2 9-13 19-13s12 11 19 13c-8 4-30 4-38 0z"/><path d="M12 24v6c0 8 5 12 12 12s12-4 12-12v-6M13 24l22 5M19 36c3 2 7 2 10 0"/><path class="f" d="M15 26h8c0 8-8 8-8 0z"/><circle class="f" cx="30" cy="31" r="1.5"/>',
  dis: '<path d="M5 13c13-4 25-4 38 0 0 16-7 26-19 26S5 29 5 13z"/><path class="f" d="M24 10v29C12 39 5 29 5 13c7-2 13-3 19-3z"/><path class="h" d="M11 20c3-3 7-3 9 1-3 3-7 2-9-1z"/><path class="f" d="M37 20c-3-3-7-3-9 1 3 3 7 2 9-1z"/><path d="M24 32c3 0 5-1 6-3"/><path class="p" d="M24 32c-3 0-5-1-6-3"/>',
  cap: '<path d="M10 43V24c0-9 6-13 14-13s14 4 14 13v19l-5-4-4 4-5-4-5 4-4-4z"/><path class="f" d="M5 19c1-5 6-6 9-7 2-5 5-8 10-8s8 3 10 8c3 1 8 2 9 7-11-4-27-4-38 0z"/><circle class="h" cx="24" cy="10.5" r="2.5"/><circle class="f" cx="19" cy="26" r="2.5"/><circle class="f" cx="29" cy="26" r="2.5"/><path d="M20 34c2 1.5 6 1.5 8 0"/>',
  mer: '<path class="f" d="M24 20C21 9 11 5 5 7c2 9 9 13 19 13s17-4 19-13c-6-2-16 2-19 13z"/><path d="M22 20c-1 6-6 9-5 19M26 20c1 6 6 9 5 19M21 28c2 2 4 2 6 0M19 34c3 2 7 2 10 0M4 42c4-3 7-3 10 0s7 3 10 0 7-3 10 0 7 3 10 0"/>',
  oct: '<path class="f" d="M11 27c-2-12 4-20 13-20s15 8 13 20z"/><circle class="h" cx="19" cy="20" r="2.5"/><circle class="h" cx="29" cy="20" r="2.5"/><path d="M13 27c1 8-5 5-9 11M20 27c1 9-5 8-6 15M28 27c-1 9 5 8 6 15M35 27c-1 8 5 5 9 11"/>',
  wha: '<path d="M8 8h14M18 13h12"/><path class="f" d="M4 30c0-8 7-12 16-12 10 0 13 5 17 8 0-4-1-6-4-9 4-1 7 0 8 3 1-3 3-4 5-4 0 14-7 24-22 24C12 40 4 38 4 30z"/><circle class="h" cx="13" cy="28" r="2"/>',
  loot: '<path class="f" d="M18 14C15 20 6 25 6 34c0 6 4 9 18 9s18-3 18-9c0-9-9-14-12-20z"/><path d="M16 14h16M18 6l2 8M30 6l-2 8M24 5v9"/><circle class="h" cx="24" cy="30" r="6.5"/><path d="M24 27v6"/>',
}).map(([k, p]) => [k, `<svg viewBox="0 0 48 48" aria-hidden="true">${p}</svg>`]));

const cardName = (c, as) => c < 56 ? `${SUIT[suit(c)]} ${val(c)}` : SP[KIND(c)][0] + (as ? `(${as === 'escape' ? '도망' : '해적'})` : '');
const effect = c => c >= 56 ? SP[KIND(c)][1] : suit(c) === TRUMP ? '으뜸 무늬라 다른 무늬를 모두 이겨요.' : '따라 내는 무늬 중에서는 큰 수가 이겨요.';
const face = (c, as) => c < 56
  ? `<b>${val(c)}</b><i>${GLYPH[suit(c)]}</i><u>${GLYPH[suit(c)]}</u>`
  : `<u>${ART[KIND(c)]}</u><small>${as ? (as === 'escape' ? '변장: 도망' : '변장: 해적') : SP[KIND(c)][0]}</small>`;
const cls = c => 'c ' + (c < 56 ? 's' + suit(c) : 'k-' + KIND(c));
const num = x => x < 0 ? '−' + -x : '' + x;
const sign = x => x > 0 ? '+' + x : x < 0 ? '−' + -x : '0';

/** 끝난 트릭에서 왜 그 카드가 이겼는지 한 문장 */
function why(t) {
  const k = t.plays.map(p => p.as === 'escape' ? 'esc' : p.c === 66 ? 'pir' : KIND(p.c)), at = t.plays.findIndex(p => p.s === t.win), n = x => k.filter(y => y === x).length;
  if (t.fx === 'octopus') return '대왕 문어가 나와서 아무도 못 가져가요';
  if (at < 0) return '안개 고래가 나왔는데 숫자 카드가 없어서 트릭이 사라졌어요';
  const c = t.plays[at].c, w = k[at];
  if (t.fx === 'whale') return `안개 고래 때문에 숫자만 견줘서 가장 큰 ${val(c)} 카드가 이겼어요${t.plays.filter(p => p.c < 56 && val(p.c) === val(c)).length > 1 ? '. 같은 수는 먼저 낸 쪽이 이겨요' : ''}`;
  if (w === 'mer') return n('cap') ? '인어가 유령 선장을 이겼어요' : n('mer') > 1 ? '인어가 둘이면 먼저 낸 쪽이 이겨요' : '인어는 숫자 카드를 모두 이겨요';
  if (w === 'cap') return n('pir') ? '유령 선장이 해적을 이겼어요' : '유령 선장은 숫자 카드를 모두 이겨요';
  if (w === 'pir') return n('mer') ? '해적이 인어를 이겼어요' : n('pir') > 1 ? '해적이 여럿이면 먼저 낸 쪽이 이겨요' : '해적은 숫자 카드를 모두 이겨요';
  if (w !== 'num') return '모두 지는 카드라 먼저 낸 쪽이 가져가요';
  const s = suit(c), same = t.plays.filter(p => suit(p.c) === s).length > 1;
  return s === TRUMP ? (same ? '으뜸 무늬인 검은 파도 중에서 가장 큰 수예요' : '검은 파도는 다른 무늬를 모두 이겨요') : same ? `처음 나온 무늬인 ${SUIT[s]} 중에서 가장 큰 수예요` : `처음 나온 무늬인 ${SUIT[s]} 카드가 이겼어요`;
}

function mount(root, ctx) {
  const esc = ctx.esc;
  let v = null, room = null, pick = null, bid = null, sent = null, heard = -1, close = null, since = 0;   // since: 미리 골라 둔 카드가 있는 채로 내 차례가 된 때
  root.innerHTML = '<div class="mt"></div><ul class="ps" aria-label="참가자"></ul><section class="tb" aria-label="탁자"></section><section class="dk" aria-label="내 카드"><div class="ac"></div><div class="hd"></div></section><section class="lg" aria-label="진행 기록"></section>';
  const [mt, ps, tb, dk, lg] = root.children, [ac, hd] = dk.children;

  const nm = i => i === v.me ? '나' : esc(ctx.name(i));
  const who = i => i === v.me ? '내가' : `${esc(ctx.name(i))}님이`;
  const av = i => `<i class="av" style="--c:${ctx.color(i)}" aria-hidden="true">${esc([...String(ctx.name(i))][0] || '?')}</i>`;
  const pic = (p, extra = '') => `<div class="${cls(p.c)}" role="img" aria-label="${cardName(p.c, p.as)}${extra}">${face(p.c, p.as)}</div>`;
  const mine = () => v.me >= 0 && v.pend.includes(v.me);
  // 보낸 뒤 그 결과가 화면에 올 때까지 다시 누르지 못하게 하는 표시
  const sig = () => [v.phase, v.round, v.trickNo, v.hand.length, v.me >= 0 && v.players[v.me].ready].join();
  const busy = () => sent !== null && sent === sig();

  /** 비딩과 견준 지금 상태: [모양, 짧은 말, 풀어 쓴 말] */
  function goal(p) {
    const need = p.bid - p.won, left = v.cards - v.tricks.length;
    if (need < 0) return ['over', '넘침', `비딩보다 ${-need}트릭 많아요. 지금은 ${num(p.bid ? 10 * need : -10 * v.cards)}점이에요.`];
    if (need > left) return ['over', '부족', '남은 트릭으로는 비딩을 못 채워요.'];
    return need ? ['need', need + ' 더', `${need}트릭 더 따야 해요.`] : ['ok', '맞음', left ? '비딩에 딱 맞아요. 더 따면 안 돼요.' : '비딩에 딱 맞아요.'];
  }

  // 총점 순위. 모두 같으면 적지 않음
  const rank = p => v.players.some(q => q.score !== p.score) ? `<span class="rk">${1 + v.players.filter(q => q.score > p.score).length}위</span>` : '';
  const tally = (p, g) => `<b>${p.won}/${p.bid}</b><em class="${g[0]}">${g[1]}</em>`;

  function players() {
    return v.players.map((p, i) => {
      const turn = v.pend.includes(i) && v.phase === 'play', g = p.bid !== null && v.phase !== 'bid' ? goal(p) : null, seat = room.seats[i] || {};
      const line = g ? `<b aria-hidden="true"><span class="lb">딴 수 </span>${p.won}<span class="sl">/</span><span class="lb">비딩 </span>${p.bid}</b><em class="${g[0]}" aria-hidden="true">${g[1]}</em><span class="vh">딴 수 ${p.won}, 비딩 ${p.bid}. ${g[2]}</span>`
        : `<em class="${p.ready ? 'ok' : 'need'}">${p.ready ? '골랐어요' : '고르는 중'}</em>`;
      return `<li class="p${i === v.me ? ' me' : ''}${turn ? ' turn' : ''}" title="${esc(ctx.name(i))}">${turn ? '<span class="now">차례</span>' : seat.afk ? '<span class="now off">자동</span>' : seat.on === false && !seat.bot ? '<span class="now off">끊김</span>' : ''}
<div class="nx">${av(i)}<span>${nm(i)}</span></div><div class="wb">${line}</div><div class="sc">${num(p.score)}점${rank(p)}${p.bonus && !v.over && v.phase !== 'round' && (!g || g[0] !== 'over') ? ` <span class="bn" title="비딩을 맞히면 받는 보너스">보너스 ${sign(p.bonus)}</span>` : ''}</div></li>`;
    }).join('');
  }

  function meta() {
    const bidding = v.phase === 'bid';
    return `<p><b>${v.round}/${v.rounds}라운드${bidding ? '' : ` · 트릭 ${v.trickNo}/${v.cards}`}</b><span>${bidding ? `카드 ${v.cards}장씩` : `비딩 합 ${v.bidSum} · <span class="x">표시는 </span>딴 수/비딩`}</span></p><button type="button" class="btn sm" data-a="last">지난 트릭</button><button type="button" class="btn sm" data-a="score">점수표</button>`;
  }

  function bidPanel() {
    if (!mine() && v.me >= 0) return `<div class="mid"><h3>내 비딩은 ${v.players[v.me].bid}트릭이에요</h3><p>${v.pend.length}명이 아직 고르고 있어요. 모두 고르면 한꺼번에 공개돼요.</p></div>`;
    if (v.me < 0) return `<div class="mid"><h3>몇 트릭을 딸지 정하고 있어요</h3><p>${v.pend.length}명이 아직 고르고 있어요. 모두 고르면 한꺼번에 공개돼요.</p></div>`;
    let b = '';
    for (let i = v.legal.min; i <= v.legal.max; i++) b += `<button type="button" class="nb" data-b="${i}" aria-pressed="${bid === i}" aria-label="${i}트릭, 맞히면 ${i ? i * 20 : v.cards * 10}점">${i}<small>+${i ? i * 20 : v.cards * 10}점</small></button>`;
    return `<div class="mid"><h3>이번 라운드에 몇 트릭을 딸까요?</h3>${v.round === 1 ? '<p>모두 한 장씩 내면 한 트릭이에요. 가장 센 카드를 낸 사람이 따요.</p>' : ''}<p>첫 카드는 ${who(v.lead)} 내요.</p><div class="nbs" style="--bc:${v.cards < 6 ? v.cards + 1 : Math.ceil((v.cards + 1) / 2)}" role="group" aria-label="비딩">${b}</div></div>`;
  }

  function trick() {
    const done = v.phase === 'trick', t = v.trick, first = t.length ? t[0].s : v.lead, last = v.tricks[v.tricks.length - 1];
    const led = done ? (v.suit >= 0 ? `<span class="led s${v.suit}">${GLYPH[v.suit]}${SUIT[v.suit]}</span> 무늬로 시작한 트릭이 끝났어요` : `${v.trickNo}번째 트릭이 끝났어요`) : v.suit >= 0 ? `<span class="led s${v.suit}">${GLYPH[v.suit]}${SUIT[v.suit]}</span> 무늬를 따라 내요` : v.suit === -2 ? '무늬와 상관없이 아무 카드나 낼 수 있어요' : t.length ? '아직 따라 낼 무늬가 없어요' : `${who(v.lead)} 첫 카드를 내요`;
    const slots = v.players.map((_, k) => {
      const s = (first + k) % v.n, p = t[k], win = v.now.i === k, cur = !p && v.turn === s;
      const mark = win ? `<span class="wn">${done ? '가져감' : '이기는 중'}</span>` : '';
      return `<li class="${p && k === t.length - 1 ? 'new' : ''}${win ? ' win' : ''}">${mark}${p ? pic(p) : `<div class="c none">${cur ? '<small>고르는 중</small>' : ''}</div>`}<span class="nn">${nm(s)}</span><span class="wb" aria-hidden="true">${tally(v.players[s], goal(v.players[s]))}</span></li>`;
    }).join('');
    const foot = `<p class="ft">${!done && last ? `지난 트릭: ${last.win < 0 ? '' : nm(last.win) + ' · '}${why(last)}` : ''}</p>`;
    return `<h3>${led}</h3><ol class="ts n${v.n}" style="--n:${v.n}">${slots}</ol>${foot}`;
  }

  /** 라운드 결과표: 총점 순 */
  function roundTable() {
    const h = v.hist[v.hist.length - 1], order = h.rows.map((_, i) => i).sort((a, b) => h.rows[b].total - h.rows[a].total || a - b);
    const rows = order.map(i => {
      const r = h.rows[i], d = r.won - r.bid;
      const note = d ? `실패 · ${Math.abs(d)}트릭 ${d > 0 ? '넘침' : '모자람'}` : ['성공', ...r.items.map(x => `${BONUS[x.k]} ${sign(x.pts)}`)].join(' · ');
      return `<tr${i === v.me ? ' class="me"' : ''}><th scope="row"><div>${av(i)}<span>${nm(i)}</span></div><small class="${d ? 'bad' : 'good'}">${note}</small></th><td>${r.bid}</td><td>${r.won}</td><td>${r.bonus ? sign(r.bonus) : '0'}</td><td>${sign(r.pts)}</td><td><b>${num(r.total)}</b></td></tr>`;
    }).join('');
    return `<h3>${v.over ? '마지막 라운드 결과예요' : `${h.round}라운드 결과예요`}</h3><table class="rt"><thead><tr><th scope="col">이름</th><th scope="col">비딩</th><th scope="col">딴 수</th><th scope="col">보너스</th><th scope="col">이번</th><th scope="col">총점</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function action() {
    const btn = (label, on, extra = '') => `<button type="button" class="btn pri" data-a="go"${extra}${on ? '' : ' disabled'}${busy() ? ' data-busy' : ''}>${label}</button>`, say = (t, warn) => `<p${warn ? ' class="bad"' : ''}>${t}</p>`;
    if (v.phase === 'trick') {
      const t = v.tricks[v.tricks.length - 1], pts = t.bonus.reduce((a, b) => a + b.pts, 0);
      const more = [pts ? `비딩을 맞히면 보너스 ${sign(pts)}점` : '', t.loot.length ? `보물 동맹: ${[t.win, ...t.loot].map(nm).join(', ')}` : ''].filter(Boolean).join(', ');
      return `<p><b>${t.win < 0 ? '아무도 가져가지 못했어요' : who(t.win) + ' 가져갔어요'}</b><br>${why(t)}.${more ? ' ' + more : ''}</p>`;
    }
    if (v.me < 0) return '';
    if (v.phase === 'bid') {
      if (!mine()) return say('카드를 보면서 기다려 주세요.');
      if (bid === null) return say('카드를 보고 딸 트릭 수를 골라 주세요. 정하면 못 바꿔요.') + btn('정하기', false);
      return say(bid ? `맞히면 +${bid * 20}점, 틀리면 1트릭 차이마다 −10점이에요.` : `하나도 안 따면 +${v.cards * 10}점, 하나라도 따면 −${v.cards * 10}점이에요.`) + btn(`${bid}트릭으로 정하기`, !busy());
    }
    if (!v.hand.length) return say(goal(v.players[v.me])[2]);
    const my = mine(), reason = pick !== null && my && v.legal.why[pick], name = pick !== null ? `<b>${cardName(pick)}</b> · ` : '';
    if (reason) return say(`${name}${esc(reason)}.`, true) + btn('내기', false);
    if (pick === null) return say((my ? '낼 카드를 골라 주세요. ' : '') + goal(v.players[v.me])[2]) + btn('내기', false);
    const modes = my && v.legal.modes[pick];
    if (modes) return `${say(name + effect(pick))}<div class="two">${modes.map(m => `<button type="button" class="btn" data-a="go" data-as="${m}"${busy() ? ' disabled data-busy' : ''}>${m === 'pirate' ? '해적으로 내기' : '도망으로 내기'}</button>`).join('')}</div>`;
    return say(name + effect(pick) + (my ? '' : ' 내 차례에 낼 수 있어요.')) + btn('내기', my && !busy());
  }

  const hand = () => v.hand.map(c => {
    const no = mine() && v.phase === 'play' && v.legal.why[c];
    return `<button type="button" class="${cls(c)}${no ? ' no' : ''}" data-c="${c}" aria-pressed="${pick === c}"${no ? ' aria-disabled="true"' : ''} aria-label="${cardName(c)}${no ? ', 지금은 못 내요' : ''}">${face(c)}</button>`;
  }).join('');

  const logs = () => '<h3>진행 기록</h3><ul>' + v.log.slice(-30).reverse().map(l => `<li>${esc(l.t).replace(/\{p(\d+)\}/g, (_, i) => `<b>${esc(ctx.name(+i))}</b>`)}</li>`).join('') + '</ul>';

  // 달라진 칸만 바꿔 그림 → 같은 상태가 두 번 와도 그대로
  const put = (el, h) => { if (el.__h !== h) { el.__h = h; el.innerHTML = h; } };
  function paint() {
    const f = document.activeElement, had = f && f !== root && root.contains(f), key = had && ['a', 'as', 'b', 'c'].filter(k => k in f.dataset).map(k => `[data-${k}="${f.dataset[k]}"]`).join('');
    const end = v.phase === 'round' || v.phase === 'over';
    root.classList.toggle('many', v.n > 4); root.classList.toggle('end', end);
    put(mt, meta()); put(ps, players()); ps.className = 'ps n' + v.n;
    put(tb, end ? roundTable() : v.phase === 'bid' ? bidPanel() : trick());
    put(ac, end ? '' : action()); put(hd, end ? '' : hand()); put(lg, logs());
    const k = v.hand.length || 1, per = v.cards > 6 ? Math.ceil(v.cards / 2) : v.cards;   // 폰에서 한 줄에 놓을 장수. 카드 크기는 라운드 장수로 정해서 한 라운드 동안 그대로
    hd.classList.toggle('two', k > per);
    for (const [name, x] of [['--all', v.cards], ['--k', k], ['--per', per], ['--h', Math.min(k, per)]]) hd.style.setProperty(name, x);
    dk.hidden = !ac.innerHTML && !hd.innerHTML;
    if (had && !root.contains(document.activeElement)) { const x = (key && root.querySelector(key + ':not(:disabled)')) || hd.querySelector('button') || mt.querySelector('button'); if (x) x.focus({ preventScroll: true }); }
  }

  function send(m) {
    if (busy()) return;
    sent = sig(); paint();
    ctx.send(m).catch(() => { sent = null; if (v) paint(); });
  }
  const play = c => { if (mine() && v.legal.cards.includes(c) && !v.legal.modes[c]) send({ k: 'play', c }); };

  function click(e) {
    const b = e.target.closest('button'); if (!b || !v || b.disabled) return;
    const d = b.dataset;
    if (d.a === 'last') close = ctx.sheet('지난 트릭', lastSheet());
    else if (d.a === 'score') close = ctx.sheet('점수표', scoreSheet());
    else if (d.b) { if (!busy()) { bid = +d.b; paint(); } }
    else if (d.c) { const c = +d.c; if (busy()) return; if (pick === c && v.phase === 'play' && mine() && v.legal.cards.includes(c)) { if (ctx.now() - since > 500) play(c); } else { pick = pick === c ? null : c; since = 0; paint(); } }
    else if (d.a === 'go') { if (v.phase === 'bid') { if (bid !== null) send({ k: 'bid', v: bid }); } else if (d.as) send({ k: 'play', c: pick, as: d.as }); else play(pick); }
  }
  root.addEventListener('click', click);

  /* 창 */
  const lastSheet = () => `<div class="g-skull-sheet">${v.tricks.length ? v.tricks.map((t, i) => `<section class="tk"><h3>${i + 1}번째 트릭 · ${t.win < 0 ? '아무도 못 가져감' : nm(t.win)}</h3><p>${why(t)}.${t.bonus.length ? ' ' + t.bonus.map(b => `${BONUS[b.k]} ${sign(b.pts)}`).join(', ') : ''}</p><ol>${t.plays.map(p => `<li class="${p.s === t.win ? 'win' : ''}">${pic(p)}<span class="nn">${nm(p.s)}</span></li>`).join('')}</ol></section>`).reverse().join('') : '<p>이번 라운드에는 아직 끝난 트릭이 없어요.</p>'}</div>`;
  function scoreSheet() {
    const extra = v.phase === 'round' || v.over ? [] : v.players.flatMap((p, i) => p.bonus || p.allies.length ? [`<li>${nm(i)}: ${[p.bonus ? `모은 보너스 ${sign(p.bonus)}` : '', p.allies.length ? `보물 동맹 ${p.allies.map(nm).join(', ')}` : ''].filter(Boolean).join(' · ')}</li>`] : []);
    const body = v.sched.map((c, r) => {
      const h = v.hist[r];
      return `<tr><th scope="row">${r + 1}<small>${c}장</small></th>${v.players.map((_, i) => { const x = h && h.rows[i]; return `<td class="${i === v.me ? 'me' : ''}">${x ? `<span class="${x.bid === x.won ? 'good' : 'bad'}">${x.bid === x.won ? '○' : '✕'} ${x.won}/${x.bid}</span><span>${sign(x.pts)}</span>${x.bonus ? `<small>보너스 ${sign(x.bonus)}</small>` : ''}<b>${num(x.total)}</b>` : r + 1 === v.round && !v.over ? '<small>진행 중</small>' : '<small>-</small>'}</td>`; }).join('')}</tr>`;
    }).join('');
    return `<div class="g-skull-sheet"><p>위에서부터 딴 수/비딩, 라운드 점수, 총점(굵은 글씨)이에요.<br>○ 비딩 성공 · ✕ 실패</p>${extra.length ? `<h3>이번 라운드에 모은 것</h3><ul>${extra.join('')}</ul>` : ''}<div class="sx" tabindex="0" role="region" aria-label="라운드별 점수"><table class="st"><thead><tr><th scope="col">라운드</th>${v.players.map((_, i) => `<th scope="col" class="${i === v.me ? 'me' : ''}">${av(i)}<span>${nm(i)}</span></th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div></div>`;
  }

  return {
    update(nv, nr) {
      const old = v, was = old && mine(); v = nv; room = nr;
      if (mine() && (!was || old.phase !== v.phase)) since = pick === null ? 0 : ctx.now();
      if (!old || old.round !== v.round || v.phase !== 'bid') bid = null;
      if (!v.hand.includes(pick)) pick = null;
      if (sent !== null && sent !== sig()) sent = null;
      const top = v.ev.reduce((a, e) => Math.max(a, e.n), -1);
      if (heard >= 0) for (const e of v.ev) if (e.n > heard) { if (e.k === 'play') ctx.sfx('card'); else if (e.k === 'reveal' || (e.k === 'trick' && e.win === v.me)) ctx.sfx('chip'); }
      heard = Math.max(heard, top, 0);
      paint();
    },
    destroy() { root.removeEventListener('click', click); if (close) close(); close = null; v = null; root.innerHTML = ''; },
  };
}

const rules = () => `<h3>목표</h3><p>라운드마다 몇 트릭을 딸지 미리 약속하고(비딩) 정확히 그만큼 따요. 모든 라운드의 점수를 더해 가장 높은 사람이 이겨요. 총점이 같으면 공동 순위예요.</p>
<h3>한 라운드</h3><ol><li>카드를 받아요. 기본은 1장부터 10장까지 10라운드, 짧은 게임은 2 · 4 · 6 · 8 · 10장으로 5라운드예요. 사람이 많아 카드가 모자라면 나눌 수 있는 만큼만 받아요.</li><li>모두 동시에 딸 트릭 수를 비밀로 정해요. 다 정하면 한꺼번에 공개되고, 그 뒤에는 못 바꿔요.</li><li>첫 라운드를 시작할 사람은 무작위로 정하고, 라운드마다 다음 자리로 넘어가요.</li><li>한 사람씩 카드를 한 장 내요. 모두 한 장씩 내면 한 트릭이 끝나고, 가장 센 카드를 낸 사람이 가져가요.</li><li>트릭을 딴 사람이 다음 트릭을 시작해요. 손패가 없어지면 점수를 계산해요.</li></ol>
<h3>무늬 따라 내기</h3><ul><li>처음 나온 숫자 카드의 무늬가 손에 있으면 그 무늬를 내야 해요. 없으면 아무 카드나 내도 돼요.</li><li>특수 카드는 무늬와 상관없이 언제나 낼 수 있어요.</li><li>숫자 카드보다 먼저 해적, 유령 선장, 인어, 대왕 문어, 안개 고래가 나오면 그 트릭은 무늬를 따르지 않아요. 도망이나 보물 자루가 먼저 나오면 다음 카드로 정해요.</li><li>무늬가 정해진 뒤에 특수 카드가 나와도 그 무늬를 계속 따라 내요.</li></ul>
<h3>카드 (70장)</h3><table><tr><th>카드</th><th>장수</th><th>힘</th></tr>
<tr><td>산호 · 나침반 · 등불 1~14</td><td>14씩</td><td>처음 나온 무늬 중 큰 수가 이겨요</td></tr>
<tr><td>검은 파도 1~14</td><td>14</td><td>으뜸 무늬예요. 다른 무늬를 모두 이겨요</td></tr>
<tr><td>인어</td><td>2</td><td>숫자 카드와 유령 선장을 이기고 해적에게 져요</td></tr>
<tr><td>해적</td><td>5</td><td>숫자 카드와 인어를 이기고 유령 선장에게 져요</td></tr>
<tr><td>유령 선장</td><td>1</td><td>숫자 카드와 해적을 이기고 인어에게 져요</td></tr>
<tr><td>변장꾼</td><td>1</td><td>낼 때 해적과 도망 중에서 골라요</td></tr>
<tr><td>도망</td><td>5</td><td>모두에게 져요</td></tr></table>
<ul><li>인어, 해적, 유령 선장이 한 트릭에 모두 나오면 인어가 이겨요.</li><li>같은 특수 카드끼리는 먼저 낸 쪽이 이겨요. 모두 도망이면 첫 카드가 가져가요.</li></ul>
<h3>점수</h3><table><tr><th>비딩</th><th>맞혔을 때</th><th>틀렸을 때</th></tr><tr><td>1 이상</td><td>딴 트릭 하나마다 +20</td><td>차이 1마다 −10</td></tr><tr><td>0</td><td>받은 카드 한 장마다 +10</td><td>받은 카드 한 장마다 −10</td></tr></table>
<p>아래 보너스는 비딩을 맞힌 사람만 받아요.</p><table><tr><th>내가 딴 트릭에 든 것</th><th>점수</th></tr><tr><td>산호 · 나침반 · 등불 14</td><td>한 장에 +10</td></tr><tr><td>검은 파도 14</td><td>+20</td></tr><tr><td>해적으로 이기고 잡은 인어</td><td>한 장에 +20</td></tr><tr><td>유령 선장으로 이기고 잡은 해적(해적으로 낸 변장꾼 포함)</td><td>한 장에 +30</td></tr><tr><td>인어로 이기고 잡은 유령 선장</td><td>+40</td></tr></table>
<h3>확장 카드 (74장)</h3><ul><li><b>대왕 문어 1장</b>: 아무도 그 트릭을 못 가져가요. 문어가 없었다면 이겼을 사람이 다음을 시작해요.</li><li><b>안개 고래 1장</b>: 특수 카드가 힘을 잃고, 으뜸 무늬까지 따지지 않고 가장 큰 수가 이겨요. 같은 수면 먼저 낸 쪽이에요. 숫자 카드가 없으면 트릭이 사라지고 고래를 낸 사람이 다음을 시작해요.</li><li><b>문어와 고래가 함께</b> 나오면 나중에 나온 쪽만 힘을 써요.</li><li><b>보물 자루 2장</b>: 도망처럼 져요. 그 트릭을 딴 사람과 동맹이 되고, 둘 다 비딩을 맞히면 각각 +20점이에요. 문어나 고래가 힘을 쓴 트릭에서는 동맹이 없어요.</li></ul>
<h3>화면 보는 법</h3><p>이름 아래 1/2는 지금까지 1트릭을 땄고 비딩은 2라는 뜻이에요. 옆에 ‘1 더’는 1트릭을 더 따야 한다는 뜻이고, ‘맞음’은 비딩과 같다는 뜻, ‘넘침’과 ‘부족’은 이번 비딩을 맞힐 수 없다는 뜻이에요. 카드를 누르면 설명이 나오고, 내기 버튼이나 같은 카드를 한 번 더 누르면 내요.</p>`;

export default { mount, rules };
