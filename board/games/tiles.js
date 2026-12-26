/* 타일 공방 — 게임 화면. 규칙 판정은 서버가 하고, 여기서는 view 를 그리고 고른 것을 보냄 (형식: board_rt/규격.txt) */
const NM = ['물결', '햇살', '석류', '잎새', '달빛'], PEN = [1, 1, 2, 2, 2, 3, 3], MARK = 5, FLOOR = 5, MID = -1, R5 = [0, 1, 2, 3, 4];
const penalty = k => PEN.slice(0, k).reduce((a, b) => a + b, 0), sum = a => a.reduce((x, y) => x + y, 0), colOf = (r, c) => (r + c) % 5;

/* ── 그림: 타일 다섯. 100×100 칸, 색만이 아니라 무늬도 모두 다름. <use> 로 불러 씀 ── */
const P = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`, ln = (d, s, w) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, O = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${e}/>`;
const turn = (n, s, a0 = 0) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${a0 + i * 360 / n} 50 50)">${s}</g>`).join('');
const scale = (x, y) => O(x, y, 25, '#17506F', ' stroke="#D9F0F4" stroke-width="5"') + O(x, y, 13, 'none', ' stroke="#7FC4D6" stroke-width="5"');
const ART = [
  ['#17506F', [[0, 22], [50, 22], [100, 22], [25, 48], [75, 48], [0, 74], [50, 74], [100, 74], [25, 100], [75, 100]].map(a => scale(...a)).join('')],
  ['#F3B62F', turn(4, P('M4 4H30L4 30Z', '#C9611B')) + turn(8, P('M50 8L58 33H42Z', '#8A3B0E')) + O(50, 50, 20, '#8A3B0E') + O(50, 50, 13, '#FFF2C4') + O(50, 50, 5, '#C9611B')],
  ['#A81F3D', turn(4, P('M50 50C30 40 30 16 50 7C70 16 70 40 50 50Z', '#FFE3DC') + P('M50 41C42 35 42 23 50 17C58 23 58 35 50 41Z', '#A81F3D')) + turn(4, O(15, 15, 7.5, '#F7A79B')) + O(50, 50, 8, '#F3B62F')],
  ['#6DB585', turn(4, P('M46 46C16 48 8 32 8 8C32 8 48 16 46 46Z', '#0F4A36') + ln('M15 15L38 38', '#C9F0D3', 5)) + P('M50 36L64 50L50 64L36 50Z', '#F4FBEF')],
  ['#F6EEDD', turn(4, P('M4 4H34A30 30 0 0 1 4 34Z', '#6A4C93') + P('M4 4H18A14 14 0 0 1 4 18Z', '#F6EEDD')) + P('M60 22A30 30 0 1 0 78 62A25 25 0 0 1 60 22Z', '#4B3272') + P('M69 33l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z', '#B98A2A')],
];
const SPRITE = '<svg width="0" height="0" class="ti-sp" aria-hidden="true"><defs><clipPath id="ti-k"><rect x="3" y="3" width="94" height="94" rx="13"/></clipPath>'
  + ART.map(([bg, a], i) => `<g id="ti-${i}"><g clip-path="url(#ti-k)"><path d="M0 0H100V100H0Z" fill="${bg}"/>${a}<path d="M0 0H100V9H0Z" fill="#fff" opacity=".45"/><path d="M0 92H100V100H0Z" fill="#000" opacity=".28"/></g><rect x="3" y="3" width="94" height="94" rx="13" fill="none" stroke="#1C2226" stroke-opacity=".55" stroke-width="3.5"/></g>`).join('')
  + `<g id="ti-5"><rect x="3" y="3" width="94" height="94" rx="47" fill="#20303A" stroke="#F3B62F" stroke-width="7"/><text x="50" y="69" text-anchor="middle" font-size="54" font-weight="800" fill="#FFF2C4">1</text></g></defs></svg>`;
const T = (c, k = '') => `<svg class="t${k ? ' ' + k : ''}" viewBox="0 0 100 100" aria-hidden="true"><use href="#ti-${c}"/></svg>`;
const ARROW = '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 7l5 5-5 5"/></svg>';

