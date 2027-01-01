/* =====================================================================
   hal-v13.js — tambahan v1.3.0 (hanya penambahan; tampilan & data lama tidak diubah)
   - Menu Stempel tersendiri (Master Data → Stempel)
   - Export & Laporan, Unit kompetensi, Set logo, Pemeliharaan, Wizard, dll.
   ===================================================================== */

aksiBaca('stempel.list ekspor.data ekspor.format.list unit.list setlogo.list arsip.info');   // aksi baca baru: boleh digabung & diulang otomatis

/* ================= STEMPEL (Master Data) ================= */
function halStempel(isi, ctx) {
  var kelola = Sesi.boleh('stempel.kelola');
  isi.innerHTML = '<div class="sk" style="height:200px;border-radius:16px"></div>';
  Q('stempel.list', {}, { paksa: true }).then(function (d) {
    if (ctx.basi()) return;
    var daftar = d.stempel || [], lama = d.lama || [];
    isi.innerHTML = '<div class="baris antara mb16"><h3>Stempel</h3>' + (kelola ? '<button class="btn btn-emas kecil" id="stp-tambah">' + ik('plus') + ' Tambah stempel</button>' : '') + '</div>' +
      '<p class="redup kecil mb16">Stempel diunggah di sini, terpisah dari tanda tangan. Stempel <b>utama</b> otomatis dipakai di sertifikat, surat keterangan, invoice, dan kwitansi. Bila ada lebih dari satu stempel, pilihannya muncul di layar cetak.</p>' +
      (daftar.length ? '<div class="logo-grid">' + daftar.map(function (s) {
        return '<div class="logo-ubin"><div class="logo-gbr"><img alt="" data-berkas="' + esc(s.id_berkas) + '"></div><b class="potong">' + esc(s.nama) + '</b>' +
          '<div class="baris" style="gap:4px;flex-wrap:wrap">' + (s.utama ? '<span class="pl emas">Utama</span>' : '') + (s.aktif ? '' : '<span class="pl abu">Nonaktif</span>') + '</div>' +
          (s.keterangan ? '<span class="redup kecil potong">' + esc(s.keterangan) + '</span>' : '') +
          (kelola ? '<div class="baris" style="gap:6px;flex-wrap:wrap">' + (s.utama ? '' : '<button class="aksi-pil" data-stp-utama="' + s.id + '">Jadikan utama</button>') + '<button class="aksi-pil" data-stp-ubah="' + s.id + '">Ubah</button><button class="aksi-pil merah" data-stp-hapus="' + s.id + '">Hapus</button></div>' : '') + '</div>';
      }).join('') + '</div>' : kosong('stamp', 'Belum ada stempel', kelola ? 'Unggah stempel perusahaan (PNG latar transparan) agar bisa dibubuhkan di dokumen.' : 'Minta admin mengunggah stempel perusahaan.')) +
      (lama.length ? '<div class="kartu mt16" style="padding:14px 16px"><b class="kecil">Stempel dari versi sebelumnya</b><p class="redup kecil mt4">Stempel ini dulu diunggah bersama tanda tangan pejabat dan masih dipakai bila menu Stempel kosong. ' + (kelola ? 'Tekan <b>Pindahkan</b> agar dikelola di sini.' : '') + '</p><div class="logo-grid mt8">' +
        lama.map(function (s) { return '<div class="logo-ubin"><div class="logo-gbr"><img alt="" data-berkas="' + esc(s.id_berkas) + '"></div><span class="kecil potong">' + esc(s.nama) + '</span>' + (kelola ? '<button class="aksi-pil" data-stp-pindah="' + esc(s.id.replace(/^PTT:/, '')) + '" data-nama="' + esc(s.nama.replace(/^Stempel lama \(|\)$/g, '')) + '">Pindahkan</button>' : '') + '</div>'; }).join('') + '</div></div>' : '');
    Berkas.pasang(isi);
    var segarkanBoot = function () { if (Sesi.muatBoot) Sesi.muatBoot().catch(function () { }); };
    var form = function (v) {
      v = v || {};
      var m = Modal.buka({ judul: v.id ? 'Ubah stempel' : 'Tambah stempel', isi: '<div class="kolom jarak-16"><div class="isian"><label>Nama <span class="wajib">*</span></label><input class="inp" id="stp-nama" data-kapital value="' + esc(v.nama || '') + '" placeholder="Mis. Stempel Perusahaan"></div>' +
        '<div class="isian"><label>Keterangan</label><input class="inp" id="stp-ket" value="' + esc(v.keterangan || '') + '" placeholder="Opsional, mis. dipakai untuk sertifikat"></div>' +
        kotakUnggah('stp-gbr', 'Stempel', 'image/png,image/jpeg', v.id ? 'Ganti gambar (opsional)' : 'Gambar stempel (PNG transparan)', !v.id) + (v.id ? '<img alt="" data-berkas="' + esc(v.id_berkas) + '" style="max-height:72px;align-self:flex-start">' : '') +
        '<label class="cek"><input type="checkbox" id="stp-utama"' + (v.utama || !v.id ? ' checked' : '') + '> Jadikan stempel utama</label>' +
        (v.id ? '<label class="cek"><input type="checkbox" id="stp-aktif"' + (v.aktif !== false ? ' checked' : '') + '> Aktif</label>' : '') + '</div>',
        kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="stp-ok">Simpan</button>' });
      pasangUnggah(m.el); Berkas.pasang(m.el);
      $('#stp-ok', m.el).onclick = function () {
        var a = $('#stp-aktif', m.el), dt = { id: v.id, nama: $('#stp-nama', m.el).value.trim(), keterangan: $('#stp-ket', m.el).value.trim(), utama: $('#stp-utama', m.el).checked, aktif: a && !a.checked ? 'Tidak' : 'Ya', gambar: nilaiUnggah(m.el, 'stp-gbr') || undefined };
        if (!dt.nama) { Toast.galat('Isi nama stempel.'); return; }
        if (!v.id && !dt.gambar) { Toast.galat('Unggah gambar stempel.'); return; }
        sibuk(this, function () { return T('stempel.simpan', { data: dt }).then(function () { m.tutup(); Toast.sukses('Stempel tersimpan.'); segarkanBoot(); halStempel(isi, ctx); }, tampilGalat); });
      };
    };
    var cari = function (id) { return daftar.filter(function (s) { return s.id === id; })[0]; };
    var tb = $('#stp-tambah', isi); if (tb) tb.onclick = function () { form(); };
    isi.onclick = function (e) {
      var u = e.target.closest('[data-stp-ubah]'); if (u) { form(cari(u.getAttribute('data-stp-ubah'))); return; }
      var ut = e.target.closest('[data-stp-utama]'); if (ut) { var s = cari(ut.getAttribute('data-stp-utama')); sibuk(ut, function () { return T('stempel.simpan', { data: { id: s.id, nama: s.nama, keterangan: s.keterangan, utama: true, aktif: s.aktif ? 'Ya' : 'Tidak' } }).then(function () { Toast.sukses(s.nama + ' menjadi stempel utama.'); segarkanBoot(); halStempel(isi, ctx); }, tampilGalat); }); return; }
      var h = e.target.closest('[data-stp-hapus]'); if (h) { konfirmasi('Hapus stempel?', 'Dokumen yang sudah dicetak tidak berubah. Dokumen berikutnya memakai stempel utama yang lain.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('stempel.hapus', { id: h.getAttribute('data-stp-hapus') }).then(function () { Toast.sukses('Stempel dihapus.'); segarkanBoot(); halStempel(isi, ctx); }, tampilGalat); }); return; }
      var p = e.target.closest('[data-stp-pindah]'); if (p) {
        var idb = p.getAttribute('data-stp-pindah'), nm = p.getAttribute('data-nama');
        sibuk(p, function () {
          return T('stempel.simpan', { data: { nama: 'Stempel ' + nm, keterangan: 'Dipindahkan dari data penanda tangan', utama: !daftar.length, dari_ttd: idb } }).then(function () { Toast.sukses('Stempel dipindahkan ke menu Stempel.'); segarkanBoot(); halStempel(isi, ctx); }, tampilGalat);
        });
      }
    };
  }, function (er) { isi.innerHTML = kosong('cloud-off', 'Gagal memuat', esc(er.message)); });
}

/* ================= ZIP & WORD (.docx) di perangkat — tanpa pustaka luar ================= */
var Zip = (function () {
  var T = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function waktuDos() { var d = new Date(); return { t: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), d: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate() }; }
  return {
    /** files: [{ n: 'folder/nama.ext', d: string | Uint8Array }] → Blob (disimpan tanpa kompresi) */
    buat: function (files, mime) {
      var parts = [], central = [], off = 0, w = waktuDos(), enc = new TextEncoder();
      files.forEach(function (f) {
        var nama = enc.encode(f.n), d = typeof f.d === 'string' ? enc.encode(f.d) : f.d, c = crc(d), h = new DataView(new ArrayBuffer(30));
        h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, w.t, true); h.setUint16(12, w.d, true);
        h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nama.length, true);
        parts.push(new Uint8Array(h.buffer), nama, d);
        var ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
        ch.setUint16(12, w.t, true); ch.setUint16(14, w.d, true); ch.setUint32(16, c, true); ch.setUint32(20, d.length, true); ch.setUint32(24, d.length, true); ch.setUint16(28, nama.length, true); ch.setUint32(42, off, true);
        central.push(new Uint8Array(ch.buffer), nama); off += 30 + nama.length + d.length;
      });
      var cl = central.reduce(function (s, x) { return s + x.length; }, 0), e = new DataView(new ArrayBuffer(22));
      e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cl, true); e.setUint32(16, off, true);
      return new Blob(parts.concat(central, [new Uint8Array(e.buffer)]), { type: mime || 'application/zip' });
    }
  };
})();
function dataUrlKeBytes(u) { var m = String(u || '').match(/^data:([^;]+);base64,(.*)$/); if (!m) return null; var b = atob(m[2]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return { mime: m[1], bytes: a }; }
function namaBerkasAman(s) { return String(s || 'berkas').replace(/[\\\/:*?"<>|#&'%]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'berkas'; }

var Docx = (function () {
  function x(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
  function run(t, o) {
    o = o || {};
    var pr = (o.b ? '<w:b/>' : '') + (o.i ? '<w:i/>' : '') + (o.warna ? '<w:color w:val="' + o.warna.replace('#', '') + '"/>' : '') + '<w:sz w:val="' + Math.round((o.pt || 10.5) * 2) + '"/>' + (o.huruf ? '<w:rFonts w:ascii="' + x(o.huruf) + '" w:hAnsi="' + x(o.huruf) + '"/>' : '');
    return String(t == null ? '' : t).split('\n').map(function (baris, i) { return (i ? '<w:r><w:br/></w:r>' : '') + '<w:r><w:rPr>' + pr + '</w:rPr><w:t xml:space="preserve">' + x(baris) + '</w:t></w:r>'; }).join('');
  }
  return {
    x: x, run: run,
    /** paragraf: o { b, i, pt, warna, rata:'center'|'right'|'both', spasiSetelah (twip), garisBawah } */
    p: function (t, o) {
      o = o || {};
      return '<w:p><w:pPr>' + (o.garisBawah ? '<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="1" w:color="' + (o.garisBawah === true ? '1F2937' : o.garisBawah.replace('#', '')) + '"/></w:pBdr>' : '') +
        '<w:spacing w:before="' + (o.spasiSebelum || 0) + '" w:after="' + (o.spasiSetelah == null ? 80 : o.spasiSetelah) + '"/>' + (o.rata ? '<w:jc w:val="' + o.rata + '"/>' : '') + '</w:pPr>' + (o.runs || run(t, o)) + '</w:p>';
    },
    /** tabel: kolom[label], baris[[nilai]] — kepala berulang di tiap halaman */
    tabel: function (kolom, baris, o) {
      o = o || {};
      var bt = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (s) { return '<w:' + s + ' w:val="single" w:sz="4" w:space="0" w:color="9CA3AF"/>'; }).join('') + '</w:tblBorders>';
      var sel = function (t, kepala) { return '<w:tc><w:tcPr>' + (kepala ? '<w:shd w:val="clear" w:color="auto" w:fill="E8ECF4"/>' : '') + '</w:tcPr><w:p><w:pPr><w:spacing w:before="20" w:after="20"/></w:pPr>' + run(t, { b: kepala, pt: o.pt || 9 }) + '</w:p></w:tc>'; };
      return '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>' + bt + '<w:tblCellMar><w:left w:w="70" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
        '<w:tr><w:trPr><w:tblHeader/></w:trPr>' + kolom.map(function (k) { return sel(k, true); }).join('') + '</w:tr>' +
        baris.map(function (r) { return '<w:tr><w:trPr><w:cantSplit/></w:trPr>' + r.map(function (v) { return sel(v); }).join('') + '</w:tr>'; }).join('') + '</w:tbl>';
    },
    /** gambar sebaris: id relasi dari buat(); lebar & tinggi dalam cm */
    gambar: function (rid, wCm, hCm, n) {
      var cx = Math.round(wCm * 360000), cy = Math.round(hCm * 360000);
      return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + (n || 1) + '" name="Gambar ' + (n || 1) + '"/>' +
        '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
        '<pic:nvPicPr><pic:cNvPr id="' + (n || 1) + '" name="g' + (n || 1) + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="' + rid + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
        '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
    },
    /** buat({ isi: xml badan, lanskap, gambar: [{ rid, dataUrl }], marginCm }) → Blob .docx */
    buat: function (o) {
      var m = Math.round((o.marginCm || 1.5) * 567), pg = o.lanskap ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>' : '<w:pgSz w:w="11906" w:h="16838"/>';
      var media = (o.gambar || []).map(function (g, i) { var b = dataUrlKeBytes(g.dataUrl); if (!b) return null; var ext = /png/.test(b.mime) ? 'png' : 'jpeg'; return { rid: g.rid, n: 'media/g' + (i + 1) + '.' + ext, ext: ext, bytes: b.bytes }; }).filter(Boolean);
      var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>' +
        o.isi + '<w:sectPr>' + pg + '<w:pgMar w:top="' + m + '" w:right="' + m + '" w:bottom="' + m + '" w:left="' + m + '" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr></w:body></w:document>';
      var files = [
        { n: '[Content_Types].xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
        { n: '_rels/.rels', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
        { n: 'word/_rels/document.xml.rels', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' + media.map(function (g) { return '<Relationship Id="' + g.rid + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="' + g.n + '"/>'; }).join('') + '</Relationships>' },
        { n: 'word/styles.xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="' + x(o.huruf || 'Calibri') + '" w:hAnsi="' + x(o.huruf || 'Calibri') + '" w:cs="Calibri"/><w:sz w:val="21"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>' },
        { n: 'word/document.xml', d: doc }
      ].concat(media.map(function (g) { return { n: 'word/' + g.n, d: g.bytes }; }));
      return Zip.buat(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    }
  };
})();

/* ================= EXPORT & LAPORAN ================= */
var KOLOM_TGL_EKSPOR = { tanggal_lahir: 1, mulai: 1, selesai: 1, tanggal_daftar: 1, uji_tanggal: 1, ojt_mulai: 1, ojt_selesai: 1, penempatan_mulai: 1, sertifikat_tanggal: 1 };
var KOLOM_ANGKA_EKSPOR = { umur: 1, jp: 1 };
/** [kunci, label] — filter pilihan (opsi diambil dari data); program memakai id */
var SARING_EKSPOR = [['program', 'Program'], ['kejuruan', 'Kejuruan'], ['tahun', 'Tahun'], ['status', 'Status'], ['jenis_kelamin', 'Jenis kelamin'], ['agama', 'Agama'], ['pendidikan', 'Pendidikan'],
  ['provinsi', 'Provinsi'], ['kab_kota', 'Kabupaten/Kota'], ['pemilik', 'Pemilik program'], ['instruktur', 'Instruktur'], ['jenis', 'Jenis pelatihan'], ['metode', 'Metode'], ['paket', 'Paket'],
  ['uji_kompetensi', 'Uji kompetensi'], ['uji_hasil', 'Hasil uji'], ['ojt', 'OJT'], ['penempatan', 'Penempatan'], ['penempatan_negara', 'Negara penempatan'], ['bpjs_jkk_jkm', 'BPJS JKK & JKM'],
  ['punya_siapkerja', 'Akun SIAPkerja'], ['disabilitas', 'Disabilitas'], ['ada_sertifikat', 'Sertifikat']];
var RENTANG_EKSPOR = [['umur', 'Umur', 'angka'], ['mulai', 'Tanggal mulai pelatihan', 'tgl'], ['tanggal_daftar', 'Tanggal daftar', 'tgl']];
var KOLOM_EKSPOR_AWAL = ['nama', 'nik', 'jenis_kelamin', 'tempat_lahir', 'tanggal_lahir', 'pendidikan', 'alamat_ktp', 'no_hp', 'program', 'kejuruan', 'status'];
var REKAP_EKSPOR = ['program', 'kejuruan', 'tahun', 'status', 'jenis_kelamin', 'agama', 'pendidikan', 'provinsi', 'kab_kota', 'pemilik', 'instruktur', 'jenis', 'metode', 'paket', 'uji_hasil', 'ojt', 'penempatan', 'penempatan_negara', 'kelompok_umur'];
/** 20 template laporan siap pakai */
var TEMPLATE_LAPORAN = [
  { id: 't1', nama: 'Nominatif peserta lengkap', judul: 'DAFTAR NOMINATIF PESERTA PELATIHAN', kolom: ['nama', 'nik', 'jenis_kelamin', 'tempat_lahir', 'tanggal_lahir', 'umur', 'pendidikan', 'alamat_ktp', 'no_hp', 'email', 'program', 'kejuruan'] },
  { id: 't2', nama: 'Kontak peserta', judul: 'DAFTAR KONTAK PESERTA', kolom: ['nama', 'no_hp', 'email', 'kab_kota', 'program'] },
  { id: 't3', nama: 'Peserta lulus', judul: 'DAFTAR PESERTA LULUS', kolom: ['nama', 'nik', 'jenis_kelamin', 'program', 'kejuruan', 'selesai', 'sertifikat_nomor'], filter: { status: 'Lulus' } },
  { id: 't4', nama: 'Peserta mengundurkan diri', judul: 'DAFTAR PESERTA MENGUNDURKAN DIRI', kolom: ['nama', 'no_hp', 'program', 'kejuruan', 'tanggal_daftar', 'status'], filter: { status: 'Mengundurkan diri' } },
  { id: 't5', nama: 'Hasil uji kompetensi', judul: 'HASIL UJI KOMPETENSI', kolom: ['nama', 'nik', 'program', 'uji_skema', 'uji_tanggal', 'uji_hasil'], filter: { uji_kompetensi: 'Ya' } },
  { id: 't6', nama: 'Peserta OJT', judul: 'DAFTAR PESERTA ON THE JOB TRAINING', kolom: ['nama', 'program', 'ojt_tempat', 'ojt_mulai', 'ojt_selesai'], filter: { ojt: 'Ya' } },
  { id: 't7', nama: 'Penempatan kerja', judul: 'DAFTAR PENEMPATAN KERJA', kolom: ['nama', 'program', 'penempatan_perusahaan', 'penempatan_tempat', 'penempatan_jabatan', 'penempatan_mulai', 'penempatan_negara'], filter: { penempatan: 'Ya' } },
  { id: 't8', nama: 'Sertifikat terbit', judul: 'DAFTAR SERTIFIKAT TERBIT', kolom: ['nama', 'program', 'kejuruan', 'jp', 'sertifikat_nomor', 'sertifikat_tanggal'], filter: { ada_sertifikat: 'Sudah' } },
  { id: 't9', nama: 'Data BPJS JKK & JKM', judul: 'DATA KEPESERTAAN BPJS JKK & JKM', kolom: ['nama', 'nik', 'tanggal_lahir', 'program', 'mulai', 'selesai', 'bpjs_jkk_jkm'] },
  { id: 't10', nama: 'Data SIAPkerja', judul: 'DATA AKUN SIAPKERJA PESERTA', kolom: ['nama', 'nik', 'no_hp', 'punya_siapkerja', 'email_siapkerja', 'program'] },
  { id: 't11', nama: 'Peserta disabilitas', judul: 'DAFTAR PESERTA PENYANDANG DISABILITAS', kolom: ['nama', 'jenis_kelamin', 'umur', 'jenis_disabilitas', 'program'], filter: { disabilitas: 'Ya' }, sensitif: true },
  { id: 't12', nama: 'Rekap per program', judul: 'REKAPITULASI PESERTA PER PROGRAM', kelompok: 'program' },
  { id: 't13', nama: 'Rekap per kejuruan', judul: 'REKAPITULASI PESERTA PER KEJURUAN', kelompok: 'kejuruan' },
  { id: 't14', nama: 'Rekap per jenis kelamin', judul: 'REKAPITULASI PESERTA MENURUT JENIS KELAMIN', kelompok: 'jenis_kelamin' },
  { id: 't15', nama: 'Rekap per pendidikan', judul: 'REKAPITULASI PESERTA MENURUT PENDIDIKAN', kelompok: 'pendidikan' },
  { id: 't16', nama: 'Rekap per kelompok umur', judul: 'REKAPITULASI PESERTA MENURUT KELOMPOK UMUR', kelompok: 'kelompok_umur' },
  { id: 't17', nama: 'Rekap per provinsi', judul: 'REKAPITULASI PESERTA PER PROVINSI', kelompok: 'provinsi' },
  { id: 't18', nama: 'Rekap per kabupaten/kota', judul: 'REKAPITULASI PESERTA PER KABUPATEN/KOTA', kelompok: 'kab_kota' },
  { id: 't19', nama: 'Rekap per pemilik program', judul: 'REKAPITULASI PESERTA PER PEMILIK PROGRAM', kelompok: 'pemilik' },
  { id: 't20', nama: 'Rekap per tahun', judul: 'REKAPITULASI PESERTA PER TAHUN', kelompok: 'tahun' }
];
function tglTeks(v) { var d = keTgl(v); if (!d) return v == null ? '' : String(v); return App.set('FORMAT_TANGGAL') === 'angka' ? ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear() : d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); }
function nilaiEkspor(r, k) { var v = r[k]; if (KOLOM_TGL_EKSPOR[k]) return tglTeks(v); if (KOLOM_ANGKA_EKSPOR[k] && v !== '' && v != null && isFinite(v)) return Number(v); return v == null ? '' : v; }
function kelompokUmur(u) { u = Number(u); if (!u && u !== 0) return 'Tidak diketahui'; return u < 18 ? '< 18 tahun' : u <= 24 ? '18–24 tahun' : u <= 34 ? '25–34 tahun' : u <= 44 ? '35–44 tahun' : u <= 54 ? '45–54 tahun' : '55 tahun ke atas'; }

Router.daftar('ekspor', {
  judul: 'Export & Laporan', sub: 'Pelatihan / Export & Laporan', izin: 'ekspor.lihat',
  muat: function () { return [['ekspor.data', {}], ['ekspor.format.list', {}]]; },
  render: function (ctx) {
    var st = ctx.st;
    if (!st.f) { st.f = {}; st.kolom = KOLOM_EKSPOR_AWAL.slice(); st.kelompok = ''; st.judul = 'DATA PESERTA PELATIHAN'; st.pola = ''; st.hal = 1; st.nik = false; st.sumber = ''; }
    return Promise.all([Q('ekspor.data', st.nik ? { nik_penuh: true } : {}), Q('ekspor.format.list', {})]).then(function (h) {
      if (ctx.basi()) return;
      var d = h[0], formatSimpan = h[1] || [], semua = d.baris.map(function (r) { r.ada_sertifikat = r.sertifikat_nomor ? 'Sudah' : 'Belum'; r.kelompok_umur = kelompokUmur(r.umur); return r; });
      var KOL = {}; d.kolom.forEach(function (k) { KOL[k.k] = k; });
      st.kolom = st.kolom.filter(function (k) { return KOL[k]; }); if (!st.pola) st.pola = d.pola;
      var labelKey = function (k) { return k === 'kelompok_umur' ? 'Kelompok umur' : k === 'tahun' ? 'Tahun' : k === 'ada_sertifikat' ? 'Sertifikat' : (KOL[k] || {}).label || k; };
      var saringAda = SARING_EKSPOR.filter(function (s) { return s[0] === 'ada_sertifikat' || s[0] === 'tahun' || KOL[s[0]]; });
      var opsiDari = function (k) {
        if (k === 'program') { var m = {}; semua.forEach(function (r) { m[r.id_program] = r.program; }); return Object.keys(m).map(function (id) { return [id, m[id]]; }).sort(function (a, b) { return String(a[1]).localeCompare(String(b[1])); }); }
        var u = {}; semua.forEach(function (r) { var v = r[k]; if (v !== '' && v != null) u[v] = 1; }); return Object.keys(u).sort().map(function (v) { return [v, v]; });
      };
      var saring = function () {
        var f = st.f, q = String(f.q || '').toLowerCase().trim();
        return semua.filter(function (r) {
          if (q && [r.nama, r.no_hp, r.email, r.nik].join(' ').toLowerCase().indexOf(q) < 0) return false;
          for (var i = 0; i < saringAda.length; i++) { var k = saringAda[i][0], v = f[k]; if (!v) continue; if (k === 'program' ? r.id_program !== v : String(r[k]) !== v) return false; }
          for (var j = 0; j < RENTANG_EKSPOR.length; j++) {
            var rk = RENTANG_EKSPOR[j], dari = f[rk[0] + '_dari'], smp = f[rk[0] + '_sampai'], nv = r[rk[0]];
            if (!dari && !smp) continue;
            if (rk[2] === 'angka') { nv = Number(nv); if (dari && !(nv >= Number(dari))) return false; if (smp && !(nv <= Number(smp))) return false; }
            else { nv = String(nv || '').slice(0, 10); if (dari && !(nv >= dari)) return false; if (smp && !(nv && nv <= smp)) return false; }
          }
          return true;
        });
      };
      var jmlFilter = function () { return Object.keys(st.f).filter(function (k) { return k !== 'q' && st.f[k]; }).length; };
      var namaBerkas = function (rows) {
        var satu = function (k) { var u = {}; rows.forEach(function (r) { u[r[k]] = 1; }); var x = Object.keys(u); return x.length === 1 ? x[0] : ''; };
        var isi = { program: satu('program') || 'Semua Program', kejuruan: satu('kejuruan') || 'Semua Kejuruan', jp: satu('jp') || '', jumlah: rows.length, judul: st.judul, tanggal: hariIni(), tahun: satu('tahun') || hariIni().slice(0, 4) };
        return namaBerkasAman(String(st.pola || d.pola).replace(/\{(\w+)\}/g, function (m, k) { return isi[k] != null ? isi[k] : ''; }).replace(/(^|-)JP(?=-|$)/g, '$1').replace(/-+/g, '-').replace(/^-|-$/g, '')) + (st.kelompok ? '-rekap' : '');
      };
      var rekap = function (rows) {
        var g = {}, urut = [];
        rows.forEach(function (r) {
          var k = st.kelompok === 'program' ? r.program : r[st.kelompok]; k = k === '' || k == null ? '(kosong)' : String(k);
          if (!g[k]) { g[k] = { n: 0, l: 0, p: 0, lulus: 0 }; urut.push(k); }
          g[k].n++; if (r.jenis_kelamin === 'Laki-laki') g[k].l++; if (r.jenis_kelamin === 'Perempuan') g[k].p++; if (r.status === 'Lulus') g[k].lulus++;
        });
        urut.sort(function (a, b) { return g[b].n - g[a].n || a.localeCompare(b); });
        var tot = { n: rows.length, l: 0, p: 0, lulus: 0 }; urut.forEach(function (k) { tot.l += g[k].l; tot.p += g[k].p; tot.lulus += g[k].lulus; });
        return { kolom: [labelKey(st.kelompok), 'Jumlah', 'Laki-laki', 'Perempuan', 'Lulus'], baris: urut.map(function (k) { return [k, g[k].n, g[k].l, g[k].p, g[k].lulus]; }), total: ['JUMLAH', tot.n, tot.l, tot.p, tot.lulus] };
      };
      var tabelKeluar = function () {
        var rows = saring();
        if (st.kelompok) { var rk = rekap(rows); return { kolom: ['No'].concat(rk.kolom), baris: rk.baris.map(function (r, i) { return [i + 1].concat(r); }).concat([[''].concat(rk.total)]), jumlah: rows.length, rows: rows }; }
        return { kolom: ['No'].concat(st.kolom.map(labelKey)), baris: rows.map(function (r, i) { return [i + 1].concat(st.kolom.map(function (k) { return nilaiEkspor(r, k); })); }), jumlah: rows.length, rows: rows };
      };
      var subJudul = function (rows) {
        var b = []; if (st.f.program) b.push('Program: ' + ((rows[0] || {}).program || ''));
        saringAda.forEach(function (s) { if (s[0] !== 'program' && st.f[s[0]]) b.push(s[1] + ': ' + st.f[s[0]]); });
        RENTANG_EKSPOR.forEach(function (rk) { var a = st.f[rk[0] + '_dari'], z = st.f[rk[0] + '_sampai']; if (a || z) b.push(rk[1] + ': ' + (rk[2] === 'tgl' ? (a ? tglTeks(a) : '…') + ' s.d. ' + (z ? tglTeks(z) : '…') : (a || '…') + '–' + (z || '…'))); });
        return b.join(' · ');
      };

      var gambar = function () {
        var rows = saring(), nf = jmlFilter();
        ctx.el.innerHTML = '<div class="kartu tipis"><form class="saring" id="ex-saring"><input class="inp" name="q" placeholder="Cari nama, NIK tersamar, no. HP, atau email" value="' + esc(st.f.q || '') + '">' +
          ['program', 'tahun', 'status'].map(function (k) { return '<select class="inp" name="' + k + '"' + (k === 'tahun' ? ' style="flex:0 1 120px"' : '') + '><option value="">' + (k === 'program' ? 'Semua program' : k === 'tahun' ? 'Tahun' : 'Semua status') + '</option>' + opsiDari(k).map(function (o) { return '<option value="' + esc(o[0]) + '"' + (st.f[k] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }).join('') +
          '<button class="cari-bulat tooltip" data-tip="Cari" aria-label="Cari">' + ik('search') + '</button><button type="button" class="tautan-kecil" id="ex-lanjut">Filter lanjutan' + (nf ? ' (' + nf + ')' : '') + '</button>' + (nf || st.f.q ? '<button type="button" class="tautan-kecil" id="ex-reset">Hapus filter</button>' : '') + '</form>' +
          '<div class="grid mt16' + (st.lanjut ? '' : ' sembunyi') + '" id="ex-lanjut-isi" style="grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px">' +
          saringAda.filter(function (s) { return ['program', 'tahun', 'status'].indexOf(s[0]) < 0; }).map(function (s) { return '<label class="kecil kolom" style="gap:4px"><span class="redup">' + esc(s[1]) + '</span><select class="inp kecil" name="' + s[0] + '" form="ex-saring"><option value="">Semua</option>' + opsiDari(s[0]).map(function (o) { return '<option value="' + esc(o[0]) + '"' + (st.f[s[0]] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }).join('') +
          RENTANG_EKSPOR.map(function (rk) { var t = rk[2] === 'tgl' ? 'date' : 'number'; return '<label class="kecil kolom" style="gap:4px"><span class="redup">' + esc(rk[1]) + '</span><span class="baris" style="gap:6px"><input class="inp kecil" type="' + t + '" name="' + rk[0] + '_dari" form="ex-saring" value="' + esc(st.f[rk[0] + '_dari'] || '') + '" aria-label="' + esc(rk[1]) + ' dari"' + (t === 'number' ? ' min="0" placeholder="dari"' : '') + '><span class="redup">–</span><input class="inp kecil" type="' + t + '" name="' + rk[0] + '_sampai" form="ex-saring" value="' + esc(st.f[rk[0] + '_sampai'] || '') + '" aria-label="' + esc(rk[1]) + ' sampai"' + (t === 'number' ? ' min="0" placeholder="sampai"' : '') + '></span></label>'; }).join('') + '</div></div>' +

          '<div class="grid mt16 tata-dash" style="grid-template-columns:minmax(0,1fr) 320px;align-items:start">' +
          '<div class="kolom jarak-16" style="min-width:0"><div class="judul-hal"><h2>' + esc(st.kelompok ? 'Rekap per ' + labelKey(st.kelompok).toLowerCase() : 'Daftar peserta') + '</h2><span class="hitung">' + fAngka(rows.length) + ' peserta</span><div class="kanan-aksi">' +
          '<button class="btn btn-garis kecil" id="ex-xlsx">' + ik('file-spreadsheet') + ' Excel</button><button class="btn btn-garis kecil" id="ex-docx">' + ik('file-text') + ' Word</button><button class="btn btn-emas kecil" id="ex-pdf">' + ik('printer') + ' PDF / Cetak</button></div></div>' +
          '<div id="ex-tabel"></div></div>' +

          '<div class="kolom jarak-16"><div class="kartu"><b>Template & format</b><select class="inp mt8" id="ex-format"><option value="">— Pilih template laporan —</option><optgroup label="Template laporan (' + TEMPLATE_LAPORAN.length + ')">' +
          TEMPLATE_LAPORAN.filter(function (t) { return !t.sensitif || KOL.disabilitas; }).map(function (t) { return '<option value="' + t.id + '"' + (st.sumber === t.id ? ' selected' : '') + '>' + esc(t.nama) + '</option>'; }).join('') + '</optgroup>' +
          (formatSimpan.length ? '<optgroup label="Format tersimpan">' + formatSimpan.map(function (f) { return '<option value="' + esc(f.id) + '"' + (st.sumber === f.id ? ' selected' : '') + '>' + esc(f.nama) + (f.bersama ? ' (bersama)' : '') + '</option>'; }).join('') + '</optgroup>' : '') + '</select>' +
          '<div class="baris mt8" style="gap:6px;flex-wrap:wrap"><button class="btn btn-garis kecil" id="ex-simpan">' + ik('save') + ' Simpan format</button>' + (formatSimpan.some(function (f) { return f.id === st.sumber && (f.milik || Sesi.boleh('ekspor.format')); }) ? '<button class="btn btn-hantu kecil" id="ex-hapus-format">' + ik('trash-2') + ' Hapus format</button>' : '') + '</div></div>' +
          '<div class="kartu"><div class="isian"><label for="ex-judul">Judul laporan</label><input class="inp" id="ex-judul" value="' + esc(st.judul) + '"></div>' +
          '<div class="isian mt8"><label for="ex-kelompok">Tampilkan sebagai</label><select class="inp" id="ex-kelompok"><option value="">Daftar per peserta</option>' + REKAP_EKSPOR.filter(function (k) { return k === 'kelompok_umur' || k === 'tahun' || KOL[k]; }).map(function (k) { return '<option value="' + k + '"' + (st.kelompok === k ? ' selected' : '') + '>Rekap per ' + esc(labelKey(k).toLowerCase()) + '</option>'; }).join('') + '</select></div>' +
          (st.kelompok ? '' : '<div class="mt8"><div class="baris antara"><b class="kecil">Kolom (' + st.kolom.length + ')</b><button class="tautan-kecil" id="ex-kolom">Atur kolom</button></div><div class="redup kecil mt4">' + st.kolom.map(labelKey).map(esc).join(', ') + '</div></div>') +
          '<div class="isian mt8"><label for="ex-pola">Pola nama berkas</label><input class="inp" id="ex-pola" value="' + esc(st.pola) + '"><span class="redup kecil">Isian: {program} {kejuruan} {jp} {jumlah} {judul} {tanggal} {tahun}</span><span class="kecil mt4" style="word-break:break-all">' + ik('file', 's16') + ' <b id="ex-nama">' + esc(namaBerkas(rows)) + '</b></span></div>' +
          (KOL.nik && Sesi.boleh('siswa.nik_penuh') ? '<label class="cek kecil mt8"><input type="checkbox" id="ex-nik"' + (st.nik ? ' checked' : '') + '> Tampilkan NIK lengkap (tercatat di Audit Log)</label>' : '') + '</div></div></div>';
        gambarTabel();
      };
      var gambarTabel = function () {
        var t = tabelKeluar(), w = $('#ex-tabel', ctx.el); if (!w) return;
        var kolom = t.kolom.slice(1).map(function (l, i) { return { k: 'c' + i, label: l, angka: st.kelompok ? i > 0 : KOLOM_ANGKA_EKSPOR[st.kolom[i]] }; });
        var baris = t.baris.map(function (r, i) { var o = { id: i }; r.slice(1).forEach(function (v, j) { o['c' + j] = v; }); return o; });
        w.innerHTML = tabel({ baris: baris, kolom: kolom, per: 25, hal: st.hal, satuan: st.kelompok ? 'baris' : 'peserta', kosong: kosong('filter', 'Tidak ada data', 'Ubah filter untuk melihat data.') });
      };
      gambar();

      var ekspor = function (jenis) {
        var t = tabelKeluar(), rows = t.rows; if (!t.jumlah) { Toast.galat('Tidak ada data untuk diekspor.'); return; }
        var nama = namaBerkas(rows), sub = subJudul(rows), lanskap = t.kolom.length > 7;
        T('ekspor.catat', { jenis: jenis, judul: st.judul, jumlah: t.jumlah, nik_penuh: st.nik }, { diam: true }).catch(function () { });
        if (jenis === 'xlsx') { Xlsx.unduh(nama, st.judul, t.kolom, t.baris, { langsung: true, atas: [st.judul].concat(sub ? [sub] : []) }); return; }
        if (jenis === 'docx') {
          var isi = Docx.p(App.set('NAMA_PERUSAHAAN'), { b: true, pt: 12, rata: 'center', spasiSetelah: 0 }) + Docx.p([App.set('ALAMAT'), App.set('TELEPON')].filter(String).join(' · '), { pt: 9, rata: 'center', garisBawah: true, spasiSetelah: 200 }) +
            Docx.p(st.judul, { b: true, pt: 13, rata: 'center', spasiSetelah: 40 }) + (sub ? Docx.p(sub, { pt: 9.5, rata: 'center', spasiSetelah: 160 }) : '') + Docx.tabel(t.kolom, t.baris.map(function (r) { return r.map(function (v) { return v == null ? '' : String(v); }); }), { pt: lanskap ? 8.5 : 9.5 }) +
            Docx.p('Dicetak ' + tglTeks(hariIni()) + ' · ' + t.jumlah + ' peserta', { pt: 8, warna: '#6B7280', spasiSebelum: 120 });
          unduhBlob(Docx.buat({ isi: isi, lanskap: lanskap, marginCm: 1.27 }), nama + '.docx'); return;
        }
        Cetak.buka({ judul: st.judul, opsi: { orientasi: lanskap ? 'landscape' : 'portrait' }, xlsx: function () { ekspor('xlsx'); }, halaman: function (o) {
          var land = o.orientasi === 'landscape', per1 = land ? 16 : 24, perN = land ? 22 : 32, blok = [], b = t.baris.slice();
          blok.push(b.splice(0, per1)); while (b.length) blok.push(b.splice(0, perN));
          var ukuran = t.kolom.length > 10 ? '7.5pt' : t.kolom.length > 7 ? '8.5pt' : '9.5pt';
          return blok.map(function (bk, i) {
            return (i === 0 ? kopSurat('', 'laporan') + judulDok(st.judul, esc(sub)) : '<div class="redup" style="font-size:8pt;margin-bottom:4pt">' + esc(st.judul) + ' (lanjutan)</div>') +
              '<table style="font-size:' + ukuran + '"><thead><tr>' + t.kolom.map(function (k, j) { return '<th' + (j === 0 ? ' style="width:.9cm"' : '') + '>' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
              bk.map(function (r) { return '<tr' + (r[0] === '' ? ' style="font-weight:700"' : '') + '>' + r.map(function (v, j) { return '<td' + (j === 0 || typeof v === 'number' ? ' class="c"' : '') + '>' + esc(v == null || v === '' ? (j === 0 ? '' : '–') : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
              (i === blok.length - 1 ? '<div style="font-size:8pt;color:#6B7280;margin-top:6pt">Dicetak ' + esc(tglTeks(hariIni())) + ' · ' + t.jumlah + ' peserta</div>' : '');
          });
        } });
      };
      var terapkan = function (id) {
        st.sumber = id; var tp = TEMPLATE_LAPORAN.filter(function (x) { return x.id === id; })[0], fs = formatSimpan.filter(function (x) { return x.id === id; })[0], src = tp || fs; if (!src) { gambar(); return; }
        st.f = Object.assign({}, src.filter || {}); st.judul = src.judul || st.judul; st.kelompok = src.kelompok || '';
        if (src.kolom && src.kolom.length) st.kolom = src.kolom.filter(function (k) { return KOL[k]; });
        if (fs && fs.pola_berkas) st.pola = fs.pola_berkas; st.hal = 1; gambar();
      };
      var aturKolom = function () {
        var pilih = st.kolom.slice(), grup = {}; d.kolom.forEach(function (k) { (grup[k.grup] = grup[k.grup] || []).push(k); });
        var m = Modal.buka({ judul: 'Atur kolom', lebar: 'lebar', isi: '<div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start"><div id="ak-semua" style="max-height:min(60vh,520px);overflow:auto"></div><div><b class="kecil">Urutan kolom</b><p class="redup kecil">Geser dengan tombol ↑ ↓.</p><ol id="ak-urut" class="kolom" style="gap:6px;padding:0;list-style:none;max-height:min(52vh,460px);overflow:auto"></ol></div></div>',
          kaki: '<button class="btn btn-hantu" id="ak-awal">Kembalikan bawaan</button><span class="tumbuh"></span><button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="ak-ok">Pakai</button>' });
        var gbr = function () {
          $('#ak-semua', m.el).innerHTML = Object.keys(grup).map(function (g) { return '<div class="mb16"><b class="kecil">' + esc(g) + '</b><div class="kolom mt4" style="gap:4px">' + grup[g].map(function (k) { return '<label class="cek kecil"><input type="checkbox" data-ak="' + k.k + '"' + (pilih.indexOf(k.k) > -1 ? ' checked' : '') + '> ' + esc(k.label) + '</label>'; }).join('') + '</div></div>'; }).join('');
          $('#ak-urut', m.el).innerHTML = pilih.map(function (k, i) { return '<li class="baris" style="gap:6px;border:1px solid var(--c-garis);border-radius:10px;padding:4px 8px"><span class="redup kecil" style="width:22px">' + (i + 1) + '</span><span class="tumbuh kecil potong">' + esc(labelKey(k)) + '</span><button class="btn btn-hantu ikon kecil" data-naik="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naikkan">↑</button><button class="btn btn-hantu ikon kecil" data-turun="' + i + '"' + (i < pilih.length - 1 ? '' : ' disabled') + ' aria-label="Turunkan">↓</button><button class="btn btn-hantu ikon kecil" data-buang="' + i + '" aria-label="Buang">✕</button></li>'; }).join('') || '<li class="redup kecil">Belum ada kolom dipilih.</li>';
        };
        gbr();
        m.el.addEventListener('change', function (e) { var k = e.target.getAttribute('data-ak'); if (!k) return; if (e.target.checked) { if (pilih.indexOf(k) < 0) pilih.push(k); } else pilih = pilih.filter(function (x) { return x !== k; }); gbr(); });
        m.el.addEventListener('click', function (e) {
          var b = e.target.closest('[data-naik],[data-turun],[data-buang]'); if (!b) return;
          var i = +(b.getAttribute('data-naik') || b.getAttribute('data-turun') || b.getAttribute('data-buang'));
          if (b.hasAttribute('data-naik')) pilih.splice(i - 1, 0, pilih.splice(i, 1)[0]); else if (b.hasAttribute('data-turun')) pilih.splice(i + 1, 0, pilih.splice(i, 1)[0]); else pilih.splice(i, 1);
          gbr();
        });
        $('#ak-awal', m.el).onclick = function () { pilih = KOLOM_EKSPOR_AWAL.filter(function (k) { return KOL[k]; }); gbr(); };
        $('#ak-ok', m.el).onclick = function () { if (!pilih.length) { Toast.galat('Pilih minimal satu kolom.'); return; } st.kolom = pilih; m.tutup(); gambar(); };
      };
      var simpanFormat = function () {
        var lama = formatSimpan.filter(function (f) { return f.id === st.sumber && (f.milik || Sesi.boleh('ekspor.format')); })[0];
        var m = Modal.buka({ judul: 'Simpan format export', isi: '<div class="kolom jarak-16"><div class="isian"><label>Nama format <span class="wajib">*</span></label><input class="inp" id="sf-nama" value="' + esc(lama ? lama.nama : st.judul) + '"></div>' +
          (lama ? '<label class="cek"><input type="checkbox" id="sf-timpa" checked> Perbarui format "' + esc(lama.nama) + '"</label>' : '') +
          (Sesi.boleh('ekspor.format') ? '<label class="cek"><input type="checkbox" id="sf-bersama"' + (lama && lama.bersama ? ' checked' : '') + '> Bisa dipakai semua pengguna</label>' : '<p class="redup kecil">Format ini hanya terlihat oleh Anda.</p>') + '</div>',
          kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="sf-ok">Simpan</button>' });
        $('#sf-ok', m.el).onclick = function () {
          var timpa = $('#sf-timpa', m.el), bs = $('#sf-bersama', m.el);
          var dt = { id: timpa && timpa.checked ? lama.id : undefined, nama: $('#sf-nama', m.el).value.trim(), judul: st.judul, filter: st.f, kolom: st.kolom, kelompok: st.kelompok, pola_berkas: st.pola, bersama: !!(bs && bs.checked) };
          if (!dt.nama) { Toast.galat('Isi nama format.'); return; }
          sibuk(this, function () { return T('ekspor.format.simpan', { data: dt }).then(function (f) { m.tutup(); st.sumber = f.id; Toast.sukses('Format tersimpan.'); ctx.segarkan(); }, tampilGalat); });
        };
      };

      ctx.el.addEventListener('submit', function (e) { if (e.target.id !== 'ex-saring') return; e.preventDefault(); var fd = new FormData(e.target); fd.forEach(function (v, k) { st.f[k] = String(v); }); st.hal = 1; gambar(); });
      ctx.el.addEventListener('change', function (e) {
        var t = e.target;
        if (t.form && t.form.id === 'ex-saring') { st.f[t.name] = t.value; st.hal = 1; gambar(); return; }
        if (t.id === 'ex-format') { terapkan(t.value); return; }
        if (t.id === 'ex-kelompok') { st.kelompok = t.value; st.hal = 1; gambar(); return; }
        if (t.id === 'ex-nik') {
          if (t.checked) konfirmasi('Tampilkan NIK lengkap?', 'NIK lengkap akan ikut di tabel dan berkas yang diunduh. Tindakan ini tercatat di Audit Log.', { ya: 'Tampilkan' }).then(function (y) { if (!y) { t.checked = false; return; } st.nik = true; ctx.segarkan(); });
          else { st.nik = false; ctx.segarkan(); }
        }
      });
      ctx.el.addEventListener('input', function (e) {
        var t = e.target;
        if (t.id === 'ex-judul') st.judul = t.value;
        if (t.id === 'ex-pola') st.pola = t.value;
        if (t.id === 'ex-judul' || t.id === 'ex-pola') { var n = $('#ex-nama', ctx.el); if (n) n.textContent = namaBerkas(saring()); }
      });
      ctx.el.addEventListener('click', function (e) {
        var hb = e.target.closest('[data-hlm]'); if (hb && !hb.disabled) { st.hal = +hb.getAttribute('data-hlm'); gambarTabel(); return; }
        var id = (e.target.closest('button') || {}).id;
        if (id === 'ex-lanjut') { st.lanjut = !st.lanjut; $('#ex-lanjut-isi', ctx.el).classList.toggle('sembunyi', !st.lanjut); }
        if (id === 'ex-reset') { st.f = {}; st.hal = 1; gambar(); }
        if (id === 'ex-kolom') aturKolom();
        if (id === 'ex-simpan') simpanFormat();
        if (id === 'ex-hapus-format') konfirmasi('Hapus format ini?', '', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('ekspor.format.hapus', { id: st.sumber }).then(function () { st.sumber = ''; Toast.sukses('Format dihapus.'); ctx.segarkan(); }, tampilGalat); });
        if (id === 'ex-xlsx') ekspor('xlsx');
        if (id === 'ex-docx') ekspor('docx');
        if (id === 'ex-pdf') ekspor('pdf');
      });
    });
  }
});

/* ================= TEMPLATE DOKUMEN BERLATAR (JPG/PNG/PDF) ================= */
function opsiKeluaranTpl(t) { return t.engine === 'latar' ? [['cetak', 'Cetak / simpan PDF dari peramban']] : t.engine === 'docs' ? [['pdf', 'PDF'], ['docx', 'Word (.docx)']] : [['xlsx', 'Excel (.xlsx)'], ['pdf', 'PDF']]; }
var JENIS_EL_LATAR = [['teks', 'Teks / penanda', 'type'], ['qr', 'QR verifikasi', 'qr-code'], ['ttd', 'Tanda tangan', 'pen-line'], ['stempel', 'Stempel', 'stamp'], ['foto', 'Pas foto', 'image'], ['logo', 'Logo', 'image']];
function ukuranLatar(o) { var k = KERTAS[o.kertas] || KERTAS.A4; return o.orientasi === 'landscape' ? { w: k[1], h: k[0] } : { w: k[0], h: k[1] }; }
function isiTokenLatar(teks, nilai) { var s = String(teks || ''); Object.keys(nilai || {}).forEach(function (tok) { s = s.split(tok).join(nilai[tok]); }); return s.replace(/\{\{[^{}]*\}\}/g, ''); }
/** Satu elemen di atas latar. nilai = null → mode editor (penanda ditampilkan apa adanya). g = { ttd, stempel, foto, logo, qr(svg) } */
function htmlElemenLatar(e, i, nilai, g, editor) {
  var gaya = 'left:' + e.x + 'mm;top:' + e.y + 'mm;width:' + e.w + 'mm;', kls = 'srt-el' + (editor && editor.pilih === i ? ' dipilih' : ''), atr = editor ? ' data-el="' + i + '"' : '';
  if (e.jenis === 'teks') {
    var t = nilai ? isiTokenLatar(e.teks, nilai) : e.teks;
    return '<div class="' + kls + '"' + atr + ' style="' + gaya + 'font-size:' + (e.ukuran || 12) + 'pt;line-height:1.25;color:' + esc(e.warna || '#111') + ';text-align:' + (e.rata || 'left') + ';font-weight:' + (e.tebal ? 700 : 400) + ';white-space:pre-wrap;' + (e.huruf ? 'font-family:\'' + esc(e.huruf) + '\';' : '') + '">' + esc(t || (editor ? 'Teks kosong' : '')) + '</div>';
  }
  var tinggi = e.jenis === 'qr' ? e.w : e.jenis === 'foto' ? e.w * 4 / 3 : 0, isi = '';
  if (e.jenis === 'qr') isi = g && g.qr ? (g.qr.indexOf('data-qr-tepi') > -1 ? g.qr : g.qr.replace('<svg', '<svg style="width:100%;height:100%;display:block"')) : '';   // v1.4.3: QR bertepi putih
  else { var id = g && g[e.jenis]; if (id) isi = '<img alt=""' + (e.jenis === 'ttd' ? ' class="ttd-gbr"' : e.jenis === 'logo' ? ' class="logo-dok"' : '') + ' data-berkas="' + esc(id) + '" style="width:100%;' + (tinggi ? 'height:100%;object-fit:cover' : 'height:auto') + ';display:block">'; }   // v1.4.3: tanda tangan & logo ikut pengatur besar
  if (!isi && editor) isi = '<div style="border:1.5px dashed #2563EB;border-radius:6px;background:rgba(37,99,235,.06);color:#1D4ED8;font:600 9pt var(--f-isi);display:flex;align-items:center;justify-content:center;height:' + (tinggi ? '100%' : (e.w * .45) + 'mm') + '">' + esc((JENIS_EL_LATAR.filter(function (x) { return x[0] === e.jenis; })[0] || [0, e.jenis])[1]) + '</div>';
  return '<div class="' + kls + '"' + atr + ' style="' + gaya + (tinggi ? 'height:' + tinggi + 'mm;' : '') + '">' + isi + '</div>';
}
function htmlHalamanLatar(o, elemen, nilai, g, editor) {
  var u = ukuranLatar(o);
  return '<div class="latar-hal" style="position:relative;width:' + u.w + 'mm;height:' + u.h + 'mm;overflow:hidden;background:#fff">' + (o.id_latar ? '<img alt="" data-berkas="' + esc(o.id_latar) + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none">' : '') +
    (elemen || []).map(function (e, i) { return htmlElemenLatar(e, i, nilai, g, editor); }).join('') + '</div>';
}
function formLatarTpl(t, d, ctx) {
  var ed = { el: JSON.parse(JSON.stringify(t.elemen || [])), kertas: KERTAS[t.kertas] ? t.kertas : 'A4', orientasi: t.orientasi || 'portrait', pilih: -1, ubah: false }, skala = 1;
  var sumber = (d.sumber || []).filter(function (s) { return !s.gambar && (s.lingkup === 'umum' || s.lingkup === t.lingkup || s.lingkup === 'program' || (s.lingkup === 'siswa' && t.lingkup !== 'umum')); });
  var m = Modal.buka({ judul: 'Atur isian di atas latar: ' + t.nama, lebar: 'sangat-lebar', isi: '<div class="grid" style="grid-template-columns:minmax(0,1fr) 300px;gap:16px;align-items:start">' +
    '<div style="min-width:0"><div id="lt-skala" style="position:relative;overflow:hidden;border:1px solid var(--c-garis);border-radius:12px;background:#E5E7EB"><div id="lt-kanvas" class="studio-kertas" style="transform-origin:top left;position:absolute;left:0;top:0;touch-action:none"></div></div>' +
    '<p class="redup kecil mt8">Seret isian untuk memindahkan, tarik kotak biru di pojok untuk mengubah lebar. Tombol panah menggeser 0,5 mm (Shift = 5 mm).</p></div>' +
    '<div class="kolom jarak-16" style="max-height:min(72vh,680px);overflow:auto;padding-right:2px"><div class="grid g2" style="gap:8px"><div class="isian"><label>Kertas</label><select class="inp kecil" id="lt-kertas">' + ['A4', 'F4', 'Letter'].map(function (k) { return '<option' + (k === ed.kertas ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></div>' +
    '<div class="isian"><label>Arah</label><select class="inp kecil" id="lt-arah"><option value="portrait"' + (ed.orientasi === 'portrait' ? ' selected' : '') + '>Portrait</option><option value="landscape"' + (ed.orientasi === 'landscape' ? ' selected' : '') + '>Landscape</option></select></div></div>' +
    '<div><b class="kecil">Tambah isian</b><div class="baris bungkus mt8" style="gap:6px">' + JENIS_EL_LATAR.map(function (j) { return '<button class="btn btn-garis kecil" data-lt-tambah="' + j[0] + '">' + ik(j[2], 's14') + ' ' + j[1] + '</button>'; }).join('') + '</div></div>' +
    '<div id="lt-prop"></div><div><b class="kecil">Daftar isian</b><div id="lt-daftar" class="kolom mt8" style="gap:4px"></div></div></div></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-hantu" id="lt-draf">Simpan draf</button><button class="btn btn-emas" id="lt-lanjut">' + ik('arrow-right', 's16') + ' Simpan & periksa penanda</button>',
    saatTutup: function () { document.removeEventListener('keydown', panah); } });
  var kanvas = $('#lt-kanvas', m.el), skalaEl = $('#lt-skala', m.el);
  var ukurSkala = function () { var u = ukuranLatar(ed), lebar = skalaEl.clientWidth - 2; skala = Math.min(1.4, lebar / (u.w * MM_PX)); kanvas.style.transform = 'scale(' + skala + ')'; skalaEl.style.height = Math.round(u.h * MM_PX * skala) + 'px'; };
  var gambarKanvas = function () {
    kanvas.innerHTML = htmlHalamanLatar({ kertas: ed.kertas, orientasi: ed.orientasi, id_latar: t.id_latar }, ed.el, null, null, ed);
    var pil = $('.srt-el.dipilih', kanvas); if (pil) { var p = document.createElement('span'); p.className = 'srt-pegangan'; pil.appendChild(p); }
    Berkas.pasang(kanvas); ukurSkala();
  };
  var label = function (e) { return e.jenis === 'teks' ? (e.teks || 'Teks kosong').split('\n')[0].slice(0, 40) : (JENIS_EL_LATAR.filter(function (x) { return x[0] === e.jenis; })[0] || [0, e.jenis])[1]; };
  var gambarDaftar = function () {
    $('#lt-daftar', m.el).innerHTML = ed.el.map(function (e, i) { return '<div class="studio-item' + (i === ed.pilih ? ' aktif' : '') + '" data-lt-pilih="' + i + '" style="cursor:pointer">' + ik((JENIS_EL_LATAR.filter(function (x) { return x[0] === e.jenis; })[0] || [0, 0, 'type'])[2], 's16') + '<span class="tumbuh potong kecil">' + esc(label(e)) + '</span></div>'; }).join('') || '<p class="redup kecil">Belum ada isian. Tambahkan teks berisi penanda seperti <code>{{NAMA}}</code>.</p>';
  };
  var gambarProp = function () {
    var w = $('#lt-prop', m.el), e = ed.el[ed.pilih]; if (!e) { w.innerHTML = ''; return; }
    var n = function (k, l, min, max, step) { return '<div class="isian"><label>' + l + '</label><input class="inp kecil" type="number" data-lp="' + k + '" value="' + e[k] + '" min="' + min + '" max="' + max + '" step="' + (step || .5) + '"></div>'; };
    w.innerHTML = '<div class="kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis)"><div class="baris antara"><b class="kecil">' + esc(label(e)) + '</b><button class="btn btn-hantu ikon kecil" id="lt-hapus" aria-label="Hapus isian">' + ik('trash-2', 's16') + '</button></div>' +
      (e.jenis === 'teks' ? '<div class="isian mt8"><label>Teks</label><textarea class="inp" rows="3" data-lp="teks">' + esc(e.teks) + '</textarea></div><div class="isian mt8"><label>Sisipkan penanda</label><select class="inp kecil" id="lt-sisip"><option value="">Pilih data…</option>' + sumber.map(function (s) { return '<option value="' + esc(s.kunci) + '">' + esc(s.label) + '</option>'; }).join('') + '</select></div>' +
        '<div class="grid g2 mt8" style="gap:8px">' + n('ukuran', 'Ukuran (pt)', 6, 72, 1) + '<div class="isian"><label>Warna</label><input class="inp kecil" type="color" data-lp="warna" value="' + esc(e.warna || '#111111') + '"></div>' +
        '<div class="isian"><label>Rata</label><select class="inp kecil" data-lp="rata">' + [['left', 'Kiri'], ['center', 'Tengah'], ['right', 'Kanan']].map(function (r) { return '<option value="' + r[0] + '"' + (e.rata === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="isian"><label>Huruf</label><select class="inp kecil" data-lp="huruf"><option value="">Bawaan</option>' + FONT_SERTIFIKAT.map(function (f) { return '<option' + (e.huruf === f ? ' selected' : '') + '>' + f + '</option>'; }).join('') + '</select></div></div><label class="cek kecil mt8"><input type="checkbox" data-lp="tebal"' + (e.tebal ? ' checked' : '') + '> Tebal</label>' +
        '<div class="baris bungkus mt8" style="gap:6px"><button type="button" class="btn btn-hantu kecil" data-lt-semua="huruf">' + ik('type', 's14') + ' Huruf ini untuk semua tulisan</button><button type="button" class="btn btn-hantu kecil" data-lt-semua="warna">' + ik('palette', 's14') + ' Warna ini untuk semua tulisan</button></div>' : '') +
      '<div class="grid g3 mt8" style="gap:8px">' + n('x', 'Kiri (mm)', -50, 400) + n('y', 'Atas (mm)', 0, 400) + n('w', 'Lebar (mm)', 5, 400) + '</div></div>';
  };
  var semua = function () { gambarKanvas(); gambarDaftar(); gambarProp(); };
  var pilihEl = function (i) { ed.pilih = i; semua(); };
  semua(); muatFontSertifikat();
  var ro = window.ResizeObserver ? new ResizeObserver(function () { if (!document.body.contains(kanvas)) { ro.disconnect(); return; } ukurSkala(); }) : null; if (ro) ro.observe(skalaEl);
  m.el.addEventListener('click', function (e) {
    var tb = e.target.closest('[data-lt-tambah]'); if (tb) {
      var j = tb.getAttribute('data-lt-tambah'), u = ukuranLatar(ed), w = j === 'teks' ? Math.round(u.w * .6) : j === 'qr' ? 25 : j === 'foto' ? 30 : j === 'logo' ? 30 : 40;
      ed.el.push({ jenis: j, teks: j === 'teks' ? '{{NAMA}}' : '', x: Math.round((u.w - w) / 2), y: Math.round(u.h * .3 + (ed.el.length % 8) * 12), w: w, ukuran: 14, warna: '#111111', rata: j === 'teks' ? 'center' : 'left', tebal: false, huruf: '' });
      ed.ubah = true; pilihEl(ed.el.length - 1); return;
    }
    var p = e.target.closest('[data-lt-pilih]'); if (p) { pilihEl(+p.getAttribute('data-lt-pilih')); return; }
    if (e.target.closest('#lt-hapus')) { ed.el.splice(ed.pilih, 1); ed.pilih = -1; ed.ubah = true; semua(); }
    var sm = e.target.closest('[data-lt-semua]');   // v1.4.2: samakan huruf / warna semua tulisan
    if (sm && ed.el[ed.pilih]) { var kk = sm.getAttribute('data-lt-semua'), nl = ed.el[ed.pilih][kk] || '', jn = 0; ed.el.forEach(function (x) { if (x.jenis === 'teks' && (x[kk] || '') !== nl) { x[kk] = nl; jn++; } }); ed.ubah = true; gambarKanvas(); Toast.sukses(jn ? (kk === 'huruf' ? 'Huruf' : 'Warna') + ' dipakai di ' + jn + ' tulisan lain.' : 'Semua tulisan sudah sama.'); }
  });
  m.el.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-lp'), el = ed.el[ed.pilih]; if (!k || !el) return;
    el[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'number' ? (Number(e.target.value) || 0) : e.target.value; ed.ubah = true;
    gambarKanvas(); if (k === 'teks') gambarDaftar();
  });
  m.el.addEventListener('change', function (e) {
    var t2 = e.target;
    if (t2.id === 'lt-kertas') { ed.kertas = t2.value; ed.ubah = true; gambarKanvas(); }
    if (t2.id === 'lt-arah') { ed.orientasi = t2.value; ed.ubah = true; gambarKanvas(); }
    if (t2.getAttribute('data-lp') === 'tebal') { ed.el[ed.pilih].tebal = t2.checked; gambarKanvas(); }
    if (t2.id === 'lt-sisip' && t2.value) { var el = ed.el[ed.pilih], ta = $('[data-lp="teks"]', m.el), pos = ta.selectionStart || ta.value.length; el.teks = ta.value.slice(0, pos) + '{{' + t2.value + '}}' + ta.value.slice(pos); t2.value = ''; ed.ubah = true; semua(); }
  });
  var seret = null;
  kanvas.addEventListener('pointerdown', function (e) {
    var tg = e.target.closest('.srt-el'); if (!tg) { if (ed.pilih > -1) pilihEl(-1); return; }
    var i = +tg.getAttribute('data-el'), el = ed.el[i]; e.preventDefault();
    if (i !== ed.pilih) { ed.pilih = i; gambarDaftar(); gambarProp(); gambarKanvas(); tg = $('.srt-el[data-el="' + i + '"]', kanvas); }
    seret = { i: i, t: tg, x0: e.clientX, y0: e.clientY, x: el.x, y: el.y, w: el.w, lebar: !!e.target.closest('.srt-pegangan') };
    kanvas.setPointerCapture(e.pointerId);
  });
  kanvas.addEventListener('pointermove', function (e) {
    if (!seret) return; var u = ukuranLatar(ed), el = ed.el[seret.i], f = skala * MM_PX, dx = pxUi(e.clientX - seret.x0) / f, dy = pxUi(e.clientY - seret.y0) / f;
    if (seret.lebar) { el.w = Math.max(5, Math.min(u.w - el.x, Math.round((seret.w + dx) * 2) / 2)); seret.t.style.width = el.w + 'mm'; if (el.jenis === 'qr' || el.jenis === 'foto') seret.t.style.height = (el.jenis === 'qr' ? el.w : el.w * 4 / 3) + 'mm'; }
    else { el.x = Math.max(-el.w + 5, Math.min(u.w - 5, Math.round((seret.x + dx) * 2) / 2)); el.y = Math.max(0, Math.min(u.h - 3, Math.round((seret.y + dy) * 2) / 2)); seret.t.style.left = el.x + 'mm'; seret.t.style.top = el.y + 'mm'; }
    seret.gerak = true;
  });
  var lepas = function () { if (!seret) return; var g = seret.gerak; seret = null; if (g) { ed.ubah = true; gambarProp(); } };
  kanvas.addEventListener('pointerup', lepas); kanvas.addEventListener('pointercancel', lepas);
  var panah = function (e) {
    if (!document.body.contains(kanvas)) { document.removeEventListener('keydown', panah); return; }
    if (ed.pilih < 0 || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) return;
    var g = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!g) return;
    e.preventDefault(); var n = e.shiftKey ? 5 : .5, el = ed.el[ed.pilih]; el.x = Math.round((el.x + g[0] * n) * 10) / 10; el.y = Math.max(0, Math.round((el.y + g[1] * n) * 10) / 10); ed.ubah = true; gambarKanvas(); gambarProp();
  };
  document.addEventListener('keydown', panah);
  var simpan = function (lanjut, btn) {
    if (lanjut && !ed.el.length) { Toast.galat('Tambahkan minimal satu isian.'); return; }
    sibuk(btn, function () {
      return T('tdok.atur', { id: t.id, elemen: ed.el, kertas: ed.kertas, orientasi: ed.orientasi, peta: t.peta, kunci: false }).then(function (r) {
        m.tutup();
        if (!lanjut) { Toast.sukses('Draf tersimpan.'); ctx.segarkan(); return; }
        if (r.bidang.length) { formAturTpl(r, d, ctx); return; }
        return T('tdok.atur', { id: t.id, kunci: true }).then(function () { Toast.sukses('Template dikunci dan siap dipakai.'); ctx.segarkan(); });
      }, tampilGalat);
    });
  };
  $('#lt-draf', m.el).onclick = function () { simpan(false, this); };
  $('#lt-lanjut', m.el).onclick = function () { simpan(true, this); };
}
/** Buat dokumen berlatar: nomor & kode dari server, nilai penanda dari server, lalu dicetak di peramban (simpan sebagai PDF). */
function buatLatarTpl(t, o, btn, hasil, m) {
  sibuk(btn, function () {
    hasil.innerHTML = '<div class="pita-info kecil">' + ik('loader', 's16') + '<span>Menyiapkan nomor & kode verifikasi…</span></div>';
    return T('tdok.siapkan', { id: t.id, ids: o.ids, gabung: false }).then(function (r) {
      return T('tdok.nilai', { id: t.id, ids_terbit: r.dokumen.map(function (x) { return x.id; }), isian: o.isian, id_penanda_tangan: o.id_penanda_tangan, id_program: o.id_program });
    }).then(function (h) {
      m.tutup(); Data.setelahTulis();
      var info = { kertas: KERTAS[h.kertas] ? h.kertas : 'A4', orientasi: h.orientasi, id_latar: h.latar };
      Cetak.buka({ judul: t.nama, opsi: { kertas: info.kertas, orientasi: info.orientasi, margin: 'Tanpa' }, tanpaPas: true, halaman: function () {
        return h.dokumen.map(function (dk) { return { isi: htmlHalamanLatar(info, h.elemen, dk.nilai, Object.assign({ qr: qrSvgTepi(urlVerifikasi(dk.kode), 240) }, dk.gambar)) }; });
      } });
    }, function (er) { hasil.innerHTML = '<div class="galat-pil">' + ik('circle-alert') + esc(er.message) + '</div>'; });
  });
}

/* ================= SET LOGO PER PROGRAM (Master Data → Pustaka logo) ================= */
function bagianSetLogo(el, ctx, pustaka) {
  if (!el) return;
  var kelola = Sesi.boleh('kop.kelola'), pasang = Sesi.boleh('program.kelola');
  el.innerHTML = '<div class="sk mt24" style="height:120px;border-radius:16px"></div>';
  Promise.all([Q('setlogo.list', {}), Q('program.list', {})]).then(function (h) {
    if (ctx.basi()) return;
    var set = h[0], prog = h[1], pilihan = [['LOGO', 'Logo perusahaan', App.set('LOGO')], ['PEMILIK', 'Logo instansi pemilik program', '']].concat(pustaka.map(function (l) { return [l.id, l.nama, l.id_berkas]; }));
    var berkasDari = function (id) { var x = pilihan.filter(function (p) { return p[0] === id; })[0]; return x ? x[2] : ''; };
    var namaDari = function (id) { var x = pilihan.filter(function (p) { return p[0] === id; })[0]; return x ? x[1] : 'Logo terhapus'; };
    var pakai = function (s) { return prog.filter(function (p) { return p.id_set_logo === s.id; }); };
    var setPratinjau = function (s) { return { logo: s.logo.map(function (x) { return { id: x.id, sisi: x.sisi, skala: x.skala, id_berkas: x.id === 'LOGO' ? 'LOGO' : x.id === 'PEMILIK' ? 'PEMILIK' : berkasDari(x.id) }; }).filter(function (x) { return x.id_berkas; }) }; };
    el.innerHTML = '<div class="baris antara mt24 mb8"><h3>Set logo per program</h3>' + (kelola ? '<button class="btn btn-garis kecil" id="sl-tambah">' + ik('plus') + ' Buat set logo</button>' : '') + '</div>' +
      '<p class="redup kecil mb16">Satu set berisi beberapa logo dengan posisi & besarnya. Pasang set ke program agar kop daftar hadir, nominatif, laporan, dan surat program itu memakai logo set tersebut. Program tanpa set tetap memakai Kop surat biasa.</p>' +
      (set.length ? '<div class="kolom jarak-16">' + set.map(function (s) {
        var dipakai = pakai(s);
        return '<div class="kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis)"><div class="baris antara" style="gap:8px;flex-wrap:wrap"><div><b>' + esc(s.nama) + '</b>' + (s.aktif ? '' : ' <span class="pl abu">Nonaktif</span>') + '<div class="redup kecil">' + s.logo.length + ' logo · dipakai ' + dipakai.length + ' program' + (dipakai.length ? ': ' + esc(dipakai.slice(0, 3).map(function (p) { return p.nama; }).join(', ')) + (dipakai.length > 3 ? ', …' : '') : '') + '</div></div>' +
          '<div class="baris" style="gap:6px;flex-wrap:wrap">' + (pasang ? '<button class="aksi-pil" data-sl-pasang="' + s.id + '">Pasang ke program</button>' : '') + (kelola ? '<button class="aksi-pil" data-sl-ubah="' + s.id + '">Ubah</button><button class="aksi-pil merah" data-sl-hapus="' + s.id + '">Hapus</button>' : '') + '</div></div>' +
          '<div class="kop-skala mt8" style="pointer-events:none"><div class="kop-kertas" style="transform-origin:top left">' + kopSurat('', 'pelatihan', { set: setPratinjau(s), pemilik: '' }) + '</div></div></div>';
      }).join('') + '</div>' : '<div class="redup kecil">Belum ada set logo.</div>');
    Berkas.pasang(el);
    $$('.kop-skala', el).forEach(function (pv) { var kk = $('.kop-kertas', pv); var sk = Math.min(1, pv.clientWidth / kk.offsetWidth); kk.style.transform = 'scale(' + sk + ')'; pv.style.height = Math.ceil(kk.offsetHeight * sk) + 'px'; });
    var cari = function (id) { return set.filter(function (s) { return s.id === id; })[0]; };
    var muatUlang = function () { Data.setelahTulis(); bagianSetLogo(el, ctx, pustaka); };
    var form = function (v) {
      v = v ? JSON.parse(JSON.stringify(v)) : { nama: '', logo: [{ id: 'LOGO', sisi: 'kiri', skala: 1 }], aktif: true };
      var m = Modal.buka({ judul: v.id ? 'Ubah set logo' : 'Buat set logo', lebar: 'lebar', isi: '<div class="kolom jarak-16"><div class="isian"><label>Nama set <span class="wajib">*</span></label><input class="inp" id="sl-nama" data-kapital value="' + esc(v.nama) + '" placeholder="Mis. Kemnaker + BNSP"></div>' +
        '<div><div class="baris antara"><b class="kecil">Logo dalam set</b><button class="tautan-kecil" id="sl-sama">Samakan besar</button></div><div id="sl-daftar" class="kolom mt8" style="gap:8px"></div>' +
        '<select class="inp kecil mt8" id="sl-tambah-logo"><option value="">+ Tambah logo…</option>' + pilihan.map(function (p) { return '<option value="' + esc(p[0]) + '">' + esc(p[1]) + '</option>'; }).join('') + '</select></div>' +
        '<div><div class="redup kecil mb8">Pratinjau (logo pemilik program tampil saat dicetak)</div><div class="kop-skala" id="sl-pra"></div></div>' +
        (v.id ? '<label class="cek"><input type="checkbox" id="sl-aktif"' + (v.aktif ? ' checked' : '') + '> Aktif</label>' : '') + '</div>',
        kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="sl-ok">Simpan</button>' });
      var gambar = function () {
        $('#sl-daftar', m.el).innerHTML = v.logo.map(function (x, i) {
          return '<div class="baris" style="gap:8px;flex-wrap:wrap;border:1px solid var(--c-garis);border-radius:12px;padding:8px 10px"><span class="tumbuh potong kecil" style="min-width:140px">' + esc(namaDari(x.id)) + '</span>' +
            '<select class="inp kecil" data-sl-sisi="' + i + '" style="max-width:120px">' + [['kiri', 'Kiri'], ['kanan', 'Kanan'], ['tengah', 'Tengah']].map(function (o) { return '<option value="' + o[0] + '"' + (x.sisi === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
            '<label class="baris kecil" style="gap:6px">Besar <input type="range" min="0.6" max="1.6" step="0.05" value="' + x.skala + '" data-sl-skala="' + i + '" style="width:110px"><span class="redup" style="width:38px">' + Math.round(x.skala * 100) + '%</span></label>' +
            '<button class="btn btn-hantu ikon kecil" data-sl-buang="' + i + '" aria-label="Buang logo">' + ik('x', 's14') + '</button></div>';
        }).join('') || '<span class="redup kecil">Belum ada logo.</span>';
        var pv = $('#sl-pra', m.el); pv.innerHTML = '<div class="kop-kertas" style="transform-origin:top left">' + kopSurat('Contoh judul dokumen', 'pelatihan', { set: setPratinjau(v), pemilik: '' }) + '</div>';
        Berkas.pasang(pv); var kk = $('.kop-kertas', pv), sk = Math.min(1, pv.clientWidth / kk.offsetWidth); kk.style.transform = 'scale(' + sk + ')'; pv.style.height = Math.ceil(kk.offsetHeight * sk) + 'px';
      };
      gambar();
      m.el.addEventListener('change', function (e) {
        var t = e.target;
        if (t.id === 'sl-tambah-logo' && t.value) { if (v.logo.length >= 12) { Toast.galat('Maksimal 12 logo.'); return; } v.logo.push({ id: t.value, sisi: v.logo.length ? 'kanan' : 'kiri', skala: 1 }); t.value = ''; gambar(); }
        if (t.hasAttribute('data-sl-sisi')) { v.logo[+t.getAttribute('data-sl-sisi')].sisi = t.value; gambar(); }
        if (t.hasAttribute('data-sl-skala')) { v.logo[+t.getAttribute('data-sl-skala')].skala = Number(t.value); gambar(); }
      });
      m.el.addEventListener('input', function (e) { var t = e.target; if (t.hasAttribute('data-sl-skala')) { t.nextElementSibling.textContent = Math.round(t.value * 100) + '%'; } });
      m.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-sl-buang]'); if (b) { v.logo.splice(+b.getAttribute('data-sl-buang'), 1); gambar(); return; }
        if (e.target.closest('#sl-sama')) { v.logo.forEach(function (x) { x.skala = 1; }); gambar(); Toast.tampil('Semua logo kini tampak sama besar.', 'info'); }
      });
      $('#sl-ok', m.el).onclick = function () {
        var ak = $('#sl-aktif', m.el), d = { id: v.id, nama: $('#sl-nama', m.el).value.trim(), logo: v.logo, aktif: ak && !ak.checked ? 'Tidak' : 'Ya' };
        if (!d.nama) { Toast.galat('Isi nama set logo.'); return; } if (!d.logo.length) { Toast.galat('Pilih minimal satu logo.'); return; }
        sibuk(this, function () { return T('setlogo.simpan', { data: d }).then(function () { m.tutup(); Toast.sukses('Set logo tersimpan.'); muatUlang(); }, tampilGalat); });
      };
    };
    var formPasang = function (s) {
      var m = Modal.buka({ judul: 'Pasang "' + s.nama + '" ke program', isi: '<p class="redup kecil">Centang program yang memakai set ini. Hilangkan centang untuk kembali ke Kop surat biasa.</p><input class="inp kecil mt8" id="sp-cari" placeholder="Cari program…"><div class="daftar-cek mt8" id="sp-daftar" style="max-height:50vh;overflow:auto"></div>',
        kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="sp-ok">Simpan</button>' });
      var pilih = {}; prog.forEach(function (p) { pilih[p.id] = p.id_set_logo === s.id; });
      var gambar = function () { var q = ($('#sp-cari', m.el).value || '').toLowerCase(); $('#sp-daftar', m.el).innerHTML = prog.filter(function (p) { return !q || String(p.nama).toLowerCase().indexOf(q) > -1; }).map(function (p) { return '<label class="cek"><input type="checkbox" data-sp="' + p.id + '"' + (pilih[p.id] ? ' checked' : '') + '> ' + esc(p.nama) + (p.id_set_logo && p.id_set_logo !== s.id ? ' <span class="redup kecil">(memakai set lain)</span>' : '') + '</label>'; }).join('') || '<span class="redup kecil">Tidak ada program.</span>'; };
      gambar(); $('#sp-cari', m.el).oninput = debounce(gambar, 150);
      m.el.addEventListener('change', function (e) { var c = e.target.closest('[data-sp]'); if (c) pilih[c.getAttribute('data-sp')] = c.checked; });
      $('#sp-ok', m.el).onclick = function () {
        var ubah = prog.filter(function (p) { return pilih[p.id] !== (p.id_set_logo === s.id); });
        if (!ubah.length) { m.tutup(); return; }
        sibuk(this, function () {
          return ubah.reduce(function (pr, p) { return pr.then(function () { return T('setlogo.pasang', { id_program: p.id, id_set: pilih[p.id] ? s.id : '' }); }); }, Promise.resolve())
            .then(function () { m.tutup(); Toast.sukses(ubah.length + ' program diperbarui.'); muatUlang(); }, tampilGalat);
        });
      };
    };
    el.onclick = function (e) {
      e.stopPropagation();
      if (e.target.closest('#sl-tambah')) { form(); return; }
      var u = e.target.closest('[data-sl-ubah]'); if (u) { form(cari(u.getAttribute('data-sl-ubah'))); return; }
      var ps = e.target.closest('[data-sl-pasang]'); if (ps) { formPasang(cari(ps.getAttribute('data-sl-pasang'))); return; }
      var hp = e.target.closest('[data-sl-hapus]'); if (hp) konfirmasi('Hapus set logo?', 'Program yang memakai set ini kembali ke Kop surat biasa.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('setlogo.hapus', { id: hp.getAttribute('data-sl-hapus') }).then(function () { Toast.sukses('Set logo dihapus.'); muatUlang(); }, tampilGalat); });
    };
  }, function (er) { el.innerHTML = '<div class="redup kecil mt24">' + esc(er.message) + '</div>'; });
}

/* ================= UNIT KOMPETENSI (halaman belakang sertifikat) ================= */
function halamanUnitKompetensi(c, tanpaMargin, st) {
  var unit = c.unit || [], kecil = unit.length > 18, sangat = unit.length > 30;
  return '<div style="' + (tanpaMargin ? 'padding:14mm 18mm;' : '') + 'font-size:' + (sangat ? '8.5pt' : kecil ? '9.5pt' : '10.5pt') + '">' +
    '<div style="text-align:center;margin-bottom:8pt"><b style="font-size:14pt;letter-spacing:1pt">DAFTAR UNIT KOMPETENSI</b><div style="margin-top:3pt">' + esc(c.program || '') + (c.skema_unit ? ' · Skema ' + esc(c.skema_unit) : '') + '</div></div>' +
    '<table style="width:auto;border:0;margin:0 0 8pt"><tbody><tr><td style="border:0;padding:1pt 10pt 1pt 0">Nama</td><td style="border:0;padding:1pt 4pt">:</td><td style="border:0;padding:1pt 0"><b>' + esc(c.nama || '') + '</b></td></tr>' +
    '<tr><td style="border:0;padding:1pt 10pt 1pt 0">Nomor sertifikat</td><td style="border:0;padding:1pt 4pt">:</td><td style="border:0;padding:1pt 0">' + esc(c.nomor || '') + '</td></tr></tbody></table>' +
    '<table><thead><tr><th style="width:1cm">No</th><th style="width:4.2cm">Kode Unit</th><th>Judul Unit Kompetensi</th></tr></thead><tbody>' +
    unit.map(function (u, i) { return '<tr><td class="c">' + (i + 1) + '</td><td>' + esc(u.kode || '–') + '</td><td>' + esc(u.judul || '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
}
Router.daftar('sertifikat-unit', {
  judul: 'Unit Kompetensi', sub: 'Pelatihan / Sertifikat / Unit kompetensi', izin: ['sertifikat.desain', 'program.kelola'],
  muat: function (q) { return [['program.list', {}]]; },
  render: function (ctx) {
    var st = ctx.st; st.idp = ctx.q.program || st.idp || '';
    return Q('program.list', {}).then(function (prog) {
      if (ctx.basi()) return;
      var pr = prog.filter(function (p) { return p.id === st.idp; })[0];
      ctx.el.innerHTML = tabSertifikat('sertifikat-unit') + '<div class="kartu tipis"><div class="saring"><select class="inp" id="uk-prog">' + opsiProgram(prog, st.idp, 'Pilih program…') + '</select></div></div>' +
        '<div id="uk-isi" class="mt16">' + (pr ? '<div class="sk" style="height:220px;border-radius:16px"></div>' : '<div class="kartu">' + kosong('list-checks', 'Pilih program', 'Unit kompetensi dicetak di halaman belakang sertifikat program tersebut. Bila program memakai skema, unit yang diisi untuk skema yang sama ikut dipakai program lain berskema sama.') + '</div>') + '</div>';
      $('#uk-prog', ctx.el).onchange = function () { st.idp = this.value; location.hash = '#/sertifikat-unit' + (this.value ? '?program=' + this.value : ''); };
      if (!pr) return;
      return Q('unit.list', { id_program: pr.id }, { paksa: true, baru: 30000 }).then(function (unit) {
        if (ctx.basi()) return;
        var daftar = unit.map(function (u) { return { id: u.id, kode_unit: u.kode_unit, judul_unit: u.judul_unit, dariSkema: !u.id_program }; }), dariSkema = daftar.length && daftar.every(function (u) { return u.dariSkema; });
        var w = $('#uk-isi', ctx.el), ubah = false;
        var gambar = function () {
          w.innerHTML = '<div class="kartu"><div class="baris antara" style="gap:8px;flex-wrap:wrap"><div><h3>' + esc(pr.nama) + '</h3><div class="redup kecil">' + (pr.skema ? 'Skema: ' + esc(pr.skema) : 'Tanpa skema') + (dariSkema ? ' · daftar ini dari skema yang sama (dipakai bersama)' : '') + '</div></div>' +
            '<div class="baris" style="gap:6px;flex-wrap:wrap"><button class="btn btn-garis kecil" id="uk-tempel">' + ik('clipboard-paste', 's16') + ' Tempel dari Excel</button><button class="btn btn-garis kecil" id="uk-tambah">' + ik('plus', 's16') + ' Tambah unit</button><button class="btn btn-emas kecil" id="uk-simpan"' + (ubah ? '' : ' disabled') + '>' + ik('save', 's16') + ' Simpan</button></div></div>' +
            '<div class="tbl-wrap mt16"><table class="tbl"><thead><tr><th class="no">No</th><th style="width:220px">Kode unit</th><th>Judul unit kompetensi</th><th class="aksi"></th></tr></thead><tbody>' +
            (daftar.length ? daftar.map(function (u, i) { return '<tr><td class="no">' + (i + 1) + '</td><td><input class="inp kecil" data-uk="kode_unit" data-i="' + i + '" value="' + esc(u.kode_unit || '') + '" placeholder="Mis. M.71ELK01.001.1"></td><td><input class="inp kecil" data-uk="judul_unit" data-i="' + i + '" value="' + esc(u.judul_unit || '') + '" placeholder="Judul unit"></td>' +
              '<td class="aksi"><div class="baris" style="gap:4px"><button class="btn btn-hantu ikon kecil" data-uk-naik="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naikkan">↑</button><button class="btn btn-hantu ikon kecil" data-uk-turun="' + i + '"' + (i < daftar.length - 1 ? '' : ' disabled') + ' aria-label="Turunkan">↓</button><button class="btn btn-hantu ikon kecil" data-uk-hapus="' + i + '" aria-label="Hapus">' + ik('trash-2', 's14') + '</button></div></td></tr>'; }).join('')
              : '<tr><td colspan="4">' + kosong('list-checks', 'Belum ada unit kompetensi', 'Tambah satu per satu atau tempel dari Excel (kolom kode dan judul).') + '</td></tr>') + '</tbody></table></div>' +
            '<p class="redup kecil mt8">Halaman belakang aktif bila dicentang di Desain Sertifikat, atau dipilih di layar cetak sertifikat.</p></div>';
        };
        gambar();
        var tandai = function () { ubah = true; var b = $('#uk-simpan', w); if (b) b.disabled = false; };
        w.addEventListener('input', function (e) { var k = e.target.getAttribute('data-uk'); if (!k) return; daftar[+e.target.getAttribute('data-i')][k] = e.target.value; tandai(); });
        w.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.id === 'uk-tambah') { daftar.push({ kode_unit: '', judul_unit: '' }); ubah = true; gambar(); var ins = $$('[data-uk="kode_unit"]', w); if (ins.length) ins[ins.length - 1].focus(); return; }
          if (b.hasAttribute('data-uk-naik')) { var i = +b.getAttribute('data-uk-naik'); daftar.splice(i - 1, 0, daftar.splice(i, 1)[0]); ubah = true; gambar(); return; }
          if (b.hasAttribute('data-uk-turun')) { var j = +b.getAttribute('data-uk-turun'); daftar.splice(j + 1, 0, daftar.splice(j, 1)[0]); ubah = true; gambar(); return; }
          if (b.hasAttribute('data-uk-hapus')) { daftar.splice(+b.getAttribute('data-uk-hapus'), 1); ubah = true; gambar(); return; }
          if (b.id === 'uk-tempel') {
            var m = Modal.buka({ judul: 'Tempel unit kompetensi', isi: '<p class="redup kecil">Salin dua kolom dari Excel (kode unit, judul unit) lalu tempel di sini. Baris tanpa kode juga boleh: seluruh baris menjadi judul.</p><textarea class="inp mt8" id="uk-teks" rows="10" placeholder="M.71ELK01.001.1&#9;Menerapkan K3 di tempat kerja"></textarea>',
              kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="uk-ok">Tambahkan</button>' });
            $('#uk-ok', m.el).onclick = function () {
              var n = 0; $('#uk-teks', m.el).value.split(/\r?\n/).forEach(function (baris) { var k = baris.split('\t').map(function (x) { return x.trim(); }).filter(String); if (!k.length) return; daftar.push(k.length > 1 ? { kode_unit: k[0], judul_unit: k.slice(1).join(' ') } : { kode_unit: '', judul_unit: k[0] }); n++; });
              m.tutup(); if (n) { ubah = true; gambar(); Toast.sukses(n + ' unit ditambahkan. Tekan Simpan.'); }
            };
            return;
          }
          if (b.id === 'uk-simpan') {
            var kirim = daftar.filter(function (u) { return String(u.judul_unit || '').trim(); }).map(function (u) { return { id: u.dariSkema ? undefined : u.id, kode_unit: u.kode_unit, judul_unit: u.judul_unit }; });
            sibuk(b, function () { return T('unit.simpan', { id_program: pr.id, skema: pr.skema || '', unit: kirim }).then(function () { Toast.sukses('Unit kompetensi tersimpan (' + kirim.length + ').'); ctx.segarkan(); }, tampilGalat); });
          }
        });
      });
    });
  }
});

/* ================= CV: susun bagian, template yang boleh, unduh Word ================= */
/** Sembunyikan & urutkan bagian CV ([data-cvb]) tanpa mengubah template. */
function aturCvHtml(html, atur) {
  var t = document.createElement('template'); t.innerHTML = html;
  var sem = atur.sembunyi || [], urut = atur.urut || [];
  var unit = function (el) { var p = el.parentElement; return p && p.children.length === 1 && p.parentElement && !p.classList.contains('cv-halaman') ? p : el; };
  $$('[data-cvb]', t.content).forEach(function (el) { if (sem.indexOf(el.getAttribute('data-cvb')) > -1) unit(el).remove(); });
  if (urut.length) {
    var grup = new Map();
    $$('[data-cvb]', t.content).forEach(function (el) { var u = unit(el), p = u.parentNode; if (!grup.has(p)) grup.set(p, []); grup.get(p).push({ u: u, k: el.getAttribute('data-cvb') }); });
    grup.forEach(function (arr, p) {
      if (arr.length < 2) return;
      var penanda = document.createComment('cvb'); p.insertBefore(penanda, arr[0].u);
      var posisi = function (x, i) { var j = urut.indexOf(x.k); return j < 0 ? 1000 + i : j; };
      arr.map(function (x, i) { return { x: x, n: posisi(x, i) }; }).sort(function (a, b) { return a.n - b.n; }).forEach(function (y) { p.insertBefore(y.x.u, penanda); });
      penanda.remove();
    });
  }
  return t.innerHTML;
}
function templateCvBoleh() {
  var b = String(App.set('CV_TEMPLATE_BOLEH') || '').split(',').map(function (x) { return +x; }).filter(Boolean);
  return TEMPLATE_CV.filter(function (t) { return t.ada && (!b.length || b.indexOf(t.id) > -1); });
}
function bukaEditorCvV13(o) {
  var wadah = o.wadah, m = null;
  if (!wadah) { m = Modal.buka({ judul: 'CV', lebar: 'sangat-lebar', isi: '<div id="cv-wadah"><div class="sk" style="height:400px"></div></div>', kaki: false }); wadah = $('#cv-wadah', m.el); }
  Q('cv.data', o.id ? { id: o.id, jenis: o.jenis } : {}, { paksa: true, baru: 30000 }).then(function (d) {
    var lokal = ambilPilihanCv(), sp = d.pilihan || {}, boleh = templateCvBoleh(), bawaan = Number(App.set('CV_TEMPLATE_BAWAAN')) || 1;
    var pil = { tpl: Number(sp.tpl) || lokal.tpl || bawaan, warna: sp.warna || lokal.warna || '#C9A24B', atur: sp.atur && typeof sp.atur === 'object' ? { urut: (sp.atur.urut || []).slice(), sembunyi: (sp.atur.sembunyi || []).slice() } : { urut: [], sembunyi: [] } };
    var hak = d.akses.template !== false, hakWord = d.akses.word !== false, lihat = null;   // v1.7.0: lihat = contoh template yang belum dibayar
    if (!hak) { pil.tpl = bawaan; pil.warna = '#C9A24B'; }
    else if (!boleh.some(function (t) { return t.id === pil.tpl; })) pil.tpl = (boleh.filter(function (t) { return t.id === bawaan; })[0] || boleh[0] || { id: 1 }).id;
    var kunci = !d.akses.terbuka, wa = App.set('WA_ADMIN'), bolehSimpan = o.diri || Sesi.boleh(d.jenis === 'Instruktur' ? 'instruktur.kelola' : 'siswa.ubah'), dipilih = '';
    var simpan = debounce(function () {
      try { localStorage.setItem('cv_pilihan', JSON.stringify({ tpl: pil.tpl, warna: pil.warna })); } catch (e) { }
      if (bolehSimpan) T('cv.pilih', { jenis: d.jenis || o.jenis || 'Siswa', id: o.diri ? undefined : (d.id || o.id), tpl: hak ? pil.tpl : undefined, warna: hak ? pil.warna : undefined, atur: pil.atur }, { diam: true }).then(function () { d.pilihan = { tpl: pil.tpl, warna: pil.warna, atur: pil.atur }; }, function () { });
    }, 700);
    var tautUbah = o.diri ? '#/profil-saya?tab=profil' : (d.jenis === 'Instruktur' ? '#/instruktur/' + (d.id || o.id) : '#/siswa-form/' + (d.id || o.id));
    var gambar = function () {
      var L = lihat || pil;
      wadah.innerHTML = '<div class="grid tata-dash" style="grid-template-columns:300px minmax(0,1fr);align-items:start"><div class="kolom jarak-16">' + (hak && hakWord && !d.akses.harga ? '' : kartuLayananCv(d)) +
        (kunci ? '<div class="pita-peringatan">' + ik('lock') + '<span><b>CV terkunci.</b> ' + esc(d.akses.alasan || '') + '</span></div>' + (wa ? '<a class="btn btn-emas blok" target="_blank" rel="noopener" href="' + waLink(wa, 'Halo admin, saya ' + d.orang.nama + ' ingin membuka layanan CV.') + '">' + ik('message-circle') + ' Hubungi admin</a>' : '') : '') +
        '<div><b class="kecil">Template (' + boleh.length + ' tersedia)</b><div class="galeri-tpl mt8" style="grid-template-columns:repeat(2,1fr);gap:8px">' + boleh.map(function (t) { return '<button data-tpl="' + t.id + '" class="' + (t.id === L.tpl ? 'aktif' : '') + '">' + t.id + '. ' + esc(t.nama) + (t.id === bawaan ? '<br><span class="pl navy" style="height:18px;line-height:18px">Bawaan</span>' : !hak ? '<br><span class="pl abu" style="height:18px;line-height:18px">Contoh</span>' : '') + '</button>'; }).join('') + '</div></div>' +
        '<div><b class="kecil">Warna aksen' + (hak ? '' : ' <span class="redup">(contoh)</span>') + '</b><div class="baris bungkus mt8">' + WARNA_CV.map(function (c) { return '<button class="swatch' + (c === L.warna ? ' aktif' : '') + '" data-warna="' + c + '" style="background:' + c + '" aria-label="Warna ' + c + '"></button>'; }).join('') + '</div></div>' +
        '<div><div class="baris antara"><b class="kecil">Susun bagian</b>' + (pil.atur.urut.length || pil.atur.sembunyi.length ? '<button class="tautan-kecil" id="cv-reset">Kembalikan</button>' : '') + '</div><p class="redup kecil mt4">Klik bagian di pratinjau untuk memilihnya. Seret atau pakai ↑ ↓ untuk mengubah urutan, ikon mata untuk menyembunyikan.</p><div id="cv-bagian" class="kolom mt8" style="gap:4px"></div></div>' +
        '<div class="kolom" style="gap:8px"><button class="btn btn-emas blok" id="cv-unduh"' + (kunci ? ' disabled' : '') + '>' + ik('download') + ' Unduh PDF</button><button class="btn btn-garis blok" id="cv-word"' + (kunci && hakWord ? ' disabled' : '') + '>' + ik(hakWord ? 'file-text' : 'lock') + ' Unduh Word (.docx)</button>' +
        (o.diri || bolehSimpan ? '<a class="btn btn-garis blok" href="' + tautUbah + '">' + ik('pencil') + ' Ubah isi CV</a>' : '') + '</div>' +
        '<p class="redup kecil">CV selalu disusun dari data terbaru. Bagian yang kosong disembunyikan otomatis. Word memakai tata letak satu kolom agar mudah diedit.</p></div>' +
        '<div class="cv-kanvas' + (kunci ? ' cv-terkunci' : '') + '" style="position:relative">' + (kunci ? '<div class="kunci-label">' + ik('lock') + ' Terkunci</div>' : '') + (lihat ? '<div class="cv-contoh"><div class="cv-contoh-cap" aria-hidden="true">CONTOH</div><div class="cv-contoh-pita">' + ik('eye', 's16') + '<span class="tumbuh"><b>Contoh tampilan.</b> Belum bisa dipakai sebelum Layanan CV dibayar.</span><button type="button" class="btn btn-garis kecil" id="cv-tutup-contoh">Kembali ke CV saya</button></div></div>' : '') + '<div id="cv-pra" style="transform-origin:top left"></div></div></div>';
      var pra = $('#cv-pra', wadah), hPenuh = htmlCv(d, L.tpl, L.warna, false, { urut: pil.atur.urut, sembunyi: [] });
      /* v1.4.7: bagian yang disembunyikan hilang dari pratinjau; daftar bagian tetap dibaca dari susunan lengkap agar bisa ditampilkan lagi */
      wadah._cvPenuh = document.createElement('div'); wadah._cvPenuh.innerHTML = hPenuh;
      pra.innerHTML = pil.atur.sembunyi.length ? aturCvHtml(hPenuh, { urut: [], sembunyi: pil.atur.sembunyi }) : hPenuh;
      $$('[data-cvb]', pra).forEach(function (el) { var k = el.getAttribute('data-cvb'); el.style.cursor = 'pointer'; el.title = 'Klik untuk memilih bagian ' + k; if (k === dipilih) { el.style.outline = '2px solid #2563EB'; el.style.outlineOffset = '3px'; } });
      var lebar = pra.parentNode.clientWidth - 48, skala = Math.min(1, lebar / 794); pra.style.transform = 'scale(' + skala + ')'; pra.style.height = (pra.scrollHeight * skala) + 'px';
      gambarBagian(); Berkas.pasang(wadah);
    };
    /* bagian dikelompokkan per kolom template: urutan hanya bisa diubah di dalam kolom yang sama */
    var unitCv = function (el) { var p = el.parentElement; return p && p.children.length === 1 && p.parentElement && !p.classList.contains('cv-halaman') ? p : el; };
    var bagianCv = function () { var k = [], induk = []; (wadah._cvPenuh ? $$('[data-cvb]', wadah._cvPenuh) : $$('#cv-pra [data-cvb]', wadah)).forEach(function (el) { var x = el.getAttribute('data-cvb'), pr = unitCv(el).parentNode, gi = induk.indexOf(pr); if (gi < 0) { induk.push(pr); gi = induk.length - 1; } if (!k.some(function (y) { return y.k === x; })) k.push({ k: x, g: gi }); }); return k; };
    var daftarBagian = function () { return bagianCv().map(function (x) { return x.k; }); };
    var gambarBagian = function () {
      var w = $('#cv-bagian', wadah); if (!w) return; var kb = bagianCv(), banyak = kb.some(function (y) { return y.g > 0; });
      w.innerHTML = kb.map(function (y, i) { var x = y.k, sem = pil.atur.sembunyi.indexOf(x) > -1, awal = !i || kb[i - 1].g !== y.g, akhir = i === kb.length - 1 || kb[i + 1].g !== y.g;
        return (banyak && awal ? '<div class="redup kecil" style="margin-top:' + (i ? '8px' : '0') + '">Kolom ' + (y.g + 1) + '</div>' : '') + '<div class="studio-item' + (x === dipilih ? ' aktif' : '') + '" draggable="true" data-cvk="' + esc(x) + '" data-cvg="' + y.g + '" style="cursor:grab' + (sem ? ';opacity:.55' : '') + '">' + ik('grip-vertical', 's14') + '<span class="tumbuh potong kecil">' + esc(x) + '</span>' +
        '<button class="btn btn-hantu ikon kecil" data-cv-naik="' + i + '"' + (awal ? ' disabled' : '') + ' aria-label="Naikkan">↑</button><button class="btn btn-hantu ikon kecil" data-cv-turun="' + i + '"' + (akhir ? ' disabled' : '') + ' aria-label="Turunkan">↓</button>' +
        '<button class="btn btn-hantu ikon kecil" data-cv-mata="' + esc(x) + '" aria-label="' + (sem ? 'Tampilkan' : 'Sembunyikan') + '">' + ik(sem ? 'eye-off' : 'eye', 's14') + '</button></div>'; }).join('') || '<span class="redup kecil">Belum ada bagian berisi.</span>';
    };
    var pindah = function (dari, ke) { var kb = bagianCv(), k = kb.map(function (y) { return y.k; }); if (ke < 0 || ke >= k.length || dari < 0 || kb[dari].g !== kb[ke].g) return; k.splice(ke, 0, k.splice(dari, 1)[0]); pil.atur.urut = k; simpan(); gambar(); };
    gambar();
    wadah.onclick = function (e) {
      var t = e.target.closest('[data-tpl]'); if (t && !t.disabled) { if (!hak) { var it = +t.getAttribute('data-tpl'); lihat = it === pil.tpl && !(lihat && lihat.warna !== pil.warna) ? null : { tpl: it, warna: lihat ? lihat.warna : pil.warna }; if (lihat && lihat.tpl === pil.tpl && lihat.warna === pil.warna) lihat = null; gambar(); return; } pil.tpl = +t.getAttribute('data-tpl'); simpan(); gambar(); return; }
      var w = e.target.closest('[data-warna]'); if (w) { if (!hak) { var iw = w.getAttribute('data-warna'), tp = lihat ? lihat.tpl : pil.tpl; lihat = tp === pil.tpl && iw === pil.warna ? null : { tpl: tp, warna: iw }; gambar(); return; } pil.warna = w.getAttribute('data-warna'); simpan(); gambar(); return; }
      if (e.target.closest('#cv-tutup-contoh')) { lihat = null; gambar(); return; }
      var ps = e.target.closest('[data-pesan-cv]'); if (ps) { pesanCv(d, ps.getAttribute('data-pesan-cv'), function () { bukaEditorCvV13(Object.assign({}, o, { wadah: wadah })); }); return; }
      var n = e.target.closest('[data-cv-naik]'); if (n) { var i = +n.getAttribute('data-cv-naik'); pindah(i, i - 1); return; }
      var tr = e.target.closest('[data-cv-turun]'); if (tr) { var j = +tr.getAttribute('data-cv-turun'); pindah(j, j + 1); return; }
      var mt = e.target.closest('[data-cv-mata]'); if (mt) { var k = mt.getAttribute('data-cv-mata'), s = pil.atur.sembunyi, ix = s.indexOf(k); if (ix > -1) s.splice(ix, 1); else s.push(k); simpan(); gambar(); return; }
      if (e.target.closest('#cv-reset')) { pil.atur = { urut: [], sembunyi: [] }; simpan(); gambar(); return; }
      var b = e.target.closest('#cv-pra [data-cvb]'); if (b) { dipilih = b.getAttribute('data-cvb'); gambar(); var it = $('[data-cvk="' + CSS.escape(dipilih) + '"]', wadah); if (it) it.scrollIntoView({ block: 'nearest' }); return; }
      if (e.target.closest('#cv-unduh')) { if (m) m.tutup(); Cetak.buka({ judul: 'CV ' + d.orang.nama, opsi: { margin: 'Tanpa' }, halaman: function (op) { return [pasHalaman(op, htmlCv(d, pil.tpl, pil.warna, true, pil.atur))]; } }); return; }
      if (e.target.closest('#cv-word')) { if (!hakWord) { var tg = (d.akses.tagihan || {}).word; if (tg) { Toast.info('Menunggu pembayaran invoice ' + tg.nomor + '.'); return; } pesanCv(d, 'word', function () { bukaEditorCvV13(Object.assign({}, o, { wadah: wadah })); }); return; } unduhCvWord(d, pil); }
    };
    var seret = null;
    wadah.addEventListener('dragstart', function (e) { var it = e.target.closest('[data-cvk]'); if (!it) return; seret = it.getAttribute('data-cvk'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', seret); } catch (x) { } });
    wadah.addEventListener('dragover', function (e) { if (seret && e.target.closest('[data-cvk]')) e.preventDefault(); });
    wadah.addEventListener('drop', function (e) { var it = e.target.closest('[data-cvk]'); if (!it || !seret) return; e.preventDefault(); var k = daftarBagian(); pindah(k.indexOf(seret), k.indexOf(it.getAttribute('data-cvk'))); seret = null; });
  }, function (er) { wadah.innerHTML = kosong('file-x', 'CV tidak bisa dimuat', esc(er.message)); });
}
/** CV ke Word (.docx) satu kolom: mudah diedit, urutan & bagian tersembunyi mengikuti pilihan. */
function unduhCvWord(d, pil) {
  var o = d.orang, g = kelompokCv(d), atur = pil.atur || { urut: [], sembunyi: [] }, W = (pil.warna || '#14213D').replace('#', '');
  var thn = function (s) { return String(s || '').slice(0, 4); };
  var kerja = (d.kerja || []).map(function (k) { return [k.jabatan + (k.perusahaan ? ' — ' + k.perusahaan : ''), [k.mulai ? thn(k.mulai) : '', k.berhenti ? thn(k.berhenti) : (k.lama_kerja || '')].filter(String).join(' – '), k.deskripsi]; });
  var pend = (g.pendidikan || []).map(function (x) { return [x.nama, [thn(x.tanggal_mulai), thn(x.tanggal_selesai)].filter(String).join(' – '), x.detail]; }); if (!pend.length && o.pendidikan) pend = [[o.pendidikan, '', '']];
  var lat = (d.pelatihan || []).map(function (x) { return [x.nama, x.tahun + (x.jp ? ' · ' + x.jp + ' JP' : ''), x.penyelenggara]; }).concat((g.pelatihan_luar || []).map(function (x) { return [x.nama, thn(x.tanggal_mulai), x.detail]; }));
  var srt = (d.sertifikat || []).map(function (x) { return [x.nama, x.tanggal ? tglTeks(x.tanggal) : '', [x.penerbit, x.nomor].filter(String).join(' · ')]; }).concat((g.sertifikasi || []).map(function (x) { return [x.nama, thn(x.tanggal_mulai), x.detail]; }));
  var bar = function (arr) { return arr.map(function (x) { return [x.nama + (x.tingkat ? ' (' + x.tingkat + ')' : ''), '', x.detail || '']; }); };
  var bagian = [['Tentang Saya', o.tentang_saya ? [[o.tentang_saya, '', '']] : [], true], ['Pengalaman Kerja', kerja], ['Pendidikan', pend], ['Pelatihan', lat], ['Sertifikasi', srt], ['Keterampilan', bar(g.keterampilan || [])], ['Bahasa', bar(g.bahasa || [])],
    ['Prestasi', bar(g.prestasi || [])], ['Minat', bar(g.minat || [])], ['Referensi', bar(g.referensi || [])]].filter(function (b) { return b[1].length && atur.sembunyi.indexOf(b[0]) < 0 && !(b[0] === 'Tentang Saya' && (atur.sembunyi.indexOf('Profil') > -1)); });
  bagian.sort(function (a, b) { var x = atur.urut.indexOf(a[0]), y = atur.urut.indexOf(b[0]); return (x < 0 ? 100 : x) - (y < 0 ? 100 : y); });
  var kontak = [o.no_hp ? '+' + o.no_hp : '', o.email, o.kab_kota].filter(String).join('  ·  ');
  var lanjut = function (foto) {
    var kepala = '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders></w:tblPr><w:tr>' +
      (foto ? '<w:tc><w:tcPr><w:tcW w:w="1900" w:type="dxa"/></w:tcPr><w:p>' + Docx.gambar('rIdFoto', 3, 4, 1) + '</w:p></w:tc>' : '') +
      '<w:tc><w:tcPr><w:vAlign w:val="center"/></w:tcPr>' + Docx.p(o.nama, { b: true, pt: 22, warna: '#14213D', spasiSetelah: 40 }) + (o.judul_profesi ? Docx.p(String(o.judul_profesi).toUpperCase(), { pt: 10.5, warna: '#' + W, spasiSetelah: 60 }) : '') + Docx.p(kontak, { pt: 9.5, warna: '#4B5563', spasiSetelah: 0 }) + '</w:tc></w:tr></w:tbl>';
    var isi = kepala + Docx.p('', { garisBawah: '#' + W, spasiSetelah: 200 }) + bagian.map(function (b) {
      return Docx.p(b[0].toUpperCase(), { b: true, pt: 11, warna: '#14213D', garisBawah: '#' + W, spasiSebelum: 160, spasiSetelah: 100 }) +
        b[1].map(function (x) { return b[2] ? Docx.p(x[0], { pt: 10.5, rata: 'both' }) : Docx.p('', { spasiSetelah: x[2] ? 0 : 80, runs: Docx.run(x[0], { b: true, pt: 10.5 }) + (x[1] ? Docx.run('   ' + x[1], { pt: 9.5, warna: '#6B7280' }) : '') }) + (x[2] ? Docx.p(x[2], { pt: 10, spasiSetelah: 100 }) : ''); }).join('');
    }).join('') + Docx.p('Lahir: ' + [o.tempat_lahir, o.tanggal_lahir ? tglTeks(o.tanggal_lahir) : ''].filter(String).join(', ') + (o.jenis_kelamin ? '  ·  ' + o.jenis_kelamin : '') + (o.agama ? '  ·  ' + o.agama : ''), { pt: 9, warna: '#6B7280', spasiSebelum: 200 }) + (d.kaki ? Docx.p(d.kaki, { pt: 8, warna: '#9CA3AF', rata: 'center', spasiSebelum: 200 }) : '');
    unduhBlob(Docx.buat({ isi: isi, marginCm: 2, gambar: foto ? [{ rid: 'rIdFoto', dataUrl: foto }] : [] }), namaBerkasAman('CV ' + o.nama) + '.docx');
  };
  if (o.foto) Berkas.ambil(o.foto).then(function (b) { lanjut(b && /^data:image\/(png|jpe?g)/.test(b.data) ? b.data : ''); }, function () { lanjut(''); }); else lanjut('');
}
/** Pengaturan → Akses CV: template bawaan & template yang boleh dipilih */
function cvV13(f, v) {
  var boleh = String(v.CV_TEMPLATE_BOLEH || '').split(',').map(function (x) { return +x; }).filter(Boolean), ada = TEMPLATE_CV.filter(function (t) { return t.ada; });
  return '<h4 class="mt24 mb8">Template CV</h4><div class="grid g2" style="gap:16px">' + f('CV_TEMPLATE_BAWAAN', 'Template bawaan untuk orang yang belum memilih', 'pilih', ada.map(function (t) { return { v: String(t.id), l: t.nama }; })) + '</div>' +
    '<div class="mt16"><b class="kecil">Template yang boleh dipilih siswa & instruktur</b><p class="redup kecil">Tidak ada yang dicentang = semua template boleh.</p><div class="baris bungkus mt8" id="cv-boleh">' + ada.map(function (t) { return '<label class="cek kecil"><input type="checkbox" data-cvboleh="' + t.id + '"' + (boleh.indexOf(t.id) > -1 ? ' checked' : '') + '> ' + esc(t.nama) + '</label>'; }).join('') + '</div></div>';
}

/* ================= PENGATURAN: tampilan tambahan & isian v1.3 ================= */
var CORAK_LATAR = [['polos', 'Polos (bawaan)'], ['titik', 'Titik'], ['kisi', 'Kisi'], ['diagonal', 'Garis miring'], ['bubble', 'Gelembung'], ['gelombang', 'Gelombang'], ['parang', 'Parang'], ['kawung', 'Kawung'], ['heksagon', 'Heksagon'], ['mega-mendung', 'Mega mendung']];
function tampilanV13(f, v) {
  return '<h4 class="mt24 mb8">Latar, menu, huruf & animasi</h4><div class="grid g2" style="gap:16px">' +
    f('CORAK_LATAR', 'Corak latar halaman', 'pilih', CORAK_LATAR.map(function (c) { return { v: c[0], l: c[1] }; })) +
    f('CORAK_MENU', 'Corak menu', 'pilih', CORAK_LATAR.map(function (c) { return { v: c[0], l: c[1] }; })) +   /* v1.7.0 */
    f('POSISI_MENU', 'Posisi menu (layar lebar)', 'pilih', [{ v: 'kiri', l: 'Kiri (bawaan)' }, { v: 'kanan', l: 'Kanan' }, { v: 'atas', l: 'Atas (bilah mendatar)' }, { v: 'bawah', l: 'Bawah (bilah mendatar)' }, { v: 'sembunyi', l: 'Disembunyikan (buka dengan tombol menu)' }]) +
    f('JENIS_HURUF', 'Jenis huruf', 'pilih', [{ v: 'bawaan', l: 'Inter + Plus Jakarta Sans (bawaan)' }, { v: 'inter', l: 'Inter saja' }, { v: 'sistem', l: 'Huruf bawaan perangkat' }, { v: 'klasik', l: 'Klasik (Georgia)' }, { v: 'bulat', l: 'Bulat (Verdana)' }]) +
    f('ANIMASI', 'Kecepatan animasi', 'pilih', [{ v: 'normal', l: 'Normal (bawaan)' }, { v: 'cepat', l: 'Cepat' }, { v: 'lambat', l: 'Lambat' }, { v: 'mati', l: 'Tanpa animasi' }]) + '</div>' + Corak.galeri('CORAK_LATAR', v.CORAK_LATAR) + Corak.galeri('CORAK_MENU', v.CORAK_MENU, true) +
    '<p class="redup kecil mt8">Pratinjau langsung saat dipilih; tekan Simpan agar berlaku untuk semua pengguna. Di ponsel menu selalu berupa laci. Tiap orang juga bisa menyembunyikan menu sementara lewat tombol menu di bilah atas.</p>';
}
function pasangPengaturanV13(tab, form, ctx, v) {
  if (tab === 'data') pasangNik(form);   // v1.7.0
  if (tab === 'tampilan') form.addEventListener('change', function (e) {
    var k = e.target.name; if (['CORAK_LATAR', 'CORAK_MENU', 'POSISI_MENU', 'JENIS_HURUF', 'ANIMASI'].indexOf(k) < 0) return;
    var s = Object.assign({}, App.setting); s[k] = e.target.value; App.terapkanSetting(s); App.setting = Object.assign({}, App.setting);
  });
}
function nilaiPengaturanV13(tab, form, nilai) {
  if (tab === 'cv') nilai.CV_TEMPLATE_BOLEH = $$('[data-cvboleh]:checked', form).map(function (x) { return x.getAttribute('data-cvboleh'); }).join(',');
}
/** Rute → topik panduan (tombol ? di bilah atas) */
function topikPanduan(id) {
  var peta = { persetujuan: 'stempel-setuju', tes: 'psikotes-link', dashboard: 'mulai', beranda: 'mulai', 'siswa-form': 'siswa', 'siswa-impor': 'siswa', profil: 'siswa', 'profil-saya': 'profil', 'tagihan-saya': 'tagihan-diri', 'tagihan-baru': 'tagihan', 'sertifikat-desain': 'studio', 'sertifikat-nomor': 'daftar-nomor', 'sertifikat-unit': 'unit', surat: 'sertifikat', master: 'master', 'pelatihan-saya': 'profil', absen: 'absen', ekspor: 'ekspor', template: 'template', psikotes: 'psikotes', 'psikotes-saya': 'psikotes', instruktur: 'instruktur', audit: 'pengaturan' };
  return peta[id] || id;
}

/* ================= PENGATURAN → DATA: pulihkan backup, arsip, perbaikan, ekspor/impor pengaturan ================= */
function dataV13(d, sa, v) {
  var bk = Sesi.boleh('backup.kelola'), pu = Sesi.boleh('pengaturan.ubah'), kotak = function (ikon, judul, isi) { return '<div class="kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis)"><h4>' + ik(ikon, 's16') + ' ' + judul + '</h4>' + isi + '</div>'; };
  var h = '';
  if (bk && pu) h += kotak('history', 'Pulihkan dari backup', '<p class="redup kecil mt8">Menambahkan kembali baris yang hilang dari salinan backup. Data yang ada tidak ditimpa; backup baru dibuat dulu sebelum memulihkan.</p><button class="btn btn-garis kecil mt8" data-data="v13-pulih">Pilih backup…</button>');
  if (bk) h += kotak('archive', 'Arsip data lama', '<p class="redup kecil mt8">Pindahkan log & absensi lama ke spreadsheet arsip agar aplikasi tetap cepat (disarankan bila lebih dari ' + esc(App.set('ARSIP_BATAS_BARIS') || 1000) + ' baris). Arsip bisa dikembalikan.</p><button class="btn btn-garis kecil mt8" data-data="v13-arsip">Kelola arsip</button>');
  if (bk) h += kotak('wrench', 'Perbaikan otomatis', '<p class="redup kecil mt8">Rapikan nomor HP, spasi berlebih di nama, dan pendaftaran yang kehilangan siswa/program. Selalu ada pratinjau dan backup sebelum diperbaiki.</p><div class="baris bungkus mt8" style="gap:6px"><button class="btn btn-garis kecil" data-data="v13-perbaiki" data-jenis="hp">Nomor HP</button><button class="btn btn-garis kecil" data-data="v13-perbaiki" data-jenis="spasi">Spasi nama</button><button class="btn btn-garis kecil" data-data="v13-perbaiki" data-jenis="relasi">Relasi putus</button><button class="btn btn-garis kecil" data-data="v13-perbaiki" data-jenis="kembar">ID kembar</button></div>');
  if (bk) h += kotak('table-2', 'Rapikan Google Sheet', '<p class="redup kecil mt8">Ubah setiap tab Google Sheet menjadi tabel rapi: kepala tabel terkunci, baris selang-seling, <b>menu filter (dropdown) di setiap kolom</b> untuk mencari & menyaring, dan pilihan dropdown untuk kolom seperti jenis kelamin. Baris baru otomatis ikut masuk tabel. Isi data tidak diubah.</p><button class="btn btn-garis kecil mt8" data-data="v14-rapikan">' + ik('table-2', 's14') + ' Rapikan sekarang</button>');   // v1.4.0
  if (pu) h += kotak('file-cog', 'Ekspor / impor pengaturan', '<p class="redup kecil mt8">Bawa pengaturan, master data, template pesan, peran, bank soal psikotes, dan format export ke instalasi lain. Kunci rahasia, logo, dan alamat aplikasi tidak ikut.</p><label class="cek kecil mt8"><input type="checkbox" id="v13-identitas"> Sertakan identitas perusahaan</label><div class="baris bungkus mt8" style="gap:6px"><button class="btn btn-garis kecil" data-data="v13-ekspor">' + ik('download', 's14') + ' Unduh pengaturan</button>' + (Sesi.boleh('role.kelola') ? '<button class="btn btn-garis kecil" data-data="v13-impor">' + ik('upload', 's14') + ' Impor dari berkas</button>' : '') + '</div>');
  return (h ? '<h4 class="mt24 mb8">Pemeliharaan</h4><div class="grid g2">' + h + '</div>' : '') + kartuNik(sa);
}
function tabelRingkas(kolom, baris) { return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + kolom.map(function (k) { return '<th>' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' + (baris.length ? baris.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + kolom.length + '" class="redup">Tidak ada.</td></tr>') + '</tbody></table></div>'; }
function aksiDataV13(a, b, ctx) {
  if (a === 'v13-pulih') {
    Q('backup.list', {}, { ttl: 0 }).then(function (rows) {
      var m = Modal.buka({ judul: 'Pulihkan dari backup', lebar: 'lebar', isi: rows.length ? '<p class="redup kecil mb8">Pilih salinan. Langkah berikutnya menampilkan jumlah baris yang akan ditambahkan.</p>' + tabelRingkas(['Nama', 'Dibuat', ''], rows.map(function (r) { return [esc(r.nama), esc(r.dibuat), '<button class="aksi-pil" data-pb="' + esc(r.id) + '">Periksa</button>']; })) : '<p class="redup">Belum ada backup.</p>' });
      m.el.addEventListener('click', function (e) {
        var p = e.target.closest('[data-pb]'); if (!p) return; var id = p.getAttribute('data-pb');
        sibuk(p, function () {
          return T('backup.pulihkan', { id: id }, { batasMs: 180000 }).then(function (r) {
            m.tutup();
            if (!r.total) { Toast.info('Semua isi backup ini sudah ada di aplikasi. Tidak ada yang perlu dipulihkan.'); return; }
            var m2 = Modal.buka({ judul: 'Pratinjau pemulihan', isi: '<p class="kecil">Dari <b>' + esc(r.backup) + '</b> akan ditambahkan <b>' + fAngka(r.total) + ' baris</b> yang tidak ada di aplikasi:</p>' + tabelRingkas(['Tab', 'Baris'], r.tab.map(function (x) { return [esc(x.tab), fAngka(x.jumlah)]; })) + '<p class="redup kecil mt8">Data yang sudah ada tidak diubah. Backup baru dibuat otomatis sebelum pemulihan.</p>',
              kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pb-ok">Pulihkan ' + fAngka(r.total) + ' baris</button>' });
            $('#pb-ok', m2.el).onclick = function () { sibuk(this, function () { return T('backup.pulihkan', { id: id, jalankan: true }, { batasMs: 300000 }).then(function (h) { m2.tutup(); Data.setelahTulis(); Toast.sukses(fAngka(h.total) + ' baris dipulihkan. Cadangan sebelumnya: ' + h.cadangan); }, tampilGalat); }); };
          }, tampilGalat);
        });
      });
    }, tampilGalat);
    return;
  }
  if (a === 'v13-arsip') { bukaArsipV13(); return; }
  if (a === 'v13-perbaiki') {
    var jenis = b.getAttribute('data-jenis');
    sibuk(b, function () {
      return T('cek.perbaiki', { jenis: jenis }).then(function (r) {
        if (!r.jumlah) { Toast.sukses('Tidak ada yang perlu diperbaiki.'); return; }
        var m = Modal.buka({ judul: r.label, lebar: 'lebar', isi: '<p class="kecil mb8"><b>' + fAngka(r.jumlah) + '</b> data akan diperbaiki' + (r.jumlah > r.contoh.length ? ' (contoh ' + r.contoh.length + ' pertama)' : '') + ':</p>' +
          tabelRingkas(['Tab', 'Nama', 'Sebelum', 'Sesudah'], r.contoh.map(function (x) { return [esc(x.tab), esc(x.nama || x.id), esc(x.dari || ''), esc(x.jadi || '')]; })) + '<p class="redup kecil mt8">Backup dibuat otomatis sebelum perbaikan. Semua perubahan tercatat di Audit Log.</p>',
          kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pf-ok">Perbaiki ' + fAngka(r.jumlah) + ' data</button>' });
        $('#pf-ok', m.el).onclick = function () { sibuk(this, function () { return T('cek.perbaiki', { jenis: jenis, jalankan: true }, { batasMs: 300000 }).then(function (h) { m.tutup(); Data.setelahTulis(); Toast.sukses(fAngka(h.jumlah) + ' data diperbaiki. Cadangan: ' + h.cadangan); }, tampilGalat); }); };
      }, tampilGalat);
    });
    return;
  }
  if (a === 'v13-ekspor') {
    var ident = !!($('#v13-identitas') || {}).checked;
    sibuk(b, function () { return T('pengaturan.ekspor', { identitas: ident }).then(function (r) { unduhBlob(new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' }), namaBerkasAman('Pengaturan ' + (App.set('SINGKATAN') || App.set('NAMA_PERUSAHAAN') || 'aplikasi') + ' ' + hariIni()) + '.json'); Toast.sukses('Pengaturan diunduh.'); }, tampilGalat); });
    return;
  }
  if (a === 'v13-impor') {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = function () {
      var f = inp.files[0]; if (!f) return;
      bacaBerkasSebagai(f, 'readAsText').then(function (t) { var berkas; try { berkas = JSON.parse(t); } catch (e) { throw new Error('Berkas bukan JSON yang valid.'); } return T('pengaturan.impor', { berkas: berkas }).then(function (r) { return { r: r, berkas: berkas }; }); }).then(function (x) {
        var r = x.r, label = { pengaturan: 'Pengaturan yang berubah', master: 'Master data baru', pemilik: 'Pemilik program baru', template_pesan: 'Template pesan baru', peran: 'Peran baru', program_penempatan: 'Program penempatan baru', format_export: 'Format export baru', psikotes_soal: 'Soal psikotes baru', psikotes_paket: 'Paket psikotes baru' };
        var bagianIsi = r.ringkas.filter(function (z) { return z.jumlah; });
        var m = Modal.buka({ judul: 'Impor pengaturan', lebar: 'lebar', isi: '<p class="kecil">Berkas dari versi ' + esc(r.versi || '?') + ', dibuat ' + esc(r.dibuat || '') + '. Pilih bagian yang ingin diimpor:</p><div class="kolom mt8" style="gap:6px">' +
          (bagianIsi.length ? bagianIsi.map(function (z) { var k = /^psikotes_/.test(z.bagian) ? 'psikotes' : z.bagian; return '<label class="cek"><input type="checkbox" data-bg="' + k + '" checked> ' + esc(label[z.bagian] || z.bagian) + ' <span class="pl navy">' + z.jumlah + '</span></label>'; }).join('') : '<span class="redup">Semua isi berkas sudah sama dengan aplikasi ini.</span>') + '</div>' +
          (r.pengaturan.length ? '<details class="mt16"><summary class="kecil tebal">Lihat pengaturan yang berubah (' + r.pengaturan.length + ')</summary>' + tabelRingkas(['Kunci', 'Sekarang', 'Menjadi'], r.pengaturan.map(function (p) { return [esc(p.kunci), esc(p.dari), esc(p.jadi)]; })) + '</details>' : '') +
          '<p class="redup kecil mt8">Data yang sudah ada tidak dihapus; hanya yang belum ada yang ditambahkan. Backup dibuat otomatis lebih dulu.</p>',
          kaki: '<button class="btn btn-garis" data-tutup>Batal</button>' + (bagianIsi.length ? '<button class="btn btn-emas" id="im-ok">Impor</button>' : '') });
        var ok = $('#im-ok', m.el); if (ok) ok.onclick = function () {
          var bagian = []; $$('[data-bg]:checked', m.el).forEach(function (c) { if (bagian.indexOf(c.getAttribute('data-bg')) < 0) bagian.push(c.getAttribute('data-bg')); });
          if (!bagian.length) { Toast.galat('Pilih minimal satu bagian.'); return; }
          sibuk(this, function () { return T('pengaturan.impor', { berkas: x.berkas, bagian: bagian, jalankan: true }, { batasMs: 300000 }).then(function (h) { m.tutup(); Toast.sukses('Impor selesai. Cadangan: ' + h.cadangan); localStorage.removeItem('smsp_branding'); return Sesi.muatBoot().then(function () { Shell.tata = null; ctx.segarkan(); }); }, tampilGalat); });
        };
      }).catch(tampilGalat);
    };
    inp.click();
  }
}
function bukaArsipV13() {
  var m = Modal.buka({ judul: 'Arsip data lama', lebar: 'lebar', isi: '<div class="sk" style="height:200px"></div>' });
  var w = m.el.querySelector('.modal-isi');
  var muat = function () {
    Q('arsip.info', {}, { ttl: 0 }).then(function (d) {
      w.innerHTML = '<p class="redup kecil mb8">Baris lama dipindah ke spreadsheet arsip di folder Arsip. Batas saran: ' + fAngka(d.batas) + ' baris per tab.</p>' +
        tabelRingkas(['Tab', 'Baris', ''], d.tab.map(function (t) { return [esc(t.tab) + (t.disarankan ? ' <span class="pl kuning">disarankan</span>' : ''), fAngka(t.baris), t.baris ? '<button class="aksi-pil" data-ar="' + esc(t.tab) + '">Arsipkan…</button>' : '']; })) +
        '<h4 class="mt24 mb8">Arsip yang sudah dibuat</h4>' + tabelRingkas(['Nama', 'Tab', 'Baris', 'Sampai', ''], (d.arsip || []).map(function (x) { return [esc(x.nama), esc(x.tab), fAngka(x.jumlah), esc(x.sampai || ''), '<button class="aksi-pil" data-ap="' + esc(x.id) + '">Kembalikan</button>']; }));
    }, function (er) { w.innerHTML = '<p class="redup">' + esc(er.message) + '</p>'; });
  };
  muat();
  w.addEventListener('click', function (e) {
    var ar = e.target.closest('[data-ar]'); if (ar) {
      var tab = ar.getAttribute('data-ar'), awal = (function () { var d = keTgl(hariIni()); d.setMonth(d.getMonth() - 6); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); })();
      var m2 = Modal.buka({ judul: 'Arsipkan ' + tab, isi: '<div class="isian"><label>Arsipkan baris sampai tanggal</label><input class="inp" type="date" id="ar-sampai" value="' + awal + '"></div><div id="ar-pra" class="mt16"></div>', kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-garis" id="ar-cek">Periksa</button><button class="btn btn-emas" id="ar-ok" disabled>Arsipkan</button>' });
      $('#ar-cek', m2.el).onclick = function () { var sampai = $('#ar-sampai', m2.el).value; sibuk(this, function () { return T('arsip.buat', { tab: tab, sampai: sampai }).then(function (r) { $('#ar-pra', m2.el).innerHTML = '<p class="kecil"><b>' + fAngka(r.jumlah) + '</b> baris akan dipindah ke arsip, <b>' + fAngka(r.sisa) + '</b> baris tetap di aplikasi. Backup dibuat dulu.</p>'; $('#ar-ok', m2.el).disabled = !r.jumlah; }, tampilGalat); }); };
      $('#ar-ok', m2.el).onclick = function () { var sampai = $('#ar-sampai', m2.el).value; sibuk(this, function () { return T('arsip.buat', { tab: tab, sampai: sampai, jalankan: true }, { batasMs: 300000 }).then(function (r) { m2.tutup(); Data.setelahTulis(); Toast.sukses(fAngka(r.jumlah) + ' baris diarsipkan ke "' + r.nama + '".'); muat(); }, tampilGalat); }); };
      return;
    }
    var ap = e.target.closest('[data-ap]'); if (ap) {
      var id = ap.getAttribute('data-ap');
      sibuk(ap, function () { return T('arsip.pulihkan', { id: id }).then(function (r) {
        if (!r.akan_ditambah) { Toast.info('Semua baris arsip ini sudah ada di aplikasi.'); return; }
        return konfirmasi('Kembalikan ' + fAngka(r.akan_ditambah) + ' baris?', 'Baris dari arsip ditambahkan kembali ke tab ' + r.tab + '. Baris yang sudah ada tidak diubah.', { ya: 'Kembalikan' }).then(function (y) { if (y) return T('arsip.pulihkan', { id: id, jalankan: true }, { batasMs: 300000 }).then(function (h) { Data.setelahTulis(); Toast.sukses(fAngka(h.ditambah) + ' baris dikembalikan.'); muat(); }); });
      }).catch(tampilGalat); });
    }
  });
}

/* ================= BANTUAN SINGKAT DI FORMULIR PENDAFTARAN (tanpa login) ================= */
function bantuanPublik(L, ins) {
  var dok = ins ? 'KTP, NPWP (bila ada), ijazah/sertifikat keahlian, dan pas foto' : 'KTP, Kartu Keluarga, pas foto latar polos, dan dokumen lain yang diminta di langkah Dokumen';
  return '<details class="kartu tipis mb16 bantuan-publik"><summary class="tebal" style="cursor:pointer">' + ik('circle-help', 's16') + ' Cara mengisi formulir ini</summary><ol class="kecil mt8" style="line-height:1.7;padding-left:20px;margin:0">' +
    '<li>Siapkan ' + dok + '. Foto boleh langsung dari kamera ponsel, pastikan terang dan tulisan terbaca.</li>' +
    '<li>Isi data sesuai KTP. Nomor HP cukup diketik 08…; nomor ini dipakai untuk info pelatihan lewat WhatsApp.</li>' +
    '<li>Isian bertanda <span class="wajib">*</span> wajib diisi. Isian Anda tersimpan sementara di perangkat ini, jadi aman bila halaman tertutup.</li>' +
    '<li>Periksa ringkasan di langkah terakhir, centang persetujuan, lalu tekan Kirim. Simpan kode pendaftaran yang muncul.</li>' +
    '<li>NIK yang sudah pernah terdaftar akan diperiksa admin lebih dulu. Data Anda hanya dipakai untuk keperluan pelatihan dan disimpan aman.</li></ol>' +
    (L.wa_admin ? '<a class="btn btn-wa kecil mt8" target="_blank" rel="noopener" href="' + waLink(L.wa_admin, 'Halo admin, saya butuh bantuan mengisi formulir pendaftaran ' + (L.judul || '') + '.') + '">' + ik('message-circle', 's14') + ' Tanya admin lewat WhatsApp</a>' : '') + '</details>';
}

/* ================= WIZARD PEMASANGAN (instalasi baru) ================= */
Router.daftar('penyiapan', {
  judul: 'Penyiapan Awal', sub: 'Langkah pertama setelah aplikasi terpasang', izin: 'pengaturan.ubah',
  render: function (ctx) {
    var s = App.setting || {}, langkah = [
      ['building-2', 'Identitas perusahaan', 'Nama, alamat, kontak, dan kota surat dipakai di kop, sertifikat, dan invoice.', null],
      ['image', 'Logo & tampilan', 'Unggah logo perusahaan lalu pilih tema warna.', '#/pengaturan?tab=identitas'],
      ['mail', 'Email & WhatsApp', 'Atur pengirim email (kode OTP, reset password) dan WhatsApp untuk pemberitahuan.', '#/pengaturan?tab=email'],
      ['pen-line', 'Penanda tangan & stempel', 'Isi pejabat penanda tangan, lalu unggah stempel di Master Data → Stempel.', '#/master'],
      ['database', 'Master data', 'Periksa kejuruan, pendidikan, jenis dokumen, dan pemilik program.', '#/master'],
      ['user-cog', 'Akun admin & staf', 'Buat akun untuk tim Anda dan atur izinnya.', '#/user'],
      ['file-cog', 'Bawa pengaturan dari instalasi lain (opsional)', 'Impor berkas ekspor pengaturan dari perusahaan/instalasi lain.', '#/pengaturan?tab=data']
    ];
    ctx.el.innerHTML = '<div class="kartu"><div class="baris" style="gap:14px;align-items:flex-start"><span class="ubin-ikon emas">' + ik('rocket') + '</span><div class="tumbuh"><h3>Selamat datang!</h3><p class="redup">Lengkapi langkah berikut agar aplikasi siap dipakai. Anda bisa kembali ke halaman ini kapan saja dari menu akun selama penyiapan belum ditandai selesai.</p></div></div></div>' +
      '<div class="kolom jarak-16 mt16">' + langkah.map(function (l, i) {
        return '<section class="kartu"><div class="baris antara" style="gap:12px;flex-wrap:wrap"><div class="baris" style="gap:12px"><span class="hitung">' + (i + 1) + '</span><div><b>' + esc(l[1]) + '</b><div class="redup kecil">' + esc(l[2]) + '</div></div></div>' + (l[3] ? '<a class="btn btn-garis kecil" href="' + l[3] + '">' + ik(l[0], 's16') + ' Buka</a>' : '') + '</div>' +
          (i === 0 ? '<form id="wz-id" class="grid g2 mt16" style="gap:12px" data-tanpa-kapital>' + [['NAMA_PERUSAHAAN', 'Nama perusahaan'], ['SINGKATAN', 'Nama singkat (menu)'], ['ALAMAT', 'Alamat'], ['TELEPON', 'Telepon'], ['EMAIL_KANTOR', 'Email kantor'], ['KOTA_SURAT', 'Kota untuk tanggal surat'], ['DIREKTUR', 'Nama pimpinan'], ['APP_URL', 'Alamat web aplikasi']].map(function (k) { return '<div class="isian"><label>' + k[1] + '</label><input class="inp" name="' + k[0] + '" value="' + esc(s[k[0]] || (k[0] === 'APP_URL' ? location.origin + location.pathname.replace(/index\.html$/, '') : '')) + '"></div>'; }).join('') +
            '<div class="baris" style="grid-column:1/-1;justify-content:flex-end"><button class="btn btn-emas" id="wz-simpan">' + ik('save', 's16') + ' Simpan identitas</button></div></form>' : '') + '</section>';
      }).join('') + '<section class="kartu"><div class="baris antara" style="gap:12px;flex-wrap:wrap"><div><b>Selesai</b><div class="redup kecil">Tandai penyiapan selesai. Halaman ini tidak akan muncul otomatis lagi.</div></div><button class="btn btn-emas" id="wz-selesai">' + ik('circle-check', 's16') + ' Penyiapan selesai</button></div></section></div>';
    $('#wz-simpan', ctx.el).onclick = function (e) {
      e.preventDefault(); var nilai = {}; $$('#wz-id [name]', ctx.el).forEach(function (n) { nilai[n.name] = n.value.trim(); });
      if (!nilai.NAMA_PERUSAHAAN) { Toast.galat('Isi nama perusahaan.'); return; }
      sibuk(this, function () { return T('pengaturan.simpan', { nilai: nilai }).then(function () { localStorage.removeItem('smsp_branding'); return Sesi.muatBoot(); }).then(function () { Shell.tata = null; Toast.sukses('Identitas tersimpan.'); ctx.segarkan(); }, tampilGalat); });
    };
    $('#wz-selesai', ctx.el).onclick = function () { sibuk(this, function () { return T('penyiapan.selesai', {}).then(function () { return Sesi.muatBoot(); }).then(function () { Toast.sukses('Penyiapan selesai. Selamat bekerja!'); location.hash = '#/dashboard'; }, tampilGalat); }); };
  }
});
/* Buka wizard sekali per sesi bila instalasi masih baru */
(function () {
  var asli = Sesi.terapkanBoot;
  Sesi.terapkanBoot = function (b) {
    asli.apply(this, arguments);
    try {
      if (b && b.server && b.server.penyiapan && !sessionStorage.getItem('smsp_wizard') && /^#\/(dashboard|beranda)?$/.test(location.hash || '#/')) { sessionStorage.setItem('smsp_wizard', '1'); setTimeout(function () { location.hash = '#/penyiapan'; }, 0); }
    } catch (e) { }
  };
})();

/* ================= PDF DI PERANGKAT: bookmark per bagian, ZIP per orang, lampiran ================= */
function muatSkrip(src, global) {
  if (window[global]) return Promise.resolve(window[global]);
  return new Promise(function (ok, gagal) {
    var s = document.createElement('script'); s.src = src + '?v=' + VERSI_APP;
    s.onload = function () { window[global] ? ok(window[global]) : gagal(new Error('Pustaka ' + global + ' gagal dimuat.')); };
    s.onerror = function () { s.remove(); gagal(new Error('Pustaka PDF gagal dimuat. Periksa koneksi lalu coba lagi.')); };
    document.head.appendChild(s);
  });
}
function muatPustakaPdf() { return Promise.all([muatSkrip('js/vendor/pdf-lib.min.js', 'PDFLib'), muatSkrip('js/vendor/html-to-image.js', 'htmlToImage')]); }
var MM_PT = 72 / 25.4;
/** Penanda halaman untuk PDF: judul bookmark & kelompok (nama orang untuk ZIP) */
function tandaPdf(judul, grup) { return '<i hidden data-bookmark="' + esc(judul || '') + '"' + (grup ? ' data-grup="' + esc(grup) + '"' : '') + '></i>'; }
function tambahBookmark(pdf, daftar) {
  if (!daftar.length) return;
  var L = PDFLib, ctx = pdf.context, induk = ctx.nextRef(), refs = daftar.map(function () { return ctx.nextRef(); });
  daftar.forEach(function (b, i) {
    var o = { Title: L.PDFHexString.fromText(b.judul), Parent: induk, Dest: ctx.obj([pdf.getPage(b.hal).ref, L.PDFName.of('XYZ'), null, null, null]) };
    if (i > 0) o.Prev = refs[i - 1]; if (i < daftar.length - 1) o.Next = refs[i + 1];
    ctx.assign(refs[i], ctx.obj(o));
  });
  ctx.assign(induk, ctx.obj({ Type: 'Outlines', First: refs[0], Last: refs[refs.length - 1], Count: refs.length }));
  pdf.catalog.set(L.PDFName.of('Outlines'), induk); pdf.catalog.set(L.PDFName.of('PageMode'), L.PDFName.of('UseOutlines'));
}
function tambahLampiranPdf(pdf, lampiran, bookmark) {
  return (lampiran || []).reduce(function (pr, l) {
    return pr.then(function () { return Berkas.ambil(l.id_berkas); }).then(function (b) {
      if (!b || !b.data) return;
      var x = dataUrlKeBytes(b.data); if (!x) return;
      var awal = pdf.getPageCount();
      if (/pdf/.test(x.mime)) return PDFLib.PDFDocument.load(x.bytes, { ignoreEncryption: true }).then(function (src) { return pdf.copyPages(src, src.getPageIndices()); }).then(function (hal) { hal.forEach(function (p) { pdf.addPage(p); }); if (hal.length) bookmark.push({ judul: l.judul, hal: awal }); }, function () { });
      var emb = /png/.test(x.mime) ? pdf.embedPng(x.bytes) : /jpe?g/.test(x.mime) ? pdf.embedJpg(x.bytes) : null; if (!emb) return;
      return emb.then(function (img) { var W = 210 * MM_PT, H = 297 * MM_PT, m = 12 * MM_PT, s = Math.min((W - 2 * m) / img.width, (H - 2 * m) / img.height, 1.5), p = pdf.addPage([W, H]); p.drawImage(img, { x: (W - img.width * s) / 2, y: (H - img.height * s) / 2, width: img.width * s, height: img.height * s }); bookmark.push({ judul: l.judul, hal: awal }); });
    }).catch(function () { });
  }, Promise.resolve());
}
/** Ambil gambar setiap lembar di layar cetak, susun menjadi PDF (atau ZIP berisi PDF per orang). */
function unduhPdfCetak(el, o, mode, tombol) {
  var lembar = $$('.cetak-area .lembar', el).filter(function (l) { return !l.querySelector('[data-tanpa-pdf]'); }); if (!lembar.length) { Toast.galat('Tidak ada halaman.'); return; }
  var asli = tombol.innerHTML, kabar = function (t) { tombol.innerHTML = ik('loader', 's14') + ' ' + t; };
  tombol.disabled = true; kabar('Menyiapkan…');
  var halaman = [];
  muatPustakaPdf().then(function () {
    var px = lembar.length > 30 ? 1.5 : 2;
    return lembar.reduce(function (pr, l, i) {
      return pr.then(function () {
        kabar('Halaman ' + (i + 1) + '/' + lembar.length);
        var w = parseFloat(l.style.width) || 210, h = parseFloat(l.style.height) || 297, t = l.querySelector('[data-bookmark]');
        return htmlToImage.toJpeg(l, { quality: .88, pixelRatio: px, backgroundColor: '#ffffff', style: { margin: '0', boxShadow: 'none', transform: 'none' } }).then(function (u) {
          halaman.push({ jpg: dataUrlKeBytes(u).bytes, w: w, h: h, judul: t ? t.getAttribute('data-bookmark') : '', grup: t ? t.getAttribute('data-grup') || '' : '' });
        });
      });
    }, Promise.resolve());
  }).then(function () {
    var buatPdf = function (hal, lampiran) {
      return PDFLib.PDFDocument.create().then(function (pdf) {
        pdf.setTitle(o.judul || 'Dokumen'); pdf.setCreator(App.set('NAMA_APLIKASI') || 'Sistem Manajemen Siswa'); pdf.setProducer(App.set('NAMA_PERUSAHAAN') || '');
        var bm = [];
        return hal.reduce(function (pr, h) { return pr.then(function () { return pdf.embedJpg(h.jpg).then(function (img) { var p = pdf.addPage([h.w * MM_PT, h.h * MM_PT]); p.drawImage(img, { x: 0, y: 0, width: h.w * MM_PT, height: h.h * MM_PT }); if (h.judul) bm.push({ judul: h.judul, hal: pdf.getPageCount() - 1 }); }); }); }, Promise.resolve())
          .then(function () { return tambahLampiranPdf(pdf, lampiran, bm); })
          .then(function () { tambahBookmark(pdf, bm); return pdf.save(); });
      });
    };
    var nama = namaBerkasAman((o.pdf && o.pdf.nama) || o.judul || 'Dokumen');
    if (mode === 'pdf') { kabar('Menyusun PDF…'); return buatPdf(halaman, o.pdf && o.pdf.lampiran).then(function (b) { unduhBlob(new Blob([b], { type: 'application/pdf' }), nama + '.pdf'); Toast.sukses('PDF diunduh (' + halaman.length + ' halaman).'); }); }
    var grup = {}, urut = [];
    halaman.forEach(function (h) { var g = h.grup || ''; if (!grup[g]) { grup[g] = []; urut.push(g); } grup[g].push(h); });
    var berkas = [], nomor = 0;
    return urut.reduce(function (pr, g) { return pr.then(function () { kabar('PDF ' + (++nomor) + '/' + urut.length); return buatPdf(grup[g]).then(function (b) { berkas.push({ n: namaBerkasAman(g || (o.pdf && o.pdf.namaBersama) || 'Bersama') + '.pdf', d: b }); }); }); }, Promise.resolve())
      .then(function () { unduhBlob(Zip.buat(berkas), nama + '.zip'); Toast.sukses(berkas.length + ' PDF dikemas dalam ZIP.'); });
  }).catch(function (er) { console.error(er); Toast.galat((er && er.message) || 'PDF gagal dibuat.'); })
    .then(function () { tombol.disabled = false; tombol.innerHTML = asli; });
}

/* ================= PAKET BERKAS: absensi instruktur, tanda terima, formulir dari Template Dokumen ================= */
var PAKET_V13 = [['hadir-ins', 'Daftar hadir instruktur', 0], ['uang-saku', 'Tanda terima uang saku', 0], ['perlengkapan', 'Tanda terima perlengkapan', 0]];
function tandaiPdfHal(x, judul, grup) { var t = tandaPdf(judul, grup); return typeof x === 'string' ? t + x : Object.assign({}, x, { isi: t + x.isi }); }
function pilihFormulirPaket() { return Sesi.boleh('template.cetak') ? '<div class="isian mt16" id="pk-form-wadah" hidden><label>Formulir dari Template Dokumen (opsional)</label><select class="inp" id="pk-form"><option value="">Tanpa formulir</option></select><span class="redup kecil">Template berlatar gambar/PDF yang sudah dikunci, per siswa atau per program.</span></div>' : ''; }
function isiFormulirPaket(el) {
  var s = $('#pk-form', el); if (!s) return;
  Q('tdok.list', {}).then(function (d) {
    var t = (d.template || []).filter(function (x) { return x.engine === 'latar' && x.status === 'Siap' && (x.lingkup === 'siswa' || x.lingkup === 'program'); });
    if (!t.length) return; s.innerHTML += t.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.nama) + ' (' + (x.lingkup === 'siswa' ? 'per siswa' : 'per program') + ')</option>'; }).join('');
    $('#pk-form-wadah', el).hidden = false; s._tpl = t;
  }, function () { });
}
function formulirPaketData(el, p, aktif) {
  var s = $('#pk-form', el); if (!s || !s.value) return null;
  var t = (s._tpl || []).filter(function (x) { return x.id === s.value; })[0]; if (!t) return null;
  var ids = t.lingkup === 'program' ? [p.id] : aktif.map(function (x) { return x.id; }), kelompok = []; for (var i = 0; i < ids.length; i += 50) kelompok.push(ids.slice(i, i + 50));
  var semua = { dokumen: [], tpl: t, perOrang: t.lingkup === 'siswa' };
  return kelompok.reduce(function (pr, k) {
    return pr.then(function () { return T('tdok.siapkan', { id: t.id, ids: k, gabung: false }); }).then(function (r) { return T('tdok.nilai', { id: t.id, ids_terbit: r.dokumen.map(function (x) { return x.id; }), id_program: p.id }); })
      .then(function (h) { semua.dokumen = semua.dokumen.concat(h.dokumen); semua.latar = h.latar; semua.kertas = h.kertas; semua.orientasi = h.orientasi; semua.elemen = h.elemen; });
  }, Promise.resolve()).then(function () { return semua; });
}
function halamanAbsensiInstruktur(p, r) {
  var ins = (r.orang || []).filter(function (x) { return x.jenis === 'Instruktur'; })[0];
  if (!ins) return [kopPelatihan(p) + judulDok('DAFTAR HADIR INSTRUKTUR', esc(p.nama)) + '<p>Program ini belum memiliki ' + esc(istilah('INSTRUKTUR').toLowerCase()) + '.</p>'];
  return bagiHalaman(r.hari, 14).map(function (blok, bi, semua) {
    return (bi ? '' : tandaPdf('Daftar hadir instruktur')) + kopPelatihan(p) + judulDok('DAFTAR HADIR ' + istilah('INSTRUKTUR').toUpperCase(), esc(p.nama) + (bi ? ' (lanjutan)' : '')) + (bi ? '' : infoProgram(p)) +
      '<table><thead><tr><th style="width:1cm">No</th><th>Hari, tanggal</th><th>Nama</th><th style="width:2cm">Masuk</th><th style="width:2cm">Pulang</th><th style="width:2.2cm">Kehadiran</th><th style="width:4.5cm">Tanda tangan</th></tr></thead><tbody>' +
      blok.map(function (t, i) { var c = (r.sel || {})[ins.id + '|' + t] || {}; return '<tr style="height:.85cm"><td class="c">' + (bi * 14 + i + 1) + '</td><td>' + fTgl(t, 'hari') + '</td><td>' + esc(ins.nama) + '</td><td class="c">' + esc(c.masuk || '') + '</td><td class="c">' + esc(c.pulang || '') + '</td><td class="c">' + esc({ H: 'Hadir', I: 'Izin', S: 'Sakit', A: 'Alpa' }[c.k] || '') + '</td><td>' + (ins.id_ttd && c.k === 'H' ? '<img alt="" data-berkas="' + esc(ins.id_ttd) + '" style="max-height:.7cm">' : '') + '</td></tr>'; }).join('') + '</tbody></table>' +
      (bi === semua.length - 1 ? '<div style="display:flex;justify-content:flex-end;margin-top:14pt;font-size:10pt"><div style="text-align:center;min-width:6cm">' + esc(kotaSurat()) + (kotaSurat() ? ', ' : '') + '…………………<br>Mengetahui,<div style="height:1.8cm"></div><b>(' + esc(App.set('DIREKTUR') || '………………………') + ')</b></div></div>' : '');
  });
}
function halamanTandaTerima(p, aktif, jenis) {
  var uang = jenis === 'uang', judul = uang ? 'TANDA TERIMA UANG SAKU' : 'TANDA TERIMA PERLENGKAPAN', per = 13;
  return bagiHalaman(aktif, per).map(function (blok, bi, semua) {
    return (bi ? '' : tandaPdf(uang ? 'Tanda terima uang saku' : 'Tanda terima perlengkapan')) + kopPelatihan(p) + judulDok(judul, esc(p.nama) + (bi ? ' (lanjutan)' : '')) + (bi ? '' : infoProgram(p)) +
      '<table><thead><tr><th style="width:1cm">No</th><th>Nama</th><th style="width:4cm">NIK</th>' + (uang ? '<th style="width:3.4cm">Jumlah (Rp)</th>' : '<th>Perlengkapan</th><th style="width:2cm">Ukuran</th>') + '<th style="width:3cm">Tanggal</th><th style="width:4.2cm">Tanda tangan</th></tr></thead><tbody>' +
      blok.map(function (s, i) { var n = bi * per + i + 1; return '<tr style="height:.9cm"><td class="c">' + n + '</td><td>' + esc(s.nama) + '</td><td>' + esc(s.nik_samar || '') + '</td>' + (uang ? '<td></td>' : '<td></td><td></td>') + '<td></td><td style="font-size:8pt;vertical-align:' + (n % 2 ? 'top' : 'bottom') + '">' + n + '.</td></tr>'; }).join('') + '</tbody></table>' +
      (bi === semua.length - 1 ? '<div style="display:flex;justify-content:space-between;margin-top:14pt;font-size:10pt"><div style="text-align:center;min-width:6cm">Yang menyerahkan,<div style="height:1.8cm"></div>(………………………………)</div><div style="text-align:center;min-width:6cm">' + esc(kotaSurat()) + (kotaSurat() ? ', ' : '') + '…………………<br>Mengetahui,<div style="height:1.8cm"></div><b>(' + esc(App.set('DIREKTUR') || '………………………') + ')</b></div></div>' : '');
  });
}
function halamanPaketV13(pilih, p, aktif, h, o) {
  var hal = [];
  if (pilih.indexOf('hadir-ins') > -1 && h[3]) hal = hal.concat(halamanAbsensiInstruktur(p, h[3]));
  if (pilih.indexOf('uang-saku') > -1) hal = hal.concat(halamanTandaTerima(p, aktif, 'uang'));
  if (pilih.indexOf('perlengkapan') > -1) hal = hal.concat(halamanTandaTerima(p, aktif, 'barang'));
  var f = h[4];
  if (f && f.dokumen && f.dokumen.length) {
    var info = { kertas: KERTAS[f.kertas] ? f.kertas : 'A4', orientasi: f.orientasi, id_latar: f.latar }, u = ukuranLatar(info), ui = o.ukuranIsi ? o.ukuranIsi(f.orientasi) : o, sk = Math.min(1, ui.lebarIsi / u.w, ui.tinggiIsi / u.h);
    f.dokumen.forEach(function (dk) {
      var nm = f.perOrang ? String(dk.judul || '').replace(/^.* - /, '') : '';
      hal.push({ isi: tandaPdf(f.tpl.nama + (nm ? ' ' + nm : ''), nm) + '<div style="width:' + u.w + 'mm;height:' + u.h + 'mm;transform:scale(' + sk.toFixed(4) + ');transform-origin:top left">' + htmlHalamanLatar(info, f.elemen, dk.nilai, Object.assign({ qr: qrSvgTepi(urlVerifikasi(dk.kode), 240) }, dk.gambar)) + '</div>', orientasi: f.orientasi });
    });
  }
  return hal;
}

/* ================= BERKAS LENGKAP INSTRUKTUR: data + CV + lampiran dalam satu PDF ================= */
function berkasLengkapInstruktur(d, id, btn) {
  sibuk(btn, function () {
    var dok = (d.dokumen || []).concat((d.sertifikasi || []).filter(function (x) { return x.id_berkas; }).map(function (x) { return { jenis: 'Sertifikat ' + x.jenis + (x.nomor ? ' ' + x.nomor : ''), id_berkas: x.id_berkas }; }));
    return Promise.all([Q('cv.data', { id: id, jenis: 'Instruktur' }, { paksa: true }).catch(function () { return null; })].concat(dok.map(function (x) { return Berkas.ambil(x.id_berkas); }))).then(function (h) {
      var cv = h[0], berkas = h.slice(1), gambar = [], lampiran = [];
      dok.forEach(function (x, i) { var b = berkas[i]; if (!b || !b.data) return; if (/^data:image\//.test(b.data)) gambar.push(x); else if (/^data:application\/pdf/.test(b.data)) lampiran.push({ judul: x.jenis, id_berkas: x.id_berkas }); });
      var baris = function (l, v) { return '<tr><td style="width:5cm;background:#F3F4F6">' + esc(l) + '</td><td>' + (v == null || v === '' ? '–' : v) + '</td></tr>'; };
      var bio = tandaPdf('Data ' + istilah('INSTRUKTUR').toLowerCase()) + kopSurat('', 'surat') + judulDok('DATA ' + istilah('INSTRUKTUR').toUpperCase(), esc(d.nama)) +
        '<div style="display:flex;gap:14pt;align-items:flex-start"><table style="flex:1">' + baris('Nama', esc(d.nama)) + baris('NIK', esc(d.nik_samar)) + baris('NPWP', esc(d.npwp_samar)) + baris('Tempat, tanggal lahir', esc(d.tempat_lahir || '') + ', ' + fTgl(d.tanggal_lahir)) + baris('Jenis kelamin', esc(d.jenis_kelamin)) +
        baris('Pendidikan', esc(d.pendidikan)) + baris('Bidang keahlian', esc(Array.isArray(d.bidang) ? d.bidang.join(', ') : (d.bidang || ''))) + baris('No. HP', esc(d.no_hp ? '+' + d.no_hp : '')) + baris('Email', esc(d.email)) + baris('Alamat', esc([d.alamat, d.kab_kota, d.provinsi].filter(Boolean).join(', '))) +
        baris('Sertifikasi', esc((d.sertifikasi || []).map(function (s) { return s.jenis + (s.nomor ? ' (' + s.nomor + ')' : ''); }).join(', '))) + baris(istilah('PROGRAM') + ' yang diajar', esc((d.program || []).map(function (p) { return p.nama; }).join(', '))) + '</table>' +
        (d.foto ? '<img alt="" data-berkas="' + esc(d.foto) + '" style="width:3cm;height:4cm;object-fit:cover;border:1px solid #D1D5DB">' : '') + '</div>' +
        '<p style="font-size:9pt;color:#4B5563;margin-top:10pt">Lampiran: ' + esc(dok.map(function (x) { return x.jenis; }).join(', ') || 'tidak ada') + '.</p>';
      Cetak.buka({ judul: 'Berkas lengkap ' + d.nama, opsi: { orientasi: 'portrait' }, pdf: { nama: 'Berkas ' + istilah('INSTRUKTUR') + ' ' + d.nama, lampiran: lampiran }, halaman: function (o) {
        var hal = [bio];
        if (cv) { var pc = ambilPilihanCv(); hal.push(tandaPdf('CV') + pasHalaman(o, htmlCv(cv, (cv.pilihan && cv.pilihan.tpl) || pc.tpl, (cv.pilihan && cv.pilihan.warna) || pc.warna, true))); }
        gambar.forEach(function (x) { hal.push(tandaPdf(x.jenis) + '<div style="font:600 10pt Inter;margin-bottom:6pt">' + esc(x.jenis) + '</div><img alt="" data-berkas="' + esc(x.id_berkas) + '" style="max-width:100%;max-height:' + (o.tinggiIsi - 12) + 'mm;display:block;margin:0 auto;object-fit:contain">'); });
        if (lampiran.length) hal.push('<i hidden data-tanpa-pdf></i><div style="padding-top:40mm;text-align:center;color:#4B5563">' + lampiran.length + ' lampiran PDF (' + esc(lampiran.map(function (l) { return l.judul; }).join(', ')) + ') ikut digabung saat menekan <b>Unduh PDF</b>.</div>');
        return hal;
      } });
    }, tampilGalat);
  });
}
