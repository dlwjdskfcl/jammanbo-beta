/* 마이티 — 게임 화면. 규칙 판정은 서버가 하고 여기서는 view 를 그리고 고른 것을 보냄 (형식: board_rt/규격.txt)
 * 카드 번호: 0~51 = 무늬×13 + 숫자−2 (무늬 0♠ 1◆ 2♥ 3♣), 52 = 조커. 기루다 4 = 노기루다. */
const JOKER = 52, NT = 4, SN = ['스페이드', '다이아', '하트', '클로버', '노기루다'];
const suitOf = c => c === JOKER ? -1 : Math.floor(c / 13), rankOf = c => c % 13 + 2, rank = c => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[rankOf(c)] || String(rankOf(c)), isPt = c => c !== JOKER && c % 13 >= 8;
/* 그림: 네 무늬와 조커 별. 모두 직접 그림 */
const PATH = ['M12 2C9 7 3 10 3 14.500a4.300 4.300 0 0 0 7.800 2.500Q11 20 8 22h8q-3-2-2.800-5A4.300 4.300 0 0 0 21 14.500C21 10 15 7 12 2z', 'M12 1.500L20 12l-8 10.500L4 12z', 'M12 21.500C6 16.500 2.500 13 2.500 8.500A5 5 0 0 1 12 6.300 5 5 0 0 1 21.500 8.500C21.500 13 18 16.500 12 21.500z', 'M12 2a4.600 4.600 0 0 0-4.100 6.700A4.600 4.600 0 1 0 10.800 16.200Q11 19.500 8 22h8q-3-2.500-2.800-5.800A4.600 4.600 0 1 0 16.100 8.700 4.600 4.600 0 0 0 12 2z'];
const suit = s => s === NT ? '<b class="nt">NT</b>' : `<svg class="su s${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATH[s]}"/></svg>`;
const STAR = '<svg class="su jk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500l3.100 7 7.600.7-5.800 5 1.800 7.500L12 17.700l-6.700 4 1.800-7.500-5.800-5 7.600-.7z"/></svg>';
const say = c => c === JOKER ? '조커' : SN[suitOf(c)] + ' ' + rank(c), txt = c => c === JOKER ? '<span class="tx">조커</span>' : `<span class="tx">${suit(suitOf(c))}${rank(c)}</span>`, bidT = (n, s) => `<span class="tx">${suit(s)}${n}</span>`, sign = n => (n > 0 ? '+' : '') + n;

