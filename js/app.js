/* =========================================================
   app.js — menyalakan aplikasi: sesi lintas tab, F5 tanpa menunggu (boot tersimpan),
   polling ringan adaptif, service worker, status online/offline.
   ========================================================= */
'use strict';
(function mulai() {
  var token = Sesi.token();
  API.token = token;
  var bootLama = token ? Sesi.bootTersimpan() : null;
  var cekGanti = function () { if (Sesi.boot && Sesi.boot.me.wajib_ganti && !$('.latar')) formGantiSandi(true); };
  if (token && bootLama) {
    // F5 dengan sesi aktif: gambar dari boot tersimpan + cache SWR, 0 menunggu
    Sesi.terapkanBoot(bootLama); Data.pulihkanSesi(); Router.tampilkan(); cekGanti();
    API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
      if (hashData(b.menu) !== hashData(bootLama.menu) || hashData(b.badge) !== hashData(bootLama.badge) || hashData(b.setting) !== hashData(bootLama.setting) || hashData(b.studio || 0) !== hashData(bootLama.studio || 0)) { Sesi.terapkanBoot(b); Shell.tata = null; Router.tampilkan({ diam: true }); }
      else Sesi.terapkanBoot(b);
    }).catch(function (er) { if (er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message); });
  } else if (token) {
    // Tab baru dengan sesi yang masih berlaku: tidak perlu login ulang
    var r = Router.urai(); if (Hal[r.id] && Hal[r.id].publik) { Router.tampilkan(); return; }
    var layarTunggu = '<div class="login-hal"><div style="position:relative;z-index:1;text-align:center"><div class="sb-logo" style="width:64px;height:64px;margin:0 auto 16px;border-radius:18px;box-shadow:var(--bayang)"><img alt="" src="assets/logo.png" style="width:52px;height:52px"></div><div class="sk" style="width:180px;height:12px;margin:0 auto"></div></div></div>';
    var sambung = function () {
      $('#root').innerHTML = layarTunggu;
      Sesi.muatBoot().then(function () { Data.pulihkanSesi(); Router.tampilkan(); cekGanti(); prefetchPeran(); }, function (er) {
        if (er.code === 'AUTH_REQUIRED') { Sesi.hapus(); Router.tampilkan(); return; }
        /* v1.5.0: sinyal putus / server sibuk bukan alasan mengeluarkan pengguna */
        $('#root').innerHTML = '<div class="login-hal"><div class="kartu" style="max-width:440px;width:100%;position:relative;z-index:1">' + kosong('cloud-off', 'Belum tersambung ke server', esc(er.message || 'Periksa koneksi internet.') + '<br>Anda tidak perlu masuk ulang.', '<button class="btn btn-emas" id="sambung-lagi">' + ik('refresh-cw') + ' Coba lagi</button>') + '</div></div>';
        $('#sambung-lagi').onclick = sambung;
      });
    };
    sambung();
  } else Router.tampilkan();
  if (Sesi.boot) setTimeout(prefetchPeran, 1500);

  // Polling ringan: badge & menu, hanya saat tab terlihat (5 menit aktif, 15 menit diam)
  var terakhirAktif = Date.now();
  ['click', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, function () { terakhirAktif = Date.now(); }, { passive: true }); });
  (function cek() {
    var jeda = Date.now() - terakhirAktif > 120000 ? 900000 : 300000;
    setTimeout(function () {
      if (Sesi.boot && document.visibilityState === 'visible') API.panggil('auth.boot', {}, { diam: true }).then(function (b) { var ubah = hashData(b.badge) !== hashData(Sesi.boot.badge); Sesi.terapkanBoot(b); if (ubah && Shell.tata === 'admin') { Shell.tata = null; Router.tampilkan({ diam: true }); } }).catch(function () { });
      cek();
    }, jeda);
  })();
  window.addEventListener('online', function () { Shell.statusJaringan(true); });
  window.addEventListener('offline', function () { Shell.statusJaringan(false); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () { });
})();
