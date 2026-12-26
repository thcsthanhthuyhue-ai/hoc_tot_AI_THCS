// Service worker – cho phép cài đặt và mở app khi mạng yếu (ưu tiên mạng, dự phòng bộ nhớ đệm)
const C = 'htai-thcs-20261226zk';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* trang và file không có số phiên bản: luôn hỏi lại máy chủ, để cập nhật xong là thấy ngay */
  e.respondWith(fetch(e.request, u.searchParams.has('v') ? {} : { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