function mount(root, ctx) {
  const { esc } = ctx; let v = null, sent = null, tip = null, asking = false, close = null, heard = -1, since = 0, swipe = null;
  let sel = [], bs = 0, bn = 13, kg = 0, fr = null, cs = -1, jc = false;      // 고른 카드 · 공약 · 바꿀 기루다 · 프렌드 · 조커로 부를 무늬 · 조커콜
  root.innerHTML = '<div class="w"><div class="mt x-top"></div><ol class="ps"></ol><div class="tb"></div><div class="ac x-act"></div><div class="hd"></div></div>';
  const w = root.firstChild, [mt, ps, tb, ac, hd] = w.children, gir = () => v.declarer < 0 ? -1 : v.giruda;
  const nm = i => i === v.me ? '나' : esc(ctx.name(i)), who = i => i === v.me ? '내가' : `${esc(ctx.name(i))}님이`, L = () => v && v.legal && !v.over ? v.legal : null;
  const av = i => `<i class="av" style="--c:${ctx.color(i)}" aria-hidden="true">${esc([...String(ctx.name(i))][0] || '?')}</i>`;
  const sig = () => [v.hi, v.mult, v.phase, v.bids.length, v.trickNo, v.trick.length].join(), busy = () => sent !== null && sent === sig(), base = () => v.me < 0 ? 0 : v.me;
  const face = (c, g = gir()) => {
    if (c === JOKER) return `<span class="k jk"><b>${STAR}</b><i>${STAR}</i><em>조커</em></span>`;
    const s = suitOf(c), tag = g < 0 ? '' : c === v.mighty ? '마이티' : c === v.jcall ? '조커콜' : '';
    return `<span class="k s${s}${s === g ? ' gi' : ''}${tag === '마이티' ? ' mi' : ''}${isPt(c) ? ' pt' : ''}"><b>${rank(c)}${suit(s)}</b><i>${suit(s)}</i>${tag ? `<em>${tag}</em>` : ''}</span>`;
  };

  function meta() {
    const t = v.declarer < 0 ? (v.high ? `지금 가장 높은 공약 ${bidT(v.high.n, v.high.s)} ${nm(v.high.seat)}` : '공약은 13점부터예요') : `공약 ${bidT(v.bid, v.giruda)} · 여당 ${v.got}점${v.friend ? ` · 프렌드 ${v.friend.kind === 'card' ? txt(v.friend.card) : v.friend.kind === 'first' ? '첫 트릭 승자' : '없음'}` : ''}`;
    return `<p><b>${v.hi + 1}/${v.hands}번째 판${v.declarer >= 0 && v.friend ? ` · 트릭 ${Math.min(10, v.trickNo + (v.phase === 'trick' ? 0 : 1))}/10` : ''}${v.mult > 1 ? ` <em>점수 ${v.mult}배</em>` : ''}</b><span>${t}</span></p><button type="button" class="btn sm" data-a="log">지난 트릭</button><button type="button" class="btn sm" data-a="score">점수표</button>`;
  }
  const lastBid = s => v.bids.filter(b => b.seat === s).at(-1);
  const role = s => s === v.declarer ? '주공' : s === v.friendSeat || (s === v.me && v.friendMe) ? '프렌드' : v.friendSeat >= 0 ? '야당' : '';
  const players = () => v.players.map((p, i) => {
    const b = lastBid(i), r = role(i);
    return `<li class="x-p${i === v.me ? ' me' : ''}${v.turn === i ? ' on' : ''}" data-s="${i}"><span class="nx">${av(i)}<b>${nm(i)}</b></span><span class="sc"><b>${p.score}</b>점</span><span class="rl${r ? ' r' + (i === v.declarer ? 1 : r === '프렌드' ? 2 : 3) : ''}">${v.declarer < 0 ? (b ? (b.pass ? '패스' : bidT(b.n, b.s)) : '') : r ? `${r} ${p.pts ? '+' + p.pts : ''}` : p.pts ? '+' + p.pts : ''}</span></li>`;
  }).join('');

  /* 가운데: 네 사람이 위, 내 자리가 아래 (낸 순서 = 왼쪽부터) */
  const other = () => [1, 2, 3, 4].map(k => (base() + k) % 5);
  function trick() {
    const hold = v.phase === 'trick', h = hold ? v.history.at(-1) : v, plays = hold ? h.plays : v.trick, bid = v.declarer < 0, win = hold ? h.winner : plays.length ? best(plays) : -1;
    const slot = s => {
      const at = plays.findIndex(p => p.seat === s), b = bid && lastBid(s);
      return `<div class="sl${s === win ? ' win' : ''}" data-s="${s}"><div class="bx">${at >= 0 ? face(plays[at].card) : b ? `<span class="bub${b.pass ? ' ps0' : v.high && v.high.seat === s ? ' top' : ''}">${b.pass ? '패스' : bidT(b.n, b.s)}</span>` : '<span class="em"></span>'}</div><span class="nn" style="--c:${ctx.color(s)}">${at === 0 ? '<em>선</em> ' : ''}${nm(s)}</span></div>`;
    };
    const pts = plays.filter(p => isPt(p.card)).length, l = !plays.length ? (bid ? (v.high ? `<b>${bidT(v.high.n, v.high.s)}</b>가장 높은 공약` : '아직 공약이<br>없어요') : `<b>${nm(v.turn)}</b>먼저 내요`) : h.jokerCall ? '<b class="hot">조커콜!</b>조커를 내야 해요' : h.callSuit >= 0 ? `<b class="hot">${suit(h.callSuit)}</b>조커가 부른 무늬` : `<b>${suit(h.leadSuit)}</b>선 무늬`;
    const r = hold ? `<b>${nm(win)}</b>${pts ? `점수 ${pts}장을 가져가요` : '가져가요'}` : plays.length ? `<b>${pts}장</b>쌓인 점수` : bid && v.me >= 0 && v.passed[v.me] ? '패스했어요' : '';
    return `<div class="tr">${other().map(slot).join('')}<p class="no l">${l}</p>${slot(base())}<p class="no">${r}</p></div>`;
  }
  /** 지금 이기고 있는 사람(표시용) — 서버와 같은 순서: 마이티 > 힘 있는 조커 > 기루다 > 선 무늬 */
  function best(plays) {
    const val = c => c === v.mighty ? 1000 : c === JOKER ? (v.weak ? -1 : 900) : suitOf(c) === v.giruda ? 200 + rankOf(c) : suitOf(c) === v.leadSuit ? 100 + rankOf(c) : 0;
    const top = plays.reduce((a, p) => val(p.card) > val(a.card) ? p : a); if (val(top.card) > 0) return top.seat;
    const f = plays.find(p => p.card !== JOKER); return f ? plays.filter(p => p.card !== JOKER && suitOf(p.card) === suitOf(f.card)).reduce((a, p) => rankOf(p.card) > rankOf(a.card) ? p : a).seat : plays[0].seat;
  }
  const pickB = (a, val, on, off, h, sub, lab) => `<button type="button" class="pk" data-a="${a}" data-v="${val}" aria-pressed="${on}"${off ? ' disabled' : ''}${lab ? ` aria-label="${lab}"` : ''}>${h}${sub ? `<small>${sub}</small>` : ''}</button>`;
  /* 고르는 칸: 공약 · 기루다 · 프렌드 · 조커 무늬. 확인 단추는 늘 버튼 줄에 */
  function choices() {
    const l = L(); if (!l) return '';
    if (l.k === 'bid') return `<div class="ch"><div class="r5">${[0, 1, 2, 3, 4].map(s => pickB('bs', s, bs === s, !l.min[s], suit(s), s === NT ? '노기루다' : SN[s], SN[s])).join('')}</div><div class="stp"><button type="button" class="btn" data-a="bn" data-v="-1" aria-label="공약 내리기"${bn - 1 < l.min[bs] || !l.min[bs] ? ' disabled' : ''}>−</button><b>${bn}점</b><button type="button" class="btn" data-a="bn" data-v="1" aria-label="공약 올리기"${bn > 19 ? ' disabled' : ''}>+</button></div></div>`;
    if (l.k === 'kitty') return `<div class="ch"><h3>기루다를 바꿀 수도 있어요</h3><div class="r5">${[0, 1, 2, 3, 4].map(s => pickB('kg', s, kg === s, l.cost[s] < 0, suit(s), s === v.giruda ? '그대로' : l.cost[s] < 0 ? '못 바꿔요' : `공약 +${l.cost[s]}`, SN[s])).join('')}</div></div>`;
    if (l.k === 'friend') {
      const own = v.hand.concat(v.discards || []), g = v.giruda, q = [[v.mighty, '마이티'], [JOKER, '조커'], ...(g === NT ? [[11, ''], [38, '']] : [[g * 13 + 12, '기루다 A'], [g * 13 + 11, '기루다 K']])];
      const on = c => !!fr && fr.kind === 'card' && fr.card === c, etc = fr && fr.kind === 'card' && !q.some(x => x[0] === fr.card);
      return `<div class="ch"><div class="r4">${q.map(([c, t]) => pickB('fc', c, on(c), own.includes(c), txt(c), own.includes(c) ? '내 카드' : t || '높은 카드', say(c))).join('')}</div><div class="r3">${pickB('fp', '', !!etc, false, etc ? txt(fr.card) : '다른 카드', '직접 고르기')}${pickB('fk', 'first', !!fr && fr.kind === 'first', false, '첫 트릭 승자', '누가 될지 몰라요')}${pickB('fk', 'none', !!fr && fr.kind === 'none', false, '혼자 하기', '실패해도 2배')}</div></div>`;
    }
    if (sel[0] === JOKER && l.suits.length) return `<div class="ch"><h3>조커로 부를 무늬를 골라 주세요</h3><div class="r5">${l.suits.map(s => pickB('cs', s, cs === s, false, suit(s), SN[s], SN[s])).join('')}</div></div>`;
    if (sel[0] === v.jcall && l.jc) return `<div class="ch"><h3>조커를 불러낼까요?</h3><div class="r2">${pickB('jc', 1, jc, false, '조커콜', '조커를 가진 사람이 조커를 내요')}${pickB('jc', 0, !jc, false, '그냥 내기', '보통 카드로 내요')}</div></div>`;
    return '';
  }
  function table() {
    const l = L();
    if (v.phase === 'redeal') return `<div class="msg"><b>${v.miss >= 0 ? `${nm(v.miss)}${v.miss === v.me ? '' : '님'}의 손에 점수 카드가 없어요` : '모두 패스했어요'}</b><span>다시 나누고, 다음 판은 점수가 ${Math.min(4, v.mult * 2)}배예요.</span></div>`;
    if (v.phase === 'kitty' || v.phase === 'friend') return `<div class="msg"><b>${who(v.declarer)} 주공이에요 · 공약 ${bidT(v.bid, v.giruda)}</b><span>${l ? (v.phase === 'kitty' ? '바닥 3장을 받았어요. 아래 손패에서 버릴 3장을 골라 주세요.' : '부른 카드를 가진 사람이 숨은 내 편이 돼요.') : v.phase === 'kitty' ? '바닥 3장을 받아 버릴 카드를 고르고 있어요.' : '프렌드를 정하고 있어요.'}</span></div>${choices()}`;
    return trick() + choices();
  }
  function result() {
    const r = v.res, x = [r.win ? `넘긴 점수 ${r.made - r.bid} + 높은 공약 ${(r.bid - 13) * 2}` : `모자란 점수 ${r.bid - r.made}`, ...r.tags.map(t => t.startsWith('배판') ? `${v.mult}배 판` : { 런: '20점 모두(런)', 백런: '9점 이하(백런)' }[t] || t)].join(' · '), od = [0, 1, 2, 3, 4].sort((a, b) => v.players[b].score - v.players[a].score || a - b);
    return `<div class="rs"><h3 class="${r.win ? 'yes' : 'noo'}">${r.win ? '여당이 공약을 지켰어요' : '야당이 막았어요'}</h3><p class="big">공약 ${bidT(r.bid, r.giruda)} · 여당 <b>${r.made}점</b></p><p class="ex">${x}${r.mult > 1 ? ` → ${r.base} × ${r.mult} = ${r.base * r.mult}` : ` = ${r.base}`}</p>
<table><thead><tr><th scope="col">순위</th><th scope="col">이름</th><th scope="col">역할</th><th scope="col">이번 판</th><th scope="col">모두</th></tr></thead><tbody>${od.map(i => `<tr${i === v.me ? ' class="me"' : ''}><td>${1 + v.players.filter(p => p.score > v.players[i].score).length}</td><th scope="row"><div>${av(i)}<span>${nm(i)}</span></div></th><td>${i === r.declarer ? '주공' : i === r.friendSeat ? '프렌드' : '야당'}</td><td>${sign(r.delta[i])}</td><td><b>${v.players[i].score}</b></td></tr>`).join('')}</tbody></table><p class="dc">주공이 버린 3장 ${v.discards.map(c => face(c)).join('')}</p></div>`;
  }
  const hand = () => v.hand.map(c => {
    const l = L(), no = l && l.k === 'play' && !l.cards.includes(c), on = sel.includes(c), off = !l || !['play', 'kitty'].includes(l.k);
    return `<button type="button" class="hc x-c${no ? ' no' : ''}" data-c="${c}" aria-pressed="${on}"${no ? ' aria-disabled="true"' : ''}${off ? ' tabindex="-1"' : ''} aria-label="${say(c)}${c === v.mighty && gir() >= 0 ? ', 마이티' : ''}${no ? ', 지금은 못 내요' : ''}">${face(c)}</button>`;
  }).join('');

  const ready = () => { const l = L(); if (!l || busy()) return false; return l.k === 'bid' ? l.min[bs] > 0 && bn >= l.min[bs] : l.k === 'kitty' ? sel.length === 3 : l.k === 'friend' ? !!fr : sel.length === 1 && (sel[0] !== JOKER || !l.suits.length || cs >= 0); };
  function action() {
    const l = L(), p = t => `<p>${tip && l ? `<b class="x-tip">추천</b> ${esc(tip)}` : t}</p>`;
    if (!l) return p(v.phase === 'trick' ? `${who(v.history.at(-1).winner)} 가져가요.` : v.phase === 'redeal' ? '곧 다시 나눠요.' : v.friendMe && v.phase === 'play' ? `<b>나는 숨은 프렌드예요.</b> ${nm(v.turn)}님 차례예요.` : `${nm(v.turn)}님 차례예요.`);
    const go = t => `<button type="button" class="btn pri" data-a="go"${ready() ? '' : ' disabled'}>${t}</button>`, help = ctx.hint && !tip && !busy() ? `<button type="button" class="btn x-hint" data-a="hint"${asking ? ' disabled' : ''}>추천</button>` : '';
    if (l.k === 'bid') return p(l.min.some(Boolean) ? '<b>공약을 정해 주세요.</b>' : '더 높이 부를 수 없어요.') + help + `<button type="button" class="btn" data-a="pass"${busy() ? ' disabled' : ''}>패스</button>` + go(`${bidT(bn, bs)} 부르기`);
    if (l.k === 'kitty') return p(sel.length === 3 ? (sel.some(c => c === JOKER || c === (kg === 0 ? 25 : 12)) ? '<b>마이티나 조커를 버리게 돼요.</b> 괜찮은지 봐 주세요.' : `버린 점수 카드 ${sel.filter(isPt).length}장은 여당 점수예요.`) : `<b>버릴 카드 3장을 골라 주세요.</b> 쓸어서 고를 수도 있어요. (${sel.length}/3)`) + help + go('버리기');
    if (l.k === 'friend') return p(fr ? (fr.kind === 'card' ? `${say(fr.card)} 카드를 가진 사람이 프렌드예요.` : fr.kind === 'first' ? '첫 트릭을 가져간 사람이 프렌드예요.' : '혼자 4명을 상대해요.') : '<b>프렌드를 골라 주세요.</b>') + help + go('정하기');
    const my = v.friendMe ? '<b>나는 숨은 프렌드.</b> ' : '';
    return p(my + (sel.length ? (sel[0] === JOKER && l.suits.length && cs < 0 ? '부를 무늬를 골라 주세요.' : sel[0] === JOKER && v.weak ? '이번 트릭에서 조커는 힘이 없어요.' : `${say(sel[0])} 카드를 낼게요.`) : !v.trick.length ? (v.trickNo === 0 && v.giruda !== NT ? '내가 먼저 내요. 첫 트릭에 기루다는 못 내요.' : '내가 먼저 내요. 낼 카드를 골라 주세요.') : v.jokerCall && v.hand.includes(JOKER) ? '조커콜이라 조커를 내야 해요.' : v.hand.some(c => suitOf(c) === v.leadSuit) ? `${suit(v.leadSuit)} 무늬를 내 주세요.` : `${suit(v.leadSuit)} 무늬가 없어서 아무 카드나 낼 수 있어요.`)) + help + go('내기');
  }

  const put = (el, h) => { if (el.__h !== h) { el.__h = h; el.innerHTML = h; } }, live = () => !ctx.reduced && !document.hidden && !!root.animate;
  function paint() {
    const end = v.phase === 'round' || v.over, l = L(), f = document.activeElement, had = f && f !== root && root.contains(f) && ['a', 'c', 'v'].filter(k => k in f.dataset).map(k => `[data-${k}="${f.dataset[k]}"]`).join('');
    w.className = `w${end ? ' end' : ''}${v.me < 0 ? ' see' : ''}${l ? ' go k-' + l.k : ''}`; w.style.setProperty('--hn', Math.max(10, v.hand.length)); w.style.setProperty('--hh', Math.max(5, Math.ceil(v.hand.length / 2)));
    put(mt, meta()); put(ps, end ? '' : players()); put(tb, end ? result() : table()); put(ac, end ? '' : action()); put(hd, end ? '' : hand()); focus();
    if (had && !root.contains(document.activeElement)) { const x = root.querySelector(had + ':not(:disabled)') || hd.querySelector('button') || mt.querySelector('button'); if (x) x.focus({ preventScroll: true }); }
  }
  /* 지금 할 일과 상관없는 곳은 옅게. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷 */
  let lift = '';
  function focus() { const l = L(), f = l && lift !== sig() && (l.k === 'kitty' || l.k === 'friend'); for (const x of ps.children) x.classList.toggle('dz', !!f && !x.classList.contains('me')); hd.classList.toggle('dz', !!f && l.k === 'friend'); }
  for (const t of ['pointerdown', 'click']) w.addEventListener(t, e => { if (v && e.target.closest('.dz')) { lift = sig(); focus(); } }, true);

  /* 움직임: 낸 카드는 낸 사람 칸(나는 손패)에서 날아오고, 가져간 카드는 가져간 사람 칸으로 모임. 센 카드는 이름표를 크게 */
  const fly = (el, a, ms, back) => { const b = el.getBoundingClientRect(); if (!b.width || !a || !a.width) return; const far = { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${back ? .3 : Math.min(1.6, a.width / b.width)})`, opacity: back ? 0 : .6 }; el.animate(back ? [{ transform: 'none', opacity: 1, offset: .55 }, far] : [far, { transform: 'none', opacity: 1 }], { duration: ms, easing: 'cubic-bezier(.2,0,0,1)', fill: back ? 'forwards' : 'none' }); };
  function shout(t, s) {
    if (!live()) return; const at = tb.querySelector(`.sl[data-s="${s}"]`); if (!at) return;
    const e = document.createElement('span'), a = at.getBoundingClientRect(), b = root.getBoundingClientRect(); e.className = 'sh'; e.setAttribute('aria-hidden', 'true'); e.textContent = t; root.append(e);
    e.style.left = Math.max(4, Math.min(b.width - e.offsetWidth - 4, a.left - b.left + a.width / 2 - e.offsetWidth / 2)) + 'px'; e.style.top = Math.max(2, a.top - b.top + a.height / 2 - 20) + 'px';
    e.animate([{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .22 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: 900 }).finished.then(() => e.remove(), () => e.remove());
  }
  function effects(news, from) {
    for (const e of news) {
      if (e.k === 'play') {
        const el = tb.querySelector(`.sl[data-s="${e.s}"] .k`), cut = suitOf(e.c) === v.giruda, led = v.phase === 'trick' ? v.history.at(-1).leadSuit : v.leadSuit; ctx.sfx(e.c === v.mighty ? 'boom' : e.c === JOKER ? 'sword' : 'card');
        if (el && live()) fly(el, e.s === v.me && from ? from : (ps.querySelector(`[data-s="${e.s}"]`) || ps).getBoundingClientRect(), 260);
        shout0(e, cut && led !== v.giruda);
      } else if (e.k === 'take') { ctx.sfx(e.pts ? 'coin' : 'chip'); if (live()) { const to = ps.querySelector(`[data-s="${e.s}"]`); if (to) tb.querySelectorAll('.sl .k').forEach(k => fly(k, to.getBoundingClientRect(), 1500, true)); } }
      else if (e.k === 'bid') ctx.sfx('chip'); else if (e.k === 'win') ctx.sfx('sword'); else if (e.k === 'score') ctx.sfx(mineWon() ? 'win' : 'bad');
    }
  }
  function shout0(e, cut) { if (e.open) shout('프렌드!', e.s); else if (e.c === v.mighty) shout('마이티!', e.s); else if (e.c === JOKER) shout('조커!', e.s); else if (cut) shout('기루다!', e.s); }
  const mineWon = () => { const r = v.res; return !r || v.me < 0 || (r.delta[v.me] > 0) || (!r.unit && r.win); };

  function send(m) { if (busy()) return; sent = sig(); tip = null; paint(); ctx.send(m).catch(() => { sent = null; if (v) paint(); }); }
  function go() {
    const l = L(); if (!ready() || ctx.now() - since < 250) return;
    if (l.k === 'bid') send({ t: 'bid', n: bn, s: bs });
    else if (l.k === 'kitty') send({ t: 'discard', cards: sel.slice(), giruda: kg });
    else if (l.k === 'friend') send(fr.kind === 'card' ? { t: 'friend', kind: 'card', card: fr.card } : { t: 'friend', kind: fr.kind });
    else { const c = sel[0], m = { t: 'play', card: c }; if (c === JOKER && l.suits.length) m.callSuit = cs; if (c === v.jcall && l.jc && jc) m.jokerCall = true; send(m); }
  }
  function hint() {
    if (asking) return; const at = sig(); asking = true; paint();
    ctx.hint().then(m => {
      if (!v || sig() !== at || !L()) return; tip = (m.t === 'pass' ? '패스 — ' : '') + String(m.why || '이 수가 좋아 보여요');
      if (m.t === 'bid') { bs = m.s; bn = m.n; } else if (m.t === 'discard') { sel = m.cards.slice(); kg = m.giruda == null ? v.giruda : m.giruda; } else if (m.t === 'friend') fr = { kind: m.kind, card: m.card }; else if (m.t === 'play') { sel = [m.card]; cs = m.callSuit == null ? -1 : m.callSuit; jc = !!m.jokerCall; }
    }, () => {}).then(() => { asking = false; if (v) paint(); });
  }
  const why = () => !v.trick.length ? '첫 트릭에는 기루다를 먼저 낼 수 없어요' : v.jokerCall && v.hand.includes(JOKER) ? '조커콜이라 조커나 마이티를 내야 해요' : `${SN[v.leadSuit]} 무늬를 먼저 내야 해요. 마이티와 조커는 언제든 낼 수 있어요`;
  function card(c, add) {                                                       // add = 쓸어서 고르는 중(빼지 않음)
    const l = L(); if (!l || busy()) return;
    if (l.k === 'kitty') { if (sel.includes(c)) { if (!add) sel = sel.filter(x => x !== c); } else if (sel.length < 3) sel = [...sel, c]; else if (!add) return ctx.toast('3장만 버릴 수 있어요. 고른 카드를 다시 누르면 빠져요'); }
    else if (l.k === 'play') { if (!l.cards.includes(c)) return ctx.toast(why()); sel = sel[0] === c ? [] : [c]; cs = -1; jc = false; } else return;
    tip = null; if (ctx.haptic) ctx.haptic('tap'); paint();
  }
  const box = h => `<div class="g-mighty g-mighty-sheet">${h}</div>`, shut = () => { if (close) close(); close = null; }, mini = p => `<span class="mc">${face(p.card)}<small>${nm(p.seat)}</small></span>`;
  const logs = () => box((v.history.length ? '<ol class="hs">' + v.history.slice().reverse().map((h, i) => `<li><h4>${v.history.length - i}번째 트릭 · ${nm(h.winner)} ${h.pts ? `점수 ${h.pts}장` : ''}</h4><div>${h.plays.map(mini).join('')}</div></li>`).join('') + '</ol>' : '<p>아직 지나간 트릭이 없어요.</p>') + '<h3>진행 기록</h3><ul class="lg">' + v.log.slice().reverse().map(l => `<li>${esc(l.t).replace(/\{p(\d+)\}/g, (_, i) => `<b>${esc(ctx.name(+i))}</b>`)}</li>`).join('') + '</ul>');
  const scores = () => box(`<div class="tw"><table><thead><tr><th scope="col">판</th><th scope="col">공약</th>${v.players.map((_, i) => `<th scope="col">${nm(i)}</th>`).join('')}</tr></thead><tbody>${v.rounds.map((r, k) => `<tr><th scope="row">${k + 1}</th><td>${bidT(r.bid, r.giruda)}<small>${r.win ? '성공' : '실패'} ${r.made}점</small></td>${r.delta.map((d, i) => `<td>${sign(d)}<small>${i === r.d ? '주공' : i === r.f ? '프렌드' : '야당'}</small></td>`).join('')}</tr>`).join('') || '<tr><td colspan="7">첫 판이 끝나면 점수가 적혀요.</td></tr>'}</tbody><tfoot><tr><th scope="row" colspan="2">모두</th>${v.players.map(p => `<td><b>${p.score}</b></td>`).join('')}</tr></tfoot></table></div>`);
  function pickFriend() {
    const own = v.hand.concat(v.discards || []); shut();
    close = ctx.sheet('프렌드 카드 고르기', box(`<p>내 손에 있거나 버린 카드는 고를 수 없어요.</p>${[0, 1, 2, 3].map(s => `<div class="r7">${Array.from({ length: 13 }, (_, i) => s * 13 + 12 - i).map(c => `<button type="button" class="pk" data-f="${c}" aria-label="${say(c)}"${own.includes(c) ? ' disabled' : ''}>${txt(c)}</button>`).join('')}</div>`).join('')}`), (el, c) => el.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && !b.disabled) { fr = { kind: 'card', card: +b.dataset.f }; tip = null; c(); close = null; if (v) paint(); } }));
  }
  function click(e) {
    const b = e.target.closest('button'); if (!b || !v || b.disabled || busy() && !['log', 'score'].includes(b.dataset.a)) return; const d = b.dataset, l = L(), n = +d.v;
    if (d.c) { if (!swipe || !swipe.moved) card(+d.c); swipe = null; return; }
    if (d.a === 'log') { shut(); close = ctx.sheet('지난 트릭', logs()); return; } if (d.a === 'score') { shut(); close = ctx.sheet('점수표', scores()); return; }
    if (!l) return; if (d.a === 'go') return go(); if (d.a === 'hint') return hint(); if (d.a === 'fp') return pickFriend();
    if (d.a === 'pass') { if (ctx.now() - since > 250) send({ t: 'pass' }); return; }
    if (d.a === 'bs') { bs = n; bn = Math.max(l.min[n], bn > 20 ? 13 : l.min[n]); } else if (d.a === 'bn') bn = Math.max(l.min[bs], Math.min(20, bn + n));
    else if (d.a === 'kg') kg = n; else if (d.a === 'fc') fr = { kind: 'card', card: n }; else if (d.a === 'fk') fr = { kind: d.v }; else if (d.a === 'cs') cs = n; else if (d.a === 'jc') jc = !!n; else return;
    tip = null; paint();
  }
  /* 버릴 3장: 손패를 쓸면 지나간 카드가 골라짐(티츄와 같은 방식). 한 장 누르기는 click 이 처리 */
  const cardAt = e => { const x = document.elementFromPoint(e.clientX, e.clientY), b = x && x.closest('.hc'); return b && hd.contains(b) ? +b.dataset.c : null; };
  hd.addEventListener('pointerdown', e => { const l = L(); swipe = l && l.k === 'kitty' ? { c: cardAt(e), moved: false } : null; });
  hd.addEventListener('pointermove', e => { if (!swipe || !(e.buttons || e.pointerType === 'touch')) return; const c = cardAt(e); if (c === null || c === swipe.c) return; if (!swipe.moved && swipe.c !== null) card(swipe.c, true); swipe.moved = true; swipe.c = c; card(c, true); });
  hd.addEventListener('pointerup', () => { if (swipe && swipe.moved) setTimeout(() => { swipe = null; }, 0); });
  root.addEventListener('click', click);

  return {
    update(nv) {
      const old = v, was = old && sel[0] != null ? hd.querySelector(`[data-c="${sel[0]}"] .k`) : null, from = was && was.getBoundingClientRect(), k0 = old && sig(); v = nv;
      if (!old || k0 !== sig()) {
        sel = []; cs = -1; jc = false; tip = null; since = ctx.now(); fr = null; kg = v.giruda; const l = v.legal;
        if (l && l.k === 'bid') { const s = [0, 1, 2, 3].map(q => v.hand.filter(c => suitOf(c) === q).length); bs = s.indexOf(Math.max(...s)); if (!l.min[bs]) bs = Math.max(0, l.min.findIndex(Boolean)); bn = l.min[bs] || 20; }
      }
      if (sent !== null && sent !== sig()) sent = null;
      const news = heard >= 0 ? v.ev.filter(e => e.n > heard) : []; heard = Math.max(heard, 0, ...v.ev.map(e => e.n));
      paint(); effects(news, from);
    },
    destroy() { root.removeEventListener('click', click); shut(); v = null; root.innerHTML = ''; },
  };
}

const rules = () => `<h3>목표</h3><p>공약을 건 <b>주공</b>과 숨은 <b>프렌드</b>가 여당, 나머지가 야당이에요. 여당이 <b>점수 카드</b>(A · K · Q · J · 10, 모두 20장)를 공약한 만큼 모으면 여당이 이기고, 못 모으면 야당이 이겨요.</p>
<h3>한 판의 순서</h3><ol><li><b>공약</b>: 13~20점과 으뜸 무늬인 <b>기루다</b>를 부르거나 패스해요. 더 높은 숫자를 불러야 하고, 같은 숫자면 노기루다만 위예요. 한 번 패스하면 그 판은 더 부를 수 없어요.</li><li><b>바닥 3장</b>: 주공이 받고 3장을 버려요. 버린 점수 카드는 여당 점수예요. 기루다를 바꾸면 공약이 2점(노기루다로는 1점) 올라요.</li><li><b>프렌드</b>: 카드를 하나 부르면 그 카드를 가진 사람이 내 편이에요. 그 카드가 나올 때까지는 비밀이에요. 첫 트릭을 가져간 사람으로 하거나 혼자 할 수도 있어요.</li><li><b>열 트릭</b>: 주공이 먼저 내고, 가져간 사람이 다음에 먼저 내요.</li></ol>
<h3>카드 내기</h3><ul><li>먼저 낸 무늬가 손에 있으면 그 무늬를 내야 해요. 없으면 아무 카드나 낼 수 있어요.</li><li>센 순서는 <b>마이티, 조커, 기루다, 먼저 낸 무늬</b>예요. 같은 무늬에서는 A가 가장 높아요.</li><li><b>마이티</b>는 스페이드 A예요. 기루다가 스페이드면 다이아 A예요. 언제든 낼 수 있어요.</li><li><b>조커</b>도 언제든 낼 수 있어요. 첫 트릭과 마지막 트릭에서는 힘이 없어요. 먼저 내면 무늬를 불러요.</li><li><b>조커콜</b>은 클로버 3이에요. 기루다가 클로버면 스페이드 3이에요. 먼저 내면서 부르면 조커를 가진 사람은 조커를 내야 하고, 그 조커는 힘이 없어요. 마이티로 대신할 수 있어요. 첫 트릭과 마지막 트릭에서는 못 불러요.</li><li>첫 트릭에는 기루다를 먼저 낼 수 없어요.</li></ul>
<h3>점수</h3><ul><li>성공: 넘긴 점수 + (공약 − 13) × 2. 실패: 모자란 점수.</li><li>여당이 20점을 모두 모으거나, 9점 이하에 그치거나, 노기루다이거나, 혼자 하면 각각 2배예요. 노기루다와 혼자 하기는 실패해도 2배예요.</li><li>주공은 2배, 프렌드는 1배를 받고 야당은 그만큼 잃어요. 프렌드가 없으면 주공이 4배예요. 실패하면 반대예요.</li><li>모두 패스하거나 점수 카드가 한 장도 없는 손이 나오면 다시 나누고 점수가 2배(최대 4배)가 돼요.</li></ul>
<h3>끝</h3><p>정한 판 수(보통 5판)를 하고 점수가 가장 높은 사람이 이겨요. 모자란 자리는 AI가 채워요.</p>`;

export default { fit: true, mount, rules };