/** 판 하나를 그림 한 장으로 (남의 판 · 크게 보기). 왼쪽 줄 · 오른쪽 벽, mark = 방금 놓은 줄 */
function mini(p, free, mark = -1, floor = false) {
  let s = ''; const u = (c, x, y, o) => `<use href="#ti-${c}" transform="translate(${x} ${y})"${o ? ` opacity="${o}"` : ''}/>`, box = (x, y, k) => `<rect class="${k}" x="${x + 4}" y="${y + 4}" width="92" height="92" rx="12"/>`;
  if (mark >= 0 && (mark < 5 || floor)) s += `<rect class="mk" x="${mark < 5 ? (4 - mark) * 100 - 8 : -8}" y="${mark < 5 ? mark * 100 - 6 : 522}" width="${mark < 5 ? (mark + 1) * 100 + 16 : 716}" height="112" rx="18"/>`;
  for (const r of R5) for (const i of R5) {
    if (i <= r) { const x = (4 - i) * 100; s += box(x, r * 100, 'so') + (i < p.line[r].n ? u(p.line[r].c, x, r * 100) : ''); }
    const c = p.wall[r * 5 + i], x = 560 + i * 100, y = r * 100; s += c >= 0 ? u(c, x, y) : box(x, y, 'so') + (free ? '' : u((i - r + 5) % 5, x, y, .2));
  }
  if (floor) PEN.forEach((x, i) => { s += box(i * 100, 530, 'so') + (i < p.floor.length ? u(p.floor[i], i * 100, 530) : `<text class="fp" x="${i * 100 + 50}" y="596">-${x}</text>`); });
  return `<svg class="mini" viewBox="-14 -14 1088 ${floor ? 662 : 528}" aria-hidden="true">${s}</svg>`;
}

/** 큰 화면의 접시 자리: 납작한 타원 둘레를 같은 간격으로 나눔 (맨 위에서 시계 방향, %) */
const RING = {};
function ring(n) {
  if (RING[n]) return RING[n];
  const k = n === 9 ? 3.8 : 2.4, N = 720, pt = i => { const a = i * 2 * Math.PI / N - Math.PI / 2; return [Math.cos(a), Math.sin(a)]; }, len = [0];
  for (let i = 1; i <= N; i++) { const a = pt(i - 1), b = pt(i); len.push(len[i - 1] + Math.hypot((a[0] - b[0]) * k, a[1] - b[1])); }
  return RING[n] = Array.from({ length: n }, (_, j) => pt(len.findIndex(x => x >= len[N] * j / n)).map(x => (50 + 50 * x).toFixed(1)));
}

/** 같은 내용이면 건드리지 않고, 바꿀 때는 초점을 지킴 */
function put(el, h) {
  if (el._h === h) return false;
  const f = el.contains(document.activeElement) && document.activeElement.dataset.id; el._h = h; el.innerHTML = h;
  if (f) { const x = el.querySelector(`[data-id="${f}"]:not(:disabled)`); if (x) x.focus({ preventScroll: true }); }
  return true;
}

