/* =========================================================
   hal-portal.js — Beranda siswa/calon, Absen Digital (selfie + lokasi), Pelatihan Saya,
   Profil & CV (editor + pratinjau langsung), Tagihan Saya, Kelas Saya (instruktur), Panduan.
   ========================================================= */
'use strict';

/* ================= BERANDA SISWA ================= */
Router.daftar('beranda', {
  judul: 'Beranda', sub: function () { return 'Portal ' + istilah('SISWA') + ' · ' + App.set('NAMA_PERUSAHAAN'); }, izin: 'beranda.diri', kerangka: 'dashboard',
  muat: function () { return [['portal.beranda', {}]]; },
  render: function (ctx) {
    return Q('portal.beranda', {}).then(function (d) {
      if (ctx.basi()) return;
      Shell.judul('Beranda ' + istilah('SISWA'), 'Portal Peserta · ' + App.set('NAMA_PERUSAHAAN'));
      var p = d.program, n = App.sekarang(), wa = d.wa_admin, calon = Sesi.boot.me.role === 'CAL';
      var aksi = [['camera', 'navy', 'Absen Hari Ini', 'Selfie & lokasi GPS', '#/absen', 'Absen Masuk', 'btn-navy', 'absen.diri'], ['award', 'hijau', 'Sertifikat Saya', d.sertifikat + ' sertifikat terbit', '#/pelatihan-saya', 'Lihat', 'btn-garis', 'pelatihan.diri'],
        ['file-user', 'slate', 'Buat CV', d.cv.terbuka ? 'Template siap pakai' : 'Terkunci', '#/profil-saya?tab=cv', 'Buka Editor', 'btn-garis', 'profil.diri'], ['receipt', 'emas', 'Tagihan Saya', d.jumlah_tagihan ? d.jumlah_tagihan + ' belum lunas' : 'Tidak ada tunggakan', '#/tagihan-saya', 'Lihat', 'btn-emas', 'tagihan.diri']].filter(function (a) { return Sesi.boleh(a[7]); });
      var umum = StudioUi.pengumuman(d.pengumuman), pg = umum.length ? umum : [{ judul: 'Selamat datang', isi: 'Lengkapi profil dan absensi setiap hari agar data pelatihan Anda rapi.' }];
      ctx.el.innerHTML = '<div class="grid tata-dash" style="grid-template-columns:minmax(0,1fr) 300px;align-items:start"><div class="kolom jarak-24">' +
        '<section class="hero"><div class="tumbuh" style="z-index:1"><h1>Selamat datang kembali, ' + esc(String(d.orang.nama || Sesi.boot.me.nama).split(' ')[0]) + '!</h1><p>' + (p ? esc(p.nama) + (p.status === 'Berjalan' ? ' · Hari ke-' + p.hari_ke + ' dari ' + p.jumlah_hari : ' · Mulai ' + fTgl(p.mulai)) : calon ? 'Pantau status pendaftaran dan lengkapi profil Anda.' : 'Belum ada pelatihan berjalan.') + '</p>' + (p && p.status === 'Berjalan' && Sesi.boleh('absen.diri') ? '<a class="btn btn-putih" href="#/absen">Absen Sekarang ' + ik('arrow-right', 's16') + '</a>' : '<a class="btn btn-putih" href="#/profil-saya">Lengkapi Profil ' + ik('arrow-right', 's16') + '</a>') + '</div>' +
          '<div class="kaca-kolom"><div class="kaca"><small class="baris" style="gap:6px">' + ik('clock', 's14') + ' Waktu lokal</small><b id="jam-hero">' + n.jam + ' ' + n.zona + '</b><span class="sub">' + fTgl(n.ymd, 'hari') + '</span></div>' + (d.kehadiran !== null ? '<div class="kaca baris antara"><div><div class="sub">Kehadiran</div><b>' + d.kehadiran + '%</b></div>' + sparkline([60, 75, 70, 85, 80, d.kehadiran]) + '</div>' : '') + '</div>' +
          '<div class="ilustrasi"><img alt="" src="assets/siswa.webp"></div></section>' +
        (aksi.length ? '<div class="grid g4 aksi-grid" data-blok="aksi" style="gap:16px">' + aksi.map(function (a) { return '<a class="kartu tipis aksi-cepat klik" data-aksi="' + a[4].slice(2).split('?')[0] + '" href="' + a[4] + '" style="color:inherit;text-decoration:none"><span class="ubin-ikon ' + a[1] + '">' + ik(a[0]) + '</span><div><h4>' + a[2] + '</h4><div class="redup kecil">' + esc(a[3]) + '</div></div><span class="btn ' + a[6] + ' blok">' + a[5] + '</span></a>'; }).join('') + '</div>' : '') +
        '<div class="grid g2">' +
          (p ? '<section class="kartu" data-blok="pelatihan"><div class="kartu-judul"><h3 data-judul>Pelatihan Berjalan</h3>' + pill(p.status_daftar === 'Diterima' ? 'Aktif' : p.status_daftar) + '</div><div class="redup kecil">' + esc(p.nama) + ' (' + (p.jp || '–') + ' JP)</div><div class="baris antara mt16 kecil"><span class="redup">Progres hari</span><b>' + p.hari_ke + ' / ' + p.jumlah_hari + ' hari (' + Math.round(p.hari_ke * 100 / (p.jumlah_hari || 1)) + '%)</b></div><div class="progres mt8"><i style="width:' + Math.round(p.hari_ke * 100 / (p.jumlah_hari || 1)) + '%"></i></div><div class="redup kecil mt16">' + ik('map-pin', 's14') + ' ' + esc(p.lokasi || '–') + '</div></section>' : '<section class="kartu" data-blok="pelatihan"><h3 class="mb16">Status Pendaftaran</h3>' + (d.pendaftaran.length ? d.pendaftaran.map(function (x) { return '<div class="jadwal-baris"><b class="tumbuh kecil">' + esc(x.program) + '</b>' + pill(x.status) + '</div>'; }).join('') : '<p class="redup">Belum ada pendaftaran.</p>') + '</section>') +
          (d.instruktur ? '<section class="kartu" data-blok="instruktur"><div class="kartu-judul"><h3 data-judul>' + esc(istilah('INSTRUKTUR')) + '</h3>' + (d.instruktur.umur ? '<span class="redup kecil">Umur ' + d.instruktur.umur + ' th</span>' : '') + '</div><div class="baris">' + avatarBesar(d.instruktur.nama, d.instruktur.foto, 52) + '<div><b>' + esc(d.instruktur.nama) + '</b><div class="redup kecil">' + esc(d.instruktur.bidang || '') + ' · ' + esc(d.instruktur.jenis_kelamin || '') + '</div></div></div><div class="baris bungkus mt16">' + d.instruktur.sertifikasi.map(function (s, i) { return '<span class="chip ' + (i ? '' : 'emas') + '">' + esc(s) + '</span>'; }).join('') + '</div></section>' : '<section class="kartu" data-blok="instruktur"><h3 class="mb16">Kelengkapan profil</h3><div class="progres"><i style="width:' + d.kelengkapan + '%"></i></div><p class="redup kecil mt8">' + d.kelengkapan + '% lengkap</p></section>') + '</div>' +
        '<div class="grid g2">' + (p ? '<section class="kartu" data-blok="teman"><div class="kartu-judul"><h3 data-judul>Teman Sekelas</h3><span class="redup kecil">' + (d.teman.length + 1) + ' peserta</span></div><div class="grid g2 kecil" style="gap:8px 16px">' + d.teman.slice(0, 10).map(function (t, i) { return '<span class="redup">' + (i + 1) + '. ' + esc(t) + '</span>'; }).join('') + '</div></section>' : '') +
          (d.tagihan ? '<section class="kartu" data-blok="tagihan"><div class="kartu-judul"><h3 data-judul>Tagihan</h3>' + pill(d.tagihan.status) + '</div><div class="redup kecil">' + esc(d.tagihan.nomor) + ' · ' + esc(d.tagihan.nama_pelatihan || '') + '</div><div class="baris antara mt16"><b style="font:700 24px var(--f-judul)">' + fRp(d.tagihan.sisa) + '</b><a class="tautan-kecil" href="#/tagihan-saya">Lihat Detail →</a></div><div class="redup kecil">Jatuh tempo ' + fTgl(d.tagihan.jatuh_tempo) + '</div></section>' : '') + '</div>' +
        (d.riwayat.length ? '<section class="kartu" data-blok="riwayat"><h3 class="mb16" data-judul>Pelatihan yang Pernah Diikuti</h3>' + d.riwayat.map(function (r) { return '<div class="baris antara" style="padding:10px 0;border-top:1px dashed var(--c-garis)"><div><b>' + esc(r.nama) + '</b><div class="redup kecil">' + fTgl(r.mulai, 'pendek') + ' – ' + fTgl(r.selesai, 'pendek') + ' · ' + (r.jp || '–') + ' JP</div></div>' + pill(r.status) + '</div>'; }).join('') + '</section>' : '') +
        '</div><div class="kolom jarak-24">' +
        '<section class="kartu" data-blok="profil"><div class="baris">' + avatarBesar(d.orang.nama, d.orang.foto, 60) + '<div><b>' + esc(d.orang.nama) + '</b><div class="redup kecil">ID: ' + esc(d.orang.id) + '</div><div class="emas kecil">' + esc(d.orang.judul_profesi || (p ? p.nama : '')) + '</div></div></div><div class="baris antara mt16 kecil"><span class="redup">Kelengkapan profil</span><b>' + d.kelengkapan + '%</b></div><div class="progres mt8"><i style="width:' + d.kelengkapan + '%"></i></div></section>' +
        (d.jadwal.length ? '<section class="kartu" data-blok="jadwal"><div class="kartu-judul"><h3 data-judul>Jadwal</h3><a class="tautan-kecil" href="#/pelatihan-saya">Lihat semua</a></div>' + d.jadwal.map(function (j) { var t = keTgl(j.tanggal); return '<div class="jadwal-baris"><div class="blok-tgl"><b>' + t.getDate() + '</b><small>' + BULAN[t.getMonth()].slice(0, 3).toUpperCase() + '</small></div><div class="tumbuh potong"><b class="kecil potong" style="display:block">' + esc(j.judul) + '</b><span class="redup kecil">' + HARI[t.getDay()] + '</span></div>' + pill(j.status) + '</div>'; }).join('') + '</section>' : '') +
        '<section class="kartu" data-blok="pengumuman"><h3 class="mb16" data-judul>Pengumuman</h3><div id="pg-isi"></div><div class="titik-geser" id="pg-titik">' + pg.map(function (x, i) { return '<i data-i="' + i + '" class="' + (i ? '' : 'aktif') + '"></i>'; }).join('') + '</div></section></div></div>' +
        (wa ? '<a class="fab" target="_blank" rel="noopener" href="' + waLink(wa, 'Halo admin, saya ' + (d.orang.nama || '') + (p ? ' peserta ' + p.nama : '') + '.') + '">' + ik('message-circle') + ' Hubungi Admin</a>' : '');
      var tampil = function (i) { $('#pg-isi', ctx.el).innerHTML = '<div class="pengumuman"><b class="kecil">' + esc(pg[i].judul) + '</b><p class="kecil" style="margin:6px 0 0">' + esc(pg[i].isi) + '</p></div>'; $$('#pg-titik i', ctx.el).forEach(function (t, j) { t.classList.toggle('aktif', i === j); }); };
      tampil(0); StudioUi.beranda(ctx.el, d); var pt = $('#pg-titik', ctx.el); if (pt) pt.onclick = function (e) { var t = e.target.closest('[data-i]'); if (t) tampil(+t.getAttribute('data-i')); };
    });
  }
});

