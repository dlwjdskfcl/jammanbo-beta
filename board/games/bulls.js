/* 워낭 목장 — 게임 화면. 규칙 판정은 서버가 하고 여기서는 view 를 그리고 고른 것을 보냄 (형식: board_rt/규격.txt)
 * 카드가 놓이는 장면은 서버가 한 번에 정한 순서(v.show)를 시간에 맞춰 한 장씩 되짚어 보여 줌 */
const LEAD = 1100, STEP = 550, TOOK = 1200;           // 엔진과 같은 값
const heads = c => c === 55 ? 7 : c % 11 === 0 ? 5 : c % 10 === 0 ? 3 : c % 5 === 0 ? 2 : 1, sum = cs => cs.reduce((a, c) => a + heads(c), 0);
/* 그림: 워낭(소 목에 다는 방울)과 소 얼굴. 모두 직접 그림 */
const BELL = '<svg class="b" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5.5 5h9l3 10.5h-15z" fill="currentColor"/><circle cx="10" cy="17.4" r="2.2" fill="currentColor"/></svg>';
const COW = '<svg class="cow" viewBox="0 0 64 56" aria-hidden="true"><path d="M14 16C6 14 5 6 9 3c1 6 5 7 11 8zM50 16c8-2 9-10 5-13-1 6-5 7-11 8z" fill="#E9D9B4" stroke="#4A3325" stroke-width="2"/><path d="M15 18C8 16 3 19 2 24c5 3 10 2 14-1zM49 18c7-2 12 1 13 6-5 3-10 2-14-1z" fill="#C98A5B" stroke="#4A3325" stroke-width="2"/><path d="M32 9c12 0 18 7 17 18l-3 16c-2 7-8 10-14 10s-12-3-14-10l-3-16C14 16 20 9 32 9z" fill="#D9A06F" stroke="#4A3325" stroke-width="2"/><path d="M27 10c-1 8 1 13 5 17 4-4 6-9 5-17z" fill="#FBF3E2"/><ellipse cx="32" cy="42" rx="14" ry="9.5" fill="#F6CDB8" stroke="#4A3325" stroke-width="2"/><circle cx="26.500" cy="41" r="2" fill="#4A3325"/><circle cx="37.500" cy="41" r="2" fill="#4A3325"/><path d="M27 46.500q5 3 10 0" fill="none" stroke="#4A3325" stroke-width="2" stroke-linecap="round"/><circle cx="23" cy="26" r="2.600" fill="#2B1B12"/><circle cx="41" cy="26" r="2.600" fill="#2B1B12"/></svg>';
const bells = n => `<i class="bl" data-n="${n}">${BELL.repeat(n)}</i>`;
const face = c => `<span class="k t${heads(c)}${c > 99 ? ' w3' : ''}"><b>${c}</b>${bells(heads(c))}</span>`;
const say = c => `${c}, 방울 ${heads(c)}개`;

