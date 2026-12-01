/* 잠만보 순서 룰렛 — 물리 엔진 + 코스 (화면과 분리: 브라우저·Node 둘 다 동작)
 * 아이디어 참고: lazygyu/roulette(MIT, '구슬을 떨어뜨려 뽑기'). 코드·맵·그림은 하나도 가져오지 않고 새로 만듦
 *  - 원래 프로젝트는 box2d-wasm 을 쓰지만, 여기서는 구슬(원) 전용의 작은 엔진을 직접 씀 → 라이브러리 0, 파일 작음
 *  - 고정 시간 간격(1/240초) + 정적 도형 격자(broadphase) + 구슬끼리 공간 해시 → 구슬 100개도 폰에서 가벼움
 *
 * 좌표: 가로 W=440 단위, 아래로 갈수록 y 증가. 결승선(finishY)을 넘은 순서가 곧 순위.
 */
(function (root) {
  'use strict';

  var W = 440;          // 코스 너비
  var R = 9;            // 구슬 반지름
  var G = 980;          // 중력
  var VMAX = 1000;      // 속도 상한 (1스텝 이동 ≈ 4.2 < R → 벽 뚫림 없음)
  var DT = 1 / 240;     // 물리 한 스텝
  var CELL = 48;        // 정적 도형 격자 칸

  /* ---------- 난수 (시드) ---------- */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- 코스 조각(모듈) v2 — 각자 높이 h, 이름, 강조색, build(c, y0, rnd) ----------
   * c.seg(ax,ay,bx,by,{t,e,kind}) · c.peg(x,y,r) · c.bumper(x,y,r) · c.spinner(x,y,len,w,arms) · c.shutter(...)
   * 원칙: 한 코스에 같은 조각은 한 번만, 조각 안에서도 같은 줄을 되풀이하지 않음. 모든 틈은 구슬 지름(18)보다 넓게(≥ 20)
   * 조각 모양은 Node 시뮬레이션(끼임·이탈·소요 시간·역전율)으로 맞춤 */
  var MOD = {
    start: { h: 240, name: '출발', color: '#7c93ff', build: function (c, y) {
      c.gate = c.seg(0, y + 222, W, y + 222, { t: 4, kind: 'gate' });
      c.spawn = { x0: 26, x1: W - 26, y0: y + 24, y1: y + 210 };
    } },

    // 핀 숲: 촘촘한 위 → 큰 핀 두 개로 갈라짐 → 성긴 아래
    pegs: { h: 440, name: '핀 숲', color: '#74c0fc', build: function (c, y) {
      var i, x, yy;
      for (i = 0; i < 4; i++) {
        yy = y + 36 + i * 44;
        for (x = i % 2 ? 52 : 28; x <= W - (i % 2 ? 52 : 28); x += 48) c.peg(x, yy, 5);
      }
      c.seg(0, y + 70, 18, y + 86, { t: 3 }); c.seg(W, y + 70, W - 18, y + 86, { t: 3 });
      c.peg(140, y + 236, 13); c.peg(W - 140, y + 236, 13);
      c.peg(W / 2, y + 268, 7); c.peg(46, y + 262, 6); c.peg(W - 46, y + 262, 6);
      for (i = 0; i < 2; i++) {
        yy = y + 324 + i * 56;
        for (x = i ? 76 : 40; x <= W - (i ? 76 : 40); x += 72) c.peg(x, yy, 5);
      }
      c.seg(0, y + 300, 22, y + 320, { t: 3 }); c.seg(W, y + 300, W - 22, y + 320, { t: 3 });
    } },

    // 슬라이드: 경사로 3개 — 길이·기울기·장애물이 모두 다름
    slide: { h: 470, name: '슬라이드', color: '#63e6be', build: function (c, y, rnd) {
      var f = rnd() < 0.5;
      function X(x) { return f ? W - x : x; }
      c.seg(X(0), y + 40, X(330), y + 96, { t: 4 }); c.peg(X(190), y + 44, 5);
      c.seg(X(W), y + 160, X(150), y + 236, { t: 4 }); c.seg(X(150), y + 236, X(132), y + 226, { t: 3 });
      c.seg(X(0), y + 300, X(210), y + 372, { t: 4 }); c.bumper(X(330), y + 352, 15);
      c.peg(X(260), y + 430, 6); c.peg(X(120), y + 440, 6);
    } },

    // 풍차: 위 두 개(서로 반대로) → 아래 큰 십자
    windmill: { h: 430, name: '풍차', color: '#ffd43b', build: function (c, y, rnd) {
      var d = rnd() < 0.5 ? 1 : -1;
      c.seg(0, y + 14, 52, y + 46, { t: 3 }); c.seg(W, y + 14, W - 52, y + 46, { t: 3 });
      c.spinner(118, y + 96, 74, 2.7 * d, 2); c.spinner(W - 118, y + 96, 74, -2.7 * d, 2);
      c.peg(W / 2, y + 92, 9); c.peg(38, y + 190, 6); c.peg(W - 38, y + 190, 6);
      c.spinner(W / 2, y + 262, 96, 1.7 * -d, 4);
      c.seg(0, y + 330, 64, y + 378, { t: 3 }); c.seg(W, y + 330, W - 64, y + 378, { t: 3 });
    } },

    // 갈림길: 가운데 벽으로 두 갈래 — 왼쪽은 계단 경사로, 오른쪽은 회전 날개 + 핀 → 다시 합쳐짐
    split: { h: 520, name: '갈림길', color: '#b197fc', build: function (c, y, rnd) {
      var f = rnd() < 0.5;
      function X(x) { return f ? W - x : x; }
      c.seg(W / 2, y + 40, 198, y + 84, { t: 4 }); c.seg(W / 2, y + 40, 242, y + 84, { t: 4 });
      c.seg(198, y + 84, 198, y + 404, { t: 4 }); c.seg(242, y + 84, 242, y + 404, { t: 4 });
      c.seg(198, y + 404, W / 2, y + 440, { t: 4 }); c.seg(242, y + 404, W / 2, y + 440, { t: 4 });
      c.seg(X(0), y + 128, X(118), y + 168, { t: 4 });           // 왼쪽(또는 오른쪽): 계단 경사로 3개
      c.seg(X(194), y + 224, X(80), y + 262, { t: 4 });
      c.seg(X(0), y + 318, X(118), y + 356, { t: 4 });
      c.spinner(X(334), y + 170, 58, f ? -3.0 : 3.0, 2);        // 반대쪽: 회전 날개 + 핀
      c.peg(X(280), y + 290, 6); c.peg(X(392), y + 290, 6); c.peg(X(336), y + 344, 7);
      c.seg(0, y + 452, 64, y + 498, { t: 3 }); c.seg(W, y + 452, W - 64, y + 498, { t: 3 });
    } },

    // 범퍼 존: 크기가 다른 범퍼 6개를 엇갈리게
    bumpers: { h: 420, name: '범퍼 존', color: '#ff8fab', build: function (c, y) {
      c.bumper(108, y + 80, 21); c.bumper(W - 120, y + 96, 17);
      c.bumper(W / 2 + 14, y + 180, 24);
      c.bumper(64, y + 262, 15); c.bumper(W - 78, y + 280, 19);
      c.bumper(W / 2 - 30, y + 352, 13);
      c.peg(W / 2, y + 56, 6); c.peg(160, y + 214, 5); c.peg(W - 150, y + 226, 5);
      c.seg(0, y + 150, 26, y + 176, { t: 3 }); c.seg(W, y + 170, W - 26, y + 196, { t: 3 });
    } },

    // 물레방아: 천천히 도는 큰 바퀴가 구슬을 실어 나름
    wheel: { h: 430, name: '물레방아', color: '#4dabf7', build: function (c, y, rnd) {
      c.seg(0, y + 20, 86, y + 74, { t: 3 }); c.seg(W, y + 20, W - 86, y + 74, { t: 3 });
      c.spinner(W / 2, y + 200, 118, (rnd() < 0.5 ? 1 : -1) * 1.15, 6);
      c.peg(40, y + 230, 6); c.peg(W - 40, y + 230, 6);
      c.seg(0, y + 350, 70, y + 400, { t: 3 }); c.seg(W, y + 350, W - 70, y + 400, { t: 3 });
    } },

    // 계단 판: 줄마다 판 개수·간격·기울기가 다름
    stairs: { h: 360, name: '계단 판', color: '#a9e34b', build: function (c, y) {
      [[[0, 60, 1], [130, 230, -1], [300, 400, 1]],
       [[60, 150, -1], [210, 300, 1], [370, 440, -1]],
       [[0, 110, 1], [180, 260, 1], [330, 440, -1]],
       [[40, 190, -1], [250, 400, 1]]].forEach(function (r, i) {
        var yy = y + 44 + i * 80;
        r.forEach(function (p) { c.seg(p[0], yy - p[2] * 9, p[1], yy + p[2] * 9, { t: 4 }); });
      });
    } },

    /* 결승 구간 — 항상 마지막. lazygyu/roulette(MIT) 기본 맵 'Wheel of fortune' 의 마지막 부분(y 89 ~ 111.75)을 그대로 옮김
     *  마름모 핀 3줄(5 · 4 · 5개) → 좌우가 다른 깔때기 → 왼쪽 벽 바깥에서 벽을 뚫고 올라와 도는 막대 → 좁은 통로 → 결승선
     *  원본 좌표(u, v)를 가로 15.75 단위(8.25 ~ 24)가 코스 너비에 꼭 맞게 같은 비율(K)로 옮김. 원본과 다른 점:
     *   - 통로 폭: 원본은 구슬 지름의 1.8배(0.9 단위). 우리 구슬이 비율상 조금 커서(반지름 9 대 7) 같은 1.8배가 되게 넓힘
     *   - 막대: 원본보다 조금 크고 빠르고, 닿은 구슬을 쳐냄 (아래 설명)
     *   - 통로 오른쪽 아래 빈자리에 광고판 (c.board — 그림만, 충돌 없음)
     *  고치면 4코스 × 4 ~ 100명 수백 판을 돌려 끼임 · 이탈 0 확인 */
    final: { h: 726, name: '결승 구간', color: '#22d3ee', build: function (c, y) {
      var K = W / 15.75, T = 3;
      function X(u) { return (u - 8.25) * K; }
      function Y(v) { return y + 30 + (v - 89) * K; }
      c.finalY = y;
      // 마름모 핀: 반 변 0.25 단위 정사각형을 45° 돌린 것 (선분 4개 — 두께만큼 안으로 들여 겉모양이 원본 크기)
      var D = 0.25 * K * Math.SQRT2, d = D - 1.5 * Math.SQRT2;
      [[92, [9.5, 12.75, 16, 19.25, 22.5]], [95, [11, 14.25, 17.5, 20.75]], [98, [9.5, 12.75, 16, 19.25, 22.5]]].forEach(function (row) {
        row[1].forEach(function (u) {
          var px = X(u), py = Y(row[0]);
          c.seg(px - d, py, px, py - d, { t: 1.5, kind: 'box' }); c.seg(px, py - d, px + d, py, { t: 1.5, kind: 'box' });
          c.seg(px + d, py, px, py + d, { t: 1.5, kind: 'box' }); c.seg(px, py + d, px - d, py, { t: 1.5, kind: 'box' });
          c.boxes.push({ x: px, y: py, r: D });
        });
      });
      // 깔때기 + 통로 (통로 가운데 = 원본 15.55, 안쪽 폭 = 구슬 지름 × 1.8)
      var nx = X(15.55), half = R * 1.8 + T, nl = nx - half, nr = nx + half, ny = Y(106.75), by = Y(111.75);
      c.seg(0, Y(99.25), nl, ny, { t: T }); c.seg(W, Y(100.5), nr, ny, { t: T });
      c.seg(nl, ny, nl, by, { t: T }); c.seg(nr, ny, nr, by, { t: T });
      // 도는 막대: 가운데가 왼쪽 벽 바깥(아래)에 있어서, 벽을 뚫고 올라와 통로 입구를 쓸고 지나감
      //  원본(반 길이 2 단위 · 속도 -1.2)보다 조금 크고 빠르게 (사용자 요청). kick = 닿은 구슬을 범퍼처럼 쳐냄:
      //  그냥 밀기만 하면 구슬이 벽을 따라 끌려 올라갔다가 늘 같은 박자로 돌아와 다음 날개에 또 걸림 → 마지막 구슬이 영영 못 들어감
      //  (시뮬레이션: 길이 · 속도를 조금만 바꿔도 30판 중 30판). 쳐내면 마름모 핀까지 튀었다가 제각각인 때에 돌아와 들어감
      var bar = c.spinner(X(14), ny, 2.25 * K, -1.35, 2); bar.t = 3.5; bar.kick = 200;
      c.goal = { x: nx, y: ny, L: 2.25 * K, hx: nx };
      c.board = { x: nr + 26, y: ny + 16, w: W - nr - 40, h: 76, text: '티츄 대회' };
      c.gateY = Y(98);            // 마지막 핀 줄을 지나면 슬로
      c.slowY = Y(101.75);        // 원본: 결승 5 단위 앞부터 확대 · 슬로
      c.finishY = Y(111);
      c.seg(0, by + 40, W, by + 40, { t: 6 });  // 바닥(안전용)
    } }
  };

  var MIDS = ['pegs', 'slide', 'windmill', 'split', 'bumpers', 'wheel', 'stairs'];
  var PRESET = {
    quick:  ['start', 'pegs', 'final'],
    normal: ['start', 'pegs', 'slide', 'windmill', 'bumpers', 'final'],
    long:   ['start', 'pegs', 'slide', 'split', 'windmill', 'wheel', 'bumpers', 'stairs', 'final']
  };

  function plan(kind, rnd) {
    if (PRESET[kind]) return PRESET[kind].slice();
    var mid = MIDS.slice();
    for (var i = mid.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = mid[i]; mid[i] = mid[j]; mid[j] = t; }
    return ['start'].concat(mid.slice(0, 4), ['final']);   // 같은 조각 두 번 안 나옴
  }

  /* ---------- 코스 만들기 ---------- */
  function buildCourse(kind, seed) {
    var rnd = rng(seed ^ 0x5bd1e995);
    var c = { W: W, segs: [], pegs: [], bumpers: [], spinners: [], shutters: [], boxes: [], zones: [], finalY: 0, gateY: 0, slowY: 0, gate: null, spawn: null, finishY: 0, height: 0 };
    c.seg = function (ax, ay, bx, by, o) {
      o = o || {};
      var s = { ax: ax, ay: ay, bx: bx, by: by, t: o.t || 3, e: o.e == null ? 0.42 : o.e, kind: o.kind || 'wall', on: true };
      c.segs.push(s); return s;
    };
    c.peg = function (x, y, r) { var p = { x: x, y: y, r: r, e: 0.5, flash: 0 }; c.pegs.push(p); return p; };
    c.bumper = function (x, y, r) { var b = { x: x, y: y, r: r, e: 0.6, kick: 330, flash: 0 }; c.bumpers.push(b); return b; };
    c.spinner = function (x, y, len, w, arms) { var s = { x: x, y: y, len: len, w: w, arms: arms || 2, a: 0, t: 5, kick: 0 }; c.spinners.push(s); return s; };
    // 역전 대기문: 가로 막대가 틈을 막고 있다가, 구슬이 need 개 모이면(또는 첫 구슬이 maxWait 초 기다리면) 열림
    //  → 앞서 온 구슬이 뒤따르는 구슬을 기다렸다가 함께 '추첨판'으로 떨어짐 = 마지막에 역전 기회
    c.shutter = function (x, y, len, travel, top) {
      var s = { x0: x, y: y, half: len / 2, travel: travel, top: top, t: 4, cx: x, vx: 0, open: 0,
                state: 0, wait: 0, timer: 0, count: 0, need: 3, maxWait: 2.2, openFor: 0.75 };
      c.shutters.push(s); return s;
    };

    var y = 0, list = plan(kind, rnd);
    for (var i = 0; i < list.length; i++) {
      var key = list[i], m = MOD[key];
      m.build(c, y, rnd);
      c.zones.push({ y: y, h: m.h, name: m.name, key: key, color: m.color });
      y += m.h;
    }
    c.height = y;
    // 양쪽 벽 (위로 조금 더 높게)
    c.seg(0, -400, 0, y, { t: 3, e: 0.3, kind: 'side' });
    c.seg(W, -400, W, y, { t: 3, e: 0.3, kind: 'side' });
    for (var k = 0; k < c.spinners.length; k++) c.spinners[k].a = rnd() * Math.PI;
    indexStatics(c);
    return c;
  }

  // 정적 도형(선분·핀·범퍼)을 격자에 넣어 둠 → 구슬 주변 칸만 검사
  function indexStatics(c) {
    var rows = Math.ceil((c.height + 400) / CELL) + 1, cols = Math.ceil(W / CELL) + 1;
    var grid = new Array(rows * cols);
    for (var i = 0; i < grid.length; i++) grid[i] = [];
    function put(obj, x0, y0, x1, y1) {
      var pad = R + 2;
      var c0 = Math.max(0, Math.floor((x0 - pad) / CELL)), c1 = Math.min(cols - 1, Math.floor((x1 + pad) / CELL));
      var r0 = Math.max(0, Math.floor((y0 + 400 - pad) / CELL)), r1 = Math.min(rows - 1, Math.floor((y1 + 400 + pad) / CELL));
      for (var r = r0; r <= r1; r++) for (var q = c0; q <= c1; q++) grid[r * cols + q].push(obj);
    }
    c.segs.forEach(function (s) { s.type = 0; put(s, Math.min(s.ax, s.bx) - s.t, Math.min(s.ay, s.by) - s.t, Math.max(s.ax, s.bx) + s.t, Math.max(s.ay, s.by) + s.t); });
    c.pegs.forEach(function (p) { p.type = 1; put(p, p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r); });
    c.bumpers.forEach(function (b) { b.type = 2; put(b, b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r); });
    c.grid = grid; c.cols = cols; c.rows = rows;
  }

  /* ---------- 세계 ---------- */
  function World(course, entries, seed) {
    this.c = course;
    this.rnd = rng(seed);
    this.t = 0;
    this.started = false;
    this.marbles = [];
    this.finished = [];
    this.events = [];       // {type, x, y, m, v} — 화면이 소리·효과에 씀
    this.stamp = 0;
    this.skills = false;    // 구슬 스킬(충격파) — 화면이 켬
    var sp = course.spawn, n = entries.length;
    // 출발 칸에 격자로 배치 (순서는 섞음 — 공정)
    var cols = Math.max(1, Math.floor((sp.x1 - sp.x0) / (2 * R + 3)));
    var slots = [];
    for (var i = 0; i < n; i++) slots.push(i);
    for (i = n - 1; i > 0; i--) { var j = Math.floor(this.rnd() * (i + 1)), t = slots[i]; slots[i] = slots[j]; slots[j] = t; }
    var rowsNeed = Math.ceil(n / cols), gap = 2 * R + 3;
    var usedCols = Math.min(cols, n), x0 = (W - (usedCols - 1) * gap) / 2;
    for (i = 0; i < n; i++) {
      var s = slots[i], col = s % cols, row = Math.floor(s / cols);
      var e = entries[i];
      this.marbles.push({
        id: i, name: e.name, label: e.label || e.name, color: e.color, key: e.key,
        x: x0 + col * gap + (this.rnd() - 0.5) * 2, y: sp.y1 - 6 - R - row * gap,
        vx: 0, vy: 0, done: false, rank: 0, at: 0,
        still: 0, ax: 0, ay: 0, best: 0, hitT: 0, cd: 0, progY: 0, progT: 0
      });
    }
    this._hash = new Map();
  }

  World.prototype.open = function () {
    if (this.c.gate) this.c.gate.on = false;
    this.started = true;
    var self = this;
    this.marbles.forEach(function (m) { m.vx = (self.rnd() - 0.5) * 40; });
    if (this.skills) this.marbles.forEach(function (m) { m.cd = 2 + self.rnd() * 4; });
  };

  // 구슬 스킬(충격파): 쿨타임이 끝나면 가끔 주변 구슬을 밀어냄 (가까울수록 세게). lazygyu/roulette 의 Impact 와 같은 생각
  //  - 남은 구슬이 많을수록 한 구슬이 쏠 확률을 낮춤 → 100개여도 판 전체로는 비슷한 빈도
  World.prototype.skill = function (m) {
    m.cd = 3 + this.rnd() * 3;
    if (this.rnd() > 0.3 * Math.min(1, 12 / this.remaining())) return;
    var ms = this.marbles, RAD = 110, hit = 0;
    for (var i = 0; i < ms.length; i++) {
      var n = ms[i]; if (n === m || n.done) continue;
      var dx = n.x - m.x, dy = n.y - m.y, d2 = dx * dx + dy * dy;
      if (d2 >= RAD * RAD || d2 === 0) continue;
      var d = Math.sqrt(d2), p = 1 - d / RAD, k = p * p * 560 / d;
      n.vx += dx * k; n.vy += dy * k; hit++;
    }
    if (hit) this.events.push({ type: 'skill', x: m.x, y: m.y, m: m, r: RAD });
  };

  World.prototype.remaining = function () { return this.marbles.length - this.finished.length; };

  World.prototype.shake = function () {
    var self = this;
    this.marbles.forEach(function (m) {
      if (m.done) return;
      m.vx += (self.rnd() - 0.5) * 520;
      m.vy -= 180 + self.rnd() * 260;
    });
    this.events.push({ type: 'shake' });
  };

  World.prototype.step = function () {
    var c = this.c, ms = this.marbles, i, m;
    this.t += DT;
    for (i = 0; i < c.spinners.length; i++) c.spinners[i].a += c.spinners[i].w * DT;
    for (i = 0; i < c.shutters.length; i++) this.shutterStep(c.shutters[i]);
    for (i = 0; i < c.pegs.length; i++) if (c.pegs[i].flash > 0) c.pegs[i].flash -= DT;
    for (i = 0; i < c.bumpers.length; i++) if (c.bumpers[i].flash > 0) c.bumpers[i].flash -= DT;

    // 1) 적분
    for (i = 0; i < ms.length; i++) {
      m = ms[i];
      if (m.done) continue;
      if (!this.started) { m.vy += G * DT; }
      else m.vy += G * DT;
      m.vx *= 0.9996; m.vy *= 0.9996;
      var sp2 = m.vx * m.vx + m.vy * m.vy;
      if (sp2 > VMAX * VMAX) { var k = VMAX / Math.sqrt(sp2); m.vx *= k; m.vy *= k; }
      m.x += m.vx * DT; m.y += m.vy * DT;
    }
    // 2) 충돌 (구슬끼리 2번 반복 → 쌓여도 안정)
    for (i = 0; i < ms.length; i++) if (!ms[i].done) this.collideStatic(ms[i]);
    this.collideMarbles();
    this.collideMarbles();
    for (i = 0; i < ms.length; i++) if (!ms[i].done) this.collideStatic(ms[i]);

    // 3) 결승·멈춤 감지
    for (i = 0; i < ms.length; i++) {
      m = ms[i];
      if (m.done) continue;
      if (m.y > m.best) m.best = m.y;
      if (this.started && m.y - R > c.finishY) {
        m.done = true; m.rank = this.finished.length + 1; m.at = this.t;
        this.finished.push(m);
        this.events.push({ type: 'finish', m: m, x: m.x, y: c.finishY });
        continue;
      }
      if (!this.started) continue;
      if (this.skills && (m.cd -= DT) <= 0) this.skill(m);
      // 2.5초 동안 거의 안 움직이면 살짝 튕겨 줌 (끼임 방지)
      var dx = m.x - m.ax, dy = m.y - m.ay;
      if (dx * dx + dy * dy > 36) { m.ax = m.x; m.ay = m.y; m.still = 0; }
      else m.still += DT;
      // 맴돎 방지: 6초 동안 구슬 반지름만큼도 더 내려가지 못했으면(움직이고는 있어도) 같이 튕겨 줌
      if (m.y > m.progY + R) { m.progY = m.y; m.progT = this.t; }
      if (m.still > 2.5 || this.t - m.progT > 6) {
        m.still = 0; m.progT = this.t;
        m.vx = (this.rnd() < 0.5 ? -1 : 1) * (160 + this.rnd() * 160);
        m.vy = -260 - this.rnd() * 120;
        this.events.push({ type: 'nudge', m: m, x: m.x, y: m.y });
      }
    }
  };

  // 구슬 vs 선분(캡슐)·핀·범퍼·회전 막대
  World.prototype.collideStatic = function (m) {
    var c = this.c;
    var col = Math.floor(m.x / CELL), row = Math.floor((m.y + 400) / CELL);
    if (col < 0) col = 0; if (col >= c.cols) col = c.cols - 1;
    if (row < 0 || row >= c.rows) return;
    var list = c.grid[row * c.cols + col];
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (o.type === 0) { if (o.on) this.capsule(m, o.ax, o.ay, o.bx, o.by, o.t, o.e, 0, 0, 0, o); }
      else this.circle(m, o);
    }
    for (i = 0; i < c.shutters.length; i++) {
      var sh = c.shutters[i];
      if (Math.abs(m.y - sh.y) > R + sh.t + 2) continue;
      this.capsule(m, sh.cx - sh.half, sh.y, sh.cx + sh.half, sh.y, sh.t, 0.3, 0, 0, 0, sh, sh.vx);
    }
    for (i = 0; i < c.spinners.length; i++) {
      var s = c.spinners[i], ddx = m.x - s.x, ddy = m.y - s.y, rr = s.len + R + s.t;
      if (ddx * ddx + ddy * ddy > rr * rr) continue;
      for (var k = 0; k < s.arms; k++) {
        var a = s.a + k * Math.PI * 2 / s.arms;
        // 막대는 가운데에서 양쪽으로 뻗음(arms=2 → 한 줄, arms=4 → 십자)
        var ex = s.x + Math.cos(a) * s.len, ey = s.y + Math.sin(a) * s.len;
        this.capsule(m, s.x, s.y, ex, ey, s.t, 0.35, s.w, s.x, s.y, s);
      }
    }
  };

  // 역전 대기문 상태: 0 닫힘(모으는 중) → 1 열림 → 다시 0. 막대는 0.16초 동안 부드럽게 미끄러짐
  World.prototype.shutterStep = function (s) {
    var ms = this.marbles, above = 0, cnt = 0, near = 0;
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i]; if (m.done || m.y > s.y) continue;
      above++;
      if (m.y > s.top) cnt++;
      else if (m.y > s.top - 420) near++;      // 깔때기로 들어오는 중인 구슬
    }
    s.count = cnt; s.need = Math.max(1, Math.min(4, above));
    if (s.state === 0) {
      s.wait = cnt ? s.wait + DT : 0;
      // 기본 maxWait(2.2초). 바로 뒤에 들어오는 구슬이 있으면 그 구슬만 조금 더(최대 3.4초) 기다려 줌 → 짧지만 접전은 유지
      var limit = near ? s.maxWait + 1.2 : s.maxWait;
      if (this.started && cnt && (cnt >= s.need || s.wait > limit)) { s.state = 1; s.timer = 0; this.events.push({ type: 'gate', x: s.x0, y: s.y, n: cnt }); }
    } else if ((s.timer += DT) > s.openFor) { s.state = 0; s.wait = 0; }
    var prev = s.cx, k0 = s.open, target = s.state;
    s.open = target ? Math.min(1, k0 + DT / 0.16) : Math.max(0, k0 - DT / 0.16);
    var e = s.open * s.open * (3 - 2 * s.open);
    s.cx = s.x0 + e * s.travel; s.vx = (s.cx - prev) / DT;
  };

  World.prototype.capsule = function (m, ax, ay, bx, by, t, e, w, cx, cy, ref, lvx) {
    var abx = bx - ax, aby = by - ay, l2 = abx * abx + aby * aby;
    var u = l2 > 0 ? ((m.x - ax) * abx + (m.y - ay) * aby) / l2 : 0;
    if (u < 0) u = 0; else if (u > 1) u = 1;
    var px = ax + abx * u, py = ay + aby * u;
    var dx = m.x - px, dy = m.y - py, d2 = dx * dx + dy * dy, rad = R + t;
    if (d2 >= rad * rad) return;
    var d = Math.sqrt(d2) || 0.0001, nx = dx / d, ny = dy / d;
    m.x += nx * (rad - d); m.y += ny * (rad - d);
    // 회전 막대면 닿은 점의 속도
    var svx = 0, svy = 0;
    if (w) { svx = -w * (py - cy); svy = w * (px - cx); }
    else if (lvx) svx = lvx;
    var rvx = m.vx - svx, rvy = m.vy - svy, vn = rvx * nx + rvy * ny;
    if (vn < 0) {
      rvx -= (1 + e) * vn * nx; rvy -= (1 + e) * vn * ny;
      // 마찰: 접선 속도를 조금 줄임 (구르는 느낌)
      var tvx = rvx - (rvx * nx + rvy * ny) * nx, tvy = rvy - (rvx * nx + rvy * ny) * ny;
      rvx -= tvx * 0.0025; rvy -= tvy * 0.0025;
      m.vx = rvx + svx; m.vy = rvy + svy;
      if (ref && ref.kick) { m.vx += nx * ref.kick; m.vy += ny * ref.kick; }
      if (vn < -140 && this.t - m.hitT > 0.06) { m.hitT = this.t; this.events.push({ type: w ? 'spin' : 'wall', x: px, y: py, v: -vn, m: m }); }
    }
  };

  World.prototype.circle = function (m, o) {
    var dx = m.x - o.x, dy = m.y - o.y, rad = R + o.r, d2 = dx * dx + dy * dy;
    if (d2 >= rad * rad) return;
    var d = Math.sqrt(d2) || 0.0001, nx = dx / d, ny = dy / d;
    m.x = o.x + nx * rad; m.y = o.y + ny * rad;
    var vn = m.vx * nx + m.vy * ny;
    if (vn < 0) {
      m.vx -= (1 + o.e) * vn * nx; m.vy -= (1 + o.e) * vn * ny;
      if (o.type === 2) {   // 범퍼: 바깥으로 튕김
        m.vx += nx * o.kick; m.vy += ny * o.kick;
        o.flash = 0.25;
        this.events.push({ type: 'bump', x: o.x, y: o.y, v: -vn, m: m, o: o });
      } else if (vn < -90) {
        o.flash = 0.18;
        if (this.t - m.hitT > 0.05) { m.hitT = this.t; this.events.push({ type: 'peg', x: o.x, y: o.y, v: -vn, m: m }); }
      }
    }
  };

  // 구슬끼리: 공간 해시 (칸 = 지름)
  World.prototype.collideMarbles = function () {
    var ms = this.marbles, h = this._hash, S = 2 * R, i, m;
    h.clear();
    for (i = 0; i < ms.length; i++) {
      m = ms[i]; if (m.done) continue;
      var key = (Math.floor(m.x / S) + 64) * 100000 + Math.floor((m.y + 400) / S);
      var b = h.get(key); if (b) b.push(m); else h.set(key, [m]);
    }
    var D = 2 * R, D2 = D * D;
    for (i = 0; i < ms.length; i++) {
      m = ms[i]; if (m.done) continue;
      var cx = Math.floor(m.x / S) + 64, cy = Math.floor((m.y + 400) / S);
      for (var ox = -1; ox <= 1; ox++) for (var oy = -1; oy <= 1; oy++) {
        var bucket = h.get((cx + ox) * 100000 + cy + oy);
        if (!bucket) continue;
        for (var k = 0; k < bucket.length; k++) {
          var n = bucket[k];
          if (n.id <= m.id) continue;
          var dx = n.x - m.x, dy = n.y - m.y, d2 = dx * dx + dy * dy;
          if (d2 >= D2 || d2 === 0) continue;
          var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, pen = (D - d) * 0.5;
          m.x -= nx * pen; m.y -= ny * pen; n.x += nx * pen; n.y += ny * pen;
          var vn = (n.vx - m.vx) * nx + (n.vy - m.vy) * ny;
          if (vn < 0) {
            var j = -(1 + 0.55) * vn * 0.5;
            m.vx -= j * nx; m.vy -= j * ny; n.vx += j * nx; n.vy += j * ny;
            if (vn < -220) this.events.push({ type: 'click', x: (m.x + n.x) / 2, y: (m.y + n.y) / 2, v: -vn });
          }
        }
      }
    }
  };

  var API = { W: W, R: R, DT: DT, rng: rng, buildCourse: buildCourse, World: World, MOD: MOD, PRESET: PRESET, MIDS: MIDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.RouletteEngine = API;
})(typeof window !== 'undefined' ? window : this);
