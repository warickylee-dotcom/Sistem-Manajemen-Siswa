/* Service worker: berkas bernomor versi, huruf, dan ilustrasi langsung dari simpanan (tidak diunduh ulang tiap buka); navigasi jaringan-dulu;
   API Apps Script TIDAK pernah di-cache. Naikkan VERSI setiap rilis agar pengguna mendapat versi baru. */
var RILIS = '1.7.0', VERSI = 'smsp-' + RILIS;
var ASET = ['./', 'index.html', 'css/app.css?v=', 'js/studio-pratinjau.js?v=', 'js/config.js?v=', 'js/awal.js?v=', 'js/ikon.js?v=', 'js/wilayah.js?v=', 'js/qr.js?v=', 'js/inti.js?v=', 'js/shell.js?v=', 'js/ui.js?v=', 'js/ikon-app.js?v=', 'js/hal-umum.js?v=', 'js/hal-admin1.js?v=', 'js/hal-admin2.js?v=', 'js/hal-admin3.js?v=', 'js/hal-admin4.js?v=', 'js/hal-portal.js?v=', 'js/cetak.js?v=', 'js/hal-v11.js?v=', 'js/ai-setup.js?v=', 'js/struk.js?v=', 'js/cv-v12.js?v=', 'js/hal-v12.js?v=', 'js/hal-v13.js?v=', 'js/hal-v14.js?v=', 'js/hal-v141.js?v=', 'js/hal-v143.js?v=', 'js/hal-v144.js?v=', 'js/hal-v145.js?v=', 'js/hal-v146.js?v=', 'js/hal-v147.js?v=', 'js/hal-v148.js?v=', 'js/hal-v149.js?v=', 'js/hal-v152.js?v=', 'js/hal-v17.js?v=', 'js/studio-inti.js?v=', 'js/hal-studio.js?v=', 'js/app.js?v='].map(function (x) { return /=$/.test(x) ? x + RILIS : x; }).concat([
  'assets/logo.png', 'assets/login.webp', 'assets/dashboard.webp', 'assets/siswa.webp', 'assets/fonts/inter-400.woff2', 'assets/fonts/inter-500.woff2', 'assets/fonts/inter-600.woff2', 'assets/fonts/inter-700.woff2', 'assets/fonts/jakarta-600.woff2', 'assets/fonts/jakarta-700.woff2', 'assets/fonts/jakarta-800.woff2']);
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== VERSI; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;            // API GAS & pihak luar: lewat
  if (e.request.mode === 'navigate') { e.respondWith(halaman(e.request, u)); return; }
  /* v1.6.1: dulu ±45 berkas diunduh ulang setiap kali aplikasi dibuka, berebut jaringan dengan data. config.js tetap selalu diperiksa. */
  var tetap = (u.searchParams.get('v') === RILIS && !/config\.js$/.test(u.pathname)) || /\.(woff2|webp)$/.test(u.pathname) || /\/vendor\//.test(u.pathname);
  e.respondWith(caches.match(e.request).then(function (ada) {
    if (ada && tetap) return ada;
    var jaringan = fetch(e.request).then(function (r) { if (r.ok) { var salin = r.clone(); caches.open(VERSI).then(function (c) { c.put(e.request, salin); }); } return r; }).catch(function () { return ada || caches.match(e.request, { ignoreSearch: true }).then(function (x) { return x || Response.error(); }); });
    return ada || jaringan;
  }));
});
/** Halaman utama: jaringan dulu; bila lebih dari 3 detik (sinyal lemah) memakai salinan tersimpan */
function halaman(req, u) {
  var jaringan = fetch(req), utama = /\/(index\.html)?$/.test(u.pathname), simpanan = function () { return caches.match('index.html'); };
  if (!utama) return jaringan.catch(simpanan);
  return new Promise(function (ok, gagal) {
    var t = setTimeout(function () { simpanan().then(function (x) { if (x) ok(x); }); }, 3000);
    jaringan.then(function (r) { clearTimeout(t); ok(r); }, function (er) { clearTimeout(t); simpanan().then(function (x) { if (x) ok(x); else gagal(er); }); });
  });
}
