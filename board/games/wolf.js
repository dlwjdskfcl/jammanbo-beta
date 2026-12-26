/* 하룻밤 늑대마을 — 게임 화면. 규칙 판정은 서버가 하고, 여기서는 view 를 그리고 고른 것을 보냄 (형식: board_rt/규격.txt). 그림은 모두 이 파일에서 직접 그린 것 */
const ROLE = {   // 이름, 편, 한 줄 설명
  dop: ['도플갱어', 'village', '맨 먼저 다른 사람의 카드를 한 장 보고, 그 역할이 돼요. 예언자 · 강도 · 말썽쟁이 · 주정뱅이라면 그 행동도 바로 해요.'],
  wolf: ['늑대인간', 'wolf', '늑대인간끼리 서로 알아봐요. 혼자라면 가운데 카드 1장을 볼 수 있어요. 들키지 않으면 이겨요.'],
  minion: ['하수인', 'wolf', '누가 늑대인간인지 알아요. 늑대인간은 하수인을 몰라요. 내가 쫓겨나도 늑대인간만 무사하면 이겨요.'],
  mason: ['프리메이슨', 'village', '프리메이슨끼리 서로 알아봐요. 아무도 없으면 나머지 한 장은 가운데에 있어요.'],
  seer: ['예언자', 'village', '다른 사람의 카드 1장, 또는 가운데 카드 2장을 볼 수 있어요.'],
  robber: ['강도', 'village', '다른 사람과 카드를 바꾸고 새 카드를 볼 수 있어요. 그 카드의 편이 돼요.'],
  trouble: ['말썽쟁이', 'village', '다른 두 사람의 카드를 서로 바꿀 수 있어요. 카드는 못 봐요.'],
  drunk: ['주정뱅이', 'village', '내 카드를 가운데 카드 1장과 꼭 바꿔요. 새 카드는 못 봐요.'],
  insom: ['불면증환자', 'village', '밤이 끝날 때 내 카드를 다시 봐요. 바뀌었는지 알 수 있어요.'],
  hunter: ['사냥꾼', 'village', '쫓겨나면 내가 투표한 사람도 함께 쫓겨나요.'],
  villager: ['마을사람', 'village', '특별한 능력은 없어요. 잘 듣고 늑대인간을 찾아요.'],
  tanner: ['무두장이', 'tanner', '어느 편도 아니에요. 내가 쫓겨나야 이겨요.'],
};
const TEAM = { village: '마을 편', wolf: '늑대 편', tanner: '혼자' }, NM = r => ROLE[r][0];
const bat = w => (w.charCodeAt(w.length - 1) - 0xAC00) % 28 > 0, ro = r => NM(r) + (bat(NM(r)) ? '이에요' : '예요'), eul = r => NM(r) + (bat(NM(r)) ? '을' : '를'), wa = r => NM(r) + (bat(NM(r)) ? '과' : '와');

