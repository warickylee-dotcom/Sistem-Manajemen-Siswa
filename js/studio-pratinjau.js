/* =====================================================================
 * studio-pratinjau.js — v1.6.0: hanya bekerja di dalam bingkai HP menu Studio.
 * Bingkai memakai aplikasi yang sama, tetapi: penyimpanan peramban dipisah (sesi admin tidak tersentuh), semua permintaan
 * dijawab oleh halaman Studio (baca saja), kamera & lokasi diganti tiruan, tautan keluar dan cetak dimatikan.
 * Di pemakaian biasa berkas ini tidak melakukan apa-apa.
 * =================================================================== */
'use strict';
(function () {
  var j = null, q = location.search;
  try { if (window.parent !== window && /[?&]studio=1/.test(q)) j = window.parent.StudioJembatan || null; } catch (e) { j = null; }
  /* v1.7.0: akun demo (demo.html). Penyimpanan peramban dipisah, kamera & lokasi tiruan, permintaan dijawab server demo di peramban. */
  var demo = null; try { if (!j && window.parent !== window && /[?&]demo=1/.test(q)) demo = window.parent.DemoInduk || null; } catch (e) { demo = null; }
  if (!j && !demo) return;
  if (demo) { window.DEMO = demo; j = demo; }
  var peran = (q.match(/[?&]p=(\w+)/) || [])[1] || 'SIS';
  if (!demo) window.STUDIO_PRATINJAU = { jembatan: j, peran: peran };
  try {
    var kotak = demo ? demo.kotak : { l: {}, s: {} }, lokal = window.localStorage, P = Storage.prototype, k = function (t) { return t === lokal ? kotak.l : kotak.s; };
    P.getItem = function (n) { var v = k(this)[n]; return v === undefined ? null : v; };
    P.setItem = function (n, v) { k(this)[n] = String(v); };
    P.removeItem = function (n) { delete k(this)[n]; };
    P.clear = function () { var o = k(this); Object.keys(o).forEach(function (n) { delete o[n]; }); };
    if (!demo && peran !== 'UMUM') kotak.l.smsp_token = 'PRATINJAU';
  } catch (e) { window.STUDIO_PRATINJAU = null; document.documentElement.textContent = 'Pratinjau tidak bisa dibuka di peramban ini.'; throw e; }
  /* lokasi tiruan ±16 m dari titik pelatihan yang tampil */
  var titik = function () { return j.titik || { latitude: -6.2384, longitude: 106.9757 }; };
  var geo = { watchPosition: function (ok) { setTimeout(function () { var t = titik(); ok({ coords: { latitude: t.latitude, longitude: t.longitude, accuracy: 12 }, timestamp: Date.now() }); }, 500); return 1; }, clearWatch: function () { }, getCurrentPosition: function (ok) { geo.watchPosition(ok); } };
  try { Object.defineProperty(navigator, 'geolocation', { value: geo, configurable: true }); } catch (e) { }
  /* kamera tiruan: siluet wajah, bukan kamera laptop Anda */
  var kamera = function () {
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 720; c.height = 960;
    var gambar = function () {
      var w = g.createLinearGradient(0, 0, 0, 960); w.addColorStop(0, '#9FB2CE'); w.addColorStop(1, '#5F779C'); g.fillStyle = w; g.fillRect(0, 0, 720, 960);
      g.fillStyle = '#22355F'; g.beginPath(); g.ellipse(360, 960, 290, 230, 0, 0, 7); g.fill();
      g.fillStyle = '#D9A27C'; g.fillRect(310, 600, 100, 160); g.fillStyle = '#2A2320'; g.beginPath(); g.ellipse(360, 420, 190, 230, 0, 0, 7); g.fill();
      g.fillStyle = '#E8B58F'; g.beginPath(); g.ellipse(360, 470, 145, 185, 0, 0, 7); g.fill(); g.fillStyle = '#2A2320'; g.beginPath(); g.ellipse(360, 320, 160, 70, 0, 0, 7); g.fill();
    };
    gambar(); var s = c.captureStream(4), t = setInterval(function () { if (!s.active) return clearInterval(t); gambar(); }, 250); return s;
  };
  try { Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: function () { try { var k = kamera(); return new Promise(function (ok) { setTimeout(function () { ok(k); }, 500); }); } catch (e) { return Promise.reject(e); } }, enumerateDevices: function () { return Promise.resolve([]); } }, configurable: true }); } catch (e) { }
  if (demo) return;   // cetak, unduh, dan tautan tetap bekerja di akun demo
  window.open = function () { return null; }; window.print = function () { };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || /^#/.test(a.getAttribute('href'))) return;
    e.preventDefault(); e.stopPropagation(); if (window.Toast) Toast.info('Tautan ini terbuka di HP pengguna, bukan di pratinjau.');
  }, true);
  document.documentElement.classList.add('dalam-studio');
})();
