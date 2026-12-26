/* 해골 해적단 — 게임 화면. 규칙 판정은 서버가 하고, 여기서는 view 를 그리고 고른 것을 보냄 (형식: 규격 문서의 skull 절) */
const SUIT = ['앵무새', '보물상자', '보물지도', '해적기'], TRUMP = 3;
const suit = c => c < 56 ? Math.floor(c / 14) : -1, val = c => c % 14 + 1;
const KIND = c => c < 56 ? 's' + suit(c) : c < 61 ? 'esc' : c < 66 ? 'pir' : ['tig', 'king', 'mer', 'mer', 'kra', 'wha', 'loot', 'loot'][c - 66];
const SP = {   // 특수 카드: 이름, 고르면 보이는 한 줄 설명
  esc: ['탈출', '거의 언제나 져요. 트릭을 피할 때 내요.'],
  pir: ['해적', '숫자와 인어를 이겨요. 스컬킹에게는 져요.'],
  tig: ['티그리스', '해적이나 탈출 가운데 골라 내요.'],
  king: ['스컬킹', '숫자와 해적을 이겨요. 인어에게만 져요.'],
  mer: ['인어', '숫자와 스컬킹을 이겨요. 해적에게는 져요.'],
  kra: ['크라켄', '이 트릭은 아무도 못 가져가요.'],
  wha: ['흰고래', '무늬와 상관없이 가장 큰 숫자가 이겨요.'],
  loot: ['약탈품', '탈출처럼 져요. 딴 사람과 동맹이 돼요.'],
};
const POWER = {   // 해적 능력(카드 61~65 순서): 카드에 적는 말, 이름, 설명, 손패에서 고르면 보이는 말
  lead: ['다음', '선 정하기', '다음 트릭을 누가 시작할지 정해요.', '이기면 다음 선을 정해요.'],
  swap: ['교환', '카드 바꾸기', '남은 카드에서 2장을 받고 2장을 버려요.', '이기면 2장을 받고 2장을 버려요.'],
  bet: ['걸기', '점수 걸기', '비딩에 성공하면 건 점수를 얻고, 실패하면 잃어요.', '이기면 비딩 성공에 점수를 걸어요.'],
  peek: ['보기', '남은 카드 보기', '아무도 받지 않은 카드를 혼자 봐요.', '이기면 남은 카드를 혼자 봐요.'],
  bid: ['비딩', '비딩 고치기', '내 비딩을 1 올리거나 내릴 수 있어요.', '이기면 비딩을 1 고칠 수 있어요.'],
}, PK = Object.keys(POWER);
const BONUS = { n14: '14 카드', t14: '해적기 14', mermaid: '인어 잡기', pirate: '해적 잡기', captain: '스컬킹 잡기', loot: '약탈품 동맹', bet: '점수 걸기' };

/* ── 그림: 카드는 100×142 칸. 무늬마다 테두리 색 · 가운데 그림 · 배지가 하나씩이고 <use> 로 불러 씀 ── */
const INK = '#1B1512', GOLD = '#E2B24A';
const FRAME = { s0: '#3E9B3A', s1: '#F0B51E', s2: '#7A3FA0', s3: '#17151A', esc: '#2F6FB0', pir: '#C8352B', tig: '#C8352B', king: '#17151A', mer: '#1E9E97', kra: '#8E2748', wha: '#C9D0D6', loot: '#4A3A30' };
const P = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`, ln = (d, s, w = 2) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}"/>`, O = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${e}/>`, bg = f => P('M0 0H100V142H0Z', f);
const use = (id, t = '', c = '') => `<use href="#sk-${id}"${t ? ` transform="${t}"` : ''}${c ? ` color="${c}"` : ''}/>`;
const coin = (x, y, r = 5) => O(x, y, r, '#F7CB3C', ` stroke="#9A6A10" stroke-width="1.4"`);
const pile = (x, y, n) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x + (i % 2 ? 1 : -1)}" cy="${y - i * 5}" rx="11" ry="4.5" fill="#F7CB3C" stroke="#8A5D0C" stroke-width="1.6"/>`).join('');
/** 해적 다섯: 살색, 머리색, 모자('hat' 삼각모 · 'cloth' 두건), 모자 색, 옷 색, 수염, 안대, 긴 머리 */
const pirate = ([skin, hair, cap, hc, coat, beard, patch, long], sky) => bg(sky) + P('M0 96C20 88 40 100 60 92S90 90 100 94V142H0Z', '#5D8FA6')
  + (long ? P('M40 50C34 70 34 84 30 98H84C80 84 78 70 72 50Z', hair) : '') + P('M24 142C24 100 34 86 56 86S90 100 90 142Z', coat) + P('M46 84L56 100L66 84Z', '#F4EBDC') + P('M50 70h12v14c-3 4-9 4-12 0Z', skin)
  + P('M41 52C41 38 71 38 71 52V62C71 72 64 80 56 80S41 72 41 62Z', skin) + (beard ? P('M41 60C44 66 50 65 56 65S68 66 71 60V66C71 78 64 88 56 88S41 78 41 66Z', hair) + ln('M51 71Q56 74 61 71', '#5B1E15', 1.8) : ln('M51 71Q56 75 61 70', '#7A2B1E', 1.8))
  + (patch ? P('M45 54h10c0 8-9 8-10 0Z', INK) + ln('M41 50L71 56', INK, 1.4) : O(50, 57, 1.9, INK)) + O(62, 57, 1.9, INK) + ln('M46 52l7 1M59 53l7-1', hair, 1.8)
  + (cap === 'hat' ? P('M26 48C38 46 42 28 56 28S74 46 86 48C76 58 36 58 26 48Z', hc) + ln('M27 48.5C40 56 72 56 85 48.5', GOLD, 2) + use('sk', 'translate(56 40)scale(.42)', '#fff')
    : P('M40 52C38 34 48 30 56 30S74 34 72 52C62 46 50 46 40 52Z', hc) + P('M71 48l12 4-3 4 5 6-13-6Z', hc) + ln('M41 49C50 44 62 44 71 49', '#fff', 1.6));
const PIRATES = [[['#F0C39A', '#B5421D', 'hat', '#1F4E86', '#1F4E86', 0, 0, 1], '#F3D9A0'], [['#E3B083', '#4A2C16', 'cloth', '#2E7D4F', '#7B4A22', 1, 0, 0], '#CFE3EA'], [['#EDC19B', '#1F1A18', 'hat', '#1F1A18', '#7A1F1B', 1, 1, 0], '#E9C7A8'], [['#9A6340', '#231713', 'cloth', '#C99012', '#5B2C74', 0, 0, 1], '#F3D9A0'], [['#EDBD94', '#C96A1C', 'cloth', '#A92A20', '#33404C', 1, 1, 0], '#CFE3EA']];
const mermaid = (hair, skin) => bg('#8FD6D6') + P('M0 98Q12 92 25 98T50 98T75 98T100 98V142H0Z', '#2D8E98') + ln('M10 118q8-5 16 0M34 112q8-5 16 0', '#BFEDEA', 2)
  + P('M50 78C48 98 78 98 82 74C83 66 82 62 84 56L94 46L82 50L72 43L77 57C76 68 70 76 64 72Z', '#128277') + ln('M58 86q4-5 8-1M68 83q3-5 7-2M74 73q3-3 6 0', '#7CE0C9', 1.6)
  + P('M40 50C34 66 34 76 26 88C40 90 44 82 48 74L64 72C68 76 70 74 70 68C72 58 70 40 56 36C46 36 42 42 40 50Z', hair) + P('M48 64C48 74 48 78 50 82C56 88 64 82 64 74L63 64Z', skin) + P('M46 66h20l-1 7q-9 4-18 0Z', '#F3B7C4')
  + P('M46 48C46 40 66 40 66 48V54C66 60 61 65 56 65S46 60 46 54Z', skin) + P('M45 52C46 42 54 42 58 44C64 45 66 48 67 53C68 42 64 37 56 37S44 42 45 52Z', hair) + O(52, 54, 1.7, INK) + O(61, 54, 1.7, INK) + ln('M53 59.500q3.5 2.5 7 0', '#A33A3A', 1.6);
