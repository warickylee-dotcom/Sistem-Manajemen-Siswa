/* =====================================================================
   v1.4.4 — Pasang aplikasi di HP (PWA: Android, iPhone/iPad, laptop) + bagikan ke admin & instruktur.
   Tombol "Pasang aplikasi" ada di halaman masuk, menu samping, dan menu akun; disembunyikan bila
   aplikasi sudah dibuka dari ikon terpasang. Tidak mengubah tampilan lain.
   ===================================================================== */
var PasangApp = (function () {
  var tunda = null;   // event beforeinstallprompt (Chrome/Edge Android & laptop) — tidak dicegah, jadi tawaran bawaan Chrome tetap muncul seperti biasa
  window.addEventListener('beforeinstallprompt', function (e) { tunda = e; });
  window.addEventListener('appinstalled', function () {
    tunda = null;
    try { Toast.sukses('Aplikasi terpasang. Buka dari ikon di layar HP / desktop.'); } catch (er) { }
    $$('[data-pasang-app]').forEach(function (x) { x.hidden = true; });
  });
  var ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua);
  var dalamApp = /FBAN|FBAV|Instagram|WhatsApp|Line\/|; wv\)|GSA\//i.test(ua);   // browser bawaan aplikasi lain (tidak bisa memasang)
  function terpasang() { try { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true; } catch (e) { return false; } }
  function alamat() { var u = String((window.App && App.set && App.set('APP_URL')) || '').trim(); return /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u.replace(/\/+$/, '') + '/' : location.origin + location.pathname; }
  function langkah(daftar) { return '<ol class="kecil" style="margin:8px 0 0;padding-left:18px;line-height:1.65">' + daftar.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; }
  function kartu(judul, ikon, isi, sorot) { return '<div class="kartu tipis" style="box-shadow:none;' + (sorot ? 'border:1.5px solid var(--c-aksen)' : 'border:1px solid var(--c-garis)') + '"><b class="baris" style="gap:8px">' + ik(ikon, 's16') + esc(judul) + (sorot ? '<span class="chip emas" style="height:22px;margin-left:auto">HP ini</span>' : '') + '</b>' + isi + '</div>'; }
  function bisaFoto() { var b = Sesi.boot; if (!b) return false; return b.me.role === 'SA' || b.me.role === 'INS' || Sesi.boleh(['absensi.lihat', 'absensi.kelola', 'absensi.kelas', 'laporan.lihat', 'laporan.unggah', 'laporan.kelas', 'siswa.tambah']); }
  function buka() {
    var url = alamat(), nama = (window.App && App.set && App.set('NAMA_APLIKASI')) || document.title;
    var kAndroid = kartu('Android (Chrome)', 'smartphone', langkah([
      'Buka alamat aplikasi di <b>Chrome</b>.',
      'Tekan <b>Pasang aplikasi</b> → <b>Pasang / Instal</b>.',
      'Bila jendela pasang tidak muncul: menu <b>⋮</b> Chrome → <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.']), android);
    var kIos = kartu('iPhone / iPad (Safari)', 'smartphone', langkah([
      'Buka alamat aplikasi di <b>Safari</b>.',
      'Tekan tombol <b>Bagikan</b> ' + ik('share', 's14') + ' (kotak dengan panah ke atas).',
      'Gulir, pilih <b>Tambahkan ke Layar Utama</b> ' + ik('square-plus', 's14') + ' → <b>Tambah</b>.']), ios);
    var qr = typeof qrSvgTepiPx === 'function' ? qrSvgTepiPx(url, 132) : qrSvg(url, 132);
    var teksWa = 'Pasang aplikasi ' + nama + ' di HP: buka ' + url + ' lalu tekan "Pasang aplikasi" (Android: Chrome, iPhone: Safari → Bagikan → Tambahkan ke Layar Utama).';
    var isi = '<div data-tanpa-kapital class="kolom" style="gap:14px">' +
      (terpasang() ? '<div class="pita-sukses">' + ik('circle-check', 's16') + '<span>Aplikasi sudah terpasang dan sedang dibuka dari ikonnya di perangkat ini.</span></div>' : '') +
      (dalamApp ? '<div class="pita-peringatan">' + ik('triangle-alert', 's16') + '<span>Halaman ini dibuka di dalam aplikasi lain (mis. WhatsApp). Tekan <b>⋮</b> lalu <b>Buka di Chrome</b> (iPhone: <b>Buka di Safari</b>), kemudian tekan <b>Pasang aplikasi</b> lagi.</span></div>' : '') +
      (tunda && !terpasang() ? '<div class="kartu tipis" style="box-shadow:none;background:var(--c-halus)"><div class="baris antara bungkus" style="gap:12px"><div><b>Siap dipasang di perangkat ini</b><div class="redup kecil">Gratis, tanpa Play Store. Ikon muncul di layar, terbuka layar penuh, pembaruan otomatis.</div></div><button class="btn btn-emas" id="pa-pasang">' + ik('download', 's16') + ' Pasang sekarang</button></div></div>' : '') +
      '<div class="grid g2" style="gap:12px">' + (ios ? kIos + kAndroid : kAndroid + kIos) + '</div>' +
      (!android && !ios ? '<p class="redup kecil" style="margin:0">' + ik('monitor-down', 's14') + ' Di laptop (Chrome/Edge): tekan ikon pasang di ujung kanan kolom alamat → <b>Pasang</b>. Untuk HP, pindai QR di bawah dengan kamera HP.</p>' : '') +
      '<div class="kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis)"><div class="baris bungkus" style="gap:16px;align-items:center"><div style="flex:none;background:#fff;padding:4px;border-radius:10px;line-height:0" aria-label="QR alamat aplikasi">' + qr + '</div>' +
        '<div class="tumbuh" style="min-width:200px"><b>Buka di HP lain</b><div class="redup kecil">Pindai QR ini dengan kamera HP, atau kirim tautannya ke admin & instruktur.</div>' +
        '<code class="kecil" style="display:block;margin:8px 0;word-break:break-all">' + esc(url) + '</code>' +
        '<div class="baris bungkus" style="gap:8px"><button class="btn btn-garis kecil" id="pa-salin">' + ik('copy', 's16') + ' Salin tautan</button><a class="btn btn-garis kecil" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(teksWa) + '">' + ik('message-circle', 's16') + ' Kirim lewat WhatsApp</a></div></div></div></div>' +
      (Sesi.boot && Sesi.boleh('pengaturan.ubah') ? '<div class="kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis)"><b class="baris" style="gap:8px">' + ik('images', 's16') + ' Agar admin & instruktur bisa memasukkan foto dari HP</b>' + langkah([
          'Pengaturan → <b>Kebijakan</b> → nyalakan <b>Instruktur: isi absensi kelas</b> dan <b>Instruktur: unggah foto kegiatan</b> → Simpan (sekali saja).',
          'Buatkan akun instruktur: menu <b>Instruktur</b> → buka datanya → centang <b>Buatkan akun login</b>, dan pilih instruktur itu di <b>Program</b>.',
          'Admin & instruktur memasang aplikasi ini di HP, masuk, lalu mengizinkan <b>Kamera</b> dan <b>Lokasi</b>.']) +
        '<div class="baris bungkus mt8" style="gap:8px"><a class="btn btn-garis kecil" href="#/pengaturan?tab=kebijakan" data-tutup>' + ik('settings-2', 's16') + ' Buka Kebijakan</a><a class="btn btn-garis kecil" href="#/panduan?h=foto-hp" data-tutup>' + ik('book-open', 's16') + ' Panduan foto dari HP</a></div></div>'
        : Sesi.boot && bisaFoto() ? '<a class="btn btn-garis kecil" style="align-self:flex-start" href="#/panduan?h=foto-hp" data-tutup>' + ik('book-open', 's16') + ' Panduan memasukkan foto dari HP</a>' : '') +
      '</div>';
    var m = Modal.buka({ judul: 'Pasang aplikasi di HP', lebar: 'lebar', isi: isi, kaki: '<button class="btn btn-emas" data-tutup>Tutup</button>' });
    var bp = $('#pa-pasang', m.el);
    if (bp) bp.onclick = function () {
      var ev = tunda; if (!ev) return;
      ev.prompt();
      (ev.userChoice || Promise.resolve({})).then(function (h) { if (h && h.outcome === 'accepted') { tunda = null; m.tutup(); } });
    };
    $('#pa-salin', m.el).onclick = function () {
      var b = this, ok = function () { b.innerHTML = ik('check', 's16') + ' Tersalin'; setTimeout(function () { b.innerHTML = ik('copy', 's16') + ' Salin tautan'; }, 1600); };
      try { navigator.clipboard.writeText(url).then(ok, function () { prompt('Salin tautan ini:', url); }); } catch (e) { prompt('Salin tautan ini:', url); }
    };
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pasang-app]'); if (b) { e.preventDefault(); buka(); } });
  return { buka: buka, terpasang: terpasang, siap: function () { return !!tunda; }, alamat: alamat };
})();
function tombolPasangApp() { return typeof PasangApp !== 'undefined' && !PasangApp.terpasang(); }
