/* 원탁의 원정대 — 게임 화면. 규칙 판정은 서버가 하고, 여기서는 view 를 그리고 고른 것을 보냄 (형식: board_rt/규격.txt) */
const ROLE = {   // 이름, 한 줄 능력, 처음에 아는 것과 까닭
  merlin: ['멀린', '악의 편을 알아요. 들키면 마지막에 암살당해요.', '악의 편이에요. 모드레드는 멀린에게도 안 보여요.', '악의 편이에요.'],
  percival: ['퍼시벌', '멀린을 알아보고 지켜요.', '둘 가운데 하나는 멀린, 하나는 모르가나예요.', '이 사람이 멀린이에요. 티 나지 않게 지켜 주세요.'],
  servant: ['충신', '아는 것은 없어요. 투표와 원정 결과로 추리해요.', ''],
  assassin: ['암살자', '선이 이기려는 순간, 멀린을 찾아내면 역전이에요.', '같은 악의 편이에요.'],
  morgana: ['모르가나', '퍼시벌의 눈에 멀린처럼 보여요.', '같은 악의 편이에요.'],
  mordred: ['모드레드', '멀린에게도 정체가 안 보여요.', '같은 악의 편이에요.'],
  oberon: ['오베론', '홀로 움직이는 악의 편. 동료를 모르고, 동료도 몰라요.', ''],
  minion: ['하수인', '원정을 몰래 망치는 악의 편이에요.', '같은 악의 편이에요.'],
};
const SIDE = { good: '선의 편', evil: '악의 편' }, SAY = { ok: '이 팀 좋아요', no: '이 팀은 불안해요', me: '저를 믿어 주세요', ask: '누가 좋을까요?' };

