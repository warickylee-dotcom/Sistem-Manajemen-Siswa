/* Service worker: aset statis cache-dulu + segarkan di latar; navigasi jaringan-dulu; API Apps Script TIDAK pernah di-cache.
   Naikkan VERSI setiap rilis agar pengguna mendapat versi baru. */
var VERSI = 'smsp-1.6.0';
var ASET = ['./', 'index.html', 'css/app.css', 'js/config.js', 'js/ikon.js', 'js/wilayah.js', 'js/qr.js', 'js/inti.js', 'js/shell.js', 'js/ui.js', 'js/hal-umum.js', 'js/hal-admin1.js', 'js/hal-admin2.js', 'js/hal-admin3.js', 'js/hal-admin4.js', 'js/hal-v11.js', 'js/ai-setup.js', 'js/struk.js', 'js/cv-v12.js', 'js/hal-v12.js', 'js/hal-v13.js', 'js/hal-v14.js', 'js/hal-v141.js', 'js/hal-v143.js', 'js/hal-v144.js', 'js/hal-v145.js', 'js/hal-v146.js', 'js/hal-v147.js', 'js/hal-v148.js', 'js/hal-v149.js', 'js/hal-v152.js', 'js/studio-pratinjau.js', 'js/studio-inti.js', 'js/hal-studio.js', 'js/hal-portal.js', 'js/cetak.js', 'js/app.js',
  'assets/logo.png', 'assets/login.webp', 'assets/dashboard.webp', 'assets/siswa.webp', 'assets/fonts/inter-400.woff2', 'assets/fonts/inter-500.woff2', 'assets/fonts/inter-600.woff2', 'assets/fonts/inter-700.woff2', 'assets/fonts/jakarta-600.woff2', 'assets/fonts/jakarta-700.woff2', 'assets/fonts/jakarta-800.woff2'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== VERSI; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;            // API GAS & pihak luar: lewat
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(function () { return caches.match('index.html'); })); return; }
  e.respondWith(caches.match(e.request).then(function (ada) {
    var jaringan = fetch(e.request).then(function (r) { if (r.ok) { var salin = r.clone(); caches.open(VERSI).then(function (c) { c.put(e.request, salin); }); } return r; }).catch(function () { return ada || caches.match(e.request, { ignoreSearch: true }).then(function (x) { return x || Response.error(); }); });
    return ada || jaringan;
  }));
});