const ART = {
  s0: bg('#C4E6F3') + P('M0 112C18 98 34 110 50 104S84 96 100 106V142H0Z', '#63A862') + P('M0 124C20 114 40 126 60 120S90 118 100 122V142H0Z', '#3F8443')
    + P('M42 84L18 110L27 109L26 117L35 111L38 118L54 90Z', '#B11F1A') + P('M36 92L22 109L28 108L40 97Z', '#F2C230') + P('M58 66C58 50 68 36 88 32C87 40 89 42 87 47C87 51 86 54 83 57C81 64 74 70 66 74Z', '#1B5FB4') + P('M60 66C62 54 70 46 80 42C80 52 74 64 66 72Z', '#F2C230')
    + P('M38 90C40 74 52 62 64 57C73 54 80 59 79 67C77 80 62 93 48 95C42 96 38 94 38 90Z', '#DE2C22') + O(72, 62, 10, '#DE2C22') + P('M69 60c4-5 11-4 12 1 0 5-8 8-12 4Z', '#fff') + O(75, 60, 1.9, INK) + P('M79 55C89 54 91 64 85 71C84 67 81 66 79 66Z', INK)
    + P('M58 74C48 62 34 50 12 50C14 56 18 57 18 60C17 62 21 65 23 66C23 69 28 72 31 73C32 76 38 80 43 80C48 84 54 84 58 80Z', '#1B5FB4') + P('M58 74C50 64 40 58 29 56C31 64 38 72 46 78C51 81 55 81 58 80Z', '#F2C230') + P('M60 74C53 66 47 62 40 61C42 68 49 76 57 80Z', '#DE2C22'),
  s1: bg('#C9EAF1') + P('M0 74H100V92H0Z', '#58B3C4') + P('M0 90C20 84 40 92 60 87S90 88 100 86V142H0Z', '#F0D898') + P('M22 100h64l6 7H28Z', '#D2B26C')
    + P('M24 68C22 44 30 38 36 38H70C78 38 86 44 84 68Z', '#7A4719') + P('M30 68C29 50 34 45 39 45H68C74 45 79 50 78 68Z', '#3E220C') + P('M26 72C30 58 42 50 53 54C64 48 78 58 82 72Z', '#F5C431') + coin(40, 63) + coin(52, 59) + coin(65, 62) + coin(46, 68) + coin(59, 68) + coin(73, 68) + coin(33, 69)
    + P('M22 70H86V102H22Z', '#A3672A') + ln('M23 81H85M23 91H85', '#7A4719', 1.6) + P('M22 70H86V76H22ZM29 70h7v32h-7ZM72 70h7v32h-7Z', '#E9B233') + P('M47 72h14v15H47Z', '#F7CB3C', ' stroke="#8A5D0C" stroke-width="1.6"') + O(54, 78, 2.2, INK) + ln('M54 79v5', INK, 2) + coin(28, 111) + coin(42, 116, 5.5) + coin(53, 109, 4.5),
  s2: bg('#6A4391') + ln('M0 30H100M0 58H100M0 88H100M0 118H100', '#56337B', 2) + P('M18 52L30 47L46 50L62 45L86 48L83 66L87 84L83 104L64 102L48 107L31 103L16 107L19 88L15 70Z', '#F0DBA6', ' stroke="#A9803C" stroke-width="2"')
    + P('M27 62C36 56 46 60 48 66C58 64 72 62 76 72C80 84 68 94 56 90C46 98 30 94 30 84C22 78 22 68 27 62Z', '#D9BE7C') + ln('M27 62C36 56 46 60 48 66C58 64 72 62 76 72C80 84 68 94 56 90C46 98 30 94 30 84C22 78 22 68 27 62Z', '#8A6428', 1.8)
    + `<path d="M31 88C40 80 46 88 54 82S64 84 68 82" fill="none" stroke="#B3261E" stroke-width="3" stroke-dasharray="4 5"/>` + ln('M66 76l9 9M75 76l-9 9', '#B3261E', 4)
    + P('M50 48h8l-2 20-2 6-2-6Z', '#DDE5EA', ' stroke="#5E6A72" stroke-width="1.4"') + P('M43 43h22v6H43Z', GOLD, ' stroke="#7A5510" stroke-width="1.4"') + P('M50.5 24h7v19h-7Z', '#5B2F14') + O(54, 23, 4.5, GOLD, ' stroke="#7A5510" stroke-width="1.4"'),
  s3: bg('#4B3F6B') + P('M0 34C20 20 40 38 62 26S90 28 100 22V0H0Z', '#372D52') + P('M0 112C20 100 44 114 64 106S90 104 100 108V142H0Z', '#2C2444') + ln('M0 104C16 98 28 106 40 102', '#6E5F96', 3)
    + ln('M24 36V130', '#8A6A48', 5) + P('M25 46C38 36 50 52 64 45C74 41 82 43 92 40L87 62L93 90C80 95 70 85 58 92C46 98 38 89 25 94Z', '#121014', ' stroke="#5E5480" stroke-width="1.6"')
    + ln('M41 78L75 92M75 78L41 92', '#F6F1E4', 5) + use('sk', 'translate(58 66)', '#F6F1E4'),
  esc: bg('#F3A65E') + P('M0 60H100V96H0Z', '#F7C77E') + O(72, 58, 11, '#FDE9B0') + P('M0 78Q12 73 25 78T50 78T75 78T100 78V142H0Z', '#235A8C') + ln('M8 112q8-5 16 0M36 118q8-5 16 0', '#8FC1E6', 2)
    + ln('M46 32V72M64 40V72', '#4A2A12', 2.6) + P('M44 36C34 44 32 54 30 62H44Z', '#FFF8E8') + P('M48 34C60 42 62 54 60 62H48Z', '#FFF8E8') + P('M66 44C74 50 76 56 75 63H66Z', '#FFF8E8') + P('M26 66H82L74 82H34Z', '#6B3B17') + P('M26 66H82L80 70H28Z', GOLD),
  tig: bg('#F1C9A0') + P('M0 94C20 88 40 98 60 92S90 90 100 94V142H0Z', '#B46A3C') + P('M38 48C28 70 34 84 24 100H90C82 86 84 70 74 48Z', '#A3341A') + P('M24 142C24 102 36 88 56 88S92 102 92 142Z', '#7E1420') + P('M47 86L56 102L66 86Z', '#F3C79F') + P('M50 70h12v16c-3 4-9 4-12 0Z', '#F3C79F')
    + P('M42 52C42 40 70 40 70 52V62C70 72 63 79 56 79S42 72 42 62Z', '#F3C79F') + P('M45 56q5-4 9 0q-4 4-9 0M58 56q5-4 9 0q-4 4-9 0', '#fff') + O(50, 56, 1.9, '#246B45') + O(62, 56, 1.9, '#246B45') + P('M51 69q5-4 10 0q-5 5-10 0Z', '#B3261E') + P('M10 50C28 40 40 44 44 30C50 22 64 22 68 30C72 44 86 40 100 48C80 60 32 60 10 50Z', INK) + ln('M43 38C50 42 62 42 69 38', '#C8352B', 4),
  king: bg('#3A2F45') + P('M0 0H100V40C70 60 30 20 0 44Z', '#2A2135') + `<g transform="translate(54 66)" fill="none" stroke="#8E5B22"><circle r="33" stroke-width="5"/><path d="M0-43V43M-43 0H43M-30-30L30 30M30-30L-30 30" stroke-width="4"/></g>`
    + P('M20 142C20 102 34 86 55 86S92 102 92 142Z', '#0F0D11') + ln('M46 90L40 142M64 90L70 142', GOLD, 2.5) + use('sk', 'translate(55 60)scale(1.35)', '#F2E8D0') + P('M22 50C38 48 38 26 55 26S72 48 88 50C76 60 34 60 22 50Z', '#0F0D11', ` stroke="${GOLD}" stroke-width="2.2"`) + use('sk', 'translate(55 40)scale(.5)', GOLD),
  kra: bg('#3B1430') + P('M0 104Q12 98 25 104T50 104T75 104T100 104V142H0Z', '#5C1D3C') + ln('M52 34V66M52 38C62 42 64 52 62 58H52', '#E9D9C0', 2.5) + P('M52 38C64 42 66 52 63 59H52Z', '#E9D9C0') + P('M32 66H76L68 84H40Z', '#7A4719') + P('M32 66H76L74 70H34Z', GOLD)
    + ln('M20 142C8 104 38 94 34 72C31 56 14 62 20 70M84 142C98 108 68 96 74 74C78 56 94 62 88 72M52 142C50 116 62 104 56 84', '#D6384B', 9) + ln('M22 130C16 108 38 96 37 78M84 130C92 110 70 98 72 82M54 132C54 116 62 104 58 92', '#F7A6A0', 2.2),
  wha: bg('#E9F1F5') + P('M0 34Q12 28 25 34T50 34T75 34T100 34V142H0Z', '#A9C6D4') + P('M0 100Q12 94 25 100T50 100T75 100T100 100V142H0Z', '#7FA6B8') + ln('M30 44c0-7-8-7-8-1M30 44c0-7 8-7 8-1M30 44v6', '#5E8294', 2.2)
    + P('M14 66C14 52 30 48 46 50C62 52 68 62 78 58C82 54 80 46 74 40C84 40 88 44 90 48C92 44 96 42 100 42C100 56 92 62 88 68C82 84 60 90 42 88C24 88 14 80 14 66Z', '#FCFEFF', ' stroke="#4F6F80" stroke-width="2.2"') + ln('M16 72C28 80 42 78 52 74M28 84C36 86 46 82 52 76', '#9DB4C0', 2) + O(28, 64, 2.2, INK) + P('M46 78C52 84 52 92 46 96C42 90 40 84 40 78Z', '#E3EDF2', ' stroke="#4F6F80" stroke-width="1.8"'),
  loot: bg('#6A523F') + P('M0 92H100V142H0Z', '#4A3626') + pile(34, 80, 4) + pile(74, 80, 6) + pile(54, 84, 8) + coin(26, 112, 6) + coin(44, 116, 6) + coin(86, 50, 0),
  mer0: mermaid('#C2521B', '#F4CBA4'), mer1: mermaid('#4A2A6B', '#C98F63'),
};
PIRATES.forEach((x, i) => { ART['pir' + i] = pirate(...x); });
/** 배지: 가운데 (0,0) 반지름 20 */
const disc = (f, g) => O(0, 0, 18.5, f, ` stroke="${GOLD}" stroke-width="3"`) + g;
const BADGE = {
  s0: disc('#8FD07C', ''), s1: disc('#FFD54A', ''), s2: disc('#D6BDEB', ''), s3: disc('#17151A', ''),
  esc: disc('#1F5C9C', use('fl', '', '#fff')), pir: disc('#BE2C23', use('sw', '', '#fff')),
  tig: P('M-13 13A18.5 18.5 0 0 1 13-13Z', '#1F5C9C') + P('M-13 13A18.5 18.5 0 0 0 13-13Z', '#BE2C23') + ln('M-13 13L13-13', GOLD, 2) + O(0, 0, 18.5, 'none', ` stroke="${GOLD}" stroke-width="3"`) + use('fl', 'translate(-6 -6)scale(.58)', '#fff') + use('sw', 'translate(7 7)scale(.58)', '#fff'),
  king: disc('#17151A', use('sk', 'translate(0 3)scale(.85)', '#F2C65A') + P('M-10-7L-11-15L-5-11L0-17L5-11L11-15L10-7Z', '#F2C65A')),
  mer: disc('#0F6E68', P('M0 11C-4 11-5 8-5 8C-13 4-13-5-9-9C-5-14 5-14 9-9C13-5 13 4 5 8C5 8 4 11 0 11Z', '#F6E7DC') + ln('M0 8V-11M-3 8L-7-8M3 8L7-8', '#C98A86', 1.8) + O(0, 7, 3.5, '#fff', ' stroke="#C98A86" stroke-width="1.2"')),
  kra: disc('#5E1430', ln('M-9 12C-1 12 9 9 9-1C9-11-5-13-7-4C-8 3 2 5 3-1', '#FF9C96', 4.5)),
  wha: disc('#F4F8FA', P('M-13-9C-6-10-2-6 0-2C2-6 6-10 13-9C11-2 6 1 3 3L4 12H-4L-3 3C-6 1-11-2-13-9Z', '#3F6072')),
  loot: disc('#4A3A30', coin(-5, 4, 6.5) + coin(6, 5, 6) + coin(0, -5, 6.5)),
};
const SPRITE = `<svg width="0" height="0" class="sk-sp" aria-hidden="true"><defs><clipPath id="sk-w"><rect x="8.5" y="8.5" width="83" height="125" rx="3"/></clipPath>`
  + `<g id="sk-sk"><path d="M-12-1a12 12 0 0 1 24 0c0 4-2 6-4 8v5q-8 4-16 0v-5c-2-2-4-4-4-8Z" fill="currentColor"/><path d="M-8-1q4-3 6 1q0 4-3 4t-3-5M2 0q2-4 6-1q0 5-3 5t-3-4M-1.5 5L0 2.500L1.5 5Z" fill="#17151A"/><path d="M-3 9v4M0 9v4.500M3 9v4" stroke="#17151A" stroke-width="1.4"/></g>`
  + `<g id="sk-sw" fill="none" stroke="currentColor" stroke-width="3.2"><path d="M-10-11L10 10M10-11L-10 10"/><path d="M3 11L11 3M-3 11L-11 3" stroke-width="2.6"/></g><g id="sk-fl"><path d="M-8-12V13" stroke="currentColor" stroke-width="2.6"/><path d="M-8-11C-2-14 4-8 12-11V3C4 6-2 0-8 3Z" fill="currentColor"/></g>`
  + Object.entries(ART).map(([k, a]) => `<g id="sk-a-${k}"><path d="M8 1H92A7 7 0 0 1 99 8V134A7 7 0 0 1 92 141H8A7 7 0 0 1 1 134V8A7 7 0 0 1 8 1Z" fill="#FDFBF4"/><rect x="3.5" y="3.5" width="93" height="135" rx="5" fill="${FRAME[k] || FRAME[k.slice(0, 3)]}"/><g clip-path="url(#sk-w)">${a}</g><rect x="8.5" y="8.5" width="83" height="125" rx="3" fill="none" stroke="${GOLD}" stroke-width="1.6"/></g>`).join('')
  + Object.entries(BADGE).map(([k, a]) => `<g id="sk-b-${k}">${a}</g>`).join('') + '</defs></svg>';

