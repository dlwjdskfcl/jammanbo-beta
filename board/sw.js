/* 보드게임 '내 차례 알림' 전용 서비스 워커 — 알림을 켠 기기에만 깔림. 파일을 저장하거나 요청을 가로채지 않음(그 일은 ../sw.js)
 * 서버(board_rt/src/push.js)가 보낸 것 {id 방, t 제목, b 내용} 을 띄우고, 누르면 그 방으로 감 (Q… 로 시작하는 방은 티츄 화면) */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.t || '내 차례예요', { body: d.b || '', tag: 'board-' + d.id, renotify: true, icon: '../icon-192.png', lang: 'ko', data: { id: d.id } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const id = String((e.notification.data || {}).id), ok = /^[BQ][0-9A-Z]{6,16}$/.test(id), ti = ok && id[0] === 'Q', scope = ti ? new URL('../tichu/', self.registration.scope).href : self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    const c = cs.find((x) => x.url.startsWith(scope) && (!ti || x.url.endsWith('/' + id)));   // 이미 열어 둔 게임 화면이 있으면 그 화면으로
    if (!c) return self.clients.openWindow(scope + (ok ? '#/room/' + id : ''));
    if (ok && !ti) c.postMessage({ room: id });
    return c.focus();
  }));
});
