/* =====================================================================
 * hal-studio.js — v1.6.0: menu STUDIO
 *  Tampilan HP (siswa, calon siswa, instruktur, halaman umum) · Formulir · Sertifikat · Dokumen & Surat · Riwayat
 *  Bingkai HP menjalankan aplikasi yang sama lewat StudioJembatan: hanya membaca, memakai data contoh atau satu orang yang dipilih.
 * =================================================================== */
'use strict';
aksiBaca('studio.get studio.versi studio.orang studio.sebagai');
SESUDAH_LEWATI = new RegExp(SESUDAH_LEWATI.source + '|^studio\\.');
PasTabel.LEWATI.studio = 1;
var IZIN_STUDIO = ['studio.lihat', 'studio.tampilan', 'studio.form', 'studio.sertifikat'];
var STUDIO_PERANGKAT = [['sedang', 'HP sedang · 390 × 844', 390, 844], ['kecil', 'HP kecil · 360 × 640', 360, 640], ['besar', 'HP besar · 430 × 932', 430, 932], ['tablet', 'Tablet · 768 × 1024', 768, 1024], ['laptop', 'Laptop · 1366 × 768', 1366, 768], ['desktop', 'Desktop · 1440 × 900', 1440, 900]];   // v1.7.0: + laptop & desktop
var SD = { s: null, draf: {}, kotor: {}, undo: {}, dasar: {}, peran: 'SIS', hal: { SIS: 'beranda', CAL: 'beranda', INS: 'kelas', UMUM: 'login' }, orang: {}, hp: 'sedang', semua: false, form: 'daftar_siswa', langkah: 0, buka: '', seksi: {} };
function salinS(x) { return JSON.parse(JSON.stringify(x === undefined ? null : x)); }

function tabStudio(aktif) {
  var t = [['semua', 'Semua Layar', '#/studio/semua', ['studio.lihat', 'studio.tampilan']], ['tampilan', 'Ubah Tampilan', '#/studio', ['studio.lihat', 'studio.tampilan']], ['formulir', 'Formulir', '#/studio/formulir', ['studio.form']], ['sertifikat', 'Sertifikat', '#/sertifikat-desain', ['studio.sertifikat']], ['dokumen', 'Dokumen & Surat', '#/studio/dokumen', IZIN_STUDIO], ['riwayat', 'Riwayat', '#/studio/riwayat', ['studio.tampilan', 'studio.form']]]
    .filter(function (x) { return Sesi.boleh(x[3]); });
  return '<div class="tab" id="st-tab">' + t.map(function (x) { return '<a href="' + x[2] + '" class="' + (x[0] === aktif ? 'aktif' : '') + '">' + x[1] + (SD.kotor[x[0] === 'formulir' ? 'form' : x[0]] ? ' <span class="teks-emas" title="Belum disimpan">●</span>' : '') + '</a>'; }).join('') + '</div>';
}

/* ================= DATA CONTOH (tidak memakai data siapa pun) ================= */
function contohStudio(peran) {
  var h = App.sekarang().ymd, geser = function (n) { var d = keTgl(h); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }, pt = App.set('NAMA_PERUSAHAAN');
  var ins = peran === 'INS', nama = ins ? 'Hendra Wijaya' : 'Rina Kusuma', prog = { id: 'CONTOH', nama: 'Teknisi Listrik Industri', kejuruan: 'Teknik Listrik', mulai: geser(-9), selesai: geser(18), jp: 160, lokasi: 'Workshop Utama', hari_ke: 8, jumlah_hari: 20, status: 'Berjalan' };
  var hari = []; for (var i = -9; hari.length < 20; i++) { var g = keTgl(geser(i)).getDay(); if (g && g < 6 || geser(i) === h) hari.push(geser(i)); }
  var siswa = ['Rina Kusuma', 'Budi Santoso', 'Siti Aminah', 'Dedi Kurniawan', 'Maya Lestari', 'Agus Saputra'].map(function (n, i) { return { id: 'CONTOH-' + i, nama: n, jenis_kelamin: i % 2 ? 'Laki-laki' : 'Perempuan', umur: 20 + i, pendidikan: i % 2 ? 'SMK' : 'SMA', kab_kota: 'Kota Bekasi', no_hp: '62812000000' + i, foto: '', status: 'Diterima', disabilitas: i === 4 ? 'Ya' : 'Tidak', jenis_disabilitas: i === 4 ? 'Sensorik rungu' : '', catatan_disabilitas: i === 4 ? 'Beri instruksi tertulis' : '' }; });
  var cv = [{ id: 'c1', jenis: 'pendidikan', nama: 'SMK Negeri 1 Contoh', detail: 'Teknik Instalasi Listrik', tanggal_mulai: '2019', tanggal_selesai: '2022' }, { id: 'c2', jenis: 'keterampilan', nama: 'Instalasi Panel Listrik', tingkat: '4' }, { id: 'c3', jenis: 'bahasa', nama: 'Bahasa Inggris', tingkat: 'Menengah' }];
  var kerja = [{ id: 'k1', perusahaan: 'PT Contoh Sejahtera', jabatan: ins ? 'Supervisor Listrik' : 'Asisten Teknisi', mulai: '2023-01-10', berhenti: '2024-06-30', deskripsi: 'Memasang dan merawat instalasi listrik.', ada_surat: 'Ya' }];
  var orang = { id: 'CONTOH', nama: nama, foto: '', tempat_lahir: 'Bekasi', tanggal_lahir: ins ? '1985-05-12' : '2003-04-18', umur: ins ? 41 : 23, jenis_kelamin: ins ? 'Laki-laki' : 'Perempuan', agama: 'Islam', nik_samar: '327501••••••0001', no_hp: '6281200000001', email: 'contoh@email.com', alamat_ktp: 'Jl. Contoh No. 1', alamat: 'Jl. Contoh No. 1', provinsi: 'Jawa Barat', kab_kota: 'Kota Bekasi', kode_pos: '17111', domisili_sama: 'Ya', pendidikan: ins ? 'S1' : 'SMK', jurusan_pendidikan: 'Teknik Listrik', disabilitas: 'Tidak', punya_siapkerja: 'Tidak', judul_profesi: ins ? 'Instruktur Teknik Listrik' : 'Teknisi Listrik', tentang_saya: 'Teliti, disiplin, dan terbiasa bekerja dalam tim.', bidang: 'Teknik Listrik', bpjs: 'Ya', status: 'Aktif', riwayat_kerja: kerja, kontak_darurat: [{ id: 'd1', nama: 'Andi Kusuma', hubungan: 'Orang tua', no_hp: '6281200000002', serumah: 'Ya' }], cv: cv, sertifikasi: [], dokumen: [], jenis: ins ? 'Instruktur' : 'Siswa' };
  var tagihan = { id: 'T1', nomor: 'INV-CONTOH-0001', jenis: 'Pelatihan', status: 'Sebagian', nama_siswa: nama, nama_pelatihan: prog.nama, total: 3500000, subtotal: 3500000, terbayar: 1500000, sisa: 2000000, jatuh_tempo: geser(10), tanggal_terbit: geser(-9), item: [{ uraian: 'Biaya pelatihan', jumlah: 1, harga_satuan: 3500000 }], pembayaran: [{ id: 'P1', pembayaran_ke: 1, tanggal_bayar: geser(-8), jumlah: 1500000, metode: 'Transfer bank' }] };
  var calon = peran === 'CAL', kelas = [Object.assign({ siswa: siswa }, prog), Object.assign({}, prog, { id: 'CONTOH2', nama: 'Instalasi Penerangan', mulai: geser(-90), selesai: geser(-60), status: 'Selesai', siswa: siswa.slice(0, 3) })];
  return {
    'portal.beranda': { orang: { nama: nama, foto: '', id: 'SIS-CONTOH', status: 'Aktif', judul_profesi: 'Teknisi Listrik' }, program: calon ? null : Object.assign({ status_daftar: 'Diterima', kontak_admin: '' }, prog), instruktur: calon ? null : { nama: 'Hendra Wijaya', umur: 41, foto: '', bidang: 'Teknik Listrik', jenis_kelamin: 'Laki-laki', sertifikasi: ['Kompetensi', 'Metodologi'] },
      teman: calon ? [] : siswa.slice(1).map(function (x) { return x.nama; }), jadwal: calon ? [] : hari.filter(function (x) { return x >= h; }).slice(0, 4).map(function (x) { return { tanggal: x, judul: prog.nama, status: x === h ? 'Hari ini' : 'Terjadwal' }; }), kehadiran: calon ? null : 95, kelengkapan: 80, tagihan: calon ? null : tagihan, jumlah_tagihan: calon ? 0 : 1,
      riwayat: calon ? [] : [{ nama: 'Dasar Kelistrikan', mulai: geser(-200), selesai: geser(-180), jp: 40, status: 'Lulus' }], pendaftaran: [{ program: prog.nama, status: calon ? 'Terdaftar' : 'Diterima', tanggal: geser(-12) }], sertifikat: calon ? 0 : 1, cv: { terbuka: !calon, alasan: calon ? 'CV terbuka setelah Anda diterima.' : '' }, pengumuman: (SD.s && SD.s.pengumuman) || [], wa_admin: App.set('WA_ADMIN') || '6281200000000' },
    'pelatihan.saya': [{ program: prog.nama, kejuruan: prog.kejuruan, mulai: prog.mulai, selesai: prog.selesai, jp: 160, lokasi: prog.lokasi, status: 'Diterima', status_program: 'Berjalan', instruktur: 'Hendra Wijaya', hadir: 7, jumlah_hari: 20, sertifikat: null }, { program: 'Dasar Kelistrikan', kejuruan: prog.kejuruan, mulai: geser(-200), selesai: geser(-180), jp: 40, lokasi: prog.lokasi, status: 'Lulus', status_program: 'Selesai', instruktur: 'Hendra Wijaya', hadir: 10, jumlah_hari: 10, uji_hasil: 'Kompeten', sertifikat: { nomor: '001/CONTOH/2026', id_pendaftaran: 'CONTOH' } }],
    'portal.profil': orang, 'tagihan.saya': [tagihan], 'kelas.list': kelas,
    'absen.status': [{ id: 'CONTOH', nama: prog.nama, lokasi: prog.lokasi, lintang: -6.2383, bujur: 106.9756, radius_m: 100, hari_ke: 8, jumlah_hari: 20, tanggal: h, masuk: '', pulang: '' }],
    'psikotes.saya': [{ id: 'CONTOH', paket: 'Tes Minat Kerja', modul: ['Minat kerja (RIASEC)'], status: 'Ditugaskan', deskripsi: 'Contoh penugasan tes.', jumlah: 30, waktu: 20, batas_waktu: geser(5) }],
    'cv.data': { orang: Object.assign({}, orang, { alamat: orang.alamat_ktp }), kerja: kerja, item: cv, pelatihan: ins ? [] : [{ nama: prog.nama, penyelenggara: pt, tahun: h.slice(0, 4), jp: 160, status: 'Diterima' }], sertifikat: [], akses: ins ? { terbuka: true } : { terbuka: !calon, alasan: calon ? 'CV terbuka setelah Anda diterima.' : '', template: false, word: false, harga: { template: 28000, word: 28000 }, tagihan: {} }, kaki: ins ? undefined : 'Generated by ' + pt, perusahaan: pt, pilihan: { tpl: 0, warna: '', atur: null }, id: 'CONTOH', jenis: orang.jenis },
    'absensi.rekap': { program: prog, hari: hari, orang: siswa.map(function (x) { return { id: x.id, nama: x.nama, jenis: 'Siswa', disabilitas: x.disabilitas }; }), sel: (function () { var o = {}; hari.filter(function (x) { return x < h; }).forEach(function (x, i) { siswa.forEach(function (s, j) { o[s.id + '|' + x] = { k: (i + j) % 11 === 9 ? 'I' : 'H', masuk: '07.55', pulang: '16.02', luar: false, foto: [], alasan: '' }; }); }); return o; })() },
    'laporan.list': { program: prog, hari: hari, item: ['Kegiatan harian', 'Konsumsi', 'Uang saku'], maks: 10, peserta: siswa.map(function (x) { return { id: x.id, nama: x.nama }; }), foto: [] },
    'catatan.list': { siswa: { id: 'CONTOH-4', nama: 'Maya Lestari', disabilitas: 'Ya', jenis_disabilitas: 'Sensorik rungu', catatan_disabilitas: 'Beri instruksi tertulis' }, daftar: [{ id: 'n1', id_program: 'CONTOH', program: prog.nama, jenis: 'Penilaian', tanggal: geser(-1), isi: 'Rapi saat merangkai panel. Perlu latihan membaca gambar teknik.', nilai: '85', penulis: nama, milik: true }, { id: 'n2', id_program: 'CONTOH', program: prog.nama, jenis: 'Penanganan', tanggal: geser(-3), isi: 'Duduk di depan dan beri instruksi tertulis.', nilai: '', penulis: nama, milik: true }] },
    'psikotes.kelas': siswa.map(function (x, i) { return { id_siswa: x.id, nama: x.nama, program: prog.nama, id_program: prog.id, hasil: i < 2 ? [{ paket: 'Tes Minat Kerja', selesai: geser(-2) }] : [], akses: '', berlaku_sampai: '' }; }),
    'profil.ringkas': { jenis: 'Siswa', id: '', nama: 'Budi Santoso', foto: '', umur: 21, jenis_kelamin: 'Laki-laki', program: prog.nama, status: 'Diterima', sertifikat: 0, no_hp: '6281200000001', email: '', disabilitas: 'Tidak', lengkap: false }
  };
}
function contohLink(token) {
  var ins = /INSTRUKTUR|ASESOR/.test(token), ppn = /PENEMPATAN/.test(token), c = contohStudio('SIS'), p = c['pelatihan.saya'][0], S = SD.s, f = SD.draf.form || {}, k = ins ? 'daftar_instruktur' : 'daftar_siswa';
  return { status: 'Aktif', jenis: ins ? (/ASESOR/.test(token) ? 'Asesor' : 'Instruktur') : ppn ? 'Penempatan' : 'Siswa', judul: ins ? 'Pendaftaran ' + (/ASESOR/.test(token) ? 'Asesor' : 'Instruktur') + ' (contoh)' : ppn ? 'Penempatan Jepang (contoh)' : 'Teknisi Listrik Industri (contoh)', berlaku_sampai: '', izinkan_akun: !ins && !ppn, program: ins ? null : ppn ? { nama: 'Penempatan Jepang', kejuruan: 'Jepang' } : { nama: p.program, kejuruan: p.kejuruan, mulai: p.mulai, selesai: p.selesai, jp: 160, lokasi: p.lokasi, jumlah_hari: 20, uji_kompetensi: 'Tidak', instruktur: p.instruktur },
    dokumen: S.dokumen.map(function (j) { return { jenis: j, aturan: 'wajib' }; }), master: S.master, dokumen_wajib: S.dokumen, opsional: S.opsional, perusahaan: App.set('NAMA_PERUSAHAAN'), wa_admin: App.set('WA_ADMIN'), ocr: false,
    form: { atur: f[k] || {}, tambahan: (f[ins ? 'tambahan_instruktur' : 'tambahan_siswa'] || []).filter(function (x) { return !x.arsip && x.daftar !== false; }) } };
}