/* ── 그림: 모두 직접 그린 단순한 문장(紋章) 느낌 ── */
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, L = (d, s, w = 3) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}"/>`;
const SKIN = '#EBC49C', face = (y = 52) => P(`M36 ${y - 12}h28v14c0 12-7 19-14 19s-14-7-14-19z`, SKIN) + C(44, y, 2.2, '#2A1A12') + C(56, y, 2.2, '#2A1A12'), body = f => P('M14 120c2-30 14-42 36-42s34 12 36 42z', f);
const ART = {
  merlin: body('#2C5AA0') + face(58) + P('M36 62c0 26 6 40 14 46 8-6 14-20 14-46-4 6-24 6-28 0z', '#EFEFEA') + P('M26 48C38 40 44 22 56 8c2 16 8 32 18 40-14 6-34 6-48 0z', '#1C3B73') + P('M52 24l2 5 5 .5-4 3.5 1.5 5-4.5-3-4.5 3 1.5-5-4-3.5 5-.500z', '#F2C94C') + L('M84 40v80', '#7A5230', 4) + C(84, 34, 8, '#8FD3F0'),
  percival: body('#B9C4CF') + P('M42 78h16v42H42z', '#F4F1E6') + P('M47 82h6v10h8v6h-8v22h-6V98h-8v-6h8z', '#C0392B') + face(54) + P('M32 60V42c0-14 8-22 18-22s18 8 18 22v18h-6V48H38v12z', '#D7DEE5') + P('M48 20h4v22h-4z', '#9AA7B3'),
  servant: body('#6E8CB8') + L('M30 92l20 14 20-14', '#E9D9A8', 4) + face(56) + P('M30 48c0-16 9-24 20-24s20 8 20 24z', '#A9B4BF') + P('M28 46h44v6H28z', '#8593A0') + P('M50 24c0-12 10-18 22-14-4 10-12 14-22 14z', '#2C5AA0'),
  assassin: body('#2B2330') + P('M24 70c0-34 10-52 26-52s26 18 26 52c-6 10-16 14-26 14s-20-4-26-14z', '#3B3042') + face(54) + P('M34 58h32v8c-6 10-26 10-32 0z', '#231B28') + P('M74 60l8 4-10 34-6-3z', '#D9E0E6') + P('M62 92l14 6-2 5-14-6z', '#D9A941') + P('M66 100l6 2-4 14-6-2z', '#5A3A22'),
  morgana: body('#5B2A6E') + P('M26 100c-6-40 0-76 24-76s30 36 24 76z', '#1D1420') + face(56) + P('M34 34l4-14 7 9 5-13 5 13 7-9 4 14z', '#D9A941') + C(50, 30, 2.6, '#C0392B') + L('M44 67q6 3 12 0', '#9C1F24', 2.5) + P('M44 82l6 8 6-8-6-4z', '#8FD3F0'),
  mordred: body('#4A1418') + face(56) + P('M30 66V44c0-14 8-22 20-22s20 8 20 22v22l-8 6V52H38v20z', '#3A3A42') + P('M30 40C16 36 12 22 16 10c4 12 10 16 20 18zM70 40c14-4 18-18 14-30-4 12-10 16-20 18z', '#E8DDC4') + P('M46 22h8v26h-8z', '#8E1B22') + L('M30 92l20 10 20-10', '#C0392B', 4),
  oberon: body('#3C5A34') + face(58) + P('M34 50h32v9c-4 5-10 5-16-1-6 6-12 6-16 1z', '#1F3A1C') + C(43, 55, 2.2, '#F2E9C8') + C(57, 55, 2.2, '#F2E9C8') + L('M40 38C34 28 24 28 22 12M30 27l-12 0M60 38c6-10 16-10 18-26M70 27h12', '#A87B4A', 4) + P('M32 46c2-10 10-14 18-14s16 4 18 14c-10-5-26-5-36 0z', '#5E8A4C'),
  minion: body('#5C3A3A') + face(56) + P('M28 66V46c0-16 10-24 22-24s22 8 22 24v20l-9 4V54H37v16z', '#7A3034') + P('M50 6l5 16H45z', '#C9CED4') + L('M34 92h32', '#C9CED4', 4),
};
const bust = (r, cls = '') => `<svg class="art ${cls}" viewBox="0 0 100 120" aria-hidden="true">${P('M0 0h100v120H0z', ['merlin', 'percival', 'servant'].includes(r) ? '#A9C8EC' : '#E3A29A')}${P('M0 0h100v120H0z', 'none', `stroke="${['merlin', 'percival', 'servant'].includes(r) ? '#1F4E8C' : '#8E1B22'}" stroke-width="6"`)}${ART[r]}</svg>`;
const ic = (d, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  crown: ic('<path d="M3 18l-1-11 6 4 4-7 4 7 6-4-1 11z" fill="#F0BE4E" stroke="#5A3A05" stroke-width="1.5"/>', 'crown'),
  shield: ic('<path d="M12 2l8 3v7c0 5-3 8-8 10-5-2-8-5-8-10V5z" fill="#F4E9CD" stroke="#4A2D10" stroke-width="1.8"/><path d="M12 6v12M7.5 10h9" stroke="#4A2D10" stroke-width="2"/>', 'shield'),
  lady: ic('<circle cx="12" cy="12" r="10" fill="#0F5C6E" stroke="#BFE9F2" stroke-width="1.5"/><path d="M5 15q2.3-2 4.6 0t4.7 0 4.7 0M12 5v8M9.5 7.5h5" stroke="#E8FAFF" stroke-width="1.8"/>', 'lady'),
  yes: ic('<circle cx="12" cy="12" r="11" fill="#F7F1E0" stroke="#1F4E8C" stroke-width="2"/><path d="M6.5 12.5l4 4 7-8" stroke="#1F4E8C" stroke-width="3"/>', 'yes'),
  no: ic('<circle cx="12" cy="12" r="11" fill="#231A17" stroke="#E9A79F" stroke-width="2"/><path d="M8 8l8 8M16 8l-8 8" stroke="#FFC9C2" stroke-width="3"/>', 'no'),
  win: ic('<path d="M12 1l2 3v10h-4V4z" fill="#F7E7B8" stroke="none"/><path d="M6.5 14h11v2.2h-11zM11 16h2v4.5h-2z" fill="#F0BE4E" stroke="none"/><circle cx="12" cy="21.5" r="1.8" fill="#F0BE4E" stroke="none"/>'),
  lose: ic('<path d="M13 1l3 2-2.5 6-3-1.5zM9.5 9.5l3.5 1.5-1 3.5H8z" fill="#FFE3DD" stroke="none"/><path d="M5.5 14.5h10v2.2h-10zM9.5 16.5h2v4h-2z" fill="#F0BE4E" stroke="none"/>'),
  dag: ic('<path d="M19 5L9 15M7 12l5 5M8 16l-4 4" stroke-width="2.6"/>'),
};
/** 원정 카드. v: 1 성공 · 0 실패 · -1 뒷면 */
const card = v => `<svg class="qc" viewBox="0 0 80 112" aria-hidden="true">${v < 0 ? P('M0 0h80v112H0z', '#3B2A1C') + L('M6 6h68v100H6z', '#D9A941', 2) + P('M40 28l20 8v18c0 14-8 22-20 28-12-6-20-14-20-28V36z', '#D9A941') + L('M40 36v38M28 50h24', '#3B2A1C', 4)
  : v ? P('M0 0h80v112H0z', '#1F4E8C') + L('M6 6h68v100H6z', '#BBD3F2', 2) + P('M24 26h32c0 18-5 28-12 31v13h9v6H27v-6h9V57c-7-3-12-13-12-31z', '#F2C94C') + L('M40 10v8M22 14l4 6M58 14l-4 6', '#F7E7B8', 3)
  : P('M0 0h80v112H0z', '#8E1B22') + L('M6 6h68v100H6z', '#F0B4AC', 2) + P('M36 12h8l-2 22 8 6-10 8-6-10z', '#DCE3EA') + P('M34 52l8-6 4 18h-8z', '#DCE3EA') + P('M24 64h34v6H24z', '#D9A941') + P('M37 70h8v12h-8z', '#4A2D10')}${v < 0 ? '' : `<text x="40" y="100">${v ? '성공' : '실패'}</text>`}</svg>`;

const key = v => [v.phase, v.q, v.tr].join('.');

