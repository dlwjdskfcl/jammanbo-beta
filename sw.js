/* 잠만보 서비스 워커 v3.11 — 재방문을 빠르게 (안전하게)
 * - v3.11: 미니게임도 빠르게 — 게임 페이지는 10분 안에 받은 것이면 바로, 아니면 새로(2.5초 넘게 걸리거나 끊기면 저장본).
 *          ?v= 가 붙은 게임 파일은 저장본을 바로 쓰고 10분이 지났으면 뒤에서 확인. 홈이 보내는 'jmb-warm' 으로 보이는 게임을 미리 받음(extras.js)
 * - v3.10: 온라인 보드게임(board/) 추가 → SKIP_DIRS
 * - v3.9: 숫자야구(baseball/) 추가 → SKIP_DIRS
 * - v3.8: 벨라리아 아이소(iso/, 테스트 전용 프로토타입) 추가 → SKIP_DIRS
 * - v3.7: 벨라리아 연대기(classic/, 테스트 전용 프로토타입) 추가 → SKIP_DIRS
 * - v3.6: 숲속 마당(forest/) · 캐릭터 도감(dex/) 추가 → SKIP_DIRS
 * - v3.5: 마피아 나레이터(mafia/) 추가 → SKIP_DIRS
 * - v3.4: 보드게임 확대 퀴즈(quiz/) 추가 → SKIP_DIRS
 * - v3.3: 시작 페이지 · config.js 가 실제로 바뀌면 열려 있는 화면에 알려 한 번 다시 열게 함 (업데이트 뒤 새로고침 두 번 문제)
 * - v3.2: 오락실(arcade/) · 마이티(mighty/) · 빙고(bingo/) · 단체 줄넘기(jumprope/) · 잠만보 던전(rogue/) · 파티 게임(party/) 추가 → SKIP_DIRS
 * - v3.1: 꼬맨틀(semantle/) 추가 → SKIP_DIRS
 * - v3.0: 에이징 커브 검사(aging/) 추가 → SKIP_DIRS
 * - v2.9: 방탈출(escape/) 추가 → SKIP_DIRS
 * - v2.8: 사운드보드(sound/) 추가 → SKIP_DIRS
 * - v2.7: 보드게임 타이머(timer/) 추가 → SKIP_DIRS
 * - v2.6: 장소 지도(map/) 추가 → SKIP_DIRS
 * - v2.5: 미니게임 순서 룰렛(roulette/) 추가 → SKIP_DIRS
 * - v2.4: v2.3 두 갈래 합침 (범위별 캐시 + 미니게임 폴더 제외). 미니게임 폴더는 아래 SKIP_DIRS 에 한 줄씩 추가
 * - v2.3a: 운영(/jammanbo/)과 테스트(/jammanbo-beta/)가 같은 github.io 출처라 캐시 저장소를 같이 씀
 *          → 캐시 이름에 범위(scope)를 붙이고, 업데이트 때 '자기 범위'의 옛 캐시만 지움 (서로 지우지 않게)
 * - v2.3b: tichu/ 폴더(미니게임 티츄)는 건드리지 않음 (앱 첫 화면으로 바꿔치기하지 않도록)
 * - v2.2: /jammanbo/games 처럼 탭 주소로 열어도 앱 첫 화면(index.html)을 보여 줌 (주소는 그대로 → router.js 가 그 탭을 엶)
 * - 같은 출처의 GET(시작 페이지·config·auth·아이콘): 캐시 먼저 보여주고 뒤에서 새로 받아 둠 (stale-while-revalidate)
 *   → GitHub 에 올린 변경은 "다음 번" 열 때 적용됨
 * - 캐시에 없고 네트워크도 안 되면 브라우저 기본 동작(오류 화면)으로 넘김 — 빈 응답을 돌려주지 않음
 * - Apps Script·카카오(다른 출처)와 로그인 복귀(?code=…)·초기화(?reset)는 건드리지 않음
 */