/* ================= JEMBATAN: menjawab permintaan bingkai HP ================= */
var StudioJembatan = window.StudioJembatan = {
  titik: null, c: {}, antre: null,
  tolak: function (m) { return Promise.reject({ code: 'PRATINJAU', message: m || 'Ini pratinjau Studio. Tidak ada data yang disimpan.' }); },
  panggil: function (peran, a, p) {
    var self = this;
    if (!Sesi.boot || !Sesi.boleh(IZIN_STUDIO)) return this.tolak('Sesi Studio berakhir. Masuk kembali.');
    if (a === 'batch') return Promise.all((p.calls || []).map(function (c) { return self.panggil(peran, c.action, c.payload || {}).then(function (d) { return { ok: true, data: d }; }, function (e) { return { ok: false, error: { code: e.code || 'PRATINJAU', message: e.message } }; }); }));
    if (!BACA[a]) return this.tolak();
    delete p._fresh;
    if (peran === 'ADM') return this.admin(a, p);
    if (peran === 'UMUM') {
      if (a === 'publik.link') return Promise.resolve(contohLink(p.token || ''));
      if (a === 'publik.verifikasi') return Promise.resolve({ valid: true, jenis: 'Sertifikat', nomor: '001/CONTOH/2026', nama: 'Rina Kusuma', program: 'Teknisi Listrik Industri', jp: 160, tanggal: App.sekarang().ymd, penerbit: App.set('NAMA_PERUSAHAAN') });
      if (a === 'publik.logo') return this.asli(a, p);
      if (a === 'publik.branding') return this.asli(a, p).then(function (b) { b = salinS(b); if (b && b.setting) b.setting.GOOGLE_CLIENT_ID = ''; return b; });
      return this.tolak('Tidak tersedia di pratinjau.');
    }
    var id = (SD.orang[peran] || {}).id || '', jadi;
    if (!id) {
      var c = contohStudio(peran); if (c[a]) { if (a === 'absen.status') this.titik = { latitude: -6.2384, longitude: 106.9757 }; return Promise.resolve(c[a]); }
      if (a === 'berkas.lihat') return this.asli(a, p);
      if (a === 'sertifikat.cetak') return this.tolak('Data contoh tidak punya berkas sertifikat. Pilih satu siswa di "Lihat sebagai" untuk mencobanya.');
    }
    jadi = this.server(peran, id, a, p);
    if (a === 'absen.status') jadi = jadi.then(function (d) { var x = (d || []).filter(function (y) { return y.lintang; })[0]; self.titik = x ? { latitude: Number(x.lintang) + .0001, longitude: Number(x.bujur) + .0001 } : null; return d; });
    if (a === 'auth.boot') jadi = jadi.then(function (b) {
      b = salinS(b); var t = SD.draf.tampilan || {}, f = SD.draf.form || {}; b.peringatan = []; b.me.wajib_ganti = false; if (!id && peran === 'INS') b.me.nama = 'Hendra Wijaya';
      b.menu = StudioUi.menu(b.menu, t[peran]); b.studio = { tampilan: salinS(t[peran] || {}), form: salinS(f) }; return b;
    });
    return jadi;
  },
  /** v1.7.0: layar admin memakai hak akun yang sedang membuka Studio, hanya membaca. NIK lengkap tidak pernah diminta. */
  admin: function (a, p) {
    if (a === 'auth.boot') { var b = salinS(Sesi.boot); b.me.wajib_ganti = false; b.studio = {}; return Promise.resolve(b); }
    if (a === 'siswa.nik' || p.nik_penuh || /^(studio|nik\.status|berkas\.unduh)/.test(a)) return this.tolak('Tidak ditampilkan di pratinjau.');
    return this.asli(a, p);
  },
  asli: function (a, p) { var k = a + JSON.stringify(p), self = this; if (!this.c[k]) this.c[k] = API.panggil(a, p, { diam: true }).catch(function (e) { delete self.c[k]; throw e; }); return this.c[k]; },
  /** Permintaan pada saat yang sama digabung menjadi satu panggilan baca-saja ke server */
  server: function (peran, id, a, p) {
    var k = [peran, id, a, JSON.stringify(p)].join('|'), self = this; if (this.c[k]) return this.c[k];
    var pr = this.c[k] = new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = {}; setTimeout(function () { var q = self.antre; self.antre = null; Object.keys(q).forEach(function (g) { while (q[g].length) self.kirim(g, q[g].splice(0, 10)); }); }, 15); }
      var g = peran + '|' + id; (self.antre[g] = self.antre[g] || []).push({ a: a, p: p, ok: ok, gagal: gagal });
    });
    pr.catch(function () { delete self.c[k]; }); return pr;
  },
  kirim: function (g, paket) {
    var x = g.split('|');
    API.panggil('studio.sebagai', { peran: x[0], id_orang: x[1], catat: paket.some(function (j) { return j.a === 'auth.boot'; }), calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: true }).then(function (h) {
      paket.forEach(function (j, i) { var r = h[i] || {}; if (r.ok) j.ok(r.data); else j.gagal(r.error || { message: 'Tidak tersedia di pratinjau.' }); });
    }, function (e) { paket.forEach(function (j) { j.gagal({ code: e.code, message: e.message }); }); });
  },
  lupa: function () { this.c = {}; }
};

