/* =====================================================================
 * demo.js — v1.7.0: halaman akun demo (demo.html).
 * Backend yang sama dengan server asli dijalankan di peramban (demo/server.js) dengan data contoh.
 * Alamat server asli tidak pernah dipanggil, dan penyimpanan akun asli di peramban ini tidak tersentuh.
 * =================================================================== */
'use strict';
(function () {
  var $ = function (i) { return document.getElementById(i); }, kerja = null, no = 0, tunggu = {}, akun = [], f = $('app'), kini = null;
  var DemoInduk = window.DemoInduk = {
    kotak: { l: {}, s: {} }, titik: { latitude: -6.23835, longitude: 106.97565 },
    /** Dipanggil aplikasi di dalam bingkai, menggantikan permintaan ke server */
    kirim: function (req) { return new Promise(function (ok) { var id = ++no; tunggu[id] = ok; kerja.postMessage({ id: id, body: JSON.stringify(req) }); }); }
  };
  function mulai(ulang) {
    if (kerja) kerja.terminate(); $('lapis').hidden = false; $('isi').innerHTML = '<div class="muat">Menyiapkan data contoh…</div>'; f.removeAttribute('src');
    try { kerja = new Worker('demo/server.js?v=1.7.0'); } catch (e) { return gagal('Peramban ini tidak mendukung akun demo.'); }
    kerja.onerror = function () { gagal('Berkas demo/server.js belum terunggah atau tidak bisa dibuka.'); };
    kerja.onmessage = function (e) {
      var m = e.data; if (m.jenis === 'siap') { akun = m.akun; if (/^#\/(daftar|tes|verifikasi)\//.test(location.hash) && !kini) { f.src = 'index.html?demo=1' + location.hash; $('lapis').hidden = true; return; } return tampil(); } if (m.jenis === 'gagal') return gagal(m.pesan);
      var t = tunggu[m.id]; delete tunggu[m.id]; if (t) t(m.r);
    };
    kerja.postMessage({ jenis: 'siap', ulang: !!ulang });
  }
  function gagal(p) { $('isi').innerHTML = '<p></p><div class="akun"><button type="button">Coba lagi</button></div>'; $('isi').firstChild.textContent = 'Demo belum bisa dibuka: ' + p; $('isi').querySelector('button').onclick = function () { mulai(true); }; }
  function tampil() {
    $('lapis').hidden = false; $('isi').innerHTML = '<div class="akun"></div>'; var w = $('isi').firstChild;
    akun.forEach(function (a) {
      var b = document.createElement('button'), i = document.createElement('i'), d = document.createElement('div'), n = document.createElement('b'), k = document.createElement('small'), c = document.createElement('code');
      b.type = 'button'; i.textContent = a.nama.split(' ').map(function (x) { return x[0]; }).join('').slice(0, 2).toUpperCase(); n.textContent = a.nama; k.textContent = a.ket; c.textContent = a.u ? a.u + ' / ' + a.p : 'nama + tanggal lahir'; d.appendChild(n); d.appendChild(k); b.appendChild(i); b.appendChild(d); b.appendChild(c);
      b.onclick = function () { masuk(a, b); }; w.appendChild(b);
    });
    if (kini) { var x = document.createElement('button'); x.type = 'button'; x.textContent = 'Kembali ke ' + kini.nama; x.onclick = function () { $('lapis').hidden = true; }; w.appendChild(x); }
  }
  function masuk(a, b) {
    b.disabled = true;
    DemoInduk.kirim(a.u ? { action: 'auth.login', payload: { username: a.u, password: a.p } } : { action: 'auth.masukSiswa', payload: { nama: a.n, tanggal_lahir: a.t } }).then(function (r) {
      if (!r.ok) { b.disabled = false; return gagal(r.error.message); }
      kini = a; DemoInduk.kotak.l = { smsp_token: r.data.token, smsp_uid: r.data.me.id, smsp_masuk: a.u ? 'akun' : 'siswa' }; DemoInduk.kotak.s = {};
      f.src = 'index.html?demo=1&t=' + Date.now() + '#/'; $('lapis').hidden = true;
    });
  }
  $('ganti').onclick = function () { if (akun.length) tampil(); };
  $('ulang').onclick = function () { if (confirm('Kembalikan semua data contoh ke keadaan awal? Perubahan yang Anda buat di demo akan hilang.')) { kini = null; mulai(true); } };
  mulai(false);
})();
