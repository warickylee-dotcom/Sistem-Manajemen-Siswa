/* =====================================================================
   Fitur v1.1
   1. Impor data peserta dari Excel/CSV (pindai dulu, lalu impor bertahap)
   2. Surat keterangan sebagai siswa (nomor otomatis + QR verifikasi)
   3. Studio desain sertifikat (latar PDF/JPG/PNG/PowerPoint, elemen bisa digeser)
   ===================================================================== */

/* ---------- Tab bersama halaman sertifikat ---------- */
function tabSertifikat(aktif) {
  var t = [['sertifikat', 'Sertifikat', 'sertifikat.lihat'], ['sertifikat-nomor', 'Daftar Nomor', 'sertifikat.lihat'], ['sertifikat-desain', 'Desain Sertifikat', 'sertifikat.desain'], ['sertifikat-unit', 'Unit Kompetensi', ['sertifikat.desain', 'program.kelola']], ['surat', 'Surat Keterangan', ['surat.terbit', 'siswa.lihat']]]
    .filter(function (x) { return Sesi.boleh(x[2]); });
  if (t.length < 2) return '';
  return '<div class="tab">' + t.map(function (x) { return '<a href="#/' + x[0] + '" class="' + (x[0] === aktif ? 'aktif' : '') + '">' + x[1] + '</a>'; }).join('') + '</div>';
}
function samarNikLayar(n) { n = String(n || ''); return n.length >= 10 ? n.slice(0, 6) + '••••••' + n.slice(-4) : n; }

/* =====================================================================
   1. IMPOR EXCEL
   ===================================================================== */
/** [kunci server, judul kolom template, contoh, sinonim judul kolom (huruf kecil)] */
var KOLOM_IMPOR_UI = [
  ['nik', 'NIK', '3271015005990001', ['nik', 'no ktp', 'nomor ktp', 'no nik', 'nomor nik', 'nomor induk kependudukan', 'ktp']],
  ['nama', 'Nama Lengkap', 'Contoh Siti Rahmawati', ['nama', 'nama lengkap', 'nama peserta', 'nama siswa', 'nama sesuai ktp']],
  ['tempat_lahir', 'Tempat Lahir', 'Medan', ['tempat lahir', 'tmp lahir', 'kota lahir']],
  ['tanggal_lahir', 'Tanggal Lahir', '1999-05-10', ['tanggal lahir', 'tgl lahir', 'tgl lhr', 'tanggal lhr']],
  ['jenis_kelamin', 'Jenis Kelamin', 'Perempuan', ['jenis kelamin', 'jk', 'l/p', 'gender', 'kelamin', 'sex']],
  ['agama', 'Agama', 'Islam', ['agama']],
  ['pendidikan', 'Pendidikan Terakhir', 'SMA/SMK', ['pendidikan', 'pendidikan terakhir', 'ijazah terakhir']],
  ['jurusan_pendidikan', 'Jurusan', 'IPA', ['jurusan', 'jurusan pendidikan', 'program studi', 'prodi']],
  ['alamat_ktp', 'Alamat KTP', 'Jl. Contoh No. 1', ['alamat', 'alamat ktp', 'alamat sesuai ktp', 'alamat lengkap']],
  ['provinsi', 'Provinsi', 'Sumatera Utara', ['provinsi', 'prov', 'propinsi']],
  ['kab_kota', 'Kabupaten/Kota', 'Kota Medan', ['kabupaten/kota', 'kab/kota', 'kabupaten', 'kota', 'kab kota', 'kota/kabupaten']],
  ['kode_pos', 'Kode Pos', '20112', ['kode pos', 'kodepos']],
  ['domisili_sama', 'Domisili Sama Dengan KTP', 'Ya', ['domisili sama', 'domisili sama dengan ktp', 'domisili sesuai ktp']],
  ['alamat_domisili', 'Alamat Domisili', '', ['alamat domisili', 'domisili', 'alamat tinggal']],
  ['no_hp', 'No. HP/WA', '081234567890', ['no hp', 'nomor hp', 'hp', 'no wa', 'nomor wa', 'whatsapp', 'no hp/wa', 'telepon', 'no telp', 'no telepon', 'handphone']],
  ['email', 'Email', 'contoh@email.com', ['email', 'e mail', 'surel', 'alamat email']],
  ['disabilitas', 'Disabilitas', 'Tidak', ['disabilitas', 'penyandang disabilitas']],
  ['jenis_disabilitas', 'Jenis Disabilitas', '', ['jenis disabilitas']],
  ['bpjs_jkk_jkm', 'BPJS Ketenagakerjaan', 'Ya', ['bpjs', 'bpjs ketenagakerjaan', 'bpjs jkk jkm', 'bpjs jkk/jkm', 'bpjs tk']],
  ['punya_siapkerja', 'Punya Akun SIAPkerja', 'Tidak', ['siapkerja', 'punya siapkerja', 'akun siapkerja', 'punya akun siapkerja']],
  ['email_siapkerja', 'Email SIAPkerja', '', ['email siapkerja', 'email akun siapkerja']],
  ['judul_profesi', 'Judul Profesi', '', ['profesi', 'judul profesi']]
];
var NIK_CONTOH = '3271015005990001';
var BULAN_ID = { jan: 1, januari: 1, feb: 2, februari: 2, peb: 2, mar: 3, maret: 3, apr: 4, april: 4, mei: 5, may: 5, jun: 6, juni: 6, jul: 7, juli: 7, agu: 8, agt: 8, ags: 8, agustus: 8, aug: 8,
  sep: 9, sept: 9, september: 9, okt: 10, oktober: 10, oct: 10, nov: 11, nop: 11, november: 11, des: 12, desember: 12, dec: 12 };
function normKepala(s) { return String(s || '').toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[_\-.:*#]/g, ' ').replace(/\s+/g, ' ').trim(); }
/** Cocokkan judul kolom berkas dengan kolom aplikasi. Mengembalikan { indeksKolom: kunci } */
function petakanKolom(kolom) {
  var peta = {}, dipakai = {};
  kolom.forEach(function (h, i) {
    var n = normKepala(h); if (!n) return;
    for (var j = 0; j < KOLOM_IMPOR_UI.length; j++) {
      var d = KOLOM_IMPOR_UI[j];
      if (dipakai[d[0]]) continue;
      if (normKepala(d[1]) === n || d[0].replace(/_/g, ' ') === n || d[3].indexOf(n) > -1) { peta[i] = d[0]; dipakai[d[0]] = true; break; }
    }
  });
  return peta;
}
function tglImpor(v, angka) {
  var s = String(v == null ? '' : v).trim(), x, y, m, d; if (!s) return '';
  if (angka || /^\d{4,5}(\.\d+)?$/.test(s)) { var n = Number(s); if (n > 60 && n < 80000) return new Date(Date.UTC(1899, 11, 30) + Math.floor(n) * 864e5).toISOString().slice(0, 10); }
  if ((x = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/))) { y = +x[1]; m = +x[2]; d = +x[3]; }
  else if ((x = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/))) { d = +x[1]; m = +x[2]; y = +x[3]; }
  else if ((x = s.toLowerCase().replace(/,/g, ' ').match(/^(\d{1,2})[\s\-]+([a-z]+)\.?[\s\-]+(\d{2,4})$/)) && BULAN_ID[x[2]]) { d = +x[1]; m = BULAN_ID[x[2]]; y = +x[3]; }
  else return s;
  if (y < 100) y += y > new Date().getFullYear() % 100 ? 1900 : 2000;
  if (m < 1 || m > 12 || d < 1 || d > 31) return s;
  return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
}
function jkImpor(v) { var s = String(v || '').trim().toLowerCase().replace(/\.$/, ''); if (/^(l|lk|laki|laki-laki|laki laki|lelaki|pria|male|m)$/.test(s)) return 'Laki-laki'; if (/^(p|pr|perempuan|wanita|female|f|w)$/.test(s)) return 'Perempuan'; return String(v || '').trim(); }
function yaImpor(v) { var s = String(v || '').trim().toLowerCase(); if (/^(ya|y|yes|iya|1|true|sudah|ada|benar|punya)$/.test(s)) return 'Ya'; if (/^(tidak|t|no|n|0|false|belum|tidak ada|tdk|bukan|-)$/.test(s)) return 'Tidak'; return String(v || '').trim(); }
/** Ubah satu baris berkas menjadi data siswa. Mengembalikan { data, galat } */
function barisImpor(baris, peta, angka, bi, nomor) {
  var o = { _baris: nomor }, galat = '';
  Object.keys(peta).forEach(function (i) {
    var k = peta[i], v = baris[i] == null ? '' : String(baris[i]).trim(), num = !!angka[bi + ',' + i];
    if (k === 'nik') {
      if (/e\+?\d+$/i.test(v)) { galat = 'NIK tersimpan sebagai angka di Excel (tampil seperti 3,27E+15) sehingga digit belakangnya hilang. Ubah kolom NIK menjadi Teks lalu ketik ulang NIK.'; v = ''; }
      else { v = v.replace(/\D/g, ''); if (num && v.length === 16 && /0$/.test(v)) galat = 'NIK diketik sebagai angka di Excel, digit ke-16 kemungkinan berubah menjadi 0. Ubah kolom NIK menjadi Teks lalu ketik ulang NIK.'; }
      if (v === NIK_CONTOH) galat = 'Baris contoh dari template. Hapus baris ini.';
    } else if (k === 'tanggal_lahir') v = tglImpor(v, num);
    else if (k === 'jenis_kelamin') v = jkImpor(v);
    else if (k === 'domisili_sama' || k === 'disabilitas' || k === 'bpjs_jkk_jkm' || k === 'punya_siapkerja') v = yaImpor(v);
    else if (k === 'no_hp') { v = v.replace(/[^\d+]/g, ''); if (/^8\d{7,12}$/.test(v)) v = '0' + v; }
    else if (k === 'kode_pos') v = v.replace(/\D/g, '');
    else if (k === 'email' || k === 'email_siapkerja') v = v.toLowerCase();
    o[k] = v;
  });
  if (!o.domisili_sama && o.alamat_ktp && !o.alamat_domisili) o.domisili_sama = 'Ya';
  return { data: o, galat: galat };
}
function templateImpor() {
  Xlsx.unduh('Template-Impor-' + istilah('SISWA'), 'Peserta', KOLOM_IMPOR_UI.map(function (d) { return d[1]; }), [KOLOM_IMPOR_UI.map(function (d) { return d[2]; })], { langsung: true, teks: true });
  Toast.info('Template terunduh. Hapus baris contoh, lalu isi satu peserta per baris.');
}

