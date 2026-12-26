/* 외계 신호 탐사 — 게임판 화면 2. 규칙 판정은 서버가 하고, 여기서는 view 를 그리고 legal 에 있는 수(m)만 그대로 보냄 (view / move 설명: 규격.txt 의 signal)
 * 흐름: 행동 고르기(S.go) → 대상 고르기(S.pick) → 맨 아래 확인 단추. 원반은 언제나 v.wheel · v.rot 로, 자리는 v.spaces 로 그림. 그림은 모두 직접 그린 것 */
const IC = {
  cr: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4.500a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11z"/>',
  en: '<path d="M14 1L4 14h6.500L9 23l11-13.500h-7z"/>',
  pub: '<path d="M2 8.500h5L17 3v18L7 15.500H2zM19 8c3 1.500 3 6.500 0 8z"/>',
  data: '<path d="M12 1.500 21.500 7v10L12 22.500 2.500 17V7zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" fill-rule="evenodd"/>',
  card: '<path fill-rule="evenodd" d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1 4v5h8V6z"/>',
  acard: '<path fill-rule="evenodd" d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm5 4.500c-2.600 0-4 1.900-4 4.200 0 3 2.200 5.800 4 5.800s4-2.800 4-5.800c0-2.300-1.400-4.200-4-4.200z"/>',
  income: '<path d="M4 15h16v6H4zM12 2l6 7h-4v4h-4V9H6z"/>',
  scale: '<path d="M12 2c6 3 8 8 8 11 0 5-4 9-8 9s-8-4-8-9c0-3 2-8 8-11zm0 5c-2 2-3.500 4.500-3.500 6.500 0 2 1.500 3.500 3.500 3.500z"/>',
  sig: '<path class="l" d="M4 5c0 8 7 15 15 15L4 5zM9 15l-3 6h7M14 9a4 4 0 0 0-3-3M19 9a9 9 0 0 0-8-8"/>',
  moss: '<path d="M2 21c0-4 2-6 5-6 0-5 2-8 6-8s6 3 6 7c2 1 3 4 3 7z"/><path class="l" d="M9 6 8 2M13 5V1M17 7l2-4"/>',
  star: '<path d="M12 1.500l3.200 6.800 7.300 1-5.300 5.200 1.300 7.400L12 18.300l-6.500 3.600 1.300-7.400L1.500 9.300l7.300-1z"/>',
  radio: '<path class="l" d="M2 12c2-8 4-8 5 0s3 8 5 0 3-8 5 0 3 8 5 0"/>', bio: '<path d="M3 21C2 9 9 3 21 3c.5 11-6 17-14 15l6-7-8 6z"/>', math: '<path class="l" d="M18 5H6l7 7-7 7h12"/>', any: '<path class="l" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v8M8 12h8"/>',
  launch: '<path d="M12 1c4 3 5 7 5 11l3 4v4l-5-2H9l-5 2v-4l3-4c0-4 1-8 5-11zm0 6a2.200 2.200 0 1 0 0 4.400A2.200 2.200 0 0 0 12 7z" fill-rule="evenodd"/>',
  orbit: '<circle cx="12" cy="12" r="5"/><path class="l" d="M3 17c-3-3 14-15 18-10s-14 15-18 10z"/>', land: '<path d="M8 3h8v7H8z"/><path class="l" d="M9 10l-4 8M15 10l4 8M12 10v5M3 21h18"/>',
  scan: '<path class="l" d="M4 5c0 8 7 15 15 15L4 5zM9 15l-3 6h7M14 9a4 4 0 0 0-3-3M19 9a9 9 0 0 0-8-8"/>', analyze: '<path class="l" d="M4 4h16v12H4zM8 21h8M12 16v5M7 11l3-3 3 3 4-4"/>', play: '<path fill-rule="evenodd" d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1 4v5h8V6z"/>',
  tech: '<path fill-rule="evenodd" d="M6 6h12v12H6zm3 3v6h6V9z"/><path class="l" d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>', pass: '<path class="l" d="M5 5l7 7-7 7M12 5l7 7-7 7"/>',
  move: '<path class="l" d="M4 12h15M13 6l6 6-6 6"/>', place: '<path class="l" d="M12 3v10M8 9l4 4 4-4M4 17v4h16v-4"/>', mission: '<path class="l" d="M4 12.500l5.500 5.500L20 6.500"/>', trade: '<path class="l" d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>', buy: '<path class="l" d="M12 5v14M5 12h14"/>', corner: '<path class="l" d="M5 4h14v16H5zM5 11l7-7"/>', deliver: '<path class="l" d="M12 21v-9M12 12C5 12 4 7 4 4c6 0 8 3 8 8zM12 14c0-4 3-6 8-6 0 4-3 6-8 6z"/>',
  back: '<path class="l" d="M15 5l-7 7 7 7"/>', plus: '<path class="l" d="M12 5v14M5 12h14"/>', all: '<path class="l" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', spin: '<path class="l" d="M5 12a7 7 0 1 0 3-5.700M8 2v5h5"/>', map: '<circle class="l" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>', goal: '<path class="l" d="M6 3h12v6a6 6 0 0 1-12 0zM12 15v5M8 21h8"/>', alien: '<path fill-rule="evenodd" d="M12 2c-5 0-8 3.500-8 8 0 5.500 4.500 12 8 12s8-6.500 8-12c0-4.500-3-8-8-8zM7 10c2 0 4 1.500 4 4-2.500 0-4-1.500-4-4zm10 0c0 2.500-1.500 4-4 4 0-2.500 2-4 4-4z"/>', me: '<path class="l" d="M3 5h18v14H3zM3 14h18M8 14v5M13 14v5"/>'
};
const SHAPE = ['<circle cx="12" cy="12" r="9.500"/>', '<path d="M3 3h18v18H3z"/>', '<path d="M12 1.500L23.200 21.500H.8z"/>', '<path d="M12 .8L23.200 12 12 23.200.8 12z"/>'];
/* 별 색마다 다른 모양 */
const STAR = { R: IC.star, Y: '<path d="M12 0l3.200 8.800L24 12l-8.800 3.200L12 24l-3.200-8.800L0 12l8.800-3.200z"/>', B: '<path d="M12 1l3 5.500h6.500L18.200 12l3.300 5.500H15L12 23l-3-5.500H2.500L5.800 12 2.500 6.500H9z"/>', K: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12z"/>' };
const NAME = { cr: '자금', en: '에너지', pub: '인지도', data: '데이터', card: '카드', scale: '비늘' }, TR = { radio: '전파', bio: '생체', math: '수식' }, TK = ['radio', 'bio', 'math'], CHAR = { mercury: '수', venus: '금', earth: '지', mars: '화', jupiter: '목', saturn: '토', uranus: '천', neptune: '해' };
const KIND = { rock: '소행성', comet: '혜성', earth: '지구', empty: '빈 우주' }, TYPE = { i: '즉시', m: '임무', t: '지켜보기', e: '끝 점수', s: '운반', l: '답장', r: '이끼' };
/* 주요 행동: [단추 이름, 확인 단추, 설명] */
const MAIN = {
  launch: ['발사', '발사하기', '지구에 탐사선을 띄워요. 이어서 자유 행동으로 움직일 수 있어요.'], orbit: ['궤도', '궤도 들어가기', '행성에 있는 탐사선이 궤도선이 돼요.'], land: ['착륙', '착륙하기', '행성에 있는 탐사선이 내려앉아 생체 흔적을 찾아요.'], scan: ['스캔', '스캔하기', '지구 쪽 구역에 신호 1개, 펼친 카드 1장을 버리고 그 색 구역에 신호 1개를 놓아요.'],
  analyze: ['분석', '분석하기', '꽉 찬 컴퓨터를 비우고 수식 흔적을 찾아요.'], play: ['카드', '카드 쓰기', '손패 1장을 비용을 내고 써요.'], tech: ['기술', '연구하기', '태양계가 먼저 돌고, 고른 기술과 보너스를 받아요.'], pass: ['마치기', '라운드 마치기', '이번 라운드에서 빠져요. 손패를 4장까지 줄이고 마감 카드 1장을 받아요.']
};
const FREE = {
  move: ['이동', '이동하기', '에너지 1', (p) => (p.probes.length ? '에너지가 모자라요' : '우주에 있는 탐사선이 없어요')], place: ['데이터', '놓기', '컴퓨터로', (p) => (p.data ? '놓을 칸이 없어요' : '데이터가 없어요')], mission: ['임무', '완수하기', '조건 채움', () => '지금 완수할 수 있는 임무가 없어요'], deliver: ['홀씨', '전하기', '도착', () => '도착한 홀씨 주머니가 없어요'],
  trade: ['교환', '바꾸기', '2 → 1', () => '같은 것이 2개 있어야 해요'], buy: ['카드 사기', '카드 사기', '인지도 3', () => '인지도 3이 있어야 해요'], corner: ['버리기', '버리고 받기', '모서리', () => '손패가 없어요']
};
const TABS = [['sky', '지도', 'map'], ['cards', '카드', 'card'], ['plan', '행성', 'orbit'], ['tech', '기술', 'tech'], ['alien', '종족', 'alien'], ['mine', '내 판', 'me'], ['goal', '목표', 'goal']];
/* 고르기 종류 → 고르는 곳(없으면 목록 창), 확인 단추 말, 기다리는 사람에게 보일 말, 한 줄 도움말 */
const PICK = {
  move: ['sky', '이동하기', '탐사선 옮길 곳을', '빛나는 칸을 누르거나 아래에서 골라요.'], sig: ['sky', '신호 놓기', '신호 놓을 구역을', '빛나는 구역을 누르거나 아래에서 골라요.'], rowsig: ['sky', '신호 놓기', '신호 놓을 구역을', '카드를 버리고 그 색 구역에 놓아요.'], scan: ['sky', '신호 놓기', '스캔할 구역을', '빛나는 구역을 누르거나 아래에서 골라요.'], order: ['sky', '먼저 정산', '먼저 정산할 구역을', '구역이 여럿 찼어요.'],
  trace: ['alien', '흔적 남기기', '흔적 남길 칸을', '빛나는 칸을 눌러요.'], tech: ['tech', '연구하기', '기술을', '기술을 눌러요.'], goal: ['goal', '표식 놓기', '황금 목표판을', '먼저 고를수록 점수가 커요.'], slot: ['mine', '여기에 넣기', '연산 보드 자리를', '빛나는 칸을 눌러요.'], land: ['plan', '착륙하기', '착륙할 곳을', '행성이나 위성을 눌러요.'], orbit: ['plan', '궤도 들어가기', '궤도를', '행성을 눌러요.'],
  income: ['', '수입으로 깔기', '수입 카드를', '깐 카드의 효과는 못 쓰고, 적힌 자원을 지금과 라운드마다 1씩 받아요.'], drop: ['', '버리기', '버릴 카드를', '손패는 4장까지 남길 수 있어요.'], card: ['', '가져오기', '카드를', '손패로 가져와요.'], acard: ['', '가져오기', '종족 카드를', '손패로 가져와요.'], offer: ['', '가져오기', '라운드 마감 카드를', '다음 라운드부터 쓸 수 있어요.'],
  color: ['', '고르기', '흔적 종류를', ''], sample: ['', '가져가기', '홀씨를', ''], hit: ['', '채우기', '채울 칸을', ''], gift: ['', '받기', '메아리새 선물을', '선물마다 한 번만 고를 수 있어요.'], risk: ['', '카드 내기', '이끼 카드를', '번짐이 가장 큰 사람은 끝날 때 10%를 잃어요.']
};
const svg = (s, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`, ic = (k, c) => svg(IC[k], c), f1 = (n) => +n.toFixed(1), K = (m) => JSON.stringify(m);
const jong = (s) => { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };

/* ── 태양계 좌표: 구역 s 의 가운데 = 12시에서 시계 방향 s×45°, 고리 r 의 안팎 = ED[r-1]..ED[r] ── */
const ED = [25, 70, 113, 155, 197], SB = 203, SO = 257, mid = (r) => (ED[r - 1] + ED[r]) / 2, pt = (R, s) => [R * Math.sin(s * Math.PI / 4), -R * Math.cos(s * Math.PI / 4)], xy = (R, s) => pt(R, s).map(f1).join(' ');
const arc = (a, b, s, w = .5) => `M${xy(b, s - w)}A${b} ${b} 0 0 1 ${xy(b, s + w)}L${xy(a, s + w)}A${a} ${a} 0 0 0 ${xy(a, s - w)}Z`;
const BALL = { mercury: [13, '#CFC4B6', '#A89B8B'], venus: [14.5, '#F0CF86', '#CFA557'], earth: [15, '#8CC6F5', '#5DA56B'], mars: [14, '#F09A78', '#C9603F'], jupiter: [18, '#EBC49A', '#C28D5E'], saturn: [14.5, '#F0DCA6', '#CBAF6B'], uranus: [15.5, '#AEE6E8', '#74BFC6'], neptune: [15.5, '#A9BEFA', '#6D86DC'] };
function ball(k, r) {
  const [R0, a, b] = BALL[k], R = r || R0, q = R / R0, id = k;
  const deco = { jupiter: `<path d="M${-R * .93} ${-R * .35}H${R * .93}M${-R * .99} ${R * .08}H${R * .99}M${-R * .88} ${R * .47}H${R * .88}" stroke="${b}" stroke-width="${2.6 * q}" fill="none"/>`, earth: `<path d="M${-R * .8} ${-R * .3}q${R * .5} ${-R * .6} ${R * .8} ${-R * .1}t${-R * .3} ${R * .6}zM${R * .1} ${R * .3}q${R * .6} ${-R * .5} ${R * .75} 0t${-R * .5} ${R * .5}z" fill="${b}"/>` }[id] || `<path d="M${R * .5} ${-R * .866}A${R} ${R} 0 0 1 ${-R * .7} ${R * .714}A${R * 1.25} ${R * 1.25} 0 0 0 ${R * .5} ${-R * .866}Z" fill="${b}"/>`;
  return `<circle r="${R}" fill="${a}"/>${deco}${k === 'saturn' ? `<path d="M${-R * 1.55} ${R * .32}C${-R * 1.9} ${-R * .2} ${-R} ${-R * .3} ${-R * .9} ${-R * .3}M${R * .9} ${-R * .3}C${R * 1.9} ${-R * .5} ${R * 1.6} ${R * .5} 0 ${R * .55}S${-R * 1.7} ${R * .5} ${-R * 1.55} ${R * .32}" fill="none" stroke="#F7EBC8" stroke-width="${2.2 * q}"/>` : ''}`;
}
const WHALE = '<path class="wh" d="M-19 1C-17-11-2-14 8-5l9-7 1 12c-2 9-14 14-24 11-8-2-13-5-13-10z"/><path d="M-19 1c6 4 14 6 22 3" fill="none" stroke="#1C5566" stroke-width="1.600"/><circle cx="-11" cy="-2" r="1.700" fill="#0B2530"/>';
const THING = { rock: '<path class="rk" d="M-14-3l5-5 6 2 1 6-7 4zM3-13l7 1 3 6-5 5-7-3zM2 4l8-2 5 6-4 6-8-1zM-11 7l5-2 4 4-3 5-6-1z"/>', comet: '<path class="tl" d="M-3-3 17-15 6 2 15 1 1 8z"/><circle class="cm" cx="-4" cy="4" r="6.500"/>' };
/* 종족 그림 (직접 그림, 48칸) */
const BEING = {
  seed: '<path class="l" d="M24 46V26M24 26 8 14M24 26 14 6M24 26V4M24 26 34 6M24 26 40 14"/><circle cx="8" cy="13" r="3"/><circle cx="14" cy="5" r="3"/><circle cx="24" cy="3.500" r="3"/><circle cx="34" cy="5" r="3"/><circle cx="40" cy="13" r="3"/><path d="M18 32c4-3 8-3 12 0 0 8-3 12-6 14-3-2-6-6-6-14z"/>',
  lamp: '<path class="l" d="M24 2v6M14 12h20M16 40h16M24 40v6"/><path fill-rule="evenodd" d="M14 14h20l3 12-3 12H14l-3-12zm10 5c-4 5-5 7-5 9a5 5 0 0 0 10 0c0-2-1-4-5-9z"/>',
  whale: '<path fill-rule="evenodd" d="M3 24C5 10 22 6 33 15l10-9 1 15c-3 13-17 20-29 16C7 34 3 30 3 24zm10-4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/><path class="l" d="M10 6c0 3 4 3 4 6M18 3c0 3-4 4-4 8"/>',
  echo: '<path d="M8 26c0-9 7-14 15-13l3-7 5 8c8 3 12 9 14 18-7-2-9 0-12 4-5 6-16 6-21 0-3-3-4-6-4-10z"/><circle cx="18" cy="21" r="2" fill="#101A33"/><path class="l" d="M3 20c-2 4-2 9 0 13M28 44v-4M20 44v-4"/>',
  moss: '<path d="M4 40c0-7 4-10 8-10 0-7 5-12 11-12s10 4 11 10c6 0 10 5 10 12z"/><path class="l" d="M15 18c-1-5 1-9 4-12M24 15c0-5 2-8 6-11M33 21c2-4 5-6 9-7"/><circle cx="19" cy="31" r="2.200" fill="#101A33"/><circle cx="28" cy="31" r="2.200" fill="#101A33"/>',
};
/* 카드 그림: 효과의 첫 갈래로 고르는 작은 장면 */
const ART = { launch: '<path d="M60 6c6 5 8 11 8 17l5 6v5l-8-3h-10l-8 3v-5l5-6c0-6 2-12 8-17z"/><path class="l" d="M56 36l-2 6M64 36l2 6"/>', move: '<path class="l" d="M12 34C36 8 70 6 104 16"/><path d="M104 8l8 9-11 5z"/><circle cx="20" cy="27" r="4"/>', orbit: '<circle cx="60" cy="23" r="12"/><path class="l" d="M34 32c-12-8 40-34 52-22S46 42 34 32z"/>', land: '<path d="M0 38q30-9 60-3t60-4v13H0z"/><path d="M52 12h16v10H52z"/><path class="l" d="M54 22l-7 12M66 22l7 12"/>', sig: '<path d="M44 8c0 16 13 28 29 28L44 8z"/><path class="l" d="M54 31l-6 11h17M70 16a8 8 0 0 0-7-7M80 16A18 18 0 0 0 64 1"/>', trace: '<path d="M38 38C36 18 52 6 82 6 83 26 68 40 48 35l16-16-20 15z"/>', tech: '<path fill-rule="evenodd" d="M46 10h28v26H46zm7 7v12h14V17z"/><path class="l" d="M53 4v6M67 4v6M53 36v6M67 36v6M38 17h8M38 29h8M74 17h8M74 29h8"/>', data: '<path class="l" d="M20 36l14-14 12 8 16-20 14 12 22-14"/><circle cx="34" cy="22" r="3"/><circle cx="62" cy="10" r="3"/><circle cx="76" cy="22" r="3"/>', star: '<path class="l" d="M60 22c0-8 14-8 14 2s-18 16-28 6 2-28 20-26 30 18 20 32"/><circle cx="60" cy="22" r="4"/>' };
const artOf = (c) => { const k = [].concat(...(c.fx || []), ...(c.circ || []).map((x) => x.on || '')).join(' '); return /launch/.test(k) ? 'launch' : /land/.test(k) ? 'land' : /orbit/.test(k) ? 'orbit' : /sig|scan/.test(k) ? 'sig' : /move/.test(k) ? 'move' : /tech/.test(k) ? 'tech' : /trace/.test(k) ? 'trace' : /data/.test(k) ? 'data' : 'star'; };

function mount(root, ctx) {
  const { esc, color } = ctx, $ = (q) => root.querySelector(q), nm = (i) => esc(ctx.name(i)), say = (t) => esc(t).replace(/\{p(\d)\}/g, (_, i) => nm(+i));
  let v = null, busy = false, dead = false, ctxKey = '', evN = -1, lift = '', okAt = 0, shut = null, sel = [], first = true;
  const S = { go: '', pick: null, tab: 'sky', see: null, sure: false, all: false, tip: '' }, acc = [0, 0, 0], pacc = {};
  root.innerHTML = `<div class="sg"><ol class="who" aria-label="참가자"></ol>
  <div class="skyb"><svg class="sky" viewBox="-260 -260 520 520" role="img"><g class="wd"><g class="base"></g><g class="over"></g></g></svg><p class="nx"></p><p class="news" role="status"></p><button type="button" class="zb" data-a="zoom"></button></div>
  ${TABS.slice(1).map(([k, t]) => `<section class="pane p-${k}" aria-label="${t}"></section>`).join('')}<section class="pane p-pick" aria-label="고르기"></section><div class="fxl" aria-hidden="true"></div>
  <nav class="tabs7" aria-label="볼 곳">${TABS.map(([k, t, i]) => `<button type="button" data-tab="${k}">${ic(i)}<span>${t}</span></button>`).join('')}</nav>
  <div class="res" aria-label="내 자원"></div><section class="dock x-act" aria-label="할 일"></section></div>`;
  const sg = $('.sg'), sky = $('.sky'), wd = $('.wd');

  /* 바뀐 곳만 다시 그림. 초점과 민 자리는 지킴 */
  const seen = new Map();
  function set(q, html) {
    const el = $(q); if (seen.get(q) === html) return; seen.set(q, html);
    const f = document.activeElement, k = f && el.contains(f) && (f.dataset.o ? `[data-o='${CSS.escape(f.dataset.o)}']` : f.dataset.k ? `[data-k="${f.dataset.k}"]` : ''), top = el.scrollTop, sc = [...el.querySelectorAll('[data-sc]')].map((x) => [x.scrollLeft, x.scrollTop]);
    const had = f && el.contains(f); el.innerHTML = html; el.scrollTop = top; el.querySelectorAll('[data-sc]').forEach((x, i) => { if (sc[i]) { x.scrollLeft = sc[i][0]; x.scrollTop = sc[i][1]; } });
    if (had) { const n = (k && el.querySelector(k)) || $('.dock [data-k=ok]:not(:disabled)') || $('.dock button:not(:disabled)'); if (n) n.focus({ preventScroll: true }); }
  }

  /* ── 조각 ── */
  const sh = (i, c = '') => `<svg class="ic sh ${c}" viewBox="-1 -1 26 26" style="--c:${color(i)}" aria-hidden="true">${SHAPE[i % 4]}</svg>`, tok = (i) => (i === -2 ? `<span class="nt" role="img" aria-label="다른 연구팀"></span>` : `<span role="img" class="tkw" aria-label="${nm(i)}">${sh(i)}</span>`);
  const me = () => v.players[v.me], card = (id) => v.cards[id], P = (id) => v.planets.find((x) => x.id === id), Sx = (i) => v.sectors[i];
  const star = (c, t = '') => `<span class="st s-${c}">${svg(STAR[c])}${t}</span>`;
  const cost = (c, words) => Object.keys(c || {}).filter((k) => c[k]).map((k) => { const p = me(), bad = p && (k === 'card' ? p.handN : p[k]) < c[k]; return `<span class="co${bad ? ' bad' : ''}">${ic(k)}${words ? NAME[k] + ' ' : `<i class="vh">${NAME[k]} </i>`}${c[k]}</span>`; }).join('');
  /* 보상을 그림으로. 모르는 것이 섞이면 글로 */
  function fxs(fx, text) {
    if (!fx) return '<span class="shut">닫힘</span>'; const out = [];
    for (const [k, a] of fx) {
      if (k === 'vp') out.push(`<b class="vp">${a}점</b>`); else if (['cr', 'en', 'pub', 'data', 'scale', 'card', 'acard'].includes(k)) out.push(`<span class="fi">${ic(k)}${a > 1 ? a : ''}</span>`); else if (k === 'draw') out.push(`<span class="fi">${ic('card', 'dk')}${a > 1 ? a : ''}</span>`); else if (k === 'income') out.push(`<span class="fi">${ic('income')}</span>`);
      else if (k === 'sig') out.push(`<span class="fi">${ic('sig')}${CHAR[a] || ''}${STAR[a] ? svg(STAR[a], 's-' + a) : ''}</span>`); else if (k === 'trace') out.push(`<span class="fi">${ic(IC[a] ? a : 'any', 't-' + a)}</span>`); else return `<span class="tx">${esc(text || '')}</span>`;
    }
    return `<span class="fxs" role="img" aria-label="${esc(text || '')}">${out.join('')}</span>`;
  }

  /* ── 지금 고를 수 있는 것 ── */
  const L = () => v.legal, mainOf = (a) => L().main.find((x) => x.a === a), freeOf = (a) => L().free.filter((x) => x.a === a);
  const wrap = (o) => ({ ok: true, why: '', ...o, key: K(o.m) });
  function valid(go) { if (!v.legal) return false; const [k, a] = go.split(':'); return k === 'main' ? !!mainOf(a) : k === 'free' ? (a ? freeOf(a).length > 0 : true) : k === 'card' ? v.hand.includes(a) : false; }
  function now() {   // {a 종류, where 고르는 곳, verb, opts, none 그만두기, hint, title}
    if (!v || !v.legal) return null; const [k, a] = S.go.split(':');
    if (k === 'main') { const x = mainOf(a), w = { orbit: 'plan', land: 'plan', tech: 'tech' }[a] || (a === 'play' ? '' : 'sky'); return { a, main: x, where: w, verb: MAIN[a][1], opts: x.targets.map(wrap), hint: a === 'pass' && v.round === v.rounds ? '마지막 라운드예요. 이번 라운드에서 빠지고 끝나기를 기다려요.' : MAIN[a][2], title: a === 'pass' ? '라운드 마치기' : a === 'play' ? '쓸 카드를 골라 주세요' : a === 'tech' ? '연구할 기술을 골라 주세요' : a === 'land' ? '착륙할 곳을 골라 주세요' : a === 'orbit' ? '어느 궤도에 들어갈까요?' : x.name }; }
    if (k === 'free' && a) return { a, free: 1, where: { move: 'sky', place: 'mine' }[a] ?? (a === 'buy' ? 'sky' : ''), verb: FREE[a][1], opts: freeOf(a).map(wrap), hint: '', title: { move: '탐사선을 어디로 옮길까요?', place: '데이터를 어디에 놓을까요?', mission: '완수할 임무를 골라 주세요', deliver: '전할 홀씨를 골라 주세요', trade: '무엇을 바꿀까요?', buy: '카드를 1장 살까요?', corner: '버릴 카드를 골라 주세요' }[a] };
    if (S.go || !v.legal.choice) return null; const C = v.legal.choice, D = PICK[C.kind] || ['', '고르기', '', ''], all = C.options.map(wrap);
    return { a: C.kind, choice: C, where: D[0], verb: D[1], hint: D[3], title: C.prompt, none: all.find((o) => o.m.v === 'none'), opts: all.filter((o) => o.m.v !== 'none') };
  }
  const paneOf = (N) => (N ? N.where || 'pick' : 'sky');
  const find = (N, f) => N && (N.opts.filter(f).find((o) => o.ok) || N.opts.find(f)), on = (o) => !!o && o.key === S.pick;
  /* 게임판 위의 자리: 고를 수 있으면 단추, 아니면 그냥 칸 */
  const spot = (o, cls, html, label) => (o ? `<button type="button" class="${cls} can${on(o) ? ' on' : ''}${o.ok ? '' : ' no'}" data-o="${esc(o.key)}" aria-pressed="${on(o)}"${label ? ` aria-label="${esc(label)}${o.ok ? '' : ' · ' + esc(o.why)}"` : ''}>${html}</button>` : `<div class="${cls}">${html}</div>`);

  /* ── 카드 ── */
  const prog = (c, s) => { const p = v.players[s]; if (!p) return ''; if (c.type === 'm') return `<span class="pg">지금 ${Math.min(p.m[c.k] || 0, c.need)}/${c.need}</span>`; if (c.type === 't') { const t = p.trg[c.id] || []; return `<span class="pg">${c.circ.map((x, i) => `<i class="${t.includes(i) ? 'f' : ''}"></i>`).join('')}<span class="vh">${t.length}/${c.need}</span></span>`; } if (c.type === 'e' && p.m[c.k] !== undefined) return `<span class="pg">지금 ${Math.min(c.cap || 99, Math.floor(p.m[c.k] / (c.need || 1)) * (c.rate || 0))}점</span>`; return ''; };
  const priceOf = (c) => (c.cost === undefined ? '' : `<span class="pr ${c.pay || 'cr'}">${ic(c.pay || 'cr')}${c.cost}</span>`);
  function face(c, o = {}) {   // 큰 카드
    return `<span class="ct">${priceOf(c)}<b>${esc(c.name)}</b></span><span class="ar s-${c.color || 'A'}"><svg viewBox="0 0 120 44" aria-hidden="true"><circle cx="14" cy="10" r="1.300"/><circle cx="98" cy="34" r="1.500"/><circle cx="30" cy="38" r="1"/><circle cx="108" cy="8" r="1"/>${ART[artOf(c)]}</svg><em>${TYPE[c.type] || ''}</em></span><span class="tx">${esc(c.text)}</span>${o.prog !== undefined ? prog(c, o.prog) : ''}${c.fact && !o.short ? `<span class="fa">${esc(c.fact)}</span>` : ''}${c.corner ? `<span class="ft"><span>${ic('corner')}버리면 ${esc(c.cornerText)}</span>${star(c.color, esc(c.colorName))}<span>${ic('income')}수입 ${esc(c.incomeName)}</span></span>` : ''}`;
  }
  const tile = (id, o = {}) => { const c = card(id); if (!c) return ''; return `<button type="button" class="tl s-${c.color || 'A'}${S.go === 'card:' + id || S.see === id ? ' on' : ''}" data-card="${id}" data-k="t${id}"><span class="ct">${priceOf(c)}<b>${esc(c.name)}</b></span><span class="tf">${c.color ? svg(STAR[c.color], 's-' + c.color) : ''}<em>${TYPE[c.type]}</em>${o.prog !== undefined ? prog(c, o.prog) : c.corner ? `<span class="fi">${ic(c.corner)}</span><span class="fi">${ic('income')}${ic(c.income)}</span>` : ''}</span></button>`; };

  /* ── 판들 ── */
  function whoHtml() {
    return v.players.map((p, i) => `<li><button type="button" class="wc x-p${v.pend.includes(i) ? ' on' : ''}${i === v.me ? ' me' : ''}${p.passed ? ' ps' : ''}" style="--c:${color(i)}" data-who="${i}" aria-label="${nm(i)} ${p.score}점${p.passed ? ' · 라운드 마침' : ''}${i === v.first ? ' · 시작 사람' : ''}. 자세히 보기">${sh(i)}<span class="wn">${i === v.me ? '나' : nm(i)}${i === v.first ? '<em>선</em>' : ''}</span><b class="sc" data-s="${i}">${p.score}<i>점</i></b><span class="wr">${['cr', 'en', 'pub', 'data', 'card'].map((k) => `<span>${ic(k)}${k === 'card' ? p.handN : p[k]}</span>`).join('')}</span>${p.passed ? '<span class="pz">마침</span>' : ''}</button></li>`).join('');
  }
  function resHtml() {
    if (v.me < 0) return `<span class="rd">${v.round}/${v.rounds} 라운드</span>`; const p = me(), x = (k, n, m, i) => `<span class="ri" role="img" aria-label="${NAME[k] || m} ${n}${m && NAME[k] ? m : ''}">${ic(i || k)}<b>${n}</b>${m && NAME[k] ? `<small>${m}</small>` : ''}<em>${NAME[k] || m}</em></span>`;
    return x('cr', p.cr) + x('en', p.en) + x('pub', p.pub, '/10') + x('data', p.data, '/' + v.computer.dataMax) + x('comp', p.up + '/' + v.computer.up, '컴퓨터', 'analyze') + (v.whale || p.scale ? x('scale', p.scale) : '') + `<span class="rd">${v.round}/${v.rounds}<span> 라운드</span></span>`;
  }
  function planHtml(N) {
    const pick = N && N.where === 'plan' ? N : null;
    return `<h3 class="ph3">행성<small><span>궤도</span><span>착륙</span></small></h3><div class="pls">${v.planets.map((p) => {
      const o = pick && (N.a === 'orbit' ? find(N, (x) => x.planet === p.id) : null), l = pick && N.a === 'land' ? find(N, (x) => x.planet === p.id && x.to === p.id) : null;
      return `<div class="pl"><button type="button" class="ph" data-see="p:${p.id}" data-k="p${p.id}"><svg viewBox="-24 -20 48 40" aria-hidden="true">${p.id === 'whale' ? WHALE : ball(p.id)}</svg><b>${p.name}</b><small>고리 ${p.ring} · ${Sx(p.sector).name}</small></button><div class="sps">
      ${spot(o, 'sp', `<i>궤도</i>${fxs(p.orbFx, p.orbText)}${p.firstOrb ? `<span class="fs"><u>첫 </u>+${esc(p.firstOrb)}</span>` : ''}<span class="tks">${p.orbiters.map(tok).join('')}</span>`, `${p.name} 궤도: ${p.orbText}`)}
      ${spot(l, 'sp', `<i>착륙</i>${fxs([...p.landFx, ['trace', 'bio']], p.landText)}${p.firstLand.map((d, i) => { const left = p.id === 'mercury' || p.firstLand.length === 1 ? p.firstLeft > 0 : i >= p.firstLand.length - (p.firstLeft ? p.firstLand.length - p.firstLand.indexOf(p.firstLeft) : 0); return `<span class="fs${left ? '' : ' x'}"><u>첫 </u>${ic('data')}${d}</span>`; }).join('')}<span class="tks">${p.landers.map(tok).join('')}</span>`, `${p.name} 착륙: ${p.landText}`)}
      ${p.moons.map((m) => spot(pick && N.a === 'land' ? find(N, (x) => x.planet === p.id && x.to === m.id) : null, 'sp mo', `<i>${m.name}</i>${m.by >= 0 ? tok(m.by) : fxs(m.fx, m.text)}`, `${p.name} 위성 ${m.name}: ${m.text}`)).join('')}</div></div>`;
    }).join('')}</div>`;
  }
  const TG = { p1: 'launch', p2: 'move', p3: 'land', p4: 'orbit', t1: 'sig', t2: 'pub', t3: 'card', t4: 'launch', c1: 'cr', c2: 'en', c3: 'card', c4: 'pub' };
  function techHtml(N) {
    const pick = N && N.where === 'tech' ? N : null, fam = ['p', 't', 'c'].map((f) => v.techs.filter((t) => t.fam === f));
    return `<h3>기술 <small>인지도 6 · 연구할 때 태양계가 먼저 돌아요</small></h3><div class="tcs">${fam.map((l) => `<div class="tr f-${l[0].fam}"><h4>${l[0].famName}</h4>${l.map((t) => {
      const o = find(pick, (x) => x.tech === t.id), mine = v.me >= 0 && me().tech.includes(t.id), h = `<span class="tn">${ic(TG[t.id])}<b>${esc(t.name)}</b></span><span class="tb">${t.left ? `<span class="fxs">${fxs([t.bonus], '')}${t.firstVp ? `<span class="fs">첫 +${t.firstVp}</span>` : ''}</span>` : ''}<span class="lf">${t.left ? t.left + '장' : '없음'}</span></span><span class="tks">${t.by.map(tok).join('')}</span>`, lab = `${t.name}: ${t.text}. ${t.left}장 남음`;
      return o ? spot(o, 'tc' + (mine ? ' mine' : ''), h, lab) : `<button type="button" class="tc${mine ? ' mine' : ''}${S.see === 't:' + t.id ? ' on' : ''}" data-see="t:${t.id}" data-k="t${t.id}" aria-label="${esc(lab)}">${h}</button>`;
    }).join('')}</div>`).join('')}</div>`;
  }
  function alienHtml(N) {
    const pick = N && N.where === 'alien' ? N : null, t = pick && N.choice.trace;
    return `<h3>외계 종족 <small>흔적 세 가지가 모이면 드러나요</small></h3><div class="als">${v.aliens.map((a) => {
      const f = (s, r) => (r2) => r2.alien === a.i && r2.spot === s && (r === undefined || r2.row === r);
      return `<div class="al${a.open ? ' open a-' + a.id : ''}"><div class="ah"><span class="be"><svg class="ic" viewBox="0 0 48 48" aria-hidden="true">${a.open ? BEING[a.id] : '<path class="l" d="M16 17c0-11 17-11 17 0 0 7-9 7-9 14M24 40v.5"/>'}</svg></span><b>${esc(a.name)}</b><button type="button" class="lk" data-see="a:${a.i}" data-k="a${a.i}">규칙</button>${a.face ? `<button type="button" class="lk" data-card="${a.face}" data-k="af${a.i}">카드 · 더미 ${a.deckN}</button>` : ''}</div>
      <div class="cols">${TK.map((c) => {
        const so = t === c ? find(pick, f('slot')) : null, s = a.slots[c], ov = a.over.filter((x) => x.c === c), oo = t === c ? find(pick, f('over')) : null;
        const shutN = a.cells ? a.cells[c].filter((x) => !x.fx).length : 0, cells = (shutN ? `<div class="cel cl">닫힌 칸 ${shutN}</div>` : '') + (a.cells ? a.cells[c].map((x, r) => ({ x, r })).filter((q) => q.x.fx).reverse().map(({ x, r }) => spot(t === c && x.fx ? find(pick, f('cell', r)) : null, 'cel' + (x.fx ? '' : ' cl'), `${x.cost ? `<span class="pay">${Object.keys(x.cost).map((k) => ic(k) + x.cost[k]).join('')}</span>` : ''}${fxs(x.fx, x.text)}${x.risk ? `<span class="rs" role="img" aria-label="번짐 ${x.risk}">${ic('moss')}${x.risk}</span>` : ''}${x.many ? '<span class="mny" role="img" aria-label="여럿이 놓을 수 있음">∞</span>' : ''}<span class="tks">${x.by.map(tok).join('')}</span>`, `${TR[c]} ${r + 1}번째 칸: ${x.text}`)).join('') : '');
        return `<div class="co3 t-${c}">${cells}${spot(so, 'dis', `<span class="tt">${ic(c)}${TR[c]}</span>${s === -1 ? fxs(a.slotFx, a.slotText) : tok(s)}`, `${TR[c]} 발견 칸: ${a.slotText}`)}${spot(oo, 'ovr', `<span>추가 ${a.overText}</span><span class="tks">${ov.map((x) => tok(x.s)).join('')}</span>`, `추가 ${TR[c]} 흔적: ${a.overText}`)}</div>`;
      }).join('')}</div>${a.open && a.id === 'seed' && v.samples ? `<p class="sn">숨은 홀씨: 목성 ${v.samples.jupiter} · 토성 ${v.samples.saturn}</p>` : ''}${a.open && a.id === 'echo' && v.gifts ? `<p class="sn">남은 선물: ${v.gifts.map((g) => esc(typeof g === 'string' ? g : g.text || '')).join(' / ') || '없음'}</p>` : ''}${a.open && a.id === 'lamp' ? `<p class="sn">등불: ${v.lamps.map((x) => `${TR[x.c]} ${esc(x.text)}`).join(' · ')}</p>` : ''}${a.open && a.id === 'moss' ? `<p class="sn">번짐 합: ${v.players.map((p, i) => `${sh(i)}${p.danger}`).join(' ')}</p>` : ''}</div>`;
    }).join('')}</div>`;
  }
  function goalHtml(N) {
    const pick = N && N.where === 'goal' ? N : null;
    return `<h3>황금 목표판 <small>25 · 50 · 70점을 지나면 하나씩 골라요</small></h3><div class="gls">${v.goals.map((g) => {
      const o = find(pick, (x) => x.goal === g.i), n = v.me >= 0 ? me().gc[g.i] : null, my = v.me >= 0 && me().goals.find((x) => x.g === g.i);
      return spot(o, 'gt', `<b>${esc(g.name)}</b>${n === null ? '' : `<span class="ng"><u>지금 </u>${n}묶음${my ? ` · ${n * my.rate}점` : ''}</span>`}<span class="tx">${esc(g.text)}</span><span class="rt">${[0, 1, 2].map((i) => `<span>${g.rates[i]}점${i < 2 ? (g.by[i] === undefined ? '' : tok(g.by[i])) : g.by.slice(2).map(tok).join('')}</span>`).join('')}</span>`, `${g.name}: ${g.text}`);
    }).join('')}</div>`;
  }
  function boardHtml(i, N) {   // 개인판. N 은 내 판에서 고를 때만
    const p = v.players[i], pick = N && N.where === 'mine' ? N : null, at = (n) => find(pick, (x) => (x.slot === n || (x.a === 'place' && x.slot !== 'up' && p.comp[n] === x.slot)));
    const up = find(pick, (x) => x.slot === 'up'), letters = (l) => l.map((x) => `<span class="pc">${CHAR[x] || (x === 'whale' ? '고래' : (v.planets.flatMap((q) => q.moons).find((m) => m.id === x) || {}).name || x)}</span>`).join('') || '없음';
    return `<div class="cmp" role="group" aria-label="컴퓨터">${Array.from({ length: v.computer.up }, (_, k) => {
      const n = k + 1, full = n <= p.up, lowOk = v.computer.lowAt.includes(n), t = p.comp[n], tl = t && v.computer.low.find((x) => x.id === t), tx = v.computer.upText[k] || '', filled = t && p.low.includes(t);
      const top = `<small>${n}</small>${full ? `<span class="dt">${ic('data')}</span>` : t ? `<b>${v.computer.slotVp}점</b>` : tx ? fxs(/인지도/.test(tx) ? [['pub', 1]] : [['income']], tx) : '<span class="ho"></span>'}`;
      return `<div class="cc">${spot(up && up.at === n ? up : null, 'cu' + (full ? ' f' : ''), top, `윗줄 ${n}번 ${tx}`)}${lowOk ? spot(at(n), 'cw' + (t ? ' h' : '') + (filled ? ' f' : ''), t ? (filled ? `<span class="dt">${ic('data')}</span>` : esc(tl ? tl.text : '')) : '<span class="ho">기술</span>', t ? `아랫줄 ${n}번 ${tl ? tl.text : ''}` : `${n}번 밑 빈자리`) : '<span></span>'}</div>`;
    }).join('')}</div><dl class="mi"><div><dt>수입</dt><dd>${['cr', 'en', 'card'].map((k) => `<span class="fi">${ic(k)}+${p.inc ? p.inc[k] : '?'}</span>`).join('')}</dd></div><div><dt>우주</dt><dd>탐사선 ${p.probes.filter((x) => !x.cap).length}/${p.probeMax}${p.probes.some((x) => x.cap) ? ' · 홀씨 주머니 ' + p.probes.filter((x) => x.cap).length : ''}</dd></div><div><dt>궤도선</dt><dd>${letters(p.orb)}</dd></div><div><dt>착륙선</dt><dd>${letters(p.land)}</dd></div>
    <div><dt>흔적</dt><dd>${TK.map((c) => `<span class="fi t-${c}">${ic(c)}${p.traces[c]}</span>`).join('')}</dd></div><div><dt>이긴 구역</dt><dd>${p.wins.map((w) => { const s = v.sectors.find((x) => x.id === w); return s ? star(s.color, s.name) : ''; }).join(' ') || '없음'}</dd></div><div><dt>기술</dt><dd>${p.tech.map((t) => esc((v.techs.find((x) => x.id === t) || {}).name || t)).join(', ') || '없음'}</dd></div><div><dt>임무</dt><dd>끝냄 ${p.done.length} · 끝 점수 ${p.ends.length}</dd></div></dl>`;
  }
  function cardsHtml() {
    const mis = v.me >= 0 ? [...me().mis, ...me().ends, ...(me().msgs || []).map((x) => (typeof x === 'string' ? x : x.card)), ...(v.risk || [])] : [], buy = v.legal && freeOf('buy')[0];
    const row = `<div class="cs"><h3>펼친 카드 <small>더미 ${v.deckN}장</small></h3><div class="tls" data-sc>${v.row.map((x) => tile(x)).join('')}${buy ? `<button type="button" class="tl bk" data-go="free:buy" data-k="buy"><b>카드 사기</b><span>${ic('pub')}3</span></button>` : ''}</div></div>`;
    if (v.me < 0) return row;
    return `<div class="cs mh"><h3>내 손패 <small>${v.hand.length}장</small></h3><div class="tls" data-sc>${v.hand.map((x) => tile(x)).join('') || '<p class="no">손패가 없어요</p>'}</div></div>${row}<div class="cs ms"><h3>내 임무 · 끝 점수${(v.risk || []).length ? ' · 이끼' : ''} <small>${mis.length}장</small></h3><div class="tls" data-sc>${mis.filter((x) => card(x)).map((x) => tile(x, { prog: v.me })).join('') || '<p class="no">아직 없어요</p>'}</div></div>`;
  }
  function pickHtml(N) {   // 목록으로 고르는 창
    if (!N || N.where) return ''; const big = N.opts.some((o) => o.card || o.risk) && N.a !== 'hit';
    return `<div class="pk${big ? '' : ' s'}">${N.opts.map((o) => {
      const c = card(o.card || o.risk || ''), a = `data-o="${esc(o.key)}" aria-pressed="${on(o)}"`, k = on(o) ? ' on' : '', w = o.ok ? '' : `<span class="wy">${esc(o.why)}</span>`;
      if (c && N.a !== 'hit') return `<button type="button" class="cd${k}${o.ok ? '' : ' no'}" ${a}>${face(c, { short: 1, prog: N.a === 'mission' ? v.me : undefined })}${N.a === 'income' ? `<span class="hi">${ic('income')}지금 · 라운드마다 ${esc(c.incomeName)} +1</span>` : N.a === 'corner' ? `<span class="hi">${esc(c.cornerText)} 받기</span>` : N.a === 'risk' ? `<span class="hi">번짐 ${c.risk}</span>` : ''}${w}</button>`;
      if (o.m.v === 'deck') return `<button type="button" class="cd bk${k}" ${a}>${svg(BEING.seed.replace(/48/g, '48'), 'bkc')}<b>더미에서 1장</b><span class="tx">무엇이 나올지 몰라요</span></button>`;
      if (N.a === 'trade') return `<button type="button" class="ob${k}" ${a} aria-label="${esc(o.label)}"><span class="fi">${ic(o.give)}2</span>${ic('move')}<span class="fi">${ic(o.get)}1</span><small>${NAME[o.give]} → ${NAME[o.get]}</small></button>`;
      return `<button type="button" class="ob${k}${o.trace ? ' t-' + o.trace : ''}" ${a}>${o.trace ? ic(o.trace) : ''}<b>${esc(o.label)}</b></button>`;
    }).join('')}</div>`;
  }

  /* ── 아래 칸: 할 일 ── */
  const cellName = (r, s) => { const c = v.spaces[(r - 1) * 8 + s]; return KIND[c.k] || (P(c.k) || { name: '?' }).name; };
  function chip(N, o) {   // 지도에서 고르는 것의 목록 단추
    let a = esc(o.label), b = ''; const s = o.step, S1 = o.sector !== undefined && Sx(o.sector);
    if (s) { const many = me().probes.length > 1; a = `${cellName(s.r, s.s)}`; b = `${many ? `탐사선 ${s.p + 1} · ` : ''}고리 ${s.r} · ${Sx(s.s).name} · ${N.a === 'move' && N.choice ? '이동력' : '에너지'} ${s.cost}`; }
    else if (S1) { a = (o.whale ? '유리고래' : star(S1.color, S1.name)); b = o.part === 'earth' ? '지구 쪽 신호' : o.part === 't2' ? '인지도 1 · 수성 쪽' : o.card ? `'${esc(card(o.card).name)}' 버리기` : `신호 ${o.whale ? v.whale.marks.length + '/' + v.whale.size : S1.marks.length + '/' + S1.size}`; }
    else if (o.m.v === 'L') { a = '탐사선 발사'; b = '에너지 1'; } else if (o.m.v === 'V') { a = '무료 이동'; b = '이동력 1'; }
    return `<button type="button" class="ch${on(o) ? ' on' : ''}" data-o="${esc(o.key)}" aria-pressed="${on(o)}"><b>${a}</b><small>${b}</small></button>`;
  }
  function effect(N, o) {   // 비용 → 얻는 것 한 줄
    let g = o.gain || ''; const c = o.cost && Object.keys(o.cost).some((k) => o.cost[k]) ? cost(o.cost, 1) : o.en ? cost({ en: o.en }, 1) : '';
    if (o.step) { const k = v.spaces[(o.step.r - 1) * 8 + o.step.s].k, p = me(); g = cellName(o.step.r, o.step.s) + '까지' + (k !== 'empty' && k !== 'earth' && (k !== 'rock' || p.tech.includes('p2')) && p.pub < 10 ? ' · 인지도 +1' : ''); }
    else if (N.a === 'corner') g = card(o.card).cornerText; else if (N.a === 'trade') g = `${NAME[o.get]} 1`; else if (N.a === 'buy') g = '카드 1장'; else if (N.a === 'mission' || N.a === 'deliver') g = card(o.card).text; else if (N.a === 'income') g = `${card(o.card).incomeName} +1`;
    else if (o.sector !== undefined) { const s = Sx(o.sector), m = o.whale ? v.whale : s, n = m.marks.length; g = `${o.whale ? '유리고래' : s.name}${N.a === 'order' ? '부터' : `에 신호${n < m.size ? ' · 데이터 +1' : ''}${!o.whale && n === 1 ? ' · 2점' : ''}${n + 1 === m.size ? ' · 구역이 다 차요' : ''}`}`; } else if (N.a === 'trace' || N.a === 'goal' || N.a === 'slot' || (!g && !o.card)) g = o.label; else if (!g && o.card) g = card(o.card).name;
    if (N.a === 'place') g = o.label + (o.fx && o.fx.length ? '' : ''); if (o.rot) g += ` · 원반 ${o.rot}장이 돌아요`;
    return [c, esc(g)];
  }
  const bk = (t = '뒤로') => `<button type="button" class="ib" data-back data-k="back" aria-label="${t}">${ic('back')}</button>`, head = (t, back, right = '') => `<div class="hd">${back ? bk() : ''}<h2>${t}</h2>${right}</div>`;
  const freeBtn = () => { const n = new Set(v.legal.free.map((x) => x.a)).size; return `<button type="button" class="btn sm fr" data-go="free" data-k="free"${n ? '' : ' disabled'}>자유 행동${n ? ` <b>${n}</b>` : ''}</button>`; };
  const hintBtn = () => (ctx.hint ? `<button type="button" class="btn x-hint" data-a="hint" data-k="hint">추천</button>` : '');
  const okBtn = (N, o) => { if (!o) return `<button type="button" class="btn pri okb" data-k="ok" disabled><b>${N.verb}</b><small>먼저 골라 주세요</small></button>`; const [c, g] = effect(N, o); return `<button type="button" class="btn pri okb" data-ok data-k="ok"${o.ok ? '' : ' disabled'}><b>${N.verb}${c ? ` <span class="cs0">${c}</span>` : ''}</b><small>${o.ok ? g : esc(o.why)}</small></button>`; };
  const act = (k, D, okk, why, sub) => `<button type="button" class="ac${okk ? '' : ' no'}" data-act="${k}" data-k="${k}"${okk ? '' : ` data-why="${esc(why)}"`} aria-label="${D[0]}${okk ? '' : ' · ' + esc(why)}">${ic(k.slice(2))}<b>${D[0]}</b><small>${sub || '&nbsp;'}</small></button>`;
  function info() {   // 눌러 본 것 설명
    const s = S.see; if (!s) return ''; const [k, id] = s.split(':');
    if (card(s)) return ''; if (k === 't') { const t = v.techs.find((x) => x.id === id); return `<b>${esc(t.name)}</b> ${esc(t.text)}. 보너스 ${esc(t.gain)} · ${t.left}장 남음`; }
    if (k === 'p') { const p = P(id); return p ? `<b>${p.name}</b> 궤도: ${esc(p.orbText)} / 착륙: ${esc(p.landText)}` : ''; }
    if (k === 's') { const q = Sx(+id); return `<b>${q.name}</b> ${q.colorName} · 신호 ${q.marks.length}/${q.size}${q.rank.length ? ` · 앞선 사람 ${nm(q.rank[0])}` : ''} · 1등: ${esc(q.winText)}`; }
    if (k === 'c') { const [r, q] = id.split('-').map(Number), c = v.spaces[(r - 1) * 8 + q]; const T = { rock: '나갈 때 에너지가 1 더 들어요', comet: '들어가면 인지도 +1', earth: '탐사선이 출발하는 곳', empty: '지나갈 수 있어요' }[c.k]; return P(c.k) ? (S.see = 'p:' + c.k, info()) : `<b>${KIND[c.k]}</b> 고리 ${r} · ${Sx(q).name} 쪽 · ${T}`; }
    return '';
  }
  function dockHtml(N) {
    const inf = info();
    if (v.over) return head('게임이 끝났어요', 0) + `<ol class="fin">${v.result.rows.map((r) => `<li>${r.rank}등 ${sh(r.seat)}<span>${nm(r.seat)}</span><b>${r.score}점</b></li>`).join('')}</ol><button type="button" class="btn" data-a="parts" data-k="parts">점수 자세히</button>`;
    const c = S.see && card(S.see);
    if (!v.legal || v.me < 0) {
      const w = v.wait, who = w ? w.seat : v.pend.find((x) => x !== v.me), t = v.me >= 0 && v.phase === 'setup' ? '다른 사람이 수입 카드를 고르고 있어요' : who === undefined ? '잠시 기다려 주세요' : `${nm(who)}님${w && PICK[w.kind] ? `이 ${PICK[w.kind][2]} 고르고 있어요` : ' 차례예요'}`;
      return head(t, 0) + (c ? `<p class="ds">${priceOf(c)} <b>${esc(c.name)}</b> ${esc(c.text)}</p>` : inf ? `<p class="ds">${inf}</p>` : `<ol class="lg">${v.log.slice(-4).reverse().map((x) => `<li>${say(x.t)}</li>`).join('')}</ol>`);
    }
    if (S.go.startsWith('card:')) {
      const id = S.go.slice(5), k = card(id), x = mainOf('play') && find({ opts: mainOf('play').targets.map(wrap) }, (o) => o.card === id), y = find({ opts: freeOf('corner').map(wrap) }, (o) => o.card === id);
      return head(esc(k.name), 1) + `<p class="ds">${esc(k.text)}</p><div class="bt">${y ? `<button type="button" class="btn" data-say="${esc(y.key)}" data-k="cor"><b>버리기</b><small>${esc(k.cornerText)}</small></button>` : ''}${x ? `<button type="button" class="btn pri" data-say="${esc(x.key)}" data-k="ok"${x.ok ? '' : ' disabled'}><b>쓰기 ${cost(x.cost, 1)}</b><small>${x.ok ? TYPE[k.type] : esc(x.why)}</small></button>` : '<button type="button" class="btn" disabled><b>쓰기</b><small>주요 행동 때 쓸 수 있어요</small></button>'}</div>`;
    }
    if (S.go === 'free') return head(S.why ? `<span class="wy">${esc(S.why)}</span>` : '자유 행동 <small>몇 번이든 할 수 있어요</small>', 1) + `<div class="acg">${Object.keys(FREE).filter((a) => a !== 'deliver' || v.samples).map((a) => { const n = freeOf(a).length; return act('f:' + a, FREE[a], n, FREE[a][3](me()), FREE[a][2]); }).join('')}</div>`;
    if (N) {
      const o = N.opts.find((x) => x.key === S.pick), tip = o && S.tip === S.pick, right = (N.choice && v.legal.free.length ? freeBtn() : '') + (tip ? '' : hintBtn()), sky0 = N.where === 'sky' && (N.choice || N.a === 'move'), no = N.none ? `<button type="button" class="btn" data-none data-k="none">${esc(N.none.label)}</button>` : '';
      const why = N.main && !N.opts.length ? N.main.why : '';
      return head(`${tip ? '<b class="x-tip">추천</b> ' : ''}${esc(N.title)}`, !!S.go, right) + (sky0 ? `<div class="chs" data-sc role="group" aria-label="고를 수 있는 곳">${N.opts.map((x) => chip(N, x)).join('')}</div>` : `<p class="ds">${why ? `<span class="wy">${esc(why)}</span>` : o && (o.label || o.gain) && N.a !== 'buy' && !(N.main && N.where === 'sky') ? `<b>${esc(o.tech ? v.techs.find((t) => t.id === o.tech).name : (o.label || '').split(/[:(]/)[0])}</b> ${esc(o.tech ? v.techs.find((t) => t.id === o.tech).text : o.gain || (o.card && card(o.card) ? card(o.card).text : (o.label || '').split(': ').slice(1).join(': ')))}` : N.hint}</p>`) + `<div class="bt">${no}${okBtn(N, o || (N.main && N.main.targets.length === 1 && N.opts[0]))}</div>`;
    }
    const E = v.legal.end;
    if (E) { const r = E.ready || []; return head(S.sure ? '아직 완수하지 않은 임무가 있어요' : '주요 행동을 마쳤어요', 0, freeBtn() + hintBtn()) + `<p class="ds">${r.length ? `완수할 수 있는 임무: <b>${r.map((x) => esc((card(x) || { name: '' }).name)).join(', ')}</b>` : inf || '자유 행동을 더 하거나 차례를 마쳐 주세요.'}</p><div class="bt">${r.length ? '<button type="button" class="btn" data-go="free:mission" data-k="mis">임무 완수</button>' : ''}<button type="button" class="btn pri" data-end data-k="ok"><b>${S.sure ? '그래도 차례 마치기' : '차례 마치기'}</b></button></div>`; }
    return head(S.why ? `<span class="wy">${esc(S.why)}</span>` : inf ? `<span class="inf">${inf}</span>` : '주요 행동을 하나 골라 주세요', 0, freeBtn() + hintBtn()) + `<div class="acg">${v.legal.main.map((x) => act('m:' + x.a, MAIN[x.a], x.ok, x.why, x.a === 'pass' ? '라운드' : x.a === 'play' ? `손패 ${v.hand.length}` : cost(x.a === 'land' && !Object.keys(x.cost).length ? { en: me().tech.includes('p3') ? 2 : 3 } : x.cost))).join('')}</div>`;
  }

  /* ── 태양계 그림 ── */
  let baseKey = '', lab = '';
  const sym = (k) => (BALL[k] ? `${ball(k)}<text class="pn">${CHAR[k]}</text>` : THING[k] || '');
  function disc(w) {   // 원반 하나: 구멍(null)은 비워 두어 아래가 보이게, 가장자리에 그늘
    const W = v.wheel[w], cells = []; let up = '';
    for (const r of Object.keys(W)) W[r].forEach((k, i) => { if (k === null) return; cells.push(arc(ED[r - 1], ED[r], i)); if (k) { const [x, y] = pt(mid(+r), i); up += `<g class="up" data-w="${w}" data-x="${f1(x)}" data-y="${f1(y)}">${sym(k)}</g>`; } });
    const d = cells.join('');
    return `<g class="dc d${w}" data-w="${w}">${w < 4 ? `<path class="sd" d="${d}"/>` : ''}<path class="fc" d="${d}"/>${up}${w === 3 ? '<g class="wt"></g>' : ''}</g>`;
  }
  function buildBase() {
    const k = JSON.stringify(v.wheel); if (k === baseKey) return; baseKey = k; let st = 7; const rn = () => (st = (st * 16807) % 2147483647) / 2147483647;
    $('.base').innerHTML = `<g class="bg">${Array.from({ length: 60 }, () => { const x = rn() * 520 - 260, y = rn() * 520 - 260; return Math.hypot(x, y) > 262 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.6 + rn())}"/>` : ''; }).join('')}</g>${disc(4)}${disc(3)}${disc(2)}${disc(1)}<circle class="sun2" r="${ED[0] + 1}"/><circle class="sun" r="${ED[0] - 4}"/>`;
  }
  function turnDiscs(jump) {
    for (let w = 1; w <= 3; w++) { const t = v.rot[w - 1] * 45, d = ((t - acc[w - 1]) % 360 + 540) % 360 - 180; acc[w - 1] += d; }
    sky.classList.toggle('jump', !!jump);
    root.querySelectorAll('.dc').forEach((g) => { const w = +g.dataset.w; g.style.transform = w === 4 ? '' : `rotate(${acc[w - 1]}deg)`; });
    root.querySelectorAll('.up').forEach((g) => { const w = +g.dataset.w; g.style.transform = `translate(${g.dataset.x}px,${g.dataset.y}px) rotate(${w === 4 ? 0 : -acc[w - 1]}deg)`; });
  }
  function whaleTile() {   // 고래는 원반 3 의 구멍 위에 얹은 조각: 원반과 함께 돔
    const g = $('.wt'), W = v.whale, n = W ? (W.sector - v.rot[2] + 8) % 8 : -1, h = W ? `<path class="fc wf" d="${arc(ED[2], ED[3], n)}"/><g class="up" data-w="3" data-x="${f1(pt(mid(3), n)[0])}" data-y="${f1(pt(mid(3), n)[1])}">${WHALE}<g class="wm">${Array.from({ length: W.size }, (_, i) => `<g transform="translate(${(i - 1) * 11} 16)">${W.marks[i] === undefined ? '<path class="dq" d="M-3.600-3.600h7.200v7.200h-7.200z"/>' : `<svg x="-5" y="-5" width="10" height="10" viewBox="-2 -2 28 28" class="tk" style="--c:${color(W.marks[i])}">${SHAPE[W.marks[i] % 4]}</svg>`}</g>`).join('')}</g></g>` : '';
    if (seen.get('wt') !== h) { seen.set('wt', h); g.innerHTML = h; }
  }
  const px = () => V.w && Math.min(V.w, V.h) / 520 * V.k;   // 그림 1칸이 화면 몇 px 인지
  const tokAt = (i, x, y, z, c = '') => `<svg class="tk ${c}" x="${f1(x - z / 2)}" y="${f1(y - z / 2)}" width="${f1(z)}" height="${f1(z)}" viewBox="-3 -3 30 30" style="--c:${color(i)}">${SHAPE[i % 4]}</svg>`;
  function overHtml(N) {
    const q = px() || .7, fs = Math.min(27, Math.max(13, 12.4 / q)), tz = Math.min(30, Math.max(20, 15 / q)), small = q < .62, fresh = v.ev.filter((e) => e.k === 'signal').map((e) => e.sector), O = N && N.where === 'sky' ? N.opts : [];
    let h = `<path class="ray" d="M${xy(ED[v.earth.ring] - 4, v.earth.sector)}L${xy(SB, v.earth.sector)}"/><circle class="nr" r="${ED[v.nextRot]}"/>`;
    h += v.sectors.map((x) => {
      const i = x.i, low = i > 2 && i < 6, os = O.filter((o) => o.sector === i && !o.whale), hit = os.length, R = low ? 246 : 236, w = .46, d = low ? `M${xy(R, i + w)}A${R} ${R} 0 0 0 ${xy(R, i - w)}` : `M${xy(R, i - w)}A${R} ${R} 0 0 1 ${xy(R, i + w)}`, rw = x.winFx.map(([k, a]) => (k === 'vp' ? a + '점' : '흔적')).join('+');
      const L0 = i % 2 ? .5 : .488, R0 = i % 2 ? .488 : .5, band = `M${xy(SO, i - L0)}A${SO} ${SO} 0 0 1 ${xy(SO, i + R0)}L${xy(SB, i + R0)}A${SB} ${SB} 0 0 0 ${xy(SB, i - L0)}Z`;
      const n = x.size, step = Math.min(.135, .8 / n), pos = (j) => pt(217, i + (j - (n - 1) / 2) * step), z = Math.min(23, tz * .85);
      const pips = Array.from({ length: n }, (_, j) => { const [a, b] = pos(j), m = x.marks[j]; return m === undefined ? `<g transform="translate(${f1(a)} ${f1(b)}) rotate(${i * 45})"><circle class="hl" r="${f1(z / 2)}"/>${j === 1 ? `<text class="p2" style="font-size:${f1(z * .72)}px" transform="rotate(${-i * 45})">2</text>` : '<path class="dq" d="M-4-4h8v8h-8z"/>'}</g>` : tokAt(m, a, b, z, j === x.marks.length - 1 && fresh.includes(i) ? 'new' : ''); }).join('');
      const more = x.marks.length - n, wins = x.winners.map((s, j) => { const [a, b] = pt(247, i + (low ? 1 : -1) * (.44 - j * .06)); return tokAt(s, a, b, 13); }).join('');
      return `<g class="sc s-${x.color}${hit ? ' can' : ''}${os.some(on) ? ' on' : ''}${x.earth ? ' ea' : ''}"><path class="bd" d="${band}"/><path id="sgp${i}" d="${d}" fill="none" stroke="none"/><text class="sn" style="font-size:${f1(fs)}px"><textPath href="#sgp${i}" startOffset="50%">${{ R: '★', Y: '✦', B: '✶', K: '◎' }[x.color]} ${x.name}${small ? '' : ` <tspan class="rw">${rw}</tspan>`}</textPath></text>${pips}${more > 0 ? (([a, b]) => `<text class="mr" style="font-size:${f1(fs)}px" x="${f1(a)}" y="${f1(b)}">+${more}</text>`)(pt(217, i + n / 2 * step + .06)) : ''}${wins}</g>`;
    }).join('');
    h += v.lamps.map((l) => { const [x, y] = pt(SB - 5, l.s); return `<g class="lp t-${l.c}" transform="translate(${f1(x)} ${f1(y)})"><circle r="11"/><svg x="-8" y="-8" width="16" height="16" viewBox="0 0 24 24" class="ic">${IC[l.c]}</svg></g>`; }).join('');
    const cells = {}; O.forEach((o) => { if (o.step) { const k = o.step.r + '-' + o.step.s; (cells[k] = cells[k] || []).push(o); } });
    h += Object.keys(cells).map((k) => { const [r, s] = k.split('-').map(Number), l = cells[k], [x, y] = pt(ED[r] - 8, s); return `<g class="tg${l.some(on) ? ' on' : ''}"><path d="${arc(ED[r - 1] + 1.5, ED[r] - 1.5, s, .48)}"/>${small ? '' : `<circle cx="${f1(x)}" cy="${f1(y)}" r="8"/><text x="${f1(x)}" y="${f1(y)}">${Math.min(...l.map((o) => o.step.cost))}</text>`}</g>`; }).join('');
    if (N && N.a === 'launch') h += `<g class="tg on"><path d="${arc(ED[v.earth.ring - 1] + 1.5, ED[v.earth.ring] - 1.5, v.earth.sector, .48)}"/></g>`;
    if (N && N.a === 'scan' && N.main) h += `<g class="tg on"><path d="${arc(SB, SO, v.earth.sector, .48)}"/></g>`;
    h += O.filter((o) => o.whale).length && v.whale ? `<g class="tg${O.some((o) => o.whale && on(o)) ? ' on' : ''}"><path d="${arc(ED[2] + 1.5, ED[3] - 1.5, v.whale.sector, .48)}"/></g>` : '';
    return h;
  }
  /* 탐사선: 지우지 않고 자리만 옮겨 원반을 따라 돌게 함 */
  function probes() {
    let g = $('.prs'); if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'prs'); wd.appendChild(g); }
    const q = px() || .7, z = Math.min(32, Math.max(21, 16 / q)), at = {}, keep = new Set(); v.players.forEach((p, i) => p.probes.forEach((x, j) => { const k = x.r + '-' + x.s; (at[k] = at[k] || []).push([i, j, x]); }));
    for (const k of Object.keys(at)) at[k].forEach(([i, j, x], n) => {
      const id = i + '-' + j, sp = v.spaces[(x.r - 1) * 8 + x.s], bare = sp.k === 'empty', len = at[k].length, R = bare ? mid(x.r) : ED[x.r] - 5, off = (n - (len - 1) / 2) * Math.min(15, (R * .78 - 16) / Math.max(1, len - 1)), ang = x.s * 45 + off / R * 57.3, old = pacc[id], a = old === undefined ? ang : old + ((ang - old) % 360 + 540) % 360 - 180; pacc[id] = a; keep.add(id);
      let e = g.querySelector(`[data-p="${id}"]`); if (!e) { e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.dataset.p = id; g.appendChild(e); }
      const h = `<g transform="scale(${(z / 24).toFixed(2)})" class="pb${i === v.me ? ' me' : ''}" style="--c:${color(i)}">${x.cap ? '<path class="cp" d="M0-15C9-15 13-9 13-3S8 13 0 15C-8 13-13 3-13-3S-9-15 0-15z"/>' : len > 1 ? '' : '<path class="wg" d="M-17-3h7v6h-7zM10-3h7v6h-7zM-10 0h20"/>'}<g transform="translate(-9.6 -9.6) scale(.8)">${SHAPE[i % 4]}</g>${i === v.me && v.players[i].probes.length > 1 ? `<text>${j + 1}</text>` : ''}</g>`;
      if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } e.style.transform = `rotate(${a.toFixed(2)}deg) translate(0px,${-R}px) rotate(${(-a).toFixed(2)}deg)`;
    });
    g.querySelectorAll('[data-p]').forEach((e) => { if (!keep.has(e.dataset.p)) { delete pacc[e.dataset.p]; e.remove(); } });
  }
  function drawSky(N) {
    const base = v.wheel && baseKey === '' ; buildBase(); whaleTile(); turnDiscs(base || first); const h = overHtml(N); if (seen.get('over') !== h) { seen.set('over', h); $('.over').innerHTML = h; } probes();
    const q = px(); if (q) wd.style.setProperty('--pf', f1(Math.min(24, Math.max(15, 12.4 / q))) + 'px');
    const l = `태양계. 지구는 ${Sx(v.earth.sector).name} 쪽. ${v.planets.map((p) => `${p.name} 고리 ${p.ring} ${Sx(p.sector).name} 쪽`).join(', ')}`; if (l !== lab) { lab = l; sky.setAttribute('aria-label', l); }
    set('.nx', `${ic('spin')}다음 회전 <b>원반 ${v.nextRot}장</b>`); const t = v.log[v.log.length - 1]; set('.news', t ? say(t.t) : '');
    const z = $('.zb'), zl = V.k > 1.01 ? '전체 보기' : '크게 보기'; if (z.getAttribute('aria-label') !== zl) { z.innerHTML = ic(V.k > 1.01 ? 'all' : 'plus'); z.setAttribute('aria-label', zl); }
  }

  /* ── 지도 크게 보기: 두 손가락 · 휠 · 두 번 누르기 ── */
  const V = { k: 1, x: 0, y: 0, w: 0, h: 0 }, ptr = new Map(); let moved = false, start = null, last = 0;
  const unit = () => Math.min(V.w, V.h) / 520;
  function put() { V.k = Math.min(3.2, Math.max(1, V.k)); const m = 260 * (V.k - 1); V.x = Math.min(m, Math.max(-m, V.x)); V.y = Math.min(m, Math.max(-m, V.y)); wd.setAttribute('transform', `translate(${f1(V.x)} ${f1(V.y)}) scale(${V.k.toFixed(3)})`); if (v) drawSky(now()); }
  function zoomAt(k, x, y) { const r = Math.min(3.2, Math.max(1, k)) / V.k; V.x = x - (x - V.x) * r; V.y = y - (y - V.y) * r; V.k *= r; put(); }
  const loc = (e) => { const b = sky.getBoundingClientRect(), u = unit() || 1; return [(e.clientX - b.left - b.width / 2) / u, (e.clientY - b.top - b.height / 2) / u]; };
  sky.addEventListener('pointerdown', (e) => { if (e.button) return; ptr.set(e.pointerId, loc(e)); if (ptr.size === 1) { moved = false; start = loc(e); } else moved = true; });
  const mv = (e) => { const o = ptr.get(e.pointerId); if (!o) return; const p = loc(e); if (ptr.size === 1) { if (!moved && Math.hypot(p[0] - start[0], p[1] - start[1]) * unit() < 9) return; moved = true; if (V.k > 1) { V.x += p[0] - o[0]; V.y += p[1] - o[1]; ptr.set(e.pointerId, p); put(); } return; } const b = [...ptr].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(o[0] - b[0], o[1] - b[1]), d1 = Math.hypot(p[0] - b[0], p[1] - b[1]); ptr.set(e.pointerId, p); zoomAt(V.k * d1 / Math.max(1, d0), (p[0] + b[0]) / 2, (p[1] + b[1]) / 2); };
  const upp = (e) => { if (!ptr.delete(e.pointerId) || moved || ptr.size || e.type === 'pointercancel') return; const p = loc(e), t = performance.now(); if (t - last < 280) { last = 0; if (V.k > 1.01) { V.k = 1; V.x = V.y = 0; put(); } else zoomAt(2, p[0], p[1]); return; } last = t; tapSky((p[0] - V.x) / V.k, (p[1] - V.y) / V.k); };
  addEventListener('pointermove', mv); addEventListener('pointerup', upp); addEventListener('pointercancel', upp);
  sky.addEventListener('wheel', (e) => { e.preventDefault(); const p = loc(e); zoomAt(V.k * (e.deltaY < 0 ? 1.2 : 1 / 1.2), p[0], p[1]); }, { passive: false });
  const size = () => { const w = sky.clientWidth, h = sky.clientHeight; if (!w || (w === V.w && h === V.h)) return false; V.w = w; V.h = h; return true; };   // 크기 알림이 안 오는 때가 있어 그릴 때도 직접 잼
  const fitSky = () => { if (size()) put(); }, ro = new ResizeObserver(fitSky); ro.observe(sky); addEventListener('resize', fitSky);
  function tapSky(x, y) {
    if (!v) return; const N = now(), R = Math.hypot(x, y), s = Math.round((Math.atan2(x, -y) * 4 / Math.PI + 8)) % 8, q = px() || 1;
    if (N && N.where === 'sky' && N.opts.some((o) => o.step || o.sector !== undefined)) {   // 가장 가까운 고를 곳으로 붙음
      const c = N.opts.map((o) => { const p = o.step ? pt(mid(o.step.r), o.step.s) : o.whale ? pt(mid(3), v.whale.sector) : o.sector !== undefined ? pt(Math.min(SO - 4, Math.max(SB + 4, R)), Math.abs(((Math.atan2(x, -y) * 4 / Math.PI - o.sector + 12) % 8) - 4) < .5 ? Math.atan2(x, -y) * 4 / Math.PI : o.sector) : null; return p ? [Math.hypot(p[0] - x, p[1] - y) * q, o] : [999, o]; }).sort((a, b) => a[0] - b[0]);
      if (c[0][0] < 34) { const same = c.filter((z) => Math.abs(z[0] - c[0][0]) < .5).map((z) => z[1]), i = same.findIndex(on); return choose(same[(i + 1) % same.length].key); }
    }
    if (R > SO + 6) return; if (R >= SB) S.see = 's:' + s; else if (R > ED[0]) { const r = ED.findIndex((e, i) => i && R <= e); if (r > 0) { if (v.legal && !S.go && v.me >= 0 && me().probes.some((p) => p.r === r && p.s === s) && freeOf('move').length) return go('free:move'); S.see = `c:${r}-${s}`; } } else return;
    S.why = ''; paint(); if (S.go || (v.legal && v.legal.choice)) ctx.toast(root.querySelector('.dock') ? strip(info()) : '');
  }
  const strip = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };

  /* ── 누르기 ── */
  function choose(key) { const N = now(), o = N && N.opts.find((x) => x.key === key); if (!o) return; S.pick = key; S.see = null; okAt = performance.now(); paint(); }
  function go(s) { S.go = valid(s) || !s ? s : ''; S.pick = null; S.tip = ''; S.why = ''; S.see = null; S.sure = false; okAt = performance.now(); auto(); paint(); }
  function auto() { const N = now(); if (N) { const ok = N.opts.filter((o) => o.ok); S.pick = N.opts.some((o) => o.key === S.pick) ? S.pick : ok.length === 1 && !N.none ? ok[0].key : null; } S.tab = N ? paneOf(N) : S.go.startsWith('card:') ? 'cards' : 'sky'; }
  function send(m) {
    if (busy) return; busy = true; const g = S.go; sg.classList.add('busy');
    ctx.send(m).then(() => { busy = false; if (g.startsWith('card:') || (g && S.go === g && !valid(g)) || (g.startsWith('free:') && !['free:move', 'free:place'].includes(g) && S.go === g)) S.go = ''; S.pick = null; S.tip = ''; S.sure = false; auto(); }, () => { busy = false; }).then(() => { sg.classList.remove('busy'); if (!dead && v) paint(); });
  }
  for (const t of ['pointerdown', 'click']) root.addEventListener(t, (e) => { if (v && e.target.closest('.sg>.dz')) { lift = ctxKey; paint(); } }, true);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !v || !root.contains(b)) return; const d = b.dataset, early = performance.now() - okAt < 300;
    if (d.tab) { S.tab = d.tab; return paint(); }
    if (d.who) return whoSheet(+d.who);
    if (d.a === 'zoom') { if (V.k > 1.01) { V.k = 1; V.x = V.y = 0; } else { V.k = 1.8; } return put(); }
    if (d.a === 'parts') return parts();
    if (d.a === 'hint') return hint();
    if (d.o) return choose(d.o);
    if ('back' in d) return go(S.go.startsWith('free:') ? 'free' : '');
    if (d.go) return go(d.go);
    if (d.act) { const [k, a] = d.act.split(':'); if (d.why) { S.why = `${(k === 'm' ? MAIN : FREE)[a][0]}: ${d.why}`; ctx.haptic && ctx.haptic('bad'); return paint(); } return go((k === 'm' ? 'main:' : 'free:') + a); }
    if (d.card) { if (v.hand && v.hand.includes(d.card) && v.legal && !v.legal.choice) return S.go === 'card:' + d.card ? go('') : go('card:' + d.card); const c = card(d.card); if (c) { shut = ctx.sheet(c.name, `<div class="g-signal sgs"><div class="cd one">${face(c, { prog: v.me >= 0 && (me().mis.includes(d.card) || me().ends.includes(d.card)) ? v.me : undefined })}</div></div>`); } return; }
    if (d.see) { if (d.see[0] === 'a') { const a = v.aliens[+d.see.slice(2)]; shut = ctx.sheet(a.name, `<div class="g-signal sgs">${a.open ? `<svg class="bg1" viewBox="0 0 48 48" aria-hidden="true">${BEING[a.id]}</svg>` : ''}<p>${esc(a.rule)}</p></div>`); return; } S.see = S.see === d.see ? null : d.see; S.why = ''; paint(); if (S.see && (!v.legal ? false : S.go || v.legal.choice || v.legal.end)) ctx.toast(strip(info())); return; }
    if (busy || early) return;
    if ('ok' in d) { const N = now(), o = N && (N.opts.find((x) => x.key === S.pick) || (N.main && N.opts.length === 1 && N.opts[0])); if (o && o.ok) send(o.m); return; }
    if (d.say) return send(JSON.parse(d.say));
    if ('none' in d) { const N = now(); if (N && N.none) send(N.none.m); return; }
    if ('end' in d) { const E = v.legal && v.legal.end; if (!E) return; if ((E.ready || []).length && !S.sure) { S.sure = true; okAt = performance.now(); return paint(); } return send(E.m); }
  });
  async function hint() {
    if (busy || !ctx.hint) return; busy = true; let m = null; try { m = await ctx.hint(); } catch (e) { ctx.toast('추천을 받지 못했어요. 잠시 뒤 다시 눌러 주세요.', true); } busy = false; if (!m || !v.legal || dead) return;
    if (m.t === 'end') return ctx.toast('추천: 차례 마치기'); const g = m.t === 'pick' ? '' : MAIN[m.t] ? 'main:' + m.t : 'free:' + m.t; go(g); const N = now(), k = N && [...N.opts, ...(N.none ? [N.none] : [])].find((o) => K(o.m) === K(m)); if (N && N.none && k === N.none) return ctx.toast(`추천: ${N.none.label}`); if (k) { S.tip = k.key; choose(k.key); }
  }
  function whoSheet(i) { const p = v.players[i], pub = [...p.mis, ...p.ends].map((x) => v.cards[x]).filter(Boolean); shut = ctx.sheet(ctx.name(i), `<div class="g-signal sgs"><p class="wl"><b>${p.score}점</b>${['cr', 'en', 'pub', 'data', 'card'].map((k) => `<span class="fi">${ic(k)}${NAME[k]} ${k === 'card' ? p.handN : p[k]}</span>`).join('')}</p>${boardHtml(i)}${pub.length ? `<h3>낸 임무 · 끝 점수 카드</h3><ul class="pu">${pub.map((c) => `<li><b>${esc(c.name)}</b> ${esc(c.text)} ${prog(c, i)}</li>`).join('')}</ul>` : ''}</div>`); }
  function parts() { const R = v.result.rows, names = R[0].parts.map((x) => x[0]); shut = ctx.sheet('점수 자세히', `<div class="tblw"><table class="tbl"><thead><tr><th>항목</th>${R.map((r) => `<th class="n">${nm(r.seat)}</th>`).join('')}</tr></thead><tbody>${names.map((n, i) => `<tr><td>${esc(n)}</td>${R.map((r) => `<td class="n">${r.parts[i][1]}</td>`).join('')}</tr>`).join('')}<tr><td><b>합계</b></td>${R.map((r) => `<td class="n"><b>${r.score}</b></td>`).join('')}</tr></tbody></table></div>`); }

  /* ── 움직임: 새 사건만, 누르기를 막지 않음 ── */
  function banner(html, ms = 1100) { const b = document.createElement('div'); b.className = 'bn'; b.innerHTML = html; const l = $('.fxl'); while (l.children.length > 1) l.firstChild.remove(); l.appendChild(b); setTimeout(() => b.remove(), ms); }
  function events() {
    const N = v.ev.reduce((a, e) => Math.max(a, e.n || 0), evN), list = evN < 0 ? [] : v.ev.filter((e) => e.n > evN); evN = N; if (!list.length) return; const gainOf = {}; let snd = '';
    for (const e of list) {
      if (e.k === 'vp') gainOf[e.s] = (gainOf[e.s] || 0) + e.v; if (e.k === 'rotate') snd = snd || 'tick'; if (e.k === 'signal' || e.k === 'trace' || e.k === 'place') snd = snd || 'chip'; if (['launch', 'land', 'orbit'].includes(e.k)) snd = 'card';
      if (ctx.reduced) continue;
      if (e.k === 'sector' && Sx(e.sector)) banner(`${star(Sx(e.sector).color)}<b>${Sx(e.sector).name}</b><span>${sh(e.s)}${nm(e.s)} 차지</span>`);
      if (e.k === 'reveal') { const a = v.aliens[e.alien]; snd = 'win'; banner(`<svg class="bg1" viewBox="0 0 48 48">${BEING[e.id]}</svg><b>${esc(a.name)}</b><span>새로운 종족이 드러났어요</span>`, 1900); }
      if (e.k === 'land' && P(e.planet)) banner(`<svg class="bp" viewBox="-24 -20 48 40">${e.planet === 'whale' ? WHALE : ball(e.planet)}</svg><b>${P(e.planet).name} 착륙</b><span>${sh(e.s)}${nm(e.s)}</span>`, 1000);
      if (e.k === 'round') banner(`<b>${e.round}라운드</b><span>수입을 받았어요</span>`);
    }
    if (snd) ctx.sfx(snd); if (!ctx.reduced) for (const s of Object.keys(gainOf)) { const b = $(`.sc[data-s="${s}"]`); if (b && gainOf[s] > 0) { const f = document.createElement('em'); f.className = 'pf'; f.textContent = '+' + gainOf[s]; b.parentNode.appendChild(f); setTimeout(() => f.remove(), 1000); } }
  }

  /** 지금 볼 칸: 내가 정할 게 있을 때만 그 칸을 또렷하게 두고 나머지는 옅게. 옅은 칸을 누르면 그 할 일이 끝날 때까지 모두 또렷 (null = 모두 또렷) */
  const ZONES = ['who', 'skyb', 'p-plan', 'p-tech', 'p-alien', 'p-goal', 'p-mine', 'p-cards'], AT = (k) => (k === 'sky' ? 'skyb' : 'p-' + k);
  function focus(N) {
    if (!v.legal || v.over || lift === ctxKey) return null; const f = $('.tabs7').offsetParent ? [AT(S.tab)] : [];   // 폰: 지금 펴 둔 쪽은 늘 또렷
    if (N) return [...f, ...(N.where ? [AT(N.where)] : []), ...(N.a === 'analyze' ? ['p-mine'] : []), ...(N.a === 'scan' || N.a === 'buy' || N.opts.some((o) => o.card) ? ['p-cards'] : [])];
    return [...f, ...(S.go.startsWith('card:') ? ['p-cards'] : v.legal.end && !S.go ? [] : ['skyb', 'p-mine', 'p-cards'])];
  }
  function paint() {
    if (!v || dead) return; if (S.go && !valid(S.go)) { S.go = ''; S.pick = null; auto(); } const N = now(); sg.dataset.tab = S.tab; sg.classList.toggle('mine', !!v.legal); sg.classList.toggle('picking', !!N && !N.where && N.opts.length > 0); sg.classList.toggle('chosen', !!S.pick);
    const jump = N && S.at !== ctxKey + S.go; S.at = ctxKey + S.go;
    set('.who', whoHtml()); set('.res', resHtml()); set('.p-plan', planHtml(N)); set('.p-tech', techHtml(N)); set('.p-alien', alienHtml(N)); set('.p-goal', goalHtml(N)); set('.p-mine', v.me < 0 ? '' : `<h3>내 개인판${me().mile ? ` <small>다음 이정표 ${me().mile}점</small>` : ''}</h3>` + boardHtml(v.me, N)); set('.p-cards', cardsHtml()); set('.p-pick', pickHtml(N)); set('.dock', dockHtml(N) + (v.legal && !v.over && v.log.length ? `<p class="nw">방금: ${say(v.log[v.log.length - 1].t)}</p>` : ''));
    const want = N ? paneOf(N) : ''; root.querySelectorAll('.tabs7 button').forEach((b) => { const k = b.dataset.tab, o = k === S.tab || (k === 'sky' && S.tab === 'pick'); b.setAttribute('aria-current', k === S.tab ? 'true' : 'false'); b.classList.toggle('on', o && k === S.tab); b.classList.toggle('dot', k === want && k !== S.tab); });
    if (jump && N.where !== 'sky') { const c = root.querySelector('.pane .can:not(.no)'); if (c && c.offsetParent) c.scrollIntoView({ block: 'nearest' }); }
    if (size()) put(); else drawSky(N);
    const f = focus(N); for (const z of ZONES) $('.' + z).classList.toggle('dz', !!f && !f.includes(z)); sg.dataset.fz = f && N && N.opts.length ? N.where : '';
  }
  return {
    update(nv) {
      const old = v; v = nv; const C = v.legal && v.legal.choice, k = v.legal ? (C ? 'c' + C.options[0].m.c + C.kind : v.legal.end ? 'end' : 'main') + v.turn : 'w' + v.turn;
      if (k !== ctxKey) { const keep = ctxKey && ctxKey[0] !== 'w' && v.legal && !C && /^free:(move|place)$/.test(S.go) && valid(S.go); ctxKey = k; lift = ''; if (!keep) S.go = ''; S.pick = null; S.tip = ''; S.why = ''; S.sure = false; S.see = v.legal ? null : S.see; okAt = performance.now(); auto(); if (shut && v.legal && old && !old.legal) { try { shut(); } catch (e) {} shut = null; } }
      else if (S.pick) { const N = now(); if (!N || !N.opts.some((o) => o.key === S.pick)) S.pick = null; }
      paint(); events(); first = false;
    },
    destroy() { dead = true; ro.disconnect(); removeEventListener('resize', fitSky); removeEventListener('pointermove', mv); removeEventListener('pointerup', upp); removeEventListener('pointercancel', upp); root.innerHTML = ''; }
  };
}

