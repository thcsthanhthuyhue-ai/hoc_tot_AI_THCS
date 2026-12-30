// Service worker – cho phép cài đặt, mở nhanh và mở được khi mạng yếu
const C = 'htai-thcs-20261230a';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('htai-thcs-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const cat = (q, r) => { if (r && r.ok) { const c = r.clone(); return caches.open(C).then(x => x.put(q, c)).catch(() => {}); } };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range')) return;
  if (u.searchParams.has('v')) {
    /* file có số phiên bản: lấy ngay bản lưu trên máy, rồi hỏi máy chủ ở phía sau (sửa trực tiếp trên GitHub thì lần mở sau là thấy) */
    e.respondWith(caches.open(C).then(c => c.match(q)).then(co => {
      const moi = () => fetch(q.url, { cache: 'no-cache' }).then(async r => { await cat(q, r); return r; });
      if (co) { e.waitUntil(new Promise(r => setTimeout(r, 4000)).then(moi).catch(() => {})); return co; }
      return fetch(q).then(r => { e.waitUntil(Promise.resolve(cat(q, r))); return r; });
    }));
    return;
  }
  /* trang và file không có số phiên bản: hỏi máy chủ; mạng chậm quá 3 giây thì dùng bản lưu */
  const mang = fetch(q, { cache: 'no-cache' }).then(r => { e.waitUntil(Promise.resolve(cat(q, r))); return r; });
  const luu = () => caches.open(C).then(c => c.match(q, { ignoreSearch: true }));
  e.respondWith(Promise.race([mang, new Promise(r => setTimeout(r, 3000)).then(luu).then(x => x || mang)]).catch(() => luu().then(x => x || Response.error())));
});