function mount(root, ctx) {
  const { esc } = ctx; let v = null, room = null, pick = null, sent = null, tip = false, asking = false, close = null, all = false, heard = -1, tm = 0, drawn = '', since = 0, t0 = 0;
  root.innerHTML = '<div class="w"><div class="mt x-top"></div><ol class="ps"></ol><div class="tb"></div><div class="ac x-act"></div><div class="hd"></div></div>';
  const [mt, ps, tb, ac, hd] = root.firstChild.children, w = root.firstChild;
  const nm = i => i === v.me ? '나' : esc(ctx.name(i)), who = i => i === v.me ? '내가' : `${esc(ctx.name(i))}님이`;
  const av = i => `<i class="av" style="--c:${ctx.color(i)}" aria-hidden="true">${esc([...String(ctx.name(i))][0] || '?')}</i>`;
  const mine = () => v.me >= 0 && v.pend.includes(v.me), sig = () => [v.phase, v.round, v.no, v.hand.length].join(), busy = () => sent !== null && sent === sig();

  /* 되짚어 보기: 지금 몇 번째 장면인지. 장면 = 카드마다 1개(줄을 가져가면 '여섯 번째에 놓임' → '새 줄' 2개) */
  function scene() {
    const S = v.show, rows = S.from.map(r => r.slice()), out = { rows, at: null, done: 0, next: 0 };
    const gone = all ? Infinity : ctx.now() - t0; let t = LEAD;
    if (gone < t) { out.next = t - gone; return out; }
    for (const [i, x] of S.steps.entries()) {
      const long = x.took > 0, d = long ? TOOK : STEP;
      out.done = i + 1;
      if (long && gone < t + d * .6) { out.at = { ...x, full: true }; if (rows[x.row].at(-1) < x.c) rows[x.row].push(x.c); else out.at.low = true; out.next = t + d * .6 - gone; return out; }
      if (long) rows[x.row] = [x.c]; else rows[x.row].push(x.c);
      out.at = x; t += d;
      if (gone < t) { out.next = t - gone; return out; }
    }
    out.end = true; return out;
  }

  const meta = () => `<p><b>${v.end < 10 ? `${v.round}/${v.end}라운드` : `${v.round}라운드`} · ${v.no}/10번째</b><span>${v.end < 10 ? '방울이 적으면 이겨요' : `누가 ${v.end}개가 되면 끝나요`}</span></p><button type="button" class="btn sm" data-a="log">기록</button><button type="button" class="btn sm" data-a="score">점수</button>`;
  // 놓는 중에는 아직 안 보여 준 벌점을 미리 알리지 않음
  function players(sc) {
    const late = sc ? v.show.steps.slice(sc.at && sc.at.full ? sc.done - 1 : sc.done) : [], end = v.phase === 'round' || v.over;
    return v.players.map((p, i) => {
      const hide = late.filter(x => x.s === i).reduce((a, x) => a + x.heads, 0), ok = v.phase === 'pick' && p.picked, on = v.turn === i || (sc && sc.at && sc.at.s === i);
      return `<li class="x-p${i === v.me ? ' me' : ''}${on ? ' on' : ''}" style="--c:${ctx.color(i)}"><span class="nx">${av(i)}<b>${nm(i)}</b></span><span class="sc">${BELL}<b>${p.score - hide}</b>${ok ? '<em>✓ 냄</em>' : v.phase !== 'pick' && !end && p.now - hide ? `<small aria-label="이번 라운드 ${p.now - hide}개">+${p.now - hide}</small>` : ''}</span></li>`;
    }).join('');
  }
  function board(sc) {
    const rows = sc ? sc.rows : v.rows, take = v.phase === 'take' && mine(), fit = v.phase === 'pick' && pick && v.legal && v.legal.fit[pick], at = sc && sc.at;
    return rows.map((r, i) => {
      const hot = at && at.row === i, ghost = fit && fit.row === i ? fit.at : 0;
      const cells = Array.from({ length: 6 }, (_, k) => {
        const c = r[k], cls = k === 5 ? 'cl six' : 'cl';
        if (c) return `<span class="${cls}${hot && c === at.c ? ' new' : ''}">${face(c)}</span>`;
        if (k + 1 === ghost) return `<span class="${cls} gh"><span class="k gst"><b>${pick}</b></span></span>`;
        return `<span class="${cls}">${k === 5 ? COW : ''}</span>`;
      }).join('');
      const tag = hot && at.full ? `<span class="tk"><b>${who(at.s)} 가져가요</b> ${BELL}+${at.heads}</span>` : hot && at.took ? `<span class="tk old"><b>${nm(at.s)}</b> ${BELL}+${at.heads}</span>` : '';
      const lab = `${i + 1}번 줄: ${r.join(', ')}. 방울 ${sum(r)}개`, inner = `<span class="no"><b>${i + 1}</b><small>${BELL}${sum(r)}</small></span>${cells}${tag}`, cls = `rw${hot ? ' hot' : ''}${hot && at.full ? ' eat' : ''}${ghost ? ' aim' : ''}`;
      return take ? `<button type="button" class="${cls} can" data-r="${i}" aria-pressed="${pick === i}" aria-label="${lab}">${inner}</button>` : `<div class="${cls}" role="group" aria-label="${lab}">${inner}</div>`;
    }).join('');
  }
  function table() {
    const h = v.hist.at(-1), od = v.players.map((_, i) => i).sort((a, b) => v.players[a].score - v.players[b].score || a - b);
    return `<div class="rs"><h3>${v.over ? '마지막 결과예요' : `${v.round}라운드 결과예요`}</h3><table><thead><tr><th scope="col">순위</th><th scope="col">이름</th><th scope="col">이번</th><th scope="col">모두</th></tr></thead><tbody>${od.map(i => `<tr${i === v.me ? ' class="me"' : ''}><td>${1 + v.players.filter(p => p.score < v.players[i].score).length}</td><th scope="row"><div>${av(i)}<span>${nm(i)}</span></div></th><td>+${h[i]}</td><td><b>${v.players[i].score}</b></td></tr>`).join('')}</tbody></table></div>`;
  }
  /** 이번에 낸 카드(작은 수부터) 또는 내 손패 */
  function low(sc) {
    const cs = sc ? v.show.steps : v.table;
    if (cs.length) return cs.map((x, i) => `<span class="pl${sc && i < sc.done ? ' did' : ''}${sc ? (i === sc.done - 1 ? ' now' : '') : i ? '' : ' now'}${x.s === v.me ? ' me' : ''}" data-s="${x.s}">${face(x.c)}<span class="nn" style="--c:${ctx.color(x.s)}">${nm(x.s)}</span></span>`).join('');
    return v.hand.map(c => `<button type="button" class="hc x-c" data-c="${c}" aria-pressed="${pick === c}" aria-label="${say(c)}">${face(c)}</button>`).join('');
  }
  function action(sc) {
    const p = (t, bad) => `<p${bad ? ' class="bad"' : ''}>${t}</p>`, go = (t, on) => `<button type="button" class="btn pri" data-a="go"${on && !busy() ? '' : ' disabled'}>${t}</button>`;
    const help = ctx.hint && mine() && !tip && !busy() ? `<button type="button" class="btn x-hint" data-a="hint"${asking ? ' disabled' : ''}>추천</button>` : '';
    if (sc) { const x = sc.at; return p(!x ? '모두 공개! 작은 수부터 놓아요.' : x.full ? `${who(x.s)} ${x.low ? '줄을 골라' : '여섯 번째라'} ${x.row + 1}번 줄을 가져가요.` : `${who(x.s)} <b>${x.c}</b> 카드를 ${x.row + 1}번 줄에 놓았어요.`) + (sc.end || all ? '' : '<button type="button" class="btn" data-a="all">한꺼번에 보기</button>'); }
    if (v.phase === 'take') {
      if (!mine()) return p(`${who(v.turn)} 가져갈 줄을 고르고 있어요.`);
      return p(pick === null ? '<b>놓을 줄이 없어요.</b> 가져갈 줄을 눌러 주세요.' : `방울 ${v.legal.rows[pick].heads}개를 받고, 내 카드가 새 줄을 시작해요.`) + help + go(pick === null ? '가져가기' : `${pick + 1}번 줄 가져가기`, pick !== null);
    }
    if (v.me < 0) return p('모두 카드를 고르고 있어요.');
    if (!mine()) return p(`<b>${v.mine}</b> 카드를 냈어요. 다른 사람을 기다려요.`);
    if (pick === null) return p('<b>낼 카드를 골라 주세요.</b> 모두 고르면 함께 공개해요.') + help + go('내기', false);
    const f = v.legal.fit[pick], t = tip ? '<b class="x-tip">추천</b> ' : '';
    return p(t + (f.row < 0 ? '지금은 놓을 줄이 없어요. 가장 작으면 한 줄을 가져가요.' : f.at > 5 ? `지금대로면 ${f.row + 1}번 줄 여섯 번째라 방울 ${sum(v.rows[f.row])}개를 받아요.` : `지금대로면 ${f.row + 1}번 줄 ${f.at}번째예요.`), f.row < 0 || f.at > 5) + help + go(`${pick} 내기`, true);
  }

  const put = (el, h) => { if (el.__h !== h) { el.__h = h; el.innerHTML = h; } };
  const live = () => !ctx.reduced && !document.hidden && !!root.animate;
  function paint() {
    clearTimeout(tm);
    const sc = v.phase === 'show' ? scene() : null, end = v.phase === 'round' || v.over, f = document.activeElement, had = f && f !== root && root.contains(f) && ['a', 'c', 'r'].filter(k => k in f.dataset).map(k => `[data-${k}="${f.dataset[k]}"]`).join('');
    w.className = `w${end ? ' end' : ''}${v.me < 0 ? ' see' : ''}${sc || v.phase === 'take' ? ' show' : ''}${mine() ? ' go' : ''}`; w.style.setProperty('--n', v.n); w.style.setProperty('--pc', v.n > 5 ? Math.ceil(v.n / 2) : v.n);
    const id = sc && sc.at ? [v.round, v.no, sc.done, !!sc.at.full].join() : '', from = id && id !== drawn && live() && !(sc.at.took && !sc.at.full) ? hd.querySelector(`[data-s="${sc.at.s}"] .k`) : null, a = from && from.getBoundingClientRect();
    put(mt, meta()); put(ps, end ? '' : players(sc)); put(tb, end ? table() : board(sc)); put(ac, end ? '' : action(sc)); put(hd, end ? '' : low(sc)); focus();
    hd.className = 'hd' + (hd.querySelector('.pl') ? ' pls' : '');
    if (id && id !== drawn) {
      if (sc.at.took && sc.at.full) { ctx.sfx(sc.at.s === v.me ? 'bad' : 'coin'); if (sc.at.s === v.me && ctx.haptic) ctx.haptic('bad'); } else if (!sc.at.took) ctx.sfx('card');
      const el = tb.querySelector('.new .k');
      if (el && a && a.width) { const b = el.getBoundingClientRect(); el.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,0,0,1)' }); }
    }
    drawn = id;
    if (sc && !sc.end && Number.isFinite(sc.next)) tm = setTimeout(paint, Math.max(30, sc.next));
    if (had && !root.contains(document.activeElement)) { const x = root.querySelector(had + ':not(:disabled)') || hd.querySelector('button') || mt.querySelector('button'); if (x) x.focus({ preventScroll: true }); }
  }

  /* 지금 할 일과 상관없는 곳은 옅게. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷 */
  let lift = '';
  function focus() {
    const f = mine() && v.legal && !v.over && lift !== sig(), dz = (el, off) => el.classList.toggle('dz', !!(f && off));
    for (const x of ps.children) dz(x, !x.classList.contains('me'));
  }
  for (const t of ['pointerdown', 'click']) w.addEventListener(t, e => { if (v && e.target.closest('.dz')) { lift = sig(); focus(); } }, true);

  function send(m) { if (busy()) return; sent = sig(); paint(); ctx.send(m).catch(() => { sent = null; if (v) paint(); }); }
  function hint() {
    if (asking) return; const at = sig(); asking = true; paint();
    ctx.hint().then(m => { if (v && sig() === at && mine()) { pick = m.k === 'take' ? m.r : m.c; tip = true; } }, () => {}).then(() => { asking = false; if (v) paint(); });
  }
  const box = h => `<div class="g-bulls-sheet">${h}</div>`;
  const logs = () => box('<ul>' + v.log.slice().reverse().map(l => `<li>${esc(l.t).replace(/\{p(\d+)\}/g, (_, i) => `<b>${esc(ctx.name(+i))}</b>`)}</li>`).join('') + '</ul>');
  const scores = () => box(`<p>방울이 적을수록 좋아요. 이번 라운드에 가져간 카드도 볼 수 있어요.</p><ul class="sl">${v.players.map((p, i) => `<li>${av(i)}<div><b>${esc(ctx.name(i))}</b><span>${v.hist.length ? v.hist.map(h => h[i]).join(' + ') : '0'}${v.phase === 'round' || v.over ? '' : ` + 이번 ${p.now}`} = <b>${p.score}개</b></span>${v.piles[i].length ? `<span class="pi">${v.piles[i].map(face).join('')}</span>` : ''}</div></li>`).join('')}</ul>`);
  function click(e) {
    const b = e.target.closest('button'); if (!b || !v || b.disabled) return; const d = b.dataset;
    if (d.a === 'log') close = ctx.sheet('진행 기록', logs());
    else if (d.a === 'score') { all = true; close = ctx.sheet('점수', scores()); paint(); }
    else if (d.a === 'all') { all = true; paint(); }
    else if (busy()) return;
    else if (d.a === 'hint') hint();
    else if (d.a === 'go') { if (pick !== null && mine() && ctx.now() - since > 250) send(v.phase === 'take' ? { k: 'take', r: pick } : { k: 'pick', c: pick }); }
    else if (d.r && mine()) { pick = +d.r; tip = false; paint(); }
    else if (d.c) { const c = +d.c; pick = pick === c ? null : c; tip = false; paint(); }
  }
  root.addEventListener('click', click);
  const seen = () => { if (v && v.phase === 'show' && !document.hidden) paint(); }; document.addEventListener('visibilitychange', seen);

  return {
    update(nv, nr) {
      const old = v; v = nv; room = nr;
      if (!old || old.phase !== v.phase || old.no !== v.no || old.round !== v.round) { all = false; if (!old || v.phase !== 'pick' || old.phase !== 'pick') { pick = null; since = ctx.now(); } tip = false;
        t0 = v.phase !== 'show' ? 0 : room.paused && room.paused.until > ctx.now() ? room.paused.until - v.show.ms : ctx.now(); }   // 늦게 들어와도 같은 장면부터
      if (v.phase === 'pick' && !v.hand.includes(pick)) pick = null;
      if (sent !== null && sent !== sig()) sent = null;
      const news = heard >= 0 ? v.ev.filter(e => e.n > heard) : []; heard = Math.max(heard, 0, ...v.ev.map(e => e.n));
      if (news.some(e => e.k === 'reveal')) ctx.sfx('chip'); if (news.some(e => e.k === 'over')) ctx.sfx('win');
      paint();
    },
    destroy() { clearTimeout(tm); root.removeEventListener('click', click); document.removeEventListener('visibilitychange', seen); if (close) close(); v = null; root.innerHTML = ''; },
  };
}

