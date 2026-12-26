/* 두근두근 뽑기판 — 게임 화면. 규칙 판정은 서버가 하고 여기서는 view 를 그리고 고른 것을 보냄 (형식: board_rt/규격.txt)
 * 카드는 옛날 문방구 뽑기 종이처럼: 양옆이 톱니로 뜯긴 색종이에 큰 숫자와 한글 이름 */
const KO = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십', '십일', '십이'], STOP = 31, TRI = 32, SAVE = 33;
const isNum = c => c <= 12, plus = c => (c - 20) * 2;
const ICON = {   // 직접 그린 행동 그림
  31: '<path d="M8 4h8l4 4v8l-4 4H8l-4-4V8z"/><path d="M9.500 8.500v7M14.500 8.500v7"/>',
  32: '<path d="M4 9l9-4 3 9-9 4z"/><path d="M15 6h5v11h-6"/><path d="M8 11.500l4-1.700"/>',
  33: '<path d="M12 20s-8-4.800-8-10.500A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 20 9.500C20 15.200 12 20 12 20z"/><path d="M9 11.500l2.300 2.300 4-4"/>',
};
const ic = c => `<svg class="ai" viewBox="0 0 24 24" aria-hidden="true">${ICON[c]}</svg>`;
const NAME = { 31: '멈춤', 32: '석 장', 33: '봐주기' }, FULLN = { 31: '멈춤', 32: '석 장 뽑기', 33: '봐주기' };
const text = c => isNum(c) ? `${c}` : c === 26 ? '×2' : c < 30 ? `+${plus(c)}` : FULLN[c];
const kind = c => isNum(c) ? 'n' + c : c < 30 ? 'm' : 'a' + c;
const card = (c, x = '') => `<span class="k ${kind(c)}${x}"><b>${isNum(c) || c < 30 ? text(c) : ic(c)}</b><i>${isNum(c) ? KO[c] : c === 26 ? '두 배' : c < 30 ? '더하기' : NAME[c]}</i></span>`;
const chip = (c, x = '') => `<span class="ch ${kind(c)}${x}">${c > 30 ? ic(c) : text(c)}</span>`;
/** 더하기 카드가 많으면 한 장으로 합쳐 보여 줌(×2 는 따로) */
const mods = (ms, fold) => { const a = ms.filter(c => c !== 26), x = ms.includes(26) ? [chip(26)] : []; return (fold && a.length > 1 ? [`<span class="ch m">+${a.reduce((s, c) => s + plus(c), 0)}</span>`] : a.map(c => chip(c))).concat(x).join(''); };
const ST = { stay: '멈춤', ice: '멈춤 당함', bust: '꽝', seven: '일곱 장!' };