/* ================= ABSEN DIGITAL ================= */
Router.daftar('absen', {
  judul: 'Absen Digital', sub: 'Selfie, jam server, dan lokasi', izin: 'absen.diri', tanpaSegarDiam: true, muat: function () { return [['absen.status', {}]]; },
  render: function (ctx) {
    return Q('absen.status', {}, { ttl: 0 }).then(function (d) {
      if (ctx.basi()) return;
      if (!d.length) { ctx.el.innerHTML = '<div class="kartu">' + kosong('calendar-off', 'Tidak ada jadwal absen digital hari ini', 'Absen hanya tersedia pada hari pelatihan untuk program dengan absensi digital.') + '</div>'; return; }
      var st = ctx.st; st.p = st.p && d.some(function (x) { return x.id === st.p; }) ? st.p : d[0].id;
      var P = d.filter(function (x) { return x.id === st.p; })[0], lok = null, foto = null, stream = null, pantau = null;
      ctx.el.innerHTML = (d.length > 1 ? '<div class="segmen mb16">' + d.map(function (x) { return '<button data-p="' + x.id + '" class="' + (x.id === st.p ? 'aktif' : '') + '">' + esc(x.nama) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="kamera" id="kam"><video id="vid" playsinline autoplay muted></video><div class="oval"></div><div id="kam-pesan" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;text-align:center;padding:24px"><div>' + ik('camera', 's48') + '<p class="mt8">Menyalakan kamera…</p></div></div></div>' +
        '<div class="lembar-bawah"><div class="baris antara"><b>' + esc(P.nama) + '</b><span class="chip">Hari ke-' + P.hari_ke + '/' + P.jumlah_hari + '</span></div><div class="redup kecil">' + ik('map-pin', 's14') + ' ' + esc(P.lokasi || '') + '</div>' +
        '<div class="baris antara mt16"><span class="baris">' + ik('locate-fixed', 's16 emas') + '<span id="jarak">Mencari lokasi…</span></span><span id="radius-pil"></span></div><div class="redup kecil" id="akurasi"></div>' +
        '<div class="grid g2 mt16" style="gap:8px"><button class="btn btn-navy blok" id="b-masuk" style="height:48px"' + (P.masuk ? ' disabled' : '') + '>' + (P.masuk ? 'Masuk ' + P.masuk : ik('log-in') + ' Absen Masuk') + '</button><button class="btn btn-garis blok" id="b-pulang" style="height:48px"' + (!P.masuk || P.pulang ? ' disabled' : '') + '>' + (P.pulang ? 'Pulang ' + P.pulang : ik('log-out') + ' Absen Pulang') + '</button></div>' +
        '<p class="redup kecil mt8">Lokasi dicek saat masuk, pulang, dan selama halaman ini terbuka. Tidak ada pengenalan wajah.</p></div>';
      var vid = $('#vid', ctx.el);
      var berhenti = false, hentikan = function () { berhenti = true; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); if (pantau !== null && navigator.geolocation) navigator.geolocation.clearWatch(pantau); window.removeEventListener('hashchange', hentikan); };
      window.addEventListener('hashchange', hentikan);
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 } }, audio: false }).then(function (s) { if (berhenti || !document.contains(ctx.el)) { s.getTracks().forEach(function (t) { t.stop(); }); return; } stream = s; vid.srcObject = s; $('#kam-pesan', ctx.el).style.display = 'none'; }, function () { $('#kam-pesan', ctx.el).innerHTML = '<div>' + ik('camera-off', 's48') + '<p class="mt8">Kamera tidak bisa dibuka. Izinkan akses kamera untuk situs ini, lalu muat ulang halaman.</p></div>'; });
      else $('#kam-pesan', ctx.el).innerHTML = '<p>Perangkat tidak mendukung kamera di peramban.</p>';
      var jarakM = function (a, b, c, d2) { var R = 6371000, r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d2 - b) * r / 2), h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return Math.round(2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))); };
      var perbaruiLokasi = function (pos) {
        lok = pos.coords;
        if (P.lintang === '' || P.lintang === undefined) { $('#jarak', ctx.el).textContent = 'Titik pelatihan belum diatur admin'; $('#radius-pil', ctx.el).innerHTML = ''; }
        else { var j = jarakM(lok.latitude, lok.longitude, Number(P.lintang), Number(P.bujur)), dalam = j <= P.radius_m; $('#jarak', ctx.el).textContent = 'Jarak ke titik: ' + fAngka(j) + ' m'; $('#radius-pil', ctx.el).innerHTML = '<span class="pl ' + (dalam ? 'hijau' : 'merah') + '">' + (dalam ? 'Di dalam radius (' + P.radius_m + ' m)' : 'Di luar radius') + '</span>'; }
        $('#akurasi', ctx.el).textContent = 'Akurasi GPS ± ' + Math.round(lok.accuracy) + ' m' + (lok.accuracy > 100 ? ' — sinyal lemah, coba di dekat jendela' : '');
      };
      if (navigator.geolocation) pantau = navigator.geolocation.watchPosition(perbaruiLokasi, function (e) { $('#jarak', ctx.el).textContent = e.code === 1 ? 'Izin lokasi ditolak — nyalakan izin lokasi' : 'Lokasi belum didapat'; }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
      var ambilFoto = function () {
        if (!stream || !vid.videoWidth) throw new Error('Kamera belum siap.');
        var c = document.createElement('canvas'), w = Math.min(960, vid.videoWidth), h = Math.round(vid.videoHeight * w / vid.videoWidth); c.width = w; c.height = h;
        var g = c.getContext('2d'); g.translate(w, 0); g.scale(-1, 1); g.drawImage(vid, 0, 0, w, h);
        return c.toDataURL('image/jpeg', .82);
      };
      var kirim = function (jenis, btn) {
        if (!lok) return Toast.galat('Lokasi belum didapat. Pastikan izin lokasi menyala.');
        var dataFoto; try { dataFoto = ambilFoto(); } catch (e) { return Toast.galat(e.message); }
        var n = App.sekarang();
        sibuk(btn, function () {
          return capFoto(dataFoto, [Sesi.boot.me.nama + ' · ' + jenis, fTgl(n.ymd) + ' ' + n.jam + ' ' + n.zona, lok.latitude.toFixed(5) + ', ' + lok.longitude.toFixed(5) + ' (±' + Math.round(lok.accuracy) + ' m)']).then(function (cap) {
            return T('absen.kirim', { id_program: P.id, jenis_cek: jenis, lintang: lok.latitude, bujur: lok.longitude, akurasi: lok.accuracy, foto: cap }, { batasMs: 90000 }).then(function (r) {
              hentikan();
              ctx.el.innerHTML = '<div class="kartu" style="max-width:460px;margin:0 auto"><img alt="Foto absen" src="' + cap + '" style="width:100%;border-radius:16px"><div class="tengah mt16"><div class="ilust" style="width:64px;height:64px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;background:' + (r.luar_radius ? 'var(--t-kuning);color:var(--c-kuning)' : 'var(--t-hijau);color:var(--c-hijau)') + '">' + ik(r.luar_radius ? 'triangle-alert' : 'circle-check', 's32') + '</div><h3 class="mt8">Absen ' + jenis.toLowerCase() + ' tercatat pukul ' + r.waktu + '</h3><p class="redup">' + (r.luar_radius ? 'Anda berada ' + r.jarak + ' m dari titik (di luar radius ' + r.radius + ' m). Absen tetap tersimpan dan akan diperiksa admin.' : 'Jarak ' + r.jarak + ' m dari titik pelatihan.') + '</p><a class="btn btn-emas mt8" href="#/beranda">Ke Beranda</a></div></div>';
              Toast.sukses('Absen ' + jenis.toLowerCase() + ' berhasil.');
            });
          }).catch(tampilGalat);
        });
      };
      $('#b-masuk', ctx.el).onclick = function () { kirim('Masuk', this); };
      $('#b-pulang', ctx.el).onclick = function () { kirim('Pulang', this); };
      ctx.el.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) { st.p = b.getAttribute('data-p'); hentikan(); ctx.segarkan(); } });
    });
  }
});

