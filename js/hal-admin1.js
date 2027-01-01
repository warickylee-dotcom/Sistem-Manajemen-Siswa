/* =========================================================
   hal-admin1.js — Dashboard, Data Siswa (daftar, formulir, profil lengkap), Link Pendaftaran,
   Persetujuan NIK, Instruktur, Program (detail bertab), Absensi, Laporan Foto, Sertifikat.
   ========================================================= */
'use strict';
function masterPeta(m) { var o = {}; (m.master || []).forEach(function (x) { if (x.aktif === 'Tidak') return; (o[x.kategori] = o[x.kategori] || []).push(x.label); }); if (!o.jenis_dokumen) o.jenis_dokumen = ['KTP', 'KK', 'Pas foto', 'Akta lahir', 'MCU awal', 'Ijazah']; o._desain = m.desain_sertifikat || []; return o; }
function opsiProgram(daftar, pilih, kosongLabel) { return '<option value="">' + esc(kosongLabel || 'Semua program') + '</option>' + daftar.map(function (p) { return '<option value="' + p.id + '"' + (p.id === pilih ? ' selected' : '') + '>' + esc(p.nama) + '</option>'; }).join(''); }
function trenHtml(t, ket) { if (ket) return '<div class="tren netral">' + esc(ket) + '</div>'; if (t === undefined || t === null) return ''; return '<div class="tren ' + (t > 0 ? 'naik' : t < 0 ? 'turun' : 'netral') + '">' + (t > 0 ? '↑' : t < 0 ? '↓' : '') + Math.abs(t) + '% vs bulan lalu</div>'; }

/* ================= DASHBOARD ================= */
Router.daftar('dashboard', {
  judul: 'Dashboard Admin', sub: 'Utama / Ringkasan Operasional', izin: 'dashboard.lihat', kerangka: 'dashboard',
  muat: function () { return [['dash.data', {}]]; },
  render: function (ctx) {
    return Q('dash.data', {}).then(function (d) {
      if (ctx.basi()) return;
      var me = Sesi.boot.me, n = App.sekarang(), masuk = me.loginPada ? new Date(me.loginPada) : null;
      var aksi = [['user-plus', 'navy', 'Tambah ' + istilah('SISWA'), 'Input Baru', '#/siswa-form', 'btn-navy', 'siswa.tambah'], ['link', 'emas', 'Buat Link Pendaftaran', 'Bagikan Link', '#/link?baru=1', 'btn-emas', 'link.kelola'],
        ['folder-down', 'hijau', 'Paket Berkas', 'Susun PDF', '#/program', 'btn-garis', 'cetak.lihat'], ['send', 'slate', 'Kirim Blast', 'WA & Email', '#/blast', 'btn-garis', 'blast.kirim']].filter(function (a) { return Sesi.boleh(a[6]); });
      var g = d.grafik, bln = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      var pendaftar = g.pendaftar.map(function (x) { return { label: x.label, pendek: bln[+x.label.slice(5, 7) - 1], nilai: x.nilai }; });
      var pg = (d.pengumuman && d.pengumuman.length ? d.pengumuman : [{ judul: 'Selamat bekerja', isi: 'Tambahkan pengumuman untuk tim di Pengaturan → Identitas.' }]);
      ctx.el.innerHTML =
        '<div class="grid tata-dash" style="grid-template-columns:minmax(0,1fr) 300px;align-items:start"><div class="kolom jarak-24">' +
        '<section class="hero"><div class="tumbuh" style="z-index:1"><h1>Selamat datang kembali, ' + esc(String(me.nama).split(' ')[0]) + '!</h1><p>Pantau pelatihan, peserta, dan penempatan hari ini.</p>' + (Sesi.boleh('program.kelola') ? '<a class="btn btn-putih" href="#/program?baru=1">Tambah ' + esc(istilah('PROGRAM')) + ' ' + ik('arrow-right', 's16') + '</a>' : '') + '</div>' +
          '<div class="kaca-kolom"><div class="kaca"><b id="jam-hero">' + n.jam + ' ' + n.zona + '</b><small>' + fTgl(n.ymd, 'hari').replace(/^\w+, /, function (x) { return x; }) + (masuk ? ' · Masuk ' + ('0' + masuk.getHours()).slice(-2) + '.' + ('0' + masuk.getMinutes()).slice(-2) : '') + '</small></div>' +
          '<div class="kaca baris antara"><div><div class="sub">' + esc(istilah('PROGRAM')) + ' berjalan</div><b>' + d.berjalan + '</b></div>' + sparkline(pendaftar.map(function (x) { return x.nilai; })) + '</div></div>' +
          '<div class="ilustrasi"><img alt="" src="assets/dashboard.webp"></div></section>' +
        (aksi.length ? '<div class="grid g4 aksi-grid" style="gap:16px">' + aksi.map(function (a) { return '<a class="kartu tipis aksi-cepat klik" href="' + a[4] + '" style="text-decoration:none;color:inherit"><span class="ubin-ikon ' + a[1] + '">' + ik(a[0]) + '</span><h4>' + esc(a[2]) + '</h4><span class="btn ' + a[5] + ' blok">' + esc(a[3]) + '</span></a>'; }).join('') + '</div>' : '') +
        '<section class="kartu"><div class="kartu-judul"><h3>Ringkasan</h3><button class="tautan-kecil" id="segar-dash">' + ik('refresh-cw', 's14') + ' Segarkan</button></div><div class="grid g5" style="gap:12px">' +
          d.kartu.map(function (k) { return '<a class="stat" href="#/' + k.link + '" style="text-decoration:none;color:inherit"><div class="lbl">' + esc(k.label) + '</div><div class="nilai">' + fAngka(k.nilai) + '</div>' + trenHtml(k.tren, k.ket) + '</a>'; }).join('') + '</div></section>' +
        '<div class="grid g2"><section class="kartu"><div class="kartu-judul"><h3>Pendaftar per Bulan</h3><span class="chip emas">' + (pendaftar.length ? pendaftar[pendaftar.length - 1].pendek + ': ' + pendaftar[pendaftar.length - 1].nilai : '') + '</span></div>' + grafikGaris(pendaftar, { label: 'Pendaftar per bulan' }) + '</section>' +
          '<section class="kartu"><div class="kartu-judul"><h3>Jurusan Pelatihan</h3></div>' + grafikDonat(g.jurusan) + '</section></div>' +
        '<div class="grid g3"><section class="kartu"><div class="kartu-judul"><h3>Kelompok Umur</h3></div>' + grafikBatang(g.umur, { urutLabel: true }) + '</section>' +
          '<section class="kartu"><div class="kartu-judul"><h3>Jenis Kelamin</h3></div>' + grafikDonat(g.jenis_kelamin) + '</section>' +
          '<section class="kartu"><div class="kartu-judul"><h3>Domisili</h3></div>' + grafikBatang(g.domisili, { maks: 6 }) + '</section></div>' +
        '</div><div class="kolom jarak-24">' +
        '<section class="kartu"><div class="kartu-judul"><h3>Pemberitahuan</h3></div>' + (d.notif.length ? d.notif.map(function (x) { var w = { merah: 'merah', kuning: 'kuning', abu: 'slate' }[x.warna]; return '<a class="notif-baris" href="#/' + x.link + '" style="text-decoration:none;color:inherit"><span class="ubin-ikon ' + w + '">' + ik(x.ikon, 's16') + '</span><b>' + esc(x.label) + '</b><span class="pl ' + (x.warna === 'abu' ? 'abu' : x.warna) + '">' + x.jumlah + '</span></a>'; }).join('') : '<p class="redup kecil">' + ik('circle-check', 's16') + ' Tidak ada yang perlu ditindaklanjuti.</p>') + '</section>' +
        '<section class="kartu"><div class="kartu-judul"><h3>' + esc(istilah('PROGRAM')) + ' Mendatang</h3><a class="tautan-kecil" href="#/program">Lihat semua</a></div>' + (d.mendatang.length ? d.mendatang.map(function (p) { var t = keTgl(p.mulai); return '<a class="jadwal-baris" href="#/program/' + p.id + '" style="text-decoration:none;color:inherit"><div class="blok-tgl"><b>' + t.getDate() + '</b><small>' + BULAN[t.getMonth()].slice(0, 3).toUpperCase() + '</small></div><div class="tumbuh potong"><b class="potong" style="display:block;font-size:13.5px">' + esc(p.nama) + '</b><span class="redup kecil">' + p.peserta + ' peserta · ' + esc(p.lokasi || '') + '</span></div>' + pill(p.status === 'Pendaftaran dibuka' ? 'Dibuka' : p.status) + '</a>'; }).join('') : '<p class="redup kecil">Belum ada program mendatang.</p>') + '</section>' +
        '<section class="kartu"><div class="kartu-judul"><h3>Pengumuman</h3></div><div id="pg-isi"></div><div class="titik-geser" id="pg-titik">' + pg.map(function (x, i) { return '<i data-i="' + i + '" class="' + (i ? '' : 'aktif') + '"></i>'; }).join('') + '</div></section>' +
        '</div></div>';
      var tampilPg = function (i) { $('#pg-isi', ctx.el).innerHTML = '<div class="pengumuman"><b>' + esc(pg[i].judul) + '</b><p class="kecil mt8" style="margin:6px 0 0">' + esc(pg[i].isi) + '</p></div>'; $$('#pg-titik i', ctx.el).forEach(function (t, j) { t.classList.toggle('aktif', i === j); }); };
      tampilPg(0); $('#pg-titik', ctx.el).onclick = function (e) { var t = e.target.closest('[data-i]'); if (t) tampilPg(+t.getAttribute('data-i')); };
      $('#segar-dash', ctx.el).onclick = function () { Q('dash.data', {}, { paksa: true }).then(function () { ctx.segarkan(); }); };
    });
  }
});