var SCOPE = new URL(self.registration.scope).pathname;   // '/jammanbo/' 또는 '/jammanbo-beta/'
var CACHE = 'jmb-static-v3.11:' + SCOPE;
// 미니게임 등 따로 동작하는 하위 폴더 (앱 첫 화면으로 바꿔치기하지 않음). 새 게임을 만들면 여기에 '폴더이름/' 추가
var SKIP_DIRS = ['quiz/', 'tichu/', 'roulette/', 'map/', 'timer/', 'sound/', 'escape/', 'aging/', 'semantle/', 'kodle/', 'arcade/', 'mighty/', 'bingo/', 'jumprope/', 'rogue/', 'party/', 'toolbox/', 'stack/', 'mafia/', 'forest/', 'dex/', 'classic/', 'iso/', 'baseball/', 'board/'];
var SCOPE_URL = self.registration.scope;
function inGame(path) { var rel = path.indexOf(SCOPE) === 0 ? path.slice(SCOPE.length) : ''; return SKIP_DIRS.some(function (d) { return rel.indexOf(d) === 0; }); }
// 이 범위의 옛 캐시인지: 'jmb-static-…:범위' 형식이거나, 범위 표시가 없던 예전 이름(운영에서만 쓰던 것)
function isMineOld(k) {
  if (k === CACHE || k.indexOf('jmb-static-') !== 0) return false;
  var i = k.indexOf(':');
  return i < 0 ? SCOPE === '/jammanbo/' : k.slice(i + 1) === SCOPE;
}
var FRESH = 10 * 60e3;   // GitHub 이 브라우저에 주는 저장 시간(max-age=600)과 같게 → 예전보다 오래된 화면을 보여 주지는 않음
function fresh(r) { return Date.now() - Date.parse(r.headers.get('date') || 0) < FRESH; }
function good(r) { return r && r.ok && r.type === 'basic' && !r.redirected; }
function gamePage(req, url) {
  var key = url.origin + url.pathname;
  return caches.open(CACHE).then(function (c) {
    return c.match(key).then(function (hit) {
      if (hit && fresh(hit) && req.cache !== 'no-cache' && req.cache !== 'reload') return hit;   // 새로고침(F5)은 늘 서버에서
      var net = fetch(req).then(function (r) { if (good(r)) c.put(key, r.clone()); return r; });
      if (!hit) return net;
      return Promise.race([net.catch(function () { return hit; }), new Promise(function (ok) { setTimeout(function () { ok(hit); }, 2500); })]);
    });
  });
}
function gameFile(url) {   // 버전이 붙은 파일: 같은 이름의 다른 버전은 지움
  return caches.open(CACHE).then(function (c) {
    function get(mode) { return fetch(url.href, mode ? { cache: mode } : {}).then(function (r) { if (good(r)) c.put(url.href, r.clone()); return r; }); }
    return c.match(url.href).then(function (hit) {
      if (hit) { if (!fresh(hit)) get('no-cache').catch(function () {}); return hit; }
      return get().then(function (r) {
        if (good(r)) c.keys().then(function (ks) { ks.forEach(function (k) { var u = new URL(k.url); if (u.pathname === url.pathname && u.search && u.search !== url.search) c.delete(k); }); });
        return r;
      });
    });
  });
}
self.addEventListener('message', function (e) {
  if (!e.data || e.data.type !== 'jmb-warm' || !Array.isArray(e.data.urls)) return;
  e.waitUntil(e.data.urls.slice(0, 12).reduce(function (p, u) {   // 한 게임씩 차례로 (다른 요청을 밀어내지 않게)
    return p.then(function () {
      var url = new URL(u, SCOPE_URL);
      if (url.origin !== self.location.origin || !inGame(url.pathname)) return;
      return gamePage(new Request(url.origin + url.pathname), url).then(function (r) { return r.clone().text(); }).then(function (t) {
        var re = /(?:href|src)="([^"]+\.(?:css|js)\?v=[^"]+)"/g, m, all = [];
        while ((m = re.exec(t))) { var f = new URL(m[1], url.origin + url.pathname); if (f.origin === self.location.origin) all.push(gameFile(f)); }
        return Promise.all(all);
      });
    }).catch(function () {});
  }, Promise.resolve()));
});
function sigOf(r) { return (r.headers.get('etag') || r.headers.get('last-modified') || ''); }
function tellClients() {
  self.clients.matchAll({ type: 'window' }).then(function (cs) { cs.forEach(function (c) { try { c.postMessage({ type: 'jmb-static-updated' }); } catch (e) {} }); });
}
var PRECACHE = ['./', 'config.js', 'router.js', 'icon-192.png', 'apple-touch-icon.png', 'manifest.webmanifest'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(isMineOld).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;                    // Apps Script · 카카오는 그대로 통과
  if (inGame(url.pathname)) {   // 미니게임 폴더: 앱 첫 화면으로 바꿔치기하지 않음
    if (req.mode === 'navigate') { if (!url.search || url.search === '?reset') e.respondWith(gamePage(req, url)); }   // 다른 값이 붙은 주소(?x=1 로 새로 보기 · 로그인 복귀)는 그대로 통과
    else if (/[?&]v=/.test(url.search) && /\.(js|css|txt|json|png|webp|svg)$/.test(url.pathname) && !req.headers.has('range')) e.respondWith(gameFile(url));
    return;
  }
  if (/[?&](code|error|state|reset)=?/.test(url.search)) return;      // 카카오 로그인 복귀 · 초기화는 캐시 안 씀
  var rel = url.pathname.indexOf(SCOPE) === 0 ? url.pathname.slice(SCOPE.length) : '';
  if (rel === 'stack') return;   // 미니게임: 따로 동작 ('stack' = 끝 / 없이 연 시험 페이지)

  var nav = req.mode === 'navigate';
  // 화면 이동(주소창 입력·새로고침)은 어느 탭 주소든 앱 첫 화면 하나(./)로 처리 — 탭은 router.js 가 주소를 보고 엶
  var key = nav ? new Request(self.registration.scope) : req;

  // 네트워크 요청은 바로 시작하고, 성공하면 캐시에 저장 (리다이렉트·오류 응답은 저장하지 않음)
  var net = fetch(nav ? key : req).then(function (res) {
    if (res && res.ok && res.type === 'basic' && !res.redirected) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) {
        // (v3.3) 시작 페이지 · config.js 가 실제로 바뀌었으면(ETag · 수정 시각이 다름) 열려 있는 화면에 알림 → 화면이 한 번 다시 열어 바로 적용
        //        (예전에는 '다음 번' 열 때 적용돼서 업데이트 뒤 새로고침을 두 번 해야 했음)
        return c.match(key, { ignoreSearch: nav }).then(function (old) {
          var changed = !!old && (nav || /(^|\/)config\.js$/.test(rel)) && sigOf(old) !== sigOf(res) && !!sigOf(res);
          return c.put(key, copy).then(function () { if (changed) tellClients(); });
        });
      }).catch(function () {});
    }
    return res;
  });
  e.waitUntil(net.then(function () {}, function () {}));   // 응답 뒤에도 저장이 끝나도록 (동기 호출)

  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(key, { ignoreSearch: nav }); }).then(function (hit) {
    if (hit) return hit;
    return net;   // 캐시에 없으면 네트워크 결과 그대로 (실패하면 브라우저 기본 오류)
  }).catch(function () { return net; }));
});