Router.daftar('siswa-impor', {
  judul: function () { return 'Impor Data ' + istilah('SISWA'); }, sub: 'Peserta / Impor Excel', izin: 'siswa.tambah',
  muat: function () { return [['program.list', {}], ['unggahan.list', {}]]; },
  render: function (ctx) {
    var st = ctx.st;
    return Promise.all([Q('program.list', {}), Q('unggahan.list', {})]).then(function (h) {
      if (ctx.basi()) return;
      var prog = h[0] || [], riwayat = h[1] || [], bolehProg = Sesi.boleh('program.peserta');
      ctx.el.innerHTML = '<div class="judul-hal"><h2>Impor dari Excel</h2><div class="kanan-aksi"><a class="btn btn-garis kecil" href="#/siswa">' + ik('arrow-left') + ' Data ' + esc(istilah('SISWA')) + '</a></div></div>' +
        '<div class="grid ' + (bolehProg ? 'g3' : 'g2') + ' impor-langkah">' +
          '<div class="kartu"><span class="no-langkah">1</span><h3>Siapkan berkas</h3><p class="redup kecil">Pakai template agar kolom NIK, No. HP, dan kode pos berformat Teks (angka 0 dan digit NIK tidak hilang). Berkas Excel lama juga bisa dipakai selama judul kolomnya mirip, misalnya "Nama", "NIK", "Tgl Lahir", "JK".</p><button class="btn btn-garis mt8" id="imp-template">' + ik('download') + ' Unduh template</button></div>' +
          '<div class="kartu"><span class="no-langkah">2</span><h3>Pilih berkas</h3><label class="unggah" id="imp-zona"><span class="pratinjau">' + ik('file-spreadsheet') + '</span><span class="tumbuh"><b style="display:block;font-size:13.5px;overflow-wrap:anywhere" id="imp-nama">Pilih .xlsx atau .csv</b><small class="redup" style="display:block">Baris pertama berisi judul kolom. Maksimal 2.000 baris per berkas.</small></span><input type="file" id="imp-file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"></label><div id="imp-kolom" class="mt8"></div></div>' +
          (bolehProg ? '<div class="kartu"><span class="no-langkah">3</span><h3>Daftarkan ke ' + esc(istilah('PROGRAM').toLowerCase()) + ' (opsional)</h3><select class="inp" id="imp-prog">' + opsiProgram(prog, st.prog || '', 'Tidak didaftarkan') + '</select><select class="inp mt8" id="imp-status"><option>Terdaftar</option><option>Diterima</option></select><p class="redup kecil mt8">' + esc(istilah('SISWA')) + ' yang sudah ada (NIK sama) tidak digandakan. Hanya kolom yang masih kosong yang dilengkapi.</p></div>' : '') +
        '</div><div id="imp-hasil" class="mt24"></div>' +
        '<div class="judul-hal mt24"><h2>Riwayat Unggahan</h2></div><div id="imp-riwayat"></div>';
      $('#imp-riwayat', ctx.el).innerHTML = tabel({ baris: riwayat, tanpaKaki: riwayat.length <= 25, satuan: 'unggahan', kosong: kosong('history', 'Belum ada unggahan', 'Riwayat impor Excel akan tampil di sini.'),
        kolom: [{ label: 'Waktu', render: function (r) { return esc(String(r.waktu || '').slice(0, 16)); } }, { label: 'Berkas', render: function (r) { return '<span class="utama">' + esc(r.nama_berkas || '–') + '</span>' + (r.program ? '<span class="sub">' + esc(r.program) + '</span>' : ''); } },
          { label: 'Pengunggah', k: 'pengunggah' }, { label: 'Baru', angka: true, render: function (r) { return fAngka(r.masuk || 0); } }, { label: 'Dilengkapi', angka: true, render: function (r) { return fAngka(r.diperbarui || 0); } }, { label: 'Ditolak', angka: true, render: function (r) { return r.ditolak > 0 ? '<span class="teks-merah">' + fAngka(r.ditolak) + '</span>' : '0'; } }] });
      $('#imp-template', ctx.el).onclick = templateImpor;
      var berkas = null;
      var gambarHasil = function () {
        var el = $('#imp-hasil', ctx.el); if (!berkas) { el.innerHTML = ''; return; }
        var semua = berkas.baris, hit = { baru: 0, ada: 0, salah: 0, ganda: 0 };
        semua.forEach(function (r) { hit[r.status] = (hit[r.status] || 0) + 1; });
        var siap = hit.baru + hit.ada, saring = st.saringImp || '';
        var tampil = semua.filter(function (r) { return !saring || (saring === 'masalah' ? (r.status === 'salah' || r.status === 'ganda') : r.status === saring); });
        el.innerHTML = '<div class="kartu"><div class="baris antara bungkus" style="gap:12px"><div><h3>Hasil pemeriksaan</h3><p class="redup kecil">Belum ada data yang disimpan. Periksa daftar di bawah, lalu tekan Impor.</p></div>' +
          '<div class="baris bungkus"><span class="chip hijau">' + hit.baru + ' baru</span><span class="chip navy">' + hit.ada + ' sudah ada</span><span class="chip merah">' + (hit.salah + hit.ganda) + ' bermasalah</span></div></div>' +
          '<div class="baris bungkus mt16"><div class="segmen">' + [['', 'Semua'], ['baru', 'Baru'], ['ada', 'Sudah ada'], ['masalah', 'Bermasalah']].map(function (x) { return '<button type="button" data-saring="' + x[0] + '" class="' + (saring === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><span class="tumbuh"></span>' +
          (hit.salah + hit.ganda ? '<button class="btn btn-garis kecil" id="imp-unduh-salah">' + ik('download', 's16') + ' Unduh baris bermasalah</button>' : '') +
          '<button class="btn btn-emas" id="imp-jalan"' + (siap ? '' : ' disabled') + '>' + ik('upload') + ' Impor ' + fAngka(siap) + ' baris</button></div>' +
          '<div id="imp-progres" class="mt16" hidden><div class="progres"><i style="width:0%"></i></div><div class="redup kecil mt8" id="imp-progres-teks"></div></div></div>' +
          '<div id="imp-tabel" class="mt16"></div>';
        $('#imp-tabel', el).innerHTML = tabel({ baris: tampil, hal: st.halImp || 1, per: 50, idKey: '_baris', satuan: 'baris', kosong: kosong('check-circle', 'Tidak ada baris di kelompok ini', ''),
          kolom: [{ label: 'Baris', render: function (r) { return String(r._baris); } }, { label: 'Nama', render: function (r) { return '<span class="utama">' + esc(r.data.nama || '–') + '</span><span class="sub">' + esc(samarNikLayar(r.data.nik)) + '</span>'; } },
            { label: 'Status', render: function (r) { return '<span class="pl ' + { baru: 'hijau', ada: 'navy', salah: 'merah', ganda: 'kuning' }[r.status] + '">' + { baru: 'Baru', ada: 'Sudah ada', salah: 'Ditolak', ganda: 'Ganda' }[r.status] + '</span>'; } },
            { label: 'Keterangan', render: function (r) { return esc(r.pesan || (r.status === 'baru' ? 'Akan ditambahkan' : '')); } }] });
      };
      var pindai = function (file) {
        $('#imp-nama', ctx.el).textContent = file.name; $('#imp-kolom', ctx.el).innerHTML = '<span class="redup kecil">Membaca berkas…</span>';
        bacaTabelBerkas(file).then(function (t) {
          if (!t.baris.length) throw new Error('Berkas kosong. Pastikan baris pertama judul kolom dan data mulai baris kedua.');
          if (t.baris.length > 2000) throw new Error('Berkas berisi ' + fAngka(t.baris.length) + ' baris. Pecah menjadi beberapa berkas, maksimal 2.000 baris per berkas.');
          var peta = petakanKolom(t.kolom), dikenal = {}; Object.keys(peta).forEach(function (i) { dikenal[peta[i]] = t.kolom[i]; });
          var abaikan = t.kolom.filter(function (k, i) { return k && !peta[i]; });
          $('#imp-kolom', ctx.el).innerHTML = '<div class="kecil"><b>' + Object.keys(peta).length + ' kolom dikenali.</b>' + (abaikan.length ? ' <span class="redup">Diabaikan: ' + esc(abaikan.slice(0, 8).join(', ')) + (abaikan.length > 8 ? ', …' : '') + '</span>' : '') + '</div>';
          if (!dikenal.nik || !dikenal.nama) throw new Error('Kolom ' + (!dikenal.nama ? '"Nama"' : '"NIK"') + ' tidak ditemukan. Ubah judul kolom sesuai template.');
          var hasil = t.baris.map(function (b, bi) { var x = barisImpor(b, peta, t.angka, bi, t.nomor[bi]); return { _baris: x.data._baris, data: x.data, galat: x.galat }; });
          var kirim = hasil.filter(function (r) { return !r.galat; }).map(function (r) { return r.data; });
          var idProg = bolehProg ? $('#imp-prog', ctx.el).value : '';
          return (kirim.length ? API.panggil('siswa.imporPindai', { rows: kirim, id_program: idProg }) : Promise.resolve([])).then(function (cek) {
            var peta2 = {}; (cek || []).forEach(function (c) { peta2[c.baris] = c; });
            hasil.forEach(function (r) { if (r.galat) { r.status = 'salah'; r.pesan = r.galat; } else { var c = peta2[r._baris] || {}; r.status = c.status || 'salah'; r.pesan = c.pesan || ''; } });
            berkas = { nama: file.name, kolom: t.kolom, mentah: t.baris, baris: hasil }; st.saringImp = ''; st.halImp = 1; gambarHasil();
          });
        }).catch(function (er) { berkas = null; gambarHasil(); $('#imp-kolom', ctx.el).innerHTML = '<div class="pita-info merah kecil">' + ik('alert-triangle', 's16') + '<span>' + esc(er.message || 'Berkas tidak bisa dibaca.') + '</span></div>'; });
      };
      $('#imp-file', ctx.el).onchange = function () { var f = this.files[0]; if (f) pindai(f); this.value = ''; };
      if (bolehProg) $('#imp-prog', ctx.el).onchange = function () { st.prog = this.value; if (berkas) Toast.info('Pilih ulang berkas agar pemeriksaan memakai program ini.'); };
      var jalankan = function (btn) {
        var siap = berkas.baris.filter(function (r) { return r.status === 'baru' || r.status === 'ada'; }).map(function (r) { return r.data; });
        var idProg = bolehProg ? $('#imp-prog', ctx.el).value : '', status = bolehProg ? $('#imp-status', ctx.el).value : '';
        var total = { masuk: 0, diperbarui: 0, ditolak: 0, didaftarkan: 0 }, idUnggah = '', ke = 0, paket = [];
        for (var i = 0; i < siap.length; i += 100) paket.push(siap.slice(i, i + 100));
        var pg = $('#imp-progres', ctx.el); pg.hidden = false;
        var langkah = function () {
          $('i', pg).style.width = Math.round(ke * 100 / paket.length) + '%'; $('#imp-progres-teks', ctx.el).textContent = 'Menyimpan ' + fAngka(Math.min(siap.length, ke * 100)) + ' dari ' + fAngka(siap.length) + ' baris…';
          if (ke >= paket.length) return Promise.resolve();
          return T('siswa.impor', { rows: paket[ke], id_program: idProg, status: status, nama_berkas: berkas.nama, id_unggahan: idUnggah }, { diam: true, batasMs: 120000 }).then(function (r) {
            idUnggah = r.id_unggahan; ['masuk', 'diperbarui', 'ditolak', 'didaftarkan'].forEach(function (k) { total[k] += r[k] || 0; }); ke++; return langkah();
          });
        };
        sibuk(btn, function () {
          return langkah().then(function () {
            Modal.buka({ judul: 'Impor selesai', isi: '<div class="grid g2" style="gap:12px">' + [['Baru ditambahkan', total.masuk, 'hijau'], ['Dilengkapi', total.diperbarui, 'navy'], ['Ditolak', total.ditolak, 'merah'], ['Didaftarkan ke program', total.didaftarkan, 'emas']].map(function (x) { return '<div class="kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis)"><div class="redup kecil">' + x[0] + '</div><div style="font:700 26px var(--f-judul)">' + fAngka(x[1]) + '</div></div>'; }).join('') + '</div>' +
              '<p class="redup kecil mt16">Riwayat tercatat di bagian Riwayat Unggahan. Mengimpor ulang berkas yang sama aman: data yang sudah ada tidak digandakan.</p>', kaki: '<a class="btn btn-garis" href="#/siswa" data-tutup>Lihat data ' + esc(istilah('SISWA').toLowerCase()) + '</a><button class="btn btn-emas" data-tutup>Selesai</button>' });
            berkas = null; ctx.segarkan();
          }, function (er) {
            $('#imp-progres-teks', ctx.el).innerHTML = '<span class="teks-merah">Berhenti di paket ke-' + (ke + 1) + ': ' + esc(er.message) + '</span> ' + fAngka(ke * 100) + ' baris sudah tersimpan. Ulangi impor berkas yang sama; data yang sudah masuk tidak akan digandakan.';
          });
        });
      };
      ctx.el.addEventListener('click', function (e) {
        var s = e.target.closest('[data-saring]'); if (s) { st.saringImp = s.getAttribute('data-saring'); st.halImp = 1; gambarHasil(); return; }
        var hb = e.target.closest('#imp-tabel [data-hlm]'); if (hb && !hb.disabled) { st.halImp = +hb.getAttribute('data-hlm'); gambarHasil(); return; }
        if (e.target.closest('#imp-jalan')) { jalankan(e.target.closest('#imp-jalan')); return; }
        if (e.target.closest('#imp-unduh-salah')) {
          var buruk = berkas.baris.map(function (r, i) { return { r: r, m: berkas.mentah[i] }; }).filter(function (x) { return x.r.status === 'salah' || x.r.status === 'ganda'; });
          Xlsx.unduh('Baris-bermasalah-' + berkas.nama.replace(/\.\w+$/, ''), 'Perbaiki', berkas.kolom.concat(['Alasan ditolak']), buruk.map(function (x) { return berkas.kolom.map(function (k, i) { return x.m[i] == null ? '' : String(x.m[i]); }).concat([x.r.pesan]); }), { langsung: true, teks: true });
        }
      });
    });
  }
});

/* =====================================================================
   2. SURAT KETERANGAN SISWA
   ===================================================================== */
/** Dialog terbitkan surat. awal (opsional): { id_siswa, nama, pendaftaran:[{id_program, program, status}] } */
function dialogSurat(awal, selesai) {
  var bolehTtd = Sesi.boleh('cetak.stempel');
  Promise.all([awal ? null : Q('siswa.list', {}), awal ? null : Q('program.list', {}), bolehTtd ? Q('ttd.list', {}) : null]).then(function (h) {
    var daftar = h[0] ? barisSiswa(h[0]) : [], prog = h[1] || [], ttd = h[2] || [], pilih = awal ? { id: awal.id_siswa, nama: awal.nama } : null, q = '';
    var opsiProg = function () {
      var p = awal ? (awal.pendaftaran || []).map(function (r) { return { id: r.id_program, nama: r.program, status: r.status }; })
        : prog.filter(function (x) { return pilih && String(pilih.program_ids || '').split(',').indexOf(x.id) > -1; }).map(function (x) { return { id: x.id, nama: x.nama }; });
      return '<option value="">Tanpa ' + esc(istilah('PROGRAM').toLowerCase()) + ' (keterangan umum)</option>' + p.map(function (x, i) { return '<option value="' + esc(x.id) + '"' + (i === p.length - 1 ? ' selected' : '') + '>' + esc(x.nama) + (x.status ? ' · ' + esc(x.status) : '') + '</option>'; }).join('');
    };
    var m = Modal.buka({ judul: 'Buat surat keterangan', lebar: 'lebar', isi: '<div data-tanpa-kapital>' +
      (awal ? '<div class="isian"><label>' + esc(istilah('SISWA')) + '</label><div class="inp" style="display:flex;align-items:center">' + esc(awal.nama) + '</div></div>'
        : '<div class="isian"><label>' + esc(istilah('SISWA')) + ' *</label><input class="inp" id="sk-q" placeholder="Ketik nama atau NIK tersamar…" autocomplete="off"><div id="sk-hasil" class="sk-hasil"></div></div>') +
      '<div class="grid g2 mt16"><div class="isian"><label>' + esc(istilah('PROGRAM')) + '</label><select class="inp" id="sk-prog">' + opsiProg() + '</select></div>' +
      '<div class="isian"><label>Tanggal surat</label><input class="inp" type="date" id="sk-tgl" value="' + hariIni() + '"></div></div>' +
      '<div class="isian mt16"><label>Keperluan</label><input class="inp" id="sk-perlu" maxlength="200" placeholder="Contoh: melamar pekerjaan, pengajuan visa, beasiswa"><small class="redup">Kosongkan bila untuk dipergunakan sebagaimana mestinya.</small></div>' +
      (bolehTtd ? '<div class="isian mt16"><label>Penanda tangan</label><select class="inp" id="sk-ttd"><option value="">' + esc(App.set('DIREKTUR') || 'Pimpinan') + ' (tanpa tanda tangan digital)</option>' + ttd.map(function (t, i) { return '<option value="' + esc(t.id) + '"' + (i === 0 ? ' selected' : '') + '>' + esc(t.nama + ' · ' + t.jabatan) + '</option>'; }).join('') + '</select><small class="redup">Tanda tangan & stempel bisa diatur lagi di layar cetak.</small></div>' : '') +
      '<p class="redup kecil mt16">Nomor surat dibuat otomatis (' + esc(App.set('POLA_SURAT') || '{urut3}/SKET/{romawi}/{tahun}') + ') dan dilengkapi QR untuk memeriksa keaslian.</p></div>',
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="sk-ok">' + ik('printer', 's16') + ' Terbitkan & cetak</button>' });
    var gambarHasil = function () {
      var el = $('#sk-hasil', m.el); if (!el) return;
      if (pilih) { el.innerHTML = '<div class="jadwal-baris">' + avatar(pilih.nama) + '<div class="tumbuh"><b>' + esc(pilih.nama) + '</b><div class="redup kecil">' + esc(pilih.nik_samar || '') + '</div></div><button class="tautan-kecil" id="sk-ganti">Ganti</button></div>'; $('#sk-q', m.el).hidden = true; return; }
      $('#sk-q', m.el).hidden = false;
      var k = q.toLowerCase(), cocok = k.length < 2 ? [] : daftar.filter(function (s) { return String(s.nama).toLowerCase().indexOf(k) > -1 || String(s.nik_samar).indexOf(k) > -1; }).slice(0, 8);
      el.innerHTML = cocok.map(function (s) { return '<button type="button" class="jadwal-baris sk-item" data-sk="' + esc(s.id) + '">' + avatar(s.nama, s.foto) + '<div class="tumbuh" style="text-align:left"><b>' + esc(s.nama) + '</b><div class="redup kecil">' + esc([s.nik_samar, s.program].filter(String).join(' · ')) + '</div></div></button>'; }).join('') || (k.length >= 2 ? '<div class="redup kecil" style="padding:8px 2px">Tidak ditemukan.</div>' : '');
      Berkas.pasang(el);
    };
    if (!awal) {
      $('#sk-q', m.el).oninput = debounce(function () { q = this.value.trim(); gambarHasil(); }, 120); $('#sk-q', m.el).focus();
      $('#sk-hasil', m.el).onclick = function (e) {
        if (e.target.closest('#sk-ganti')) { pilih = null; q = ''; $('#sk-q', m.el).value = ''; gambarHasil(); $('#sk-prog', m.el).innerHTML = opsiProg(); $('#sk-q', m.el).focus(); return; }
        var b = e.target.closest('[data-sk]'); if (!b) return; var id = b.getAttribute('data-sk');
        pilih = daftar.filter(function (s) { return s.id === id; })[0]; gambarHasil(); $('#sk-prog', m.el).innerHTML = opsiProg();
      };
    }
    $('#sk-ok', m.el).onclick = function () {
      if (!pilih) { Toast.galat('Pilih ' + istilah('SISWA').toLowerCase() + ' terlebih dahulu.'); return; }
      var data = { id_siswa: pilih.id, id_program: $('#sk-prog', m.el).value, tanggal: $('#sk-tgl', m.el).value, keperluan: $('#sk-perlu', m.el).value.trim() };
      if (bolehTtd) data.id_penanda_tangan = $('#sk-ttd', m.el).value;
      sibuk(this, function () { return T('surat.terbitkan', data).then(function (r) { m.tutup(); Toast.sukses('Surat ' + r.nomor + ' terbit.'); cetakSurat([r]); if (selesai) selesai(r); }, tampilGalat); });
    };
  }, tampilGalat);
}

Router.daftar('surat', {
  judul: 'Surat Keterangan', sub: 'Sertifikat / Surat Keterangan Siswa', izin: ['surat.terbit', 'siswa.lihat'],
  muat: function () { return [['surat.list', {}]]; },
  render: function (ctx) {
    var st = ctx.st; st.hal = st.hal || 1; st.q = st.q || ''; st.pilih = st.pilih || new Set();
    return Q('surat.list', {}).then(function (d) {
      if (ctx.basi()) return;
      d = d || [];
      var bolehTerbit = Sesi.boleh('surat.terbit');
      ctx.el.innerHTML = tabSertifikat('surat') + '<div class="kartu tipis"><div class="saring"><input class="inp" id="sk-cari" placeholder="Cari nama, nomor surat, atau keperluan" value="' + esc(st.q) + '"></div></div>' +
        '<div class="judul-hal"><h2>Surat Keterangan</h2><span class="hitung" id="sk-jml"></span><div class="kanan-aksi"><span class="redup kecil">Pola nomor: ' + esc(App.set('POLA_SURAT') || '{urut3}/SKET/{romawi}/{tahun}') + '</span>' +
        (bolehTerbit ? '<button class="btn btn-emas kecil" id="sk-baru">' + ik('plus') + ' Buat surat</button>' : '') + '<button class="btn btn-garis kecil" id="sk-template">' + ik('eye', 's14') + ' Template & contoh</button></div></div><div id="tbl"></div><div id="bilah"></div>';
      var gambar = function () {
        var k = st.q.toLowerCase(), data = d.filter(function (r) { return !k || [r.nama, r.nomor, r.keperluan, r.program].join(' ').toLowerCase().indexOf(k) > -1; });
        $('#sk-jml', ctx.el).textContent = fAngka(data.length) + ' surat';
        $('#tbl', ctx.el).innerHTML = tabel({ baris: data, hal: st.hal, pilih: st.pilih, satuan: 'surat', kosong: kosong('file-text', d.length ? 'Tidak ada yang cocok' : 'Belum ada surat keterangan', d.length ? 'Ubah kata kunci pencarian.' : 'Buat surat dari tombol di atas atau dari halaman profil ' + istilah('SISWA').toLowerCase() + '.'),
          kolom: [{ label: 'Nomor', render: function (r) { return '<b>' + esc(r.nomor) + '</b><span class="sub">' + fTgl(r.tanggal_surat, 'pendek') + '</span>'; } },
            { label: 'Nama', render: function (r) { return '<span class="utama">' + namaKlik(r.nama, r.id_siswa) + '</span>' + (r.program ? '<span class="sub">' + esc(r.program) + '</span>' : ''); } },
            { label: 'Keperluan', render: function (r) { return esc(r.keperluan || 'Sebagaimana mestinya'); } }, { label: 'Diterbitkan oleh', k: 'penerbit' },
            { label: 'Aksi', kls: 'aksi', render: function (r) { return '<button class="aksi-pil" data-cetak-sk="' + r.id + '">Cetak</button>' + (bolehTerbit ? ' <button class="btn btn-hantu ikon kecil" data-hapus-sk="' + r.id + '" aria-label="Hapus">' + ik('trash-2', 's16') + '</button>' : ''); } }] });
        var n = st.pilih.size;
        $('#bilah', ctx.el).innerHTML = n ? '<div class="bilah-pilih"><b>' + n + ' surat dipilih</b><button class="btn btn-emas kecil" data-b="cetak">' + ik('printer', 's16') + ' Cetak</button><button class="btn btn-hantu kecil" data-b="batal">Batal pilih</button></div>' : '';
      };
      var cetak = function (ids, btn) { return sibuk(btn, function () { return Q('surat.cetak', { ids: ids }, { paksa: true }).then(cetakSurat, tampilGalat); }); };
      gambar();
      ikatTabel($('#tbl', ctx.el), st, { gambar: gambar });
      $('#sk-cari', ctx.el).oninput = debounce(function () { st.q = this.value.trim(); st.hal = 1; gambar(); }, 150);
      ctx.el.addEventListener('click', function (e) {
        if (e.target.closest('#sk-template')) { dialogTemplateSurat(); return; }   // v1.4.9
        if (e.target.closest('#sk-baru')) { dialogSurat(null, function () { ctx.segarkan(); }); return; }
        var c = e.target.closest('[data-cetak-sk]'); if (c) { cetak([c.getAttribute('data-cetak-sk')], c); return; }
        var hp = e.target.closest('[data-hapus-sk]');
        if (hp) { var id = hp.getAttribute('data-hapus-sk'), r = d.filter(function (x) { return x.id === id; })[0]; konfirmasi('Hapus surat?', 'Surat <b>' + esc(r.nomor) + '</b> dipindah ke tempat sampah. QR pada surat yang sudah dicetak akan dinyatakan tidak berlaku.', { bahaya: true, ya: 'Hapus' }).then(function (ok) { if (ok) T('surat.hapus', { id: id }).then(function () { Toast.sukses('Surat dihapus.'); st.pilih.delete(id); ctx.segarkan(); }, tampilGalat); }); return; }
        var b = e.target.closest('[data-b]'); if (!b) return;
        if (b.getAttribute('data-b') === 'batal') { st.pilih.clear(); gambar(); } else cetak(Array.from(st.pilih), b);
      });
    });
  }
});

/* =====================================================================
   3. STUDIO DESAIN SERTIFIKAT
   ===================================================================== */
var MM_PX = 3.7795;
var KERTAS_STUDIO = ['A4', 'F4', 'Letter'];
function ukuranDesain(d) { var k = KERTAS[d.kertas] || KERTAS.A4; return d.orientasi === 'portrait' ? { w: k[0], h: k[1] } : { w: k[1], h: k[0] }; }
function elemenBawaan(w, h) {
  var sx = w / 297, sy = h / 210, e = function (o) { o.x = Math.round(o.x * sx * 10) / 10; o.y = Math.round(o.y * sy * 10) / 10; o.w = Math.round(o.w * sx * 10) / 10; return o; };
  return [
    e({ k: 'judul', jenis: 'teks', teks: 'SERTIFIKAT', x: 30, y: 38, w: 237, ukuran: 36, tebal: true, huruf: 'Cinzel', warna: '#14213D', rata: 'center', tampil: true }),
    e({ k: 'nomor', jenis: 'teks', teks: 'Nomor: {nomor}', x: 30, y: 60, w: 237, ukuran: 11, huruf: 'Inter', warna: '#374151', rata: 'center', tampil: true }),
    e({ k: 'pengantar', jenis: 'teks', teks: 'Diberikan kepada', x: 30, y: 74, w: 237, ukuran: 12, huruf: 'Inter', warna: '#374151', rata: 'center', tampil: true }),
    e({ k: 'nama', jenis: 'teks', teks: '{nama}', x: 30, y: 83, w: 237, ukuran: 30, tebal: true, huruf: 'Playfair Display', warna: '#14213D', rata: 'center', tampil: true }),
    e({ k: 'keterangan', jenis: 'teks', teks: 'telah mengikuti dan menyelesaikan pelatihan {program} selama {jp} jam pelatihan,\npada {mulai} s.d. {selesai} di {lokasi}.', x: 40, y: 104, w: 217, ukuran: 12, huruf: 'Inter', warna: '#1F2937', rata: 'center', tampil: true }),
    e({ k: 'tanggal', jenis: 'teks', teks: '{kota}, {tanggal_terbit}', x: 185, y: 134, w: 90, ukuran: 11, huruf: 'Inter', warna: '#1F2937', rata: 'center', tampil: true }),
    e({ k: 'ttd', jenis: 'ttd', x: 185, y: 140, w: 90, ukuran: 11, huruf: 'Inter', warna: '#1F2937', rata: 'center', tampil: true }),
    e({ k: 'stempel', jenis: 'stempel', x: 168, y: 146, w: 34, tampil: true }),
    e({ k: 'qr', jenis: 'qr', x: 24, y: 160, w: 24, tampil: true }),
    e({ k: 'foto', jenis: 'foto', x: 24, y: 96, w: 25, tampil: false })
  ];
}
var CONTOH_SERTIFIKAT = { nama: 'Ahmad Fauzi', nomor: '001/SERT/XII/2026', program: 'Bahasa Jepang N5 Dan N4', kejuruan: 'Bahasa', jp: 120, mulai: '2026-10-01', selesai: '2026-12-15', tanggal_terbit: '2026-12-20',
  lokasi: 'Kampus Utama', skema: 'Komunikasi Bahasa Jepang Dasar', instruktur: 'Nama Instruktur', tempat_lahir: 'Medan', tanggal_lahir: '2000-05-12', qr: 'S.CONTOH.0', foto: '' };
function labelElemen(e) {
  return e.jenis === 'qr' ? 'Kode QR verifikasi' : e.jenis === 'ttd' ? 'Tanda tangan pejabat' : e.jenis === 'stempel' ? 'Stempel' : e.jenis === 'foto' ? 'Pas foto peserta' : e.jenis === 'logo' ? 'Logo' + (e.sumber && e.sumber !== 'LOGO' ? ' (pustaka)' : ' perusahaan') : (String(e.teks || '').replace(/\s+/g, ' ').slice(0, 34) || '(teks kosong)');
}
var IKON_ELEMEN = { teks: 'type', qr: 'qr-code', ttd: 'pen-line', stempel: 'stamp', foto: 'image', logo: 'building-2' };

/* ---- olah berkas latar: gambar, PDF (pdf.js), PowerPoint (dikonversi Google Drive) ---- */
function muatPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  return new Promise(function (ok, gagal) {
    var s = document.createElement('script'); s.src = 'js/vendor/pdf.min.js?v=' + VERSI_APP;
    s.onload = function () { try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/vendor/pdf.worker.min.js?v=' + VERSI_APP; ok(window.pdfjsLib); } catch (e) { gagal(e); } };
    s.onerror = function () { s.remove(); gagal(new Error('Pembaca PDF gagal dimuat. Periksa koneksi lalu coba lagi.')); };
    document.head.appendChild(s);
  });
}
function bacaBerkasSebagai(file, cara) { return new Promise(function (ok, gagal) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { gagal(new Error('Berkas tidak bisa dibaca.')); }; r[cara](file); }); }
function pdfKeLatar(bytes) {
  return muatPdfJs().then(function (lib) { return lib.getDocument({ data: bytes }).promise; }).then(function (pdf) { return pdf.getPage(1); }).then(function (hal) {
    var v = hal.getViewport({ scale: 1 }), vp = hal.getViewport({ scale: 2480 / Math.max(v.width, v.height) });
    var c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    return hal.render({ canvasContext: g, viewport: vp }).promise.then(function () { return { data: c.toDataURL('image/jpeg', .88), w: c.width, h: c.height }; });
  });
}
function gambarKeLatar(file) {
  return new Promise(function (ok, gagal) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var s = Math.min(1, 2480 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      ok({ data: c.toDataURL('image/jpeg', .88), w: img.naturalWidth, h: img.naturalHeight });
    };
    img.onerror = function () { URL.revokeObjectURL(url); gagal(new Error('Gambar tidak bisa dibaca. Gunakan JPG atau PNG.')); };
    img.src = url;
  });
}
function olahLatar(file, kabar) {
  var n = file.name.toLowerCase();
  if (/\.(jpe?g|png)$/.test(n) || /^image\/(jpeg|png)$/.test(file.type)) return gambarKeLatar(file);
  if (/\.pdf$/.test(n) || file.type === 'application/pdf') { kabar('Membaca PDF…'); return bacaBerkasSebagai(file, 'readAsArrayBuffer').then(function (b) { return pdfKeLatar(new Uint8Array(b)); }); }
  if (/\.pptx?$/.test(n)) {
    if (file.size > 20 * 1048576) return Promise.reject(new Error('Berkas PowerPoint maksimal 20 MB.'));
    kabar('Mengubah PowerPoint lewat Google Drive… (±10–30 detik)');
    return bacaBerkasSebagai(file, 'readAsDataURL').then(function (u) { return API.panggil('desain.konversi', { nama: file.name, data: u }, { batasMs: 180000 }); }).then(function (r) {
      kabar('Membaca hasil konversi…');
      var b64 = String(r.pdf).split(',')[1], bin = atob(b64), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return pdfKeLatar(arr);
    });
  }
  return Promise.reject(new Error('Format tidak didukung. Gunakan PDF, JPG, PNG, atau PowerPoint (.pptx).'));
}
function cocokKertas(w, h) {
  var r = Math.max(w, h) / Math.min(w, h), best = 'A4', beda = 9;
  KERTAS_STUDIO.forEach(function (k) { var kr = KERTAS[k][1] / KERTAS[k][0], dd = Math.abs(kr - r); if (dd < beda) { beda = dd; best = k; } });
  return { kertas: best, orientasi: w >= h ? 'landscape' : 'portrait', pas: beda < .03 };
}
/** Pindah kertas/orientasi: posisi & lebar elemen ikut diskalakan agar tetap di tempat yang sama secara proporsional */
function skalakanElemen(d, lama) {
  var baru = ukuranDesain(d), sx = baru.w / lama.w, sy = baru.h / lama.h;
  if (Math.abs(sx - 1) < .001 && Math.abs(sy - 1) < .001) return;
  (d.elemen || []).forEach(function (e) { e.x = Math.round(e.x * sx * 10) / 10; e.y = Math.round(e.y * sy * 10) / 10; e.w = Math.round(e.w * Math.min(sx, sy) * 10) / 10; });
}

Router.daftar('sertifikat-desain', {
  judul: function (r) { return r && r.args && r.args[0] ? 'Studio Desain Sertifikat' : 'Desain Sertifikat'; }, sub: 'Sertifikat / Studio Desain', izin: 'sertifikat.desain',
  muat: function (q, args) { return args && args[0] && args[0] !== 'baru' ? [['desain.get', { id: args[0] }]] : [['desain.list', {}]]; },
  render: function (ctx) {
    muatFontSertifikat();
    return ctx.args[0] ? studioDesain(ctx) : daftarDesain(ctx);
  }
});

function daftarDesain(ctx) {
  return Q('desain.list', {}).then(function (d) {
    if (ctx.basi()) return;
    d = d || [];
    ctx.el.innerHTML = tabSertifikat('sertifikat-desain') +
      '<div class="judul-hal"><h2>Desain Sertifikat</h2><span class="hitung">' + d.length + ' desain</span><div class="kanan-aksi"><a class="btn btn-emas kecil" href="#/sertifikat-desain/baru">' + ik('plus') + ' Desain baru</a></div></div>' +
      '<div class="pita-info kecil mb16">' + ik('info', 's16') + '<span>Unggah template sertifikat (PDF, JPG, PNG, atau PowerPoint), lalu geser nama, nomor, QR, tanda tangan, dan stempel ke tempatnya. Pilih desain untuk tiap ' + esc(istilah('PROGRAM').toLowerCase()) + ' di formulir ' + esc(istilah('PROGRAM')) + ' → Desain sertifikat. ' + esc(istilah('PROGRAM')) + ' tanpa pilihan memakai desain bawaan.</span></div>' +
      '<div class="grid g3 desain-grid">' +
      '<div class="kartu desain-kartu"><div class="desain-mini bawaan" style="aspect-ratio:297/210"><div><b>SERTIFIKAT</b><span>Desain bawaan aplikasi</span></div></div><div class="mt8"><b>Desain bawaan</b><div class="redup kecil">A4 · Landscape · tidak bisa diubah</div></div></div>' +
      d.map(function (x) {
        var u = ukuranDesain(x);
        return '<div class="kartu desain-kartu"><a class="desain-mini" href="#/sertifikat-desain/' + esc(x.id) + '" style="aspect-ratio:' + u.w + '/' + u.h + '">' + (x.id_latar ? '<img alt="" data-berkas="' + esc(x.id_latar) + '">' : '<div><b>' + esc(x.nama) + '</b><span>Tanpa latar</span></div>') + '</a>' +
          '<div class="baris antara mt8" style="align-items:flex-start"><div class="potong"><b>' + esc(x.nama) + '</b><div class="redup kecil">' + esc(x.kertas) + ' · ' + (x.orientasi === 'portrait' ? 'Portrait' : 'Landscape') + ' · dipakai ' + (x.dipakai || 0) + ' ' + esc(istilah('PROGRAM').toLowerCase()) + '</div></div>' +
          '<div class="baris"><a class="aksi-pil" href="#/sertifikat-desain/' + esc(x.id) + '">Ubah</a><button class="btn btn-hantu ikon kecil" data-hapus-ds="' + esc(x.id) + '" aria-label="Hapus">' + ik('trash-2', 's16') + '</button></div></div></div>';
      }).join('') + '</div>';
    Berkas.pasang(ctx.el);
    ctx.el.addEventListener('click', function (e) {
      var h = e.target.closest('[data-hapus-ds]'); if (!h) return;
      var x = d.filter(function (y) { return y.id === h.getAttribute('data-hapus-ds'); })[0];
      konfirmasi('Hapus desain?', 'Desain <b>' + esc(x.nama) + '</b> dihapus.' + (x.dipakai ? ' ' + x.dipakai + ' ' + esc(istilah('PROGRAM').toLowerCase()) + ' yang memakainya akan kembali ke desain bawaan.' : ''), { bahaya: true, ya: 'Hapus' }).then(function (ok) {
        if (ok) T('desain.hapus', { id: x.id }).then(function () { Toast.sukses('Desain dihapus.'); ctx.segarkan(); }, tampilGalat);
      });
    });
  });
}

function studioDesain(ctx) {
  var id = ctx.args[0], st = ctx.st, bolehTtd = Sesi.boleh('cetak.stempel');
  if (!st.ed || st.ed.id !== id) st.ed = null;
  var siapkan = st.ed ? Promise.resolve(st.ed) : (id === 'baru' ? Promise.resolve({ nama: '', kertas: 'A4', orientasi: 'landscape', id_latar: '', ttd_siswa: 'Tidak', aktif: 'Ya', id_penanda_tangan: '', elemen: elemenBawaan(297, 210) })
    : Q('desain.get', { id: id }, { paksa: true })).then(function (d) { if (!st.ed || st.ed.id !== id) st.ed = { id: id, d: JSON.parse(JSON.stringify(d)), pilih: -1, ubah: false }; return st.ed; });
  return Promise.all([siapkan, bolehTtd ? Q('ttd.list', {}) : null, Sesi.boleh('cetak.lihat') ? Q('logo.list', {}).catch(function () { return []; }) : null]).then(function (h) {
    if (ctx.basi()) return;
    var ed = h[0], d = ed.d, daftarTtd = h[1] || []; ed.logo = h[2] || [];
    if (!d.id && bolehTtd && !d.id_penanda_tangan && daftarTtd[0] && id === 'baru' && !ed.ttdAwal) { d.id_penanda_tangan = daftarTtd[0].id; ed.ttdAwal = true; }
    Shell.judul(d.nama || 'Desain Baru', 'Sertifikat / Studio Desain');
    ctx.el.innerHTML = '<div class="studio" data-tanpa-kapital>' +
      '<div class="kartu tipis studio-alat">' +
        '<a class="btn btn-hantu kecil" href="#/sertifikat-desain">' + ik('arrow-left') + ' Daftar</a>' +
        '<input class="inp" id="sd-nama" maxlength="100" placeholder="Nama desain, mis. Sertifikat Bahasa Jepang" value="' + esc(d.nama || '') + '" style="flex:1 1 220px">' +
        '<select class="inp" id="sd-kertas" style="flex:0 0 96px">' + KERTAS_STUDIO.map(function (k) { return '<option' + (k === d.kertas ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select>' +
        '<select class="inp" id="sd-orientasi" style="flex:0 0 150px"><option value="landscape"' + (d.orientasi !== 'portrait' ? ' selected' : '') + '>Landscape</option><option value="portrait"' + (d.orientasi === 'portrait' ? ' selected' : '') + '>Portrait</option></select>' +
        '<label class="btn btn-garis kecil" style="cursor:pointer">' + ik('upload', 's16') + ' ' + (d.id_latar || d.latar ? 'Ganti latar' : 'Unggah latar') + '<input type="file" id="sd-latar" accept=".pdf,.jpg,.jpeg,.png,.ppt,.pptx,application/pdf,image/jpeg,image/png" hidden></label>' +
        (d.id_latar || d.latar ? '<button class="btn btn-hantu kecil" id="sd-hapus-latar">' + ik('x', 's16') + ' Hapus latar</button>' : '') +
      '</div>' +
      '<div class="kartu tipis studio-alat mt8">' +
        (bolehTtd ? '<label class="kecil redup" for="sd-ttd">Penanda tangan</label><select class="inp" id="sd-ttd" style="flex:0 1 230px"><option value="">' + esc(App.set('DIREKTUR') || 'Pimpinan') + ' (nama saja)</option>' + daftarTtd.map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === d.id_penanda_tangan ? ' selected' : '') + '>' + esc(t.nama + ' · ' + t.jabatan) + (t.id_berkas_stempel ? '' : ' (tanpa stempel)') + '</option>'; }).join('') + '</select>' : '') +
        '<label class="cek kecil" title="Bila dicentang, tanda tangan dan stempel ikut tercetak saat sertifikat dicetak oleh pengguna tanpa izin stempel (mis. siswa dari portal)."><input type="checkbox" id="sd-ttdsiswa"' + (d.ttd_siswa === 'Ya' ? ' checked' : '') + '> Ttd & stempel juga di portal ' + esc(istilah('SISWA').toLowerCase()) + '</label>' +
        '<label class="cek kecil" title="Setiap sertifikat diberi halaman kedua berisi daftar unit kompetensi program (atur di tab Unit Kompetensi)."><input type="checkbox" id="sd-belakang"' + (d.halaman_belakang === 'Ya' ? ' checked' : '') + '> Halaman belakang: unit kompetensi</label>' +
        '<span class="tumbuh"></span><span class="kecil" id="sd-status"></span>' +
        '<button class="btn btn-garis kecil" id="sd-pratinjau">' + ik('printer', 's16') + ' Pratinjau cetak</button><button class="btn btn-emas kecil" id="sd-simpan">' + ik('save', 's16') + ' Simpan</button>' +
      '</div>' +
      '<div class="studio-isi mt16"><div class="kartu studio-kanvas-wrap"><div class="studio-kabar" id="sd-kabar" hidden></div><div class="pita-info kecil studio-petunjuk" id="sd-petunjuk" hidden>' + ik('image-plus', 's16') + '<span>Belum ada latar. Tekan <b>Unggah Latar</b> untuk memakai template Anda (PDF, JPG, PNG, atau PowerPoint), atau susun teks langsung di kertas putih ini.</span></div><div class="studio-skala" id="sd-skala"><div class="studio-kertas" id="sd-kertas-el"></div></div>' +
        '<p class="redup kecil mt8">Klik elemen untuk memilih, seret untuk memindah, tarik sudut kanan bawah untuk mengubah lebar. Tombol panah menggeser 0,5 mm (Shift: 5 mm). Data pada pratinjau adalah contoh.</p></div>' +
      '<aside class="kartu studio-panel"><div id="sd-nomor"></div><h3>Elemen</h3><div class="baris bungkus mt8 studio-tambah">' + [['teks', 'Teks'], ['qr', 'QR'], ['ttd', 'Tanda tangan'], ['stempel', 'Stempel'], ['foto', 'Pas foto'], ['logo', 'Logo']].map(function (x) { return '<button class="btn btn-garis kecil" data-tambah-el="' + x[0] + '">' + ik('plus', 's16') + ' ' + x[1] + '</button>'; }).join('') + '</div>' +
        '<div class="studio-daftar mt16" id="sd-daftar"></div><div id="sd-prop" class="mt16"></div></aside></div></div>';
    var kanvas = $('#sd-kertas-el', ctx.el), skalaEl = $('#sd-skala', ctx.el), skala = 1;
    var ttdAktif = function () { return bolehTtd ? daftarTtd.filter(function (t) { return t.id === d.id_penanda_tangan; })[0] || null : null; };
    var tandai = function (v) { ed.ubah = v !== false; var s = $('#sd-status', ctx.el); if (s) { s.textContent = ed.ubah ? '● Belum disimpan' : (d.id ? '✓ Tersimpan' : ''); s.className = 'kecil ' + (ed.ubah ? 'teks-emas' : 'redup'); } };
    var ukurSkala = function () {
      var u = ukuranDesain(d), lebar = skalaEl.clientWidth - 2, tinggi = typeof ruangStudio === 'function' ? ruangStudio(skalaEl) : Infinity;   // v1.4.8: muat tinggi layar (halaman diam)
      skala = Math.min(1.6, lebar / (u.w * MM_PX), tinggi / (u.h * MM_PX));
      kanvas.style.left = Math.max(0, Math.floor((lebar - u.w * MM_PX * skala) / 2)) + 'px';
      kanvas.style.width = u.w + 'mm'; kanvas.style.height = u.h + 'mm'; kanvas.style.transform = 'scale(' + skala + ')';
      skalaEl.style.height = Math.round(u.h * MM_PX * skala) + 'px';
    };
    var gambarKanvas = function () {
      var t = ttdAktif(), dp = Object.assign({}, d, { latarUrl: d.latar || '', penanda_tangan: t ? t : { nama: App.set('DIREKTUR') || '', jabatan: 'Pimpinan' } });
      if (d.hapus_latar) { dp.id_latar = ''; dp.latarUrl = ''; }
      kanvas.innerHTML = halamanDesain(dp, typeof contohSertifikatDesain === 'function' ? contohSertifikatDesain(d) : CONTOH_SERTIFIKAT, { editor: true, pilih: ed.pilih });
      var pt = $('#sd-petunjuk', ctx.el); if (pt) pt.hidden = !!(dp.id_latar || dp.latarUrl);
      var pil = $('.srt-el.dipilih', kanvas); if (pil) { var p = document.createElement('span'); p.className = 'srt-pegangan'; pil.appendChild(p); }
      Berkas.pasang(kanvas); ukurSkala();
      var sn = $('#sd-nomor', ctx.el); if (sn && sn._periksa) sn._periksa();   // v1.4.8: peringatan format nomor ikut diperbarui
    };
    var gambarDaftar = function () {
      $('#sd-daftar', ctx.el).innerHTML = (d.elemen || []).map(function (e, i) {
        return '<div class="studio-item' + (i === ed.pilih ? ' aktif' : '') + '" data-pilih-el="' + i + '">' + ik(IKON_ELEMEN[e.jenis] || 'type', 's16') + '<span class="tumbuh potong">' + esc(labelElemen(e)) + '</span>' +
          '<button class="btn btn-hantu ikon kecil" data-tampil-el="' + i + '" aria-label="' + (e.tampil === false ? 'Tampilkan' : 'Sembunyikan') + '" title="' + (e.tampil === false ? 'Disembunyikan, klik untuk tampilkan' : 'Klik untuk sembunyikan') + '">' + ik(e.tampil === false ? 'eye-off' : 'eye', 's16') + '</button></div>';
      }).join('') || '<p class="redup kecil">Belum ada elemen.</p>';
    };
    var angka = function (k, l, v, min, max, langkah) { return '<div class="isian"><label>' + l + '</label><input class="inp" type="number" data-p="' + k + '" value="' + v + '" min="' + min + '" max="' + max + '" step="' + (langkah || .5) + '"></div>'; };
    var gambarProp = function () {
      var el = $('#sd-prop', ctx.el), e = d.elemen[ed.pilih];
      if (!e) { el.innerHTML = '<div class="pita-info kecil">' + ik('mouse-pointer-click', 's16') + '<span>Pilih elemen di kertas atau daftar di atas untuk mengatur huruf, ukuran, warna, dan posisinya.</span></div>'; return; }
      var u = ukuranDesain(d), adaTeks = e.jenis === 'teks' || e.jenis === 'ttd';
      el.innerHTML = '<div class="studio-prop"><h4>' + esc(e.jenis === 'teks' ? 'Teks' : labelElemen(e)) + '</h4>' +
        (e.jenis === 'teks' ? '<div class="isian"><label>Isi teks</label><textarea class="inp" rows="3" data-p="teks" maxlength="600">' + esc(e.teks || '') + '</textarea></div><div class="baris bungkus studio-isian">' + ISIAN_SERTIFIKAT.map(function (x) { return '<button type="button" class="sisip" data-sisip="' + x[0] + '" title="' + esc(x[1]) + '">{' + x[0] + '}</button>'; }).join('') + '</div>' : '') +
        (e.jenis === 'ttd' ? '<p class="redup kecil">Menampilkan gambar tanda tangan, nama, dan jabatan penanda tangan yang dipilih di atas.</p>' : '') +
        (e.jenis === 'stempel' ? '<p class="redup kecil">Gambar stempel diambil dari Master Data → Penanda tangan. Geser agar pas menimpa tanda tangan.</p>' : '') +
        (e.jenis === 'qr' ? '<p class="redup kecil">QR berisi tautan pemeriksa keaslian sertifikat. Tepi putih ditambahkan otomatis agar terbaca walau di atas gambar latar. Disarankan lebar minimal 20 mm.</p>' +
          '<div class="isian"><label>Isi QR (contoh)</label><code class="kecil" style="word-break:break-all;display:block;padding:6px 8px;background:var(--c-halus);border-radius:8px">' + esc(urlVerifikasi('S.KODE.CONTOH')) + '</code></div>' +
          (App.set('APP_URL') ? '' : '<div class="pita-peringatan kecil mt8">' + ik('triangle-alert', 's16') + '<span>Alamat web (APP_URL) belum diisi di Pengaturan → Identitas, jadi QR memakai alamat yang sedang dibuka (' + esc(location.origin) + '). Isi APP_URL dengan alamat situs resmi agar QR selalu menuju ke sana.</span></div>') +
          (Number(e.w) < 18 ? '<div class="pita-peringatan kecil mt8">' + ik('triangle-alert', 's16') + '<span>QR terlalu kecil (' + e.w + ' mm). Perbesar minimal 20 mm agar mudah dipindai.</span></div>' : '') : '') +
        (e.jenis === 'foto' ? '<p class="redup kecil">Pas foto peserta (rasio 3:4) dari data ' + esc(istilah('SISWA').toLowerCase()) + '.</p>' : '') +
        (e.jenis === 'logo' ? '<div class="isian"><label>Logo</label><select class="inp" data-p="sumber"><option value="LOGO">Logo perusahaan (Pengaturan)</option>' + (ed.logo || []).map(function (l) { return '<option value="' + esc(l.id_berkas) + '"' + (e.sumber === l.id_berkas ? ' selected' : '') + '>' + esc(l.nama) + '</option>'; }).join('') + '</select></div><p class="redup kecil">Besar logo = lebar elemen. Tarik sudut kanan bawah atau isi Lebar (mm).</p>' : '') +
        (e.jenis === 'ttd' ? '<div class="grid g2" style="gap:8px">' + angka('tinggi', 'Tinggi tanda tangan (mm)', e.tinggi || 20, 8, 60, 1) + '</div>' : '') +
        (adaTeks ? '<div class="grid g2" style="gap:8px"><div class="isian"><label>Huruf</label><select class="inp" data-p="huruf">' + FONT_SERTIFIKAT.map(function (f) { return '<option' + (f === (e.huruf || 'Plus Jakarta Sans') ? ' selected' : '') + ' style="font-family:\'' + f + '\'">' + f + '</option>'; }).join('') + '</select></div>' +
          angka('ukuran', 'Ukuran (pt)', e.ukuran || 12, 6, 96, 1) + '<div class="isian"><label>Warna</label><input class="inp" type="color" data-p="warna" value="' + esc(/^#[0-9a-f]{6}$/i.test(e.warna || '') ? e.warna : '#111827') + '" style="padding:4px;height:40px"></div>' +
          '<div class="isian"><label>Gaya</label><div class="baris"><label class="cek kecil"><input type="checkbox" data-p="tebal"' + (e.tebal ? ' checked' : '') + '> Tebal</label><label class="cek kecil"><input type="checkbox" data-p="miring"' + (e.miring ? ' checked' : '') + '> Miring</label></div></div></div>' +
          '<div class="baris bungkus mt8" style="gap:6px"><button type="button" class="btn btn-hantu kecil" data-x-el="huruf-semua">' + ik('type', 's14') + ' Huruf ini untuk semua tulisan</button><button type="button" class="btn btn-hantu kecil" data-x-el="warna-semua">' + ik('palette', 's14') + ' Warna ini untuk semua tulisan</button></div>' +
          '<div class="isian mt8"><label>Rata</label><div class="segmen">' + [['left', 'Kiri'], ['center', 'Tengah'], ['right', 'Kanan']].map(function (r) { return '<button type="button" data-rata="' + r[0] + '" class="' + ((e.rata || 'center') === r[0] ? 'aktif' : '') + '">' + r[1] + '</button>'; }).join('') + '</div></div>' : '') +
        '<div class="grid g3 mt8" style="gap:8px">' + angka('x', 'Kiri (mm)', e.x, 0, u.w) + angka('y', 'Atas (mm)', e.y, 0, u.h) + angka('w', 'Lebar (mm)', e.w, 5, u.w) + '</div>' +
        '<div class="baris bungkus mt16"><button class="btn btn-garis kecil" data-x-el="tengah">' + ik('align-center', 's16') + ' Tengahkan</button><button class="btn btn-garis kecil" data-x-el="gandakan">' + ik('copy', 's16') + ' Gandakan</button><span class="tumbuh"></span><button class="btn btn-hantu kecil teks-merah" data-x-el="hapus">' + ik('trash-2', 's16') + ' Hapus</button></div></div>';
    };
    var pilihEl = function (i) { ed.pilih = i; gambarKanvas(); gambarDaftar(); gambarProp(); };
    var semua = function () { gambarKanvas(); gambarDaftar(); gambarProp(); tandai(ed.ubah); };
    semua();
    if (typeof pasangNomorStudio === 'function') pasangNomorStudio($('#sd-nomor', ctx.el), d, function (teksBerubah) { tandai(); gambarKanvas(); if (teksBerubah) { gambarDaftar(); gambarProp(); } });   // v1.4.8
    var ukurUlang = function () { if (!document.body.contains(kanvas)) { window.removeEventListener('resize', ukurUlang); return; } ukurSkala(); };
    window.addEventListener('resize', ukurUlang);
    var ro = window.ResizeObserver ? new ResizeObserver(function () { if (!document.body.contains(kanvas)) { ro.disconnect(); return; } ukurSkala(); }) : null;
    if (ro) ro.observe(skalaEl.parentNode); else window.addEventListener('resize', ukurSkala);

    /* ---- seret & ubah lebar di kertas ---- */
    var seret = null;
    kanvas.addEventListener('pointerdown', function (e) {
      var t = e.target.closest('.srt-el'); if (!t) { if (ed.pilih > -1) pilihEl(-1); return; }
      var i = +t.getAttribute('data-el'), el = d.elemen[i]; e.preventDefault();
      if (i !== ed.pilih) { pilihEl(i); t = $('.srt-el[data-el="' + i + '"]', kanvas); }
      seret = { i: i, t: t, x0: e.clientX, y0: e.clientY, x: el.x, y: el.y, w: el.w, lebar: !!e.target.closest('.srt-pegangan') };
      kanvas.setPointerCapture(e.pointerId);
    });
    kanvas.addEventListener('pointermove', function (e) {
      if (!seret) return; var u = ukuranDesain(d), el = d.elemen[seret.i], f = skala * MM_PX, dx = pxUi(e.clientX - seret.x0) / f, dy = pxUi(e.clientY - seret.y0) / f;
      if (seret.lebar) { el.w = Math.max(5, Math.min(u.w - el.x, Math.round((seret.w + dx) * 2) / 2)); seret.t.style.width = el.w + 'mm'; }
      else { el.x = Math.max(-el.w + 5, Math.min(u.w - 5, Math.round((seret.x + dx) * 2) / 2)); el.y = Math.max(0, Math.min(u.h - 3, Math.round((seret.y + dy) * 2) / 2)); seret.t.style.left = el.x + 'mm'; seret.t.style.top = el.y + 'mm'; }
      seret.gerak = true;
    });
    var lepas = function () { if (!seret) return; var g = seret.gerak; seret = null; if (g) { tandai(); gambarProp(); } };
    kanvas.addEventListener('pointerup', lepas); kanvas.addEventListener('pointercancel', lepas);
    var tombolPanah = function (e) {
      if (!document.body.contains(kanvas)) { document.removeEventListener('keydown', tombolPanah); return; }
      if (ed.pilih < 0 || Modal.daftar.length || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) return;
      var g = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!g) return;
      e.preventDefault(); var n = e.shiftKey ? 5 : .5, el = d.elemen[ed.pilih]; el.x = Math.round((el.x + g[0] * n) * 10) / 10; el.y = Math.max(0, Math.round((el.y + g[1] * n) * 10) / 10);
      tandai(); gambarKanvas(); gambarProp();
    };
    document.addEventListener('keydown', tombolPanah);

    /* ---- panel & alat ---- */
    var ubahProp = function (k, v) {
      var e = d.elemen[ed.pilih]; if (!e) return;
      if (k === 'x' || k === 'y' || k === 'w' || k === 'ukuran' || k === 'tinggi') v = Number(v) || 0;
      e[k] = v; tandai(); gambarKanvas(); if (k === 'teks') gambarDaftar();
    };
    var panel = $('.studio-panel', ctx.el);
    panel.addEventListener('input', function (e) { var k = e.target.getAttribute('data-p'); if (!k || e.target.type === 'checkbox') return; ubahProp(k, e.target.value); });
    panel.addEventListener('change', function (e) { var k = e.target.getAttribute('data-p'); if (k && e.target.type === 'checkbox') ubahProp(k, e.target.checked); });
    panel.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tambah-el]');
      if (t) {
        var j = t.getAttribute('data-tambah-el'), u = ukuranDesain(d), bawaan = elemenBawaan(u.w, u.h).filter(function (x) { return x.jenis === j; })[0];
        var baru = j === 'teks' ? { jenis: 'teks', teks: 'Teks baru', x: Math.round(u.w / 2 - 40), y: Math.round(u.h / 2), w: 80, ukuran: 14, huruf: 'Inter', warna: '#111827', rata: 'center', tampil: true }
          : j === 'logo' ? { jenis: 'logo', sumber: 'LOGO', x: Math.round(u.w / 2 - 15), y: 10, w: 30, tampil: true } : Object.assign({}, bawaan, { tampil: true });
        if ((d.elemen || []).length >= 40) return Toast.galat('Maksimal 40 elemen.');
        baru.k = j + '-' + Date.now().toString(36); d.elemen.push(baru); tandai(); pilihEl(d.elemen.length - 1); return;
      }
      var tm = e.target.closest('[data-tampil-el]'); if (tm) { var el = d.elemen[+tm.getAttribute('data-tampil-el')]; el.tampil = el.tampil === false; tandai(); gambarKanvas(); gambarDaftar(); return; }
      var p = e.target.closest('[data-pilih-el]'); if (p) { pilihEl(+p.getAttribute('data-pilih-el')); return; }
      var r = e.target.closest('[data-rata]'); if (r) { ubahProp('rata', r.getAttribute('data-rata')); gambarProp(); return; }
      var s = e.target.closest('[data-sisip]');
      if (s) { var ta = $('[data-p=teks]', panel), sisip = '{' + s.getAttribute('data-sisip') + '}', a = ta.selectionStart || ta.value.length, b = ta.selectionEnd || a; ta.value = ta.value.slice(0, a) + sisip + ta.value.slice(b); ta.focus(); ta.selectionStart = ta.selectionEnd = a + sisip.length; ubahProp('teks', ta.value); return; }
      var x = e.target.closest('[data-x-el]'); if (!x) return;
      var aksi = x.getAttribute('data-x-el'), cur = d.elemen[ed.pilih];
      if (aksi === 'hapus') { d.elemen.splice(ed.pilih, 1); tandai(); pilihEl(-1); }
      else if (aksi === 'gandakan') { var c = JSON.parse(JSON.stringify(cur)); c.k = (c.jenis || 'el') + '-' + Date.now().toString(36); c.y = Math.round((c.y + 8) * 10) / 10; d.elemen.push(c); tandai(); pilihEl(d.elemen.length - 1); }
      else if (aksi === 'tengah') { cur.x = Math.round((ukuranDesain(d).w - cur.w) / 2 * 10) / 10; tandai(); gambarKanvas(); gambarProp(); }
      else if (aksi === 'huruf-semua' || aksi === 'warna-semua') {   // v1.4.2: samakan huruf / warna semua tulisan sekaligus
        var kunci = aksi === 'huruf-semua' ? 'huruf' : 'warna', nilai = cur[kunci] || (kunci === 'huruf' ? 'Plus Jakarta Sans' : '#111827'), n = 0;
        d.elemen.forEach(function (x) { if ((x.jenis === 'teks' || x.jenis === 'ttd') && x[kunci] !== nilai) { x[kunci] = nilai; n++; } });
        tandai(); gambarKanvas(); Toast.sukses(n ? (kunci === 'huruf' ? 'Huruf ' + nilai : 'Warna') + ' dipakai di ' + n + ' tulisan lain.' : 'Semua tulisan sudah memakai ' + (kunci === 'huruf' ? 'huruf' : 'warna') + ' ini.');
      }
    });
    var alatUbah = function (fn) { return function () { fn.apply(this, arguments); tandai(); semua(); }; };
    $('#sd-nama', ctx.el).oninput = function () { d.nama = this.value; tandai(); };
    $('#sd-kertas', ctx.el).onchange = alatUbah(function () { var lama = ukuranDesain(d); d.kertas = this.value; skalakanElemen(d, lama); });
    $('#sd-orientasi', ctx.el).onchange = alatUbah(function () { var lama = ukuranDesain(d); d.orientasi = this.value; skalakanElemen(d, lama); });
    $('#sd-ttdsiswa', ctx.el).onchange = function () { d.ttd_siswa = this.checked ? 'Ya' : 'Tidak'; tandai(); };
    $('#sd-belakang', ctx.el).onchange = function () { d.halaman_belakang = this.checked ? 'Ya' : 'Tidak'; tandai(); };
    if (bolehTtd) $('#sd-ttd', ctx.el).onchange = alatUbah(function () { d.id_penanda_tangan = this.value; ed.ttdUbah = true; });
    var hl = $('#sd-hapus-latar', ctx.el); if (hl) hl.onclick = function () { delete d.latar; if (d.id_latar) d.hapus_latar = true; tandai(); ctx.segarkan(); };
    $('#sd-latar', ctx.el).onchange = function () {
      var f = this.files[0]; this.value = ''; if (!f) return;
      var kabar = $('#sd-kabar', ctx.el), tulis = function (t) { kabar.hidden = false; kabar.innerHTML = '<span class="pemutar"></span>' + esc(t); };
      tulis('Memproses ' + f.name + '…');
      olahLatar(f, tulis).then(function (g) {
        kabar.hidden = true;
        var lama = ukuranDesain(d), c = cocokKertas(g.w, g.h);
        d.latar = g.data; d.hapus_latar = false; d.lebar_px = g.w; d.tinggi_px = g.h;
        if (c.kertas !== d.kertas || c.orientasi !== d.orientasi) { d.kertas = c.kertas; d.orientasi = c.orientasi; skalakanElemen(d, lama); }
        if (!d.nama) d.nama = f.name.replace(/\.\w+$/, '').replace(/[_\-]+/g, ' ');
        tandai(); ctx.segarkan();
        Toast[c.pas ? 'sukses' : 'info'](c.pas ? 'Latar terpasang di kertas ' + c.kertas + ' ' + (c.orientasi === 'portrait' ? 'portrait' : 'landscape') + '.' : 'Ukuran latar tidak persis ' + c.kertas + '; gambar akan direntangkan mengikuti kertas. Siapkan template dengan rasio ' + c.kertas + ' agar tidak gepeng.');
      }, function (er) { kabar.hidden = true; tampilGalat(er); });
    };
    $('#sd-pratinjau', ctx.el).onclick = function () {
      var t = ttdAktif(), dp = Object.assign({}, d, { latarUrl: d.latar || '', penanda_tangan: t || { nama: App.set('DIREKTUR') || '', jabatan: 'Pimpinan' } });
      if (d.hapus_latar) dp.id_latar = '';
      Cetak.buka({ jenisDok: 'sertifikat', judul: 'Pratinjau · ' + (d.nama || 'Desain baru'), opsi: { kertas: d.kertas, orientasi: d.orientasi, margin: 'Narrow' }, kunciKertas: true, tanpaKaki: true, tanpaPas: true, halaman: function () { return [halamanDesain(dp, typeof contohSertifikatDesain === 'function' ? contohSertifikatDesain(d) : CONTOH_SERTIFIKAT)]; } });
    };
    $('#sd-simpan', ctx.el).onclick = function () {
      var btn = this, data = { id: d.id, nama: d.nama, kertas: d.kertas, orientasi: d.orientasi, ttd_siswa: d.ttd_siswa, halaman_belakang: d.halaman_belakang || 'Tidak', aktif: d.aktif || 'Ya', elemen: d.elemen, lebar_px: d.lebar_px, tinggi_px: d.tinggi_px };
      if (d.pola_nomor !== undefined) data.pola_nomor = d.pola_nomor;   // v1.4.8: format nomor desain
      if (d.pola_nomor && !(typeof polaNomorSah !== 'function' || polaNomorSah(d.pola_nomor))) { Toast.galat('Format nomor harus memuat {nomor} (nomor urut).'); return; }
      if (bolehTtd && (ed.ttdUbah || !d.id)) data.id_penanda_tangan = d.id_penanda_tangan || '';
      if (d.latar) data.latar = d.latar; if (d.hapus_latar) data.hapus_latar = true;
      if (!String(d.nama || '').trim()) { Toast.galat('Isi nama desain.'); $('#sd-nama', ctx.el).focus(); return; }
      var terpakai = d.id ? Q('desain.list', {}, { ttl: 0, paksa: true }).then(function (l) { return (l.filter(function (x) { return x.id === d.id; })[0] || {}).terbit || 0; }, function () { return 0; }) : Promise.resolve(0);   // v1.4.9
      terpakai.then(function (n) { return n ? tanyaDesainTerbit(n) : 'lama'; }).then(function (mode) { if (mode) kirim(mode === 'ikut'); });
      var kirim = function (ikut) { sibuk(btn, function () {
        return T('desain.simpan', { data: data, terbit_ikut: ikut }, { batasMs: 120000 }).then(function (r) {
          var baru = !d.id; st.ed = { id: r.id, d: r, pilih: ed.pilih, ubah: false };
          Toast.sukses('Desain tersimpan.');
          if (baru) { HST['#/sertifikat-desain/' + r.id] = { ed: st.ed }; location.replace('#/sertifikat-desain/' + r.id); } else ctx.segarkan();
        }, tampilGalat);
      }); };
    };
  });
}