/* ── 그림(64×64) ── */
const P = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`, L = (d, s, w = 2) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, O = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${e}/>`;
const K = '#231A1E', SK = '#F3C9A2', SK2 = '#D9A077';
const head = (f = SK, y = 31) => O(20.5, y + 1, 3, f) + O(43.5, y + 1, 3, f) + P(`M21 ${y - 5}C21 ${y - 15} 43 ${y - 15} 43 ${y - 5}V${y + 4}C43 ${y + 11} 38 ${y + 15} 32 ${y + 15}S21 ${y + 11} 21 ${y + 4}Z`, f);
const eyes = (y = 31, r = 1.7) => O(27, y, r, K) + O(37, y, r, K), body = f => P('M8 64C9 51 19 46 32 46S55 51 56 64Z', f), bgd = f => P('M0 0H64V64H0Z', f);
const ART = {
  villager: bgd('#C5DCA2') + P('M0 48Q16 42 32 48T64 47V64H0Z', '#8DB56B') + body('#4F7FA8') + P('M24 46h16v5q-8 5-16 0Z', '#F4EBDC') + head() + eyes() + L('M28 38q4 3 8 0', '#9A4B35', 1.8) + P('M8 24C14 18 50 18 56 24C46 29 18 29 8 24Z', '#E3B34C') + P('M20 23C20 9 44 9 44 23C38 25 26 25 20 23Z', '#EFC765') + L('M20 21.500Q32 25 44 21.500', '#B4533A', 2.6) + L('M54 62V42', '#A8791F', 1.8) + [44, 48, 52].map(y => P(`M54 ${y}q-6-1-6-6q6 0 6 6q0-6 6-6q0 5-6 6Z`, '#E9BE4A')).join(''),
  seer: bgd('#54468A') + O(11, 12, 1.3, '#F2E3A8') + O(53, 9, 1.6, '#F2E3A8') + O(56, 24, 1, '#F2E3A8') + P('M10 64C6 34 14 10 32 10S58 34 54 64Z', '#8C6CC6') + P('M17 40C15 22 22 16 32 16S49 22 47 40Z', '#3A2E66') + head(SK, 30) + L('M24.500 30q2.500 2 5 0M34.500 30q2.500 2 5 0', K, 1.8) + P('M32 16l2.200 3.800L32 23.500l-2.200-3.700Z', '#F2C94C') + L('M29.500 38q2.500 1.500 5 0', '#9A4B35', 1.7) + P('M18 60C18 54 24 52 32 52S46 54 46 60V64H18Z', '#6B4FA3') + O(32, 53, 9, '#BFE7F2') + P('M26 50q3-5 8-4', 'none', ' stroke="#fff" stroke-width="2" stroke-linecap="round"') + P('M32 49l1.300 2.700 3 .4-2.200 2 .6 3-2.700-1.500-2.700 1.500.6-3-2.200-2 3-.4Z', '#7A5BC0'),
  robber: bgd('#47796A') + P('M0 50H64V64H0Z', '#335A4F') + P('M40 58C38 40 50 34 56 36C66 40 64 56 62 64H40Z', '#C9A36B') + L('M50 37q4-5 8-3', '#7B5A30', 2.4) + body('#2C3540') + L('M12 56H52M10 61H54', '#E9EDF0', 2.6) + head() + P('M20 27.500C28 25 36 25 44 27.500V33C40 36 35 35 32 32C29 35 24 36 20 33Z', '#231A1E') + O(27, 30.500, 2.2, '#fff') + O(37, 30.500, 2.2, '#fff') + O(27.600, 30.500, 1.1, K) + O(37.600, 30.500, 1.1, K) + L('M28 39q5 2 8-1.500', '#9A4B35', 1.8) + P('M20 24C20 10 44 10 44 24Q32 20 20 24Z', '#37424F') + O(32, 11.500, 3, '#E9EDF0'),
  trouble: bgd('#F4C35B') + body('#3E8F8B') + P('M14 34L10 24L17 25L15 14L24 18L28 7L34 15L42 7L44 17L53 14L50 24L56 27L49 34Z', '#D9532B') + head() + eyes(30, 1.9) + O(24, 35, .9, '#C98055') + O(26.500, 36.500, .9, '#C98055') + O(40, 35, .9, '#C98055') + O(37.500, 36.500, .9, '#C98055') + P('M26 37q6 3 12-.5q-1 6-6 6t-6-5.500Z', '#7B2418') + P('M28 38q4 1.500 8 0v1.500h-8Z', '#fff') + P('M21 24L25 17L30 23L35 16L39 23L43 19V26Q32 20 21 27Z', '#D9532B') + L('M20 54H42M38 50l4.500 4-4.500 4', '#fff', 2.6) + L('M44 61H22M26 57.500L21.500 61', '#FFE08A', 2.4),
  drunk: bgd('#C88D52') + P('M0 50H64V64H0Z', '#7E4F28') + body('#7A6A3C') + head('#F0B48C') + P('M20 28C18 12 46 12 44 28C40 20 24 20 20 28Z', '#6B4427') + L('M24 30q3-3 6 0M34 30q3-3 6 0', K, 2) + O(32, 34, 3.4, '#D7402F') + O(24, 36, 2.6, '#EB8C6E') + O(40, 36, 2.6, '#EB8C6E') + L('M29 40.500q3 2.500 6-.5', '#8A3524', 1.8) + P('M40 46H55V63H40Z', '#F2C14A', ' stroke="#7B5A17" stroke-width="1.6"') + L('M55 50q6 0 6 5t-6 5', '#7B5A17', 2.4) + P('M38 47C37 42 42 41 44 43C46 39 51 40 51 43C55 41 58 45 56 48Z', '#FFF9EA') + O(9, 14, 2, '#F6D9A6') + O(15, 8, 1.4, '#F6D9A6'),
  insom: bgd('#2B4777') + P('M54 6A10 10 0 1 0 60 22A8 8 0 0 1 54 6Z', '#F5E3A0') + O(8, 26, 1.2, '#DCE6F7') + O(48, 32, 1, '#DCE6F7') + body('#9FC0E4') + O(32, 53, 1.5, '#2B4777') + O(32, 59, 1.5, '#2B4777') + head() + O(26.500, 30, 4.4, '#fff', ' stroke="#8A6A80" stroke-width="1.2"') + O(37.500, 30, 4.4, '#fff', ' stroke="#8A6A80" stroke-width="1.2"') + O(26.500, 30, 1.6, K) + O(37.500, 30, 1.6, K) + L('M23 36q3.500 2 7 0M34 36q3.500 2 7 0', '#9A7A94', 1.6) + L('M29 42h6', '#9A4B35', 1.8) + P('M19 25C20 12 38 6 50 16C54 20 55 28 54 33L51 32C50 26 46 22 43 24Z', '#E46F7E') + O(52.500, 35, 3.4, '#fff') + P('M18 22.500Q32 17 46 22.500V27Q32 21.500 18 27Z', '#fff'),
  hunter: bgd('#7D9C58') + P('M4 64L14 30L24 64ZM44 64L55 26L66 64Z', '#57773D') + body('#6B4A2B') + P('M26 46l6 8 6-8Z', '#D9C79A') + head(SK2) + eyes(30) + P('M21 32C22 38 27 35 32 35S42 38 43 32V36C43 44 38 49 32 49S21 44 21 36Z', '#5B3620') + L('M29 40q3 1.500 6 0', '#F3D9C0', 1.6) + P('M14 25C22 26 24 12 33 11C44 10 46 21 52 25C40 29 26 29 14 25Z', '#2F5B3A') + P('M42 18C46 8 52 5 58 4C57 12 52 18 44 21Z', '#D9532B') + L('M54 34C62 44 62 54 54 63', '#4A2D16', 2.8) + L('M54 34V63', '#F4EBDC', 1.2) + L('M44 48.500H61M58 46l3.500 2.500L58 51', '#E9EDF0', 1.8),
  tanner: bgd('#B7957A') + P('M3 6H25L23 28Q14 34 5 28Z', '#7E5536') + L('M3 6H25', '#4A2D16', 2.4) + body('#8A6A4A') + P('M20 48H44V64H20Z', '#5E4029') + head() + L('M24 29q3 2.500 6 .5M34 29.500q3 2 6-.5', K, 1.9) + L('M23.500 25l6-2M40.500 25l-6-2', '#4A2D16', 1.9) + L('M28 41q4-4 8 0', '#9A4B35', 1.9) + P('M39 32q3.500 4.500 0 6q-3.500-1.500 0-6Z', '#69B3DE') + P('M20 27C16 10 48 10 44 27C43 21 40 20 32 20S21 21 20 27Z', '#4A2D16') + L('M46 60L58 46', '#4A2D16', 3) + P('M54 40q8 0 8 8l-4 2-6-6Z', '#D5DBE0'),
  mason: bgd('#E3D5B2') + P('M0 6H20V16H0ZM24 6H44V16H24ZM48 6H64V16H48ZM0 20H10V30H0ZM52 20H64V30H52Z', '#CDB88A') + body('#3F5F86') + P('M22 48H42V64H22Z', '#F4EBDC') + L('M32 52l-5 9h10Z', '#B78A2D', 1.8) + head() + eyes(30) + P('M23 36C27 32 30 34 32 36C34 34 37 32 41 36C38 40 34 39 32 37.500C30 39 26 40 23 36Z', '#7B4A24') + P('M19 24C19 10 45 10 45 24Z', '#3F5F86') + P('M16 23H48V27H16Z', '#2A4364') + P('M45 47L60 44L52 57Z', '#C9D2D8', ' stroke="#6E7B84" stroke-width="1.2"') + L('M49 52l-4 8', '#8A5A2B', 3.4),
  minion: bgd('#743341') + P('M8 64C6 32 14 14 32 14S58 32 56 64Z', '#33202B') + P('M18 18L15 4L27 12ZM46 18L49 4L37 12Z', '#8C93A3') + P('M19 15L17.500 8L23.500 12ZM45 15L46.500 8L40.500 12Z', '#E9A2A8') + L('M18 17Q32 8 46 17', '#C9A13C', 2.6) + head(SK, 31) + P('M21 27C22 18 42 18 43 27C36 23 28 23 21 27Z', '#33202B') + L('M24.500 28l5 1.500M39.500 28l-5 1.500', K, 1.8) + O(27.500, 31.500, 1.6, K) + O(36.500, 31.500, 1.6, K) + P('M26 37q7 4 12-1q-1 7-6 7t-6-6Z', '#fff', ' stroke="#7B2418" stroke-width="1.5"') + P('M22 48q10 6 20 0l3 8q-13 7-26 0Z', '#A53A45'),
  wolf: bgd('#A03A42') + O(48, 14, 9, '#F1D58A') + P('M8 64C10 50 20 46 32 46S54 50 56 64Z', '#474F63') + P('M12 30L10 6L25 17Q32 14 39 17L54 6L52 30C54 38 46 46 41 49L32 57L23 49C18 46 10 38 12 30Z', '#626C84') + P('M14.500 22L13.500 11L21 17ZM49.500 22L50.500 11L43 17Z', '#E2A0A2') + P('M32 57L23 49C16 44 14 38 14 33C20 34 26 37 28 42L32 36L36 42C38 37 44 34 50 33C50 38 48 44 41 49Z', '#DDE2EA') + P('M18 28L28 31.500Q24 36 19 33ZM46 28L36 31.500Q40 36 45 33Z', '#F6D04A') + O(24, 31.500, 1.6, K) + O(40, 31.500, 1.6, K) + P('M28 44.500H36L32 49Z', K) + L('M32 49v3', K, 1.6) + P('M28 52.500l1.700 3 1.500-2.300ZM36 52.500l-1.700 3-1.500-2.300Z', '#fff'),
  dop: bgd('#7C8FA0') + P('M0 0H32V64H0Z', '#5F7283') + P('M8 64C9 51 19 46 32 46V64Z', '#C2577A') + P('M56 64C55 51 45 46 32 46V64Z', '#2F8E92') + head() + P('M32 16C20 16 19 24 20 34H21V26Q28 24 32 20Z', '#5A2B45') + P('M32 16C44 16 45 24 44 34H43V26Q36 24 32 20Z', '#E8B04A') + O(27, 31, 1.7, K) + L('M34.500 31q2.500-2.500 5 0', K, 1.8) + L('M28 39q2 2 4 1q2 1.500 4-1.500', '#9A4B35', 1.8) + `<path d="M32 4V60" stroke="#fff" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/>` + `<ellipse cx="32" cy="31" rx="21" ry="25" fill="none" stroke="#F2D58A" stroke-width="3"/>`,
  back: bgd('#27315F') + P('M4 4H60V60H4Z', 'none', ' stroke="#8D9BD6" stroke-width="1.8"') + P('M37 11A12 12 0 1 0 45 32A10 10 0 0 1 37 11Z', '#F0D88A') + P('M10 54V42L19 34L28 42V54ZM30 54V45L37 39L44 45V54ZM45 54V41L50 36L55 41V54Z', '#8D9BD6') + P('M16 46h6v8h-6ZM35 48h4v6h-4Z', '#F0D88A') + O(14, 14, 1.4, '#fff') + O(50, 14, 1.2, '#fff') + O(20, 24, 1, '#fff'),
};
const SPRITE = '<svg width="0" height="0" class="vh" aria-hidden="true"><defs>' + Object.entries(ART).map(([k, a]) => `<symbol id="wf-${k}" viewBox="0 0 64 64">${a}</symbol>`).join('') + '</defs></svg>';
const pic = (k, c = '') => `<svg class="pc ${ROLE[k] ? 't-' + ROLE[k][1] : 'bk'} ${c}" viewBox="0 0 64 64" aria-hidden="true"><use href="#wf-${k}"/></svg>`;
const ico = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = { ok: 'M5 13l4 4L19 7', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', play: 'M8 5l11 7-11 7z', stop: 'M8 5v14M16 5v14', out: 'M6 6l12 12M18 6L6 18', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', swap: 'M4 8h15l-4-4M20 16H5l4 4', chat: 'M5 5h14v12h-7l-4 3v-3H5z', crown: 'M4 18h16M4 15l-1-9 5 4 4-6 4 6 5-4-1 9z' };