/* ================= PELATIHAN SAYA ================= */
Router.daftar('pelatihan-saya', {
  judul: 'Pelatihan Saya', sub: 'Riwayat, kehadiran, dan sertifikat', izin: 'pelatihan.diri', muat: function () { return [['pelatihan.saya', {}]]; },
  render: function (ctx) {
    return Q('pelatihan.saya', {}).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = d.length ? '<div class="baris mb16" style="justify-content:flex-end">' + Tampil.tombol('pelatihan-saya', 'detail') + '</div><div class="kolom jarak-16 tw"' + Tampil.atribut('pelatihan-saya') + '>' + d.map(function (r) { var p = r.jumlah_hari ? Math.round(r.hadir * 100 / r.jumlah_hari) : 0; return '<div class="kartu"><div class="baris antara bungkus"><div><span class="chip">' + esc(r.kejuruan || '') + '</span><h3 class="mt8">' + esc(r.program) + '</h3><div class="redup kecil">' + fTgl(r.mulai) + ' – ' + fTgl(r.selesai) + ' · ' + (r.jp || '–') + ' JP · ' + esc(r.lokasi || '') + (r.instruktur ? ' · Instruktur: ' + esc(r.instruktur) : '') + '</div></div><div class="baris">' + pill(r.status) + pill(r.status_program) + '</div></div>' +
        '<div class="grid g3 mt16" style="gap:12px"><div class="stat" style="cursor:default"><div class="lbl" style="min-height:0">Kehadiran</div><div class="nilai" style="font-size:20px">' + r.hadir + '/' + r.jumlah_hari + '</div><div class="progres mt8"><i style="width:' + p + '%"></i></div></div><div class="stat" style="cursor:default"><div class="lbl" style="min-height:0">Uji kompetensi</div><div class="nilai" style="font-size:16px">' + esc(r.uji_hasil || '–') + '</div><div class="redup kecil">' + esc(r.uji_skema || '') + '</div></div>' +
        '<div class="stat" style="cursor:default"><div class="lbl" style="min-height:0">Sertifikat</div>' + (r.sertifikat ? '<div class="nilai" style="font-size:14px">' + esc(r.sertifikat.nomor) + '</div><button class="aksi-pil mt8" data-srt="' + r.sertifikat.id_pendaftaran + '">' + ik('download', 's14') + ' Unduh</button>' : '<div class="redup kecil mt8">Terbit setelah lulus</div>') + '</div></div></div>'; }).join('') + '</div>' : '<div class="kartu">' + kosong('book-open', 'Belum ada pelatihan', 'Pelatihan yang Anda ikuti akan tampil di sini.') + '</div>';
      ctx.el.addEventListener('click', function (e) { var b = e.target.closest('[data-srt]'); if (b) cetakSertifikat([b.getAttribute('data-srt')]); });
    });
  }
});