const rules = () => `<h3>목표</h3><p>카드에 달린 <b>방울</b>은 모두 벌점이에요. 방울을 가장 적게 모은 사람이 이겨요. 누군가 66개가 되면 그 라운드까지 하고 끝나요. 방을 만들 때 33개나 정해진 라운드 수로 바꿀 수 있어요.</p>
<h3>한 라운드</h3><ol><li>1~104 카드를 10장씩 받고, 네 장을 깔아 네 줄을 시작해요.</li><li>모두 몰래 한 장을 골라 한꺼번에 공개해요.</li><li>작은 수부터 한 장씩 놓아요. 끝 숫자가 내 카드보다 작은 줄 가운데 가장 가까운 줄로 가요.</li><li>손에 든 10장을 다 쓰면 모은 방울을 더하고 다음 라운드로 가요.</li></ol>
<h3>줄을 가져갈 때</h3><ul><li><b>여섯 번째</b>로 놓이면 앞의 다섯 장을 가져오고, 내 카드가 새 줄의 첫 장이 돼요.</li><li>내 카드가 모든 줄의 끝보다 <b>작으면</b> 한 줄을 골라 가져오고, 그 자리에 내 카드를 놓아요.</li><li>가져온 카드는 손에 들지 않고 벌점으로만 세요.</li></ul>
<h3>방울 수</h3><table><tr><th>카드</th><th>방울</th></tr><tr><td>55</td><td>7개</td></tr><tr><td>11 · 22 · 33 처럼 같은 숫자 두 개</td><td>5개</td></tr><tr><td>10 · 20 · 30 처럼 0으로 끝남</td><td>3개</td></tr><tr><td>5 · 15 · 25 처럼 5로 끝남</td><td>2개</td></tr><tr><td>나머지</td><td>1개</td></tr></table>
<h3>필요한 카드만 쓰기</h3><p>방 설정에서 고르면 사람 수×10+4장만 써요. 네 명이면 1~44예요. 어떤 카드가 남았는지 셀 수 있어서 더 머리를 쓰게 돼요.</p>
<h3>화면 보는 법</h3><ul><li>내 차례에는 지금 볼 곳만 또렷하고 나머지는 옅어요. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷해져요.</li><li>소가 있는 칸이 여섯 번째 자리예요. 여기에 놓이면 줄을 가져가요.</li><li>카드를 고르면 지금 줄 기준으로 갈 자리를 점선으로 보여 줘요. 남이 낸 카드에 따라 바뀔 수 있어요.</li><li>놓는 장면은 ‘한꺼번에 보기’로 줄이고, 모두 ‘계속’을 누르면 바로 넘어가요.</li></ul>`;

export default { fit: true, mount, rules };