/* ── 자리: 나는 늘 아래 가운데, 순서대로 시계 방향. 세로 화면 · 가로로 든 폰 · PC 의 좌표(%) ── */
const B = [50, 87.5], BL = [17, 87.5], BR = [83, 87.5], L2 = [13, 62.5], L1 = [13, 37.5], LM = [13, 50], R1 = [87, 37.5], R2 = [87, 62.5], RM = [87, 50], TL = [17, 12.5], T0 = [50, 12.5], TR = [83, 12.5];
const PORT = { 3: [B, TL, TR], 4: [B, LM, T0, RM], 5: [B, LM, TL, TR, RM], 6: [B, LM, TL, T0, TR, RM], 7: [B, L2, L1, TL, TR, R1, R2], 8: [B, L2, L1, TL, T0, TR, R1, R2], 9: [B, BL, L2, L1, TL, TR, R1, R2, BR], 10: [B, BL, L2, L1, TL, T0, TR, R1, R2, BR] };
const row = (xs, y) => xs.map(x => [x, y]), TOP = { 1: [50], 2: [33, 67], 3: [25, 50, 75], 4: [14, 38, 62, 86], 5: [10, 30, 50, 70, 90] };
const land = n => { const b3 = n > 6, side = n > 3, t = n - (b3 ? 3 : 1) - (side ? 2 : 0); return [[50, 83.300], ...(b3 ? [[28, 83.300]] : []), ...(side ? [[9.500, 50]] : []), ...row(TOP[t], 16.700), ...(side ? [[90.500, 50]] : []), ...(b3 ? [[72, 83.300]] : [])]; };
const LAND = Object.fromEntries([3, 4, 5, 6, 7, 8, 9, 10].map(n => [n, land(n)]));
const wide = (n, k) => { const a = k * 2 * Math.PI / n; return [50 - 42 * Math.sin(a), 50 + 39.500 * Math.cos(a)]; };
const at3 = (n, k) => { const [a, b] = PORT[n][k], [c, d] = LAND[n][k], [e, f] = wide(n, k); return `--x:${a}%;--y:${b}%;--lx:${c}%;--ly:${d}%;--wx:${e.toFixed(1)}%;--wy:${f.toFixed(1)}%`; };

const SAY = {   // 낮에 할 수 있는 말: 단추 글, 고를 것
  role: ['내 처음 역할은…', 'r'], saw: ['누구의 카드를 봤어요', 'pr'], mid: ['가운데 카드를 봤어요', 'cr'], rob: ['누구와 카드를 바꿨어요', 'pr'], swap: ['두 사람을 바꿨어요', 'pq'],
  draw: ['가운데와 바꿨어요', 'c'], now: ['아침에 내 카드를 봤어요', 'r'], sus: ['의심스러워요', 'p'], trust: ['믿어요', 'p'],
};
const STEP_MS = 2300;