const chip = t => `<g class="tg"><rect x="4" y="44" width="${t.length > 1 ? 46 : 30}" height="25" rx="6"/><text x="${t.length > 1 ? 27 : 19}" y="63">${t}</text></g>`;
/** 카드 한 장(그림만). as = 티그리스를 무엇으로 냈는지, pw = 해적 능력을 쓰는 판 */
function card(c, as, pw) {
  const k = KIND(c), num = c < 56, b = k === 'tig' && as ? (as === 'escape' ? 'esc' : 'pir') : k;
  const badge = use('b-' + b) + (num ? `<text y="9.5">${val(c)}</text>` : '');
  const tag = num ? (val(c) === 14 ? chip(suit(c) === TRUMP ? '+20' : '+10') : '') : k === 'pir' && pw ? chip(POWER[PK[c - 61]][0]) : as ? chip(as === 'escape' ? '탈출' : '해적') : '';
  return `<svg class="c ${k}" viewBox="0 0 100 142" aria-hidden="true"><use href="#sk-a-${k === 'pir' || k === 'mer' ? k + (k === 'pir' ? c - 61 : c - 68) : k}"/>${num ? '' : `<path d="M3 83H97L92 95L97 107H3L8 95Z" fill="#F6E7C1" stroke="#7D5C26" stroke-width="1.6"/><text class="rb" x="50" y="102.5">${SP[k][0]}</text>`}<g class="bd" transform="translate(23 23)">${badge}</g><g class="bd" transform="translate(79 121)rotate(180)scale(.82)">${badge}</g>${tag}</svg>`;
}
const mini = k => `<svg class="ic" viewBox="-20 -20 40 40" aria-hidden="true">${use('b-' + k)}${k[0] === 's' ? `${MARK[+k[1]]}` : ''}</svg>`;
// 작은 무늬 표시(글 옆): 앵무새 머리 · 상자 · 지도 · 해골
const MARK = [
  P('M-9 11C-11-2-7-11 1-11C8-11 10-5 8-1C7 4 4 4 4 11Z', '#C2211B') + P('M7-7C14-6 13 3 8 5C8 1 6 0 4-1Z', INK) + O(2, -5, 2, '#fff'),
  P('M-11-1C-11-9-8-10-5-10H5C8-10 11-9 11-1Z', '#7A4719') + P('M-11 0H11V10H-11Z', '#8F5620') + P('M-3-3H3V4H-3Z', '#fff', ' stroke="#5B3410" stroke-width="1.4"'),
  P('M-11-8L-4-10L4-7L11-9V8L4 10L-4 7L-11 9Z', '#FFF3CF', ' stroke="#5B3A80" stroke-width="1.6"') + ln('M1-2l6 6M7-2l-6 6', '#B3261E', 2.8),
  use('sk', 'scale(.95)', '#F6F1E4'),
];

// 트릭에서 잡은 카드 → 효과에 나오는 말
const CATCH = { captain: '스컬킹을 잡았어요!', mermaid: '인어를 잡았어요!', pirate: '해적을 잡았어요!' };
const cardName = (c, as, pw) => c < 56 ? `${SUIT[suit(c)]} ${val(c)}` : SP[KIND(c)][0] + (as ? `(${as === 'escape' ? '탈출' : '해적'})` : pw && c > 60 && c < 66 ? `(${POWER[PK[c - 61]][1]})` : '');
const effect = (c, pw) => c < 56 ? (suit(c) === TRUMP ? '으뜸 무늬라 다른 무늬를 모두 이겨요.' : '낸 무늬 가운데 큰 숫자가 이겨요.') : pw && c > 60 && c < 66 ? POWER[PK[c - 61]][3] : SP[KIND(c)][1];
const num = x => x < 0 ? '−' + -x : '' + x;
const sign = x => x > 0 ? '+' + x : num(x);