/* ================= PROFIL & CV (diri sendiri) ================= */
Router.daftar('profil-saya', {
  judul: 'Profil & CV', sub: 'Data diri dan CV otomatis', izin: 'profil.diri', tanpaSegarDiam: true, kerangka: 'form',
  muat: function () { return [['portal.profil', {}], ['master.list', {}], ['cv.data', {}]]; },
  render: function (ctx) {
    var st = ctx.st; st.tab = ctx.q.tab || st.tab || 'profil';
    return Promise.all([Q('portal.profil', {}, { paksa: true, baru: 45000 }), Q('master.list', {})]).then(function (h) {
      if (ctx.basi()) return;
      var d = h[0], M = masterPeta(h[1]), ins = d.jenis === 'Instruktur';
      ctx.el.innerHTML = '<div class="kartu"><div class="tab"><button data-tab="profil" class="' + (st.tab === 'profil' ? 'aktif' : '') + '">Profil</button><button data-tab="cv" class="' + (st.tab === 'cv' ? 'aktif' : '') + '">CV</button></div><div id="pf-isi"></div></div>';
      var el = $('#pf-isi', ctx.el);
      var gambar = function () {
        if (st.tab === 'cv') { el.innerHTML = '<div id="cv-wadah"></div>'; bukaEditorCv({ jenis: d.jenis, wadah: $('#cv-wadah', el), diri: true }); return; }
        var spec = ins ? SPEC_INS.filter(function (s) { return ['nik', 'npwp', 'status', 'jenis_tenaga'].indexOf(s.k) < 0; }) : (function () { var sp = specSiswa(M, []); return sp.biodata.filter(function (s) { return s.k !== 'nik'; }).concat(sp.alamat, sp.pendidikan, sp.cv); })();
        spec = StudioUi.specProfil(spec, ins); var atur = StudioUi.form()[ins ? 'profil_instruktur' : 'profil_siswa'], vd = Object.assign({}, d, StudioUi.jawaban(d)), U = function (k, judul, isi) { var u = StudioUi.ulang(atur, k); return u.sembunyi ? '' : '<h4 class="mt24 mb8">' + (u.judul ? esc(u.judul) : judul) + '</h4>' + isi; };   // v1.6.0
        el.innerHTML = '<div class="baris mb24">' + avatarBesar(d.nama, d.foto, 64) + '<div class="tumbuh"><h3>' + esc(d.nama) + '</h3><div class="redup kecil">NIK ' + esc(d.nik_samar || '') + ' · NIK hanya bisa diubah admin</div></div></div>' + F.render(spec, vd) +
          (ins ? U('riwayat_kerja', 'Pengalaman kerja / mengajar', ulangHtml('riwayat_kerja', d.riwayat_kerja || [], M)) : U('riwayat_kerja', 'Riwayat kerja', ulangHtml('riwayat_kerja', d.riwayat_kerja, M)) + U('kontak_darurat', 'Kontak darurat', ulangHtml('kontak_darurat', d.kontak_darurat, M))) +   /* v1.4.5: instruktur juga mengisi pengalaman kerja */
          U('cv', 'Riwayat pendidikan & profil CV', ulangHtml('cv', d.cv, M)) + '<div class="grid g2 mt16" style="gap:12px">' + kotakUnggah('foto', 'Pas foto CV', 'image/*', 'Ganti pas foto') + (ins ? kotakUnggah('ttd', 'Tanda tangan', 'image/png,image/jpeg', 'Tanda tangan (PNG transparan)') : '') + '</div>' +
          '<div class="baris mt24" style="justify-content:flex-end"><button class="btn btn-emas" id="pf-simpan">' + ik('save') + ' Simpan profil</button></div>';
        F.ikat(el, spec, vd); ikatUlang(el, M); pasangUnggah(el); Berkas.pasang(el);
        $('#pf-simpan', el).onclick = function () {
          var v = F.cekWajib(el, spec); if (!v || !CvForm.lengkap(el)) return;
          var ul = function (k) { if ($('[data-ulang="' + k + '"]', el)) v[k] = bacaUlang(el, k); };   // v1.6.0: bagian yang disembunyikan Studio tidak ikut dikirim, jadi isinya tidak terhapus
          ul('cv'); ul('riwayat_kerja'); StudioUi.pisahTambahan(v); if (!ins) ul('kontak_darurat'); else if (v.bidang !== undefined) v.bidang = String(v.bidang || '').split(',').map(function (x) { return x.trim(); }).filter(String);
          var f = nilaiUnggah(el, 'foto'); if (f) v.foto = f; var t = nilaiUnggah(el, 'ttd'); if (t) v.ttd = t;
          sibuk(this, function () { return T('portal.simpan', { data: v }).then(function () { Toast.sukses('Profil tersimpan. CV ikut diperbarui.'); ctx.segarkan(); }, function (er) { F.galat(el, er); }); });
        };
      };
      gambar();
      ctx.el.addEventListener('click', function (e) { var t = e.target.closest('[data-tab]'); if (t) { st.tab = t.getAttribute('data-tab'); $$('[data-tab]', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === t); }); gambar(); } });
    });
  }
});

