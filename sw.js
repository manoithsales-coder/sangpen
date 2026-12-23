/* sw.js: ทำให้เปิดได้ตอนไม่มีอินเทอร์เน็ต
   ไฟล์หน้าเว็บและเนื้อหา: ลองโหลดของใหม่ก่อน ถ้าเน็ตหลุดจึงใช้ของที่เก็บไว้ (แก้บทเรียนแล้วผู้เรียนเห็นทันที)
   รูปและฟอนต์: ใช้ของที่เก็บไว้ก่อนเพื่อความเร็ว  ถ้าเปลี่ยนรูปเดิม ให้เพิ่มเลข CACHE */
const CACHE = 'sangpen-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sangpen-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const keep = r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; };
  if (/\.(webp|png|woff2)$/.test(u.pathname)) e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match('index.html'))));
});