function mount(root, ctx) {
  const esc = ctx.esc;
  let v = null, room = null, pick = null, bid = null, opt = null, drop = [], sent = null, heard = -1, close = null, since = 0, tip = null, asking = false;   // opt · drop: 해적 능력에서 고른 값 · 버릴 카드, since: 미리 골라 둔 카드가 있는 채로 내 차례가 된 때
  root.innerHTML = SPRITE + '<div class="w"><div class="mt"></div><ul class="ps" aria-label="참가자 (자리 순서)"></ul><section class="tb" aria-label="탁자"></section><div class="ac"></div><div class="hd" role="group" aria-label="내 카드"></div></div>';
  const w = root.lastElementChild, [mt, ps, tb, ac, hd] = w.children;

  /* ── 카드 효과: 낸 카드가 날아가 놓이고, 특수 카드 · 역전 · 트릭 결과를 짧게 보여 줌 ──
   * 위에 얹은 층(.fxl)에서만 움직여 누르기를 막지 않고, 다시 그려도 끊기지 않음. 같은 내용이 탁자 위 글로도 나오므로 화면 낭독기에는 숨김.
   * transform · opacity 만 씀. ctx.reduced(동작 줄이기 · 메뉴의 '카드 효과 끄기')면 아무것도 안 함 */
  const fxl = document.createElement('div'); fxl.className = 'fxl'; fxl.setAttribute('aria-hidden', 'true'); w.append(fxl);
  const live = () => !ctx.reduced && !document.hidden && !!fxl.animate, timers = new Set(), feel = k => { if (ctx.haptic) ctx.haptic(k); };
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (v) f(); }, ms); timers.add(t); };
  const at = el => { const a = w.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2, w: b.width, h: b.height }; };
  const slot = s => tb.querySelectorAll('.ts li')[v.order.indexOf(s)], OUT = 'cubic-bezier(.2,0,0,1)';
  /** 조각 하나: 가운데가 (x, y). frames 의 t 는 그 자리에서의 transform */
  function bit(cls, x, y, css, frames, o, html = '') {
    const d = document.createElement('i'); d.className = cls; d.style.cssText = `left:${x}px;top:${y}px;${css}`; d.innerHTML = html; fxl.append(d);
    d.animate(frames.map(({ t = '', ...f }) => ({ ...f, transform: 'translate(-50%,-50%) ' + t })), { easing: OUT, fill: 'both', ...o }).finished.then(() => d.remove(), () => d.remove());
  }
  const ring = (p, c, delay = 0, k = 1.7) => bit('rg', p.x, p.y, `width:${p.h}px;height:${p.h}px;color:${c}`, [{ t: 'scale(.4)', opacity: .95 }, { t: `scale(${k})`, opacity: 0 }], { duration: 520, delay });
  /** 흩어지는 조각들. up: 위로 떠오름(물방울), 아니면 튀었다가 떨어짐 */
  function burst(p, n, css, far, { up = 0, delay = 0, html = '' } = {}) {
    for (let i = 0; i < n; i++) {
      const a = (i + Math.random() * .7) / n * 6.283, d = far * (.55 + Math.random() * .5), x = Math.cos(a) * d * (up ? .6 : 1), y = up ? -Math.abs(Math.sin(a)) * d - d * .5 : Math.sin(a) * d;
      bit('bt', p.x + (up ? x * .5 : 0), p.y, Array.isArray(css) ? css[i % css.length] : css, [{ t: 'scale(.3)', opacity: 1 }, { t: `translate(${x}px,${y}px) rotate(${a * 90}deg)`, opacity: 1, offset: .55 }, { t: `translate(${x * 1.15}px,${y + (up ? -14 : 26)}px) rotate(${a * 140}deg) scale(.6)`, opacity: 0 }], { duration: 760, delay: delay + (up ? i * 28 : 0) }, html);
    }
  }
  const word = (t, p, delay = 0, big = '') => bit('wd' + big, Math.min(Math.max(p.x, big ? 130 : 44), w.clientWidth - (big ? 130 : 44)), p.y, '', [{ t: 'scale(.6)', opacity: 0 }, { t: 'scale(1.12)', opacity: 1, offset: .16 }, { t: 'scale(1)', opacity: 1, offset: .26 }, { t: 'scale(1)', opacity: 1, offset: .8 }, { t: 'translateY(-10px)', opacity: 0 }], { duration: 1050, delay }, t);
  const over = (p, k) => { const t = at(tb); return Math.max(t.y - t.h / 2 + 24, p.y - p.h * k); };   // 카드 위쪽(탁자 밖으로는 안 나감)
  const shake = (el, px, delay = 0) => el.animate([0, -1, 1, -.7, .5, 0].map(k => ({ transform: `translate(${k * px}px,${-k * px * .5}px)` })), { duration: 260, delay });
  const goldy = 'width:9px;height:9px;background:#F0BE4E', coinH = 'width:14px;height:14px;border-radius:50%;background:#F0BE4E;box-shadow:inset 0 0 0 3px #B98518';

  /** 특수 카드마다 다른 효과. p = 놓인 자리 */
  const SHOW = {
    pir(p, c, li) { for (const [r, d] of [[-42, 0], [42, 90]]) bit('sl', p.x, p.y, `width:${p.h * 1.25}px`, [{ t: `rotate(${r}deg) scaleX(0)`, opacity: 1 }, { t: `rotate(${r}deg) scaleX(1)`, opacity: 1, offset: .4 }, { t: `rotate(${r}deg) scaleX(1) scaleY(.2)`, opacity: 0 }], { duration: 380, delay: d }); shake(li, 4, 60); burst(p, 8, 'width:12px;height:3px;background:#FFE9B0', p.h * .6, { delay: 90 }); ctx.sfx('sword'); },
    king(p) { ring(p, '#F0BE4E', 0, 2.3); ring(p, '#fff', 110, 1.8); shake(tb, 5); burst(p, 14, [goldy, 'width:9px;height:9px;background:#17151A;box-shadow:0 0 0 1px #F0BE4E'], p.h * .95); ctx.sfx('boom'); feel('warn'); },
    mer(p) { [0, 130, 260].forEach(d => ring(p, '#7FE3DA', d, 1.9)); burst(p, 12, 'width:11px;height:11px;border-radius:50%;border:2px solid #CFFAF5;background:#7FE3DA66', p.h * .8, { up: 1 }); ctx.sfx('splash'); },
    esc(p, c, li) { li.firstElementChild.animate([{ transform: 'none' }, { transform: 'rotate(-7deg) translateY(3px)' }, { transform: 'rotate(5deg) translateY(4px)' }, { transform: 'none' }], { duration: 520 }); burst(p, 5, 'width:16px;height:16px;border-radius:50%;background:#E9F1F566', p.h * .5, { up: 1 }); },
    kra(p) { bit('ik', p.x, p.y, `width:${p.h}px;height:${p.h}px`, [{ t: 'scale(.2)', opacity: .95 }, { t: `scale(${Math.max(3, w.clientWidth / p.h * 1.6)})`, opacity: .8, offset: .55 }, { t: `scale(${Math.max(3, w.clientWidth / p.h * 1.7)})`, opacity: 0 }], { duration: 900 }); shake(tb, 6); ctx.sfx('boom'); feel('warn'); },
    wha(p) { const h = at(tb); bit('wv', h.x, h.y, `width:${h.w * .7}px;height:${h.h}px`, [{ t: `translateX(${-h.w}px)`, opacity: .9 }, { t: `translateX(${h.w}px)`, opacity: .9 }], { duration: 850, easing: 'ease-in-out' }); shake(tb, 3, 250); ctx.sfx('splash'); },
    loot(p) { burst(p, 10, coinH, p.h * .75); ctx.sfx('coin'); },
    n14(p) { bit('sh', p.x, p.y, `width:${p.w}px;height:${p.h}px`, [{ opacity: 1 }, { opacity: 1 }], { duration: 620 }, '<b></b>'); burst(p, 6, goldy, p.h * .6, { delay: 200 }); ctx.sfx('coin'); },
  };
  function showPlay(e, from) {
    const li = slot(e.s), pc = li && li.querySelector('.pc'); if (!pc || !pc.firstElementChild) return;
    const p = at(pc), k = KIND(e.c), kind = k === 'tig' ? (e.as === 'escape' ? 'esc' : 'pir') : SHOW[k] ? k : e.c < 56 && val(e.c) === 14 ? 'n14' : '', heavy = kind === 'king' || kind === 'kra' || kind === 'wha';
    const go = from ? `translate(${from.x - p.x}px,${from.y - p.y}px) scale(${Math.min(1.2, from.h / p.h)})` : 'translateY(16px)', turn = k === 'tig' ? ' rotateY(180deg)' : '';
    pc.style.position = 'relative'; pc.style.zIndex = 3;
    pc.animate([{ transform: go + turn, opacity: from ? 1 : 0 }, ...(heavy ? [{ transform: 'translateY(-10px) scale(1.35)', offset: .7 }] : []), { transform: 'none', opacity: 1 }], { duration: heavy ? 380 : 240, easing: OUT });
    const hit = heavy ? 340 : 200, i = v.order.indexOf(e.s), lead = i > 0 && v.now.i === i;
    if (kind) later(() => SHOW[kind](p, e.c, li), hit);
    if (lead) later(() => { if (!kind) ring(p, '#F0BE4E'); word('역전!', { x: p.x, y: over(p, .56) }); }, hit + (kind ? 160 : 0));
  }
  /** 트릭이 끝난 때: 이긴 카드가 커지고, 진 카드는 그쪽으로 끌려가며 흐려짐. 잡은 카드가 있으면 무엇을 잡아 몇 점인지 */
  function showTrick(e) {
    const lis = [...tb.querySelectorAll('.ts li')], win = e.win < 0 ? null : slot(e.win), c = at(win || tb);
    lis.forEach(li => { const pc = li.querySelector('.pc'); if (!pc) return; const p = at(pc), dx = c.x - p.x, dy = c.y - p.y;
      if (li === win) pc.animate([{ transform: 'none' }, { transform: 'scale(1.14)', offset: .3 }, { transform: 'none' }], { duration: 700, easing: OUT });
      else pc.animate([{ transform: 'none', opacity: 1 }, { transform: win ? `translate(${dx * .14}px,${dy * .14}px) scale(.9)` : `translate(${dx * .8}px,${dy * .8}px) rotate(160deg) scale(.15)`, opacity: win ? .45 : 0, offset: win ? .35 : .6 }, { transform: 'none', opacity: 1 }], { duration: win ? 1100 : 1300, easing: 'ease-in-out' }); });
    if (!win) return word(e.fx === 'octopus' ? '크라켄이 삼켰어요!' : '흰고래가 삼켰어요!', c, 200, ' big');
    const me = e.win === v.me, pts = e.bonus.reduce((a, b) => a + b.pts, 0), got = e.bonus.find(b => CATCH[b.k]);
    ring(c, col(e.win)); ring(c, '#F0BE4E', 90, 2); burst(c, me ? 14 : 7, goldy, c.h * (me ? .9 : .65), { delay: 60 });
    if (got || pts) word((got ? CATCH[got.k] : '14 카드!') + (pts ? ` <b>${sign(pts)}</b>` : ''), { x: at(tb).x, y: over(c, .76) }, 150, ' big');
    if (me) { feel(got ? 'win' : 'tap'); if (got) ctx.sfx('win'); }
  }
  /** 라운드가 끝났고 내 비딩이 맞았을 때만 축하 (틀렸을 때는 결과표로 충분) */
  function showRound() {
    const r = v.me >= 0 && v.hist.length && v.hist[v.hist.length - 1].rows[v.me]; if (!r || r.won !== r.bid || v.over) return;
    const c = at(tb), p = { x: c.x, y: c.y, h: 120 }; word(`비딩 성공! <b>${sign(r.pts)}</b>`, p, 0, ' big'); burst(p, 20, [goldy, 'width:9px;height:9px;background:#7FE3DA', 'width:9px;height:9px;background:#FF9C96'], Math.min(c.w, c.h) * .45); feel('win'); ctx.sfx('win');
  }

  const isGhost = i => !!v.ghost && i === v.ghost.s;   // 2명일 때의 유령 손패
  const nm = i => isGhost(i) ? '유령' : i === v.me ? '나' : esc(ctx.name(i));
  const who = i => isGhost(i) ? '유령이' : i === v.me ? '내가' : `${esc(ctx.name(i))}님이`;
  const col = i => isGhost(i) ? '#7C8791' : ctx.color(i);
  const av = i => `<i class="av" style="--c:${col(i)}" aria-hidden="true">${esc([...String(ctx.name(i))][0] || '?')}</i>`;
  const pic = (c, as, extra = '') => `<span class="pc" role="img" aria-label="${cardName(c, as, v.power)}${extra}">${card(c, as, v.power)}</span>`;
  const mine = () => v.me >= 0 && v.pend.includes(v.me);
  const od = i => { const k = v.order.indexOf(i); return k < 0 ? '' : k ? `<i class="od">${k + 1}</i>` : '<i class="od lead">선</i>'; };
  // 보낸 뒤 그 결과가 화면에 올 때까지 다시 누르지 못하게 하는 표시
  /** 추천(AI가 고른 수)을 지금 그대로 골라 둔 상태인지 */
  const tipped = () => !!tip && tip.at === sig() && (v.phase === 'bid' ? bid === tip.m.v : v.phase === 'play' ? pick === tip.m.c : Array.isArray(tip.m.v) ? drop.join() === tip.m.v.join() : opt === tip.m.v);
  const sig = () => [v.phase, v.round, v.trickNo, v.hand.length, v.me >= 0 && v.players[v.me].ready].join();
  const busy = () => sent !== null && sent === sig();

  /** 비딩과 견준 지금 상태: [모양, 짧은 말, 풀어 쓴 말] */
  function goal(q) {
    const need = q.bid - q.won, left = v.cards - v.tricks.length;
    if (need < 0) return ['over', '넘침', `비딩보다 ${-need}트릭 많아요.`];
    if (need > left) return ['over', '부족', '남은 트릭으로는 비딩을 못 채워요.'];
    return need ? ['need', need + ' 더', `${need}트릭 더 따야 해요.`] : ['ok', '맞음', left ? '비딩에 딱 맞아요. 더 따면 안 돼요.' : '비딩에 딱 맞아요.'];
  }

  const meta = () => `<p><b>${v.round}/${v.rounds}라운드</b> <span>${v.phase === 'bid' ? `카드 ${v.cards}장` : `트릭 ${v.trickNo}/${v.cards}`}${v.bidSum === null ? '' : `<span class="bs"> · 비딩 합 ${v.bidSum}</span>`}</span></p>`
    + [['seen', '본 카드', (v.peek.length || v.out.length) && ['bid', 'play', 'trick'].includes(v.phase)], ['last', '지난 트릭', 1], ['score', '점수표', 1]].map(([a, t, on]) => on ? `<button type="button" class="btn sm" data-a="${a}">${t}</button>` : '').join('');

  /** 참가자: 자리 순서대로. 선 · 내는 순서 · 딴 수 / 비딩 · 상태 · 총점 */
  function players() {
    const top = Math.max(...v.players.map(q => q.score)), tied = v.players.every(q => q.score === top);
    const li = (i, wb, em, sc) => `<li class="p${i === v.me ? ' me' : ''}${v.pend.includes(i) && v.phase !== 'bid' ? ' turn' : ''}" style="--c:${col(i)}"${isGhost(i) ? '' : ` title="${esc(ctx.name(i))}"`}><div class="nx">${od(i)}<b>${nm(i)}</b>${v.pend.includes(i) && v.phase !== 'bid' ? '<span class="vh">차례</span>' : ''}</div><div class="wb">${wb}</div>${em}<span class="sc">${sc}</span></li>`;
    return v.players.map((q, i) => {
      const seat = room.seats[i] || {}, off = seat.afk ? '자동' : seat.on === false && !seat.bot ? '끊김' : '', g = v.phase === 'bid' ? [q.ready ? 'ok' : 'need', q.ready ? '골랐어요' : '고르는 중', ''] : goal(q);
      const em = `<em class="${g[0]}">${g[1]}</em>`, wait = v.phase === 'bid';
      return li(i, wait ? em : `딴 <b>${q.won}</b> / 비딩 <b>${q.bid}</b>`, (wait ? '' : em) + (off ? `<em class="off">${off}</em>` : ''), !tied && q.score === top ? `<b>1위 ${num(q.score)}</b>` : num(q.score) + '점');
    }).join('') + (v.ghost ? li(v.ghost.s, v.phase === 'bid' ? '' : `딴 <b>${v.ghost.won}</b>`, '<em>비딩 없음</em>', '') : '');
  }

  /** 언제나 보이는 세기 순서 */
  const strength = () => { const s = v.suit >= 0 && v.suit !== TRUMP ? v.suit : -1, x = (k, t) => `<b>${mini(k)}${t}</b>`; return `<p class="st" role="img" aria-label="센 순서. 인어는 스컬킹을, 스컬킹은 해적을, 해적은 인어를 이겨요. 그 아래로 해적기, 낸 무늬, 탈출 순서예요."><span>${x('mer', '인어')}›${x('king', '스컬킹')}›${x('pir', '해적')}›${x('mer', '인어')}</span><span>${x('s3', '해적기')}›<b>${s >= 0 ? mini('s' + s) + SUIT[s] : '낸 무늬'}</b>›${x('esc', '탈출')}</span></p>`; };

  function bidPanel() {
    const k = v.order.indexOf(v.me), lead = `첫 카드는 ${who(v.lead)} 내요.${k > 0 ? ` 나는 ${k + 1}번째예요.` : ''}`;
    if (!mine()) return `<div class="mid"><h3>${v.me < 0 ? '몇 트릭을 딸지 정하고 있어요' : `내 비딩은 ${v.players[v.me].bid}트릭이에요`}</h3><p>${v.pend.length}명이 고르고 있어요. 모두 고르면 한꺼번에 공개돼요.</p><p>${lead}</p></div>`;
    let b = '';
    for (let i = v.legal.min; i <= v.legal.max; i++) b += `<button type="button" class="nb" data-b="${i}" aria-pressed="${bid === i}" aria-label="${i}트릭, 맞히면 ${i ? i * 20 : v.cards * 10}점">${i}<small>+${i ? i * 20 : v.cards * 10}점</small></button>`;
    return `<div class="mid"><h3>몇 트릭을 딸까요?</h3><p>${lead}</p><div class="nbs" style="--bc:${v.cards < 6 ? v.cards + 1 : Math.ceil((v.cards + 1) / 2)}" role="group" aria-label="비딩">${b}</div></div>`;
  }

  /** 카드 묶음을 무늬별 숫자표로 (남은 카드 보기) */
  function table(cs) {
    const sp = {}; for (const c of cs) if (c > 55) { const n = cardName(c, '', 1); sp[n] = (sp[n] || 0) + 1; }
    return `<div class="mx">${SUIT.map((n, s) => `<p role="img" aria-label="${n} ${cs.filter(c => suit(c) === s).map(val).join(', ') || '없음'}">${mini('s' + s)}${Array.from({ length: 14 }, (_, i) => cs.includes(s * 14 + i) ? `<b class="s${s}">${i + 1}</b>` : '<i></i>').join('')}</p>`).join('')}<p class="ms">${Object.entries(sp).map(([n, x]) => n + (x > 1 ? ` ${x}장` : '')).join(' · ') || '특수 카드는 없어요'}</p></div>`;
  }

  /** 내가 이긴 해적의 능력 고르기 */
  function powerPanel() {
    const { p: k } = v.ask, L = v.legal, x = (i, t, s = '') => `<button type="button" class="nb" data-v="${i}" aria-pressed="${opt === i}">${t}${s && `<small>${s}</small>`}</button>`;
    const body = k === 'lead' ? L.vals.map(i => x(i, `<span class="el">${nm(i)}</span>`)).join('') : k === 'bet' ? L.vals.map(i => x(i, i + '점')).join('') : k === 'bid' ? L.vals.map(d => x(d, v.players[v.me].bid + d, d ? sign(d) : '그대로')).join('')
      : k === 'swap' ? L.cards.map(c => `<button type="button" class="dc" data-d="${c}" aria-pressed="${drop.includes(c)}" aria-label="${cardName(c, '', v.power)}${L.drew.includes(c) ? ', 방금 받음' : ''}">${card(c, '', v.power)}${L.drew.includes(c) ? '<span class="wn">받음</span>' : ''}</button>`).join('') : table(L.rest);
    return `<div class="mid"><h3>해적 능력: ${POWER[k][1]}</h3><p>${k === 'swap' ? `${L.need}장을 받았어요. 버릴 카드를 ${L.need}장 골라 주세요.` : POWER[k][2]}</p>${k === 'peek' ? body : `<div class="${k === 'swap' ? 'dcs' : k === 'lead' ? 'nbs who' : 'nbs'}" style="--bc:${k === 'lead' && v.n > 4 ? Math.ceil(v.n / 2) : L.vals ? L.vals.length : 1};--k:${k === 'swap' ? Math.ceil(L.cards.length / (L.cards.length > 5 ? 2 : 1)) : 1};--m:${k === 'swap' ? L.cards.length : 1};--r:${k === 'swap' && L.cards.length > 5 ? 2 : 1}" role="group" aria-label="${POWER[k][1]}">${body}</div>`}</div>`;
  }

  function trick() {
    const done = v.phase !== 'play', t = v.trick, last = done && v.tricks[v.tricks.length - 1], N = v.order.length, ask = v.phase === 'power' && v.ask;
    const suitTag = v.suit >= 0 ? `<span class="led">${mini('s' + v.suit)}${SUIT[v.suit]} 따라 내기</span>` : v.suit === -2 ? '무늬 자유, 아무 카드나 내요' : t.length ? '아직 낸 무늬가 없어요' : `${who(v.lead)} 첫 카드를 내요`;
    const h = ask ? [`${who(ask.s)} 능력을 골라요: ${POWER[ask.p][1]}`, POWER[ask.p][2]]
      : done ? [`${last.win < 0 ? '아무도 못 가져가요' : who(last.win) + ' 가져갔어요'}${last.next >= 0 && last.next !== last.win ? ` · 다음 선은 ${nm(last.next)}` : ''}${last.loot.length ? ` · 동맹 ${last.loot.map(nm).join(', ')}` : ''}`, v.now.why]
      : [suitTag + (v.now.seat >= 0 ? ` · 이기는 사람 <b>${nm(v.now.seat)}</b>` : ''), v.now.why];
    const slots = v.order.map((s, k) => {
      const q = t[k], win = q && v.now.i === k, pts = win && done ? last.bonus.reduce((a, b) => a + b.pts, 0) : 0;
      return `<li class="${q && v.ev.some(e => e.k === 'play' && e.s === s) ? 'new' : ''}${win ? ' win' : ''}" style="--c:${col(s)}">${q ? pic(q.c, q.as) : `<span class="pc none">${v.turn === s ? '고르는 중' : ''}</span>`}<span class="nn">${win ? `<em>${done ? '가져감' + (pts ? ` ${sign(pts)}` : '') : '이기는 중'}</em>` : ''}<span>${od(s)}<b>${nm(s)}</b></span></span></li>`;
    }).join('');
    return `<div class="tt"><h3>${h[0]}</h3><p>${h[1]}</p></div><ol class="ts" style="--n:${N};--m:${N > 4 ? Math.ceil(N / 2) : N};--q:${N > 4 ? 2 : 1}">${slots}</ol>`;
  }

  /** 라운드 결과표: 총점 순 */
  function roundTable() {
    const h = v.hist[v.hist.length - 1], order = h.rows.map((_, i) => i).sort((a, b) => h.rows[b].total - h.rows[a].total || a - b);
    const rows = order.map(i => {
      const r = h.rows[i], d = r.won - r.bid;
      const note = [d ? `실패, ${Math.abs(d)}트릭 ${d > 0 ? '넘침' : '모자람'}` : '성공', ...r.items.map(x => `${BONUS[x.k]} ${sign(x.pts)}`)].join(' · ');
      return `<tr${i === v.me ? ' class="me"' : ''}><td>${1 + h.rows.filter(q => q.total > r.total).length}</td><th scope="row"><div>${av(i)}<span>${nm(i)}</span></div><small class="${d ? 'bad' : 'good'}">${note}</small></th><td>${r.won}/${r.bid}</td><td>${sign(r.pts)}</td><td><b>${num(r.total)}</b></td></tr>`;
    }).join('');
    return `<h3>${v.over ? '마지막 라운드 결과예요' : `${h.round}라운드 결과예요`}</h3><table class="rt"><thead><tr><th scope="col">순위</th><th scope="col">이름</th><th scope="col">딴/비딩</th><th scope="col">이번</th><th scope="col">총점</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function action() {
    if (v.me < 0) return '';
    const btn = (label, on, x = '', pri = ' pri') => `<button type="button" class="btn${pri}" data-a="go"${x}${on && !busy() ? '' : ' disabled'}${busy() ? ' data-busy' : ''}>${label}</button>`, on = tipped(), say = (t, warn) => `<p${warn ? ' class="bad"' : ''}>${on ? '<b class="tip">추천</b> ' : ''}${t}</p>`;
    const help = () => ctx.hint && !on && !busy() ? `<button type="button" class="btn ht" data-a="hint"${asking ? ' disabled' : ''}>추천</button>` : '';   // 혼자 하는 판에서만
    const my = mine(), me = v.players[v.me], name = pick !== null ? `<b>${cardName(pick, '', v.power)}</b> · ` : '', about = () => say(name + effect(pick, v.power));
    if (v.phase === 'bid') {
      if (!my) return pick !== null ? about() : say('카드를 보면서 기다려 주세요.');
      if (bid === null) return (pick !== null ? about() : say('카드를 보고 딸 트릭 수를 골라 주세요. 정하면 못 바꿔요.')) + help() + btn('정하기', false);
      return (pick !== null ? about() : say(bid ? `맞히면 +${bid * 20}점, 틀리면 1트릭 차이마다 −10점이에요.` : `하나도 안 따면 +${v.cards * 10}점, 따면 −${v.cards * 10}점이에요.`)) + help() + btn(`${bid}트릭으로 정하기`, true);
    }
    if (v.phase === 'power' && my) {
      const k = v.ask.p, L = v.legal;
      if (k === 'peek') return say('이번 라운드 동안 위의 ‘본 카드’에서 다시 볼 수 있어요.') + btn('다 봤어요', true);
      if (k === 'swap') return say(drop.length ? '버리기: ' + drop.map(c => cardName(c, '', v.power)).join(', ') : '받은 카드를 버려도 돼요.') + help() + btn(`${L.need}장 버리기`, drop.length === L.need);
      const ok = opt !== null;
      return say(goal(me)[2]) + help() + btn(!ok ? '정하기' : k === 'lead' ? '선으로 정하기' : k === 'bet' ? (opt ? `${opt}점 걸기` : '안 걸기') : opt ? `비딩 ${me.bid + opt}로 고치기` : '그대로 두기', ok);
    }
    if (!v.hand.length || v.phase !== 'play') return say(goal(me)[2]);
    const reason = pick !== null && my && v.legal.why[pick];
    if (reason) return say(`${name}${esc(reason)}.`, true) + help() + btn('내기', false);
    if (pick === null) return say(my ? '<b>내 차례예요.</b> 낼 카드를 골라 주세요.' : goal(me)[2]) + (my ? help() : '') + btn('내기', false);
    const modes = my && v.legal.modes[pick];
    if (modes) return about() + modes.map(m => btn(m === 'pirate' ? '해적으로' : '탈출로', true, ` data-as="${m}"`, on && tip.m.as === m ? ' pri' : '')).join('');
    return about() + (my ? help() : '') + btn('내기', my);
  }

  const hand = () => v.hand.map(c => {
    const no = mine() && v.phase === 'play' && v.legal.why[c];
    return `<button type="button" class="hc${no ? ' no' : ''}" data-c="${c}" aria-pressed="${pick === c}"${no ? ' aria-disabled="true"' : ''} aria-label="${cardName(c, '', v.power)}${no ? ', 지금은 못 내요' : ''}">${card(c, '', v.power)}</button>`;
  }).join('');

  const logs = () => '<h3>진행 기록</h3><ul>' + v.log.slice(-30).reverse().map(l => `<li>${esc(l.t).replace(/\{p(\d+)\}/g, (_, i) => `<b>${esc(ctx.name(+i))}</b>`)}</li>`).join('') + '</ul>';

  // 달라진 칸만 바꿔 그림 → 같은 상태가 두 번 와도 그대로
  const put = (el, h) => { if (el.__h !== h) { el.__h = h; el.innerHTML = h; } };
  const KEYS = ['a', 'as', 'b', 'c', 'd', 'v'];
  function paint() {
    const f = document.activeElement, had = f && f !== root && root.contains(f), key = had && KEYS.filter(k => k in f.dataset).map(k => `[data-${k}="${f.dataset[k]}"]`).join('');
    const end = v.phase === 'round' || v.phase === 'over', ask = v.phase === 'power' && mine(), swap = ask && v.ask.p === 'swap', seats = v.n + (v.ghost ? 1 : 0);
    w.className = `w${seats > 4 ? ' many' : ''}${end ? ' end' : ''}${v.me < 0 ? ' see' : ''}${swap ? ' swap' : ''}${mine() && !end ? ' go' : ''}`; w.style.setProperty('--n', seats); w.style.setProperty('--pc', seats < 5 ? seats : Math.ceil(seats / 2));
    put(mt, meta()); put(ps, end ? '' : players());
    put(tb, end ? roundTable() : (v.phase === 'bid' ? bidPanel() : ask ? powerPanel() : trick()) + strength());
    put(ac, end ? '' : action()); put(hd, end || swap ? '' : hand()); focus();
    hd.style.setProperty('--all', v.cards); hd.style.setProperty('--j', Math.max(1, v.hand.length - 1));   // 카드 크기는 라운드 장수로 정해서 한 라운드 동안 그대로
    if (had && !root.contains(document.activeElement)) { const x = (key && root.querySelector(key + ':not(:disabled)')) || (f.dataset.a === 'hint' && ac.querySelector('[data-a=go]:not(:disabled)')) || hd.querySelector('button') || mt.querySelector('button'); if (x) x.focus({ preventScroll: true }); }
  }

  /* 지금 할 일과 상관없는 곳은 옅게. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷 */
  let lift = '';
  function focus() {
    const f = mine() && v.legal && !v.over && lift !== sig(), dz = (el, off) => el.classList.toggle('dz', !!(f && off));
    const all = v.phase === 'power' && v.ask.p === 'lead', top = v.phase === 'play' ? v.now.seat : -1;   // 다음 선을 고를 때는 모두의 비딩을 봐야 함
    [...ps.children].forEach((x, i) => dz(x, !all && i !== v.me && i !== top));
  }
  for (const t of ['pointerdown', 'click']) w.addEventListener(t, e => { if (v && e.target.closest('.dz')) { lift = sig(); focus(); } }, true);

  function send(m) {
    if (busy()) return;
    sent = sig(); paint();
    ctx.send(m).catch(() => { sent = null; if (v) paint(); });
  }
  /** 추천: 고르기만 하고 내지는 않음. 답이 오는 사이 판이 바뀌었으면 버림 */
  function hint() {
    const at = sig(), take = m => { tip = { at, m }; since = 0; if (m.k === 'bid') { bid = m.v; pick = null; } else if (m.k === 'play') pick = m.c; else if (Array.isArray(m.v)) drop = m.v.slice(); else opt = m.v; };
    if (tip && tip.at === at) { take(tip.m); return paint(); }   // 같은 자리에서 다시 누르면 같은 답
    if (asking) return; asking = true; paint();
    ctx.hint().then(m => { asking = false; if (v && sig() === at && mine()) take(m); }, () => { asking = false; }).then(() => { if (v) paint(); });
  }
  const play = c => { if (mine() && v.legal.cards.includes(c) && !v.legal.modes[c]) send({ k: 'play', c }); };
  function go(as) {
    if (v.phase === 'bid') { if (bid !== null) send({ k: 'bid', v: bid }); }
    else if (v.phase === 'power') send(v.ask.p === 'peek' ? { k: 'power' } : { k: 'power', v: v.ask.p === 'swap' ? drop : opt });
    else if (as) send({ k: 'play', c: pick, as });
    else play(pick);
  }

  function click(e) {
    const b = e.target.closest('button'); if (!b || !v || b.disabled) return;
    const d = b.dataset;
    if (d.a === 'last') close = ctx.sheet('지난 트릭', lastSheet());
    else if (d.a === 'score') close = ctx.sheet('점수표', scoreSheet());
    else if (d.a === 'seen') close = ctx.sheet('내가 본 카드', seenSheet());
    else if (busy()) return;
    else if (d.a === 'hint') hint();
    else if (d.a === 'go') go(d.as);
    else if (d.b) { bid = +d.b; pick = null; paint(); }
    else if (d.v) { opt = +d.v; paint(); }
    else if (d.d) { const c = +d.d; drop = drop.includes(c) ? drop.filter(x => x !== c) : [...drop, c].slice(-v.legal.need); paint(); }
    else if (d.c) {
      const c = +d.c;
      if (pick === c && v.phase === 'play' && mine() && v.legal.cards.includes(c)) { if (ctx.now() - since > 500) play(c); }
      else { pick = pick === c ? null : c; since = 0; paint(); }
    }
  }
  root.addEventListener('click', click);

  /* 창 */
  const box = h => `<div class="g-skull-sheet">${h}</div>`;
  const lastSheet = () => box((v.tricks.length ? v.tricks.map((t, i) => { const at = t.plays.findIndex(q => q.s === t.win); return `<section class="tk"><h3>${i + 1}번째 트릭 · ${t.win < 0 ? '아무도 못 가져감' : nm(t.win)}</h3>${t.bonus.length || t.loot.length || t.fx ? `<p>${[t.fx === 'octopus' ? '크라켄' : t.fx ? '흰고래: 숫자만 비교' : '', ...t.bonus.map(b => `${BONUS[b.k]} ${sign(b.pts)}`), t.loot.length ? `약탈품 동맹: ${[t.win, ...t.loot].map(nm).join(', ')}` : ''].filter(Boolean).join(' · ')}</p>` : ''}<ol>${t.plays.map((q, k) => `<li class="${k === at ? 'win' : ''}">${pic(q.c, q.as)}<span class="nn">${nm(q.s)}</span></li>`).join('')}</ol></section>`; }).reverse().join('') : '<p>이번 라운드에는 아직 끝난 트릭이 없어요.</p>') + logs());
  const seenSheet = () => box((v.peek.length ? `<p>해적 능력으로 본, 아무도 받지 않은 카드예요. 나만 볼 수 있어요.</p>${table(v.peek)}` : '') + (v.out.length ? `<p>내가 버린 카드: ${v.out.map(c => cardName(c, '', v.power)).join(', ')}</p>` : ''));
  function scoreSheet() {
    const extra = v.phase === 'round' || v.over ? [] : v.players.flatMap((q, i) => { const x = [q.bonus ? `모은 보너스 ${sign(q.bonus)}` : '', q.bet ? `건 점수 ${q.bet}` : '', q.allies.length ? `약탈품 동맹 ${q.allies.map(nm).join(', ')}` : ''].filter(Boolean); return x.length ? [`<li>${nm(i)}: ${x.join(' · ')}</li>`] : []; });
    const body = v.sched.map((c, r) => {
      const h = v.hist[r];
      return `<tr><th scope="row">${r + 1}<small>${c}장</small></th>${v.players.map((_, i) => { const x = h && h.rows[i]; return `<td class="${i === v.me ? 'me' : ''}">${x ? `<span class="${x.bid === x.won ? 'good' : 'bad'}">${x.bid === x.won ? '○' : '✕'} ${x.won}/${x.bid}</span><span>${sign(x.pts)}</span>${x.bonus ? `<small>보너스 ${sign(x.bonus)}</small>` : ''}<b>${num(x.total)}</b>` : r + 1 === v.round && !v.over ? '<small>진행 중</small>' : '<small>-</small>'}</td>`; }).join('')}</tr>`;
    }).join('');
    return box(`<p>위에서부터 딴 수/비딩, 라운드 점수, 총점(굵은 글씨)이에요.<br>○ 비딩 성공 · ✕ 실패</p>${extra.length ? `<h3>이번 라운드 (비딩에 성공해야 받아요)</h3><ul>${extra.join('')}</ul>` : ''}<div class="sx" tabindex="0" role="region" aria-label="라운드별 점수"><table class="sb"><thead><tr><th scope="col">라운드</th>${v.players.map((_, i) => `<th scope="col" class="${i === v.me ? 'me' : ''}">${av(i)}<span>${nm(i)}</span></th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`);
  }

  return {
    update(nv, nr) {
      const old = v, was = old && mine(); v = nv; room = nr;
      if (mine() && (!was || old.phase !== v.phase)) since = pick === null ? 0 : ctx.now();
      if (!old || old.round !== v.round || v.phase !== 'bid') bid = null;
      if (!old || old.phase !== v.phase || old.trickNo !== v.trickNo) { opt = null; drop = []; }
      if (!v.hand.includes(pick)) pick = null;
      if (sent !== null && sent !== sig()) sent = null;
      const top = v.ev.reduce((a, e) => Math.max(a, e.n), -1);
      if (heard >= 0) for (const e of v.ev) if (e.n > heard) { if (e.k === 'play') ctx.sfx('card'); else if (e.k === 'reveal' || (e.k === 'trick' && e.win === v.me)) ctx.sfx('chip'); }
      // 새로 놓인 카드가 어디서 왔는지는 다시 그리기 전에 재 둠: 내 카드는 손패, 남의 카드는 그 사람 칸
      const news = heard >= 0 && live() ? v.ev.filter(e => e.n > heard) : [], plays = news.filter(e => e.k === 'play').slice(-2).map(e => { const el = old && (e.s === v.me ? hd.querySelector(`[data-c="${e.c}"]`) : isGhost(e.s) ? ps.lastElementChild : ps.children[e.s]); return [e, el && el.getBoundingClientRect().width ? at(el) : null]; });
      heard = Math.max(heard, top, 0);
      paint();
      if (v.phase !== 'round' && v.phase !== 'over' && v.phase !== 'bid') { plays.forEach(([e, p]) => showPlay(e, p)); const t = news.filter(e => e.k === 'trick').pop(); if (t && v.phase !== 'play') later(() => { if (v.phase !== 'play' && v.phase !== 'bid' && tb.querySelector('.ts')) showTrick(t); }, plays.length ? 620 : 0); }
      else if (news.some(e => e.k === 'round')) later(showRound, 150);
    },
    destroy() { timers.forEach(clearTimeout); timers.clear(); root.removeEventListener('click', click); if (close) close(); close = null; v = null; root.innerHTML = ''; },
  };
}