function mount(root, ctx) {
  const esc = ctx.esc;
  let v = null, pick = [], opt = null, k0 = '', busy = false, heard = -1, open = false, looked = false, tip = '', downAt = 0, close = null, asking = false, rec = false;
  root.innerHTML = '<div class="w"><div class="mt x-top"></div><section class="trk" aria-label="원정 진행판"></section><ul class="ps" aria-label="참가자 (자리 순서)"></ul><section class="ac x-act" aria-label="내 할 일"></section><section class="hs" aria-label="투표 기록"></section><div class="rc" hidden></div><div class="fx" aria-hidden="true"></div></div>';
  const w = root.firstElementChild, [mt, trk, ps, ac, hs, rc, fx] = w.children;
  const nm = i => i === v.me ? '나' : esc(ctx.name(i)), who = i => i === v.me ? '내가' : `${esc(ctx.name(i))}님이`, whos = i => i === v.me ? '나' : `${esc(ctx.name(i))}님`, obj = i => i === v.me ? '나를' : `${whos(i)}을`, isIt = i => i === v.me ? '나예요' : `${whos(i)}이에요`;
  const av = i => `<i class="av" style="--c:${ctx.color(i)}" aria-hidden="true">${esc([...String(ctx.name(i))][0] || '?')}</i>`;
  const mine = () => !!v.legal && !busy, on = f => v.players.flatMap((p, i) => f(p, i) ? [i] : []);
  const put = (el, h) => { if (el._h === h) return; const a = document.activeElement, f = el.contains(a) && a.dataset.f; el._h = h; el.innerHTML = h; if (f) { const x = el.querySelector(`[data-f="${f}"]`); if (x) x.focus({ preventScroll: true }); } };
  const btn = (a, t, c = '', x = '') => `<button type="button" class="btn ${c}" data-a="${a}" data-f="${a}" ${x}>${t}</button>`;

  /* ── 위 줄 ── */
  function drawTop() {
    const c = v.cast;
    put(mt, `<p><b><span class="gd">선 ${c.good.length}</span> · <span class="e">악 ${c.evil.length}</span></b>${v.n}명${v.my ? '' : ' · 구경 중'}</p>` + (v.my ? `<button type="button" class="btn pk" data-a="peek" data-f="peek" aria-expanded="${open}">내 역할</button>` : '') + '<button type="button" class="btn pk hb" data-a="hist" data-f="hist">투표 기록</button>' + (ctx.chat ? '<button type="button" class="btn pk" data-a="chat" data-f="chat">채팅</button>' : ''));
  }
  /* ── 진행판: 원정 다섯 칸 + 투표 칸 다섯 ── */
  function drawTrack() {
    const live = !v.over && v.phase !== 'advise' && v.phase !== 'stab', new_ = v.phase === 'quested' ? v.quests.length - 1 : -1;
    put(trk, `<ol class="qs">${v.sizes.map((z, i) => {
      const Q = v.quests[i], now = live && i === v.q && !Q;
      return `<li class="${Q ? (Q.win ? 'win' : 'lose') : now ? 'now' : ''}${i === new_ ? ' new' : ''}" aria-label="${i + 1}번째 원정, ${z}명${v.needs[i] > 1 ? ', 실패 카드 2장부터 실패' : ''}, ${Q ? (Q.win ? '성공' : `실패, 실패 카드 ${Q.fails}장`) : now ? '지금' : '아직'}"><span class="d">${Q ? (Q.win ? I.win : I.lose) : `<b>${z}</b><small>명</small>`}</span><em>${Q ? (Q.win ? (Q.fails ? '성공 · 실패1' : '성공') : `실패 ${Q.fails}장`) : v.needs[i] > 1 ? '2장부터 실패' : `원정 ${i + 1}`}</em></li>`;
    }).join('')}</ol><div class="vt" aria-label="이번 원정 투표 ${Math.min(v.tr + 1, 5)}번째. 다섯 번 부결되면 악의 편 승리"><span>투표</span>${[0, 1, 2, 3, 4].map(i => `<i class="${live && i === v.tr ? 'now' : i < v.tr ? 'was' : ''}${i === 4 ? ' last' : ''}">${i < v.tr ? '✕' : i + 1}</i>`).join('')}<span>${v.tr === 4 && live ? '<b>부결되면 악 승리!</b>' : '5번 부결 = 악 승리'}</span></div>`);
  }
  /* ── 참가자 ── */
  const targets = () => !v.legal ? null : v.legal.k === 'team' || v.legal.k === 'lady' || v.legal.k === 'advise' || v.legal.k === 'stab' ? v.legal.seats : null;
  function say(x, i) { return !x ? '' : x.t === 'trust' ? `믿음: ${nm(x.o)}` : x.t === 'doubt' ? `의심: ${nm(x.o)}` : SAY[x.t]; }
  function drawPlayers() {
    const T = targets(), n = v.n, base = Math.max(0, v.me), team = v.phase === 'team' && v.legal, showVote = v.phase === 'voted', turn = ['team', 'lady', 'claim', 'stab'].includes(v.phase);   // 한 사람만 하는 단계 = 노란 칸
    ps.style.setProperty('--k', n === 7 || n === 8 || n === 10 ? 4 : 3);
    put(ps, v.players.map((p, i) => {
      const a = (90 + (i - base + n) % n * 360 / n) * Math.PI / 180, sel = pick.includes(i), can = !!T && T.includes(i), out = !!T && !can, onT = team ? sel : p.on, tips = v.tips ? v.tips.filter(x => x === i).length : 0;
      const wait = v.pend.includes(i) && ['role', 'vote', 'quest', 'advise'].includes(v.phase), tag = p.role ? ROLE[p.role][0] + (i === v.hit ? ' · 지목' : '') : p.side ? SIDE[p.side] : '';
      const line = tag ? `<span class="sy ${p.side}">${tag}</span>` : tips ? `<span class="sy evil">추천 ${tips}</span>` : showVote ? `<span class="sy">${p.vote ? '찬성' : '반대'}</span>` : p.done ? '<span class="sy ok">✓ 냈어요</span>' : p.say ? `<span class="sy bub">${say(p.say)}</span>` : wait ? '<span class="sy dim">생각 중…</span>' : p.lead && !v.over ? '<span class="sy dim">대장</span>' : '<span class="sy"></span>';
      const lab = [ctx.name(i) + (i === v.me ? ' (나)' : ''), p.lead ? '대장' : '', onT ? '원정대' : '', p.lady ? '호수의 여인' : '', showVote ? (p.vote ? '찬성' : '반대') : '', p.done ? '냈음' : '', tag, p.say ? say(p.say).replace(/&#\d+;/g, '') : '', out ? '고를 수 없음' : ''].filter(Boolean).join(', ');
      return `<li class="p${i === v.me ? ' me' : ''}${onT && !v.over ? ' on' : ''}${sel ? ' sel' : ''}${out ? ' out' : ''}${can ? ' can' : ''}${p.side ? ' ' + p.side : ''}" style="--c:${ctx.color(i)};--x:${Math.cos(a).toFixed(4)};--y:${Math.sin(a).toFixed(4)};--i:${i}"><button type="button" class="x-p${i === v.me ? ' me' : ''}${turn && v.pend.includes(i) ? ' on' : ''}" data-s="${i}" data-f="s${i}" ${T ? `aria-pressed="${sel}"` : 'tabindex="-1"'} aria-disabled="${!can}" aria-label="${esc(lab)}"><span class="hd">${showVote ? `<span class="vo">${p.vote ? I.yes : I.no}</span>` : v.over && p.role ? bust(p.role) : av(i)}${p.lead && !v.over ? I.crown : ''}<span class="bd">${onT && !v.over ? I.shield : ''}${p.lady ? I.lady : ''}</span></span><b class="nm">${nm(i)}</b>${line}</button></li>`;
    }).join(''));
  }
  /* ── 할 일 ── */
  const names = a => a.map(nm).join(', ');
  function drawAct() {
    const L0 = v.legal, P0 = v.phase, last = v.hist[v.hist.length - 1], Q = v.quests[v.quests.length - 1], extra = L0 && ctx.hint && P0 !== 'role' && !rec ? btn('hint', '추천', 'x-hint', asking ? 'disabled' : '') : '';
    const talk = L0 && L0.say ? btn('say', `한마디 ${L0.left}`, '', L0.left ? 'aria-label="한마디 하기"' : 'disabled aria-label="한마디를 다 했어요"') : '';
    const go = (t, off) => `<div class="bt">${talk}${extra}${btn('go', t, 'pri', off || busy ? 'disabled' : '')}</div>`, chat = ctx.chat ? `<div class="bt">${btn('chat', '채팅으로 이야기하기')}</div>` : '';
    const ch = (x, html, lab, off) => `<button type="button" class="ch v${x}" data-o="${x}" data-f="o${x}" aria-pressed="${opt === x}" ${off ? 'aria-disabled="true"' : ''}>${html}<b>${lab}</b></button>`;
    const re = rec && L0, say_ = (h, sub = '') => `<p class="tx"><b>${h}</b>${tip ? `<span class="bad" role="alert">${tip}</span>` : sub || re ? `<span>${re ? '<b class="x-tip">추천</b>' : ''}${sub}</span>` : ''}</p>`;
    let h = '', c = '';
    if (v.over) {
      const why = { quests: '원정이 3번 실패했어요.', votes: '팀이 5번 연달아 부결됐어요.', stab: `암살자가 진짜 멀린, ${obj(v.hit)} 찾아냈어요.`, miss: `암살자가 ${obj(v.hit)} 지목했지만 멀린이 아니었어요.` }[v.why]; c = ' ' + v.win;
      h = say_(`${SIDE[v.win]}이 이겼어요!`, why + (v.why === 'stab' ? '' : ` 멀린은 ${isIt(on(p => p.role === 'merlin')[0])}.`));
    } else if (P0 === 'voted') {
      const y = last.votes.filter(Boolean).length; c = last.ok ? ' good' : ' evil';
      h = say_(`찬성 ${y} · 반대 ${v.n - y} → ${last.ok ? '가결' : '부결'}`, last.ok ? `${names(last.team)} 원정대가 떠나요.` : last.tr === 4 ? '다섯 번 연달아 부결됐어요. 악의 편이 이겨요.' : '다음 사람이 대장이 되어 새 팀을 골라요.');
    } else if (P0 === 'quested') {
      c = Q.win ? ' good' : ' evil';
      h = say_(`${v.quests.length}번째 원정 ${Q.win ? '성공' : '실패'}!`, `성공 ${Q.team.length - Q.fails}장, 실패 ${Q.fails}장. ${Q.win && Q.fails ? '이 원정은 실패가 2장 있어야 실패예요.' : '카드는 섞어서 공개해요.'}`)
        + `<div class="cs rv">${Array.from({ length: Q.team.length }, (_, i) => `<span class="fl" style="--i:${i}"><i>${card(-1)}</i>${card(i < Q.team.length - Q.fails ? 1 : 0)}</span>`).join('')}</div>`;
    } else if (P0 === 'role') h = L0 ? say_(looked ? '다 봤으면 준비를 눌러 주세요' : '역할 카드를 눌러 몰래 확인하세요', '옆 사람에게 안 보이게 가리고 보세요.') + go('준비됐어요', !looked) : say_(v.me < 0 ? '모두 역할을 확인하고 있어요' : '준비 완료! 다른 사람을 기다려요', `${v.pend.length}명 남았어요.`) + chat;
    else if (P0 === 'team') h = L0 ? say_(`내가 대장! 원정대 ${L0.size}명을 골라 주세요`, pick.length ? `고른 사람: ${names(pick)}` : v.needs[v.q] > 1 ? '이번 원정은 실패 카드가 2장 있어야 실패해요.' : '참가자를 눌러요. 나를 골라도 돼요.') + go(pick.length < L0.size ? `${pick.length}/${L0.size}명 골랐어요` : '이 원정대로 투표하기', pick.length !== L0.size) : say_(`${who(v.lead)} 원정대 ${v.sizes[v.q]}명을 골라요`, last && !last.ok && last.q === v.q ? `앞 팀은 부결됐어요. (${v.tr}번째)` : '누구를 보낼지 이야기해 보세요.') + chat;
    else if (P0 === 'vote') {
      const t = `원정대: ${names(v.team)}`;
      h = L0 ? say_('이 팀을 보낼까요?', t + (v.tr === 4 ? ' · 부결되면 악 승리!' : '')) + `<div class="cs">${ch(1, I.yes, '찬성')}${ch(0, I.no, '반대')}</div>` + go(opt === null ? '찬성 · 반대 고르기' : `${opt ? '찬성' : '반대'}에 투표하기`, opt === null) : say_(v.me < 0 ? '모두 비밀 투표를 하고 있어요' : `${v.my.vote ? '찬성' : '반대'}에 투표했어요`, `${t} · ${v.pend.length}명 남음`) + chat;
    } else if (P0 === 'quest') h = L0 ? say_('비밀 원정 카드를 내 주세요', '카드는 섞어서 공개하니 누가 냈는지 몰라요.') + `<div class="cs">${ch(1, card(1), '성공')}${ch(0, card(0), '실패')}</div>` + go(opt === null ? '카드 고르기' : opt === 0 && !L0.vals.includes(0) ? '성공만 낼 수 있어요' : `${opt ? '성공' : '실패'} 카드 내기`, opt === null || !L0.vals.includes(opt)) : say_(v.me >= 0 && v.players[v.me].on ? '카드를 냈어요' : '원정대가 비밀 카드를 내고 있어요', `${names(v.team)} · ${v.pend.length}장 남음`) + chat;
    else if (P0 === 'lady') h = L0 ? say_('호수의 여인: 누구의 편을 볼까요?', pick.length ? `${whos(pick[0])}의 편을 나만 봐요. 토큰은 그 사람에게 가요.` : '참가자를 한 명 눌러요. 이미 가졌던 사람은 안 돼요.') + go(pick.length ? `${nm(pick[0])} 확인하기` : '한 명 골라 주세요', !pick.length) : say_(`${who(v.lady.holder)} 호수의 여인을 써요`, '한 사람의 편을 몰래 볼 수 있어요.') + chat;
    else if (P0 === 'claim') h = L0 ? say_(open ? `${whos(L0.s)}은 ${L0.evil ? '악' : '선'}의 편이에요` : `${whos(L0.s)}의 편을 확인하세요`, '모두에게 뭐라고 말할까요? 거짓말해도 돼요.') + `<div class="cs">${ch('good', '', '선이에요')}${ch('evil', '', '악이에요')}${ch('none', '', '비밀')}</div><div class="bt">${btn('see', open ? '가리기' : '몰래 보기')}${extra}${btn('go', opt ? '이렇게 말하기' : '할 말 고르기', 'pri', !opt || busy ? 'disabled' : '')}</div>` : say_(`${who(v.lady.holder)} 본 것을 말할지 골라요`, '거짓말일 수도 있어요.') + chat;
    else if (P0 === 'advise') h = L0 ? say_('누가 멀린 같나요?', pick.length ? `암살자에게 ${obj(pick[0])} 추천해요.` : rec ? '지금은 ‘모르겠어요’가 좋아요.' : '추천은 악의 편만 봐요.') + `<div class="bt">${btn('pass', '모르겠어요')}${extra}${btn('go', pick.length ? '추천하기' : '한 명 고르기', 'pri', !pick.length || busy ? 'disabled' : '')}</div>` : say_('악의 편이 멀린을 찾고 있어요', v.my && v.my.side === 'good' ? '멀린이 누군지 티 내지 마세요!' : `추천 ${v.pend.length}명 남음`) + chat;
    else if (P0 === 'stab') h = L0 ? say_('멀린이라고 생각하는 사람은?', pick.length ? `${whos(pick[0])}이 멀린이면 역전승이에요. 되돌릴 수 없어요.` : '맞히면 악의 편, 틀리면 선의 편이 이겨요.') + `<div class="bt">${extra}${btn('go', pick.length ? `${nm(pick[0])} 지목하기` : '한 명 골라 주세요', 'dng', !pick.length || busy ? 'disabled' : '')}</div>` : say_(`암살자 ${whos(v.pend[0])}이 멀린을 찾고 있어요`, v.my && v.my.side === 'good' ? '멀린이 누군지 티 내지 마세요!' : '추천을 보고 한 명을 지목해요.') + chat;
    ac.className = 'ac x-act' + c; put(ac, h);
  }
  /* ── 내 역할 카드: 누르는 동안만(또는 톡 눌러 켜고 끄기) 보임 ── */
  function drawRole() {
    const show = !!v.my && (open || v.phase === 'role') && v.phase !== 'claim'; rc.hidden = !show; if (!show) return put(rc, '');
    if (!open) return put(rc, `<button type="button" class="bk" data-a="peek" data-f="card"><span class="cr">${I.shield}</span><b>내 역할 카드</b><span>누르고 있는 동안 보여요.<br>톡 누르면 켜 둘 수 있어요.</span></button>`);
    const m = v.my, R = ROLE[m.role], know = m.know, two = m.role === 'percival' && know.length > 1, cast = s => v.cast[s].reduce((a, r) => (a[r] = (a[r] || 0) + 1, a), {}), list = s => Object.entries(cast(s)).map(([r, c]) => ROLE[r][0] + (c > 1 ? ' ' + c : '')).join(' · ');
    const why = !know.length ? '' : m.role === 'percival' ? R[two ? 2 : 3] : m.role === 'merlin' ? R[v.cast.evil.includes('mordred') ? 2 : 3] : R[2] + (v.cast.evil.includes('oberon') ? ' 오베론은 안 보여요.' : '');
    put(rc, `<button type="button" class="fc ${m.side}" data-a="peek" data-f="card" aria-label="역할 카드 가리기"><span class="hd2">${bust(m.role)}<span><small>${SIDE[m.side]}</small><b>${R[0]}</b><span>${R[1]}</span></span></span>`
      + (know.length ? `<span class="kn"><span class="ks">${know.map(x => `<span>${av(x.s)}${esc(ctx.name(x.s))}</span>`).join('')}</span><span>${why}</span></span>` : m.role === 'servant' || m.role === 'oberon' ? '<span class="kn">처음에 알 수 있는 사람이 없어요.</span>' : '')
      + (m.seen.length ? `<span class="kn">호수의 여인: ${m.seen.map(x => `${nm(x.s)} = ${x.evil ? '악' : '선'}`).join(', ')}</span>` : '') + `<span class="cst"><span>선: ${list('good')}</span><span>악: ${list('evil')}</span></span><em>누르면 가려요</em></button>`);
  }
  /* ── 투표 기록 ── */
  function histHtml() {
    if (!v.hist.length) return '<p class="em">아직 투표가 없어요. 누가 제안하고, 찬성하고, 원정을 갔는지 여기에 쌓여요.</p>' + castHtml();
    const rows = v.hist.map((h, i) => { const Q = h.ok ? v.quests[h.q] : null, first = !i || v.hist[i - 1].q !== h.q; return `<tr class="${first ? 'ft' : ''}"><th scope="row">${h.q + 1}-${h.tr + 1}</th>${h.votes.map((y, s) => `<td class="${h.team.includes(s) ? 'on' : ''}${s === h.lead ? ' ld' : ''}" aria-label="${esc(ctx.name(s))}: ${y ? '찬성' : '반대'}${h.team.includes(s) ? ', 원정대' : ''}${s === h.lead ? ', 대장' : ''}"><span class="${y ? 'y' : 'x'}">${y ? '○' : '✕'}</span></td>`).join('')}<td class="rs ${Q ? (Q.win ? 'gd' : 'e') : ''}">${Q ? (Q.win ? '성공' : '실패') + (Q.fails ? Q.fails : '') : h.ok ? '출발' : '부결'}</td></tr>`; }).join('');
    return `<table class="ht"><thead><tr><th scope="col">투표</th>${v.players.map((_, s) => `<th scope="col" title="${esc(ctx.name(s))}">${av(s)}</th>`).join('')}<th scope="col">결과</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="lg"><span><b class="y">○</b> 찬성</span><span><b class="x">✕</b> 반대</span><span><i class="on"></i> 원정대</span><span><i class="ld"></i> 대장</span><span>실패1 = 실패 카드 1장</span></p><ul class="wh">${v.players.map((_, s) => `<li>${av(s)}<span>${nm(s)}</span></li>`).join('')}</ul>`
      + (v.lady && v.lady.log.length ? `<h3>호수의 여인</h3><ul class="ll">${v.lady.log.map(c => `<li>${c.q + 1}번째 원정 뒤: ${nm(c.by)} → ${nm(c.to)}, ${c.say === 'none' ? '말하지 않음' : `“${c.say === 'good' ? '선' : '악'}의 편”`}</li>`).join('')}</ul>` : '') + castHtml();
  }
  const castHtml = () => `<h3>이번 판의 역할</h3><p class="ct"><b class="gd">선 ${v.cast.good.length}</b> ${v.cast.good.map(r => ROLE[r][0]).join(', ')}<br><b class="e">악 ${v.cast.evil.length}</b> ${v.cast.evil.map(r => ROLE[r][0]).join(', ')}</p>`;

  function draw() { drawTop(); drawTrack(); drawPlayers(); drawAct(); drawRole(); put(hs, `<h3>투표 기록</h3>${histHtml()}`); w.className = 'w ph-' + v.phase + (v.legal ? ' my' : ''); focus(); }

  /* ── 효과: 누르기를 막지 않는 층에서만 ── */
  function word(t, c) { if (ctx.reduced || !fx.animate) return; const d = document.createElement('b'); d.className = c; d.textContent = t; fx.append(d); d.animate([{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'none', offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1000, easing: 'cubic-bezier(.2,0,0,1)' }).finished.then(() => d.remove(), () => d.remove()); }
  function sound() {
    const top = v.ev.reduce((a, e) => Math.max(a, e.n), 0), first = heard < 0; if (first) { heard = top; return; }
    for (const e of v.ev) if (e.n > heard) {
      if (e.k === 'team' || e.k === 'card') ctx.sfx('card'); else if (e.k === 'vote' || e.k === 'say') ctx.sfx('chip');
      else if (e.k === 'voted') { ctx.sfx(e.ok ? 'coin' : 'bad'); word(e.ok ? '가결!' : '부결', e.ok ? 'good' : 'evil'); }
      else if (e.k === 'quested') { ctx.sfx(e.win ? 'win' : 'boom'); if (ctx.haptic) ctx.haptic(e.win ? 'win' : 'warn'); setTimeout(() => v && word(e.win ? '원정 성공!' : '원정 실패!', e.win ? 'good' : 'evil'), ctx.reduced ? 0 : 700); }
      else if (e.k === 'hunt') { ctx.sfx('sword'); word('멀린을 찾아라', 'evil'); } else if (e.k === 'stab') { ctx.sfx('sword'); word(e.ok ? '멀린 암살!' : '빗나갔어요!', e.ok ? 'evil' : 'good'); }
    }
    heard = Math.max(heard, top);
  }

  /* 지금 할 일과 상관없는 곳은 옅게. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷 */
  let lift = '';
  function focus() {
    const f = mine() && v.legal && !v.over && lift !== key(v), dz = (el, off) => el.classList.toggle('dz', !!(f && off));
    const k = f ? v.legal.k : '', T = k === 'vote' || k === 'quest' ? on(p => p.on) : k === 'claim' ? [v.legal.s] : k === 'ready' ? [] : targets();
    [...ps.children].forEach((x, i) => dz(x, i !== v.me && T && !T.includes(i)));
    for (const x of trk.querySelectorAll('.qs>li')) dz(x, !x.matches('.now,.win,.lose'));   // 지난 원정의 결과는 판단거리
    dz(trk.querySelector('.vt'), k !== 'vote' || v.tr < 4); dz(hs, k === 'ready');
  }
  for (const t of ['pointerdown', 'click']) w.addEventListener(t, e => { if (v && e.target.closest('.dz')) { lift = key(v); focus(); } }, true);

  function send(m) { if (busy) return; busy = true; tip = ''; draw(); ctx.send(m).catch(() => {}).then(() => { busy = false; if (v) draw(); }); }
  function peek(x) { open = x; if (x) looked = true; draw(); }
  function talkSheet() {
    const L0 = v.legal; if (!L0 || !L0.say) return; const f = (t, o) => m => { if (close) close(); send({ k: 'say', t, ...(o === undefined ? {} : { o }) }); };
    close = ctx.sheet('한마디', `<div class="g-quest-sheet sayb"><div class="qk">${L0.say.filter(t => SAY[t]).map(t => `<button type="button" class="btn" data-t="${t}">${SAY[t]}</button>`).join('')}</div><h3>누구를 믿나요?</h3><ul>${v.players.map((_, i) => i === v.me ? '' : `<li>${av(i)}<b>${esc(ctx.name(i))}</b><button type="button" class="btn" data-t="trust" data-to="${i}">믿어요</button><button type="button" class="btn" data-t="doubt" data-to="${i}">의심돼요</button></li>`).join('')}</ul></div>`, el => { el.onclick = e => { const b = e.target.closest('[data-t]'); if (b) f(b.dataset.t, b.dataset.to === undefined ? undefined : +b.dataset.to)(); }; });
  }
  function go() {
    const L0 = v.legal; if (!L0 || busy) return; const k = L0.k;
    if (k === 'ready') { if (looked) { open = false; send({ k }); } }
    else if (k === 'team') { if (pick.length === L0.size) send({ k, v: pick.slice() }); }
    else if (k === 'vote' || k === 'claim') { if (opt !== null) { open = false; send({ k, v: opt }); } }
    else if (k === 'quest') { if (L0.vals.includes(opt)) send({ k, v: opt }); }
    else if (pick.length) send({ k, v: pick[0] });
  }
  function click(e) {
    if (!v) return; const b = e.target.closest('button'); if (!b || !root.contains(b)) return; const a = b.dataset.a;
    if (a === 'peek') { if (!e.detail) peek(!open); return; }          // 키보드. 손가락 · 마우스는 down / up 이 처리
    if (a === 'hist') { close = ctx.sheet('투표 기록', `<div class="g-quest-sheet">${histHtml()}</div>`); return; }
    if (a === 'chat') { ctx.chat && ctx.chat(); return; }
    if (!mine()) return; tip = '';
    if (a === 'go') return go(); if (a === 'say') return talkSheet(); if (a === 'pass') return send({ k: 'advise', v: -1 }); if (a === 'see') return peek(!open);
    if (a === 'hint') { asking = true; draw(); const k1 = key(v); ctx.hint().then(m => { if (v && key(v) === k1 && v.legal && m.k === v.legal.k) { if (['team', 'lady', 'advise', 'stab'].includes(m.k)) pick = [].concat(m.v).filter(x => x >= 0); else opt = m.v; rec = true; } }, () => {}).then(() => { asking = false; if (v) draw(); }); return; }
    if (b.dataset.o !== undefined) { rec = false; const x = b.dataset.o; opt = x === '1' || x === '0' ? +x : x; if (v.legal.k === 'quest' && !v.legal.vals.includes(opt)) tip = v.legal.why; return draw(); }
    if (b.dataset.s !== undefined) {
      const s = +b.dataset.s, T = targets(); if (!T) return; rec = false;
      if (!T.includes(s)) tip = v.legal.k === 'lady' ? (s === v.me ? '나 말고 다른 사람을 골라 주세요.' : '호수의 여인을 가졌던 사람은 볼 수 없어요.') : '선의 편에서 골라 주세요.';
      else if (v.legal.k === 'team') { if (pick.includes(s)) pick = pick.filter(x => x !== s); else if (pick.length < v.legal.size) pick = [...pick, s]; else tip = `${v.legal.size}명까지예요. 고른 사람을 눌러 빼 주세요.`; }
      else pick = pick[0] === s ? [] : [s];
      draw();
    }
  }
  /* 역할 보기: 길게 누르면 뗄 때 가리고, 톡 누르면 켜 둠 */
  let was = false;
  const down = e => { if (!v || e.button) return; const b = e.target.closest('[data-a=peek]'); if (!b) return; was = open; downAt = performance.now(); if (!open) peek(true); };
  const up = () => { if (!downAt) return; const long = performance.now() - downAt > 400; downAt = 0; if (v && open && (was || long)) peek(false); };
  const hide = () => { downAt = 0; if (document.hidden && v && open) peek(false); }, menu = e => { if (e.target.closest('[data-a=peek]')) e.preventDefault(); };
  root.addEventListener('click', click); root.addEventListener('pointerdown', down); root.addEventListener('contextmenu', menu); addEventListener('pointerup', up); addEventListener('pointercancel', up); document.addEventListener('visibilitychange', hide);

  return {
    update(nv) {
      v = nv; const k = key(v); if (k !== k0) { if (k0) { open = false; if (close && v.phase !== 'vote') { close(); close = null; } } k0 = k; pick = []; opt = null; tip = ''; rec = false; }
      if (v.legal && targets()) pick = pick.filter(s => targets().includes(s)); draw(); sound();
    },
    destroy() { v = null; if (close) close(); root.removeEventListener('click', click); root.removeEventListener('pointerdown', down); root.removeEventListener('contextmenu', menu); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); document.removeEventListener('visibilitychange', hide); },
  };
}

const rules = () => `<h3>목표</h3><p>모두 비밀 역할을 받아 <b>선의 편</b>과 <b>악의 편</b>으로 나뉘어요. 원정이 세 번 실패하면 악의 편이 바로 이겨요. 세 번 성공하고 마지막 암살까지 피하면 선의 편이 이겨요. 말로 설득하고, 투표로 의심을 드러내는 게임이에요.</p>
<h3>한 번의 원정</h3><ol><li><b>팀 고르기</b> 대장이 정해진 수만큼 원정대를 골라요. 자기를 넣어도, 빼도 돼요.</li><li><b>투표</b> 모두 동시에 찬성이나 반대를 내고 함께 공개해요. 찬성이 절반을 넘어야 떠나요. 동수면 부결이고, 왼쪽 사람이 다음 대장이 돼요.</li><li><b>원정</b> 원정대만 성공이나 실패 카드를 몰래 내요. 섞어서 공개하니 누가 냈는지 몰라요. 선의 편은 성공만 낼 수 있어요. 실패가 한 장이라도 있으면 원정은 실패예요.</li></ol>
<p>한 원정에서 팀이 <b>다섯 번 연달아 부결</b>되면 그 자리에서 악의 편이 이겨요.</p>
<h3>인원표</h3><table><thead><tr><th>인원</th><th>선 / 악</th><th>원정대 (1~5번째)</th></tr></thead><tbody><tr><td>5명</td><td>3 / 2</td><td>2 · 3 · 2 · 3 · 3</td></tr><tr><td>6명</td><td>4 / 2</td><td>2 · 3 · 4 · 3 · 4</td></tr><tr><td>7명</td><td>4 / 3</td><td>2 · 3 · 3 · 4* · 4</td></tr><tr><td>8명</td><td>5 / 3</td><td>3 · 4 · 4 · 5* · 5</td></tr><tr><td>9명</td><td>6 / 3</td><td>3 · 4 · 4 · 5* · 5</td></tr><tr><td>10명</td><td>6 / 4</td><td>3 · 4 · 4 · 5* · 5</td></tr></tbody></table><p>* 7명부터 네 번째 원정은 실패 카드가 2장 있어야 실패해요.</p>
<h3>마지막 반전: 암살</h3><p>원정이 세 번 성공하면 악의 편이 모습을 드러내고 의논해요. 암살자가 멀린을 정확히 지목하면 악의 편이 역전해요. 그래서 멀린은 아는 것을 티 내면 안 돼요.</p>
<h3>역할</h3><ul><li><b>멀린</b> (선) 악의 편을 알아요. 모드레드만 못 봐요.</li><li><b>퍼시벌</b> (선) 멀린을 알아요. 모르가나가 있으면 둘 중 누가 멀린인지 몰라요.</li><li><b>충신</b> (선) 특별한 힘이 없어요.</li><li><b>암살자</b> (악) 마지막에 멀린을 지목해요.</li><li><b>모르가나</b> (악) 퍼시벌에게 멀린처럼 보여요.</li><li><b>모드레드</b> (악) 멀린에게 안 보여요.</li><li><b>오베론</b> (악) 다른 악의 편과 서로 몰라요. 멀린에게는 보여요.</li><li><b>하수인</b> (악) 특별한 힘이 없어요.</li></ul>
<h3>추천 구성</h3><p>선의 편은 언제나 멀린과 퍼시벌, 나머지는 충신이에요. 악의 편은 5 · 6명 암살자와 모르가나, 7명은 오베론, 8명은 하수인, 9명은 모드레드, 10명은 모드레드와 오베론이 더 들어가요.</p>
<h3>호수의 여인 (고르기 규칙, 7명부터)</h3><p>첫 대장의 오른쪽 사람이 토큰을 갖고 시작해요. 두 번째, 세 번째, 네 번째 원정이 끝날 때마다 가진 사람이 한 명의 편을 몰래 보고, 본 것을 말해도 숨겨도 거짓말해도 돼요. 토큰은 그 사람에게 가고, 가졌던 사람은 다시 볼 수 없어요.</p>
<h3>화면</h3><ul><li>내 차례에는 지금 볼 곳만 또렷하고 나머지는 옅어요. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷해져요.</li><li><b>내 역할</b>은 누르고 있는 동안만 보여요. 톡 누르면 켜 두고, 다시 누르면 가려요.</li><li><b>투표 기록</b>에서 누가 제안하고 찬성하고 원정을 갔는지 한눈에 봐요.</li><li>투표하기 전에 <b>한마디</b>로 의견을 내고, 긴 이야기는 <b>채팅</b>으로 해요.</li></ul>`;

export default { fit: true, mount, rules };