function mount(root, ctx) {
  root.innerHTML = SPRITE + '<div class="w"><div class="os"></div><div class="tb"><div class="fs"></div><div class="ctr"></div></div><div class="ac x-act"></div><div class="me"></div><div class="lg"></div></div><div class="fl" aria-hidden="true"></div>';
  const $ = q => root.querySelector(q), W = $('.w'), OS = $('.os'), TB = $('.tb'), FS = $('.fs'), MI = $('.ctr'), AC = $('.ac'), ME = $('.me'), LG = $('.lg'), FL = $('.fl');
  let v = null, room = null, sel = null, row = -1, rowAt = 0, spot = -1, note = '', flying = false, asking = false, evN = -1, big = null, dead = false;
  let sh = { id: '', i: 9, tm: 0 };                   // 라운드 정리 보여 주기: i 줄까지 놓음(0~4), 5 바닥, 6 끝
  const nm = i => ctx.esc(ctx.name(i)), base = () => v.me >= 0 ? v.me : 0, mine = () => !!v && v.pend.includes(v.me), L = () => mine() ? v.legal : null;
  const say = t => ctx.esc(t).replace(/\{p(\d+)\}/g, (_, i) => nm(+i)), busy = () => flying || !v;

  /* ── 보이는 판: 정리하는 동안에는 아직 안 옮긴 타일을 줄에 남겨 둠 ── */
  function shown(s) {
    const p = v.players[s], w = v.show && v.show[s]; if (!w) return { ...p, fresh: -1, got: 0 };
    const q = { score: w.from, wall: p.wall.slice(), line: p.line.slice(), floor: sh.i > 5 ? [] : w.floor, rows: p.rows, fresh: -1, got: 0, pen: 0 };
    for (const x of w.steps) { if (w.live || x.r <= sh.i) { q.score += x.pts; if (x.r === sh.i && !w.live) { q.fresh = x.r * 5 + x.col; q.got = x.pts; q.step = x; } } else { q.wall[x.r * 5 + x.col] = -1; q.line[x.r] = { c: x.c, n: x.r + 1 }; } }
    for (const x of w.fail) if (x.r > sh.i) q.line[x.r] = { c: x.c, n: x.r + 1 };
    if (sh.i >= 5) { q.score = w.to; if (sh.i === 5) q.pen = w.pen; }
    return q;
  }
  function stepShow() {
    clearTimeout(sh.tm); if (dead || !v || !v.show) return;
    if (sh.i >= 6) return;
    let i = sh.i + 1; while (i < 5 && !v.show.some(w => !w.live && w.steps.some(x => x.r === i))) i++;
    if (i === 5 && !v.show.some(w => w.pen)) i = 6;
    sh.i = i; paint();
    const me = v.show[base()]; if (i < 5 && me.steps.some(x => x.r === i)) ctx.sfx('chip'); else if (i === 5 && me.pen) ctx.sfx('bad'); else if (i === 6) ctx.sfx('coin');
    if (i < 6) sh.tm = setTimeout(stepShow, i === 5 ? 1100 : 800);
  }
  const skip = () => { if (v && v.show && sh.i < 6) { clearTimeout(sh.tm); sh.i = 6; paint(); } };

  /* ── 고른 것에서 나오는 값 ── */
  const inSrc = (f, c) => f === MID ? v.mid[c] : v.fac[f].filter(x => x === c).length;
  const pick = () => sel && L() && v.legal.k === 'take' ? v.legal.takes.find(t => t.f === sel.f && t.c === sel.c) : null;
  /** 타일 t 를 r 줄에 놓으면: 들어가는 장수, 바닥 장수(시작 표시 포함), 감점, 완성 여부 */
  function plan(t, r) {
    const x = r < 5 ? v.legal.rows[t.c][r] : { cap: 0, pts: 0 }; if (x.why) return { why: x.why };
    const f0 = v.players[v.me].floor.length, inn = Math.min(t.k, x.cap), over = t.k - inn;
    return { inn, over, pen: penalty(f0 + over + (t.mk ? 1 : 0)) - penalty(f0), full: r < 5 && inn === x.cap, pts: x.pts, none: x.none, left: x.cap - inn };
  }

  /* ── 접시와 가운데 ── */
  function drawTable() {
    const can = L() && v.legal.k === 'take' && !busy(), n = v.fac.length, first = n === 9 ? 5 : n === 7 ? 4 : 5, last = v.last;
    TB.style.setProperty('--n', n); TB.style.setProperty('--fc', first); TB.style.setProperty('--fr', n > 5 ? 2 : 1); TB.style.setProperty('--f3', Math.ceil(n / 3));
    put(FS, v.fac.map((f, i) => {
      const [x, y] = ring(n)[i], seen = {}, here = sel && sel.f === i, was = last && last.f === i && !f.length;
      const pos = `--x:${x};--y:${y}`;
      const its = f.map(c => { const k = inSrc(i, c), on = here && sel.c === c, dup = seen[c]; seen[c] = 1; return can ? `<button type="button" data-a="src" data-f="${i}" data-c="${c}"${dup ? ' tabindex="-1" aria-hidden="true"' : ` data-id="s${i}.${c}" aria-pressed="${!!on}" aria-label="접시 ${i + 1}, ${NM[c]} ${k}장"`} class="${on ? 'on' : here ? 'dim' : ''}">${T(c)}</button>` : `<span>${T(c)}</span>`; }).join('');
      return `<div class="f${f.length ? '' : ' no'}${was ? ' was' : ''}" style="${pos}${was ? `;--c:${ctx.color(last.s)}` : ''}" data-plate="${i}">${its}</div>`;
    }).join(''));
    const here = sel && sel.f === MID, mt = !sum(v.mid);
    put(MI, `<span class="mkr${v.mk ? '' : ' no'}">${v.mk ? T(MARK) + '<i class="vh">가운데에서 처음 가져가면 시작 표시도 받아요</i>' : v.next >= 0 ? `<i class="nx" style="--c:${ctx.color(v.next)}">다음 선</i>` : ''}</span>` + R5.map(c => { const k = v.mid[c], on = here && sel.c === c, h = `${T(c)}<b>${k}</b>`; return !k ? `<span class="m no">${T(c)}</span>` : can ? `<button type="button" class="m${on ? ' on' : here ? ' dim' : ''}" data-a="src" data-f="-1" data-c="${c}" data-id="s-1.${c}" aria-pressed="${!!on}" aria-label="가운데, ${NM[c]} ${k}장${v.mk ? ', 시작 표시도 함께' : ''}">${h}</button>` : `<span class="m">${h}</span>`; }).join(''));
    MI.classList.toggle('mt', mt);
  }

  /* ── 다른 사람 판 ── */
  function drawOthers() {
    const b = base(), a = Array.from({ length: v.n - 1 }, (_, i) => (b + 1 + i) % v.n); OS.dataset.n = a.length;
    put(OS, a.map((s, i) => {
      const q = shown(s), t = v.turn === s, m = v.last && v.last.s === s && v.phase === 'draft' ? v.last.r : -1, bn = v.bonus && v.phase === 'bonus' ? v.bonus[s].pts : 0, pen = q.floor.length ? penalty(q.floor.length) : 0;
      const d = q.got ? `<em class="up">+${q.got}</em>` : q.pen ? `<em class="dn">-${q.pen}</em>` : bn ? `<em class="up">+${bn}</em>` : pen ? `<em class="dn" title="바닥 감점"><u>바닥 </u>-${pen}</em>` : '';
      return `<button type="button" class="o x-p p${i}${t ? ' turn' : ''}" style="--c:${ctx.color(s)}" data-a="big" data-s="${s}" data-id="o${s}" aria-label="${nm(s)}님 판 크게 보기, ${q.score}점${pen ? ', 바닥 감점 ' + pen : ''}"><span class="h">${v.first === s && v.phase === 'draft' ? '<i class="fst" title="이번 라운드 시작">1</i>' : ''}<b>${nm(s)}</b><strong>${q.score}</strong></span>${mini(q, v.free, m)}${d}</button>`;
    }).join(''));
  }

  /* ── 내 판 (구경 중이면 첫 자리) ── */
  function drawMe() {
    const s = base(), q = shown(s), t = pick(), wl = L() && v.legal.k === 'wall' ? v.legal : null, bn = v.bonus && v.phase !== 'draft' ? v.bonus[s].items : [], lr = !t && v.last && v.last.s === s && v.phase === 'draft' ? v.last.r : -1;
    let h = '';
    const bw = (r, i) => bn.some(x => (x.k === 'row' && x.i === r) || (x.k === 'col' && x.i === i) || (x.k === 'set' && q.wall[r * 5 + i] === x.i));
    for (const r of R5) {
      const l = q.line[r], pl = t ? plan(t, r) : null, on = row === r, cells = []; let lab = `${r + 1}번째 줄, ${l.n ? `${NM[l.c]} ${l.n}/${r + 1}장` : `빈 칸 ${r + 1}개`}`;
      for (let i = 4; i >= 0; i--) { if (i > r) { cells.push('<i class="c off"></i>'); continue; } const has = i < l.n, gh = !has && pl && !pl.why && i < l.n + pl.inn; cells.push(`<i class="c${has || gh ? '' : ' em'}${gh ? ' gh' : ''}">${has ? T(l.c) : gh ? T(t.c) : ''}</i>`); }
      let gap = ARROW;
      if (pl && !pl.why) { gap = `${pl.full && !pl.none ? `<b class="up">+${pl.pts}</b>` : ''}${pl.over ? `<b class="dn">↓${pl.over}</b>` : ''}` || `<b>${l.n + pl.inn}/${r + 1}</b>`; lab += `. 놓으면 ${text(t, r)}`; } else if (pl) { gap = '<b class="x">×</b>'; lab += '. ' + pl.why; }
      const wall = R5.map(i => {
        const c = q.wall[r * 5 + i], fresh = q.fresh === r * 5 + i, own = (i - r + 5) % 5, o = wl && wl.r === r && wl.cols.find(x => x.c === i), tgt = pl && !pl.why && pl.full && !v.free && colOf(r, t.c) === i;
        const st = q.step, lk = st && c >= 0 && !fresh && q.got > 1 && ((st.h > 1 && r === st.r && span(q.wall, r, st.col, i)) || (st.v > 1 && i === st.col && spanV(q.wall, i, st.r, r)));
        if (o) return `<button type="button" class="c ch${spot === i ? ' on' : ''}" data-a="spot" data-c="${i}" data-id="w${i}" aria-pressed="${spot === i}" aria-label="${i + 1}번째 칸, +${o.pts}점">${spot === i ? T(wl.c) : `<b>+${o.pts}</b>`}</button>`;
        return `<i class="c${c >= 0 ? '' : ' em'}${fresh ? ' in' : ''}${lk ? ' lk' : ''}${tgt ? ' tg' : ''}${c >= 0 && bw(r, i) ? ' bw' : ''}"${fresh ? ` style="--k:${i}"` : ''}>${c >= 0 ? T(c) : v.free ? '' : T(own, 'pr')}${fresh ? `<b class="pop">+${q.got}</b>` : ''}</i>`;
      }).join('');
      const inner = `<span class="ls">${cells.join('')}</span><span class="gp">${gap}</span>`, cls = `r${on ? ' on' : ''}${pl ? pl.why ? ' cant' : ' can' : ''}${lr === r ? ' last' : ''}${wl && wl.r === r ? ' ask' : ''}`;
      h += `<div class="${cls}">${t ? `<button type="button" class="hit" data-a="row" data-r="${r}" data-id="r${r}" aria-pressed="${on}" aria-label="${lab}"></button>` : `<span class="vh">${lab}</span>`}${inner}<span class="wl">${wall}</span></div>`;
    }
    const pf = t ? plan(t, row >= 0 ? row : FLOOR) : null, add = pf && !pf.why && row >= 0 ? pf.over : 0, mk = t && t.mk && row >= 0 ? 1 : 0;
    const cs = PEN.map((x, i) => { const c = q.floor[i], k = i - q.floor.length, gh = k >= 0 && k < add + mk; return `<i class="c${c == null && !gh ? ' em' : ''}${gh ? ' gh' : ''}${c != null && q.pen ? ' hit2' : ''}">${c != null ? T(c) : gh ? T(k < mk ? MARK : t.c) : `<b>-${x}</b>`}</i>`; }).join('');
    h += `<div class="r fr${row === FLOOR ? ' on' : ''}${t ? ' can' : ''}${lr === FLOOR ? ' last' : ''}">${t ? `<button type="button" class="hit" data-a="row" data-r="5" data-id="r5" aria-pressed="${row === FLOOR}" aria-label="바닥줄. 놓으면 ${text(t, FLOOR)}"></button>` : `<span class="vh">바닥줄 ${q.floor.length}장, 감점 ${penalty(q.floor.length)}</span>`}<span class="fc">${cs}</span><span class="sc" style="--c:${ctx.color(s)}"><small>${v.me >= 0 ? '내 점수' : nm(s)}</small><b>${q.score}</b>${q.pen ? `<em class="dn">-${q.pen}</em>` : ''}</span></div>`;
    put(ME, `<div class="bd">${h}</div>`);
  }
  const span = (w, r, a, b) => { for (let i = Math.min(a, b); i <= Math.max(a, b); i++) if (w[r * 5 + i] < 0) return false; return true; };
  const spanV = (w, c, a, b) => { for (let i = Math.min(a, b); i <= Math.max(a, b); i++) if (w[i * 5 + c] < 0) return false; return true; };

  /** 놓으면 어떻게 되는지 한 줄 */
  function text(t, r) {
    const x = plan(t, r); if (x.why) return x.why;
    const a = r === FLOOR ? '모두 바닥으로' : x.full ? (x.none ? '줄은 차지만 벽에 놓을 칸이 없어요' : `줄 완성, 라운드 끝에 ${v.free ? '최대 ' : ''}+${x.pts}점`) : `${x.left}칸 남아요`;
    return a + (x.over && r !== FLOOR ? ` · 바닥 ${x.over}장` : '') + (t.mk ? ' · 시작 표시' : '') + (x.pen ? ` · 감점 -${x.pen}` : '');
  }
  const lastText = () => { const l = v.last; if (!l) return ''; return `${l.s === v.me ? '나' : nm(l.s) + '님'}: ${l.f === MID ? '가운데' : '접시'}에서 ${NM[l.c]} ${l.k}장 → ${l.r === FLOOR ? '바닥' : l.r + 1 + '번째 줄'}${l.over && l.r !== FLOOR ? ` (바닥 ${l.over}장)` : ''}`; };

  /* ── 할 일과 확인 단추 ── */
  function drawAct() {
    const l = L(), t = pick(); let h, b = '';
    if (l && l.k === 'take') {
      if (!t) { h = `<p><b>${note ? ctx.esc(note) : '접시나 가운데에서 타일을 골라 주세요'}</b><span>${lastText() || `${v.round}라운드 · 주머니 ${v.bag}장`}</span></p>`; if (ctx.hint) b = `<button type="button" class="btn x-hint" data-a="hint" data-id="hint"${asking || flying ? ' disabled' : ''}>추천</button>`; } else {
        const cs = R5.filter(c => inSrc(sel.f, c));
        h = `<p><b>${note ? ctx.esc(note) : row < 0 ? `${NM[t.c]} ${t.k}장을 놓을 줄을 골라 주세요` : `${row === FLOOR ? '바닥줄' : row + 1 + '번째 줄'}: ${text(t, row)}`}</b></p><div class="cs">${cs.map(c => `<button type="button" class="cp${c === sel.c ? ' on' : ''}" data-a="src" data-f="${sel.f}" data-c="${c}" data-id="c${c}" aria-pressed="${c === sel.c}" aria-label="${NM[c]} ${inSrc(sel.f, c)}장">${T(c)}<b>${inSrc(sel.f, c)}</b></button>`).join('')}</div>`;
        b = `<button type="button" class="btn pri" data-a="go" data-id="go"${row < 0 || flying ? ' disabled' : ''}>${row < 0 ? '놓기' : row === FLOOR ? '바닥에 두기' : '놓기'}</button>`;
      }
    } else if (l) {
      const o = l.cols.find(x => x.c === spot);
      h = `<p><b>${note ? ctx.esc(note) : `${l.r + 1}번째 줄 ${NM[l.c]} 타일, 벽 어디에 놓을까요?`}</b><span>${o ? `${spot + 1}번째 칸 · +${o.pts}점` : '적힌 수가 얻는 점수예요'}</span></p>`;
      b = !o && ctx.hint ? `<button type="button" class="btn x-hint" data-a="hint" data-id="hint"${asking || flying ? ' disabled' : ''}>추천</button>` : `<button type="button" class="btn pri" data-a="go" data-id="go"${!o || flying ? ' disabled' : ''}>놓기</button>`;
    } else if (v.show) {
      const s = base(), w = v.show[s], g = sum(w.steps.map(x => x.pts)), d = sh.i >= 6;
      h = `<p><b>${d ? `${v.round}라운드: ${w.from}점 → ${w.to}점` : sh.i === 5 ? '바닥줄 감점을 빼요' : '가득 찬 줄의 타일을 벽으로 옮겨요'}</b><span>${d ? `벽 +${g}${w.pen ? ` · 바닥 -${w.pen}` : ' · 감점 없음'}${w.fail.length ? ' · 놓을 칸이 없던 줄은 바닥으로' : ''}` : '판을 누르면 바로 끝까지 보여요'}</span></p>`;
    } else if (v.bonus) {
      const x = v.bonus[base()], c = k => x.items.filter(y => y.k === k).length;
      h = `<p><b>${v.over ? '게임이 끝났어요' : '마무리 보너스'}: +${x.pts}점 (${x.from}점 → ${x.from + x.pts}점)</b><span>가로줄 ${c('row')}×2 · 세로줄 ${c('col')}×7 · 같은 무늬 ${c('set')}×10</span></p>`;
    } else h = `<p><b>${v.phase === 'wall' ? '다른 사람이 벽에 놓을 칸을 고르고 있어요' : v.turn >= 0 ? `${nm(v.turn)}님이 타일을 고르고 있어요` : ''}</b><span>${lastText() || `${v.round}라운드 · 주머니 ${v.bag}장`}</span></p>`;
    put(AC, h + b); AC.classList.toggle('my', !!l); AC.classList.toggle('pk', !!t);
  }
  function drawLog() {
    put(LG, `<h3>${v.round}라운드</h3><p class="bg">주머니 <b>${v.bag}</b>장 · 뚜껑 <b>${sum(v.lid)}</b>장</p><ol>${v.log.slice(-7).reverse().map(x => `<li>${say(x.t)}</li>`).join('')}</ol>`);
  }

  function paint() {
    if (!v || dead) return;
    W.className = `w n${v.n}${mine() ? ' my' : ''}${ctx.reduced ? ' still' : ''}`; drawTable(); drawOthers(); drawMe(); drawAct(); drawLog(); focus();
  }

  /* ── 옮기는 모습: 가져간 타일은 놓은 사람에게, 나머지는 가운데로 ── */
  function fly(e) {
    if (ctx.reduced || !FL.animate) return;
    const b = root.getBoundingClientRect(), at = x => { const r = x.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; };
    const src = e.f === MID ? MI : FS.children[e.f], to = e.s === base() ? ME.querySelectorAll('.r')[e.r] : OS.querySelector(`[data-s="${e.s}"]`); if (!src || !to) return;
    const go = (c, a, z, d) => { const x = document.createElement('div'); x.innerHTML = T(c); FL.appendChild(x); const m = p => `translate(${p[0] - 14}px,${p[1] - 14}px)`; x.animate([{ transform: m(a) }, { transform: m(z), opacity: 1, offset: .9 }, { transform: m(z), opacity: 0 }], { duration: 300, delay: d, easing: 'cubic-bezier(.2,0,0,1)', fill: 'both' }).onfinish = () => x.remove(); };
    const a = at(src), z = at(to); for (let i = 0; i < e.k; i++) go(e.c, [a[0] + (i % 2) * 14 - 7, a[1] + (i >> 1) * 14 - 7], z, i * 40);
    if (e.f !== MID) (e.rest || []).forEach((c, i) => go(c, a, at(MI.children[c + 1]), 60 + i * 40));
  }

  const step = () => [v.phase, v.round, v.picks, v.legal && v.legal.r].join();
  function reset() { sel = null; row = -1; spot = -1; note = ''; }
  /* 지금 할 일과 상관없는 곳은 옅게. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷 */
  let lift = '';
  function focus() {
    const f = mine() && v.legal && !v.over && lift !== step(), dz = (el, off) => el.classList.toggle('dz', !!(f && off));
    const t = pick(), wall = f && v.legal.k === 'wall';
    for (const x of [...OS.children, LG]) dz(x, true);
    for (const x of [...FS.children, ...MI.children]) dz(x, wall || (t && !x.matches('.on') && !x.querySelector('.on')));
  }
  for (const t of ['pointerdown', 'click']) W.addEventListener(t, e => { if (!dead && v && e.target.closest('.dz')) { lift = step(); focus(); } }, true);

  function send(m) {
    if (busy() || !mine()) return; flying = true; note = ''; paint();
    ctx.send(m).then(() => { if (ctx.haptic) ctx.haptic('tap'); }, () => {}).then(() => { flying = false; if (!dead) paint(); });
  }
  function go() {
    const l = L(); if (!l || busy()) return;
    if (l.k === 'wall') { if (spot >= 0) send({ k: 'wall', r: l.r, c: spot }); return; }
    const t = pick(); if (t && row >= 0 && !plan(t, row).why) send({ k: 'take', f: t.f, c: t.c, r: row });
  }
  function hint() {
    if (!ctx.hint || asking || busy()) return; const key = () => v.round + '.' + v.picks + '.' + (L() ? L().k + (L().r ?? '') : ''), k = key(); asking = true; paint();
    ctx.hint().then(m => { if (!v || !mine() || k !== key()) return; if (m.k === 'wall') { spot = m.c; rowAt = performance.now(); note = ''; } else if (m.k === 'take') { sel = { f: m.f, c: m.c }; row = m.r; rowAt = performance.now(); note = ''; } }, () => {}).then(() => { asking = false; paint(); });
  }
  function bigBoard(s) {
    const q = shown(s), p = penalty(q.floor.length);
    big = ctx.sheet(ctx.name(s) + '님 판', `<div class="g-tiles-sheet"><p class="sm"><b>${q.score}점</b> · 완성한 가로줄 ${q.rows}개 · 바닥 감점 ${p ? '-' + p : '없음'}</p>${mini(q, v.free, -1, true)}<p class="cap">왼쪽은 모으는 줄, 오른쪽은 벽, 아래는 바닥줄이에요. 주머니 ${v.bag}장 · 뚜껑 ${sum(v.lid)}장</p></div>`);
  }

  root.onclick = e => {
    let b = e.target.closest('[data-a]'); if (!v) return;
    const pl = !b && e.target.closest('.f'), near = pl && [...pl.querySelectorAll('button')].map(x => { const r = x.getBoundingClientRect(); return [Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY), x]; }).sort((x, y) => x[0] - y[0])[0];
    if (near) b = near[1];                             // 작은 접시: 타일 사이나 접시 가장자리를 눌러도 가까운 타일
    if (!b) { if (e.target.closest('.me,.tb,.ac')) skip(); return; }
    const d = b.dataset;
    if (d.a === 'big') return bigBoard(+d.s);
    if (busy()) return;
    if (d.a === 'src') {
      const f = +d.f, c = +d.c; if (sel && sel.f === f && sel.c === c && !b.classList.contains('cp')) { reset(); } else { if (!sel || sel.f !== f || sel.c !== c) { row = -1; } sel = { f, c }; note = ''; ctx.sfx('tick'); }
      return paint();
    }
    if (d.a === 'row') {
      const r = +d.r, t = pick(); if (!t) return; const x = plan(t, r);
      if (x.why) { note = x.why; row = -1; return paint(); }
      if (row === r) { if (performance.now() - rowAt > 350) go(); return; }
      row = r; rowAt = performance.now(); note = ''; ctx.sfx('tick'); return paint();
    }
    if (d.a === 'spot') { const c = +d.c; if (spot === c) { if (performance.now() - rowAt > 350) go(); return; } spot = c; rowAt = performance.now(); note = ''; return paint(); }
    if (d.a === 'go') return go();
    if (d.a === 'hint') return hint();
  };
  const esc = e => { if (e.key === 'Escape' && sel && !document.querySelector('dialog[open]')) { reset(); paint(); } };
  addEventListener('keydown', esc);

  return {
    update(nv, rm) {
      const old = v; v = nv; room = rm;
      const k = v.phase + v.round + '.' + v.picks + (v.legal && v.legal.k === 'wall' ? '.' + v.legal.r : ''), was = old && old.phase + old.round + '.' + old.picks + (old.legal && old.legal.k === 'wall' ? '.' + old.legal.r : '');
      if (k !== was) { reset(); if (big && v.phase !== 'draft') { big(); big = null; } }
      const id = v.show ? 's' + v.round : '';
      if (id !== sh.id) { clearTimeout(sh.tm); sh = { id, i: id && !ctx.reduced ? -1 : 6, tm: 0 }; if (id && !ctx.reduced) sh.tm = setTimeout(stepShow, 500); }
      paint();
      const top = v.ev.length ? v.ev[v.ev.length - 1].n : evN, e = old && top > evN ? v.ev.find(x => x.k === 'take') : null; evN = top;
      if (e) { const f = old.fac[e.f]; fly({ ...e, rest: f ? f.filter(c => c !== e.c) : [] }); ctx.sfx('chip'); }
      if (old && v.phase === 'bonus' && old.phase !== 'bonus') ctx.sfx('coin');
    },
    destroy() { dead = true; clearTimeout(sh.tm); removeEventListener('keydown', esc); root.onclick = null; root.innerHTML = ''; },
  };
}