/* ================= DATA SISWA ================= */
function barisSiswa(d) { return d.baris.map(function (r) { var o = {}; d.kolom.forEach(function (k, i) { o[k] = r[i]; }); return o; }); }
Router.daftar('siswa', {
  judul: function () { return 'Data ' + istilah('SISWA'); }, sub: 'Peserta / Daftar Induk', izin: 'siswa.lihat',
  muat: function () { return [['siswa.list', {}], ['program.list', {}]]; },
  render: function (ctx) {
    var st = ctx.st; st.pilih = st.pilih || new Set(); st.hal = st.hal || 1; st.f = st.f || { q: '', program: '', status: '', tahun: '', jk: '', khusus: ctx.q.f || '' };
    if (ctx.q.f) st.f.khusus = ctx.q.f;
    return Promise.all([Q('siswa.list', st.sampah ? { sampah: true } : {}), Q('program.list', {})]).then(function (h) {
      if (ctx.basi()) return;
      var semua = barisSiswa(h[0]), prog = h[1], tahun = {};
      semua.forEach(function (s) { if (s.dibuat) tahun[s.dibuat.slice(0, 4)] = 1; });
      ctx.el.innerHTML = '<div class="kartu tipis"><form class="saring" id="saring"><input class="inp" name="q" placeholder="Cari nama, NIK tersamar, no. HP, atau email" value="' + esc(st.f.q) + '">' +
        '<select class="inp" name="program">' + opsiProgram(prog, st.f.program) + '</select><select class="inp" name="status"><option value="">Semua status</option>' + ['Terdaftar', 'Diterima', 'Lulus', 'Mengundurkan diri', 'Ditolak'].map(function (x) { return '<option' + (st.f.status === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>' +
        '<select class="inp" name="tahun" style="flex:0 1 120px"><option value="">Tahun</option>' + Object.keys(tahun).sort().reverse().map(function (t) { return '<option' + (st.f.tahun === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' +
        '<button class="cari-bulat tooltip" data-tip="Cari" aria-label="Cari">' + ik('search') + '</button><button type="button" class="tautan-kecil" id="f-lanjut">Filter lanjutan</button></form>' +
        '<div class="baris bungkus mt16' + (st.lanjut ? '' : ' sembunyi') + '" id="f-lanjut-isi"><select class="inp kecil" name="jk" form="saring" style="max-width:170px"><option value="">Jenis kelamin</option><option' + (st.f.jk === 'Laki-laki' ? ' selected' : '') + '>Laki-laki</option><option' + (st.f.jk === 'Perempuan' ? ' selected' : '') + '>Perempuan</option></select>' +
        '<div class="segmen">' + [['', 'Semua'], ['dok', 'Dokumen kurang'], ['siapkerja', 'Belum SIAPkerja'], ['disabilitas', 'Disabilitas']].map(function (x) { return '<button type="button" data-khusus="' + x[0] + '" class="' + (st.f.khusus === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div></div>' +
        '<div class="judul-hal"><h2>' + (st.sampah ? 'Tempat Sampah' : 'Data ' + esc(istilah('SISWA'))) + '</h2><span class="hitung" id="jml"></span><div class="kanan-aksi">' +
          '<button class="btn btn-garis kecil" id="b-sampah">' + ik(st.sampah ? 'arrow-left' : 'trash-2') + (st.sampah ? ' Kembali' : ' Tempat Sampah') + '</button>' + (Sesi.boleh('siswa.export') ? '<button class="btn btn-garis kecil" id="b-export">' + ik('download') + ' Export</button>' : '') +
          (Sesi.boleh('siswa.tambah') && !st.sampah ? '<a class="btn btn-garis kecil" href="#/siswa-impor">' + ik('file-spreadsheet') + ' Impor Excel</a>' : '') + (Sesi.boleh('siswa.tambah') && !st.sampah ? '<a class="btn btn-emas kecil" href="#/siswa-form">' + ik('plus') + ' Tambah ' + esc(istilah('SISWA')) + '</a>' : '') + '</div></div><div id="tbl"></div><div id="bilah"></div>';
      var saring = function () {
        var f = st.f, q = f.q.toLowerCase(), qd = q.replace(/\D/g, '');
        return semua.filter(function (s) {
          if (q && !(String(s.nama).toLowerCase().indexOf(q) > -1 || String(s.email).toLowerCase().indexOf(q) > -1 || (qd.length >= 4 && (String(s.no_hp).indexOf(qd.replace(/^0/, '')) > -1 || String(s.nik_samar).replace(/\D/g, '').indexOf(qd) > -1)))) return false;
          if (f.program && String(s.program_ids).split(',').indexOf(f.program) < 0) return false;
          if (f.status && s.status_daftar !== f.status) return false;
          if (f.tahun && String(s.dibuat).slice(0, 4) !== f.tahun) return false;
          if (f.jk && s.jenis_kelamin !== f.jk) return false;
          if (f.khusus === 'dok' && s.dok >= s.dok_wajib) return false;
          if (f.khusus === 'siapkerja' && s.punya_siapkerja !== 'Tidak') return false;
          if (f.khusus === 'disabilitas' && s.disabilitas !== 'Ya') return false;
          return true;
        });
      };
      var gambar = function () {
        var data = saring();
        $('#jml', ctx.el).textContent = fAngka(data.length);
        $('#tbl', ctx.el).innerHTML = tabel({ baris: data, hal: st.hal, pilih: st.sampah ? null : st.pilih, satuan: istilah('SISWA').toLowerCase(), kelasBaris: function (r) { return r.disabilitas === 'Ya' ? 'sorot-disabilitas' : ''; },
          kosong: kosong('users', semua.length ? 'Tidak ada yang cocok dengan filter' : 'Belum ada ' + istilah('SISWA').toLowerCase(), semua.length ? 'Ubah kata kunci atau filter.' : 'Tambahkan siswa atau bagikan link pendaftaran.', semua.length ? '' : '<a class="btn btn-emas" href="#/link?baru=1">Buat Link</a>'),
          kolom: [
            { label: 'Nama', render: function (r) { return '<div class="baris">' + avatar(r.nama, r.foto) + '<div class="potong"><span class="utama">' + namaKlik(r.nama, r.id) + '</span>' + (r.dummy ? ' <span class="pl abu">contoh</span>' : '') + '<span class="sub">' + esc(r.nik_samar || 'NIK belum diisi') + '</span></div></div>'; } },
            { label: istilah('PROGRAM'), render: function (r) { return esc(r.program || '–') + (r.status_daftar ? '<span class="sub">' + esc(r.status_daftar) + '</span>' : ''); } },
            { label: 'Pendidikan', render: function (r) { return esc(r.pendidikan || '–') + '<span class="sub">' + esc(r.kab_kota || '') + '</span>'; } },
            { label: 'Status', render: function (r) { return pill(r.status_daftar || r.status); } },
            { label: 'Dokumen', render: function (r) { return '<div class="progres tipis"><i style="width:' + Math.round(r.dok * 100 / (r.dok_wajib || 5)) + '%"></i></div><span class="sub">' + r.dok + '/' + r.dok_wajib + ' berkas</span>'; } },
            { label: 'Aksi', kls: 'aksi', render: function (r) { return st.sampah ? '<button class="aksi-pil" data-pulih="' + r.id + '">Pulihkan</button>' : '<a class="aksi-pil" href="#/profil/' + r.id + '">Lihat</a> ' + (Sesi.boleh('siswa.ubah') ? '<a class="btn btn-hantu ikon kecil" href="#/siswa-form/' + r.id + '" aria-label="Ubah">' + ik('pencil', 's16') + '</a>' : ''); } }
          ] });
        var n = st.pilih.size;
        $('#bilah', ctx.el).innerHTML = n ? '<div class="bilah-pilih"><b>' + n + ' ' + esc(istilah('SISWA').toLowerCase()) + ' dipilih</b>' + (Sesi.boleh('blast.kirim') ? '<button class="btn btn-hantu kecil" data-b="wa">' + ik('message-circle', 's16') + ' Kirim WhatsApp</button>' : '') + (Sesi.boleh('siswa.export') ? '<button class="btn btn-hantu kecil" data-b="export">Export</button>' : '') +
          (Sesi.boleh('program.peserta') ? '<button class="btn btn-emas kecil" data-b="daftar">Daftarkan ke ' + esc(istilah('PROGRAM')) + '</button>' : '') + (Sesi.boleh('penempatan.kelola') ? '<button class="btn btn-hantu kecil" data-b="ppn">Ke Penempatan</button>' : '') + (Sesi.boleh('siswa.hapus') ? '<button class="btn btn-hantu kecil" data-b="hapus">' + ik('trash-2', 's16') + '</button>' : '') + '<button class="btn btn-hantu ikon kecil" data-b="batal" aria-label="Batal pilih">' + ik('x', 's16') + '</button></div>' : '';
      };
      var exportXlsx = function (ids) {
        var data = saring().filter(function (s) { return !ids || ids.has(s.id); });
        Xlsx.unduh('Data-' + istilah('SISWA') + '-' + hariIni(), 'Data ' + istilah('SISWA'), ['No', 'Nama', 'NIK (tersamar)', 'Jenis Kelamin', 'Tanggal Lahir', 'Umur', 'No. HP', 'Email', 'Pendidikan', 'Kabupaten/Kota', 'Provinsi', 'Program Terakhir', 'Status', 'Dokumen', 'Akun SIAPkerja'],
          data.map(function (s, i) { return [i + 1, s.nama, s.nik_samar, s.jenis_kelamin, fTgl(s.tanggal_lahir), umur(s.tanggal_lahir), s.no_hp ? '+' + s.no_hp : '', s.email, s.pendidikan, s.kab_kota, s.provinsi, s.program, s.status_daftar, s.dok + '/' + s.dok_wajib, s.punya_siapkerja]; }));
      };
      gambar();
      ikatTabel($('#tbl', ctx.el), st, { gambar: gambar, klik: function (id) { location.hash = '#/profil/' + id; } });
      var fs = $('#saring', ctx.el);
      fs.onsubmit = function (e) { e.preventDefault(); st.f.q = fs.q.value.trim(); st.f.program = fs.program.value; st.f.status = fs.status.value; st.f.tahun = fs.tahun.value; st.f.jk = (ctx.el.querySelector('[name=jk]') || {}).value || ''; st.hal = 1; gambar(); };
      fs.q.oninput = debounce(function () { st.f.q = fs.q.value.trim(); st.hal = 1; gambar(); }, 200);
      $$('select', ctx.el).forEach(function (s) { s.onchange = function () { fs.onsubmit(new Event('submit')); }; });
      $('#f-lanjut', ctx.el).onclick = function () { st.lanjut = !st.lanjut; $('#f-lanjut-isi', ctx.el).classList.toggle('sembunyi'); };
      $('#f-lanjut-isi', ctx.el).onclick = function (e) { var b = e.target.closest('[data-khusus]'); if (!b) return; st.f.khusus = b.getAttribute('data-khusus'); $$('[data-khusus]', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); st.hal = 1; gambar(); };
      $('#b-sampah', ctx.el).onclick = function () { st.sampah = !st.sampah; st.pilih.clear(); ctx.segarkan(); };
      var be = $('#b-export', ctx.el); if (be) be.onclick = function () { exportXlsx(); };
      ctx.el.addEventListener('click', function (e) {
        var p = e.target.closest('[data-pulih]'); if (p) { T('siswa.pulihkan', { id: p.getAttribute('data-pulih') }).then(function () { Toast.sukses('Data dipulihkan.'); ctx.segarkan(); }, tampilGalat); return; }
        var b = e.target.closest('[data-b]'); if (!b) return; var a = b.getAttribute('data-b'), ids = Array.from(st.pilih);
        if (a === 'batal') { st.pilih.clear(); gambar(); }
        if (a === 'export') exportXlsx(st.pilih);
        if (a === 'wa') { sessionStorage.setItem('blast_ids', JSON.stringify(ids)); location.hash = '#/blast?mode=orang'; }
        if (a === 'hapus') konfirmasi('Pindahkan ke Tempat Sampah?', ids.length + ' data akan dipindahkan dan bisa dipulihkan kembali.', { bahaya: true, ya: 'Pindahkan' }).then(function (y) { if (y) T('siswa.hapus', { ids: ids }).then(function () { st.pilih.clear(); Toast.sukses('Dipindahkan ke Tempat Sampah.'); ctx.segarkan(); }, tampilGalat); });
        if (a === 'daftar') pilihProgramDialog(prog, function (idp, status) { return T('program.daftarkan', { id_program: idp, ids: ids, status: status }).then(function (r) { Toast.sukses(r.jumlah + ' ' + istilah('SISWA').toLowerCase() + ' didaftarkan.'); st.pilih.clear(); ctx.segarkan(); }); });
        if (a === 'ppn') Q('master.list', {}).then(function (m) { pilihPenempatanDialog(m.program_penempatan, function (idp) { return T('pendataan.tambah', { id_program_penempatan: idp, ids: ids }).then(function (r) { Toast.sukses(r.jumlah + ' orang didaftarkan ke program penempatan.'); st.pilih.clear(); gambar(); }); }); });
      });
    });
  }
});
function pilihProgramDialog(prog, aksi) {
  var m = Modal.buka({ judul: 'Daftarkan ke ' + istilah('PROGRAM'), isi: '<div class="kolom jarak-16"><div class="isian"><label>' + esc(istilah('PROGRAM')) + '</label><select class="inp" id="dp-p">' + opsiProgram(prog.filter(function (p) { return p.status !== 'Selesai'; }), '', 'Pilih program…') + '</select></div><div class="isian"><label>Status awal</label><select class="inp" id="dp-s"><option>Terdaftar</option><option>Diterima</option></select></div></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="dp-ok">Daftarkan</button>' });
  $('#dp-ok', m.el).onclick = function () { var p = $('#dp-p', m.el).value; if (!p) return Toast.galat('Pilih program.'); sibuk(this, function () { return aksi(p, $('#dp-s', m.el).value).then(function () { m.tutup(); }, tampilGalat); }); };
}
function pilihPenempatanDialog(daftar, aksi) {
  var m = Modal.buka({ judul: 'Daftarkan ke program penempatan', isi: '<div class="isian"><label>Program penempatan</label><select class="inp" id="pp-p"><option value="">Pilih…</option>' + daftar.map(function (p) { return '<option value="' + p.id + '">' + esc(p.nama) + '</option>'; }).join('') + '</select></div>', kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pp-ok">Daftarkan</button>' });
  $('#pp-ok', m.el).onclick = function () { var p = $('#pp-p', m.el).value; if (!p) return Toast.galat('Pilih program.'); sibuk(this, function () { return aksi(p).then(function () { m.tutup(); }, tampilGalat); }); };
}

/* ---------- Formulir tambah/ubah siswa (admin) ---------- */
Router.daftar('siswa-form', {
  judul: function (r) { return r.args[0] ? 'Ubah Data ' + istilah('SISWA') : 'Tambah ' + istilah('SISWA'); }, sub: 'Peserta / Formulir', izin: ['siswa.tambah', 'siswa.ubah'], kerangka: 'form', tanpaSegarDiam: true,
  muat: function (q, args) { var a = [['master.list', {}], ['program.list', {}]]; if (args && args[0]) a.push(['siswa.get', { id: args[0] }]); return a; },
  render: function (ctx) {
    var id = ctx.args[0];
    return Promise.all([Q('master.list', {}), Q('program.list', {}), id ? Q('siswa.get', { id: id }, { paksa: true, baru: 20000 }) : null]).then(function (h) {
      if (ctx.basi()) return;
      var M = masterPeta(h[0]), prog = h[1], s = h[2] || { disabilitas: 'Tidak', domisili_sama: 'Ya', bpjs_jkk_jkm: 'Ya', punya_siapkerja: 'Tidak' }, sp = specSiswa(M, [], true);
      if (id) sp.biodata[0] = Object.assign({}, sp.biodata[0], { wajib: false, ph: s.nik_samar + ' (kosongkan bila tidak diubah)', bantu: 'NIK tersimpan terenkripsi. Isi hanya bila ingin mengganti.' });
      var bagian = [['biodata', 'Biodata', F.render(sp.biodata, s)], ['alamat', 'Alamat & Kontak', F.render(sp.alamat, s)], ['pendidikan', 'Pendidikan', F.render(sp.pendidikan, s)],
        ['kerja', 'Riwayat Kerja', ulangHtml('riwayat_kerja', s.riwayat_kerja || [], M)], ['darurat', 'Kontak Darurat', ulangHtml('kontak_darurat', s.kontak_darurat && s.kontak_darurat.length ? s.kontak_darurat : [{}], M)],
        ['cv', 'Profil CV', F.render(sp.cv, s) + '<div class="mt16">' + ulangHtml('cv', s.cv || [], M) + '</div>'],
        ['dokumen', 'Dokumen', '<div class="grid g2" style="gap:12px">' + kotakUnggah('foto', 'Pas foto CV', 'image/*', 'Pas foto') + (M.jenis_dokumen || []).filter(function (j) { return !/pas foto/i.test(j); }).map(function (j) { var ada = (s.dokumen || []).filter(function (d) { return d.jenis === j; })[0]; return kotakUnggah('dok-' + j, 'Dokumen', 'image/*,application/pdf', j + (ada ? ' (sudah ada — unggah untuk mengganti)' : '')); }).join('') + '</div>']];
      var spT = StudioUi.specAdmin(false); if (spT.length) bagian.push(['tambahan', 'Pertanyaan Tambahan', F.render(spT, StudioUi.jawaban(s))]);   // v1.6.0
      if (!id) bagian.push(['program', 'Daftarkan ke ' + istilah('PROGRAM'), '<div class="isian"><label>' + esc(istilah('PROGRAM')) + ' (opsional)</label><select class="inp" name="id_program">' + opsiProgram(prog.filter(function (p) { return p.status !== 'Selesai'; }), ctx.q.program || '', 'Tidak sekarang') + '</select></div>']);
      ctx.el.innerHTML = '<a href="#/siswa" class="tebal kecil">' + ik('arrow-left', 's16') + ' Kembali ke daftar</a><div class="grid mt16" style="grid-template-columns:220px minmax(0,1fr);align-items:start" id="sf"><nav class="kartu tipis" style="position:sticky;top:16px"><div class="kolom" style="gap:2px">' +
        bagian.map(function (b) { return '<a href="#" data-ke="' + b[0] + '" class="btn btn-hantu kecil" style="justify-content:flex-start">' + esc(b[1]) + '</a>'; }).join('') + '</div></nav><div class="kolom jarak-16">' +
        bagian.map(function (b) { return '<section class="kartu" id="sf-' + b[0] + '"><h3 class="mb16">' + esc(b[1]) + '</h3>' + b[2] + '</section>'; }).join('') + '</div></div>' +
        '<div style="height:80px"></div><div class="bilah-bawah"><div><span class="redup kecil tumbuh"><span class="emas">*</span> wajib diisi</span><a class="btn btn-hantu" href="#/siswa">Batal</a><button class="btn btn-emas" id="sf-simpan">' + ik('save') + ' Simpan</button></div></div>';
      if (lebarUi() < 1100) $('#sf', ctx.el).style.gridTemplateColumns = '1fr';
      ctx.nanti(function () {
        var el = $('#sf', ctx.el), semuaSpec = sp.biodata.concat(sp.alamat, sp.pendidikan, sp.cv, spT);
        F.ikat(el, semuaSpec, s); ikatUlang(el, M); pasangUnggah(el);
        el.addEventListener('click', function (e) { var a = e.target.closest('[data-ke]'); if (a) { e.preventDefault(); $('#sf-' + a.getAttribute('data-ke')).scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
        $('#sf-simpan', ctx.el).onclick = function () {
          var v = F.cekWajib(el, semuaSpec); if (!v || !CvForm.lengkap(el)) return;
          var data = Object.assign(v, { riwayat_kerja: bacaUlang(el, 'riwayat_kerja'), kontak_darurat: bacaUlang(el, 'kontak_darurat'), cv: bacaUlang(el, 'cv') }); StudioUi.pisahTambahan(data);
          if (id) { data.id = id; if (!data.nik) delete data.nik; }
          data.foto = nilaiUnggah(el, 'foto') || undefined;
          data.dokumen = (M.jenis_dokumen || []).map(function (j) { var d = nilaiUnggah(el, 'dok-' + j); return d ? { jenis: j, data: d } : null; }).filter(Boolean);
          var ip = el.querySelector('[name=id_program]'); if (ip && ip.value) data.id_program = ip.value;
          sibuk(this, function () { return T('siswa.simpan', { data: data }, { batasMs: 120000 }).then(function (r) { Toast.sukses('Data ' + r.nama + ' tersimpan.'); location.hash = '#/profil/' + r.id; }, function (er) { if (er.code === 'CONFLICT' && er.fields && er.fields.id_lama) { F.galat(el, er); Toast.info('Buka data lama lewat Pencarian bila perlu.'); } else F.galat(el, er); }); });
        };
      });
    });
  }
});

/* ---------- Profil lengkap (pencarian & data siswa) ---------- */
Router.daftar('profil', {
  judul: 'Profil Lengkap', sub: 'Pencarian / Profil', izin: ['cari.lihat', 'siswa.lihat'],
  muat: function (q, args) { return args && args[0] ? [['profil.lengkap', { id: args[0] }]] : []; },
  render: function (ctx) {
    var id = ctx.args[0], st = ctx.st; st.tab = ctx.q.tab || st.tab || 'biodata';
    return Q('profil.lengkap', { id: id }).then(function (d) {
      if (ctx.basi()) return;
      Shell.judul(d.nama, 'Profil Lengkap · ' + istilah('SISWA'));
      var tabs = [['biodata', 'Biodata'], ['pelatihan', 'Riwayat Pelatihan'], ['kehadiran', 'Kehadiran'], ['sertifikat', 'Sertifikat'], ['pasca', 'Uji, OJT & Penempatan'], ['dokumen', 'Dokumen'], ['tagihan', 'Tagihan'], ['cv', 'CV'], ['penempatan', 'Program Penempatan'], ['catatan', 'Catatan Instruktur'], ['riwayat', 'Riwayat Perubahan']]
        .filter(function (t) { return (t[0] !== 'tagihan' || d.tagihan) && (t[0] !== 'penempatan' || d.penempatan); });
      var baris = function (l, v) { return '<div class="baris antara" style="padding:9px 0;border-bottom:1px dashed var(--c-garis);gap:16px"><span class="redup">' + l + '</span><span class="kanan tebal">' + (v === undefined || v === null || v === '' ? '–' : v) + '</span></div>'; };
      var isiTab = {
        biodata: '<div class="grid g2"><div>' + baris('NIK', esc(d.nik_samar) + (Sesi.boleh('siswa.nik_penuh') ? ' <button class="tautan-kecil" id="lihat-nik">Lihat penuh</button>' : '')) + baris('Tempat, tanggal lahir', esc(d.tempat_lahir) + ', ' + fTgl(d.tanggal_lahir) + ' (' + d.umur + ' th)') + baris('Jenis kelamin', esc(d.jenis_kelamin)) + baris('Agama', esc(d.agama)) + baris('Pendidikan', esc(d.pendidikan) + (d.jurusan_pendidikan ? ' · ' + esc(d.jurusan_pendidikan) : '')) + baris('BPJS JKK & JKM', esc(d.bpjs_jkk_jkm)) + baris('Disabilitas', d.disabilitas === 'Ya' ? '<span class="pl emas">Ya</span> ' + esc(d.jenis_disabilitas || '') : 'Tidak') + '</div>' +
          '<div>' + baris('No. HP', d.no_hp ? '<a target="_blank" rel="noopener" href="' + waLink(d.no_hp) + '">' + fHp(d.no_hp) + '</a>' : '') + baris('Email', esc(d.email)) + baris('Alamat KTP', esc(d.alamat_ktp)) + baris('Domisili', esc(d.alamat_domisili)) + baris('Wilayah', esc(d.kab_kota) + ', ' + esc(d.provinsi)) + baris('Akun SIAPkerja', d.punya_siapkerja === 'Ya' ? esc(d.email_siapkerja) : '<span class="pl kuning">Belum punya</span>') + baris('Akun aplikasi', d.akun ? esc(d.akun.username) + ' (' + esc(d.akun.role_nama) + ')' : (Sesi.boleh('user.kelola') ? '<button class="aksi-pil" id="buat-akun">Buat akun</button>' : 'Belum ada')) + '</div></div>' +
          (d.kontak_darurat.length ? '<h4 class="mt24 mb8">Kontak darurat</h4>' + d.kontak_darurat.map(function (k) { return '<div class="jadwal-baris">' + ik('phone') + '<div class="tumbuh"><b>' + esc(k.nama) + '</b> <span class="redup kecil">· ' + esc(k.hubungan) + (k.serumah === 'Ya' ? ' · serumah' : '') + '</span><div class="kecil">' + fHp(k.no_hp) + (k.alamat_domisili ? ' · ' + esc(k.alamat_domisili) : '') + '</div></div></div>'; }).join('') : '') + (function (h) { return h ? '<h4 class="mt24 mb8">Pertanyaan tambahan</h4>' + h : ''; })(StudioUi.barisJawaban(d, false, baris)),
        pelatihan: d.pendaftaran.length ? '<div class="kolom">' + d.pendaftaran.map(function (r) { return '<div class="jadwal-baris"><span class="ubin-ikon emas">' + ik('book-open', 's16') + '</span><div class="tumbuh"><a class="tebal" href="#/program/' + r.id_program + '">' + esc(r.program) + '</a><div class="redup kecil">' + fTgl(r.mulai, 'pendek') + ' – ' + fTgl(r.selesai, 'pendek') + ' · ' + (r.jp || '–') + ' JP · Instruktur: ' + esc(r.instruktur || '–') + '</div></div>' + pill(r.status) + '</div>'; }).join('') + '</div>' : kosong('book-open', 'Belum ikut pelatihan', ''),
        kehadiran: d.kehadiran.length ? d.kehadiran.map(function (k) { var p = k.jumlah_hari ? Math.round(k.hadir * 100 / k.jumlah_hari) : 0; return '<div class="mb16"><div class="baris antara"><b>' + esc(k.program) + '</b><span>' + k.hadir + '/' + k.jumlah_hari + ' hari (' + p + '%)' + (k.luar_radius ? ' · <span class="pl merah">' + k.luar_radius + ' di luar radius</span>' : '') + '</span></div><div class="progres mt8"><i style="width:' + p + '%"></i></div></div>'; }).join('') : kosong('calendar', 'Belum ada data kehadiran', ''),
        sertifikat: d.sertifikat.length ? d.sertifikat.map(function (c) { return '<div class="jadwal-baris"><span class="ubin-ikon hijau">' + ik('award', 's16') + '</span><div class="tumbuh"><b>' + esc(c.nomor) + '</b><div class="redup kecil">Terbit ' + fTgl(c.tanggal_terbit) + '</div></div><button class="aksi-pil" data-cetak-srt="' + c.id_pendaftaran + '">Unduh</button></div>'; }).join('') : kosong('award', 'Belum ada sertifikat', 'Sertifikat terbit setelah status peserta Lulus.'),
        pasca: d.pendaftaran.map(function (r) { return '<div class="kartu tipis mb16" style="box-shadow:none;border:1px solid var(--c-garis)"><b>' + esc(r.program) + '</b>' + baris('Uji kompetensi', r.uji_hasil ? esc(r.uji_skema || '') + ' · ' + pill(r.uji_hasil) + ' · ' + fTgl(r.uji_tanggal) : '') + baris('OJT', r.ojt_tempat ? esc(r.ojt_tempat) + ' (' + fTgl(r.ojt_mulai, 'pendek') + ' – ' + fTgl(r.ojt_selesai, 'pendek') + ')' : '') + baris('Penempatan', r.penempatan_perusahaan ? esc(r.penempatan_perusahaan) + ' · ' + esc(r.penempatan_jabatan || '') + ' · ' + esc(r.penempatan_negara || 'Dalam negeri') : '') + '</div>'; }).join('') || kosong('briefcase', 'Belum ada data', ''),
        dokumen: d.dokumen.length ? '<div class="grid g3" style="gap:12px">' + d.dokumen.map(function (x) { return '<div class="kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis)"><div class="baris antara"><b>' + esc(x.jenis) + '</b>' + pill(x.status_verifikasi) + '</div><div class="mt8" style="height:120px;border-radius:10px;overflow:hidden;background:var(--c-halus);display:flex;align-items:center;justify-content:center">' + (/image/.test(x.mime) ? '<img alt="" data-berkas="' + x.id_berkas + '" style="width:100%;height:100%;object-fit:cover">' : ik('file-text', 's32')) + '</div><div class="baris mt8"><button class="aksi-pil" data-buka="' + x.id_berkas + '">Buka</button>' + (Sesi.boleh('siswa.ubah') ? '<button class="aksi-pil" data-verif="' + x.id + '">Sesuai</button>' : '') + '</div></div>'; }).join('') + '</div>' : kosong('file', 'Belum ada dokumen', ''),
        tagihan: d.tagihan && d.tagihan.length ? tabel({ baris: d.tagihan, tanpaKaki: true, kolom: [{ label: 'Nomor', render: function (t) { return '<a class="tebal" href="#/tagihan/' + t.id + '">' + esc(t.nomor || 'Draf') + '</a>'; } }, { label: 'Pelatihan', k: 'nama_pelatihan' }, { label: 'Total', angka: true, render: function (t) { return fRp(t.total); } }, { label: 'Sisa', angka: true, render: function (t) { return fRp(t.sisa); } }, { label: 'Status', render: function (t) { return pill(t.status); } }] }) : kosong('receipt', 'Belum ada tagihan', '', Sesi.boleh('tagihan.kelola') ? '<a class="btn btn-emas" href="#/tagihan-baru?siswa=' + id + '">Buat Invoice</a>' : ''),
        cv: '<div class="baris mb16">' + pill(d.akses_cv.terbuka ? 'Dibuka' : 'Ditutup') + '<span class="redup kecil">' + esc(d.akses_cv.alasan || (d.akses_cv.sampai ? 'Sampai ' + fTgl(d.akses_cv.sampai) : 'Mengikuti Pengaturan akses CV')) + '</span><span class="tumbuh"></span>' + (Sesi.boleh('siswa.ubah') ? '<button class="btn btn-garis kecil" data-cvkunci="1">' + ik('lock', 's16') + ' Kunci</button><button class="btn btn-garis kecil" data-cvkunci="0">' + ik('lock-open', 's16') + ' Buka</button>' : '') + '<button class="btn btn-emas kecil" id="cv-buka">' + ik('file-user', 's16') + ' Pratinjau & Unduh CV</button></div>',
        penempatan: d.penempatan && d.penempatan.length ? d.penempatan.map(function (p) { return '<div class="kartu tipis mb16" style="box-shadow:none;border:1px solid var(--c-garis)"><div class="baris antara"><b>' + esc(p.program) + '</b>' + pill(p.tahap) + '</div><div class="redup kecil mt8">' + esc([p.perusahaan_penempatan, p.kota, p.negara].filter(String).join(' · ') || 'Lokasi penempatan belum diisi') + '</div><div class="mt16">' + p.riwayat.map(function (x) { return '<div class="baris kecil" style="padding:4px 0">' + ik('circle-dot', 's14 emas') + '<b>' + esc(x.tahap) + '</b><span class="redup">' + fTgl(x.tanggal, 'pendek') + ' · ' + esc(x.petugas) + (x.catatan ? ' · ' + esc(x.catatan) : '') + '</span></div>'; }).join('') + '</div></div>'; }).join('') : kosong('globe', 'Belum terdaftar di program penempatan', ''),
        catatan: '<div class="baris antara bungkus"><span class="redup">Catatan penanganan dan penilaian yang ditulis ' + esc(istilah('INSTRUKTUR').toLowerCase()) + '. ' + esc(istilah('SISWA')) + ' tidak bisa melihatnya.</span><button class="btn btn-emas kecil" id="ct-buka">' + ik('notebook-pen', 's16') + ' Buka catatan</button></div>',   // v1.7.0
        riwayat: d.riwayat_ubah.length ? tabel({ baris: d.riwayat_ubah, tanpaKaki: true, kolom: [{ label: 'Waktu', render: function (r) { return esc(r.waktu); } }, { label: 'Pelaku', k: 'pelaku' }, { label: 'Aksi', k: 'aksi' }, { label: 'Ringkasan', k: 'ringkasan' }] }) : kosong('history', 'Belum ada riwayat', '')
      };
      ctx.el.innerHTML = '<div class="kartu"><div class="baris bungkus" style="gap:16px">' + avatarBesar(d.nama, d.foto, 72) +
        '<div class="tumbuh"><h2>' + esc(d.nama) + '</h2><div class="redup kecil">' + esc(d.id) + (d.judul_profesi ? ' · ' + esc(d.judul_profesi) : '') + '</div><div class="baris bungkus mt8">' + pill(d.status) + (d.disabilitas === 'Ya' ? '<span class="chip emas">Kebutuhan khusus</span>' : '') + (d.punya_siapkerja === 'Tidak' ? '<span class="chip abu">Belum SIAPkerja</span>' : '') + '</div></div>' +
        '<div class="baris bungkus">' + (Sesi.boleh('siswa.ubah') ? '<a class="btn btn-garis kecil" href="#/siswa-form/' + d.id + '">' + ik('pencil', 's16') + ' Ubah</a>' : '') + (d.no_hp ? '<a class="btn btn-wa kecil" target="_blank" rel="noopener" href="' + waLink(d.no_hp, 'Halo ' + d.nama + ',') + '">' + ik('message-circle', 's16') + ' WhatsApp</a>' : '') + (Sesi.boleh('surat.terbit') ? '<button class="btn btn-garis kecil" id="buat-surat">' + ik('file-text', 's16') + ' Surat Keterangan</button>' : '') + (Sesi.boleh('tagihan.kelola') ? '<a class="btn btn-emas kecil" href="#/tagihan-baru?siswa=' + d.id + '">' + ik('receipt', 's16') + ' Buat Invoice</a>' : '') + '</div></div></div>' +
        '<div class="kartu mt24"><div class="tab">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (st.tab === t[0] ? 'aktif' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><div id="tab-isi">' + isiTab[st.tab] + '</div></div>';
      ctx.el.addEventListener('click', function (e) {
        var t = e.target.closest('[data-tab]'); if (t) { st.tab = t.getAttribute('data-tab'); $$('[data-tab]', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === t); }); $('#tab-isi', ctx.el).innerHTML = isiTab[st.tab]; Berkas.pasang(ctx.el); return; }
        if (e.target.id === 'lihat-nik') { Q('siswa.nik', { id: id }, { ttl: 0 }).then(function (r) { e.target.outerHTML = '<code>' + esc(r.nik) + '</code>'; }, tampilGalat); }
        if (e.target.id === 'buat-akun') T('siswa.buatAkun', { id: id, kirim: true }).then(function (r) { Modal.buka({ judul: 'Akun dibuat', isi: '<p>Username: <b>' + esc(r.username) + '</b></p>' + (r.catatan ? '<div class="pita-info mb16">' + ik('info') + '<span>' + esc(r.catatan) + '</span></div>' : '') + (r.sandi ? '<p>Password sementara: <b>' + esc(r.sandi) + '</b></p><p class="redup kecil">Serahkan langsung. Password wajib diganti saat masuk pertama.</p>' : '<p class="redup">Password sementara sudah dikirim ke email.</p>') }); ctx.segarkan(); }, tampilGalat);
        var b = e.target.closest('[data-buka]'); if (b) bukaBerkas(b.getAttribute('data-buka'));
        var v = e.target.closest('[data-verif]'); if (v) T('dokumen.verifikasi', { id: v.getAttribute('data-verif'), status: 'Sesuai' }).then(function () { Toast.sukses('Dokumen ditandai sesuai.'); ctx.segarkan(); }, tampilGalat);
        var c = e.target.closest('[data-cetak-srt]'); if (c) cetakSertifikat([c.getAttribute('data-cetak-srt')]);
        if (e.target.closest('#buat-surat')) dialogSurat({ id_siswa: d.id, nama: d.nama, pendaftaran: d.pendaftaran });
        var k = e.target.closest('[data-cvkunci]'); if (k) T('cv.kunci', { id: id, kunci: k.getAttribute('data-cvkunci') === '1' }).then(function () { Toast.sukses('Akses CV diperbarui.'); ctx.segarkan(); }, tampilGalat);
        if (e.target.closest('#ct-buka')) bukaCatatan({ id: id, nama: d.nama }, (d.pendaftaran[d.pendaftaran.length - 1] || {}).id_program || '');
        if (e.target.closest('#cv-buka')) bukaEditorCv({ id: id, jenis: 'Siswa', admin: true });
      });
    });
  }
});
function bukaBerkas(idBerkas) {
  Berkas.ambil(idBerkas).then(function (b) {
    if (!b) return Toast.galat('Berkas tidak bisa dibuka.');
    if (/pdf/.test(b.mime)) { var w = window.open(); if (w) w.document.write('<iframe src="' + b.data + '" style="border:0;width:100%;height:100%"></iframe>'); return; }
    Modal.buka({ judul: b.nama || 'Berkas', lebar: 'lebar', isi: '<img alt="" src="' + b.data + '" style="width:100%;border-radius:12px">', kaki: '<a class="btn btn-garis" download="' + esc(b.nama || 'berkas') + '" href="' + b.data + '">' + ik('download') + ' Unduh</a><button class="btn btn-emas" data-tutup>Tutup</button>' });
  });
}

/* ================= LINK PENDAFTARAN ================= */
Router.daftar('link', {
  judul: 'Link Pendaftaran', sub: 'Peserta / Link', izin: 'link.lihat',
  muat: function () { return [['link.list', {}], ['program.list', {}], ['master.list', {}]]; },
  render: function (ctx) {
    return Promise.all([Q('link.list', {}), Q('program.list', {}), Q('master.list', {})]).then(function (h) {
      if (ctx.basi()) return;
      var semua = h[0], prog = h[1], M = h[2], st = ctx.st; st.hal = st.hal || 1;
      /* v1.4.5: link dibagi per tab — Siswa · Asesor & Instruktur · Penempatan */
      var TAB_LINK = [['Siswa', istilah('SISWA'), ['Siswa']], ['Tenaga', 'Asesor & ' + istilah('INSTRUKTUR'), ['Asesor', 'Instruktur']], ['Penempatan', 'Penempatan', ['Penempatan']]];
      if (App.set('MODUL_AKTIF').indexOf('penempatan') < 0 && !semua.some(function (l) { return l.jenis === 'Penempatan'; })) TAB_LINK.pop();
      st.tab = TAB_LINK.some(function (t) { return t[0] === (ctx.q.tab || st.tab); }) ? (ctx.q.tab || st.tab) : 'Siswa';
      var jenisTab = TAB_LINK.filter(function (t) { return t[0] === st.tab; })[0][2], daftar = semua.filter(function (l) { return jenisTab.indexOf(l.jenis || 'Siswa') > -1; });
      ctx.el.innerHTML = '<div class="judul-hal" style="margin-top:0"><h2>Link Pendaftaran</h2><span class="hitung">' + daftar.length + '</span><div class="kanan-aksi">' + (Sesi.boleh('link.kelola') ? '<button class="btn btn-emas kecil" id="l-baru">' + ik('plus') + ' Buat Link</button>' : '') + '</div></div>' +
        (!App.set('APP_URL') ? '<div class="pita-peringatan">' + ik('triangle-alert') + '<span>Alamat web belum diisi di Pengaturan → Identitas, jadi link memakai alamat halaman ini.</span></div>' : '') +
        '<div class="tab tab-link mb16" id="l-tab">' + TAB_LINK.map(function (t) { var n = semua.filter(function (l) { return t[2].indexOf(l.jenis || 'Siswa') > -1; }).length; return '<button data-ltab="' + t[0] + '" class="' + (st.tab === t[0] ? 'aktif' : '') + '">' + esc(t[1]) + ' <span class="pl abu">' + n + '</span></button>'; }).join('') + '</div><div id="tbl"></div>';
      var url = function (l) { return alamatLink(l); };
      var gambar = function () {
        $('#tbl', ctx.el).innerHTML = tabel({ baris: daftar, hal: st.hal, satuan: 'link', kosong: kosong('link', 'Belum ada link', 'Buat link lalu bagikan ke calon peserta.'),
          kolom: [{ label: 'Program / Judul', render: function (l) { return '<span class="utama">' + esc(l.judul) + '</span><span class="sub">' + esc(l.jenis) + ' · dibuat ' + fTgl(l.dibuat.slice(0, 10), 'pendek') + '</span>'; } },
            { label: 'Batas', render: function (l) { return l.berlaku_sampai ? fTgl(l.berlaku_sampai.slice(0, 10), 'pendek') + ', ' + fJam(l.berlaku_sampai) : 'Tanpa batas'; } },
            { label: 'Pendaftar', angka: true, render: function (l) { return l.jumlah_daftar; } },
            { label: 'Status', render: function (l) { return pill(l.status) + (l.riwayat_perpanjang.length ? '<span class="sub">Diperpanjang ' + l.riwayat_perpanjang.length + '×</span>' : ''); } },
            { label: 'Aksi', kls: 'aksi', render: function (l) { var u = esc(url(l)); return '<button class="aksi-pil" data-salin="' + u + '">Salin</button> <a class="btn btn-wa mini" target="_blank" rel="noopener" href="' + waLink('', 'Silakan daftar ' + l.judul + ' melalui link berikut: ' + url(l)).replace('wa.me/', 'wa.me/') + '">' + ik('message-circle', 's14') + ' WA</a> ' + (Sesi.boleh('link.kelola') ? '<button class="aksi-pil" data-ubah-link="' + l.id + '">' + ik('pencil', 's14') + ' Ubah</button> <button class="btn btn-hantu ikon kecil" data-menu-link="' + l.id + '" aria-label="Lainnya">' + ik('ellipsis-vertical', 's16') + '</button>' : ''); } }] });
      };
      gambar(); ikatTabel($('#tbl', ctx.el), st, { gambar: gambar });
      ctx.el.addEventListener('click', function (e) {
        var lt = e.target.closest('[data-ltab]'); if (lt) { st.tab = lt.getAttribute('data-ltab'); st.hal = 1; if (ctx.q.tab) history.replaceState(null, '', '#/link'); ctx.q.tab = ''; ctx.segarkan(); return; }
        var s = e.target.closest('[data-salin]'); if (s) salinTeks(s.getAttribute('data-salin'));
        var ul = e.target.closest('[data-ubah-link]'); if (ul) { formLink(prog, M, ctx, st.tab, daftar.filter(function (x) { return x.id === ul.getAttribute('data-ubah-link'); })[0]); return; }   // v1.7.0
        var m = e.target.closest('[data-menu-link]'); if (m) menuLink(daftar.filter(function (x) { return x.id === m.getAttribute('data-menu-link'); })[0], m, ctx);
      });
      var bb = $('#l-baru', ctx.el); if (bb) bb.onclick = function () { formLink(prog, M, ctx, st.tab); };
      if (ctx.q.baru && bb) { history.replaceState(null, '', '#/link'); formLink(prog, M, ctx, st.tab); }
    });
  }
});
/** l = link yang diubah (kosong = buat baru). Alamat link tidak berubah. */
function formLink(prog, M, ctx, tab, l) {
  var ubah = !!l, pakai = ubah && l.jumlah_daftar > 0;
  var awal = ubah ? l.jenis : tab === 'Tenaga' ? 'Asesor' : tab === 'Penempatan' ? 'Penempatan' : 'Siswa', cek = function (j) { return j === awal ? ' checked' : ''; };   // v1.4.5: jenis mengikuti tab yang dibuka
  var m = Modal.buka({ judul: ubah ? 'Ubah link pendaftaran' : 'Buat link pendaftaran', isi: (pakai ? '<div class="pita-info mb16">' + ik('info') + '<span>Sudah ada ' + l.jumlah_daftar + ' pendaftar, jadi jenis link tidak bisa diganti. Isian lain tetap bisa diubah.</span></div>' : '') + '<div class="kolom jarak-16"><div class="isian"><label>Untuk</label><div class="segmen" id="lj"><label><input type="radio" name="jenis" value="Siswa"' + cek('Siswa') + '>' + esc(istilah('SISWA')) + '</label><label><input type="radio" name="jenis" value="Asesor"' + cek('Asesor') + '>Asesor</label><label><input type="radio" name="jenis" value="Instruktur"' + cek('Instruktur') + '>' + esc(istilah('INSTRUKTUR')) + '</label>' + (App.set('MODUL_AKTIF').indexOf('penempatan') > -1 ? '<label><input type="radio" name="jenis" value="Penempatan"' + cek('Penempatan') + '>Penempatan kerja</label>' : '') + '</div></div>' +
    '<div class="isian" id="lp-prog"><label>' + esc(istilah('PROGRAM')) + '</label><select class="inp" id="lp">' + opsiProgram(prog.filter(function (p) { return p.status !== 'Selesai' || (ubah && p.id === l.id_program); }), ubah ? l.id_program : '', 'Pilih program…') + '</select></div>' +
    '<div class="isian sembunyi" id="lp-ppn"><label>Program penempatan</label><select class="inp" id="lpp"><option value="">Pilih…</option>' + (M.program_penempatan || []).map(function (p) { return '<option value="' + p.id + '"' + (ubah && l.id_program_penempatan === p.id ? ' selected' : '') + '>' + esc(p.nama) + '</option>'; }).join('') + '</select></div>' +
    '<div class="isian"><label>Judul (opsional)</label><input class="inp" id="lju" placeholder="Bawaan: nama program" value="' + esc(ubah ? l.judul_asli || '' : '') + '"></div>' +
    '<div class="isian"><label>Batas waktu</label><div class="kolom" style="gap:6px" id="lb">' + (ubah ? [['tetap', 'Tetap: ' + (l.berlaku_sampai ? fTgl(l.berlaku_sampai.slice(0, 10), 'pendek') + ', ' + fJam(l.berlaku_sampai) : 'tanpa batas')]] : []).concat([['h-1', 'H-1 pukul 23.59'], ['mulai', 'Hari mulai pukul 08.00'], ['tanpa', 'Tanpa batas'], ['kustom', 'Tanggal & jam sendiri']]).map(function (x, i) { return '<label class="cek"><input type="radio" name="batas" value="' + x[0] + '"' + (i ? '' : ' checked') + '> ' + x[1] + '</label>'; }).join('') + '<input class="inp sembunyi" type="datetime-local" id="lk"></div></div>' +
    '<label class="cek"><input type="checkbox" id="la"' + (ubah && l.izinkan_akun !== 'Ya' ? '' : ' checked') + '> Izinkan calon peserta membuat akun dari link ini</label></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="l-ok">' + (ubah ? 'Simpan perubahan' : 'Buat Link') + '</button>' });
  if (pakai) $$('input[name=jenis]', m.el).forEach(function (x) { x.disabled = true; });
  var aturLink = function () { var j = $('input[name=jenis]:checked', m.el).value; $('#lp-prog', m.el).classList.toggle('sembunyi', j !== 'Siswa'); $('#lp-ppn', m.el).classList.toggle('sembunyi', j !== 'Penempatan'); $('#lk', m.el).classList.toggle('sembunyi', $('input[name=batas]:checked', m.el).value !== 'kustom'); };
  m.el.addEventListener('change', aturLink); aturLink();
  $('#l-ok', m.el).onclick = function () {
    var p = { jenis: $('input[name=jenis]:checked', m.el).value, id_program: $('#lp', m.el).value, id_program_penempatan: $('#lpp', m.el).value, judul: $('#lju', m.el).value, batas_mode: $('input[name=batas]:checked', m.el).value, berlaku_sampai: $('#lk', m.el).value, izinkan_akun: $('#la', m.el).checked };
    if (ubah) { p.id = l.id; sibuk(this, function () { return T('link.simpan', p).then(function () { m.tutup(); Toast.sukses('Link diubah. Alamatnya tetap sama.'); ctx.segarkan(); }, tampilGalat); }); return; }
    sibuk(this, function () { return T('link.simpan', p).then(function (r) { m.tutup(); var u = alamatLink(r); Modal.buka({ judul: 'Link siap dibagikan', isi: '<div class="inp" style="display:flex;align-items:center;height:auto;padding:12px 16px;border-radius:12px;word-break:break-all">' + esc(u) + '</div><div class="tengah mt16">' + qrSvg(u, 160) + '</div>', kaki: '<button class="btn btn-garis" onclick="salinTeks(\'' + esc(u) + '\')">' + ik('copy') + ' Salin</button><a class="btn btn-wa" target="_blank" rel="noopener" href="' + waLink('', 'Silakan mendaftar melalui link berikut: ' + u) + '">' + ik('message-circle') + ' Kirim lewat WhatsApp</a>' }); ctx.segarkan(); }, tampilGalat); });
  };
}
function menuLink(l, btn, ctx) {
  var r = btn.getBoundingClientRect(), m = document.createElement('div'); m.className = 'menu-pop';
  m.style.top = (pxUi(r.bottom + window.scrollY) + 4) + 'px'; m.style.left = Math.max(8, pxUi(r.right) - 220) + 'px';
  m.innerHTML = '<button data-a="perpanjang">' + ik('calendar-plus') + 'Perpanjang</button><button data-a="' + (l.status === 'Nonaktif' ? 'aktif' : 'nonaktif') + '">' + ik(l.status === 'Nonaktif' ? 'circle-play' : 'circle-pause') + (l.status === 'Nonaktif' ? 'Aktifkan' : 'Nonaktifkan') + '</button><button data-a="qr">' + ik('qr-code') + 'Kode QR</button><button data-a="hapus" style="color:var(--c-merah)">' + ik('trash-2') + 'Hapus</button>';
  document.body.appendChild(m); setTimeout(function () { document.addEventListener('click', function t(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', t); } }); }, 0);
  m.onclick = function (e) {
    var a = (e.target.closest('[data-a]') || {}).getAttribute ? e.target.closest('[data-a]').getAttribute('data-a') : null; if (!a) return; m.remove();
    if (a === 'perpanjang') { var md = Modal.buka({ judul: 'Perpanjang link', isi: '<div class="isian"><label>Berlaku sampai</label><input class="inp" type="datetime-local" id="pj"></div><p class="redup kecil mt8">Perpanjangan tercatat beserta nama Anda.</p>', kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pj-ok">Perpanjang</button>' }); $('#pj-ok', md.el).onclick = function () { sibuk(this, function () { return T('link.perpanjang', { id: l.id, batas_mode: 'kustom', berlaku_sampai: $('#pj', md.el).value }).then(function () { md.tutup(); Toast.sukses('Link diperpanjang.'); ctx.segarkan(); }, tampilGalat); }); }; }
    if (a === 'aktif' || a === 'nonaktif') T('link.aktif', { id: l.id, aktif: a === 'aktif' }).then(function () { ctx.segarkan(); }, tampilGalat);
    if (a === 'qr') { var u = alamatLink(l); Modal.buka({ judul: 'Kode QR pendaftaran', isi: '<div class="tengah">' + qrSvg(u, 240) + '<p class="redup kecil mt8">' + esc(l.judul) + '</p></div>' }); }
    if (a === 'hapus') konfirmasi('Hapus link?', 'Link tidak bisa dipakai lagi.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('link.hapus', { id: l.id }).then(function () { ctx.segarkan(); }, tampilGalat); });
  };
}

/* ================= PERSETUJUAN NIK GANDA ================= */
Router.daftar('nik', {
  judul: 'Persetujuan NIK Ganda', sub: 'Peserta / Antrean', izin: 'nik.putus', muat: function () { return [['nik.list', {}]]; },
  render: function (ctx) {
    return Q('nik.list', {}).then(function (d) {
      if (ctx.basi()) return;
      var tunggu = d.filter(function (x) { return !x.keputusan; }), selesai = d.filter(function (x) { return x.keputusan; });
      var label = { nama: 'Nama', tempat_lahir: 'Tempat lahir', tanggal_lahir: 'Tanggal lahir', jenis_kelamin: 'Jenis kelamin', alamat_ktp: 'Alamat', kab_kota: 'Kab/Kota', no_hp: 'No. HP', email: 'Email', pendidikan: 'Pendidikan' };
      ctx.el.innerHTML = '<div class="pita-info mb16">' + ik('info') + '<span>NIK yang sama dalam masa deteksi (' + esc(App.set('MASA_DETEKSI_NIK_HARI') || '30') + ' hari, diatur di Pengaturan) masuk ke sini. Kolom yang berbeda disorot emas.</span></div>' +
        (tunggu.length ? tunggu.map(function (x) {
          return '<div class="kartu mb16"><div class="baris antara mb16"><div><b>NIK ' + esc(x.nik_samar) + '</b> <span class="pl kuning">Menunggu</span><div class="redup kecil">Masuk ' + esc(x.dibuat) + (x.program ? ' · ' + esc(x.program) : '') + '</div></div><span class="chip abu">Dalam masa deteksi</span></div>' +
            '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Isian</th><th>Data lama</th><th>Data baru</th></tr></thead><tbody>' + Object.keys(label).map(function (k) { var beda = String(x.lama[k] || '') !== String(x.baru[k] || ''); return '<tr' + (beda ? ' style="background:var(--t-emas)"' : '') + '><td class="redup">' + label[k] + '</td><td>' + esc(x.lama[k] || '–') + '</td><td class="tebal">' + esc(x.baru[k] || '–') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
            '<div class="baris bungkus mt16" style="justify-content:flex-end"><button class="btn btn-bahaya-garis kecil" data-putus="tolak" data-id="' + x.id + '">Tolak</button><button class="btn btn-garis kecil" data-putus="tambah" data-id="' + x.id + '">Tambah pendaftaran ke data lama</button><button class="btn btn-emas kecil" data-putus="perbarui" data-id="' + x.id + '">Perbarui data lama</button></div></div>';
        }).join('') : '<div class="kartu">' + kosong('id-card', 'Tidak ada antrean', 'Semua NIK ganda sudah diputuskan.') + '</div>') +
        (selesai.length ? '<div class="judul-hal"><h2>Riwayat keputusan</h2></div>' + tabel({ baris: selesai, per: 10, kolom: [{ label: 'NIK', k: 'nik_samar' }, { label: 'Nama', render: function (x) { return namaKlik(x.lama.nama, x.id_lama); } }, { label: 'Keputusan', k: 'keputusan' }, { label: 'Oleh', render: function (x) { return esc(x.pemutus || 'sistem') + '<span class="sub">' + esc(x.waktu_putus || '') + '</span>'; } }] }) : '');
      ctx.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-putus]'); if (!b) return;
        var k = b.getAttribute('data-putus'), lanjut = function (alasan) { return T('nik.putus', { id: b.getAttribute('data-id'), keputusan: k, alasan: alasan || '' }).then(function () { Toast.sukses('Keputusan tersimpan.'); ctx.segarkan(); }, tampilGalat); };
        if (k === 'tolak') konfirmasi('Tolak data masuk?', 'Data baru tidak disimpan.', { bahaya: true, ya: 'Tolak', alasan: 'Alasan penolakan' }).then(function (a) { if (a) lanjut(a); });
        else sibuk(b, function () { return lanjut(); });
      });
    });
  }
});