/* ================= KEADAAN: draf, urungkan, simpan, terbitkan ================= */
function muatStudio(paksa) {
  return Q('studio.get', {}, { paksa: true, baru: paksa ? 0 : 20000 }).then(function (s) {
    if (SD.uid !== Sesi.uid) { SD.uid = Sesi.uid; SD.kotor = {}; SD.undo = {}; SD.orang = {}; SD.punya = {}; StudioJembatan.lupa(); }   // akun berganti di tab yang sama: draf & data orang sebelumnya tidak terbawa
    SD.s = s;
    ['tampilan', 'form'].forEach(function (b) { if (paksa || !SD.kotor[b]) { SD.draf[b] = salinS(s[b].draf || s[b].terbit || {}); SD.dasar[b] = s[b].dasar; SD.kotor[b] = false; SD.undo[b] = []; } });
  });
}
function bisaStudio(b) { return Sesi.boleh(b === 'form' ? 'studio.form' : 'studio.tampilan'); }
/** Satu perubahan: catat untuk Urungkan, jalankan, perbarui bilah status & bingkai HP. gabung = ketikan beruntun dihitung satu langkah. */
function ubahStudio(b, fn, gabung) {
  if (!bisaStudio(b)) return; var u = SD.undo[b] = SD.undo[b] || [], kini = JSON.stringify(SD.draf[b]);
  if (!gabung || SD.gabung !== gabung) u.push(kini); SD.gabung = gabung || ''; if (u.length > 60) u.shift();
  fn(SD.draf[b]); SD.kotor[b] = true; StudioLayar.status(b); StudioLayar.segarkan();
}
window.addEventListener('beforeunload', function (e) { if ((SD.kotor.tampilan || SD.kotor.form) && Sesi.boot) { e.preventDefault(); e.returnValue = ''; } });
function bilahStudio(b) {
  var bisa = bisaStudio(b), n = b === 'form' ? 'formulir' : 'tampilan';
  return '<div class="st-bilah"><span class="kecil" id="st-status"></span><span class="tumbuh"></span>' + (bisa ? '<button class="btn btn-hantu kecil" data-sa="urung" title="Urungkan perubahan terakhir">' + ik('rotate-ccw', 's16') + ' Urungkan</button><button class="btn btn-hantu kecil" data-sa="bawaan">Kembali ke bawaan</button><button class="btn btn-hantu kecil" data-sa="buang">Buang draf</button><button class="btn btn-garis kecil" data-sa="draf">' + ik('save', 's16') + ' Simpan draf</button><button class="btn btn-emas kecil" data-sa="terbit">' + ik('send', 's16') + ' Terbitkan</button>' : '<span class="chip abu">Hanya melihat ' + n + '</span>') + '</div>';
}
function aksiBilah(b, aksi, btn, ctx) {
  var nama = b === 'form' ? 'formulir' : 'tampilan HP', kirim = function (terbit, catatan) {
    return T('studio.simpan', { bagian: b, isi: SD.draf[b], terbit: terbit, catatan: catatan || '', dasar: SD.dasar[b] }).then(function (r) {
      SD.draf[b] = salinS(r.isi); SD.dasar[b] = r.dasar; SD.kotor[b] = false; SD.undo[b] = [];
      SD.s[b].draf = terbit ? null : salinS(r.isi); if (terbit) SD.s[b].terbit = salinS(r.isi);
      return r;
    });
  };
  if (aksi === 'urung') { var u = SD.undo[b] || []; if (!u.length) return Toast.info('Belum ada perubahan yang bisa diurungkan.'); SD.draf[b] = JSON.parse(u.pop()); SD.gabung = ''; SD.kotor[b] = u.length > 0 || JSON.stringify(SD.draf[b]) !== JSON.stringify(SD.s[b].draf || SD.s[b].terbit || {}); StudioLayar.ulang(); StudioLayar.segarkan(); return; }
  if (aksi === 'draf') return sibuk(btn, function () { return kirim(false).then(function () { Toast.sukses('Draf tersimpan. Pengguna belum melihat perubahan ini.'); StudioLayar.ulang(); }, tampilGalat); });
  if (aksi === 'terbit') {
    var m = Modal.buka({ judul: 'Terbitkan ' + nama + '?', isi: '<p>' + (b === 'form' ? 'Formulir baru langsung dipakai pendaftar berikutnya. Data yang sudah masuk tidak berubah.' : 'Siswa dan instruktur melihat tampilan baru setelah membuka ulang aplikasi.') + ' Versi sekarang tersimpan di Riwayat.</p><div class="isian mt16"><label for="st-cat">Catatan versi (opsional)</label><input class="inp" id="st-cat" maxlength="200" placeholder="Contoh: pengumuman libur akhir tahun" data-tanpa-kapital></div>',
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="st-ya">Terbitkan</button>' });
    $('#st-ya', m.el).onclick = function () { sibuk(this, function () { return kirim(true, $('#st-cat', m.el).value).then(function () { m.tutup(); Toast.sukses(b === 'form' ? 'Formulir diterbitkan.' : 'Tampilan HP diterbitkan.'); StudioLayar.ulang(); return Sesi.muatBoot().then(function () { return muatStudio(); }); }).catch(tampilGalat); }); };
    return;
  }
  if (aksi === 'bawaan') return konfirmasi('Kembali ke bawaan?', 'Semua pengaturan ' + nama + ' di layar ini dikosongkan menjadi bawaan aplikasi. Pengguna baru melihatnya setelah Anda menekan Terbitkan.' + (b === 'form' && ((SD.draf.form.tambahan_siswa || []).length || (SD.draf.form.tambahan_instruktur || []).length) ? ' Pertanyaan tambahan diarsipkan; jawaban yang sudah masuk tetap ada.' : ''), { ya: 'Ya, kosongkan' }).then(function (y) {
    if (!y) return; ubahStudio(b, function (d) { var arsip = {}; ['tambahan_siswa', 'tambahan_instruktur'].forEach(function (k) { var l = (d[k] || []).filter(function (x) { return terbitTambahan(k, x.k); }).map(function (x) { return Object.assign({}, x, { arsip: true }); }); if (l.length) arsip[k] = l; }); Object.keys(d).forEach(function (k) { delete d[k]; }); Object.assign(d, arsip); }); StudioLayar.ulang();
  });
  if (aksi === 'buang') {
    if (!SD.kotor[b] && !SD.s[b].draf) return Toast.info('Tidak ada draf.');
    return konfirmasi('Buang draf?', 'Perubahan yang belum diterbitkan dihapus. Layar kembali ke versi yang sekarang dilihat pengguna.', { bahaya: true, ya: 'Buang draf' }).then(function (y) { if (!y) return; (SD.s[b].draf ? T('studio.buangDraf', { bagian: b }) : Promise.resolve()).then(function () { SD.s[b].draf = null; SD.draf[b] = salinS(SD.s[b].terbit || {}); SD.kotor[b] = false; SD.undo[b] = []; Toast.sukses('Draf dibuang.'); StudioLayar.ulang(); StudioLayar.segarkan(); }, tampilGalat); });
  }
}

/* ================= BINGKAI HP ================= */
var StudioLayar = {
  ctx: null, gambarPanel: null, bagian: 'tampilan',
  hpKini: '',
  perangkat: function () { var k = this.bagian === 'semua' && this.hpKini ? this.hpKini : SD.hp; return STUDIO_PERANGKAT.filter(function (x) { return x[0] === k; })[0] || STUDIO_PERANGKAT[0]; },
  url: function (peran, hash) { return location.pathname + '?studio=1&p=' + peran + hash; },
  html: function (peran, hash, kls, id) { var p = this.perangkat(); return '<div class="st-hp ' + (p[2] > 1000 ? 'layar ' : '') + (kls || '') + '" style="width:' + p[2] + 'px;height:' + p[3] + 'px"><iframe ' + (id ? 'id="' + id + '" ' : '') + 'title="Pratinjau HP" src="' + esc(this.url(peran, hash)) + '" style="width:' + p[2] + 'px;height:' + p[3] + 'px"></iframe></div>'; },
  anak: function () { var out = []; $$('.st-hp iframe').forEach(function (f) { try { if (f.contentWindow && f.contentWindow.StudioAnak) out.push(f.contentWindow.StudioAnak); } catch (e) { } }); return out; },
  segarkan: debounce(function () { StudioLayar.anak().forEach(function (a) { a.segarkan(); }); }, 350),
  ulang: function () { if (this.ctx && !this.ctx.basi() && this.gambarPanel) this.gambarPanel(); this.status(this.bagian); },
  status: function (b) {
    if (!SD.s[b]) return; var e = $('#st-status'); if (!e || b !== this.bagian) return; var s = SD.s[b], k = SD.kotor[b], isi = Object.keys(s.terbit || {}).length;
    e.innerHTML = k ? '<b class="teks-emas">● Belum disimpan</b>' : s.draf ? '<b class="teks-emas">Draf tersimpan, belum diterbitkan</b>' : '<span class="redup">' + ik('circle-check', 's14') + (isi ? ' Sama dengan yang dilihat pengguna' : ' Tampilan bawaan aplikasi') + '</span>';
    var t = $('#st-tab'); if (t) $$('a', t).forEach(function (a) { var x = a.getAttribute('href') === '#/studio' ? 'tampilan' : a.getAttribute('href') === '#/studio/formulir' ? 'form' : ''; if (!x) return; var o = $('.teks-emas', a); if (SD.kotor[x] && !o) a.insertAdjacentHTML('beforeend', ' <span class="teks-emas" title="Belum disimpan">●</span>'); if (!SD.kotor[x] && o) o.remove(); });
  },
  /** Kolom memenuhi tinggi layar; HP diperkecil agar terlihat utuh */
  ukur: function () {
    var g = $('.st-grid'), w = $('#st-layar'); if (!g || !w) return; var z = UkuranUi.z || 1, isi = $('#isi'), lebar = lebarUi() > 1100;
    g.style.height = lebar ? Math.max(340, Math.floor(pxUi(isi.getBoundingClientRect().bottom - g.getBoundingClientRect().top + isi.scrollTop * z) - parseFloat(getComputedStyle(isi).paddingBottom) - 2)) + 'px' : '';
    var h = $('.st-hp', w); if (!h || SD.semua) return; var p = this.perangkat(), t = lebar ? w.clientHeight - 24 : 640, s = Math.min(1, t / (p[3] + 24), (w.clientWidth - 8) / (p[2] + 24)); if (s < .2) return;
    h.style.transform = 'scale(' + s + ')'; h.parentNode.style.width = Math.ceil((p[2] + 24) * s) + 'px'; h.parentNode.style.height = Math.ceil((p[3] + 24) * s) + 'px';
  }
};
window.addEventListener('resize', debounce(function () { StudioLayar.ukur(); }, 120)); window.addEventListener('ukuranui', function () { StudioLayar.ukur(); });

/* ================= HALAMAN STUDIO ================= */
Router.daftar('studio', {
  judul: 'Studio', sub: function (r) { return { semua: 'Semua layar & contoh formulir', formulir: 'Formulir', dokumen: 'Dokumen & surat', riwayat: 'Riwayat versi' }[r.args[0]] || 'Tampilan di layar HP pengguna'; }, izin: IZIN_STUDIO, muat: function () { return [['studio.get', {}]]; }, tanpaSegarDiam: true, kerangka: 'form',
  render: function (ctx) {
    var t = ctx.args[0] || '', bisaLihat = Sesi.boleh(['studio.lihat', 'studio.tampilan']);
    if (!t && !bisaLihat) { location.replace(Sesi.boleh('studio.form') ? '#/studio/formulir' : '#/sertifikat-desain'); return Promise.resolve(); }
    if (t === 'formulir' && !Sesi.boleh('studio.form')) { ctx.el.innerHTML = '<div class="kartu">' + kosong('lock', 'Anda tidak punya akses ke Studio Formulir', 'Minta izin "Studio: ubah formulir" ke Super Admin.') + '</div>'; return Promise.resolve(); }
    return muatStudio().then(function () {
      if (ctx.basi()) return; StudioLayar.ctx = ctx; StudioLayar.gambarPanel = null;
      if (t === 'semua') studioSemua(ctx); else if (t === 'formulir') studioFormulir(ctx); else if (t === 'dokumen') studioDokumen(ctx); else if (t === 'riwayat') studioRiwayat(ctx); else studioTampilan(ctx);
      ctx.nanti(function () { StudioLayar.ukur(); StudioLayar.status(StudioLayar.bagian); });
    });
  }
});

/* ---------- 1) TAMPILAN HP ---------- */
var STUDIO_PERAN = [['SIS', 'Siswa', 'graduation-cap'], ['CAL', 'Calon siswa', 'user-plus'], ['INS', 'Instruktur', 'presentation'], ['UMUM', 'Halaman umum', 'globe']];
var STUDIO_UMUM = [['login', 'Halaman masuk', 'log-in', '#/login'], ['daftar-siswa', 'Pendaftaran siswa', 'clipboard-list', '#/daftar/STUDIO-SISWA'], ['daftar-instruktur', 'Pendaftaran instruktur', 'user-round-check', '#/daftar/STUDIO-INSTRUKTUR'], ['verifikasi', 'Cek keaslian (pindai QR)', 'qr-code', '#/verifikasi/CONTOH']];
var STUDIO_MENU_PERAN = { SIS: ['beranda', 'absen', 'pelatihan-saya', 'profil-saya', 'tagihan-saya', 'psikotes-saya', 'panduan'], CAL: ['beranda', 'profil-saya', 'tagihan-saya', 'psikotes-saya', 'panduan'], INS: ['kelas', 'absen', 'profil-saya', 'absensi', 'laporan', 'psikotes', 'panduan'] };
var STUDIO_BLOK_NAMA = { aksi: 'Tombol cepat', pelatihan: 'Pelatihan berjalan', instruktur: 'Instruktur', teman: 'Teman sekelas', tagihan: 'Tagihan', riwayat: 'Riwayat pelatihan', profil: 'Kartu profil', jadwal: 'Jadwal', pengumuman: 'Pengumuman' };
var STUDIO_AKSI_NAMA = { absen: ['Absen Hari Ini', 'Selfie & lokasi GPS', 'Absen Masuk'], 'pelatihan-saya': ['Sertifikat Saya', 'Jumlah sertifikat (otomatis)', 'Lihat'], 'profil-saya': ['Buat CV', 'Status CV (otomatis)', 'Buka Editor'], 'tagihan-saya': ['Tagihan Saya', 'Status tagihan (otomatis)', 'Lihat'] };
function menuStudio(id) { var m = SD.s.menu.filter(function (x) { return x.id === id; })[0] || { id: id, label: id, ikon: 'file' }; return { id: id, label: SD.s.menu_nama[id] || m.label, ikon: m.ikon }; }
/** Menu yang benar-benar dimiliki peran ini (tergantung modul & kebijakan instruktur) */
function layarPeran(peran) {
  if (peran === 'UMUM') return STUDIO_UMUM.map(function (x) { return { id: x[0], label: x[1], ikon: x[2], hash: x[3] }; });
  var d = (SD.draf.tampilan[peran] || {}).menu, urut = lengkapStudio(d, STUDIO_MENU_PERAN[peran]), l = urut.map(function (x) { var m = menuStudio(x.id); return { id: x.id, label: x.label || m.label, ikon: m.ikon, sembunyi: x.sembunyi, hash: '#/' + x.id }; }), ada = SD.punya && SD.punya[peran + '|' + ((SD.orang[peran] || {}).id || '')];
  return ada ? l.filter(function (x) { return ada.indexOf(x.id) > -1; }) : l;
}
function lengkapStudio(d, semua) { var ada = {}, l = (d || []).filter(function (x) { return semua.indexOf(x.id) > -1; }).map(function (x) { ada[x.id] = 1; return Object.assign({}, x); }); semua.forEach(function (id) { if (!ada[id]) l.push({ id: id }); }); return l; }

function studioTampilan(ctx) {
  StudioLayar.bagian = 'tampilan'; var el = ctx.el, bisa = bisaStudio('tampilan');
  el.innerHTML = tabStudio('tampilan') + '<div class="st" data-tanpa-kapital>' + bilahStudio('tampilan') + '<div class="st-grid"><aside class="kartu tipis st-kiri" id="st-kiri"></aside><section class="st-tengah"><div class="st-alat" id="st-alat"></div><div class="st-layar" id="st-layar"></div></section><aside class="kartu tipis st-kanan" id="st-kanan"></aside></div></div>';
  var hash = function () { var l = layarPeran(SD.peran), x = l.filter(function (y) { return y.id === SD.hal[SD.peran]; })[0] || l[0]; SD.hal[SD.peran] = x.id; return x.hash; };
  var kiri = function () {
    $('#st-kiri', el).innerHTML = '<div class="redup kecil mb8">Tampilan untuk</div><div class="st-peran">' + STUDIO_PERAN.map(function (p) { return '<button type="button" class="' + (p[0] === SD.peran ? 'aktif' : '') + '" data-peran="' + p[0] + '">' + ik(p[2], 's16') + '<span>' + esc(p[0] === 'SIS' ? istilah('SISWA') : p[0] === 'INS' ? istilah('INSTRUKTUR') : p[1]) + '</span></button>'; }).join('') + '</div>' +
      (SD.peran === 'UMUM' ? '' : '<div class="redup kecil mt16 mb8">Lihat sebagai</div><button type="button" class="btn btn-garis kecil blok st-orang" data-orang-st>' + ik('user-round', 's16') + '<span class="potong">' + esc((SD.orang[SD.peran] || {}).nama || 'Data contoh') + '</span></button>') +
      '<div class="redup kecil mt16 mb8">Layar</div><div class="st-daftar">' + layarPeran(SD.peran).map(function (x) { return '<button type="button" class="' + (x.id === SD.hal[SD.peran] && !SD.semua ? 'aktif' : '') + (x.sembunyi ? ' mati' : '') + '" data-layar="' + x.id + '">' + ik(x.ikon, 's16') + '<span class="tumbuh potong">' + esc(x.label) + '</span>' + (x.sembunyi ? ik('eye-off', 's14') : '') + '</button>'; }).join('') + '</div>';
  };
  var alat = function () {
    $('#st-alat', el).innerHTML = '<select class="inp kecil" id="st-hp" aria-label="Ukuran HP">' + STUDIO_PERANGKAT.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === SD.hp ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select><button type="button" class="btn ' + (SD.semua ? 'btn-navy' : 'btn-garis') + ' kecil" data-semua>' + ik('images', 's16') + (SD.semua ? ' Satu layar' : ' Semua layar') + '</button><button type="button" class="btn btn-hantu kecil" data-muat title="Ambil data terbaru">' + ik('refresh-cw', 's16') + ' Muat ulang</button>';
    $('#st-hp', el).onchange = function () { SD.hp = this.value; layar(true); };
  };
  var pasangPantau = function (f) {   // daftar layar mengikuti menu yang benar-benar dimiliki orang/peran itu
    f.addEventListener('load', function () { var n = 0, t = setInterval(function () { try { var w = f.contentWindow, b = w && w.Sesi && w.Sesi.boot; if (b) { clearInterval(t); punya(b); } else if (++n > 60) clearInterval(t); } catch (e) { clearInterval(t); } }, 250); });
  };
  var punya = function () { var k = SD.peran + '|' + ((SD.orang[SD.peran] || {}).id || ''); SD.punya = SD.punya || {}; if (SD.punya[k] || SD.peran === 'UMUM') return; StudioJembatan.server(SD.peran, (SD.orang[SD.peran] || {}).id || '', 'auth.boot', {}).then(function (b) { SD.punya[k] = b.menu.map(function (m) { return m.id; }); if (!ctx.basi()) kiri(); }, function () { }); };
  var layar = function (baru) {
    var w = $('#st-layar', el), h = hash(), f = $('#st-bingkai', el), kunci = SD.peran + '|' + ((SD.orang[SD.peran] || {}).id || ''); w.classList.toggle('semua', SD.semua); $('.st-grid', el).classList.toggle('semua', SD.semua);
    if (SD.semua) {
      w.innerHTML = '<div class="st-galeri">' + layarPeran(SD.peran).filter(function (x) { return !x.sembunyi; }).map(function (x) { return '<figure><button type="button" class="st-mini" data-layar="' + x.id + '" aria-label="Buka ' + esc(x.label) + '"><span data-tunggu="' + esc(x.hash) + '" class="sk"></span></button><figcaption>' + esc(x.label) + '</figcaption></figure>'; }).join('') + '</div>';
      var antre = $$('[data-tunggu]', w), jalan = function () { var n = antre.shift(); if (!n || ctx.basi() || !document.contains(n)) return; var p = StudioLayar.perangkat(), s = 210 / (p[2] + 24), o = n.parentNode; o.style.height = Math.ceil((p[3] + 24) * s) + 'px'; o.innerHTML = StudioLayar.html(SD.peran, n.getAttribute('data-tunggu')); $('.st-hp', o).style.transform = 'scale(' + s + ')'; var i = $('iframe', o), sudah = false, lanjut = function () { if (!sudah) { sudah = true; jalan(); } }; i.onload = function () { setTimeout(lanjut, 250); }; setTimeout(lanjut, 6000); };
      setTimeout(function () { jalan(); jalan(); }, 0); return;   // dua per dua supaya ringan
    }
    if (!f || baru || f.getAttribute('data-kunci') !== kunci) { w.innerHTML = '<div class="st-muat">' + StudioLayar.html(SD.peran, h, '', 'st-bingkai') + '</div>'; f = $('#st-bingkai', el); f.setAttribute('data-kunci', kunci); pasangPantau(f); StudioLayar.ukur(); }
    else { try { f.contentWindow.StudioAnak.ke(h); } catch (e) { f.src = StudioLayar.url(SD.peran, h); } }
  };
  var kanan = function () { var w = $('#st-kanan', el), g = w.scrollTop; w.innerHTML = panelTampilan(bisa); w.scrollTop = g; };
  StudioLayar.gambarPanel = function () { kiri(); kanan(); };
  kiri(); alat(); kanan(); layar(true); punya();

  var D = function () { var t = SD.draf.tampilan; return t[SD.peran] = t[SD.peran] || {}; };
  var setel = function (jalur, v) { var o = D(), b = jalur.split('.'), i; for (i = 0; i < b.length - 1; i++) o = o[b[i]] = o[b[i]] || {}; if (v === '' || v === false) delete o[b[i]]; else o[b[i]] = v; };
  var daftarL = function (n) { var b = D(); return n === 'menu' ? lengkapStudio(b.menu, STUDIO_MENU_PERAN[SD.peran]) : lengkapStudio((b.beranda || {})[n], n === 'blok' ? Object.keys(STUDIO_BLOK_NAMA) : Object.keys(STUDIO_AKSI_NAMA)); };
  var simpanL = function (n, l) { if (n === 'menu') D().menu = l; else { var o = D(); o.beranda = o.beranda || {}; o.beranda[n] = l; } };
  el.addEventListener('input', function (e) {
    var t = e.target, j = t.getAttribute('data-st'), l = t.getAttribute('data-sl'), pg = t.getAttribute('data-spg');
    if (j) ubahStudio('tampilan', function () { setel(j, t.type === 'checkbox' ? t.checked : t.value.trim()); }, 'i' + SD.peran + j);
    if (l) { var x = l.split('.'); ubahStudio('tampilan', function () { var d = daftarL(x[0]), r = d.filter(function (y) { return y.id === x[1]; })[0], v = t.value.trim(); if (v) r[x[2]] = v; else delete r[x[2]]; simpanL(x[0], d); }, 'l' + SD.peran + l); if (x[0] === 'menu') kiri(); }
    if (pg) ubahStudio('tampilan', function () { D().beranda = D().beranda || {}; D().beranda.pengumuman = $$('.st-pg', el).map(function (k) { return { judul: $('[data-spg=judul]', k).value, isi: $('[data-spg=isi]', k).value }; }); }, 'pg' + SD.peran);
  });
  el.addEventListener('toggle', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-seksi'); if (k) SD.seksi[k] = e.target.open; }, true);
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !el.contains(b)) return; var x;
    if ((x = b.getAttribute('data-sa'))) return aksiBilah('tampilan', x, b, ctx);
    if ((x = b.getAttribute('data-peran'))) { SD.peran = x; kiri(); kanan(); layar(true); punya(); return; }
    if ((x = b.getAttribute('data-layar'))) { SD.hal[SD.peran] = x; var dari = SD.semua; SD.semua = false; kiri(); alat(); kanan(); layar(dari); return; }
    if (b.hasAttribute('data-semua')) { SD.semua = !SD.semua; kiri(); alat(); layar(true); StudioLayar.ukur(); return; }
    if (b.hasAttribute('data-muat')) { StudioJembatan.lupa(); SD.punya = {}; layar(true); punya(); return; }
    if (b.hasAttribute('data-orang-st')) { pilihOrangStudio(function () { kiri(); layar(true); punya(); }); return; }
    if ((x = b.getAttribute('data-geser'))) {   // "menu.beranda.naik"
      var p = x.split('.'); ubahStudio('tampilan', function () { var d = daftarL(p[0]), i = d.map(function (y) { return y.id; }).indexOf(p[1]), k = i + (p[2] === 'naik' ? -1 : 1); if (p[2] === 'mata') { if (d[i].sembunyi) delete d[i].sembunyi; else d[i].sembunyi = true; } else { if (k < 0 || k >= d.length) return; var s = d[i]; d[i] = d[k]; d[k] = s; } simpanL(p[0], d); });
      kiri(); kanan(); var f = $('[data-geser="' + x + '"]', el); if (f) f.focus(); return;
    }
    if ((x = b.getAttribute('data-nav'))) { ubahStudio('tampilan', function () { var n = navStudio(), i = n.indexOf(x); if (i > -1) n.splice(i, 1); else { if (n.length >= 5) { Toast.info('Paling banyak 5 tombol di navigasi bawah.'); return; } n.push(x); } D().nav = n; }); kanan(); return; }
    if (b.hasAttribute('data-pg-tambah')) { ubahStudio('tampilan', function () { D().beranda = D().beranda || {}; (D().beranda.pengumuman = D().beranda.pengumuman || []).push({ judul: '', isi: '' }); }); kanan(); var pj = $$('.st-pg [data-spg=judul]', el).pop(); if (pj) pj.focus(); return; }
    if ((x = b.getAttribute('data-pg-hapus'))) { ubahStudio('tampilan', function () { D().beranda.pengumuman.splice(+x, 1); if (!D().beranda.pengumuman.length) delete D().beranda.pengumuman; }); kanan(); }
  });
}
function navStudio() { var d = SD.draf.tampilan[SD.peran] || {}; if (d.nav) return d.nav.slice(); var ada = STUDIO_MENU_PERAN[SD.peran]; return ['beranda', 'absen', 'pelatihan-saya', 'profil-saya', 'tagihan-saya'].filter(function (x) { return ada.indexOf(x) > -1; }); }
function isianStudio(attr, label, nilai, ph, o) {
  o = o || {}; return '<div class="isian"><label>' + esc(label) + '</label>' + (o.area ? '<textarea class="inp" rows="' + o.area + '" ' + attr + ' maxlength="' + (o.maks || 600) + '" placeholder="' + esc(ph || '') + '"' + (o.mati ? ' disabled' : '') + '>' + esc(nilai || '') + '</textarea>' : '<input class="inp kecil" ' + attr + ' maxlength="' + (o.maks || 100) + '" placeholder="' + esc(ph || '') + '" value="' + esc(nilai || '') + '"' + (o.mati ? ' disabled' : '') + '>') + (o.bantu ? '<span class="bantu">' + o.bantu + '</span>' : '') + '</div>';
}
function seksiStudio(id, judul, isi, buka) { var b = SD.seksi[id] === undefined ? buka : SD.seksi[id]; return '<details class="st-seksi" data-seksi="' + id + '"' + (b ? ' open' : '') + '><summary>' + esc(judul) + ik('chevron-right', 's16') + '</summary><div class="kolom" style="gap:12px">' + isi + '</div></details>'; }
function barisStudio(l, x, i, n, nama, o) {
  o = o || {}; var k = l + '.' + x.id + '.', m = o.mati ? ' disabled' : '';
  return '<div class="st-baris' + (x.sembunyi ? ' mati' : '') + '"><div class="st-panah"><button type="button" data-geser="' + k + 'naik" aria-label="Naikkan ' + esc(nama) + '"' + (i && !o.mati ? '' : ' disabled') + '>' + ik('chevron-up', 's14') + '</button><button type="button" data-geser="' + k + 'turun" aria-label="Turunkan ' + esc(nama) + '"' + (i < n - 1 && !o.mati ? '' : ' disabled') + '>' + ik('chevron-up', 's14 balik') + '</button></div><div class="tumbuh">' + (o.isi || '<b class="kecil">' + esc(nama) + '</b>') + '</div>' +
    (o.tetap ? '<span class="redup" title="Selalu tampil">' + ik('lock', 's14') + '</span>' : '<button type="button" class="btn btn-hantu ikon kecil" data-geser="' + k + 'mata" aria-label="' + (x.sembunyi ? 'Tampilkan ' : 'Sembunyikan ') + esc(nama) + '"' + m + '>' + ik(x.sembunyi ? 'eye-off' : 'eye', 's16') + '</button>') + '</div>';
}
function panelTampilan(bisa) {
  var P = SD.peran, d = SD.draf.tampilan[P] || {}, id = SD.hal[P], M = { mati: !bisa };
  if (P === 'UMUM') {
    var u = { login: ['Halaman masuk', 'Judul, teks, warna, dan gambar halaman masuk.', 'pengaturan.ubah', '#/pengaturan?tab=login', 'Ubah halaman masuk'], 'daftar-siswa': ['Formulir pendaftaran siswa', 'Label, urutan, pertanyaan tambahan, dan teks persetujuan.', 'studio.form', '#/studio/formulir', 'Ubah formulir'], 'daftar-instruktur': ['Formulir instruktur & asesor', 'Label, urutan, dan pertanyaan tambahan.', 'studio.form', '#/studio/formulir', 'Ubah formulir'], verifikasi: ['Cek keaslian', 'Terbuka saat QR sertifikat atau surat dipindai. Isinya selalu dari data yang tersimpan.', '', '', ''] }[id];
    return '<h3>' + u[0] + '</h3><p class="redup kecil">' + u[1] + '</p>' + (u[3] ? (Sesi.boleh(u[2]) ? '<a class="btn btn-emas kecil" href="' + u[3] + '"' + (id.indexOf('daftar') === 0 ? ' data-buka-form="' + (id === 'daftar-siswa' ? 'daftar_siswa' : 'daftar_instruktur') + '"' : '') + '>' + ik('pencil', 's16') + ' ' + u[4] + '</a>' : '<p class="redup kecil">Anda belum punya izin mengubahnya.</p>') : '');
  }
  var m = menuStudio(id), h = (d.halaman || {})[id] || {}, b = d.beranda || {}, siswa = P !== 'INS', j = 'halaman.' + id + '.', x, html = '<h3>' + esc(m.label) + '</h3>';
  if (id === 'beranda') {
    html += seksiStudio('sapaan', 'Sapaan', isianStudio('data-st="beranda.salam"', 'Kalimat sapaan', b.salam, 'Selamat datang kembali, {nama}!', M) + isianStudio('data-st="beranda.sub"', 'Kalimat di bawahnya', b.sub, 'Otomatis: nama program dan hari ke-', { maks: 200, mati: !bisa, bantu: 'Bisa memakai {nama}, {program}, {hari_ke}, {jumlah_hari}, {perusahaan}.' }) + isianStudio('data-st="beranda.tombol"', 'Tulisan tombol', b.tombol, P === 'SIS' ? 'Absen Sekarang' : 'Lengkapi Profil', { maks: 40, mati: !bisa }), true);
    var bl = lengkapStudio(b.blok, Object.keys(STUDIO_BLOK_NAMA));
    html += seksiStudio('blok', 'Susunan beranda', '<p class="redup kecil" style="margin:0">Urutan berlaku di HP. Mata menyembunyikan bagian.</p>' + bl.map(function (y, i) { var n = STUDIO_BLOK_NAMA[y.id]; return barisStudio('blok', y, i, bl.length, n, { mati: !bisa, isi: y.id === 'aksi' || y.id === 'profil' ? '<b class="kecil">' + n + '</b>' : '<input class="inp kecil" aria-label="Judul ' + esc(n) + '" data-sl="blok.' + y.id + '.judul" maxlength="60" placeholder="' + esc(n) + '" value="' + esc(y.judul || '') + '"' + (bisa ? '' : ' disabled') + '>' }); }).join(''), true);
    var ak = lengkapStudio(b.aksi, Object.keys(STUDIO_AKSI_NAMA)).filter(function (y) { return STUDIO_MENU_PERAN[P].indexOf(y.id) > -1; });
    html += seksiStudio('aksi', 'Tombol cepat', ak.map(function (y, i) { var n = STUDIO_AKSI_NAMA[y.id], f = function (k, z, mx) { return '<input class="inp kecil" aria-label="' + ['Judul', 'Keterangan', 'Tombol'][z] + ' ' + esc(n[0]) + '" data-sl="aksi.' + y.id + '.' + k + '" maxlength="' + mx + '" placeholder="' + esc(n[z]) + '" value="' + esc(y[k] || '') + '"' + (bisa ? '' : ' disabled') + '>'; }; return barisStudio('aksi', y, i, ak.length, n[0], { mati: !bisa, isi: '<div class="kolom" style="gap:6px">' + f('judul', 0, 40) + f('sub', 1, 60) + f('tombol', 2, 30) + '</div>' }); }).join(''));
    var pg = b.pengumuman || [];
    html += seksiStudio('pengumuman', 'Pengumuman khusus HP', (pg.length ? '' : '<p class="redup kecil" style="margin:0">Belum ada. Beranda memakai pengumuman dari Pengaturan → Identitas.</p>') + pg.map(function (y, i) { return '<div class="st-pg"><div class="baris"><input class="inp kecil" data-spg="judul" maxlength="100" placeholder="Judul" value="' + esc(y.judul) + '"' + (bisa ? '' : ' disabled') + '>' + (bisa ? '<button type="button" class="btn btn-hantu ikon kecil" data-pg-hapus="' + i + '" aria-label="Hapus pengumuman">' + ik('trash-2', 's16') + '</button>' : '') + '</div><textarea class="inp" rows="2" data-spg="isi" maxlength="600" placeholder="Isi pengumuman"' + (bisa ? '' : ' disabled') + '>' + esc(y.isi) + '</textarea></div>'; }).join('') + (bisa && pg.length < 10 ? '<button type="button" class="tambah-garis" data-pg-tambah>' + ik('plus') + 'Tambah pengumuman</button>' : ''));
    html += seksiStudio('wa', 'Tombol WhatsApp', isianStudio('data-st="beranda.wa_teks"', 'Tulisan', b.wa_teks, 'Hubungi Admin', { maks: 40, mati: !bisa }) + '<label class="cek"><input type="checkbox" data-st="beranda.wa_sembunyi"' + (b.wa_sembunyi ? ' checked' : '') + (bisa ? '' : ' disabled') + '> Sembunyikan tombol ini</label>');
  }
  html += seksiStudio('halaman', 'Judul & catatan halaman', isianStudio('data-st="' + j + 'judul"', 'Judul halaman', h.judul, id === 'beranda' ? 'Beranda ' + istilah('SISWA') : m.label, { maks: 60, mati: !bisa }) + isianStudio('data-st="' + j + 'sub"', 'Keterangan judul', h.sub, 'Bawaan', M) + isianStudio('data-st="' + j + 'catatan"', 'Catatan di atas halaman', h.catatan, 'Kosong = tidak ada catatan', { area: 3, mati: !bisa }) + '<label class="cek"><input type="checkbox" data-st-jenis="' + j + 'jenis"' + (h.jenis === 'peringatan' ? ' checked' : '') + (bisa ? '' : ' disabled') + '> Tampilkan catatan sebagai peringatan (kuning)</label>', id !== 'beranda');
  var mn = lengkapStudio(d.menu, STUDIO_MENU_PERAN[P]), pertama = siswa ? 'beranda' : 'kelas';
  html += seksiStudio('menu', 'Menu', '<p class="redup kecil" style="margin:0">Menu yang disembunyikan hilang dari daftar menu, navigasi bawah, dan tombol cepat.</p>' + mn.map(function (y, i) { var n = menuStudio(y.id).label; return barisStudio('menu', y, i, mn.length, n, { mati: !bisa, tetap: y.id === pertama, isi: '<input class="inp kecil" aria-label="Nama menu ' + esc(n) + '" data-sl="menu.' + y.id + '.label" maxlength="40" placeholder="' + esc(n) + '" value="' + esc(y.label || '') + '"' + (bisa ? '' : ' disabled') + '>' }); }).join('') +
    (siswa ? '<div><b class="kecil">Navigasi bawah</b><p class="redup kecil" style="margin:2px 0 8px">Paling banyak 5, urut sesuai yang dipilih.</p><div class="baris bungkus" style="gap:6px">' + STUDIO_MENU_PERAN[P].map(function (y) { var k = navStudio().indexOf(y); return '<button type="button" class="st-chip' + (k > -1 ? ' aktif' : '') + '" data-nav="' + y + '"' + (bisa ? '' : ' disabled') + '>' + (k > -1 ? (k + 1) + '. ' : '') + esc(menuStudio(y).label) + '</button>'; }).join('') + '</div></div>' : '<p class="redup kecil" style="margin:0">Instruktur membuka menu lewat tombol di kiri atas.</p>'));
  return html;
}
document.addEventListener('change', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-st-jenis'); if (!k) return; var c = e.target.checked, b = k.split('.'); ubahStudio('tampilan', function (t) { var o = t[SD.peran] = t[SD.peran] || {}; o.halaman = o.halaman || {}; o.halaman[b[1]] = o.halaman[b[1]] || {}; if (c) o.halaman[b[1]].jenis = 'peringatan'; else delete o.halaman[b[1]].jenis; }); });
document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-buka-form]'); if (a) { SD.form = a.getAttribute('data-buka-form'); SD.langkah = 0; } });

