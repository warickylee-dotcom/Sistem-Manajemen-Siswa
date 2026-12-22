/* =====================================================================
   v1.4.1 — banner dashboard yang lebih hidup (tanpa jam/tanggal ganda),
   gambar banner bisa diganti/disembunyikan, nama menu Penempatan/OJT.
   ===================================================================== */
PANDUAN_GAMBAR['Gambar banner'] = { format: 'JPG/PNG mendatar', saran: [800, 600], min: [400, 300], cetak: 'Tampil ±200 × 150 px di banner dashboard', maks: 1200 };

/** Nama menu penempatan sesuai pengaturan Istilah & Menu (bawaan: Penempatan/OJT). */
function labelMenuPenempatan() {
  var m = Sesi.boot && (Sesi.boot.menu || []).filter(function (x) { return x.id === 'penempatan'; })[0];
  return (m && m.label) || 'Penempatan/OJT';
}

var HERO_IKON = { berjalan: 'briefcase', aktif: 'user-check', siswa: 'users', penempatan: 'globe', lulus: 'graduation-cap' };
function labelHero(h) {
  if (h.id === 'berjalan') return istilah('PROGRAM') + ' berjalan';
  if (h.id === 'siswa') return 'Total ' + istilah('SISWA').toLowerCase();
  if (h.id === 'penempatan') return labelMenuPenempatan();
  return h.label || '';
}
function sapaanWaktu() {
  var j = Number(String((App.sekarang() || {}).jam || '').split(/[.:]/)[0]);
  if (!isFinite(j)) j = new Date().getHours();
  if (j >= 4 && j < 11) return [ik('sunrise', 's14'), 'Selamat pagi'];
  if (j >= 11 && j < 15) return [ik('sun', 's14'), 'Selamat siang'];
  if (j >= 15 && j < 18) return [ik('sunset', 's14'), 'Selamat sore'];
  return [ik('moon', 's14'), 'Selamat malam'];
}
/** HTML banner dashboard. d = hasil dash.data (hero & gambar dari server v1.4.1; tetap tampil dengan server lama). */
function heroDashboard(d) {
  var me = Sesi.boot.me, sapa = sapaanWaktu(), bisaGanti = Sesi.boleh('pengaturan.ubah');
  var pendaftar = ((d.grafik && d.grafik.pendaftar) || []).map(function (x) { return x.nilai; });
  var ubin = d.hero && d.hero.length ? d.hero : [{ id: 'berjalan', label: 'Program berjalan', nilai: d.berjalan, link: 'program' }];
  var gbr = d.gambar !== undefined ? d.gambar : (App.set('DASH_GAMBAR') || '');
  var gambar = gbr === 'sembunyi' ? (bisaGanti ? '<button type="button" class="hero-atur" id="hero-ganti" title="Atur gambar banner" aria-label="Atur gambar banner">' + ik('image-plus', 's16') + '</button>' : '')
    : '<figure class="hero-gambar">' + (gbr ? '<img alt="Gambar banner" data-berkas="' + esc(gbr) + '">' : '<img alt="" src="assets/dashboard.webp">') +
      (bisaGanti ? '<button type="button" class="hero-ganti" id="hero-ganti">' + ik('camera', 's14') + ' Ganti gambar</button>' : '') + '</figure>';
  return '<section class="hero hero-v141"><div class="hero-hias" aria-hidden="true"><i></i><i></i><i></i></div>' +
    '<div class="hero-atas"><div class="hero-isi"><span class="hero-sapa">' + sapa[0] + ' ' + esc(sapa[1]) + '</span>' +
      '<h1>Selamat datang kembali, ' + esc(String(me.nama || '').split(' ')[0]) + '!</h1><p>Pantau pelatihan, peserta, dan penempatan hari ini.</p>' +
      (Sesi.boleh('program.kelola') ? '<a class="btn btn-putih" href="#/program?baru=1">Tambah ' + esc(istilah('PROGRAM')) + ' ' + ik('arrow-right', 's16') + '</a>' : '') + '</div>' + gambar + '</div>' +
    '<div class="hero-ubin-grid n' + ubin.length + '">' + ubin.map(function (h, i) {
      var ekor = i === 0 && pendaftar.length > 1 ? '<span class="hu-garis" title="Pendaftar per bulan">' + sparkline(pendaftar) + '</span>'
        : h.tren ? '<span class="hu-tren ' + (h.tren > 0 ? 'naik' : 'turun') + '" title="Dibanding bulan lalu">' + (h.tren > 0 ? '↑' : '↓') + Math.abs(h.tren) + '%</span>' : '';
      return '<a class="hero-ubin" href="#/' + esc(h.link || 'dashboard') + '"><span class="hu-ikon">' + ik(HERO_IKON[h.id] || 'briefcase', 's18') + '</span><span class="hu-teks"><span class="hu-lbl">' + esc(labelHero(h)).replace(/\//g, '/<wbr>') + '</span><span class="hu-baris"><b class="hu-nilai">' + fAngka(h.nilai) + '</b>' + ekor + '</span></span></a>';
    }).join('') + '</div></section>';
}
function pasangHero(ctx, d) {
  var b = $('#hero-ganti', ctx.el); if (!b) return;
  b.onclick = function () { aturGambarDash(ctx, d.gambar !== undefined ? d.gambar : (App.set('DASH_GAMBAR') || '')); };
}
/** Ganti / kembalikan / sembunyikan gambar di ujung kanan banner (admin dengan izin ubah pengaturan). */
function aturGambarDash(ctx, gbr) {
  var tersembunyi = gbr === 'sembunyi';
  var m = Modal.buka({ judul: 'Gambar banner dashboard', isi: '<p class="redup kecil" style="margin-top:0">Gambar tampil di ujung kanan banner dashboard untuk semua pengguna. Pakai foto mendatar, mis. kegiatan pelatihan atau gedung kantor.</p>' +
      kotakUnggah('dg', 'Gambar banner', 'image/png,image/jpeg,image/webp', 'Pilih gambar baru') +
      '<div class="baris bungkus mt16" style="gap:8px">' + (gbr && !tersembunyi ? '<button type="button" class="btn btn-garis kecil" data-dg="bawaan">' + ik('rotate-ccw', 's14') + ' Pakai gambar bawaan</button>' : '') +
      (tersembunyi ? '<button type="button" class="btn btn-garis kecil" data-dg="bawaan">' + ik('image', 's14') + ' Tampilkan gambar bawaan</button>' : '<button type="button" class="btn btn-garis kecil" data-dg="sembunyi">' + ik('eye-off', 's14') + ' Sembunyikan gambar</button>') + '</div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="dg-ok">Simpan gambar</button>' });
  pasangUnggah(m.el);
  var kirim = function (p, btn, pesan) {
    sibuk(btn, function () {
      return T('dash.gambar', p).then(function () {
        m.tutup(); Toast.sukses(pesan);
        return Sesi.muatBoot ? Sesi.muatBoot().catch(function () { }) : null;
      }).then(function () { ctx.segarkan(); }, tampilGalat);
    });
  };
  $('#dg-ok', m.el).onclick = function () { var v = nilaiUnggah(m.el, 'dg'); if (!v) { Toast.galat('Pilih gambar dulu.'); return; } kirim({ mode: 'unggah', data: v }, this, 'Gambar banner diganti.'); };
  m.el.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dg]'); if (!b) return;
    var mode = b.getAttribute('data-dg');
    kirim({ mode: mode }, b, mode === 'sembunyi' ? 'Gambar banner disembunyikan.' : 'Kembali memakai gambar bawaan.');
  });
}