const rules = () => `<h3>목표</h3><p>태양계를 탐사하고 별의 신호를 들어 외계 생명의 흔적을 찾아요. 5라운드(짧은 판은 3라운드) 뒤 점수가 가장 높은 사람이 이겨요.</p>
<h3>내 차례</h3><p>주요 행동을 꼭 1개 하고, 자유 행동은 앞뒤로 몇 번이든 해요. 다 했으면 '차례 마치기'를 눌러요.</p>
<table><tr><th>주요 행동</th><th>비용</th><th>하는 일</th></tr><tr><td>발사</td><td>자금 2</td><td>지구에 탐사선 1대</td></tr><tr><td>궤도</td><td>자금 1 · 에너지 1</td><td>행성에 있는 탐사선이 궤도선이 돼요. 첫 궤도는 3점 더</td></tr><tr><td>착륙</td><td>에너지 3</td><td>점수와 생체 흔적. 궤도선이 있으면 1 싸요</td></tr><tr><td>스캔</td><td>자금 1 · 에너지 2</td><td>지구 쪽 구역에 신호 1개, 펼친 카드 1장을 버리고 그 색 구역에 신호 1개</td></tr><tr><td>분석</td><td>에너지 1</td><td>윗줄 6칸이 찬 컴퓨터를 비우고 수식 흔적</td></tr><tr><td>카드</td><td>적힌 비용</td><td>손패 1장 쓰기</td></tr><tr><td>기술</td><td>인지도 6</td><td>태양계가 돌고 기술 1개</td></tr><tr><td>마치기</td><td>없음</td><td>이번 라운드에서 빠지기</td></tr></table>
<h3>자유 행동</h3><ul><li>이동: 에너지 1에 한 칸. 소행성에서 나갈 때는 2</li><li>데이터: 컴퓨터 칸에 놓기</li><li>임무: 조건을 채운 임무 완수</li><li>교환: 같은 것 2개를 다른 것 1개로</li><li>카드 사기: 인지도 3</li><li>버리기: 손패 1장을 버리고 모서리 보너스</li></ul>
<h3>도는 태양계</h3><p>구멍 뚫린 원반 3장이 겹쳐 있어요. 기술을 연구할 때와 라운드에서 처음 마칠 때 시계 반대 방향으로 한 칸 돌아요. 1장, 2장, 3장이 차례로 돌아가며 움직여요. 행성이나 혜성에 들어가면 인지도 +1.</p>
<h3>별 구역</h3><p>신호를 놓으면 데이터 1개를 받아요. 두 번째 자리는 2점. 칸이 다 차면 신호가 가장 많은 사람이 적힌 보상을 받고, 2등은 신호 1개를 남겨요.</p>
<h3>컴퓨터</h3><p>데이터를 왼쪽부터 6칸 채우면 분석할 수 있어요. 연산 보드 기술을 넣은 자리는 윗칸 2점과 아랫칸 보상이 생겨요.</p>
<h3>외계 종족</h3><p>전파 · 생체 · 수식 흔적이 모두 모이면 숨은 종족이 드러나고, 종족마다 다른 규칙과 카드가 생겨요. 한 판에 다섯 종족 중 둘이 나와요.</p>
<h3>황금 목표판</h3><p>25 · 50 · 70점을 지날 때마다 하나를 골라요. 먼저 고를수록 점수가 커요. 게임이 끝날 때 끝 점수 카드와 함께 계산해요.</p>
<h3>화면 쓰는 법</h3><p>내 차례에는 지금 볼 곳만 또렷하고 나머지는 옅어요. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷해져요.</p>
<p>카드와 종족은 잠만보에서 새로 만들었어요.</p>`;

export default { fit: true, mount, rules };