function pilihOrangStudio(sesudah) {
  var P = SD.peran, ins = P === 'INS', m = Modal.buka({ judul: 'Lihat sebagai', isi: '<p class="redup kecil" style="margin-top:0">Data contoh tidak memakai data siapa pun. Bila memilih orang, pratinjau hanya membaca datanya dan tercatat di Audit Log.</p><button type="button" class="btn btn-garis blok" data-po="">' + ik('flask-conical', 's16') + ' Data contoh</button><input class="inp mt16" id="po-q" placeholder="Cari nama ' + esc((ins ? istilah('INSTRUKTUR') : istilah('SISWA')).toLowerCase()) + '" autocomplete="off" data-tanpa-kapital><div class="st-orang-daftar mt8" id="po-d"><div class="sk sk-baris"></div></div>', kaki: false }), no = 0;
  var cari = function () {
    var g = ++no; Q('studio.orang', { peran: P, q: $('#po-q', m.el).value.trim() }, { ttl: 60000 }).then(function (r) {
      if (g !== no) return; var w = $('#po-d', m.el);
      if (!r.boleh) { $('#po-q', m.el).remove(); w.innerHTML = '<p class="redup kecil">Memilih orang memerlukan izin melihat data ' + (ins ? 'instruktur' : 'siswa') + '.</p>'; return; }
      w.innerHTML = r.daftar.map(function (x) { return '<button type="button" data-po="' + esc(x.id) + '"><span class="tumbuh potong">' + esc(x.nama) + '</span>' + (x.akun ? '' : '<span class="redup kecil">belum punya akun</span>') + '</button>'; }).join('') + (r.jumlah > r.daftar.length ? '<p class="redup kecil">' + fAngka(r.jumlah - r.daftar.length) + ' nama lain. Ketik nama untuk mencari.</p>' : '') || '<p class="redup kecil">Tidak ditemukan.</p>';
    }, function (er) { $('#po-d', m.el).innerHTML = '<p class="merah kecil">' + esc(er.message) + '</p>'; });
  };
  $('#po-q', m.el).oninput = debounce(cari, 250); cari();
  m.el.addEventListener('click', function (e) { var b = e.target.closest('[data-po]'); if (!b) return; var id = b.getAttribute('data-po'); SD.orang[P] = id ? { id: id, nama: $('.tumbuh', b).textContent } : null; m.tutup(); sesudah(); });
}

