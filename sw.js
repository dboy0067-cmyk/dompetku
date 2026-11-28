// Service worker: simpan semua file aplikasi agar bisa dibuka tanpa internet
const CACHE = 'dompetku-v25';
const FILES = ['./', './index.html', './style.css', './app.js', './roast.js', './voice.js', './xlsx.mini.min.js', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match('./index.html'))));
});

/* ---------- Pengingat harian (berjalan walau aplikasi ditutup, bila Android mengizinkan) ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function idb() { return new Promise((res, rej) => { const r = indexedDB.open('dompetku-sw', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function get(k) { const db = await idb(); return new Promise(res => { const r = db.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => res(r.result); r.onerror = () => res(null); }); }
async function put(k, v) { const db = await idb(); return new Promise(res => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = res; }); }
async function checkReminder() {
  const r = await get('reminder');
  if (!r || !r.on || !r.hasData) return;
  const now = new Date(), t = ymd(now);
  const [h, m] = (r.time || '20:00').split(':').map(Number);
  const due = new Date(); due.setHours(h, m, 0, 0);
  if (now < due || r.notified === t) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const target = r.mode === 'yesterday' ? ymd(y) : t;
  if ((r.done || []).includes(target)) return;
  // Jangan kirim bila aplikasi sedang terbuka di layar (aplikasi menampilkan banner sendiri)
  const cl = await self.clients.matchAll({ type: 'window' });
  if (cl.some(c => c.visibilityState === 'visible')) return;
  const isY = target !== t;
  await self.registration.showNotification(isY ? 'Kemarin belum ada catatan pengeluaran' : 'Hari ini belum mencatat pengeluaran', {
    body: isY ? 'Yuk catat pengeluaran kemarin di Dompetku, cuma 1 menit 📝' : 'Sebelum lupa, catat pengeluaran hari ini di Dompetku 📝',
    icon: 'icon-192.png', badge: 'icon-192.png', tag: 'dompetku-reminder', renotify: true,
    data: { url: './index.html#catat', date: target },
    actions: [{ action: 'catat', title: 'Catat sekarang' }, { action: 'kosong', title: 'Tidak ada pengeluaran' }]
  });
  r.notified = t; await put('reminder', r);
}
self.addEventListener('periodicsync', e => { if (e.tag === 'dompetku-reminder') e.waitUntil(checkReminder()); });
self.addEventListener('message', e => { if (e.data === 'check-reminder') e.waitUntil(checkReminder()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {};
  e.waitUntil((async () => {
    const cl = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (e.action === 'kosong') {
      if (cl[0]) { cl[0].postMessage({ type: 'nospend', date: d.date }); return; }
      const r = await get('reminder'); if (r) { r.done = (r.done || []).concat(d.date); await put('reminder', r); }
      // simpan permintaan agar diterapkan saat aplikasi dibuka berikutnya
      const q = (await get('pendingNoSpend')) || []; q.push(d.date); await put('pendingNoSpend', q); return;
    }
    if (cl[0]) { await cl[0].focus(); cl[0].postMessage({ type: 'catat', date: d.date }); return; }
    await self.clients.openWindow(d.url || './index.html#catat');
  })());
});