function mount(root, ctx) {
  const { esc } = ctx; let v = null, room = null, to = null, sent = null, tip = null, asking = false, close = null, heard = -1, since = 0, last = null, fxT = 0;
  root.innerHTML = '<div class="w"><div class="mt x-top"></div><div class="ps"></div><div class="dk"></div><div class="my"></div><div class="ac x-act"></div></div><div class="fx" aria-hidden="true"></div>';
  const w = root.firstChild, [mt, ps, dk, my, ac] = w.children, fx = root.lastChild;
  const nm = i => i === v.me ? '나' : esc(ctx.name(i)), who = i => i === v.me ? '내가' : `${esc(ctx.name(i))}님이`, to_ = i => i === v.me ? '나에게' : `${esc(ctx.name(i))}님에게`;
  const av = i => `<i class="av" style="--c:${ctx.color(i)}" aria-hidden="true">${esc([...String(ctx.name(i))][0] || '?')}</i>`;
  const mine = () => v.me >= 0 && v.pend.includes(v.me), sig = () => [v.phase, v.round, v.deck, v.disc, v.log.length ? v.log.at(-1).n : 0].join(), busy = () => sent !== null && sent === sig();
  const live = () => !ctx.reduced && !document.hidden && !!root.animate;

  const meta = () => `<p><b>${v.round}라운드 · ${v.goal}점 먼저</b><span>더미 ${v.deck}장 · 지난 카드 ${v.disc}장</span></p><button type="button" class="btn" data-a="left">남은 카드</button><button type="button" class="btn" data-a="score">점수</button>`;
  const state = (p, i) => p.st !== 'in' ? `<em class="${p.st}">${ST[p.st]}</em>` : v.tri && v.tri.s === i ? `<em class="tri">${v.tri.left}장 더</em>` : v.turn === i ? '<em class="turn">차례</em>' : '';
  function tile(i) {
    const p = v.players[i], can = mine() && v.phase === 'target' && v.legal.to.includes(i), cs = [...p.nums, ...p.dup.map(c => [c]), ...p.mods, ...(p.save ? [SAVE] : [])], fresh = last && last.s === i ? last.c : -1;
    const chips = p.nums.map(c => chip(c, c === fresh ? ' new' : '')).join('') + p.dup.map(c => chip(c, ' dup')).join('') + mods(p.mods, cs.length > 6) + (p.save ? chip(SAVE) : '');
    const lab = `${ctx.name(i)}, 모두 ${p.score}점, 이번 ${p.now}점${p.st !== 'in' ? ', ' + ST[p.st] : ''}, 카드 ${cs.map(c => text(Array.isArray(c) ? c[0] : c)).join(' ') || '없음'}`;
    const cls = `p x-p${p.st === 'in' ? '' : ' ' + p.st}${v.turn === i || (v.tri && v.tri.s === i) ? ' on' : ''}${cs.length > 6 ? ' dense' : ''}${can ? ' can' : ''}`, inner = `<span class="nx">${av(i)}<b>${nm(i)}</b>${state(p, i)}</span><span class="cs">${chips}</span><span class="sc"><b>${v.phase === 'round' || v.over ? '' : p.st === 'bust' ? '0' : '+' + p.now}</b><small>모두 ${p.score}</small></span>`;
    return can ? `<button type="button" class="${cls}" data-p="${i}" aria-pressed="${to === i}" aria-label="${esc(lab)}">${inner}</button>` : `<div class="${cls}" role="group" aria-label="${esc(lab)}">${inner}</div>`;
  }
  /** 방금 뽑은 카드와 한 줄 설명 */
  function deck() {
    const e = v.ev.filter(x => ['draw', 'act', 'stay', 'drop', 'deal'].includes(x.k)), d = e.filter(x => x.k === 'draw').at(-1), x = e.at(-1);
    let t = '', c = d ? d.c : x && x.c != null ? x.c : null;
    if (v.phase === 'target') { c = v.ask.c; t = `${who(v.ask.s)} <b>${FULLN[c]}</b> 카드를 뽑았어요. 누구에게 줄까요?`; }
    else if (x && x.k === 'act' && !(d && d.n > x.n)) { c = x.c; t = `${who(x.s)} ${x.to === x.s ? '스스로' : to_(x.to)} <b>${FULLN[c]}</b> 카드를 ${x.to === x.s ? '써요' : '줬어요'}.`; }
    else if (d) t = d.r === 'bust' ? `${who(d.s)} <b>${d.c}번</b>을 또 뽑았어요. 꽝!` : d.r === 'save' ? `${who(d.s)} ${d.c}번을 또 뽑았지만 <b>봐주기</b>로 살았어요.` : d.r === 'seven' ? `${who(d.s)} 서로 다른 숫자 <b>일곱 장</b>을 모았어요!` : `${who(d.s)} <b>${text(d.c)}</b> 카드를 뽑았어요.`;
    else if (x && x.k === 'stay') t = `${who(x.s)} 멈추고 점수를 챙겼어요.`;
    const tri = v.tri ? `<small>${nm(v.tri.s)}: 석 장 뽑기, ${v.tri.left}장 남음${v.tri.held.length ? ` · 뒤에 쓸 카드 ${v.tri.held.map(q => FULLN[q]).join(', ')}` : ''}</small>` : '';
    return `<span class="pile" aria-hidden="true"><b>${v.deck}</b><i>더미</i></span><span class="nowc">${c != null ? card(c) : '<span class="k no"></span>'}</span><p><span>${t || '첫 카드를 나눴어요.'}</span>${tri}</p>`;
  }
  function mineBox() {
    const p = v.players[v.me], can = mine() && v.phase === 'target' && v.legal.to.includes(v.me), fresh = last && last.s === v.me ? last.c : -1;
    const slots = Array.from({ length: 7 }, (_, i) => p.nums[i] != null ? card(p.nums[i], p.nums[i] === fresh ? ' new' : '') : i === p.nums.length && p.dup.length ? card(p.dup[0], ' dup') : `<span class="k no"><b>${i === 6 ? '+15' : ''}</b></span>`).join('');
    const inner = `<span class="mh">${av(v.me)}<b>나</b>${state(p, v.me)}<span class="ex">${mods(p.mods, p.mods.length > 2)}${p.save ? chip(SAVE) : ''}</span><span class="pt">이번 <b>${p.now}</b> · 모두 <b>${p.score}</b></span></span><span class="sl">${slots}</span>`, cls = `mb${p.st === 'in' ? '' : ' ' + p.st}${can ? ' can' : ''}`;
    return can ? `<button type="button" class="${cls}" data-p="${v.me}" aria-pressed="${to === v.me}">${inner}</button>` : `<div class="${cls}">${inner}</div>`;
  }
  function table() {
    const h = v.hist.at(-1), od = v.players.map((_, i) => i).sort((a, b) => v.players[b].score - v.players[a].score || a - b), top = Math.max(v.goal, ...v.players.map(p => p.score));
    return `<div class="rs"><h3>${v.over ? '마지막 결과예요' : `${v.round}라운드 결과예요`}</h3><table><thead><tr><th scope="col">순위</th><th scope="col">이름</th><th scope="col">이번</th><th scope="col">모두</th></tr></thead><tbody>${od.map(i => { const p = v.players[i]; return `<tr${i === v.me ? ' class="me"' : ''}><td>${1 + v.players.filter(q => q.score > p.score).length}</td><th scope="row"><div>${av(i)}<span>${nm(i)}</span>${p.st === 'bust' || p.st === 'seven' ? `<em class="${p.st}">${ST[p.st]}</em>` : ''}</div><i class="pgb" style="--x:${(p.score / top * 100).toFixed(1)}%"></i></th><td>+${h[i]}</td><td><b>${p.score}</b></td></tr>`; }).join('')}</tbody></table></div>`;
  }
  function action() {
    if (v.me < 0) return ''; const p = v.players[v.me], q = (t, b) => `<p${b ? ' class="bad"' : ''}>${t}</p>`, off = busy() ? ' disabled' : '';
    if (!mine()) return q(p.st === 'bust' ? '이번 라운드는 꽝이에요. 다음 라운드에 다시 해요.' : p.st !== 'in' ? `${p.now}점을 챙겼어요. 라운드가 끝나길 기다려요.` : v.turn >= 0 ? `${esc(ctx.name(v.turn))}님이 고르고 있어요.` : '카드를 뽑고 있어요.');
    const help = ctx.hint && !tip && !busy() ? `<button type="button" class="btn x-hint" data-a="hint"${asking ? ' disabled' : ''}>추천</button>` : '';
    if (v.phase === 'target') {
      const c = v.legal.c, why = { 31: '받은 사람은 지금 점수로 멈춰요.', 32: '받은 사람은 석 장을 이어서 뽑아요.', 33: '받은 사람은 한 번 꽝을 피해요.' }[c];
      return q(to === null ? `<b>${FULLN[c]} 카드를 줄 사람을 눌러 주세요.</b> ${why}` : `${tip ? '<b class="x-tip">추천</b> ' : ''}<b>${to_(to)}</b> 줄까요? ${why}`) + help + `<button type="button" class="btn pri" data-a="give"${to === null || busy() ? ' disabled' : ''}>${to === null ? '주기' : to === v.me ? '내가 쓰기' : `${NAME[c]} 주기`}</button>`;
    }
    const mark = k => tip === k ? '<b class="x-tip">추천</b> ' : '';
    return `<p class="wide">한 장 더 뽑거나, 멈추고 점수를 챙겨요.</p><button type="button" class="btn two" data-a="stay"${off || (v.legal.stay ? '' : ' disabled')}><span>${mark('stay')}멈추기<small>${v.legal.stay ? `${p.now}점 챙기기` : '첫 장은 뽑아야 해요'}</small></span></button>${help}<button type="button" class="btn pri two" data-a="hit"${off}><span>${mark('hit')}한 장 더<small>${p.nums.length ? p.save ? `꽝 ${p.same}/${v.deck}장 · 봐주기 있음` : `더미 ${v.deck}장 중 꽝 ${p.same}장` : '꽝 걱정 없어요'}</small></span></button>`;
  }

  const put = (el, h) => { if (el.__h !== h) { el.__h = h; el.innerHTML = h; } };
  function paint() {
    const end = v.phase === 'round' || v.over, f = document.activeElement, had = f && f !== root && root.contains(f) && ['a', 'p'].filter(k => k in f.dataset).map(k => `[data-${k}="${f.dataset[k]}"]`).join(''), o = v.players.map((_, i) => (v.me < 0 ? i : (v.me + 1 + i) % v.n)).filter(i => i !== v.me);
    w.className = `w${end ? ' end' : ''}${v.me < 0 ? ' see' : ''}${mine() ? ' go' : ''}`; w.style.setProperty('--c', o.length <= 4 ? 2 : 3); w.style.setProperty('--r', Math.ceil(o.length / (o.length <= 4 ? 2 : 3)));
    put(mt, meta()); put(ps, end ? table() : o.map(tile).join('')); put(dk, end ? '' : deck()); put(my, end || v.me < 0 ? '' : mineBox()); put(ac, end ? '' : action()); focus();
    if (had && !root.contains(document.activeElement)) { const x = root.querySelector(had + ':not(:disabled)') || ac.querySelector('button:not(:disabled)') || mt.querySelector('button'); if (x) x.focus({ preventScroll: true }); }
  }
  /** 특별한 순간: 화면 위에 잠깐 크게. 누르는 것을 막지 않음 */
  function flash(k, t) {
    clearTimeout(fxT); fx.className = 'fx ' + k; fx.innerHTML = `<b>${t}</b>` + (k === 'seven' ? Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 26}deg;--h:${i * 47}"></i>`).join('') : '');
    fxT = setTimeout(() => { fx.className = 'fx'; fx.innerHTML = ''; }, 1000);
  }
  function play(news) {
    const d = news.filter(e => e.k === 'draw').at(-1), a = news.filter(e => e.k === 'act').at(-1);
    if (d) { ctx.sfx(d.r === 'bust' ? 'bad' : d.r === 'seven' ? 'win' : 'card'); if (d.s === v.me && d.r !== 'ok' && ctx.haptic) ctx.haptic(d.r === 'bust' ? 'bad' : 'good'); }
    if (a) ctx.sfx(a.c === STOP ? 'sword' : 'chip'); if (news.some(e => e.k === 'stay')) ctx.sfx('coin'); if (news.some(e => e.k === 'over')) ctx.sfx('win');
    if (!live()) return;
    if (d && d.r === 'bust') flash('bust', d.s === v.me ? '꽝!' : `${nm(d.s)} 꽝!`); else if (d && d.r === 'seven') flash('seven', `${nm(d.s)} 일곱 장! +15`); else if (a && a.c === STOP) flash('ice', `${nm(a.to)} 멈춤!`);
    const k = dk.querySelector('.nowc .k'); if ((d || a) && k) k.animate([{ transform: 'rotateY(90deg) scale(.9)' }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,0,0,1)' });
    root.querySelectorAll('.new').forEach(e => e.animate([{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, delay: 80, fill: 'backwards', easing: 'cubic-bezier(.2,0,0,1)' }));
  }

  /* 지금 할 일과 상관없는 곳은 옅게. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷 */
  let lift = '';
  function focus() {
    const f = mine() && v.legal && !v.over && lift !== sig(), dz = (el, off) => el.classList.toggle('dz', !!(f && off));
    for (const x of ps.children) dz(x, !x.matches('.can'));                    // 줄 사람을 고를 때는 고를 수 있는 사람만
    if (my.firstChild) dz(my.firstChild, v.phase === 'target' && !my.firstChild.matches('.can'));
  }
  for (const t of ['pointerdown', 'click']) w.addEventListener(t, e => { if (v && e.target.closest('.dz')) { lift = sig(); focus(); } }, true);

  function send(m) { if (busy()) return; sent = sig(); paint(); ctx.send(m).catch(() => { sent = null; if (v) paint(); }); }
  function hint() {
    if (asking) return; const at = sig(); asking = true; paint();
    ctx.hint().then(m => { if (v && sig() === at && mine()) { if (m.k === 'give') { to = m.to; tip = 'give'; } else tip = m.k; } }, () => {}).then(() => { asking = false; if (v) paint(); });
  }
  const box = h => `<div class="g-flip-sheet">${h}</div>`;
  const left = () => box(`<p>더미에 남은 ${v.deck}장이에요. 지금까지 나온 카드는 모두가 봤으니 누구나 셀 수 있는 정보예요.</p><ul class="lf">${[...Array(13).keys(), 21, 22, 23, 24, 25, 26, 31, 32, 33].map(c => `<li class="${v.left[c] ? '' : 'zero'}">${chip(c)}<b>${v.left[c] || 0}장</b></li>`).join('')}</ul>`);
  const scores = () => box(`<div class="sx" tabindex="0" role="region" aria-label="라운드별 점수"><table class="tbl"><thead><tr><th scope="col">이름</th>${v.hist.map((_, i) => `<th scope="col">${i + 1}</th>`).join('')}<th scope="col">모두</th></tr></thead><tbody>${v.players.map((p, i) => `<tr class="${i === v.me ? 'me' : ''}"><th scope="row">${esc(ctx.name(i))}</th>${v.hist.map(h => `<td>${h[i]}</td>`).join('')}<td><b>${p.score}</b></td></tr>`).join('')}</tbody></table></div><h3>진행 기록</h3><ul>${v.log.slice().reverse().map(l => `<li>${esc(l.t).replace(/\{p(\d+)\}/g, (_, i) => `<b>${esc(ctx.name(+i))}</b>`)}</li>`).join('')}</ul>`);
  function click(e) {
    const b = e.target.closest('button'); if (!b || !v || b.disabled) return; const d = b.dataset;
    if (d.a === 'left') close = ctx.sheet('남은 카드', left());
    else if (d.a === 'score') close = ctx.sheet('점수', scores());
    else if (busy() || !mine()) return;
    else if (d.a === 'hint') hint();
    else if (d.p) { to = to === +d.p ? null : +d.p; tip = null; paint(); }
    else if (ctx.now() - since < 350) return;         // 차례가 막 왔을 때와 연달아 누름은 받지 않음
    else if (d.a === 'give') { if (to !== null) send({ k: 'give', to }); }
    else if (d.a === 'hit' || d.a === 'stay') send({ k: d.a });
  }
  root.addEventListener('click', click);

  return {
    update(nv, nr) {
      const old = v, was = old ? sig() : ''; v = nv; room = nr;
      if (was !== sig()) { since = ctx.now(); to = null; tip = null; }
      if (sent !== null && sent !== sig()) sent = null;
      const news = heard >= 0 ? v.ev.filter(e => e.n > heard) : [], d = v.ev.filter(e => e.k === 'draw').at(-1); heard = Math.max(heard, 0, ...v.ev.map(e => e.n)); last = d || null;
      paint(); if (news.length) play(news);
    },
    destroy() { clearTimeout(fxT); root.removeEventListener('click', click); if (close) close(); v = null; root.innerHTML = ''; },
  };
}

const rules = () => `<h3>목표</h3><p>한 장씩 뽑으면서 점수를 모아요. 라운드가 끝났을 때 200점 이상인 사람이 있으면 가장 높은 사람이 이겨요. 1등이 동점이면 한 라운드를 더 해요. 방을 만들 때 150점이나 100점으로 줄일 수 있어요.</p>
<h3>내 차례</h3><ul><li><b>한 장 더</b>: 카드 한 장을 뽑아 앞에 놓아요. 이미 가진 숫자가 또 나오면 <b>꽝</b>, 이번 라운드는 0점이에요.</li><li><b>멈추기</b>: 지금까지 모은 점수를 챙기고 이번 라운드를 쉬어요.</li><li>모두 멈추거나 꽝이 되면 라운드가 끝나요.</li><li>서로 다른 숫자 <b>일곱 장</b>을 모으면 15점을 더 받고 라운드가 그 자리에서 끝나요. 꽝이 아닌 다른 사람도 자기 점수를 받아요.</li></ul>
<h3>카드 94장</h3><table><tr><th>카드</th><th>장수</th><th>하는 일</th></tr><tr><td>숫자 1~12</td><td>숫자만큼</td><td>숫자가 곧 점수예요. 12는 12장이라 꽝도 잘 나요</td></tr><tr><td>숫자 0</td><td>1</td><td>점수는 없지만 일곱 장에 들어가요</td></tr><tr><td>+2 +4 +6 +8 +10</td><td>1씩</td><td>점수를 더해요. 일곱 장에는 안 들어가요</td></tr><tr><td>×2</td><td>1</td><td>숫자 합만 두 배로 해요. 더하기와 15점은 그대로예요</td></tr><tr><td>멈춤</td><td>3</td><td>한 사람을 골라요. 그 사람은 지금 점수로 멈춰요</td></tr><tr><td>석 장 뽑기</td><td>3</td><td>한 사람을 골라요. 그 사람은 석 장을 이어서 뽑아요</td></tr><tr><td>봐주기</td><td>3</td><td>같은 숫자가 나왔을 때 한 번 넘어가요</td></tr></table>
<h3>행동 카드</h3><ul><li>뽑은 사람이 아직 뽑는 중인 사람 가운데 골라요. 나를 골라도 돼요. 고를 사람이 한 명뿐이면 바로 그 사람에게 가요.</li><li>봐주기를 쓰면 겹친 숫자와 봐주기를 함께 버려요. 한 사람이 한 장만 가질 수 있어서, 두 장째는 없는 사람에게 줘요. 줄 사람이 없으면 버려요.</li><li>석 장을 뽑다가 나온 멈춤과 석 장 뽑기는 세 장을 다 뽑은 뒤에 나온 순서대로 써요. 중간에 꽝이 되면 거기서 멈추고 그 카드들은 버려요. 봐주기는 바로 쓸 수 있어요.</li><li>첫 카드를 나눌 때 나온 행동 카드도 바로 쓰고, 이어서 나눠요.</li></ul>
<h3>더미</h3><p>라운드가 끝나도 섞지 않고 남은 더미를 이어서 써요. 다 떨어지면 지난 라운드의 카드만 섞어요. ‘남은 카드’에서 무엇이 몇 장 남았는지 볼 수 있어요.</p>
<h3>화면 보는 법</h3><p>내 차례에는 지금 볼 곳만 또렷하고 나머지는 옅어요. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷해져요.</p>`;

export default { fit: true, mount, rules };