const RT = (h, r) => `<table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${r.map(x => `<tr>${x.map(y => `<td>${y}</td>`).join('')}</tr>`).join('')}</table>`;
const rules = () => `<h3>목표</h3><p>라운드마다 몇 트릭을 딸지 미리 말하고(비딩) 정확히 그만큼 따요. 모든 라운드의 점수를 더해 가장 높은 사람이 이겨요. 총점이 같으면 공동 순위예요.</p>
<h3>한 라운드</h3><ol><li>라운드 숫자만큼 카드를 받아요. 1장부터 10장까지 10라운드이고, 짧은 게임은 2 · 4 · 6 · 8 · 10장으로 5라운드예요. 8명이면 카드가 모자라 8장(확장 카드를 쓰면 9장)까지만 받아요.</li><li>모두 동시에 딸 트릭 수를 비밀로 정하고 한꺼번에 공개해요. 정한 뒤에는 못 바꿔요.</li><li>선부터 시계 방향으로 한 장씩 내요. 모두 내면 한 트릭이 끝나고 가장 센 카드가 이겨요.</li><li>트릭을 딴 사람이 다음 선이에요. 첫 라운드의 선은 무작위이고, 라운드마다 다음 자리로 넘어가요.</li></ol>
<h3>무늬 따라 내기</h3><ul><li>처음 나온 숫자 카드의 무늬가 손에 있으면 그 무늬를 내야 해요. 없으면 아무 카드나 내도 돼요.</li><li>특수 카드는 언제나 낼 수 있어요.</li><li>탈출이나 약탈품으로 시작하면 다음 카드가 무늬를 정해요. 해적 · 스컬킹 · 인어 · 크라켄 · 흰고래가 숫자보다 먼저 나오면 그 트릭은 아무 카드나 내도 돼요.</li></ul>
<h3>센 순서</h3><p><b>인어 › 스컬킹 › 해적 › 인어</b>로 서로 물고 물려요. 그 아래로 <b>해적기 › 낸 무늬 › 탈출</b>이에요.</p>${RT(['카드', '장수', '힘'], [['앵무새 · 보물상자 · 보물지도 1~14', '14씩', '낸 무늬 가운데 큰 숫자가 이겨요'], ['해적기 1~14', '14', '으뜸 무늬예요. 다른 무늬를 모두 이겨요'], ['인어', '2', '숫자와 스컬킹을 이기고 해적에게 져요'], ['해적', '5', '숫자와 인어를 이기고 스컬킹에게 져요'], ['스컬킹', '1', '숫자와 해적을 이기고 인어에게 져요'], ['티그리스', '1', '낼 때 해적과 탈출 가운데 골라요'], ['탈출', '5', '모두에게 져요']])}
<ul><li>인어 · 스컬킹 · 해적이 한 트릭에 모두 나오면 인어가 이겨요.</li><li>같은 특수 카드끼리는 먼저 낸 쪽이 이겨요. 모두 탈출이면 첫 카드가 가져가요.</li></ul>
<h3>점수</h3>${RT(['비딩', '맞혔을 때', '틀렸을 때'], [['1 이상', '트릭마다 +20', '차이 1마다 −10'], ['0', '받은 카드 한 장마다 +10', '받은 카드 한 장마다 −10']])}<p>보너스는 비딩을 맞힌 사람만 받아요.</p>${RT(['내가 딴 트릭에 든 것', '점수'], [['앵무새 · 보물상자 · 보물지도 14', '한 장에 +10'], ['해적기 14', '+20'], ['해적으로 이기고 잡은 인어', '한 장에 +20'], ['스컬킹으로 이기고 잡은 해적(해적으로 낸 티그리스 포함)', '한 장에 +30'], ['인어로 이기고 잡은 스컬킹', '+40']])}
<h3>2명: 유령 손패</h3><ul><li>손패를 세 벌 나누고, 유령이 언제나 두 번째로 맨 위 카드를 뒤집어 내요. 유령은 무늬를 따르지 않고, 티그리스는 탈출로 내요.</li><li>유령이 이기면 유령이 다음 선이에요. 유령은 비딩도 점수도 없어요.</li></ul>
<h3>확장 카드를 쓸 때 (74장)</h3><ul><li><b>크라켄 1장</b>: 아무도 그 트릭을 못 가져가요. 크라켄이 없었다면 이겼을 사람이 다음 선이에요.</li><li><b>흰고래 1장</b>: 특수 카드가 힘을 잃고, 무늬와 상관없이 가장 큰 숫자가 이겨요. 같으면 먼저 낸 쪽이에요. 숫자가 없으면 트릭이 사라지고 흰고래를 낸 사람이 다음 선이에요.</li><li>둘이 함께 나오면 나중에 나온 쪽만 힘을 써요.</li><li><b>약탈품 2장</b>: 탈출처럼 져요. 그 트릭을 딴 사람과 동맹이 되고, 둘 다 비딩을 맞히면 각각 +20점이에요. 크라켄이나 흰고래가 나온 트릭에서는 동맹이 없어요.</li></ul>
<h3>해적 능력을 쓸 때</h3><p>해적 카드로 트릭을 이긴 사람이 바로 써요. 카드에 적힌 말이 능력이에요. 티그리스에는 능력이 없어요. 라운드의 마지막 트릭 뒤에는 비딩 고치기만 쓸 수 있어요.</p>${RT(['카드', '능력'], PK.map(k => [POWER[k][0], `<b>${POWER[k][1]}</b>: ${POWER[k][2]}`]))}
<h3>화면 보는 법</h3><ul><li>내 차례에는 지금 볼 곳만 또렷하고 나머지는 옅어요. 옅은 곳을 누르면 그 할 일이 끝날 때까지 모두 또렷해져요.</li><li>노란 ‘선’이 이번 트릭을 시작한 사람이고, 숫자는 그다음에 내는 순서예요.</li><li>금색 테두리와 ‘이기는 중’이 지금 이 트릭을 이기고 있는 카드예요. 까닭은 탁자 위쪽에 나와요.</li><li>이름 아래 금색 ‘1위’는 총점이 가장 높은 사람이에요.</li><li>‘딴 1 / 비딩 2’ 옆의 ‘1 더’는 1트릭을 더 따야 한다는 뜻이에요. ‘맞음’은 비딩과 같고, ‘넘침’과 ‘부족’은 이번 비딩을 못 맞힌다는 뜻이에요.</li><li>카드를 누르면 설명이 나와요. ‘내기’ 단추나 같은 카드를 한 번 더 누르면 내요. 특수 카드의 움직임은 메뉴에서 끌 수 있어요. 어두운 카드를 누르면 못 내는 까닭이 나와요.</li><li>‘추천’은 AI와 하는 판에서만 나와요. 가장 센 AI가 내 자리라면 고를 비딩이나 카드를 골라 주고, 내는 것은 내가 정해요.</li></ul>`;

export default { fit: true, mount, rules };