const TB = (h, r) => `<table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${r.map(a => `<tr>${a.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const rules = () => `<h3>목표</h3><p>타일을 가져와 내 벽을 꾸며요. 누군가 벽의 가로줄 하나를 다 채운 라운드가 마지막이고, 점수가 가장 높은 사람이 이겨요.</p>
<h3>내 차례에 할 일</h3><ol><li>접시 하나나 가운데를 고르고, 거기 있는 <b>한 무늬를 모두</b> 가져와요. 접시에서 가져오면 남은 타일은 가운데로 밀려나요.</li><li>가져온 타일을 왼쪽 줄 <b>한 곳</b>에 놓아요. 줄은 위에서부터 1~5칸이고, 한 줄에는 한 무늬만 모아요. 벽의 같은 가로줄에 이미 있는 무늬는 그 줄에 모을 수 없어요.</li><li>줄에 다 못 들어간 타일은 바닥줄로 떨어져요. 놓을 곳이 없거나 놓기 싫으면 모두 바닥에 둘 수도 있어요.</li></ol>
<p>가운데에서 그 라운드에 처음 가져온 사람은 시작 표시 ①도 받아요. 다음 라운드를 먼저 시작하지만, 표시가 바닥줄 한 칸을 차지해요.</p>
<h3>라운드 끝</h3><p>타일이 모두 없어지면 가득 찬 줄마다 한 장을 벽으로 옮기고 나머지는 뚜껑에 담아요. 덜 찬 줄은 다음 라운드로 이어져요.</p>
<ul><li>옮긴 타일이 혼자 떨어져 있으면 1점이에요.</li><li>가로로 이어져 있으면 이어진 장수만큼, 세로로 이어져 있으면 그 장수만큼 받아요. 둘 다면 더해요. 옮긴 타일도 셈에 넣어요.</li></ul>
<h3>바닥 감점</h3>${TB(['1번째', '2', '3', '4', '5', '6', '7'], [PEN.map(x => '-' + x)])}<p>7칸이 다 차면 더 떨어지는 타일은 감점이 없어요. 점수는 0점 아래로 내려가지 않아요.</p>
<h3>마무리 보너스</h3>${TB(['채운 것', '점수'], [['가로줄 하나', '+2'], ['세로줄 하나', '+7'], ['같은 무늬 5장', '+10']])}<p>동점이면 가로줄을 더 많이 채운 사람이 앞서고, 그것도 같으면 공동 순위예요.</p>
<h3>준비물</h3><p>무늬 5가지가 20장씩 모두 100장이에요. 접시는 2명 5개, 3명 7개, 4명 9개이고 라운드마다 4장씩 담아요. 주머니가 비면 뚜껑의 타일을 다시 넣고, 그래도 모자라면 있는 만큼만 담아요.</p>
<h3>빈 벽으로 놀기</h3><p>벽에 무늬 자리가 정해져 있지 않아요. 줄이 차면 그 가로줄의 원하는 칸에 놓아요. 다만 한 세로줄에 같은 무늬는 한 장만 놓을 수 있고, 놓을 칸이 하나도 없으면 그 줄의 타일이 모두 바닥으로 떨어져요.</p>
<h3>화면 보는 법</h3><ul><li>내 차례에는 지금 볼 곳만 또렷하고 나머지는 옅어요. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷해져요.</li><li>타일을 고르면 놓을 수 있는 줄이 밝아져요. <b>+4</b>는 줄이 차서 라운드 끝에 받을 점수, <b>↓1</b>은 바닥으로 떨어질 장수예요.</li><li>줄을 고른 뒤 ‘놓기’를 누르거나 같은 줄을 한 번 더 누르면 놓아요.</li><li>다른 사람 판을 누르면 크게 보여요.</li></ul>`;

export default { fit: true, mount, rules };