/* ================= TAGIHAN SAYA ================= */
Router.daftar('tagihan-saya', {
  judul: 'Tagihan Saya', sub: 'Invoice, pembayaran, dan sisa', izin: 'tagihan.diri', muat: function () { return [['tagihan.saya', {}]]; },
  render: function (ctx) {
    return Q('tagihan.saya', {}).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = d.length ? '<div class="baris mb16" style="justify-content:flex-end">' + Tampil.tombol('tagihan-saya', 'card') + '</div><div class="grid g2 tw"' + Tampil.atribut('tagihan-saya') + '>' + d.map(function (t, i) { var p = t.total ? Math.round(t.terbayar * 100 / t.total) : 0; return '<div class="kartu"><div class="baris antara"><span class="redup kecil">' + esc(t.nomor) + '</span>' + pill(t.status) + '</div><h3 class="mt8">' + esc(t.nama_pelatihan || t.jenis) + '</h3><div style="font:700 26px/34px var(--f-judul);margin-top:8px">' + fRp(t.total) + '</div><div class="baris antara kecil mt8"><span>Terbayar ' + fRp(t.terbayar) + '</span><span class="redup">Sisa ' + fRp(t.sisa) + '</span></div><div class="progres mt8"><i style="width:' + p + '%"></i></div><div class="redup kecil mt8">Jatuh tempo ' + fTgl(t.jatuh_tempo) + '</div>' +
        (t.pembayaran.length ? '<div class="mt16">' + t.pembayaran.map(function (b) { return '<div class="baris antara kecil" style="padding:6px 0;border-top:1px dashed var(--c-garis)"><span>Pembayaran ke-' + b.pembayaran_ke + ' · ' + fTgl(b.tanggal_bayar, 'pendek') + '</span><b>' + fRp(b.jumlah) + '</b><button class="aksi-pil" data-kw="' + i + '|' + b.id + '">Kwitansi</button></div>'; }).join('') + '</div>' : '') +
        '<button class="btn btn-garis kecil mt16" data-inv="' + i + '">' + ik('download', 's16') + ' Unduh Invoice (PDF)</button></div>'; }).join('') + '</div>' : '<div class="kartu">' + kosong('receipt', 'Tidak ada tagihan', 'Tagihan yang diterbitkan untuk Anda akan tampil di sini.') + '</div>';
      ctx.el.addEventListener('click', function (e) { var a = e.target.closest('[data-inv]'); if (a) cetakInvoice(d[+a.getAttribute('data-inv')]); var k = e.target.closest('[data-kw]'); if (k) { var p = k.getAttribute('data-kw').split('|'), t = d[+p[0]]; cetakKwitansi(t, t.pembayaran.filter(function (b) { return b.id === p[1]; })[0]); } });
    });
  }
});

