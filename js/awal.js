/* =========================================================
   awal.js — v1.6.1: berjalan paling awal, sebelum berkas lain selesai dimuat.
   1. Ikon tab & bookmark hasil logo sendiri langsung terpasang (tidak berkedip ke ikon bawaan).
   2. Sambungan ke server dibuka lebih dulu, dan bacaan pertama dikirim sambil berkas lain masih dimuat.
   ========================================================= */
'use strict';
/** o = { i32, i180 } (data gambar) atau null untuk ikon bawaan dari folder assets */
function pasangIkonTab(o) {
  var kepala = document.head, ganti = function (rel, ukuran, src) {
    Array.prototype.slice.call(kepala.querySelectorAll('link[rel="' + rel + '"]')).forEach(function (n) { n.remove(); });
    var l = document.createElement('link'); l.rel = rel; if (rel === 'icon') l.type = 'image/png'; if (ukuran) l.setAttribute('sizes', ukuran); l.href = src; kepala.appendChild(l);
  };
  ganti('icon', o ? '64x64' : '32x32', o ? o.i32 : 'assets/favicon-32.png'); ganti('apple-touch-icon', '', o ? o.i180 : 'assets/icon-180.png');
}
(function () {
  if (window.STUDIO_PRATINJAU || window.DEMO) return;
  var url = (window.CONFIG || {}).GAS_API_URL, ambil = function (k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  try { var ik = JSON.parse(ambil('smsp_ikon') || 'null'); if (ik && ik.i32) pasangIkonTab(ik); } catch (e) { }
  if (!/^https?:/.test(url || '')) return;
  if (/script\.google\.com/.test(url)) ['https://script.google.com', 'https://script.googleusercontent.com'].forEach(function (h) { var l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; l.crossOrigin = 'anonymous'; document.head.appendChild(l); });
  var token = ambil('smsp_token'), m = location.hash.match(/^#\/daftar\/([\w-]+)$/), minta = m ? ['publik.link', { token: m[1] }] : null;
  if (!minta && token && !ambil('smsp_boot') && !/^#\/(daftar|tes|verifikasi)\b/.test(location.hash)) { var ada = ''; try { ada = sessionStorage.getItem('boot_' + ambil('smsp_uid')); } catch (e) { } if (!ada) minta = ['auth.boot', {}]; }
  if (!minta || !window.fetch) return;
  window.AWAL = { kunci: minta[0] + '|' + token + '|' + JSON.stringify(minta[1]), p: fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: minta[0], token: token, payload: minta[1] }), redirect: 'follow' }) };
  window.AWAL.p.catch(function () { });
})();
