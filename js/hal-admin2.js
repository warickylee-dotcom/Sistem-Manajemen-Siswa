/* =========================================================
   hal-admin2.js — Instruktur, Program (detail bertab + peserta + kunci & blast), Absensi
   (rekap, manual, titik lokasi), Laporan Foto, Sertifikat.
   ========================================================= */
'use strict';

/* ================= INSTRUKTUR ================= */
var SPEC_INS = [
  { k: 'nik', label: 'NIK', tipe: 'nik' }, { k: 'nama', label: 'Nama lengkap', wajib: true }, { k: 'tempat_lahir', label: 'Tempat lahir' }, { k: 'tanggal_lahir', label: 'Tanggal lahir', tipe: 'tanggal', umur: true },
  { k: 'jenis_kelamin', label: 'Jenis kelamin', tipe: 'segmen', opsi: ['Laki-laki', 'Perempuan'] }, { k: 'pendidikan', label: 'Pendidikan', tipe: 'pilih', opsi: ['SMA', 'SMK', 'D3', 'D4', 'S1', 'S2', 'S3'] },
  { k: 'no_hp', label: 'No. HP', tipe: 'hp' }, { k: 'email', label: 'Email', tipe: 'email' }, { k: 'alamat', label: 'Alamat', tipe: 'area', baris: 2, lebar: 'penuh', kapital: true },
  { k: 'provinsi', label: 'Provinsi', tipe: 'provinsi', anak: 'kab_kota' }, { k: 'kab_kota', label: 'Kabupaten/Kota', tipe: 'kabkota' }, { k: 'npwp', label: 'NPWP', ph: 'Kosongkan bila tidak diubah' },
  { k: 'bpjs', label: 'BPJS Ketenagakerjaan', tipe: 'yatidak' }, { k: 'status', label: 'Status', tipe: 'segmen', opsi: ['Aktif', 'Nonaktif'], awal: 'Aktif' },
  { k: 'jenis_tenaga', label: 'Sebagai', tipe: 'segmen', opsi: ['Instruktur', 'Asesor', 'Instruktur & Asesor'], awal: 'Instruktur' },   // v1.4.5
  { k: 'bidang', label: 'Bidang pelatihan yang dikuasai', ph: 'Pisahkan dengan koma', lebar: 'penuh' }, { k: 'judul_profesi', label: 'Judul profesi' }, { k: 'tentang_saya', label: 'Tentang saya', tipe: 'area', maks: 600, lebar: 'penuh' }
];
Router.daftar('instruktur', {
  judul: function (r) { return r.args[0] ? 'Profil ' + istilah('INSTRUKTUR') : 'Data ' + istilah('INSTRUKTUR'); }, sub: 'Pelatihan / Instruktur', izin: 'instruktur.lihat',
  muat: function (q, a) { return a && a[0] ? [['instruktur.get', { id: a[0] }]] : [['instruktur.list', {}]]; },
  render: function (ctx) {
    var id = ctx.args[0], st = ctx.st; st.hal = st.hal || 1;
    if (id) return detailInstruktur(ctx, id);
    return Q('instruktur.list', {}).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = '<div class="judul-hal" style="margin-top:0"><h2>Data ' + esc(istilah('INSTRUKTUR')) + '</h2><span class="hitung">' + d.length + '</span><div class="kanan-aksi">' + (Sesi.boleh('instruktur.kelola') ? '<button class="btn btn-emas kecil" id="i-baru">' + ik('plus') + ' Tambah</button>' : '') + '</div></div><div id="tbl"></div>';
      var gambar = function () {
        $('#tbl', ctx.el).innerHTML = tabel({ baris: d, hal: st.hal, satuan: 'instruktur', kosong: kosong('user-round-check', 'Belum ada instruktur', 'Tambahkan instruktur atau buat link pendaftaran instruktur.'),
          kolom: [{ label: 'Nama', render: function (r) { return '<div class="baris">' + avatar(r.nama, r.foto) + '<div><span class="utama">' + namaKlik(r.nama, r.id, 'Instruktur') + '</span><span class="sub">' + esc(r.nik_samar || '') + (r.jenis_tenaga && r.jenis_tenaga !== 'Instruktur' ? ' <span class="pl emas">' + esc(r.jenis_tenaga) + '</span>' : '') + '</span></div></div>'; } },
            { label: 'Bidang', render: function (r) { return esc(r.bidang || '–'); } }, { label: 'Kontak', render: function (r) { return fHp(r.no_hp) + '<span class="sub">' + esc(r.email || '') + '</span>'; } },
            { label: 'Program', angka: true, k: 'program' }, { label: 'Status', render: function (r) { return pill(r.status) + (r.punya_akun ? '' : ' <span class="pl abu">tanpa akun</span>'); } },
            { label: 'Aksi', kls: 'aksi', render: function (r) { return '<a class="aksi-pil" href="#/instruktur/' + r.id + '">Lihat</a>'; } }] });
      };
      gambar(); ikatTabel($('#tbl', ctx.el), st, { gambar: gambar, klik: function (i) { location.hash = '#/instruktur/' + i; } });
      var b = $('#i-baru', ctx.el); if (b) b.onclick = function () { formInstruktur({}, ctx); };
    });
  }
});
function detailInstruktur(ctx, id) {
  return Q('instruktur.get', { id: id }).then(function (d) {
    if (ctx.basi()) return;
    Shell.judul(d.nama, 'Profil ' + istilah('INSTRUKTUR'));
    var baris = function (l, v) { return '<div class="baris antara" style="padding:9px 0;border-bottom:1px dashed var(--c-garis)"><span class="redup">' + l + '</span><span class="tebal kanan">' + (v || '–') + '</span></div>'; };
    ctx.el.innerHTML = '<a href="#/instruktur" class="tebal kecil">' + ik('arrow-left', 's16') + ' Kembali</a><div class="kartu mt16"><div class="baris bungkus" style="gap:16px">' + avatarBesar(d.nama, d.foto, 72) + '<div class="tumbuh"><h2>' + esc(d.nama) + '</h2><div class="redup kecil">' + esc(d.judul_profesi || d.bidang || '') + '</div><div class="baris bungkus mt8">' + pill(d.status || 'Aktif') + d.sertifikasi.map(function (s) { return '<span class="chip emas">' + esc(s.jenis) + (s.nomor ? ' · ' + esc(s.nomor) : '') + '</span>'; }).join('') + '</div></div>' +
      (Sesi.boleh('instruktur.kelola') ? '<button class="btn btn-garis kecil" id="i-ubah">' + ik('pencil', 's16') + ' Ubah</button>' : '') + '<button class="btn btn-emas kecil" id="i-cv">' + ik('file-user', 's16') + ' CV</button>' + (typeof berkasLengkapInstruktur === 'function' ? '<button class="btn btn-garis kecil" id="i-lengkap">' + ik('folder-down', 's16') + ' Berkas lengkap</button>' : '') + '</div></div>' +
      '<div class="grid g2 mt24"><div class="kartu"><h3 class="mb16">Biodata</h3>' + baris('NIK', esc(d.nik_samar)) + baris('NPWP', esc(d.npwp_samar)) + baris('Lahir', esc(d.tempat_lahir || '') + ', ' + fTgl(d.tanggal_lahir) + (d.umur ? ' (' + d.umur + ' th)' : '')) + baris('Jenis kelamin', esc(d.jenis_kelamin)) + baris('Pendidikan', esc(d.pendidikan)) + baris('No. HP', fHp(d.no_hp)) + baris('Email', esc(d.email)) + baris('Alamat', esc(d.alamat)) + baris('BPJS', esc(d.bpjs)) + StudioUi.barisJawaban(d, true, baris) +
      '<h4 class="mt24 mb8">Tanda tangan</h4>' + (d.id_ttd ? '<img alt="Tanda tangan" data-berkas="' + d.id_ttd + '" style="max-height:80px">' : '<span class="redup kecil">Belum diunggah</span>') + '</div>' +
      '<div class="kartu"><h3 class="mb16">' + esc(istilah('PROGRAM')) + ' yang diajar</h3>' + (d.program.length ? d.program.map(function (p) { return '<a class="jadwal-baris" href="#/program/' + p.id + '" style="color:inherit;text-decoration:none"><span class="ubin-ikon navy">' + ik('briefcase', 's16') + '</span><div class="tumbuh"><b>' + esc(p.nama) + '</b><div class="redup kecil">' + fTgl(p.mulai, 'pendek') + ' – ' + fTgl(p.selesai, 'pendek') + ' · ' + p.peserta + ' peserta</div></div>' + pill(p.status) + '</a>'; }).join('') : '<p class="redup">Belum ada.</p>') +
      '<h4 class="mt24 mb8">Dokumen</h4>' + (d.dokumen.length ? d.dokumen.map(function (x) { return '<button class="chip" data-buka="' + x.id_berkas + '">' + ik('file', 's14') + esc(x.jenis) + '</button> '; }).join('') : '<span class="redup kecil">Belum ada</span>') + '</div></div>';
    ctx.el.addEventListener('click', function (e) { var b = e.target.closest('[data-buka]'); if (b) bukaBerkas(b.getAttribute('data-buka')); });
    var u = $('#i-ubah', ctx.el); if (u) u.onclick = function () { formInstruktur(d, ctx); };
    $('#i-cv', ctx.el).onclick = function () { bukaEditorCv({ id: id, jenis: 'Instruktur', admin: true }); };
    var il = $('#i-lengkap', ctx.el); if (il) il.onclick = function () { berkasLengkapInstruktur(d, id, this); };   // v1.3.0
  });
}
function formInstruktur(d, ctx) {
  var v = Object.assign({}, d, { nik: '', npwp: '' }), spT = StudioUi.specAdmin(true);   // v1.6.0
  var m = Modal.buka({ judul: d.id ? 'Ubah ' + istilah('INSTRUKTUR') : 'Tambah ' + istilah('INSTRUKTUR'), lebar: 'lebar', isi: F.render(SPEC_INS.map(function (s) { return s.k === 'nik' && d.id ? Object.assign({}, s, { ph: (d.nik_samar || '') + ' (kosongkan bila tidak diubah)' }) : s; }), v) +
    '<h4 class="mt24 mb8">Sertifikat kompetensi, metodologi, asesor</h4><div id="srt">' + ['Kompetensi', 'Metodologi', 'Asesor'].map(function (j) { var a = (d.sertifikasi || []).filter(function (s) { return s.jenis === j; })[0]; return '<div class="baris mb8"><label class="cek" style="min-width:140px"><input type="checkbox" data-srt="' + j + '"' + (a ? ' checked' : '') + '> ' + j + '</label><input class="inp kecil" data-srt-no="' + j + '" placeholder="Nomor blanko" value="' + esc(a ? a.nomor : '') + '"></div>'; }).join('') + '</div>' + (spT.length ? '<h4 class="mt24 mb8">Pertanyaan tambahan</h4>' + F.render(spT, StudioUi.jawaban(d)) : '') +
    '<h4 class="mt24 mb8">Riwayat pendidikan, keahlian, bahasa, sertifikasi lain <span class="redup kecil">(untuk CV)</span></h4><p class="redup kecil mb8">Pilih jenis <b>Riwayat pendidikan</b> untuk sekolah/kampus; keterangan berisi jurusan.</p>' + ulangHtml('cv', d.cv || [], {}) +   /* v1.4.5 */
    '<h4 class="mt24 mb8">Pengalaman kerja / mengajar <span class="redup kecil">(untuk CV)</span></h4>' + ulangHtml('riwayat_kerja', d.riwayat_kerja || [], {}) +
    '<div class="grid g2 mt16" style="gap:12px">' + kotakUnggah('foto', 'Pas foto CV', 'image/*', 'Pas foto') + kotakUnggah('ttd', 'Tanda tangan', 'image/png,image/jpeg', 'Tanda tangan (PNG latar transparan)') + '</div>' +
    (!d.id_user ? '<label class="cek mt16"><input type="checkbox" id="buat-akun" checked> Buatkan akun login (password bawaan 12345678, wajib diganti)</label>' : ''),
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="i-ok">Simpan</button>' });
  F.ikat(m.el, SPEC_INS, v); pasangUnggah(m.el); ikatUlang(m.el, {});
  $('#i-ok', m.el).onclick = function () {
    var data = F.baca(m.el, SPEC_INS); if (!data.nama) return F.galat(m.el, { message: 'Nama wajib diisi.', fields: { nama: 'Wajib diisi.' } });
    if (d.id) { data.id = d.id; if (!data.nik) delete data.nik; if (!data.npwp) delete data.npwp; }
    data.bidang = String(data.bidang || '').split(',').map(function (x) { return x.trim(); }).filter(String);
    data.sertifikasi = $$('[data-srt]', m.el).filter(function (c) { return c.checked; }).map(function (c) { return { jenis: c.getAttribute('data-srt'), nomor: $('[data-srt-no="' + c.getAttribute('data-srt') + '"]', m.el).value }; });
    data.foto = nilaiUnggah(m.el, 'foto') || undefined; data.ttd = nilaiUnggah(m.el, 'ttd') || undefined;
    if (spT.length) data.tambahan = StudioUi.pisahTambahan(F.baca(m.el, spT)).tambahan;   // v1.6.0
    data.cv = bacaUlang(m.el, 'cv'); data.riwayat_kerja = bacaUlang(m.el, 'riwayat_kerja');   // v1.4.5
    var ba = $('#buat-akun', m.el); if (ba && ba.checked) data.buat_akun = true;
    sibuk(this, function () { return T('instruktur.simpan', { data: data }).then(function () { m.tutup(); Toast.sukses('Data instruktur tersimpan.'); ctx.segarkan(); }, function (er) { F.galat(m.el, er); }); });
  };
}

/* ================= PROGRAM ================= */
var SPEC_PROGRAM = function (M, ins, pemilik) {
  return [{ k: 'nama', label: 'Nama program', wajib: true, lebar: 'penuh' }, { k: 'kejuruan', label: 'Kejuruan', wajib: true, tipe: 'pilih', opsi: (M.kejuruan || []).concat(['+ Ketik baru…']) }, { k: 'kejuruan_baru', label: 'Kejuruan baru', kondisi: function (v) { return v.kejuruan === '+ Ketik baru…'; } },
    { k: 'paket', label: 'Paket' }, { k: 'jenis', label: 'Jenis', tipe: 'pilih', opsi: M.jenis_program || [] }, { k: 'metode', label: 'Metode', tipe: 'pilih', opsi: M.metode_program || [] },
    { k: 'id_pemilik', label: 'Instansi pemilik program', tipe: 'pilih', opsi: pemilik.map(function (p) { return { v: p.id, l: p.nama }; }) },
    { k: 'mulai', label: 'Tanggal mulai', tipe: 'tanggal', wajib: true, wajibJika: function (v) { return v.status !== 'Selesai'; }, bantu: 'Boleh dikosongkan bila status Selesai (pelatihan lampau, untuk data alumni).' }, { k: 'selesai', label: 'Tanggal selesai', tipe: 'tanggal', wajib: true, wajibJika: function (v) { return v.status !== 'Selesai'; } }, { k: 'jp', label: 'Jam Pelatihan (JP)', tipe: 'angka' },
    { k: 'hari', label: 'Hari pelatihan', tipe: 'pilih', opsi: ['Senin–Jumat', 'Senin–Sabtu', 'Setiap hari'], awal: 'Senin–Jumat' }, { k: 'libur', label: 'Tanggal libur', ph: 'yyyy-mm-dd, pisahkan dengan koma', lebar: 'penuh' },
    { k: 'lokasi', label: 'Lokasi pelatihan', lebar: 'penuh' }, { k: 'id_instruktur', label: 'Instruktur (opsional)', tipe: 'pilih', opsi: ins.map(function (i) { return { v: i.id, l: i.nama }; }) },
    { k: 'kuota', label: 'Kuota', tipe: 'angka', bantu: 'Kosong = tanpa batas. Peserta di atas kuota tetap tersimpan dan ditandai.' },
    { k: 'id_desain_sertifikat', label: 'Desain sertifikat', tipe: 'pilih', ph: 'Desain bawaan', opsi: (M._desain || []).map(function (x) { return { v: x.id, l: x.nama }; }) },
    { k: 'uji_kompetensi', label: 'Uji kompetensi', tipe: 'yatidak', awal: 'Tidak' }, { k: 'skema', label: 'Nama skema', ph: 'Kosongkan = "Belum tahu nama skema"', kondisi: function (v) { return v.uji_kompetensi === 'Ya'; } },
    { k: 'kontak_admin', label: 'WhatsApp admin program', tipe: 'hp', bantu: 'Dipakai tombol Hubungi Admin di portal siswa.' }, { k: 'status', label: 'Status', tipe: 'segmen', opsi: ['Aktif', 'Draf', 'Selesai', 'Dibatalkan'], awal: 'Aktif', bantu: 'Selesai: pelatihan sudah berakhir — pendaftaran tertutup, data alumni bisa dimasukkan.' }];
};
function formProgram(d, ctx) {
  Q('master.list', {}).then(function (Ml) {
    var M = masterPeta(Ml), spec = SPEC_PROGRAM(M, Ml.instruktur, Ml.pemilik || []), v = Object.assign({ radius_m: App.set('RADIUS_BAWAAN_M') }, d);
    if (d.status_asli) v.status = ['Draf', 'Dibatalkan', 'Selesai'].indexOf(d.status_asli) > -1 ? d.status_asli : 'Aktif';   // v1.4.5: status yang tersimpan, bukan hasil hitung tanggal
    else if (v.status && ['Draf', 'Dibatalkan'].indexOf(v.status) < 0) v.status = 'Aktif';
    var m = Modal.buka({ judul: d.id ? 'Ubah ' + istilah('PROGRAM') : 'Tambah ' + istilah('PROGRAM'), lebar: 'lebar', isi: F.render(spec, v) + '<div class="pita-info mt16" id="jml-hari">' + ik('calendar-days') + '<span>Jumlah hari pelatihan dihitung otomatis.</span></div>' + absensiDokHtml(v, M.jenis_dokumen || []), kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="p-ok">Simpan</button>' });
    F.ikat(m.el, spec, v);
    var hitung = function () { var x = F.baca(m.el, spec); $('#jml-hari span', m.el).textContent = x.mulai && x.selesai ? hitungHari(x).length + ' hari pelatihan (' + (x.hari || 'Senin–Jumat') + ', dikurangi libur)' : 'Jumlah hari pelatihan dihitung otomatis.'; };
    m.el.addEventListener('change', hitung); hitung();
    $('#p-ok', m.el).onclick = function () {
      var data = F.cekWajib(m.el, spec); if (!data) return;
      var ab = $('input[name=absensi_mode]:checked', m.el);
      if (!ab) { F.galat(m.el, { fields: { absensi_mode: 'Pilih cara absensi.' } }); $('[data-isian=absensi_mode]', m.el).scrollIntoView({ block: 'center' }); return; }
      data.absensi_mode = ab.value;
      data.dokumen_atur = {}; $$('[data-dok]', m.el).forEach(function (r) { var c = $('input:checked', r); data.dokumen_atur[r.getAttribute('data-dok')] = c ? c.value : 'wajib'; });
      if (data.kejuruan === '+ Ketik baru…') data.kejuruan = data.kejuruan_baru; delete data.kejuruan_baru;
      if (d.id) { data.id = d.id; ['lintang', 'bujur', 'radius_m'].forEach(function (k) { data[k] = d[k]; }); }
      sibuk(this, function () { return T('program.simpan', { data: data }).then(function (r) { m.tutup(); Toast.sukses('Program tersimpan.'); location.hash = '#/program/' + r.id; if (d.id) ctx.segarkan(); }, function (er) { F.galat(m.el, er); }); });
    };
  });
}
/** Cara absensi (wajib dipilih) + aturan dokumen pendaftaran per program */
function absensiDokHtml(v, jenisDok) {
  var atur = {}; try { atur = typeof v.dokumen_atur === 'string' ? JSON.parse(v.dokumen_atur || '{}') : (v.dokumen_atur || {}); } catch (e) { }
  var lama = v.dokumen_wajib && v.dokumen_wajib !== '-' ? String(v.dokumen_wajib).split(',').map(function (x) { return x.trim(); }) : null;
  var nilaiDok = function (j) { return atur[j] || (Object.keys(atur).length ? 'opsional' : (!lama || lama.indexOf(j) > -1 ? 'wajib' : 'opsional')); };
  var kartuAbsen = function (val, judul, ket, ikon) { return '<label class="pilih-kartu"><input type="radio" name="absensi_mode" value="' + val + '"' + (v.absensi_mode === val ? ' checked' : '') + '><span>' + ik(ikon, 's20') + '<b>' + judul + '</b><small>' + ket + '</small></span></label>'; };
  return '<h4 class="mt24 mb8">Cara absensi <span class="wajib">*</span></h4><div class="isian" data-isian="absensi_mode"><div class="grid g2" style="gap:12px">' +
    kartuAbsen('Digital', 'Absensi digital', 'Peserta absen dari HP dengan selfie, jam server, dan lokasi di dalam radius.', 'smartphone') +
    kartuAbsen('Manual', 'Absensi manual', 'Daftar hadir dicetak per hari untuk ditandatangani, lalu kehadiran dimasukkan admin.', 'clipboard-list') + '</div></div>' +
    '<h4 class="mt24 mb8">Dokumen yang diunggah saat pendaftaran</h4><p class="redup kecil mb8">Wajib = harus diunggah sebelum formulir bisa dikirim. Opsional = boleh dilewati. Tidak diminta = tidak tampil di formulir. Jenis dokumen diatur di Master Data.</p>' +
    '<div class="dok-atur">' + jenisDok.map(function (j) { var n = nilaiDok(j); return '<div class="dok-baris" data-dok="' + esc(j) + '"><b>' + esc(j) + '</b><div class="segmen" role="radiogroup">' + [['wajib', 'Wajib'], ['opsional', 'Opsional'], ['tidak', 'Tidak diminta']].map(function (o) { return '<label><input type="radio" name="dok-' + esc(j) + '" value="' + o[0] + '"' + (n === o[0] ? ' checked' : '') + '>' + o[1] + '</label>'; }).join('') + '</div></div>'; }).join('') + '</div>';
}
function hitungHari(p) {
  var a = keTgl(p.mulai), b = keTgl(p.selesai), out = []; if (!a || !b) return out;
  var pola = p.hari || 'Senin–Jumat', boleh = pola === 'Setiap hari' ? [0, 1, 2, 3, 4, 5, 6] : pola === 'Senin–Sabtu' ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5], libur = String(p.libur || '').split(/[,\s]+/);
  for (var d = new Date(a); d <= b && out.length < 400; d.setDate(d.getDate() + 1)) { var y = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); if (boleh.indexOf(d.getDay()) > -1 && libur.indexOf(y) < 0) out.push(y); }
  return out;
}
Router.daftar('program', {
  judul: function (r) { return r.args[0] ? 'Detail ' + istilah('PROGRAM') : istilah('PROGRAM') + ' Pelatihan'; }, sub: 'Pelatihan / Program', izin: ['program.lihat'],
  muat: function (q, a) { return a && a[0] ? [['program.get', { id: a[0] }]] : [['program.list', {}]]; },
  render: function (ctx) {
    if (ctx.args[0]) return detailProgram(ctx, ctx.args[0]);
    var st = ctx.st; st.f = st.f || { q: '', status: '' };
    return Q('program.list', {}).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = '<div class="kartu tipis"><div class="saring"><input class="inp" id="pq" placeholder="Cari nama program, kejuruan, lokasi" value="' + esc(st.f.q) + '"><div class="segmen" id="pst">' + ['', 'Pendaftaran dibuka', 'Berjalan', 'Selesai', 'Draf'].map(function (x) { return '<button data-s="' + x + '" class="' + (st.f.status === x ? 'aktif' : '') + '">' + (x || 'Semua') + '</button>'; }).join('') + '</div></div></div>' +
        '<div class="judul-hal"><h2>' + esc(istilah('PROGRAM')) + '</h2><span class="hitung" id="jml"></span><div class="kanan-aksi">' + (Sesi.boleh('program.kelola') ? '<button class="btn btn-emas kecil" id="p-baru">' + ik('plus') + ' Tambah ' + esc(istilah('PROGRAM')) + '</button>' : '') + '</div></div><div class="grid g3" id="kartu-prog"></div>';
      var gambar = function () {
        var q = st.f.q.toLowerCase(), data = d.filter(function (p) { return (!q || (p.nama + ' ' + p.kejuruan + ' ' + p.lokasi).toLowerCase().indexOf(q) > -1) && (!st.f.status || p.status === st.f.status); });
        $('#jml', ctx.el).textContent = data.length;
        $('#kartu-prog', ctx.el).innerHTML = data.length ? data.map(function (p) {
          var kuota = Number(p.kuota) || 0, persen = kuota ? Math.min(100, Math.round(p.peserta * 100 / kuota)) : 0;
          return '<a class="kartu klik" href="#/program/' + p.id + '" style="color:inherit;text-decoration:none;display:flex;flex-direction:column;gap:10px"><div class="baris antara"><span class="chip">' + esc(p.kejuruan || '–') + '</span>' + pill(p.status) + '</div><h3 style="font-size:16.5px;line-height:22px">' + esc(p.nama) + (p.dummy ? ' <span class="pl abu">contoh</span>' : '') + '</h3>' +
            '<div class="redup kecil">' + ik('calendar', 's14') + ' ' + fTgl(p.mulai, 'pendek') + ' – ' + fTgl(p.selesai, 'pendek') + ' · ' + (p.jp || '–') + ' JP · ' + (p.jumlah_hari || '–') + ' hari</div><div class="redup kecil">' + ik('map-pin', 's14') + ' ' + esc(p.lokasi || '–') + (p.instruktur ? ' · ' + ik('user-round', 's14') + ' ' + esc(p.instruktur) : '') + '</div>' +
            '<div><div class="baris antara kecil"><span>Peserta ' + p.peserta + (kuota ? ' / ' + kuota : '') + '</span><span class="redup">' + p.diterima + ' diterima · ' + p.lulus + ' lulus</span></div><div class="progres mt8"><i style="width:' + (kuota ? persen : (p.peserta ? 100 : 0)) + '%' + (kuota && p.peserta > kuota ? ';background:var(--c-merah)' : '') + '"></i></div></div></a>';
        }).join('') : '<div style="grid-column:1/-1" class="kartu">' + kosong('briefcase', 'Belum ada program', 'Tambahkan program pelatihan pertama.') + '</div>';
      };
      gambar();
      $('#pq', ctx.el).oninput = debounce(function () { st.f.q = this.value; gambar(); }, 150);
      $('#pst', ctx.el).onclick = function (e) { var b = e.target.closest('[data-s]'); if (!b) return; st.f.status = b.getAttribute('data-s'); $$('#pst button', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); gambar(); };
      var b = $('#p-baru', ctx.el); if (b) b.onclick = function () { formProgram({}, ctx); };
      if (ctx.q.baru && b) { history.replaceState(null, '', '#/program'); formProgram({}, ctx); }
    });
  }
});
function detailProgram(ctx, id) {
  var st = ctx.st; st.tab = ctx.q.tab || st.tab || 'peserta';
  return Q('program.get', { id: id }).then(function (p) {
    if (ctx.basi()) return;
    Shell.judul(p.nama, istilah('PROGRAM') + ' / Detail');
    var peserta = p.peserta_list, aktif = peserta.filter(function (x) { return x.status !== 'Ditolak' && x.status !== 'Mengundurkan diri'; });
    var tabs = [['peserta', 'Peserta (' + aktif.length + ')'], ['jadwal', 'Hari & Jadwal'], ['pasca', 'Uji, OJT & Penempatan'], ['link', 'Link']];
    ctx.el.innerHTML = '<a href="#/program" class="tebal kecil">' + ik('arrow-left', 's16') + ' Semua program</a>' +
      '<div class="kartu mt16"><div class="baris bungkus atas" style="gap:20px"><div class="tumbuh"><div class="baris bungkus"><span class="chip">' + esc(p.kejuruan) + '</span>' + pill(p.status) + (p.peserta_dikunci ? '<span class="chip emas">' + ik('lock', 's14') + ' Daftar dikunci</span>' : '') + '</div><h2 class="mt8">' + esc(p.nama) + '</h2>' +
        '<div class="baris bungkus mt8 redup kecil" style="gap:16px"><span>' + ik('calendar', 's14') + ' ' + fTgl(p.mulai) + ' – ' + fTgl(p.selesai) + '</span><span>' + ik('clock', 's14') + ' ' + (p.jp || '–') + ' JP · ' + p.hari_list.length + ' hari (' + esc(p.hari || 'Senin–Jumat') + ')</span><span>' + ik('map-pin', 's14') + ' ' + esc(p.lokasi || '–') + '</span>' + (p.instruktur ? '<span>' + ik('user-round', 's14') + ' ' + namaKlik(p.instruktur, p.id_instruktur, 'Instruktur') + '</span>' : '') + (p.pemilik ? '<span>' + ik('building-2', 's14') + ' ' + esc(p.pemilik) + '</span>' : '') + '</div></div>' +
        '<div class="baris bungkus">' + (Sesi.boleh('program.kelola') ? '<button class="btn btn-garis kecil" id="p-ubah">' + ik('pencil', 's16') + ' Ubah</button>' + (typeof tombolStatusProgram === 'function' ? tombolStatusProgram(p) : '') : '') + (Sesi.boleh('cetak.lihat') ? '<button class="btn btn-garis kecil" id="p-paket">' + ik('folder-down', 's16') + ' Paket Berkas</button><button class="btn btn-emas kecil" id="p-cetak">' + ik('printer', 's16') + ' Cetak Nominatif</button>' : '') + '</div></div>' +
        '<div class="grid g4 mt16" style="gap:12px">' + [['Peserta aktif', aktif.length + (p.kuota ? ' / ' + p.kuota : '')], ['Diterima', p.diterima], ['Lulus', p.lulus], ['Uji kompetensi', p.uji_kompetensi === 'Ya' ? (p.skema || 'Ya') : 'Tidak']].map(function (x) { return '<div class="stat" style="cursor:default"><div class="lbl" style="min-height:0">' + x[0] + '</div><div class="nilai" style="font-size:20px;line-height:28px">' + esc(x[1]) + '</div></div>'; }).join('') + '</div></div>' +
      '<div class="kartu mt24"><div class="tab">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (st.tab === t[0] ? 'aktif' : '') + '">' + t[1] + '</button>'; }).join('') + '<a href="#/absensi?program=' + id + '">Absensi ↗</a><a href="#/laporan?program=' + id + '">Laporan Foto ↗</a><a href="#/sertifikat?program=' + id + '">Sertifikat ↗</a></div><div id="tab-isi"></div></div>';
    var gambarTab = function () {
      var el = $('#tab-isi', ctx.el);
      if (st.tab === 'peserta') {
        el.innerHTML = '<div class="baris bungkus mb16">' + (Sesi.boleh('program.peserta') ? '<button class="btn btn-garis kecil" id="ps-tambah">' + ik('user-plus', 's16') + ' Tambah peserta</button>' + (Sesi.boleh('siswa.tambah') ? '<button class="btn btn-garis kecil" id="ps-alumni">' + ik('graduation-cap', 's16') + ' Tambah data alumni</button>' : '') + '<button class="btn ' + (p.peserta_dikunci ? 'btn-garis' : 'btn-navy') + ' kecil" id="ps-kunci">' + ik(p.peserta_dikunci ? 'lock-open' : 'lock', 's16') + (p.peserta_dikunci ? ' Buka kunci daftar' : ' Kunci Daftar Peserta') + '</button>' : '') + '<span class="tumbuh"></span><span class="redup kecil">' + ik('grip-vertical', 's14') + ' Geser baris untuk mengubah urutan nominatif</span></div>' +
          tabel({ baris: peserta, idKey: 'id_pendaftaran', per: 500, tanpaKaki: true, kelasBaris: function (r) { return (r.disabilitas === 'Ya' ? 'sorot-disabilitas' : '') + (r.melebihi_kuota === 'Ya' ? ' merah' : ''); }, kosong: kosong('users', 'Belum ada peserta', 'Bagikan link pendaftaran atau tambahkan peserta dari Data Siswa.'),
            kolom: [{ label: '', render: function () { return '<span class="redup" style="cursor:grab">' + ik('grip-vertical', 's16') + '</span>'; } },
              { label: 'Nama', render: function (r) { return '<div class="baris">' + avatar(r.nama, r.foto) + '<div><span class="utama">' + namaKlik(r.nama, r.id) + '</span><span class="sub">' + esc(r.nik_samar || '') + (r.melebihi_kuota === 'Ya' ? ' · <b style="color:var(--c-merah)">di atas kuota</b>' : '') + '</span></div></div>'; } },
              { label: 'L/P · Umur', render: function (r) { return esc(r.jenis_kelamin === 'Perempuan' ? 'P' : 'L') + ' · ' + r.umur + ' th'; } }, { label: 'Pendidikan', k: 'pendidikan' }, { label: 'No. HP', render: function (r) { return fHp(r.no_hp); } },
              { label: 'Status', render: function (r) { return Sesi.boleh('program.peserta') ? '<select class="inp kecil" data-status="' + r.id_pendaftaran + '" style="width:150px">' + ['Terdaftar', 'Diterima', 'Lulus', 'Mengundurkan diri', 'Ditolak'].map(function (s) { return '<option' + (s === r.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' : pill(r.status); } }] });
        var tb = $('tbody', el); if (tb && Sesi.boleh('program.peserta')) seretUrut(tb, function (urut) { T('program.urut', { id_program: id, urutan: urut }).then(function () { Toast.sukses('Urutan nominatif disimpan.'); }, tampilGalat); });
      } else if (st.tab === 'jadwal') {
        el.innerHTML = '<p class="redup kecil mb16">' + p.hari_list.length + ' hari pelatihan, dihitung dari pola ' + esc(p.hari || 'Senin–Jumat') + (p.libur ? ' dikurangi libur ' + esc(p.libur) : '') + '.</p><div class="grid g4" style="gap:10px">' + p.hari_list.map(function (h, i) { var t = keTgl(h); return '<div class="jadwal-baris" style="margin:0"><div class="blok-tgl"><b>' + t.getDate() + '</b><small>' + BULAN[t.getMonth()].slice(0, 3).toUpperCase() + '</small></div><div><b class="kecil">Hari ke-' + (i + 1) + '</b><div class="redup kecil">' + HARI[t.getDay()] + '</div></div>' + (h === hariIni() ? pill('Hari ini') : '') + '</div>'; }).join('') + '</div>' +
          '<div class="baris mt16">' + (Sesi.boleh('cetak.lihat') ? '<button class="btn btn-garis kecil" id="cetak-hadir">' + ik('printer', 's16') + ' Cetak daftar hadir</button>' : '') + '</div>';
      } else if (st.tab === 'pasca') {
        el.innerHTML = tabel({ baris: aktif, idKey: 'id_pendaftaran', per: 500, tanpaKaki: true, kosong: kosong('briefcase', 'Belum ada peserta', ''),
          kolom: [{ label: 'Nama', render: function (r) { return namaKlik(r.nama, r.id); } }, { label: 'Uji kompetensi', render: function (r) { return r.uji_hasil ? pill(r.uji_hasil) + '<span class="sub">' + esc(r.uji_skema || '') + ' · ' + fTgl(r.uji_tanggal, 'pendek') + '</span>' : '<span class="redup">–</span>'; } },
            { label: 'OJT', render: function (r) { return r.ojt_tempat ? esc(r.ojt_tempat) + '<span class="sub">' + fTgl(r.ojt_mulai, 'pendek') + ' – ' + fTgl(r.ojt_selesai, 'pendek') + '</span>' : '<span class="redup">–</span>'; } },
            { label: 'Penempatan', render: function (r) { return r.penempatan_perusahaan ? esc(r.penempatan_perusahaan) + '<span class="sub">' + esc(r.penempatan_jabatan || '') + ' · ' + esc(r.penempatan_negara || 'Dalam negeri') + '</span>' : '<span class="redup">–</span>'; } },
            { label: 'Aksi', kls: 'aksi', render: function (r) { return Sesi.boleh('program.peserta') ? '<button class="aksi-pil" data-pasca="' + r.id_pendaftaran + '">Ubah</button>' : ''; } }] });
      } else if (st.tab === 'link') {
        el.innerHTML = p.link.length ? p.link.map(function (l) { var u = App.set('APP_URL') ? App.set('APP_URL') + '/#/daftar/' + l.token : location.origin + location.pathname + '#/daftar/' + l.token; return '<div class="jadwal-baris">' + ik('link') + '<div class="tumbuh potong"><b class="potong" style="display:block">' + esc(u) + '</b><span class="redup kecil">' + (l.berlaku_sampai ? 'Batas ' + fTgl(l.berlaku_sampai.slice(0, 10), 'pendek') + ', ' + fJam(l.berlaku_sampai) : 'Tanpa batas') + ' · ' + (l.jumlah_daftar || 0) + ' pendaftar</span></div><button class="aksi-pil" onclick="salinTeks(\'' + esc(u) + '\')">Salin</button></div>'; }).join('') : kosong('link', 'Belum ada link untuk program ini', '', Sesi.boleh('link.kelola') ? '<a class="btn btn-emas" href="#/link?baru=1">Buat Link</a>' : '');
      }
      Berkas.pasang(el);
    };
    gambarTab();
    ctx.el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-tab]'); if (t) { st.tab = t.getAttribute('data-tab'); $$('[data-tab]', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === t); }); gambarTab(); return; }
      var ps = e.target.closest('[data-pasca]'); if (ps) formPasca(peserta.filter(function (x) { return x.id_pendaftaran === ps.getAttribute('data-pasca'); })[0], p, ctx);
      if (e.target.closest('#ps-tambah')) Q('siswa.list', {}).then(function (d) { pilihSiswaDialog(barisSiswa(d).filter(function (s) { return String(s.program_ids).split(',').indexOf(id) < 0; }), function (ids) { return T('program.daftarkan', { id_program: id, ids: ids, status: 'Terdaftar' }).then(function (r) { Toast.sukses(r.jumlah + ' peserta ditambahkan.'); ctx.segarkan(); }); }); });
      if (e.target.closest('#ps-kunci')) kunciPeserta(p, ctx);
      if (e.target.closest('#cetak-hadir')) dialogDaftarHadir(p);
    });
    ctx.el.addEventListener('change', function (e) {
      var s = e.target.closest('[data-status]'); if (!s) return;
      T('program.peserta', { id: s.getAttribute('data-status'), data: { status: s.value } }).then(function () { Toast.sukses('Status diubah menjadi ' + s.value + '.'); ctx.segarkan(); }, function (er) { tampilGalat(er); ctx.segarkan(); });
    });
    var u = $('#p-ubah', ctx.el); if (u) u.onclick = function () { formProgram(p, ctx); };
    var ps = $('#p-status', ctx.el); if (ps) ps.onclick = function () { formStatusProgram(p, ctx); };   // v1.4.5
    ctx.el.addEventListener('click', function (e) { if (e.target.closest('#ps-alumni')) formAlumni(p, ctx); });   // v1.4.5
    var c = $('#p-cetak', ctx.el); if (c) c.onclick = function () { cetakNominatif(p); };
    var pk = $('#p-paket', ctx.el); if (pk) pk.onclick = function () { paketBerkas(p); };
  });
}
/** Seret baris untuk mengubah urutan (delegasi pada tbody) */
function seretUrut(tbody, selesai) {
  var seret = null;
  $$('tr', tbody).forEach(function (tr) { tr.draggable = true; });
  tbody.addEventListener('dragstart', function (e) { seret = e.target.closest('tr'); if (seret) { seret.style.opacity = '.4'; e.dataTransfer.effectAllowed = 'move'; } });
  tbody.addEventListener('dragover', function (e) { e.preventDefault(); var tr = e.target.closest('tr'); if (!tr || tr === seret || !seret) return; var r = tr.getBoundingClientRect(); tbody.insertBefore(seret, e.clientY < r.top + r.height / 2 ? tr : tr.nextSibling); });
  tbody.addEventListener('dragend', function () { if (!seret) return; seret.style.opacity = ''; seret = null; $$('tr', tbody).forEach(function (tr, i) { var n = tr.querySelector('td.no'); if (n) n.textContent = i + 1; }); selesai($$('tr', tbody).map(function (tr) { return tr.getAttribute('data-id'); })); });
}
function pilihSiswaDialog(daftar, aksi) {
  var pilih = new Set(), q = '';
  var m = Modal.buka({ judul: 'Pilih ' + istilah('SISWA').toLowerCase(), lebar: 'lebar', isi: '<input class="inp mb16" id="ps-q" placeholder="Cari nama…"><div id="ps-l" style="max-height:50vh;overflow:auto"></div>', kaki: '<span class="redup kecil tumbuh" id="ps-n">0 dipilih</span><button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="ps-ok">Tambahkan</button>' });
  var gambar = function () { $('#ps-l', m.el).innerHTML = daftar.filter(function (s) { return !q || s.nama.toLowerCase().indexOf(q) > -1; }).slice(0, 200).map(function (s) { return '<label class="jadwal-baris" style="cursor:pointer"><input type="checkbox" value="' + s.id + '"' + (pilih.has(s.id) ? ' checked' : '') + '>' + avatar(s.nama, s.foto) + '<div class="tumbuh"><b>' + esc(s.nama) + '</b><div class="redup kecil">' + esc(s.nik_samar) + ' · ' + esc(s.kab_kota || '') + '</div></div></label>'; }).join('') || '<p class="redup">Tidak ada data.</p>'; Berkas.pasang(m.el); };
  gambar();
  $('#ps-q', m.el).oninput = debounce(function () { q = this.value.toLowerCase(); gambar(); }, 150);
  $('#ps-l', m.el).onchange = function (e) { if (e.target.checked) pilih.add(e.target.value); else pilih.delete(e.target.value); $('#ps-n', m.el).textContent = pilih.size + ' dipilih'; };
  $('#ps-ok', m.el).onclick = function () { if (!pilih.size) return Toast.galat('Pilih minimal satu.'); sibuk(this, function () { return aksi(Array.from(pilih)).then(function () { m.tutup(); }, tampilGalat); }); };
}
function formPasca(r, p, ctx) {
  var spec = [{ k: 'uji_tanggal', label: 'Tanggal uji', tipe: 'tanggal' }, { k: 'uji_skema', label: 'Skema', awal: p.skema }, { k: 'uji_hasil', label: 'Hasil', tipe: 'segmen', opsi: ['Kompeten', 'Belum kompeten'] },
    { k: 'ojt', label: 'OJT', tipe: 'yatidak' }, { k: 'ojt_tempat', label: 'Tempat OJT', kondisi: function (v) { return v.ojt === 'Ya'; } }, { k: 'ojt_mulai', label: 'OJT mulai', tipe: 'tanggal', kondisi: function (v) { return v.ojt === 'Ya'; } }, { k: 'ojt_selesai', label: 'OJT selesai', tipe: 'tanggal', kondisi: function (v) { return v.ojt === 'Ya'; } },
    { k: 'penempatan_perusahaan', label: 'Perusahaan penempatan' }, { k: 'penempatan_tempat', label: 'Tempat/kota' }, { k: 'penempatan_mulai', label: 'Mulai bekerja', tipe: 'tanggal' }, { k: 'penempatan_jabatan', label: 'Jabatan' }, { k: 'penempatan_negara', label: 'Negara (kosong = dalam negeri)' }, { k: 'catatan', label: 'Catatan', tipe: 'area', baris: 2, lebar: 'penuh' }];
  var m = Modal.buka({ judul: 'Uji, OJT & penempatan — ' + r.nama, lebar: 'lebar', isi: F.render(spec, r), kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pc-ok">Simpan</button>' });
  F.ikat(m.el, spec, r);
  $('#pc-ok', m.el).onclick = function () { var data = F.baca(m.el, spec); sibuk(this, function () { return T('program.peserta', { id: r.id_pendaftaran, data: data }).then(function () { m.tutup(); Toast.sukses('Tersimpan.'); ctx.segarkan(); }, tampilGalat); }); };
}
function kunciPeserta(p, ctx) {
  if (p.peserta_dikunci) return T('program.kunci', { id_program: p.id, buka: true }).then(function () { Toast.info('Kunci daftar peserta dibuka.'); ctx.segarkan(); }, tampilGalat);
  konfirmasi('Kunci daftar peserta?', 'Peserta berstatus <b>Diterima</b> akan dikunci, lalu aplikasi menyiapkan pesan bahwa pelatihan akan dilaksanakan.', { ya: 'Kunci' }).then(function (y) {
    if (!y) return;
    T('program.kunci', { id_program: p.id }).then(function (r) {
      if (r.otomatis) { Toast.sukses('Daftar dikunci dan pesan dikirim otomatis ke ' + r.penerima + ' peserta.'); ctx.segarkan(); return; }
      var m = Modal.buka({ judul: 'Kirim pemberitahuan ke peserta diterima?', isi: '<p class="redup kecil mb8">Pratinjau pesan (contoh untuk peserta pertama):</p><div style="background:#E7FCE3;border-radius:12px 12px 12px 4px;padding:12px 14px;white-space:pre-wrap;font-size:13.5px;color:#111827;max-width:420px">' + esc(r.contoh) + '</div><p class="mt16"><b>' + r.penerima + '</b> penerima · lewat ' + esc(App.set('NAMA_APLIKASI')) + ' (WhatsApp/email sesuai Pengaturan)</p>',
        kaki: '<button class="btn btn-garis" data-tutup>Nanti</button><button class="btn btn-emas" id="kb-ok">' + ik('send') + ' Kirim</button>' });
      $('#kb-ok', m.el).onclick = function () { sibuk(this, function () { return T('program.blastDiterima', { id_program: p.id }).then(function (x) { m.tutup(); Toast.sukses(x.antri + ' pesan masuk antrean pengiriman.'); ctx.segarkan(); }, tampilGalat); }); };
      m.saatTutup = function () { ctx.segarkan(); };
    }, tampilGalat);
  });
}

/* ================= ABSENSI ================= */
function pilihProgramBar(prog, idp, href) {
  return '<div class="kartu tipis"><div class="saring"><span class="ubin-ikon navy">' + ik('briefcase', 's16') + '</span><select class="inp" id="pilih-prog" style="flex:1 1 320px">' + opsiProgram(prog, idp, 'Pilih program…') + '</select></div></div>';
}
Router.daftar('absensi', {
  judul: 'Absensi', sub: 'Pelatihan / Kehadiran', izin: ['absensi.lihat', 'absensi.kelas'],
  muat: function (q) { var a = [[Sesi.boleh(['program.lihat', 'absensi.lihat']) ? 'program.list' : 'kelas.list', {}]]; if (q && q.program) a.push(['absensi.rekap', { id_program: q.program }]); return a; },
  render: function (ctx) {
    var st = ctx.st; st.tab = st.tab || 'rekap'; var idp = ctx.q.program || st.program || '';
    var progQ = Sesi.boleh('program.lihat') || Sesi.boleh('absensi.lihat') ? Q('program.list', {}) : Q('kelas.list', {});
    return Promise.all([progQ, idp ? Q('absensi.rekap', { id_program: idp }) : null]).then(function (h) {
      if (ctx.basi()) return;
      var prog = h[0], d = h[1];
      ctx.el.innerHTML = pilihProgramBar(prog, idp) + '<div id="abs-isi" class="mt24"></div>';
      $('#pilih-prog', ctx.el).onchange = function () { st.program = this.value; location.hash = '#/absensi?program=' + this.value; };
      if (!d) { $('#abs-isi', ctx.el).innerHTML = '<div class="kartu">' + kosong('calendar-check', 'Pilih program', 'Rekap kehadiran, absensi manual, dan titik lokasi ditampilkan per program.') + '</div>'; return; }
      st.program = idp;
      var tabs = [['rekap', 'Rekap Kehadiran'], ['manual', 'Absensi Manual'], ['foto', 'Absen Foto'], ['titik', 'Titik Lokasi']].filter(function (t) { return (t[0] !== 'titik' || Sesi.boleh('absensi.kelola')) && (t[0] !== 'foto' || typeof tabAbsenFoto === 'function'); });   // v1.4.0: Absen Foto
      $('#abs-isi', ctx.el).innerHTML = '<div class="kartu"><div class="tab">' + tabs.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (st.tab === t[0] ? 'aktif' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><div id="tab-isi"></div></div>';
      var el = $('#tab-isi', ctx.el), kode = { H: ['H', 'hijau'], I: ['I', 'navy'], S: ['S', 'kuning'], A: ['A', 'merah'] };
      var gambar = function () {
        if (st.tab === 'rekap') {
          var hariSd = d.hari.filter(function (x) { return x <= hariIni(); });
          el.innerHTML = '<div class="baris bungkus mb16 kecil">' + Object.keys(kode).map(function (k) { return '<span class="pl ' + kode[k][1] + '">' + k + '</span> ' + { H: 'Hadir', I: 'Izin', S: 'Sakit', A: 'Alpa' }[k]; }).join(' ') + ' <span class="pl merah">' + ik('map-pin-off', 's14') + '</span> di luar radius · klik sel untuk rincian</div>' +
            '<div class="tbl-wrap"><table class="tbl" style="font-size:12px"><thead><tr><th class="no">No</th><th>Nama</th>' + d.hari.map(function (x, i) { return '<th class="tengah" title="' + fTgl(x) + '">' + (i + 1) + '<br><span style="font-weight:500">' + x.slice(8) + '/' + x.slice(5, 7) + '</span></th>'; }).join('') + '<th class="angka">Hadir</th></tr></thead><tbody>' +
            d.orang.map(function (o, i) {
              var hadir = 0;
              return '<tr class="' + (o.disabilitas === 'Ya' ? 'sorot-disabilitas' : '') + '"><td class="no">' + (i + 1) + '</td><td style="white-space:nowrap">' + namaKlik(o.nama, o.id, o.jenis) + (o.jenis === 'Instruktur' ? ' <span class="pl navy">Instruktur</span>' : '') + '</td>' + d.hari.map(function (x) {
                var c = d.sel[o.id + '|' + x]; if (c && c.k === 'H') hadir++;
                return '<td class="tengah" style="padding:6px">' + (c ? '<button class="pl ' + (kode[c.k] || ['', 'abu'])[1] + '" style="border:0;cursor:pointer" data-sel="' + o.id + '|' + x + '">' + (c.k || '?') + (c.luar ? '!' : '') + '</button>' : (x < hariIni() ? '<span class="redup">·</span>' : '')) + '</td>';
              }).join('') + '<td class="angka tebal">' + hadir + '/' + hariSd.length + '</td></tr>';
            }).join('') + '</tbody></table></div>';
        } else if (st.tab === 'foto') { tabAbsenFoto(el, d, ctx, idp);   // v1.4.0: instruktur/admin memfoto peserta
        } else if (st.tab === 'manual') {
          st.tgl = st.tgl && d.hari.indexOf(st.tgl) > -1 ? st.tgl : (d.hari.indexOf(hariIni()) > -1 ? hariIni() : d.hari[0]);
          el.innerHTML = '<div class="baris bungkus mb16"><select class="inp" id="m-tgl" style="max-width:280px">' + d.hari.map(function (x, i) { return '<option value="' + x + '"' + (x === st.tgl ? ' selected' : '') + '>Hari ke-' + (i + 1) + ' · ' + fTgl(x, 'hari') + '</option>'; }).join('') + '</select><span class="tumbuh"></span>' +
            '<button class="btn btn-garis kecil" id="m-cetak">' + ik('printer', 's16') + ' Cetak / PDF</button><button class="btn btn-garis kecil" id="m-xlsx">' + ik('file-spreadsheet', 's16') + ' Excel</button></div>' +
            tabel({ baris: d.orang, per: 500, tanpaKaki: true, kartu: false, kolom: [{ label: 'Nama', render: function (o) { return esc(o.nama) + (o.jenis === 'Instruktur' ? ' <span class="pl navy">Instruktur</span>' : ''); } },
              { label: 'Kehadiran', render: function (o) { var c = d.sel[o.id + '|' + st.tgl] || {}; return '<div class="segmen">' + ['H', 'I', 'S', 'A'].map(function (k) { return '<label><input type="radio" name="k-' + o.id + '" value="' + k + '"' + (c.k === k ? ' checked' : '') + '>' + k + '</label>'; }).join('') + '</div>'; } },
              { label: 'Alasan / catatan', render: function (o) { var c = d.sel[o.id + '|' + st.tgl] || {}; return '<input class="inp kecil" data-alasan="' + o.id + '" value="' + esc(c.alasan || '') + '" placeholder="Wajib bila admin mencatat karena ponsel bermasalah">'; } }] }) +
            '<div class="grid g2 mt16" style="align-items:end">' + kotakUnggah('lembar', 'Foto', 'image/*', 'Foto lembar daftar hadir yang sudah ditandatangani') + '<div class="kanan"><button class="btn btn-emas" id="m-simpan">' + ik('save') + ' Simpan hasil absensi</button></div></div>';
          pasangUnggah(el);
          $('#m-tgl', el).onchange = function () { st.tgl = this.value; gambar(); };
          $('#m-cetak', el).onclick = function () { cetakDaftarHadir(d.program, d.hari, d.orang, st.tgl, d); };
          $('#m-xlsx', el).onclick = function () { Xlsx.unduh('Daftar-hadir-' + d.program.nama + '-' + st.tgl, 'Daftar Hadir', ['No', 'Nama', 'Peran', 'Kehadiran', 'Tanda Tangan'], d.orang.map(function (o, i) { return [i + 1, o.nama, o.jenis, (d.sel[o.id + '|' + st.tgl] || {}).k || '', '']; })); };
          $('#m-simpan', el).onclick = function () {
            var data = d.orang.map(function (o) { var r = $('input[name="k-' + o.id + '"]:checked', el); return { id_orang: o.id, jenis: o.jenis, kehadiran: r ? r.value : '', alasan: $('[data-alasan="' + o.id + '"]', el).value }; });
            sibuk(this, function () { return T('absensi.manual', { id_program: idp, tanggal: st.tgl, data: data, foto_lembar: nilaiUnggah(el, 'lembar') || '' }).then(function (r) { Toast.sukses('Absensi ' + r.jumlah + ' orang tersimpan.'); ctx.segarkan(); }, tampilGalat); });
          };
        } else {
          var L = d.lokasi;
          el.innerHTML = '<div class="grid g2"><div class="kolom jarak-16"><div class="isian"><label>Lintang (latitude)</label><input class="inp" id="t-lat" value="' + esc(L.lintang) + '" inputmode="decimal"></div><div class="isian"><label>Bujur (longitude)</label><input class="inp" id="t-lng" value="' + esc(L.bujur) + '" inputmode="decimal"></div>' +
            '<div class="isian"><label>Radius: <b id="t-rv">' + (L.radius_m || 100) + '</b> m</label><input type="range" id="t-r" min="20" max="1000" step="10" value="' + (L.radius_m || 100) + '" style="accent-color:var(--c-aksen)"></div>' +
            '<div class="baris bungkus"><button class="btn btn-garis kecil" id="t-saya">' + ik('locate-fixed', 's16') + ' Pakai lokasi saya sekarang</button><button class="btn btn-emas kecil" id="t-simpan">' + ik('save', 's16') + ' Simpan titik</button></div>' +
            '<p class="redup kecil">Lokasi dicek saat absen masuk, pulang, dan cek acak. Akurasi GPS bisa meleset di dalam gedung.</p></div>' +
            (typeof petaLokasiHtml === 'function' ? petaLokasiHtml(L) : '') + '</div>';   /* v1.4.5: cari nama tempat (Google Maps) + peta tampil */
          $('#t-r', el).oninput = function () { $('#t-rv', el).textContent = this.value; };
          var segarPeta = typeof pasangPetaLokasi === 'function' ? pasangPetaLokasi(el) : function () { };
          $('#t-saya', el).onclick = function () { var b = this; sibuk(b, function () { return lokasiSaya().then(function (p) { $('#t-lat', el).value = p.coords.latitude.toFixed(6); $('#t-lng', el).value = p.coords.longitude.toFixed(6); segarPeta(); Toast.info('Akurasi ± ' + Math.round(p.coords.accuracy) + ' m'); }, function (er) { Toast.galat(er.message || 'Lokasi tidak didapat.'); }); }); };
          $('#t-simpan', el).onclick = function () { sibuk(this, function () { return T('absensi.titik', { id_program: idp, lintang: $('#t-lat', el).value, bujur: $('#t-lng', el).value, radius_m: $('#t-r', el).value }).then(function () { Toast.sukses('Titik lokasi disimpan.'); ctx.segarkan(); }, tampilGalat); }); };
        }
        Berkas.pasang(el);
      };
      gambar();
      ctx.el.addEventListener('click', function (e) {
        var t = e.target.closest('[data-tab]'); if (t) { st.tab = t.getAttribute('data-tab'); $$('[data-tab]', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === t); }); gambar(); return; }
        var s = e.target.closest('[data-sel]'); if (s) { var c = d.sel[s.getAttribute('data-sel')], o = d.orang.filter(function (x) { return x.id === s.getAttribute('data-sel').split('|')[0]; })[0];
          Modal.buka({ judul: o.nama + ' · ' + fTgl(s.getAttribute('data-sel').split('|')[1]), isi: '<div class="baris bungkus mb16">' + pill({ H: 'Hadir', I: 'Izin', S: 'Sakit', A: 'Alpa' }[c.k]) + (c.luar ? '<span class="pl merah">Di luar radius</span>' : '') + '<span class="chip abu">' + esc(c.metode || '') + '</span></div><p>Masuk: <b>' + (c.masuk || '–') + '</b> · Pulang: <b>' + (c.pulang || '–') + '</b>' + (c.jarak !== '' ? ' · Jarak: <b>' + c.jarak + ' m</b>' : '') + '</p>' + (c.alasan ? '<p class="redup">' + esc(c.alasan) + '</p>' : '') +
            '<div class="grid g2 mt16" style="gap:8px">' + (c.foto || []).map(function (f) { return '<img alt="Selfie" data-berkas="' + f + '" style="width:100%;border-radius:12px">'; }).join('') + '</div>' + (!c.foto.length && !Sesi.boleh('siswa.sensitif') ? '<p class="redup kecil">Selfie hanya untuk peran berizin.</p>' : '') });
          Berkas.pasang(document.body); }
      });
    });
  }
});
function lokasiSaya() {
  return new Promise(function (ok, gagal) {
    if (!navigator.geolocation) return gagal(new Error('Perangkat tidak mendukung lokasi.'));
    navigator.geolocation.getCurrentPosition(ok, function (e) { gagal(new Error(e.code === 1 ? 'Izin lokasi ditolak. Nyalakan izin lokasi untuk situs ini.' : 'Lokasi belum didapat. Coba lagi di tempat terbuka.')); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  });
}

/* ================= LAPORAN FOTO ================= */
Router.daftar('laporan', {
  judul: 'Laporan Foto Pelatihan', sub: 'Pelatihan / Dokumentasi', izin: ['laporan.lihat', 'laporan.kelas'],
  muat: function (q) { var a = [[Sesi.boleh(['program.lihat', 'laporan.lihat']) ? 'program.list' : 'kelas.list', {}]]; if (q && q.program) a.push(['laporan.list', { id_program: q.program }]); return a; },
  render: function (ctx) {
    var st = ctx.st, idp = ctx.q.program || st.program || '';
    var progQ = Sesi.boleh('program.lihat') || Sesi.boleh('laporan.lihat') ? Q('program.list', {}) : Q('kelas.list', {});
    return Promise.all([progQ, idp ? Q('laporan.list', { id_program: idp }) : null]).then(function (h) {
      if (ctx.basi()) return;
      var d = h[1];
      ctx.el.innerHTML = pilihProgramBar(h[0], idp) + '<div id="lp" class="mt24"></div>';
      $('#pilih-prog', ctx.el).onchange = function () { st.program = this.value; location.hash = '#/laporan?program=' + this.value; };
      if (!d) { $('#lp', ctx.el).innerHTML = '<div class="kartu">' + kosong('images', 'Pilih program', 'Foto kegiatan, konsumsi, uang saku, perlengkapan, dan seragam dikelola per program.') + '</div>'; return; }
      st.program = idp; st.item = st.item && d.item.indexOf(st.item) > -1 ? st.item : d.item[0];
      st.tgl = st.tgl && d.hari.indexOf(st.tgl) > -1 ? st.tgl : (d.hari.indexOf(hariIni()) > -1 ? hariIni() : d.hari[0]);
      var bolehUnggah = Sesi.boleh(['laporan.unggah', 'laporan.kelas']);
      var gambar = function () {
        var foto = d.foto.filter(function (f) { return f.item === st.item && f.tanggal === st.tgl; }), uangSaku = /uang saku/i.test(st.item);
        $('#lp', ctx.el).innerHTML = '<div class="kartu"><div class="baris bungkus mb16"><div class="segmen" id="lp-item">' + d.item.map(function (i) { return '<button data-item="' + esc(i) + '" class="' + (i === st.item ? 'aktif' : '') + '">' + esc(i) + '</button>'; }).join('') + '</div></div>' +
          '<div class="baris bungkus mb16"><select class="inp" id="lp-tgl" style="max-width:300px">' + d.hari.map(function (x, i) { return '<option value="' + x + '"' + (x === st.tgl ? ' selected' : '') + '>Hari ke-' + (i + 1) + ' · ' + fTgl(x, 'pendek') + '</option>'; }).join('') + '</select><span class="chip emas">' + foto.length + (uangSaku ? ' foto · min. 1 per peserta' : '/' + d.maks + ' foto') + '</span><span class="tumbuh"></span>' +
          (Sesi.boleh('cetak.lihat') ? '<button class="btn btn-emas kecil" id="lp-pdf">' + ik('file-down', 's16') + ' Jadikan PDF</button>' : '') + '</div>' +
          (uangSaku ? '<div class="kolom">' + d.peserta.map(function (s) { var fs = foto.filter(function (f) { return f.id_siswa === s.id; }); return '<div class="jadwal-baris"><b class="tumbuh">' + esc(s.nama) + '</b>' + fs.map(function (f) { return '<img alt="" data-berkas="' + f.id_foto + '" style="width:44px;height:44px;border-radius:8px;object-fit:cover">'; }).join('') + (fs.length ? pill('Sesuai') : '<span class="pl kuning">Belum ada foto</span>') + (bolehUnggah ? '<label class="btn btn-garis mini" style="position:relative">' + ik('camera', 's14') + ' Foto<input type="file" accept="image/*" capture="environment" data-siswa="' + s.id + '" style="position:absolute;inset:0;opacity:0"></label>' : '') + '</div>'; }).join('') + '</div>'
            : '<div class="grid g3" style="gap:12px">' + foto.map(function (f) { return '<div style="position:relative;border-radius:14px;overflow:hidden;aspect-ratio:4/3;background:var(--c-halus)"><img alt="" data-berkas="' + f.id_foto + '" style="width:100%;height:100%;object-fit:cover">' + (bolehUnggah ? '<button class="btn btn-putih ikon kecil" data-hapus="' + f.id + '" style="position:absolute;top:8px;right:8px" aria-label="Hapus foto">' + ik('trash-2', 's16') + '</button>' : '') + '</div>'; }).join('') +
              (bolehUnggah && foto.length < d.maks ? '<label class="unggah" style="aspect-ratio:4/3;flex-direction:column;justify-content:center;text-align:center">' + ik('image-plus', 's32 emas') + '<b>Unggah foto</b><span class="redup kecil">Bisa pilih beberapa sekaligus</span><input type="file" accept="image/*" multiple data-siswa=""></label>' : '') + '</div>') + '</div>';
        Berkas.pasang(ctx.el);
      };
      gambar();
      ctx.el.addEventListener('click', function (e) {
        var it = e.target.closest('[data-item]'); if (it) { st.item = it.getAttribute('data-item'); gambar(); return; }
        var hp = e.target.closest('[data-hapus]'); if (hp) konfirmasi('Hapus foto?', 'Foto dihapus dari laporan.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('laporan.hapus', { id: hp.getAttribute('data-hapus') }).then(function () { ctx.segarkan(); }, tampilGalat); });
        if (e.target.closest('#lp-pdf')) cetakLaporanFoto(d);
      });
      ctx.el.addEventListener('change', function (e) {
        if (e.target.id === 'lp-tgl') { st.tgl = e.target.value; gambar(); return; }
        if (e.target.type !== 'file') return;
        var files = Array.prototype.slice.call(e.target.files), sis = e.target.getAttribute('data-siswa'), hariKe = d.hari.indexOf(st.tgl) + 1, n = 0;
        Toast.info('Mengunggah ' + files.length + ' foto…');
        files.reduce(function (p, f) {
          return p.then(function () {
            return siapkanBerkas(f, 'Foto').then(function (h) {
              var nama = sis ? (d.peserta.filter(function (x) { return x.id === sis; })[0] || {}).nama : '';
              return capFoto(h.data, ['Hari ke-' + hariKe + ' · ' + fTgl(st.tgl) + ' · ' + App.sekarang().jam.slice(0, 5) + ' ' + App.sekarang().zona, d.program.nama + (d.program.instruktur ? ' · ' + d.program.instruktur : ''), (d.program.lokasi || '') + (nama ? ' · ' + nama : '')]);
            }).then(function (foto) { return T('laporan.unggah', { id_program: idp, item: st.item, tanggal: st.tgl, foto: foto, id_siswa: sis }).then(function () { n++; }); });
          });
        }, Promise.resolve()).then(function () { Toast.sukses(n + ' foto terunggah.'); ctx.segarkan(); }, function (er) { tampilGalat(er); ctx.segarkan(); });
      });
    });
  }
});

/* ================= SERTIFIKAT ================= */
Router.daftar('sertifikat', {
  judul: 'Sertifikat Pelatihan', sub: 'Pelatihan / Sertifikat', izin: 'sertifikat.lihat',
  muat: function (q) { return [['sertifikat.list', { id_program: (q && q.program) || '' }], ['program.list', {}]]; },
  render: function (ctx) {
    var st = ctx.st; st.pilih = st.pilih || new Set(); st.hal = st.hal || 1; var idp = ctx.q.program || '';
    return Promise.all([Q('sertifikat.list', { id_program: idp }), Q('program.list', {})]).then(function (h) {
      if (ctx.basi()) return;
      var d = h[0], adaBaris = {}; d.forEach(function (x) { adaBaris[x.id_pendaftaran] = 1; });
      Array.from(st.pilih).forEach(function (i) { if (!adaBaris[i]) st.pilih.delete(i); });   // v1.5.2: peserta yang sudah tidak ada di daftar tidak ikut terpilih
      ctx.el.innerHTML = tabSertifikat('sertifikat') + '<div class="kartu tipis"><div class="saring"><select class="inp" id="pilih-prog">' + opsiProgram(h[1], idp) + '</select></div></div>' +
        '<div class="judul-hal"><h2>Sertifikat</h2><span class="hitung">' + d.filter(function (x) { return x.nomor; }).length + ' terbit</span><div class="kanan-aksi"><span class="redup kecil" title="Format nomor bisa diatur per desain (studio) dan dikonfirmasi per program saat menerbitkan.">Pola umum: ' + esc(App.set('POLA_SERTIFIKAT') || '{urut4}/{kode}/{tahun}') + '</span><button class="btn btn-garis kecil" id="srt-batal">Dibatalkan</button></div></div><div id="tbl"></div><div id="bilah"></div>';
      $('#srt-batal', ctx.el).onclick = function () { daftarBatalSertifikat(idp, function () { ctx.segarkan(); }); };   // v1.4.9
      $('#pilih-prog', ctx.el).onchange = function () { location.hash = '#/sertifikat' + (this.value ? '?program=' + this.value : ''); };
      var gambar = function () {
        $('#tbl', ctx.el).innerHTML = tabel({ baris: d, hal: st.hal, pilih: st.pilih, idKey: 'id_pendaftaran', satuan: 'peserta', kosong: kosong('award', 'Belum ada peserta lulus', 'Ubah status peserta menjadi Lulus di halaman program untuk menerbitkan sertifikat.'),
          kolom: [{ label: 'Nama', render: function (r) { return '<span class="utama">' + namaKlik(r.nama, r.id_siswa) + '</span><span class="sub">' + esc(r.program) + '</span>'; } }, { label: 'JP', k: 'jp' }, { label: 'Uji kompetensi', render: function (r) { return r.uji_hasil ? pill(r.uji_hasil) : '–'; } },
            { label: 'Nomor', render: function (r) { return r.nomor ? '<b>' + esc(r.nomor) + '</b><span class="sub">' + fTgl(r.tanggal_terbit, 'pendek') + (r.desain ? ' · ' + esc(r.desain) : '') + '</span>' : '<span class="redup">Belum terbit</span>'; } }, { label: 'Status', render: function (r) { return pill(r.nomor ? 'Terbit' : 'Draf'); } },
            { label: 'Aksi', kls: 'aksi', render: function (r) { return r.nomor ? '<button class="aksi-pil" data-cetak="' + r.id_pendaftaran + '">Cetak</button>' + (Sesi.boleh('sertifikat.terbit') ? ' <button class="aksi-pil" data-ubah-srt="' + r.id_pendaftaran + '">Ubah</button> <button class="aksi-pil merah" data-batal-srt="' + r.id_pendaftaran + '">Batalkan</button>' : '') : ''; } }] });
        var n = st.pilih.size, belum = Array.from(st.pilih).filter(function (i) { return !d.filter(function (x) { return x.id_pendaftaran === i; })[0].nomor; });
        $('#bilah', ctx.el).innerHTML = n ? '<div class="bilah-pilih"><b>' + n + ' dipilih</b>' + (Sesi.boleh('sertifikat.terbit') && belum.length ? '<button class="btn btn-emas kecil" data-b="terbit">' + ik('award', 's16') + ' Terbitkan ' + belum.length + '</button>' : '') + '<button class="btn btn-hantu kecil" data-b="cetak">' + ik('printer', 's16') + ' Cetak terpilih</button>' + (Sesi.boleh('sertifikat.terbit') && n > belum.length ? '<button class="btn btn-hantu kecil" data-b="desain">Ganti desain</button><button class="btn btn-hantu kecil" data-b="batalkan">Batalkan / hapus</button>' : '') + '<button class="btn btn-hantu ikon kecil" data-b="batal" aria-label="Batal pilih">' + ik('x', 's16') + '</button></div>' : '';
      };
      gambar(); ikatTabel($('#tbl', ctx.el), st, { gambar: gambar });
      ctx.el.addEventListener('click', function (e) {
        var c = e.target.closest('[data-cetak]'); if (c) cetakSertifikat([c.getAttribute('data-cetak')]);
        var baris = function (i) { return d.filter(function (x) { return x.id_pendaftaran === i; })[0]; }, selesai = function () { st.pilih.clear(); ctx.segarkan(); };   // v1.4.9
        var us = e.target.closest('[data-ubah-srt]'); if (us) { dialogUbahSertifikat(us.getAttribute('data-ubah-srt'), selesai); return; }
        var bs = e.target.closest('[data-batal-srt]'); if (bs) { dialogBatalSertifikat([baris(bs.getAttribute('data-batal-srt'))], selesai); return; }
        var b = e.target.closest('[data-b]'); if (!b) return; var a = b.getAttribute('data-b');
        if (a === 'batal') { st.pilih.clear(); gambar(); }
        var terbit = Array.from(st.pilih).map(baris).filter(function (x) { return x && x.nomor; });
        if (a === 'desain') dialogDesainSertifikat(terbit.map(function (x) { return x.id_pendaftaran; }), selesai);
        if (a === 'batalkan') dialogBatalSertifikat(terbit, selesai);
        if (a === 'cetak') cetakSertifikat(Array.from(st.pilih).filter(function (i) { return d.filter(function (x) { return x.id_pendaftaran === i; })[0].nomor; }));
        if (a === 'terbit' && typeof dialogTerbitSertifikat === 'function') { dialogTerbitSertifikat(Array.from(st.pilih).map(function (i) { return d.filter(function (x) { return x.id_pendaftaran === i; })[0]; }), function () { st.pilih.clear(); ctx.segarkan(); }); return; }   // v1.4.7: konfirmasi format nomor
        if (a === 'terbit') sibuk(b, function () { return T('sertifikat.terbitkan', { ids: Array.from(st.pilih) }).then(function (r) { Toast.sukses(r.terbit + ' sertifikat terbit' + (r.dilewati ? ', ' + r.dilewati + ' dilewati (belum Lulus)' : '') + '.'); st.pilih.clear(); ctx.segarkan(); }, tampilGalat); });
      });
    });
  }
});