/* ================= KELAS SAYA (INSTRUKTUR) ================= */
Router.daftar('kelas', {
  judul: 'Kelas Saya', sub: 'Program yang sedang dan pernah dilatih', izin: 'kelas.diri', muat: function () { return [['kelas.list', {}]]; },
  render: function (ctx) {
    return Q('kelas.list', {}).then(function (d) {
      if (ctx.basi()) return;
      var st = ctx.st; st.tab = st.tab || 'berjalan';
      var jalan = d.filter(function (p) { return p.status !== 'Selesai'; }), lewat = d.filter(function (p) { return p.status === 'Selesai'; }), daftar = st.tab === 'berjalan' ? jalan : lewat;
      ctx.el.innerHTML = '<div class="segmen mb16"><button data-t="berjalan" class="' + (st.tab === 'berjalan' ? 'aktif' : '') + '">Kelas berjalan (' + jalan.length + ')</button><button data-t="lewat" class="' + (st.tab === 'lewat' ? 'aktif' : '') + '">Pernah dilatih (' + lewat.length + ')</button></div>' +
        (Sesi.boleh(['absensi.kelas', 'laporan.kelas', 'absen.diri']) ? '<div class="baris bungkus mb16">' + (Sesi.boleh('absen.diri') ? '<a class="btn btn-navy kecil" href="#/absen">' + ik('camera', 's16') + ' Absen diri</a>' : '') + (Sesi.boleh('absensi.kelas') ? '<a class="btn btn-garis kecil" href="#/absensi">' + ik('calendar-check', 's16') + ' Isi absensi kelas</a>' : '') + (Sesi.boleh('laporan.kelas') ? '<a class="btn btn-garis kecil" href="#/laporan">' + ik('images', 's16') + ' Unggah foto kegiatan</a>' : '') + '</div>' : '') +
        (daftar.length ? daftar.map(function (p) { return '<div class="kartu mb16"><div class="baris antara bungkus"><div><h3>' + esc(p.nama) + '</h3><div class="redup kecil">' + fTgl(p.mulai, 'pendek') + ' – ' + fTgl(p.selesai, 'pendek') + ' · ' + esc(p.lokasi || '') + ' · ' + p.siswa.length + ' siswa</div></div>' + pill(p.status) + '</div><div class="mt16">' +
          tabel({ baris: p.siswa, per: 200, tanpaKaki: true, mode: 'kelas', kelasBaris: function (s) { return s.disabilitas === 'Ya' ? 'sorot-disabilitas' : ''; }, kolom: [{ label: 'Nama', render: function (s) { return '<div class="baris">' + avatar(s.nama, s.foto) + '<div><span class="utama">' + namaKlik(s.nama, s.id) + '</span>' + (s.disabilitas === 'Ya' ? '<span class="sub"><span class="chip emas" style="height:22px">Kebutuhan khusus: ' + esc(s.jenis_disabilitas || '') + '</span></span>' : '') + '</div></div>'; } },
            { label: 'L/P · Umur', render: function (s) { return (s.jenis_kelamin === 'Perempuan' ? 'P' : 'L') + ' · ' + s.umur + ' th'; } }, { label: 'Pendidikan', k: 'pendidikan' }, { label: 'Catatan', render: function (s) { return tombolCatatan(s, p.id) + (s.disabilitas === 'Ya' && s.catatan_disabilitas ? '<span class="sub">' + esc(s.catatan_disabilitas) + '</span>' : ''); } }, { label: 'Status', render: function (s) { return pill(s.status); } }] }) + '</div></div>'; }).join('') : '<div class="kartu">' + kosong('presentation', 'Belum ada kelas', '') + '</div>');
      ctx.el.addEventListener('click', function (e) {
        var c = e.target.closest('[data-ct]');   // v1.7.0: catatan penanganan & penilaian per siswa
        if (c) { var id = c.getAttribute('data-ct'), idp = c.getAttribute('data-ctp'), sw = (d.filter(function (p) { return p.id === idp; })[0] || { siswa: [] }).siswa.filter(function (s) { return s.id === id; })[0]; if (sw) bukaCatatan({ id: sw.id, nama: sw.nama, jenis: c.getAttribute('data-ctj') }, idp, function () { ctx.segarkan(); }); return; }
        var t = e.target.closest('[data-t]'); if (t) { st.tab = t.getAttribute('data-t'); ctx.segarkan(); }
      });
    });
  }
});