/* ---------- 2) FORMULIR ---------- */
var STUDIO_FORM = {
  daftar_siswa: { nama: 'Pendaftaran siswa', ket: 'Link pendaftaran pelatihan & penempatan', peran: 'UMUM', hash: '#/daftar/STUDIO-SISWA', tambah: 'tambahan_siswa', langkah: [['Biodata', 'biodata'], ['Alamat & Kontak', 'alamat', ['kontak_darurat']], ['Pendidikan & Riwayat Kerja', 'pendidikan', ['riwayat_kerja']], ['Profil CV', 'cv', ['cv']], ['Dokumen', ''], ['Persetujuan', '']] },
  daftar_instruktur: { nama: 'Pendaftaran instruktur & asesor', ket: 'Link pendaftaran instruktur', peran: 'UMUM', hash: '#/daftar/STUDIO-INSTRUKTUR', tambah: 'tambahan_instruktur', langkah: [['Biodata', 'biodata'], ['Kontak & Keahlian', 'kontak'], ['Pendidikan & Pengalaman', '', ['cv', 'riwayat_kerja']], ['Dokumen', ''], ['Persetujuan', '']] },
  profil_siswa: { nama: 'Profil siswa', ket: 'Diisi sendiri di menu Profil & CV', peran: 'SIS', hash: '#/profil-saya', tambah: 'tambahan_siswa', langkah: [['Profil', 'profil', ['riwayat_kerja', 'kontak_darurat', 'cv']]] },
  profil_instruktur: { nama: 'Profil instruktur', ket: 'Diisi sendiri di menu Profil & CV', peran: 'INS', hash: '#/profil-saya', tambah: 'tambahan_instruktur', langkah: [['Profil', 'profil', ['riwayat_kerja', 'cv']]] }
};
var STUDIO_ULANG_NAMA = { kontak_darurat: 'Kontak darurat', riwayat_kerja: 'Riwayat kerja', cv: 'Riwayat pendidikan & profil CV' }, STUDIO_TIPE = [['teks', 'Jawaban singkat'], ['area', 'Paragraf'], ['angka', 'Angka'], ['tanggal', 'Tanggal'], ['yatidak', 'Ya / Tidak'], ['segmen', 'Pilihan (tombol)'], ['pilih', 'Pilihan (daftar turun)']];
function terbitTambahan(grup, k) { return ((SD.s.form.terbit || {})[grup] || []).some(function (x) { return x.k === k; }); }
function specStudio(f) {
  var S = SD.s, o = {}, catat = function (l) { l.forEach(function (s) { o[s.k] = s; }); };
  if (f === 'daftar_instruktur') { var i = specDaftarInstruktur({ master: S.master }); catat(i.biodata); catat(i.kontak); }
  else if (f === 'profil_instruktur') catat(SPEC_INS);
  else { var sp = specSiswa(S.master, f === 'daftar_siswa' ? S.opsional : []); ['biodata', 'alamat', 'pendidikan', 'cv'].forEach(function (b) { catat(sp[b]); }); }
  return o;
}
function tambahanForm(f) { var F = SD.draf.form, prof = f.indexOf('profil') === 0; return (F[STUDIO_FORM[f].tambah] || []).filter(function (x) { return !x.arsip && (prof ? x.profil : x.daftar !== false); }); }
/** Urutan isian per bagian seperti yang akan tampil */
function susunanForm(f) {
  var asal = SD.s.form_bagian[f], u = (SD.draf.form[f] || {}).urut || {}, out = {}, ada = {}, semua = {}, tb = tambahanForm(f), id = Object.keys(asal);
  id.forEach(function (b) { asal[b].split(' ').forEach(function (k) { semua[k] = b; }); }); tb.forEach(function (x) { semua[x.k] = asal[x.bagian] !== undefined ? x.bagian : id[0]; });
  id.forEach(function (b) { out[b] = (u[b] || []).filter(function (k) { var y = semua[k] && !ada[k]; if (y) ada[k] = 1; return y; }); });
  Object.keys(semua).forEach(function (k) { if (!ada[k]) out[semua[k]].push(k); }); return out;
}
function studioFormulir(ctx) {
  StudioLayar.bagian = 'form'; SD.semua = false; var el = ctx.el;
  el.innerHTML = tabStudio('formulir') + '<div class="st" data-tanpa-kapital>' + bilahStudio('form') + '<div class="st-grid"><aside class="kartu tipis st-kiri" id="st-kiri"></aside><section class="st-tengah"><div class="st-layar" id="st-layar"></div></section><aside class="kartu tipis st-kanan" id="st-kanan"></aside></div></div>';
  var X = function () { return STUDIO_FORM[SD.form]; }, F = function () { var d = SD.draf.form; return d[SD.form] = d[SD.form] || {}; };
  var kiri = function () {
    var d = SD.draf.form[SD.form] || {};
    $('#st-kiri', el).innerHTML = '<div class="redup kecil mb8">Formulir</div><div class="st-daftar">' + Object.keys(STUDIO_FORM).map(function (k) { return '<button type="button" class="' + (k === SD.form ? 'aktif' : '') + '" data-form="' + k + '">' + ik(k.indexOf('daftar') === 0 ? 'clipboard-list' : 'user-round', 's16') + '<span class="tumbuh"><b>' + esc(STUDIO_FORM[k].nama) + '</b><small>' + esc(STUDIO_FORM[k].ket) + '</small></span></button>'; }).join('') + '</div>' +
      (X().langkah.length > 1 ? '<div class="redup kecil mt16 mb8">Langkah</div><div class="st-daftar">' + X().langkah.map(function (l, i) { return '<button type="button" class="' + (i === SD.langkah ? 'aktif' : '') + '" data-lk="' + i + '"><i class="st-no">' + (i + 1) + '</i><span class="tumbuh potong">' + esc((d.langkah && d.langkah[i]) || l[0]) + '</span></button>'; }).join('') + '</div>' : '');
  };
  var layar = function (baru) {
    var f = $('#st-bingkai', el), k = SD.form, n = SD.langkah;
    if (!f || baru) { $('#st-layar', el).innerHTML = '<div class="st-muat">' + StudioLayar.html(X().peran, X().hash, '', 'st-bingkai') + '</div>'; f = $('#st-bingkai', el); f.onload = function () { if (k.indexOf('daftar') === 0) try { f.contentWindow.StudioAnak.langkah(SD.langkah); } catch (e) { } }; StudioLayar.ukur(); }
    else if (k.indexOf('daftar') === 0) try { f.contentWindow.StudioAnak.langkah(n); } catch (e) { }
  };
  var kanan = function () { var w = $('#st-kanan', el), g = w.scrollTop; w.innerHTML = panelFormulir(); w.scrollTop = g; };
  StudioLayar.gambarPanel = function () { kiri(); kanan(); };
  if (SD.langkah >= X().langkah.length) SD.langkah = 0;
  kiri(); kanan(); layar(true);
  var setel = function (jalur, v) { var o = F(), b = jalur.split('.'), i; for (i = 0; i < b.length - 1; i++) o = o[b[i]] = o[b[i]] || {}; if (v === '' || v === false || v === undefined) delete o[b[i]]; else o[b[i]] = v; };
  el.addEventListener('input', function (e) {
    var t = e.target, j = t.getAttribute('data-sf'), a = t.getAttribute('data-sa-lk');
    if (j) ubahStudio('form', function () { setel(j, t.type === 'checkbox' ? t.checked : t.value.trim()); }, 'f' + SD.form + j);
    if (a) { ubahStudio('form', function () { var n = X().langkah.length, l = (F()[a] || []).slice(); for (var i = 0; i < n; i++) l[i] = l[i] || ''; l[SD.langkah] = t.value.trim(); if (l.some(String)) F()[a] = l; else delete F()[a]; }, 'a' + SD.form + a + SD.langkah); if (a === 'langkah') kiri(); }
  });
  el.addEventListener('change', function (e) {
    var t = e.target, k = t.getAttribute('data-wajib'), p = t.getAttribute('data-pindah');
    if (k) { ubahStudio('form', function () { setel('isian.' + k + '.wajib', undefined); F().isian = F().isian || {}; F().isian[k] = F().isian[k] || {}; if (t.value === 'wajib') F().isian[k].wajib = true; else if (t.value === 'opsional') F().isian[k].wajib = false; }); kanan(); }
    if (p) { ubahStudio('form', function () { var s = susunanForm(SD.form); Object.keys(s).forEach(function (b) { s[b] = s[b].filter(function (x) { return x !== p; }); }); s[t.value].push(p); F().urut = s; }); Toast.info('Dipindah ke langkah ' + t.options[t.selectedIndex].text + '.'); SD.buka = ''; kanan(); }
  });
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !el.contains(b)) return; var x;
    if ((x = b.getAttribute('data-sa'))) return aksiBilah('form', x, b, ctx);
    if ((x = b.getAttribute('data-form'))) { SD.form = x; SD.langkah = 0; SD.buka = ''; kiri(); kanan(); layar(true); return; }
    if ((x = b.getAttribute('data-lk')) !== null) { SD.langkah = +x; SD.buka = ''; kiri(); kanan(); layar(); return; }
    if ((x = b.getAttribute('data-isian-buka'))) { if (/^x_/.test(x)) { dialogPertanyaan(x, kanan); return; } SD.buka = SD.buka === x ? '' : x; kanan(); return; }
    if ((x = b.getAttribute('data-fg'))) {
      var p = x.split('.'); ubahStudio('form', function () {
        if (p[1] === 'mata') { var is = (F().isian || {})[p[0]] || {}; setel('isian.' + p[0] + '.sembunyi', !is.sembunyi); return; }
        var s = susunanForm(SD.form), g = X().langkah[SD.langkah][1], i = s[g].indexOf(p[0]), k = i + (p[1] === 'naik' ? -1 : 1); if (k < 0 || k >= s[g].length) return; var t = s[g][i]; s[g][i] = s[g][k]; s[g][k] = t; F().urut = s;
      }); kanan(); var f = $('[data-fg="' + x + '"]', el); if (f) f.focus(); return;
    }
    if ((x = b.getAttribute('data-ulang-mata'))) { ubahStudio('form', function () { var u = ((F().ulang || {})[x] || {}).sembunyi; setel('ulang.' + x + '.sembunyi', !u); }); kanan(); return; }
    if ((x = b.getAttribute('data-isian-awal'))) { ubahStudio('form', function () { if (F().isian) delete F().isian[x]; }); kanan(); return; }
    if (b.hasAttribute('data-tanya-baru')) { dialogPertanyaan('', kanan); return; }
    if ((x = b.getAttribute('data-tanya-pulih'))) { ubahStudio('form', function (d) { d[X().tambah].forEach(function (y) { if (y.k === x) delete y.arsip; }); }); kanan(); }
  });
}
function panelFormulir() {
  var X = STUDIO_FORM[SD.form], L = X.langkah[SD.langkah], d = SD.draf.form[SD.form] || {}, is = d.isian || {}, sp = specStudio(SD.form), prof = SD.form.indexOf('profil') === 0, n = X.langkah.length, h = '<h3>' + esc((d.langkah && d.langkah[SD.langkah]) || L[0]) + '</h3>';
  var kunci = SD.s.form_kunci[SD.form], ikut = SD.s.form_ikut, tb = {}; tambahanForm(SD.form).forEach(function (x) { tb[x.k] = x; });
  if (L[1]) {
    var l = susunanForm(SD.form)[L[1]];
    h += '<p class="redup kecil">Klik isian untuk mengubahnya.</p><div class="kolom" style="gap:6px">' + l.map(function (k, i) {
      var t = tb[k], s = t ? { label: t.label, wajib: t.wajib } : sp[k]; if (!s) return ''; var x = is[k] || {}, tetap = kunci.indexOf(k) > -1, ind = ikut[k], mati = x.sembunyi || (ind && is[ind] && is[ind].sembunyi), wj = typeof x.wajib === 'boolean' ? x.wajib : !!s.wajib, buka = SD.buka === k, label = x.label || s.label;
      return '<div class="st-baris' + (mati ? ' mati' : '') + (buka ? ' buka' : '') + '"><div class="st-panah"><button type="button" data-fg="' + k + '.naik" aria-label="Naikkan ' + esc(label) + '"' + (i ? '' : ' disabled') + '>' + ik('chevron-up', 's14') + '</button><button type="button" data-fg="' + k + '.turun" aria-label="Turunkan ' + esc(label) + '"' + (i < l.length - 1 ? '' : ' disabled') + '>' + ik('chevron-up', 's14 balik') + '</button></div>' +
        '<button type="button" class="st-isian tumbuh" data-isian-buka="' + k + '" aria-expanded="' + buka + '"><b class="kecil">' + esc(label) + '</b><small>' + (t ? 'Pertanyaan tambahan · ' + STUDIO_TIPE.filter(function (y) { return y[0] === t.tipe; })[0][1] + ' · ' : '') + (mati ? 'Disembunyikan' : ind ? 'Muncul mengikuti "' + esc((is[ind] && is[ind].label) || sp[ind].label) + '"' : wj ? 'Wajib' : 'Opsional') + '</small></button>' +
        (t ? '' : tetap || ind ? '<span class="redup st-kunci" title="' + (tetap ? 'Dipakai sistem, selalu tampil' : 'Mengikuti pertanyaan induknya') + '">' + ik('lock', 's14') + '</span>' : '<button type="button" class="btn btn-hantu ikon kecil" data-fg="' + k + '.mata" aria-label="' + (x.sembunyi ? 'Tampilkan ' : 'Sembunyikan ') + esc(label) + '">' + ik(x.sembunyi ? 'eye-off' : 'eye', 's16') + '</button>') +
        (buka && !t ? '<div class="st-ubah kolom" style="gap:10px">' + isianStudio('data-sf="isian.' + k + '.label"', 'Label', x.label, s.label, { maks: 120 }) + (['segmen', 'yatidak'].indexOf(s.tipe) < 0 ? isianStudio('data-sf="isian.' + k + '.ph"', 'Contoh isi (abu-abu di kotak)', x.ph, s.ph || 'Tidak ada', { maks: 120 }) : '') + isianStudio('data-sf="isian.' + k + '.bantu"', 'Keterangan di bawah', x.bantu, s.bantu || 'Tidak ada', { maks: 300 }) +
          (tetap || ind ? '' : '<div class="isian"><label>Pengisian</label><select class="inp kecil" data-wajib="' + k + '"><option value="">Bawaan (' + (s.wajib ? 'wajib' : 'opsional') + ')</option><option value="wajib"' + (x.wajib === true ? ' selected' : '') + '>Wajib diisi</option><option value="opsional"' + (x.wajib === false ? ' selected' : '') + '>Opsional</option></select></div>') +
          (Object.keys(SD.s.form_bagian[SD.form]).length > 1 ? '<div class="isian"><label>Pindah ke langkah</label><select class="inp kecil" data-pindah="' + k + '">' + X.langkah.filter(function (y) { return y[1]; }).map(function (y) { return '<option value="' + y[1] + '"' + (y[1] === L[1] ? ' selected' : '') + '>' + esc((d.langkah && d.langkah[X.langkah.indexOf(y)]) || y[0]) + '</option>'; }).join('') + '</select></div>' : '') +
          (is[k] ? '<button type="button" class="btn btn-hantu kecil" data-isian-awal="' + k + '">Kembalikan isian ini</button>' : '') + '</div>' : '') + '</div>';
    }).join('') + '</div><button type="button" class="tambah-garis mt8" data-tanya-baru>' + ik('plus') + 'Tambah pertanyaan</button>';
  }
  if (L[2]) h += '<h4 class="mt16 mb8">Bagian berulang</h4>' + L[2].map(function (k) { var u = (d.ulang || {})[k] || {}; return '<div class="st-baris' + (u.sembunyi ? ' mati' : '') + '"><div class="tumbuh"><input class="inp kecil" aria-label="Judul ' + STUDIO_ULANG_NAMA[k] + '" data-sf="ulang.' + k + '.judul" maxlength="100" placeholder="' + STUDIO_ULANG_NAMA[k] + '" value="' + esc(u.judul || '') + '"></div><button type="button" class="btn btn-hantu ikon kecil" data-ulang-mata="' + k + '" aria-label="' + (u.sembunyi ? 'Tampilkan ' : 'Sembunyikan ') + STUDIO_ULANG_NAMA[k] + '">' + ik(u.sembunyi ? 'eye-off' : 'eye', 's16') + '</button></div>'; }).join('');
  if (L[0] === 'Dokumen') h += '<div class="pita-info kecil">' + ik('info', 's16') + '<span>' + (SD.form === 'daftar_siswa' ? 'Dokumen yang diminta diatur per program: menu Program → Ubah → Dokumen wajib. Jenis dokumen ditambah di Master Data.' : 'Dokumen instruktur: KTP dan pas foto wajib, lainnya opsional.') + '</span></div>';
  if (L[0] === 'Persetujuan') h += '<div class="kolom" style="gap:12px">' + isianStudio('data-sf="persetujuan"', 'Teks persetujuan data', d.persetujuan, 'Kosong = teks bawaan yang menyebut UU No. 27 Tahun 2022', { area: 7, maks: 3000, bantu: 'Bisa memakai {perusahaan}. Kotak centang tetap wajib.' }) + isianStudio('data-sf="tombol"', 'Tulisan tombol kirim', d.tombol, 'Kirim Pendaftaran', { maks: 40 }) + isianStudio('data-sf="sukses"', 'Pesan setelah terkirim', d.sukses, 'Contoh: Kami hubungi lewat WhatsApp dalam 2 hari kerja.', { area: 3 }) + '</div>';
  if (!prof) h += seksiStudio('langkah', 'Langkah & pengantar', isianStudio('data-sa-lk="langkah"', 'Nama langkah ini', (d.langkah || [])[SD.langkah], L[0], { maks: 50 }) + isianStudio('data-sa-lk="catatan"', 'Petunjuk di langkah ini', (d.catatan || [])[SD.langkah], 'Tidak ada', { area: 2, maks: 500 }) + isianStudio('data-sf="pengantar"', 'Pengantar di atas formulir (semua langkah)', d.pengantar, 'Tidak ada', { area: 3 }), n > 1 && !L[1]);
  var ar = (SD.draf.form[X.tambah] || []).filter(function (x) { return x.arsip; });
  if (ar.length && L[1]) h += seksiStudio('arsip', 'Pertanyaan diarsipkan (' + ar.length + ')', '<p class="redup kecil" style="margin:0">Tidak tampil di formulir. Jawaban lama tetap terlihat di profil dan export.</p>' + ar.map(function (x) { return '<div class="st-baris"><span class="tumbuh kecil">' + esc(x.label) + '</span><button type="button" class="aksi-pil" data-tanya-pulih="' + x.k + '">Pakai lagi</button></div>'; }).join(''));
  return h;
}
function dialogPertanyaan(k, sesudah) {
  var X = STUDIO_FORM[SD.form], G = X.tambah, l = SD.draf.form[G] || [], a = k ? salinS(l.filter(function (x) { return x.k === k; })[0]) : { tipe: 'teks', daftar: true, profil: SD.form.indexOf('profil') === 0 }, F0 = STUDIO_FORM[G === 'tambahan_siswa' ? 'daftar_siswa' : 'daftar_instruktur'];
  if (!k && l.length >= 40) return Toast.info('Paling banyak 40 pertanyaan tambahan.');
  var bg = a.bagian || (SD.form.indexOf('daftar') === 0 ? X.langkah[SD.langkah][1] : F0.langkah[0][1]), m = Modal.buka({ judul: k ? 'Ubah pertanyaan' : 'Tambah pertanyaan', isi: '<div class="kolom jarak-16" data-tanpa-kapital>' +
    '<div class="isian"><label for="pt-l">Pertanyaan <span class="wajib">*</span></label><input class="inp" id="pt-l" maxlength="200" value="' + esc(a.label || '') + '" placeholder="Contoh: Ukuran baju seragam"></div>' +
    '<div class="grid g2" style="gap:12px"><div class="isian"><label for="pt-t">Jenis jawaban</label><select class="inp" id="pt-t">' + STUDIO_TIPE.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === a.tipe ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></div><div class="isian"><label for="pt-b">Langkah</label><select class="inp" id="pt-b">' + F0.langkah.filter(function (x) { return x[1]; }).map(function (x) { return '<option value="' + x[1] + '"' + (x[1] === bg ? ' selected' : '') + '>' + esc(x[0]) + '</option>'; }).join('') + '</select></div></div>' +
    '<div class="isian" id="pt-ow"><label for="pt-o">Pilihan jawaban, satu per baris</label><textarea class="inp" id="pt-o" rows="4" placeholder="S&#10;M&#10;L&#10;XL">' + esc((a.opsi || []).join('\n')) + '</textarea></div>' +
    '<div class="isian"><label for="pt-h">Keterangan (opsional)</label><input class="inp" id="pt-h" maxlength="300" value="' + esc(a.bantu || '') + '"></div>' +
    '<label class="cek"><input type="checkbox" id="pt-w"' + (a.wajib ? ' checked' : '') + '> Wajib diisi</label><label class="cek"><input type="checkbox" id="pt-d"' + (a.daftar !== false ? ' checked' : '') + '> Tanyakan di formulir pendaftaran</label><label class="cek"><input type="checkbox" id="pt-p"' + (a.profil ? ' checked' : '') + '> Bisa dilihat & diubah sendiri di Profil & CV</label>' +
    '<p class="redup kecil" style="margin:0">Jawaban tampil di Profil Lengkap, formulir admin, dan Export & Laporan.</p></div>',
    kaki: (k ? '<button class="btn btn-bahaya-garis" id="pt-x">Hapus</button><span class="tumbuh"></span>' : '') + '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pt-ok">' + (k ? 'Simpan' : 'Tambah') + '</button>' });
  var tipe = $('#pt-t', m.el), atur = function () { $('#pt-ow', m.el).classList.toggle('sembunyi', ['pilih', 'segmen'].indexOf(tipe.value) < 0); }; tipe.onchange = atur; atur();
  $('#pt-ok', m.el).onclick = function () {
    var o = { k: k || 'x_' + Math.random().toString(36).slice(2, 10).replace(/[^a-z0-9]/g, '') + 'q' + Date.now().toString(36).slice(-3), label: $('#pt-l', m.el).value.trim(), tipe: tipe.value, bagian: $('#pt-b', m.el).value, wajib: $('#pt-w', m.el).checked, daftar: $('#pt-d', m.el).checked, profil: $('#pt-p', m.el).checked, bantu: $('#pt-h', m.el).value.trim() }, op = $('#pt-o', m.el).value.split('\n').map(function (x) { return x.trim(); }).filter(function (x, i, z) { return x && z.indexOf(x) === i; });
    if (!o.label) { Toast.galat('Tulis pertanyaannya.'); $('#pt-l', m.el).focus(); return; }
    if (['pilih', 'segmen'].indexOf(o.tipe) > -1) { if (op.length < 2) { Toast.galat('Isi minimal 2 pilihan jawaban.'); $('#pt-o', m.el).focus(); return; } o.opsi = op; }
    if (!o.daftar && !o.profil) { Toast.galat('Pilih tempat pertanyaan ini ditampilkan.'); return; }
    ubahStudio('form', function (d) {
      var z = d[G] = d[G] || [], i = z.map(function (x) { return x.k; }).indexOf(o.k), lama = z[i]; if (i > -1) z[i] = o; else z.push(o);
      if (lama && lama.bagian !== o.bagian) Object.keys(STUDIO_FORM).forEach(function (f) { var u = d[f] && d[f].urut; if (u && u[o.bagian] !== undefined) { Object.keys(u).forEach(function (b) { u[b] = u[b].filter(function (y) { return y !== o.k; }); }); u[o.bagian].push(o.k); } });
    }); m.tutup(); sesudah();
  };
  var hp = $('#pt-x', m.el); if (hp) hp.onclick = function () {
    var sudah = terbitTambahan(G, k); konfirmasi('Hapus pertanyaan?', sudah ? 'Pertanyaan ini sudah pernah diterbitkan, jadi diarsipkan: hilang dari formulir, jawaban yang sudah masuk tetap terlihat.' : 'Pertanyaan ini belum pernah diterbitkan dan akan hilang.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (!y) return; ubahStudio('form', function (d) { if (sudah) d[G].forEach(function (x) { if (x.k === k) x.arsip = true; }); else d[G] = d[G].filter(function (x) { return x.k !== k; }); if (d[G] && !d[G].length) delete d[G]; }); m.tutup(); sesudah(); });
  };
}

/* ---------- 3) DOKUMEN & SURAT ---------- */
function studioDokumen(ctx) {
  StudioLayar.bagian = '';
  var K = [['file-text', 'Surat keterangan', 'Kalimat surat keterangan siswa, dengan contoh langsung.', 'surat.terbit', '', 'surat'], ['file-stack', 'Template dokumen', 'Unggah contoh Word, Excel, PDF, atau gambar lalu petakan isinya.', 'template.kelola', '#/template'], ['stamp', 'Kop surat, logo & stempel', 'Kop per jenis dokumen, pustaka logo, dan stempel.', ['kop.kelola', 'stempel.kelola', 'master.kelola'], '#/master'], ['file-user', 'Template CV', 'Template bawaan dan yang boleh dipilih siswa.', 'pengaturan.ubah', '#/pengaturan?tab=cv'],
    ['receipt', 'Struk kwitansi', 'Model struk untuk printer thermal 58/80 mm.', 'pengaturan.ubah', '#/pengaturan?tab=struk'], ['log-in', 'Halaman masuk', 'Judul, teks, warna, dan gambar halaman masuk.', 'pengaturan.ubah', '#/pengaturan?tab=login'], ['palette', 'Tema, huruf & latar', 'Warna, jenis huruf, corak latar, dan animasi seluruh aplikasi.', 'pengaturan.ubah', '#/pengaturan?tab=tampilan']].filter(function (x) { return Sesi.boleh(x[3]); });
  ctx.el.innerHTML = tabStudio('dokumen') + (K.length ? '<div class="grid g3 st-kartu">' + K.map(function (x) { var i = '<span class="ubin-ikon navy">' + ik(x[0]) + '</span><div class="tumbuh"><h4>' + x[1] + '</h4><p class="redup kecil">' + x[2] + '</p></div>' + ik('chevron-right', 's16'); return x[4] ? '<a class="kartu tipis klik" href="' + x[4] + '">' + i + '</a>' : '<button type="button" class="kartu tipis klik" data-dok="' + x[5] + '">' + i + '</button>'; }).join('') + '</div>' : '<div class="kartu">' + kosong('lock', 'Belum ada yang bisa Anda ubah', 'Tiap desain memerlukan izinnya sendiri di Manajemen User.') + '</div>');
  ctx.el.addEventListener('click', function (e) { if (e.target.closest('[data-dok=surat]')) dialogTemplateSurat(); });
}

/* ---------- 4) RIWAYAT ---------- */
function studioRiwayat(ctx) {
  StudioLayar.bagian = ''; var r = SD.s.riwayat;
  ctx.el.innerHTML = tabStudio('riwayat') + (r.length ? '<div class="kartu"><p class="redup kecil" style="margin-top:0">Memuat versi lama tidak langsung mengubah tampilan pengguna. Periksa dulu, lalu tekan Terbitkan. Disimpan 30 versi terakhir per bagian.</p><div class="kolom" style="gap:8px">' + r.map(function (x) {
    return '<div class="jadwal-baris" style="margin:0"><span class="ubin-ikon ' + (x.bagian === 'form' ? 'emas' : 'navy') + '">' + ik(x.bagian === 'form' ? 'clipboard-list' : 'smartphone', 's16') + '</span><div class="tumbuh"><b>' + (x.bagian === 'form' ? 'Formulir' : 'Tampilan HP') + '</b>' + (x.aktif ? ' <span class="pl hijau">Dipakai sekarang</span>' : '') + '<div class="redup kecil">' + fTgl(String(x.pada).slice(0, 10)) + ' ' + esc(String(x.pada).slice(11, 16)) + ' oleh ' + esc(x.oleh || '–') + (x.catatan ? ' · ' + esc(x.catatan) : '') + '</div></div>' + (!x.aktif && bisaStudio(x.bagian) ? '<button class="aksi-pil" data-versi="' + esc(x.id) + '">Muat versi ini</button>' : '') + '</div>';
  }).join('') + '</div></div>' : '<div class="kartu">' + kosong('history', 'Belum ada versi', 'Setiap kali Anda menekan Terbitkan, versinya tercatat di sini.') + '</div>');
  ctx.el.addEventListener('click', function (e) {
    var b = e.target.closest('[data-versi]'); if (!b) return;
    var muat = function () { sibuk(b, function () { return Q('studio.versi', { id: b.getAttribute('data-versi') }, { ttl: 0, paksa: true }).then(function (v) { (SD.undo[v.bagian] = SD.undo[v.bagian] || []).push(JSON.stringify(SD.draf[v.bagian])); SD.draf[v.bagian] = salinS(v.isi); SD.kotor[v.bagian] = true; location.hash = v.bagian === 'form' ? '#/studio/formulir' : '#/studio'; Toast.info('Versi lama dimuat. Periksa, lalu Terbitkan.'); }, tampilGalat); }); };
    var x = r.filter(function (y) { return y.id === b.getAttribute('data-versi'); })[0];
    if (SD.kotor[x.bagian] || SD.s[x.bagian].draf) konfirmasi('Ganti draf yang ada?', 'Draf yang belum diterbitkan akan diganti versi ini.', { ya: 'Ganti' }).then(function (y) { if (y) muat(); }); else muat();
  });
}

/* ---------- v1.7.0: SEMUA LAYAR — semua halaman & contoh formulir, di HP, tablet, laptop, dan desktop ---------- */
/** [judul, hash, tombol yang ditekan setelah halaman tampil, langkah formulir] */
var STUDIO_CONTOH_FORM = {
  UMUM: [['Pendaftaran siswa · 1 Biodata', '#/daftar/STUDIO-SISWA', '', 0], ['Pendaftaran siswa · 2 Alamat & kontak', '#/daftar/STUDIO-SISWA', '', 1], ['Pendaftaran siswa · 3 Pendidikan & kerja', '#/daftar/STUDIO-SISWA', '', 2], ['Pendaftaran siswa · 4 Profil CV', '#/daftar/STUDIO-SISWA', '', 3], ['Pendaftaran siswa · 5 Dokumen', '#/daftar/STUDIO-SISWA', '', 4], ['Pendaftaran siswa · 6 Persetujuan', '#/daftar/STUDIO-SISWA', '', 5],
    ['Pendaftaran instruktur · 1 Biodata', '#/daftar/STUDIO-INSTRUKTUR', '', 0], ['Pendaftaran instruktur · 2 Kontak & keahlian', '#/daftar/STUDIO-INSTRUKTUR', '', 1], ['Pendaftaran instruktur · 3 Pendidikan & CV', '#/daftar/STUDIO-INSTRUKTUR', '', 2], ['Pendaftaran instruktur · 4 Dokumen', '#/daftar/STUDIO-INSTRUKTUR', '', 3], ['Pendaftaran instruktur · 5 Persetujuan', '#/daftar/STUDIO-INSTRUKTUR', '', 4], ['Pendaftaran asesor', '#/daftar/STUDIO-ASESOR', '', 0], ['Pendaftaran penempatan kerja', '#/daftar/STUDIO-PENEMPATAN', '', 0],
    ['Masuk admin & instruktur', '#/login', '[data-lgm=akun]'], ['Lupa password', '#/login', '[data-lgm=akun]>#lg-lupa']],
  SIS: [['Isi profil siswa', '#/profil-saya?tab=profil'], ['Editor CV & layanan CV', '#/profil-saya?tab=cv'], ['Contoh template CV lain', '#/profil-saya?tab=cv', '[data-tpl="7"]']],
  INS: [['Catatan penanganan & penilaian', '#/kelas', '[data-ct]'], ['Isi profil instruktur', '#/profil-saya?tab=profil'], ['Editor CV instruktur', '#/profil-saya?tab=cv']],
  ADM: [['Tambah siswa', '#/siswa-form', '', null, 'siswa.tambah'], ['Impor siswa dari Excel', '#/siswa-impor', '', null, 'siswa.tambah'], ['Buat link pendaftaran', '#/link', '#l-baru', null, 'link.kelola'], ['Ubah link pendaftaran', '#/link', '[data-ubah-link]', null, 'link.kelola'], ['Tambah instruktur', '#/instruktur', '#i-baru', null, 'instruktur.kelola'], ['Tambah program', '#/program', '#p-baru', null, 'program.kelola'], ['Buat invoice', '#/tagihan-baru', '', null, 'tagihan.kelola'],
    ['Tambah program penempatan', '#/penempatan', '#pp-baru', null, 'penempatan.kelola'], ['Tambah peserta penempatan', '#/penempatan', '#pd-tambah', null, 'penempatan.kelola'], ['Tambah user', '#/user', '#u-baru', null, 'user.kelola'], ['Tambah master data', '#/master', '[data-tambah="Master_Data"]', null, 'master.kelola'], ['Terbitkan surat keterangan', '#/surat', '#sk-baru', null, 'surat.terbit'], ['Desain sertifikat', '#/sertifikat-desain', '', null, 'sertifikat.desain'], ['Aktivitas siswa', '#/audit?tab=siswa', '', null, 'audit.lihat']]
};
function daftarSemuaLayar() {
  var g = [['UMUM', 'Halaman umum'], ['SIS', istilah('SISWA')], ['CAL', 'Calon ' + istilah('SISWA').toLowerCase()], ['INS', istilah('INSTRUKTUR')], ['ADM', 'Admin (akun Anda)']], out = [];
  g.forEach(function (x) {
    var P = x[0], l = P === 'ADM' ? Sesi.boot.menu.filter(function (m) { return m.id !== 'studio'; }).map(function (m) { return { label: m.label, ikon: m.ikon, hash: '#/' + m.id }; }) : layarPeran(P).filter(function (m) { return !m.sembunyi; });
    out.push({ p: P, judul: x[1], item: l.map(function (m) { return { label: m.label, ikon: m.ikon, hash: m.hash, klik: '' }; }) });
    var f = (STUDIO_CONTOH_FORM[P] || []).filter(function (y) { return !y[4] || Sesi.boleh(y[4]); }); if (f.length) out.push({ p: P, judul: 'Formulir · ' + x[1], item: f.map(function (y) { return { label: y[0], ikon: 'clipboard-list', hash: y[1], klik: y[2] || '', langkah: y[3] }; }) });
  });
  return out;
}
function studioSemua(ctx) {
  StudioLayar.bagian = 'semua'; StudioLayar.gambarPanel = null; SD.semua = false; var el = ctx.el, st = ctx.st, grup = daftarSemuaLayar(); st.i = st.i || '0.0'; st.q = st.q || ''; if (!st.hp) st.hp = lebarUi() > 1100 ? 'laptop' : 'sedang';
  el.innerHTML = tabStudio('semua') + '<div class="st" data-tanpa-kapital><div class="st-alat" id="ss-alat"></div><div class="st-grid dua"><aside class="kartu tipis st-kiri" id="st-kiri"><input class="inp kecil mb8" id="ss-q" placeholder="Cari layar atau formulir" value="' + esc(st.q) + '"><div id="ss-d"></div></aside><section class="st-tengah"><div class="st-layar" id="st-layar"></div></section></div></div>';
  var pilih = function () { var x = st.i.split('.'), g = grup[+x[0]] || grup[0]; return Object.assign({ p: g.p }, g.item[+x[1]] || g.item[0]); };
  var kiri = function () {
    var q = st.q.toLowerCase();
    $('#ss-d', el).innerHTML = grup.map(function (g, a) { var it = g.item.map(function (m, b) { return { m: m, k: a + '.' + b }; }).filter(function (y) { return !q || (y.m.label + ' ' + g.judul).toLowerCase().indexOf(q) > -1; }); return it.length ? '<div class="redup kecil mt16 mb8">' + esc(g.judul) + '</div><div class="st-daftar">' + it.map(function (y) { return '<button type="button" data-ss="' + y.k + '" class="' + (y.k === st.i ? 'aktif' : '') + '">' + ik(y.m.ikon, 's16') + '<span class="tumbuh potong">' + esc(y.m.label) + '</span></button>'; }).join('') + '</div>' : ''; }).join('') || '<p class="redup kecil mt16">Tidak ditemukan.</p>';
  };
  var alat = function () {
    $('#ss-alat', el).innerHTML = '<div class="segmen" id="ss-hp">' + [['sedang', 'HP', 'smartphone'], ['tablet', 'Tablet', 'tablet'], ['laptop', 'Laptop', 'laptop'], ['desktop', 'Desktop', 'monitor']].map(function (x) { return '<button type="button" data-hp="' + x[0] + '" class="' + (st.hp === x[0] ? 'aktif' : '') + '">' + ik(x[2], 's16') + ' ' + x[1] + '</button>'; }).join('') + '</div><span class="redup kecil tumbuh">Hanya melihat: tidak ada yang tersimpan dari layar ini.</span><button type="button" class="btn btn-hantu kecil" id="ss-muat">' + ik('refresh-cw', 's16') + ' Muat ulang</button>';
  };
  var layar = function () {
    var x = pilih(); StudioLayar.hpKini = st.hp; $('#st-layar', el).innerHTML = '<div class="st-muat">' + StudioLayar.html(x.p, x.hash, '', 'st-bingkai') + '</div>'; StudioLayar.ukur();
    var f = $('#st-bingkai', el), n = 0, seri = ++studioSemua.n, tahap = x.klik ? x.klik.split('>') : [];
    var t = setInterval(function () {   // tekan tombol pembuka formulir begitu halamannya siap
      if (seri !== studioSemua.n || ctx.basi() || ++n > 90) return clearInterval(t);
      try {
        var w = f.contentWindow, d = w.document; if (!w.StudioAnak) return;
        if (x.langkah !== undefined && x.langkah !== null) { if (!d.querySelector('#lk-isi')) return; w.StudioAnak.langkah(x.langkah); return clearInterval(t); }
        if (!tahap.length) return clearInterval(t); var b = d.querySelector(tahap[0]); if (b) { b.click(); tahap.shift(); if (!tahap.length) clearInterval(t); }
      } catch (e) { clearInterval(t); }
    }, 200);
  };
  kiri(); alat(); layar();
  $('#ss-q', el).oninput = debounce(function () { st.q = this.value; kiri(); }, 150);
  el.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var x;
    if ((x = b.getAttribute('data-ss'))) { st.i = x; kiri(); layar(); if (lebarUi() <= 1100) $('#st-layar', el).scrollIntoView({ behavior: 'smooth' }); }
    if ((x = b.getAttribute('data-hp'))) { st.hp = x; alat(); layar(); } if (b.id === 'ss-muat') { StudioJembatan.lupa(); layar(); }
  });
}
studioSemua.n = 0;
