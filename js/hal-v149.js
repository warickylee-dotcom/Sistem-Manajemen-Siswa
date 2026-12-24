/* =====================================================================
 * hal-v149.js — v1.4.9 (hanya tambahan):
 *  1) Sertifikat: ubah, ganti desain, batalkan/hapus, pulihkan.
 *  2) Template surat keterangan dengan contoh langsung.
 * =================================================================== */
aksiBaca('sertifikat.pratinjau sertifikat.rinci sertifikat.batalList');
function opsiDesain(daftar, nilai, awal) {
  return (awal || []).concat([['', 'Desain bawaan aplikasi']]).concat((daftar || []).map(function (d) { return [d.id, d.nama]; })).map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === nilai ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('');
}

/* ---------- 1) Kelola sertifikat ---------- */
function dialogUbahSertifikat(id, sesudah) {
  Promise.all([Q('sertifikat.rinci', { id: id }, { ttl: 0, paksa: true }), Q('desain.list', {})]).then(function (h) {
    var c = h[0], I = [['program', 'Nama program', 'text'], ['kejuruan', 'Kejuruan', 'text'], ['jp', 'Jam pelatihan (JP)', 'number'], ['lokasi', 'Lokasi', 'text'], ['mulai', 'Tanggal mulai', 'date'], ['selesai', 'Tanggal selesai', 'date'], ['skema', 'Skema kompetensi', 'text'], ['instruktur', 'Instruktur', 'text']];
    var beda = I.some(function (x) { return String(c.isi[x[0]] || '') !== String(c.program_kini[x[0]] || ''); });
    var m = Modal.buka({ judul: 'Ubah sertifikat', lebar: 'lebar', isi: '<div data-tanpa-kapital class="kolom jarak-16" id="us-isi"><div><b>' + esc(c.nama) + '</b><div class="redup kecil">Nama dan biodata mengikuti data ' + esc(istilah('SISWA').toLowerCase()) + '; ubah di Data ' + esc(istilah('SISWA')) + '.</div></div>' +
      '<div class="grid g2" style="gap:12px"><div class="isian"><label for="us-desain">Desain sertifikat</label><select class="inp" id="us-desain">' + opsiDesain(h[1], '*', [['*', 'Tetap: ' + c.nama_desain + (c.desain_lama ? ' (versi saat terbit)' : '')]]) + '</select></div>' +
      '<div class="isian"><label for="us-tgl">Tanggal terbit</label><input class="inp" type="date" id="us-tgl" value="' + esc(c.tanggal_terbit) + '"></div></div>' +
      '<div class="isian"><label for="us-nomor">Nomor sertifikat</label><input class="inp" id="us-nomor" maxlength="120" value="' + esc(c.nomor) + '"><span class="redup kecil" id="us-ingat" hidden>QR ikut berganti. Sertifikat bernomor lama yang sudah dibagikan tidak lagi terverifikasi.</span></div>' +
      '<div><div class="baris antara bungkus" style="gap:8px"><b>Data yang tercetak</b>' + (beda ? '<button type="button" class="tautan-kecil" id="us-ambil">Samakan dengan data program sekarang</button>' : '') + '</div><div class="grid g2 mt8" style="gap:12px">' +
      I.map(function (x) { return '<div class="isian"><label for="us-' + x[0] + '">' + x[1] + '</label><input class="inp" type="' + x[2] + '" id="us-' + x[0] + '" data-us="' + x[0] + '" value="' + esc(c.isi[x[0]] || '') + '"></div>'; }).join('') + '</div>' +
      '<label class="cek kecil mt8"><input type="checkbox" id="us-unit"> Perbarui unit kompetensi di halaman belakang dari program (sekarang ' + c.unit + ' unit)</label></div></div>',
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="us-ok">' + ik('save', 's16') + ' Simpan perubahan</button>' });
    $('#us-nomor', m.el).oninput = function () { $('#us-ingat', m.el).hidden = this.value.trim() === c.nomor; };
    var ab = $('#us-ambil', m.el); if (ab) ab.onclick = function () { $$('[data-us]', m.el).forEach(function (x) { x.value = c.program_kini[x.getAttribute('data-us')] || ''; }); };
    $('#us-ok', m.el).onclick = function () {
      var isi = {}; $$('[data-us]', m.el).forEach(function (x) { isi[x.getAttribute('data-us')] = x.value.trim(); });
      var d = { id_desain: $('#us-desain', m.el).value, tanggal_terbit: $('#us-tgl', m.el).value, nomor: $('#us-nomor', m.el).value.trim(), isi: isi, unit_baru: $('#us-unit', m.el).checked };
      sibuk(this, function () { return T('sertifikat.ubah', { id: id, data: d }).then(function () { m.tutup(); Toast.sukses('Sertifikat diperbarui.'); if (sesudah) sesudah(); }, tampilGalat); });
    };
  }, tampilGalat);
}
function dialogDesainSertifikat(ids, sesudah) {
  Q('desain.list', {}).then(function (l) {
    var m = Modal.buka({ judul: 'Ganti desain ' + ids.length + ' sertifikat', isi: '<div class="isian"><label for="gd-desain">Desain sertifikat</label><select class="inp" id="gd-desain" data-tanpa-kapital>' + opsiDesain(l, (l[0] || {}).id || '') + '</select></div><p class="redup kecil">Nomor, tanggal, dan QR tetap. Hanya tampilannya yang berganti.</p>',
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="gd-ok">Ganti desain</button>' });
    $('#gd-ok', m.el).onclick = function () { var v = $('#gd-desain', m.el).value; sibuk(this, function () { return T('sertifikat.desain', { ids: ids, id_desain: v }).then(function (r) { m.tutup(); Toast.sukses(r.diubah + ' sertifikat memakai desain baru.'); if (sesudah) sesudah(); }, tampilGalat); }); };
  }, tampilGalat);
}
function dialogBatalSertifikat(baris, sesudah) {
  var m = Modal.buka({ judul: 'Batalkan atau hapus sertifikat', isi: '<div class="kolom jarak-16"><p style="margin:0">' + (baris.length === 1 ? '<b data-asli>' + esc(baris[0].nomor) + '</b> atas nama <b>' + esc(baris[0].nama) + '</b>' : '<b>' + baris.length + ' sertifikat</b>') + '</p>' +
    '<label class="cek"><input type="radio" name="bs" value="batal" checked> <span><b>Batalkan</b><br><span class="redup kecil">Tercatat batal, QR menyatakan dibatalkan, dan bisa dipulihkan.</span></span></label>' +
    '<label class="cek"><input type="radio" name="bs" value="hapus"> <span><b>Hapus</b><br><span class="redup kecil">Hilang dari daftar dan tidak bisa dipulihkan. Untuk sertifikat percobaan atau salah buat.</span></span></label>' +
    '<div class="isian" id="bs-kotak"><label for="bs-alasan">Alasan pembatalan <span class="wajib">*</span></label><input class="inp" id="bs-alasan" maxlength="300" placeholder="Contoh: salah nama program"></div>' +
    '<p class="redup kecil" style="margin:0">Setelah itu peserta bisa diterbitkan ulang dengan nomor baru.</p></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Kembali</button><button class="btn btn-bahaya" id="bs-ok">Batalkan sertifikat</button>' });
  var hapus = function () { return $('[name=bs]:checked', m.el).value === 'hapus'; };
  m.el.addEventListener('change', function (e) { if (e.target.name !== 'bs') return; $('#bs-kotak', m.el).hidden = hapus(); $('#bs-ok', m.el).textContent = hapus() ? 'Hapus sertifikat' : 'Batalkan sertifikat'; });
  $('#bs-ok', m.el).onclick = function () {
    var al = $('#bs-alasan', m.el).value.trim(), hp = hapus();
    if (!hp && !al) { Toast.galat('Tulis alasan pembatalan.'); $('#bs-alasan', m.el).focus(); return; }
    sibuk(this, function () { return T('sertifikat.batalkan', { ids: baris.map(function (b) { return b.id_pendaftaran; }), hapus: hp, alasan: hp ? '' : al }).then(function (r) { m.tutup(); Toast.sukses(r.jumlah + ' sertifikat ' + (hp ? 'dihapus.' : 'dibatalkan.')); if (sesudah) sesudah(); }, tampilGalat); });
  };
}
function daftarBatalSertifikat(idProgram, sesudah) {
  Q('sertifikat.batalList', { id_program: idProgram || '' }, { ttl: 0, paksa: true }).then(function (l) {
    var m = Modal.buka({ judul: 'Sertifikat dibatalkan', lebar: 'lebar', isi: l.length ? '<div class="kolom jarak-12">' + l.map(function (x) {
      return '<div class="jadwal-baris"><div class="tumbuh"><b data-asli>' + esc(x.nomor) + '</b><div class="kecil">' + esc(x.nama) + ' · ' + esc(x.program) + '</div><div class="redup kecil">' + fTgl(String(x.batal_pada).slice(0, 10)) + ' oleh ' + esc(x.oleh) + ': ' + esc(x.alasan) + (x.pengganti ? '<br>Diganti ' + esc(x.pengganti) : '') + '</div></div>' +
        (Sesi.boleh('sertifikat.terbit') && !x.pengganti ? '<button class="aksi-pil" data-pulih="' + esc(x.id) + '">Pulihkan</button>' : '') + '</div>';
    }).join('') + '</div>' : kosong('award', 'Tidak ada sertifikat dibatalkan', 'Sertifikat yang dibatalkan tercatat di sini.'), kaki: '<button class="btn btn-garis" data-tutup>Tutup</button>' });
    m.el.addEventListener('click', function (e) { var b = e.target.closest('[data-pulih]'); if (!b) return; sibuk(b, function () { return T('sertifikat.pulihkan', { id: b.getAttribute('data-pulih') }).then(function () { m.tutup(); Toast.sukses('Sertifikat dipulihkan.'); if (sesudah) sesudah(); }, tampilGalat); }); });
  }, tampilGalat);
}

/** Desain dipakai sertifikat yang sudah terbit: tetap memakai desain lama, atau ikut desain baru. */
function tanyaDesainTerbit(n) {
  return new Promise(function (ok) {
    var m = Modal.buka({ judul: n + ' sertifikat terbit memakai desain ini', isi: '<p>Sertifikat berikutnya memakai desain baru. Bagaimana dengan ' + n + ' sertifikat yang sudah terbit?</p>', saatTutup: function () { ok(null); },
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-garis" id="td-ikut">Ikut desain baru</button><button class="btn btn-emas" id="td-lama">Tetap desain lama</button>' });
    var pilih = function (v) { return function () { m.saatTutup = null; m.tutup(); ok(v); }; };
    $('#td-ikut', m.el).onclick = pilih('ikut'); $('#td-lama', m.el).onclick = pilih('lama');
  });
}

/* ---------- 2) Template surat keterangan ---------- */
var SURAT_BAWAAN = { judul: 'SURAT KETERANGAN', pembuka: 'Yang bertanda tangan di bawah ini:', pengantar: 'menerangkan dengan sebenarnya bahwa:', isi: '{keterangan_status}', penutup: 'Surat keterangan ini dibuat untuk {keperluan}. Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.' };
function templateSuratAktif() { try { return JSON.parse(App.set('TEMPLATE_SURAT') || 'null'); } catch (e) { return null; } }
function contohSurat(template) {
  var c = CONTOH_SERTIFIKAT, w = App.sekarang(), bl = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][Number(w.ymd.slice(5, 7)) - 1], th = w.ymd.slice(0, 4);
  return { nomor: (App.set('POLA_SURAT') || '{urut3}/SKET/{romawi}/{tahun}').replace(/\{urut(\d)?\}/g, function (m, n) { return ('000000001').slice(-(n || 1)); }).replace(/\{romawi\}/g, bl).replace(/\{bulan\}/g, w.ymd.slice(5, 7)).replace(/\{tahun\}/g, th).replace(/\{kode\}/g, 'BJP'),
    tanggal_surat: w.ymd, keperluan: 'melamar pekerjaan', qr: 'K.CONTOH.0', status: 'Lulus', template: template, siswa: { nama: c.nama, nik: '1271••••••••0001', tempat_lahir: c.tempat_lahir, tanggal_lahir: c.tanggal_lahir, jenis_kelamin: 'Laki-laki', alamat: 'Jl. Contoh No. 1, Kota Medan' },
    program: { nama: c.program, kejuruan: c.kejuruan, mulai: c.mulai, selesai: c.selesai, jp: c.jp, lokasi: c.lokasi, instruktur: c.instruktur }, penanda_tangan: null };
}
function lembarContohSurat(t) { return '<div class="surat-skala"><div class="lembar surat-contoh" data-h="297"><div class="lembar-isi">' + halamanSurat(contohSurat(t), null) + '</div></div></div>'; }
function skalakanSurat(w) {
  $$('.surat-skala', w).forEach(function (s) {
    var k = s.firstElementChild, atur = function () { if (!s.clientWidth) return; k.style.transform = ''; var z = Math.min(1, s.clientWidth / k.offsetWidth); k.style.transform = 'scale(' + z + ')'; s.style.height = Math.ceil(k.offsetHeight * z) + 'px'; };
    atur(); if (window.ResizeObserver && !s._ro) { s._ro = new ResizeObserver(atur); s._ro.observe(s); }
  });
}
function dialogTemplateSurat(sesudah) {
  var t = Object.assign({}, templateSuratAktif() || {}), boleh = Sesi.boleh('surat.terbit');
  var B = [['judul', 'Judul surat', 1], ['pembuka', 'Kalimat pembuka', 2], ['pengantar', 'Kalimat pengantar', 2], ['isi', 'Isi keterangan', 5], ['penutup', 'Penutup', 5]], T1 = ['{nama}', '{program}', '{kejuruan}', '{mulai}', '{selesai}', '{jp}', '{lokasi}', '{status}', '{keterangan_status}', '{keperluan}', '{perusahaan}', '{tempat_lahir}', '{tanggal_lahir}', '{alamat}'], fokus = null;
  var m = Modal.buka({ judul: 'Template & contoh surat keterangan', lebar: 'sangat-lebar', isi: '<div data-tanpa-kapital class="surat-studio"><div class="kolom jarak-12">' + (boleh ? '' : '<div class="pita-info kecil">Contoh saja. Mengubah template memerlukan izin menerbitkan surat.</div>') +
    B.map(function (b) { return '<div class="isian"><label for="ts2-' + b[0] + '">' + b[1] + '</label><textarea class="inp" rows="' + b[2] + '" id="ts2-' + b[0] + '" data-sb="' + b[0] + '"' + (boleh ? '' : ' disabled') + '>' + esc(t[b[0]] || SURAT_BAWAAN[b[0]]) + '</textarea></div>'; }).join('') +
    '<div><div class="redup kecil mb8">Sisipkan data di posisi kursor:</div><div class="baris bungkus" style="gap:6px">' + T1.map(function (x) { return '<button type="button" class="sisip" data-sb-token="' + x + '">' + x + '</button>'; }).join('') + '</div></div>' +
    '<p class="redup kecil" style="margin:0">{keterangan_status} = kalimat otomatis sesuai status peserta (terdaftar, sedang mengikuti, atau lulus). Surat yang sudah terbit tidak berubah.</p></div>' +
    '<div><div class="redup kecil mb8">Contoh dengan data contoh dan kop aplikasi ini</div><div id="ts2-pra"></div></div></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Tutup</button>' + (boleh ? '<button class="btn btn-hantu" id="ts2-reset">' + ik('rotate-ccw', 's16') + ' Kembalikan bawaan</button><button class="btn btn-emas" id="ts2-ok">' + ik('save', 's16') + ' Simpan template</button>' : '') });
  var baca = function () { var o = {}; $$('[data-sb]', m.el).forEach(function (x) { var k = x.getAttribute('data-sb'), v = x.value.trim(); if (v && v !== SURAT_BAWAAN[k]) o[k] = v; }); return o; };
  var gambar = function () { var w = $('#ts2-pra', m.el); w.innerHTML = lembarContohSurat(baca()); Berkas.pasang(w); skalakanSurat(w); };
  m.el.addEventListener('focusin', function (e) { if (e.target.hasAttribute('data-sb')) fokus = e.target; });
  m.el.addEventListener('input', debounce(gambar, 150));
  m.el.addEventListener('click', function (e) {
    var k = e.target.closest('[data-sb-token]'); if (!k || !boleh) return; var x = fokus || $('#ts2-isi', m.el), v = k.getAttribute('data-sb-token'), a = x.selectionStart, z = x.selectionEnd;
    x.value = x.value.slice(0, a) + v + x.value.slice(z); x.focus(); x.setSelectionRange(a + v.length, a + v.length); gambar();
  });
  if (boleh) {
    $('#ts2-reset', m.el).onclick = function () { $$('[data-sb]', m.el).forEach(function (x) { x.value = SURAT_BAWAAN[x.getAttribute('data-sb')]; }); gambar(); };
    $('#ts2-ok', m.el).onclick = function () { sibuk(this, function () { return T('surat.template', { data: baca() }).then(function (v) { App.setting.TEMPLATE_SURAT = v || ''; m.tutup(); Toast.sukses('Template surat keterangan tersimpan.'); if (sesudah) sesudah(); }, tampilGalat); }); };
  }
  gambar();
}
/* Menu Template Dokumen: kartu surat keterangan bawaan dengan contohnya */
(function () {
  var h = Hal.template; if (!h) return; var asli = h.render;
  h.render = function (ctx) {
    return Promise.resolve(asli.call(this, ctx)).then(function (x) {
      if (ctx.basi() || !Sesi.boleh('surat.terbit') || $('#tp-surat', ctx.el)) return x;
      var pasang = function () {
        var w = document.createElement('section'); w.className = 'kartu mt16'; w.id = 'tp-surat';
        w.innerHTML = '<div class="tp-surat-isi"><div class="tp-surat-mini">' + lembarContohSurat(templateSuratAktif()) + '</div><div><h3>Surat keterangan ' + esc(istilah('SISWA').toLowerCase()) + '</h3><p class="redup kecil">Template bawaan aplikasi. Kalimatnya bisa diubah dan contohnya langsung terlihat.</p><div class="baris bungkus" style="gap:8px"><button class="btn btn-emas kecil" id="tp-surat-ubah">' + ik('pencil', 's14') + ' Template & contoh</button><a class="btn btn-garis kecil" href="#/surat">Buat surat</a></div></div></div>';
        ctx.el.appendChild(w); Berkas.pasang(w); skalakanSurat(w);
        $('#tp-surat-ubah', w).onclick = function () { dialogTemplateSurat(function () { w.remove(); pasang(); }); };
      };
      pasang(); return x;
    });
  };
})();