/* ================= PANDUAN (disaring sesuai izin) ================= */
Router.daftar('panduan', {
  judul: 'Panduan Pemakaian', sub: 'Sesuai peran dan izin Anda', izin: 'panduan.lihat', muat: function () { return [['panduan.list', {}]]; },
  render: function (ctx) {
    var st = ctx.st;
    return Q('panduan.list', {}).then(function (d) {
      if (ctx.basi()) return;
      if (ctx.q.h && d.some(function (x) { return x.fitur === ctx.q.h; })) st.f = ctx.q.h;   // v1.3.0: dibuka dari tombol ? di halaman lain
      st.f = st.f && d.some(function (x) { return x.fitur === st.f; }) ? st.f : (d[0] || {}).fitur;
      var q = st.q || '';
      ctx.el.innerHTML = '<div class="grid tata-dash" style="grid-template-columns:280px minmax(0,1fr);align-items:start"><div class="kartu tipis" style="position:sticky;top:16px"><input class="inp kecil mb8" id="pq" placeholder="Cari panduan" value="' + esc(q) + '"><div class="kolom" style="gap:2px" id="pd-toc"></div></div><div class="kartu" id="pd-isi"></div></div>';
      var toc = function () { var qq = q.toLowerCase(); $('#pd-toc', ctx.el).innerHTML = d.filter(function (x) { return !qq || (x.judul + ' ' + x.isi).toLowerCase().indexOf(qq) > -1; }).map(function (x) { return '<button class="btn btn-hantu kecil" data-f="' + x.fitur + '" style="justify-content:flex-start;height:auto;padding:8px 12px;white-space:normal;text-align:left;' + (x.fitur === st.f ? 'background:var(--t-navy)' : '') + '">' + esc(x.judul) + (x.versi > 1 ? ' <span class="pl emas">Baru</span>' : '') + '</button>'; }).join('') || '<p class="redup kecil">Tidak ditemukan.</p>'; };
      var isi = function () {
        var x = d.filter(function (y) { return y.fitur === st.f; })[0]; if (!x) { $('#pd-isi', ctx.el).innerHTML = kosong('book', 'Belum ada panduan', ''); return; }
        var html = esc(x.isi).split('\n').map(function (l) { var m = l.match(/^(\d+)\.\s+(.*)$/); if (m) return '<div class="baris atas" style="margin:10px 0"><span style="flex:none;width:28px;height:28px;border-radius:50%;background:var(--c-aksen);color:var(--c-pada-aksen);display:flex;align-items:center;justify-content:center;font-weight:700">' + m[1] + '</span><div style="padding-top:3px">' + m[2] + '</div></div>'; if (/^&gt;\s?/.test(l)) return '<div class="pita-info mt16">' + ik('lightbulb') + '<span>' + l.replace(/^&gt;\s?/, '') + '</span></div>'; return l ? '<p>' + l + '</p>' : ''; }).join('');
        $('#pd-isi', ctx.el).innerHTML = '<div class="baris antara mb16"><h2>' + esc(x.judul) + '</h2><div class="baris">' + (Sesi.boleh('panduan.ubah') ? '<button class="btn btn-garis kecil" id="pd-ubah">' + ik('pencil', 's16') + ' Ubah</button>' : '') + '<button class="btn btn-garis kecil" id="pd-cetak">' + ik('printer', 's16') + ' Cetak / PDF</button></div></div><div id="pd-badan">' + html + '<p class="redup kecil mt24">Versi ' + x.versi + (x.diubah ? ' · diperbarui ' + esc(x.diubah) : '') + '</p></div>';   /* v1.4.5: isi panduan bergulir sendiri, judul & tombol diam */
        var pc = $('#pd-cetak', ctx.el); pc.onclick = function () { Cetak.buka({ judul: 'Panduan pemakaian', halaman: function () { return [kopSurat('Panduan Pemakaian ' + esc(App.set('NAMA_APLIKASI'))) + d.map(function (y) { return '<h3 style="font-size:13pt;margin:12pt 0 6pt">' + esc(y.judul) + '</h3><div style="white-space:pre-wrap;font-size:10pt">' + esc(y.isi) + '</div>'; }).join('')]; } }); };
        var pu = $('#pd-ubah', ctx.el); if (pu) pu.onclick = function () { var m = Modal.buka({ judul: 'Ubah panduan', lebar: 'lebar', isi: '<div class="kolom jarak-16"><div class="isian"><label>Judul</label><input class="inp" id="pj" value="' + esc(x.judul) + '"></div><div class="isian"><label>Isi (baris bernomor "1. …" jadi langkah, baris diawali "> " jadi catatan)</label><textarea class="inp" id="pi" rows="12">' + esc(x.isi) + '</textarea></div></div>', kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pok">Simpan</button>' }); $('#pok', m.el).onclick = function () { sibuk(this, function () { return T('panduan.simpan', { data: { fitur: x.fitur, judul: $('#pj', m.el).value, isi: $('#pi', m.el).value, izin: x.izin } }).then(function () { m.tutup(); ctx.segarkan(); }, tampilGalat); }); }; };
      };
      toc(); isi();
      $('#pq', ctx.el).oninput = debounce(function () { q = st.q = this.value; toc(); }, 150);
      $('#pd-toc', ctx.el).onclick = function (e) { var b = e.target.closest('[data-f]'); if (b) { st.f = b.getAttribute('data-f'); toc(); isi(); } };
    });
  }
});