function mount(root, ctx) {
  const esc = ctx.esc, nm = i => `<bdi>${esc(ctx.name(i))}</bdi>`, plain = i => ctx.name(i), words = t => esc(t).replace(/\{p(\d+)\}/g, (_, i) => nm(+i));
  let v = null, room = null, open = false, sel = [], memo = false, busy = false, calm = 0, stage = 0, auto = false, tm = 0, close = null, key = '', heard = 0, dead = false, asking = false, tip = '';
  root.innerHTML = SPRITE + '<div class="w"><div class="rs x-top"></div><section class="tb" aria-label="탁자"><i class="dk" aria-hidden="true"></i><div class="ss"></div><svg class="ar" aria-hidden="true"></svg></section><section class="pn" aria-label="할 일"></section></div>';
  const w = root.lastElementChild, [rs, tb, pn] = w.children, ss = tb.querySelector('.ss'), ar = tb.querySelector('.ar'), last = new Map();
  /** 달라졌을 때만 다시 그리고, 초점은 같은 것(data-f)으로 돌려 놓음 */
  function put(el, html) {
    if (last.get(el) === html) return false;
    const f = el.contains(document.activeElement) && document.activeElement.dataset.f; last.set(el, html); el.innerHTML = html;
    if (f) { const b = el.querySelector(`[data-f="${f}"]:not(:disabled)`); if (b) b.focus({ preventScroll: true }); }
    return true;
  }
  const night = () => ['dop', 'act', 'look'].includes(v.phase), ended = () => !!v.reveal, mine = () => v.pend.includes(v.me);
  const seatOf = i => (i - Math.max(0, v.me) + v.n) % v.n, midName = i => `가운데 ${i - v.n + 1}번 카드`, posName = i => i < v.n ? nm(i) + '님' : midName(i);
  const claim = i => { const x = v.says.filter(s => s.s === i && s.t === 'role').at(-1); return x && x.r; };

  /* ── 밤: 고를 수 있는 것 ── */
  const L0 = () => (v.legal && v.legal.kind && open && mine() && night()) ? v.legal : null;
  const need = () => { const l = v.legal; return l.kind === 'trouble' || (l.kind === 'seer' && sel.length && sel[0] >= v.n) ? 2 : 1; };
  const canPick = i => { if (v.phase === 'vote') return mine() && v.legal.players.includes(i); const l = L0(); return !!l && (l.players.includes(i) || l.mids.includes(i)); };
  function pick(i) {
    if (!canPick(i)) return; tip = '';
    if (sel.includes(i)) sel = sel.filter(x => x !== i);
    else if (v.phase === 'vote') sel = [i];
    else { const two = v.legal.kind === 'trouble' || (v.legal.kind === 'seer' && i >= v.n), same = sel.filter(x => (x >= v.n) === (i >= v.n)); sel = two ? [...same.slice(-1), i] : [i]; }
    ctx.sfx('card'); paint();
  }
  const ready = () => sel.length === need();
  function nightText() {
    const l = v.legal, r = v.my.copy || v.my.deal, two = x => `${ro(x)}. ${ROLE[x][2]}`;
    if (v.phase === 'look') return ['밤사이 내가 본 것이에요', ''];
    if (v.phase === 'dop') return v.my.deal === 'dop' ? ['따라 할 사람을 골라요', '그 사람의 역할이 돼요. 꼭 한 명을 골라야 해요.'] : [ro(v.my.deal), ROLE[v.my.deal][2]];
    const social = v.know.find(k => k.k === 'wolves' || k.k === 'boss' || k.k === 'mason'), who = social && social.who.map(i => nm(i) + '님').join(', ');
    const pre = v.my.copy ? `따라 한 역할: ${NM(v.my.copy)}` : ro(r);
    if (l && l.kind === 'wolf') return [pre, '다른 늑대인간이 없어요. 가운데 카드 1장을 봐도 돼요.'];
    if (social) return [pre, social.k === 'wolves' ? `함께하는 늑대인간: <b>${who}</b>` : social.k === 'boss' ? (who ? `늑대인간은 <b>${who}</b>이에요. 들키지 않게 도와주세요.` : '참가자 가운데 늑대인간이 없어요. 다른 사람이 쫓겨나면 이겨요.') : (who ? `다른 프리메이슨: <b>${who}</b>` : '다른 프리메이슨이 없어요. 한 장은 가운데에 있어요.')];
    return [pre, { seer: '볼 카드를 골라요. 다른 사람 1명, 또는 가운데 2장이에요.', robber: '카드를 바꿀 사람을 골라요. 바꾼 뒤 새 카드를 봐요.', trouble: '카드를 서로 바꿀 두 사람을 골라요.', drunk: '가운데 카드를 1장 골라요. 꼭 바꿔야 하고, 새 카드는 못 봐요.' }[l && l.kind] || (v.picked ? '골랐어요.' : r === 'insom' ? '밤이 끝나면 내 카드를 다시 보여 드려요.' : two(r).split('. ').slice(1).join('. '))];
  }
  function goLabel() {
    if (v.phase === 'vote') return sel.length ? `${nm(sel[0])}님에게 투표` : '투표하기';
    const k = v.legal.kind, a = sel.map(posName);
    if (!sel.length && v.legal.skip) return '안 하고 넘어가기';
    if (!ready()) return { dop: '따라 하기', seer: '가운데 카드 2장 보기', trouble: '두 사람의 카드 바꾸기', drunk: '바꾸기' }[k];
    return { dop: `${a[0]} 따라 하기`, wolf: `${a[0]} 보기`, seer: a[1] ? '가운데 카드 2장 보기' : `${a[0]}의 카드 보기`, robber: `${a[0]}과 카드 바꾸기`, trouble: '두 사람의 카드 바꾸기', drunk: `${a[0]}와 바꾸기` }[k];
  }
  /** 버튼 줄의 한 문장 */
  const ask1 = () => ready() ? '한 번 정하면 바꿀 수 없어요.' : sel.length ? '하나 더 골라 주세요.' : v.phase === 'vote' ? '쫓아낼 사람을 골라 주세요.' : { dop: '따라 할 사람을 골라 주세요.', drunk: '바꿀 카드를 골라 주세요.' }[v.legal.kind] || '카드를 고르거나 그냥 넘어가요.';
  /** 내가 아는 것 한 줄씩. 그림은 본 카드 */
  const knowLine = k => ({
    copy: () => [pic(k.r), `${nm(k.at)}님을 보고 <b>${NM(k.r)}</b> 역할을 따라 했어요`], wolves: () => [pic('wolf'), k.who.length ? `함께하는 늑대인간: <b>${k.who.map(nm).join(', ')}</b>` : '늑대인간은 나 혼자예요'],
    boss: () => [pic('wolf'), k.who.length ? `늑대인간: <b>${k.who.map(nm).join(', ')}</b>` : '참가자 가운데 늑대인간이 없어요'], mason: () => [pic('mason'), k.who.length ? `다른 프리메이슨: <b>${k.who.map(nm).join(', ')}</b>` : '다른 프리메이슨은 가운데에 있어요'],
    see: () => [pic(k.r), `${posName(k.at)}: <b>${NM(k.r)}</b>`], rob: () => [pic(k.r), `${nm(k.at)}님과 바꿨어요. 이제 나는 <b>${NM(k.r)}</b>`],
    swap: () => [ico(IC.swap), `${nm(k.at[0])}님과 ${nm(k.at[1])}님의 카드를 바꿨어요`], draw: () => [ico(IC.swap), `${midName(k.at)}와 바꿨어요. 새 역할은 몰라요`],
    now: () => [pic(k.r), k.r === v.my.deal ? `내 카드는 그대로 <b>${NM(k.r)}</b>` : `내 카드가 <b>${NM(k.r)}</b> 카드로 바뀌었어요`],
  })[k.k]();
  const knowList = () => `<ul class="kn">${[[pic(v.my.deal), `처음 받은 카드: <b>${NM(v.my.deal)}</b>`], ...v.know.map(knowLine)].map(([a, b]) => `<li>${a}<span>${b}</span></li>`).join('')}</ul>`;

  /* ── 밤 되짚어 보기 ── */
  function stages() {
    const R = v.reveal, cur = R.deal.slice(), out = [{ k: 'deal', cur: cur.slice(), on: [], t: '밤이 되기 전', x: '모두가 처음 받은 카드예요.' }];
    let copy = null;
    for (const s of R.steps) {
      const who = s.s >= 0 ? nm(s.s) + '님' : '', job = (s.dop ? '도플갱어 · ' : '') + NM(s.as), a = (s.at || []).map(posName), o = { k: s.k, on: s.s >= 0 ? [s.s, ...(s.at || [])] : s.who || [], t: job };
      if (s.k === 'copy') { copy = s.r[0]; o.x = `${who}이 ${a[0]}의 카드를 보고 <b>${eul(s.r[0])}</b> 따라 했어요.`; }
      if (s.k === 'wolves') o.x = !s.who.length ? '늑대인간 카드는 모두 가운데에 있었어요.' : s.who.length > 1 ? `${s.who.map(i => nm(i) + '님').join(', ')}이 서로를 알아봤어요.` : `${nm(s.who[0])}님은 혼자뿐인 늑대인간이었어요.`;
      if (s.k === 'boss') { o.on = [s.s, ...s.who]; o.x = s.who.length ? `${who}이 늑대인간이 누구인지 알았어요.` : `${who}은 늑대인간이 없다는 것을 알았어요.`; }
      if (s.k === 'mason') o.x = s.who.length > 1 ? `${s.who.map(i => nm(i) + '님').join(', ')}이 서로를 알아봤어요.` : `${nm(s.who[0])}님은 혼자뿐인 프리메이슨이었어요.`;
      if (s.k === 'see') o.x = `${who}이 ${s.at.map((p, i) => `${p < v.n ? posName(p) + '의 카드' : midName(p)}(<b>${NM(s.r[i])}</b>)`).join(', ')}를 봤어요.`;
      if (s.k === 'rob') { [cur[s.s], cur[s.at[0]]] = [cur[s.at[0]], cur[s.s]]; o.sw = [s.s, s.at[0]]; o.x = `${who}이 ${a[0]}과 카드를 바꿔 <b>${NM(s.r[0])}</b> 카드를 얻었어요.`; }
      if (s.k === 'swap') { [cur[s.at[0]], cur[s.at[1]]] = [cur[s.at[1]], cur[s.at[0]]]; o.sw = s.at; o.x = `${who}이 ${a[0]}과 ${a[1]}의 카드를 바꿨어요.`; }
      if (s.k === 'draw') { [cur[s.s], cur[s.at[0]]] = [cur[s.at[0]], cur[s.s]]; o.sw = [s.s, s.at[0]]; o.x = `${who}이 ${midName(s.at[0])}와 바꿨어요. 새 카드는 <b>${NM(s.r[0])}</b>인데 본인은 몰라요.`; }
      if (s.k === 'now') o.x = s.r[0] === R.deal[s.s] ? `${who}이 다시 보니 카드가 그대로였어요.` : `${who}이 다시 보니 <b>${NM(s.r[0])}</b> 카드로 바뀌어 있었어요!`;
      if (s.k === 'skip') o.x = `${who}은 아무것도 하지 않았어요.`;
      out.push({ ...o, cur: cur.slice(), copy });
    }
    const moved = R.cur.flatMap((r, i) => r !== R.deal[i] ? [i] : []);
    out.push({ k: 'final', cur, copy, on: moved.filter(i => i < v.n), t: '아침의 카드', x: moved.length ? '표시한 사람은 밤사이 카드가 바뀌었어요. 마지막 카드로 편이 정해져요.' : '밤사이 바뀐 카드가 없어요.' });
    out.push({ k: 'vote', cur, copy, on: R.dead, t: '투표 결과', x: R.dead.length ? `${R.dead.map(i => nm(i) + '님').join(', ')}이 쫓겨났어요.${R.shot.length ? ` 사냥꾼 ${nm(R.shot[0][0])}님이 ${nm(R.shot[0][1])}님을 데리고 나갔어요.` : ''}` : '아무도 두 표를 받지 않아서 쫓겨난 사람이 없어요.' });
    out.push({ k: 'end', cur, copy, on: R.win.flatMap((x, i) => x ? [i] : []), t: '', x: esc(R.why) });
    return out;
  }
  function play(on) { auto = on; clearTimeout(tm); if (on && !dead) tm = setTimeout(() => { if (document.hidden) return play(true); if (stage < stages().length - 1) { go(stage + 1); play(stage < stages().length - 1); } else play(false); paint(); }, stages()[stage].k === 'skip' ? STEP_MS * .7 : STEP_MS); }
  function go(k) {
    const st = stages(), was = stage; stage = Math.max(0, Math.min(st.length - 1, k)); if (was === stage) return; paint();
    const s = st[stage], fwd = stage === was + 1;
    if (fwd) ctx.sfx(s.k === 'end' ? 'coin' : s.k === 'vote' ? 'chip' : s.sw ? 'card' : 'tick');
    if (!fwd || ctx.reduced || !tb.animate) return;
    const card = i => ss.querySelector(`[data-i="${i}"] .cd`);
    if (s.sw) s.sw.forEach((a, i) => { const x = card(a), y = card(s.sw[1 - i]); if (!x || !y) return; const p = x.getBoundingClientRect(), q = y.getBoundingClientRect(), dx = q.left - p.left, dy = q.top - p.top, len = Math.hypot(dx, dy) || 1, k = i ? 26 : -26;
      x.closest('.s').style.zIndex = 5; x.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx / 2 - dy / len * k}px,${dy / 2 + dx / len * k}px) scale(1.12)`, offset: .5 }, { transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.4,0,.2,1)' }); });
    else if (s.k === 'vote') s.on.forEach(i => { const x = card(i); if (x) x.animate([0, -1, 1, -.6, .4, 0].map(d => ({ transform: `translateX(${d * 7}px)` })), { duration: 420 }); });
    else s.on.forEach(i => { const x = card(i); if (x) x.animate([{ transform: 'none' }, { transform: 'scale(1.16)' }, { transform: 'none' }], { duration: 420 }); });
  }
  function arrows(on) {
    if (!on) return put(ar, '');
    const b = tb.getBoundingClientRect(), c = i => { const r = ss.querySelector(`[data-i="${i}"] .cd`).getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2, r.width / 2]; };
    ar.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    put(ar, v.reveal.votes.map((t, i) => { const [x, y, r] = c(i), [X, Y] = c(t), d = Math.hypot(X - x, Y - y) || 1, ux = (X - x) / d, uy = (Y - y) / d, ex = X - ux * (r + 6), ey = Y - uy * (r + 6), sx = x + ux * (r + 2) - uy * 5, sy = y + uy * (r + 2) + ux * 5;
      const a = `M${sx.toFixed(1)} ${sy.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}m${(-ux * 9 - uy * 6).toFixed(1)} ${(-uy * 9 + ux * 6).toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}l${(-ux * 9 + uy * 6).toFixed(1)} ${(-uy * 9 - ux * 6).toFixed(1)}`; return `<path d="${a}" class="h"/><path d="${a}" style="stroke:${ctx.color(i)}"/>`; }).join(''));
  }

  /* ── 그리기 ── */
  function paintSeats() {
    const R = v.reveal, st = R && stages()[stage], talk = v.phase === 'talk', tile = [];
    const face = (r, copy) => pic(r) + (r === 'dop' && copy ? `<i class="cp">${pic(copy)}</i>` : '');
    for (let i = 0; i < v.n; i++) {
      const p = v.players[i], c = claim(i), can = canPick(i), on = sel.includes(i) && can, hot = st && st.on.includes(i);
      let cd, lb, badge = '', aria = plain(i) + '님';
      if (st) {
        cd = face(st.cur[i], st.copy); lb = NM(st.cur[i]);
        if (st.k === 'vote') { badge = R.cnt[i] ? `<em class="ct">${R.cnt[i]}표</em>` : ''; if (R.dead.includes(i)) lb = '쫓겨남'; }
        if (st.k === 'end') { badge = hot ? `<em class="wn">${ico(IC.crown)}</em>` : ''; if (hot) aria += ' 승리'; }
        if (st.k === 'final' && hot) badge = `<em class="ct">바뀜</em>`;
        aria += ` ${lb}`;
      } else {
        cd = c && !night() ? pic(c, 'cl') : pic('back');
        lb = night() && i !== v.me ? '밤' : night() || v.phase === 'vote' ? (p.done ? '골랐어요' : '고르는 중') : c ? NM(c) + '래요' : p.done ? '이야기 끝' : '듣는 중';
        if (p.done) badge = `<em class="ok">${ico(IC.ok)}</em>`;
        if (v.phase === 'vote' && c) lb = NM(c) + '래요';
        aria += ` ${lb}${p.done ? ' 완료' : ''}`;
      }
      const sus = !st && !night() ? v.says.filter(x => x.t === 'sus' && x.p === i).length : 0;
      tile.push(`<button type="button" class="s${i === v.me ? ' me' : ''}${can ? ' can' : ''}${hot ? ' hot' : ''}${st && st.k !== 'deal' && !hot && st.k !== 'vote' ? ' dim' : ''}${st && R.dead.includes(i) && (st.k === 'vote' || st.k === 'end') ? ' out' : ''}" data-i="${i}" data-f="s${i}" style="--c:${ctx.color(i)};${at3(v.n, seatOf(i))}" ${can ? `aria-pressed="${on}"` : ''} ${can || talk ? '' : 'disabled'} aria-label="${esc(aria)}${sus ? ` 의심 ${sus}번` : ''}"><span class="nm">${i === v.me ? '나 · ' : ''}${esc(plain(i))}</span><span class="cd">${cd}${badge}${sus ? `<em class="su">의심 ${sus}</em>` : ''}</span><span class="lb">${lb}</span></button>`);
    }
    const mids = [0, 1, 2].map(k => { const i = v.n + k, can = canPick(i), on = sel.includes(i), hot = st && st.on.includes(i); return `<button type="button" class="s m${can ? ' can' : ''}${hot ? ' hot' : ''}${st && st.k !== 'deal' && !hot ? ' dim' : ''}" data-i="${i}" data-f="s${i}" ${can ? `aria-pressed="${on}"` : ''} ${can ? '' : 'disabled'} aria-label="${midName(i)}${st ? ' ' + NM(st.cur[i]) : ''}"><span class="cd">${st ? face(st.cur[i], st.copy) : pic('back')}</span><span class="lb">${st ? NM(st.cur[i]) : k + 1 + '번'}</span></button>`; }).join('');
    put(ss, tile.join('') + `<div class="mids">${mids}</div>`);
    arrows(!!st && st.k === 'vote');
  }
  const foot = (p, ...b) => `<div class="ft x-act"><p>${tip ? '<b class="x-tip">추천</b> ' : ''}${p}</p>${b.join('')}</div>`;
  const help = () => ctx.hint && mine() && !tip ? `<button type="button" class="btn x-hint" data-a="hint" data-f="hint"${asking ? ' disabled' : ''}>추천</button>` : '';   // 밤에는 아무 근거가 없어서 안 줌
  const feed = () => `<ul class="fd" tabindex="0" aria-label="나온 말">${v.says.length ? v.says.map(x => `<li style="--c:${ctx.color(x.s)}"${x.s === v.me ? ' class="me"' : ''}><b>${nm(x.s)}</b> ${words(x.x)}</li>`).join('') : '<li class="no">아직 아무도 말하지 않았어요. 먼저 이야기를 꺼내 볼까요?</li>'}</ul>`;
  const memoBtn = () => `<button type="button" class="mm" data-a="memo" data-f="memo" aria-pressed="${memo}">${pic(memo ? v.my.deal : 'back')}<span>${memo ? '가리기' : '내 기록'}</span></button>${v.phase === 'talk' && ctx.chat ? '<button type="button" class="btn" data-a="chat" data-f="chat">채팅</button>' : ''}`;
  function panel() {
    if (ended()) {
      const st = stages(), s = st[stage], R = v.reveal, end = s.k === 'end', me = v.me >= 0;
      const mid = end ? `<div class="rz"><h2>${{ village: '마을 편 승리', wolf: R.end.includes('wolf') ? '늑대 편 승리' : '하수인 승리', tanner: '무두장이 승리', both: '마을 편과 무두장이 승리', none: '이긴 사람 없음' }[R.side]}</h2><p>${s.x}</p><p class="my">${me ? (R.win[v.me] ? '나는 이겼어요!' : '나는 졌어요.') + ` 내 마지막 카드는 ${ro(R.cur[v.me])}.` : ''}</p></div>`
        : `<div class="rp"><h2>${s.t}</h2><p>${s.x}</p></div>`;
      return mid + `<div class="ft nav x-act"><p><span class="cn">${stage + 1} / ${st.length}</span>되짚어 보기</p><button type="button" class="btn sm" data-a="prev" data-f="prev" aria-label="이전 장면"${stage ? '' : ' disabled'}>${ico(IC.prev)}</button>${end ? '<button type="button" class="btn wd" data-a="replay" data-f="auto">다시 보기</button>' : `<button type="button" class="btn wd" data-a="auto" data-f="auto">${auto ? '멈추기' : '이어 보기'}</button>`}<button type="button" class="btn sm" data-a="next" data-f="next" aria-label="다음 장면"${end ? ' disabled' : ''}>${ico(IC.next)}</button></div>`;
    }
    if (v.me < 0) return `<div class="rp">${night() ? '<p>구경할 때는 카드가 보이지 않아요. 끝나면 모두 공개돼요.</p>' : feed()}</div>` + foot(night() ? '모두 밤을 보내고 있어요.' : v.phase === 'talk' ? '이야기하는 중이에요.' : '투표하는 중이에요.');
    const my = mine();
    if (night()) {
      const [t, x] = open ? nightText() : ['내 카드를 몰래 확인해요', '카드는 나만 봐요. 화면이 보이지 않게 조심해요.'];
      const look = v.phase === 'look', main = !open ? foot(my ? '먼저 내 카드를 확인해 주세요.' : '다른 분들이 고르면 이어져요.', '<button type="button" class="btn pri" data-a="open" data-f="go">내 카드 보기</button>') : !my ? foot('다른 분들이 고르면 이어져요.')
        : look || !v.legal.kind ? foot('다 봤으면 눌러 주세요.', '<button type="button" class="btn pri" data-a="ok" data-f="go">확인했어요</button>') : foot(ask1(), `<button type="button" class="btn ${sel.length || !v.legal.skip ? 'pri' : 'wd'}" data-a="go" data-f="go"${sel.length ? (ready() ? '' : ' disabled') : v.legal.skip ? '' : ' disabled'}><span>${goLabel()}</span></button>`);
      return `<div class="nt"><button type="button" class="pk" data-a="open" data-f="pk" aria-pressed="${open}" aria-label="${open ? `내 카드 ${NM(v.my.deal)}, 누르면 가려요` : '내 카드 보기'}">${pic(open ? v.my.deal : 'back')}<span>${open ? NM(v.my.deal) : '눌러서 보기'}</span></button><div class="tx"><h2>${t}</h2>${open && look ? knowList() : `<p>${x}</p>`}</div></div>` + main;
    }
    const body = memo ? knowList() : feed();
    if (v.phase === 'talk') return `<div class="tk"><div class="sd">${memoBtn()}</div>${body}</div>` + (my ? foot(tip ? '이제 이야기를 마쳐요.' : v.legal.left ? `한마디를 ${v.legal.left}번 더 할 수 있어요.` : '한마디를 다 했어요.', `<button type="button" class="btn${tip === 'ready' ? ' tipd' : ''}" data-a="ready" data-f="ready">이야기 마치기</button>`, help(), `<button type="button" class="btn pri" data-a="say" data-f="say"${v.legal.left ? '' : ' disabled'}>한마디 하기</button>`) : foot('이야기를 마쳤어요. 다른 분들을 기다려요.'));
    return `<div class="tk"><div class="sd">${memoBtn()}</div>${body}</div>` + (my ? foot(ask1(), help(), `<button type="button" class="btn pri" data-a="go" data-f="go"${sel.length ? '' : ' disabled'}><span>${goLabel()}</span></button>`) : foot(`${v.picked ? nm(v.picked[0]) + '님에게 투표했어요. ' : ''}모두 고르면 한꺼번에 공개해요.`));
  }
  function paint() {
    if (!v || dead) return;
    w.dataset.t = night() ? 'night' : 'day'; w.dataset.p = v.phase; w.toggleAttribute('data-e', ended());
    const uniq = [...new Set(v.roles)];
    put(rs, `<p><b>${night() ? '밤' : v.phase === 'talk' ? '이야기' : v.phase === 'vote' ? '투표' : '결과'}</b>카드 ${v.roles.length}장</p><button type="button" class="rb" data-a="roles" data-f="roles" aria-label="이번 판에 쓰는 역할 ${v.roles.length}장: ${uniq.map(r => NM(r) + (v.roles.filter(x => x === r).length > 1 ? ' ' + v.roles.filter(x => x === r).length + '장' : '')).join(', ')}. 누르면 설명을 봐요">${uniq.map(r => { const c = v.roles.filter(x => x === r).length; return `<span>${pic(r)}${c > 1 ? `<b>${c}</b>` : ''}</span>`; }).join('')}</button>`);
    paintSeats();
    focus();
    if (put(pn, panel())) { const f = pn.querySelector('.fd'); if (f) f.scrollTop = f.scrollHeight; }
  }

  /* ── 창 ── */
  const shut = () => { if (close) { const c = close; close = null; c(); } };
  const showRoles = () => { shut(); close = ctx.sheet(`이번 판의 역할 ${v.roles.length}장`, `<p class="cap">참가자 ${v.n}명에게 한 장씩, 가운데에 3장이 놓여요. 아래 순서대로 밤에 움직여요.</p><ul class="g-wolf-sheet rl">${[...new Set(v.roles)].map(r => `<li>${pic(r)}<div><b>${NM(r)}${v.roles.filter(x => x === r).length > 1 ? ` ${v.roles.filter(x => x === r).length}장` : ''}</b> <span class="tag">${TEAM[ROLE[r][1]]}</span><p>${ROLE[r][2]}</p></div></li>`).join('')}</ul>`); };
  /** 한마디 하기: 말의 꼴을 고르고 → 사람 · 카드 · 역할을 고르면 아래 단추에 문장이 완성됨 */
  function say(o = {}) {
    if (!mine() || v.phase !== 'talk') return;
    shut(); let d = { ...o };
    close = ctx.sheet('한마디 하기', '<div class="g-wolf-sheet sy"></div>', el => {
      const box = el.querySelector('.sy') || el, V = v, others = V.players.map((_, i) => i).filter(i => i !== V.me);
      const b = (f, val, html, on, cls = '') => `<button type="button" class="ch ${cls}" data-k="${f}" data-v="${val}" aria-pressed="${on}">${html}</button>`;
      const facts = V.know.flatMap(k => k.k === 'see' ? [k.at < V.n ? { t: 'saw', p: k.at, r: k.r } : { t: 'mid', c: k.at - V.n, r: k.r }] : k.k === 'rob' ? [{ t: 'rob', p: k.at, r: k.r }] : k.k === 'swap' ? [{ t: 'swap', p: k.at[0], q: k.at[1] }] : k.k === 'draw' ? [{ t: 'draw', c: k.at - V.n }] : k.k === 'now' ? [{ t: 'now', r: k.r }] : []);
      const text = x => { const n1 = nm(x.p), r = x.r && NM(x.r) + (bat(NM(x.r)) ? '이었어요' : '였어요'); return { role: `나는 ${r}`, saw: `${n1}님의 카드를 봤더니 ${r}`, mid: `가운데 ${x.c + 1}번 카드를 봤더니 ${r}`, rob: `${n1}님과 카드를 바꿨더니 ${r}`, swap: `${n1}님과 ${nm(x.q)}님의 카드를 바꿨어요`, draw: `내 카드를 가운데 ${x.c + 1}번 카드와 바꿨어요`, now: `아침에 내 카드를 보니 ${r}`, sus: `${n1}님이 의심스러워요`, trust: `${n1}님을 믿어요` }[x.t]; };
      const draw = () => {
        const need = d.t ? SAY[d.t][1] : '', full = d.t && [...need].every(k => d[k] != null);
        box.innerHTML = !d.t ? `<div class="cs ty">${Object.entries(SAY).filter(([k]) => k !== 'swap' || others.length > 1).map(([k, x]) => b('t', k, x[0], false)).join('')}</div>` + (d.f ? `<h3>내가 밤에 한 일</h3><div class="cs ty">${[{ t: 'role', r: V.my.deal }, ...facts].map((x, i) => b('fact', i, text(x), false)).join('')}</div>` : '<button type="button" class="btn" data-k="f">내 기록에서 골라 말하기</button>') + '<p class="cap">거짓말을 해도 돼요. 모두에게 보이고, 한 말은 지울 수 없어요.</p>'
          : `<button type="button" class="btn sm" data-k="back">다른 말 고르기</button><h3>${SAY[d.t][0]}</h3>`
          + (/p/.test(need) ? `<div class="cs">${others.map(i => b(need === 'pq' ? 'pq' : 'p', i, `<i style="background:${ctx.color(i)}"></i>${nm(i)}`, d.p === i || d.q === i)).join('')}</div>` : '') + (/c/.test(need) ? `<div class="cs">${[0, 1, 2].map(i => b('c', i, `가운데 ${i + 1}번`, d.c === i)).join('')}</div>` : '')
          + (/r/.test(need) ? `<div class="cs">${V.legal.roles.map(r => b('r', r, pic(r) + NM(r), d.r === r, 'ro')).join('')}</div>` : '') + `<div class="pv"><p>${d.tip ? '<b class="x-tip">추천</b> ' : ''}${full ? text(d) : '아직 다 고르지 않았어요.'}</p><button type="button" class="btn pri" data-k="send"${full ? '' : ' disabled'}>이렇게 말하기</button></div>`;
      };
      draw();
      box.addEventListener('click', e => {
        const t = e.target.closest('[data-k]'); if (!t || t.disabled || busy) return; const k = t.dataset.k, x = t.dataset.v, sel1 = `[data-k="${k}"]` + (x != null ? `[data-v="${x}"]` : '');
        if (k !== 'send') delete d.tip; if (k === 'f') d.f = 1; else if (k === 'fact') d = [{ t: 'role', r: V.my.deal }, ...facts][+x]; else if (k === 'back') d = {}; else if (k === 't') d = { t: x, ...(o.p != null && /p/.test(SAY[x][1]) ? { p: o.p } : {}) }; else if (k === 'r') d.r = x; else if (k === 'c' || k === 'p') d[k] = +x;
        else if (k === 'pq') { const i = +x, l = [d.p, d.q].filter(y => y != null), n2 = l.includes(i) ? l.filter(y => y !== i) : [...l.slice(-1), i]; d.p = n2[0]; d.q = n2[1]; if (d.p == null) delete d.p; if (d.q == null) delete d.q; }
        else if (k === 'send') { const { f, tip, ...m } = d; return send({ k: 'say', ...m }, () => { shut(); ctx.sfx('chip'); }); }
        draw(); const g = box.querySelector(sel1) || box.querySelector('button'); if (g) g.focus({ preventScroll: true });
      });
    });
  }
  function person(i) {
    shut(); const list = v.says.filter(x => x.s === i), about = v.says.filter(x => x.s !== i && (x.p === i || x.q === i)), li = x => `<li><b>${nm(x.s)}</b> ${words(x.x)}</li>`, can = mine() && v.phase === 'talk' && i !== v.me;
    close = ctx.sheet(plain(i) + '님', `<div class="g-wolf-sheet pp"><h3>한 말</h3><ul>${list.map(li).join('') || '<li>아직 한 말이 없어요.</li>'}</ul>${about.length ? `<h3>이 사람에 대한 말</h3><ul>${about.map(li).join('')}</ul>` : ''}${can ? '<div class="cs ty"><button type="button" class="ch" data-q="sus">의심스러워요</button><button type="button" class="ch" data-q="trust">믿어요</button><button type="button" class="ch" data-q="saw">카드를 봤어요</button><button type="button" class="ch" data-q="rob">카드를 바꿨어요</button></div>' : ''}</div>`, el => el.querySelectorAll('[data-q]').forEach(b => { b.onclick = () => say({ t: b.dataset.q, p: i }); }));
  }

  /* 지금 할 일과 상관없는 곳은 옅게. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷 */
  let lift = ''; const step = () => v.phase + v.log[0].n;
  function focus() {
    const f = mine() && v.legal && !v.over && lift !== step(), dz = (el, off) => el.classList.toggle('dz', !!(f && off));
    const off = f && v.phase !== 'talk', pals = open ? v.know.flatMap(k => ['wolves', 'boss', 'mason'].includes(k.k) ? k.who : []) : [];
    for (const x of ss.querySelectorAll('.s')) dz(x, off && !x.matches('.me,.can') && !(night() && pals.includes(+x.dataset.i)));
    dz(rs, off);
  }
  for (const t of ['pointerdown', 'click']) w.addEventListener(t, e => { if (!dead && v && (e.target.closest('.dz') || (e.target.closest('.tb') && !e.target.closest('button')))) { lift = step(); focus(); } }, true);

  /** 추천: 엔진의 가장 센 AI 가 할 말 · 투표를 골라만 둠. 보내는 것은 내가 누를 때 */
  function hint() {
    if (asking || busy || !ctx.hint) return; const k = v.phase + v.says.length; asking = true; paint();
    ctx.hint().then(m => { if (dead || !mine() || v.phase + v.says.length !== k) return; if (m.k === 'vote') { sel = [m.t]; tip = 'vote'; } else if (m.k === 'say') { const { k: _, ...o } = m; say({ ...o, tip: 1 }); } else { tip = 'ready'; ctx.toast('추천: 할 말을 다 했으니 이야기를 마쳐요.'); } }, () => ctx.toast('추천을 받지 못했어요. 잠시 뒤 다시 눌러 주세요.', true)).then(() => { asking = false; if (!dead) paint(); });
  }
  /* ── 누르기 ── */
  function send(m, then) {
    if (busy) return; busy = true; w.classList.add('busy');
    ctx.send(m).then(() => { if (then) then(); }, () => {}).finally(() => { busy = false; w.classList.remove('busy'); });
  }
  w.addEventListener('click', e => {
    const s = e.target.closest('.s'), b = e.target.closest('[data-a]');
    if (!v || busy) return;
    if (s && !s.disabled) return canPick(+s.dataset.i) ? pick(+s.dataset.i) : v.phase === 'talk' && person(+s.dataset.i);
    if (!b || b.disabled) return; const a = b.dataset.a;
    if (a === 'roles') return showRoles();
    if (a === 'hint') return hint();
    if (a === 'chat') return ctx.chat && ctx.chat();
    if (a === 'memo') { memo = !memo; return paint(); }
    if (a === 'prev' || a === 'next') { play(false); return go(stage + (a === 'next' ? 1 : -1)); }
    if (a === 'auto') { play(!auto); return paint(); }
    if (a === 'replay') { stage = 0; play(true); return paint(); }
    if (performance.now() < calm) return;                                 // 화면이 막 바뀐 순간의 두 번째 누르기는 버림
    if (a === 'open') { open = !open; sel = []; calm = performance.now() + 450; ctx.sfx('card'); paint(); const c = pn.querySelector('.pk svg'); if (!ctx.reduced && c && c.animate) c.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 180 }); return; }
    if (!mine()) return;
    if (a === 'say') return say();
    if (a === 'ready') return ctx.ask('이야기를 마칠까요? 다시 말할 수 없고, 모두 마치면 바로 투표해요.', '마치기', () => { if (mine() && v.phase === 'talk') send({ k: 'ready' }); });
    if (a === 'ok') return send({ k: 'ok' });
    if (a === 'go') return v.phase === 'vote' ? sel.length === 1 && send({ k: 'vote', t: sel[0] }) : !sel.length ? v.legal.skip && send({ k: 'ok' }) : ready() && send({ k: 'act', at: sel.slice() });
  });
  const ro1 = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (v && v.reveal) { const s = stages()[stage]; arrows(s.k === 'vote'); } }) : null; if (ro1) ro1.observe(tb);

  return {
    update(nv, nr) {
      const first = !v, was = v; v = nv; room = nr;
      const k = v.phase + v.log[0].n;
      if (v.phase !== (was && was.phase) || k !== key) {
        const fresh = !first && was.phase !== v.phase; key = k; tip = ''; sel = []; calm = performance.now() + 450; memo = false;
        if (first || !night()) open = false;
        if (fresh) { shut(); if (v.phase === 'talk') ctx.sfx('turn'); }
        if (v.phase === 'reveal') { stage = 0; play(true); } else if (v.phase === 'over' && (first || was.phase !== 'reveal')) { stage = stages().length - 1; play(false); } else if (v.phase !== 'over') play(false);
      }
      sel = sel.filter(canPick);
      const n = v.says.length ? v.says.at(-1).n : 0; if (!first && n > heard && v.says.at(-1).s !== v.me) ctx.sfx('tick'); heard = n;
      paint();
    },
    destroy() { dead = true; clearTimeout(tm); shut(); if (ro1) ro1.disconnect(); root.innerHTML = ''; },
  };
}

const rules = () => `<h3>목표</h3><p>하룻밤이 지나면 딱 한 번 투표해요. 마을 편은 늑대인간을 찾아 쫓아내고, 늑대 편은 들키지 않아야 해요.</p>
<h3>준비</h3><p>역할 카드는 참가자보다 3장 많아요. 한 장씩 받고 3장은 가운데에 뒤집어 둬요. 이번 판에 쓰는 역할은 화면 위에서 모두 볼 수 있어요.</p>
<h3>밤</h3><p>모두 동시에 고르고, 다 고르면 아래 순서대로 한꺼번에 일어나요. 밤에 할 일이 없는 사람도 확인을 눌러요. 누가 움직였는지 티 나지 않게 하려고요.</p>
<table><tr><th>순서</th><th>역할</th><th>하는 일</th></tr>${['dop', 'wolf', 'minion', 'mason', 'seer', 'robber', 'trouble', 'drunk', 'insom'].map((r, i) => `<tr><td>${i + 1}</td><td>${NM(r)}</td><td>${ROLE[r][2]}</td></tr>`).join('')}<tr><td>–</td><td>사냥꾼</td><td>${ROLE.hunter[2]}</td></tr><tr><td>–</td><td>마을사람</td><td>${ROLE.villager[2]}</td></tr><tr><td>–</td><td>무두장이</td><td>${ROLE.tanner[2]}</td></tr></table>
<ul><li>행동은 처음 받은 역할로 하고, 이기는 편은 <b>마지막에 내 앞에 있는 카드</b>로 정해져요.</li><li>주정뱅이와 도플갱어는 꼭 골라야 하고, 나머지는 안 해도 돼요.</li><li>도플갱어 카드를 갖게 된 사람은 도플갱어가 따라 한 역할이 돼요. 불면증환자를 따라 했다면 맨 마지막에 내 카드를 다시 봐요.</li></ul>
<h3>낮</h3><p>제한 시간 동안 자유롭게 이야기해요. 거짓말을 해도 돼요. ‘한마디 하기’로 역할과 본 것을 알리고, 채팅도 쓸 수 있어요. 모두 이야기를 마치면 바로 투표해요.</p>
<h3>투표</h3><p>모두 동시에 한 명을 골라요. 가장 많은 표를 받은 사람이 쫓겨나요. 동점이면 모두 쫓겨나고, 모두 한 표 이하면 아무도 쫓겨나지 않아요. 사냥꾼이 쫓겨나면 사냥꾼이 고른 사람도 함께 나가요.</p>
<h3>누가 이기나요</h3><ul><li><b>마을 편</b>: 늑대인간이 한 명이라도 쫓겨나면 이겨요. 참가자 가운데 늑대인간이 없다면 아무도 쫓겨나지 않아야 이겨요.</li><li><b>늑대 편</b>: 늑대인간이 있고, 한 명도 쫓겨나지 않으면 이겨요. 단, 무두장이가 쫓겨나면 이기지 못해요.</li><li><b>하수인</b>: 늑대 편이에요. 늑대인간이 아무도 없으면, 나 말고 다른 사람이 쫓겨나야 이겨요.</li><li><b>무두장이</b>: 내가 쫓겨나면 이겨요. 이때 늑대인간도 함께 쫓겨났다면 마을 편도 이겨요.</li></ul>
<h3>화면 보는 법</h3><p>내 차례에는 지금 볼 곳만 또렷하고 나머지는 옅어요. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷해져요. 이야기하는 동안에는 모두 또렷해요.</p>`;
export default { fit: true, mount, rules };
