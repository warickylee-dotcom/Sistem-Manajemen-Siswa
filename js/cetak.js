/* =========================================================
   cetak.js — dokumen cetak & PDF (pratinjau dulu): nominatif (16 orang/halaman landscape),
   daftar hadir per tanggal, laporan foto 2 kolom × 3, sertifikat ber-QR, invoice, kwitansi ber-QR,
   paket berkas sekali klik, dan CV otomatis (galeri template + warna aksen + kunci akses).
   ========================================================= */
'use strict';
function urlVerifikasi(kode) { var base = App.set('APP_URL') || (location.origin + location.pathname); return base.replace(/\/+$/, '').replace(/\/index\.html$/, '') + '/#/verifikasi/' + kode; }
function logoPemilik(p) { return p ? (p.pemilik_data && p.pemilik_data.id_logo) || p.id_logo_pemilik || '' : ''; }
function kopPelatihan(p) { return kopSurat('', 'pelatihan', { pemilik: logoPemilik(p), set: p && p.set_logo, kopPemilik: p ? (p.pemilik_data && p.pemilik_data.id_kop) || p.id_kop_pemilik || '' : '' }); }   // v1.4.0: kop gambar instansi pemilik
function judulDok(j, sub) { return '<div style="text-align:center;margin:4pt 0 10pt"><b style="font-size:13pt;letter-spacing:.5pt">' + esc(j) + '</b>' + (sub ? '<div style="font-size:9.5pt;margin-top:2pt">' + sub + '</div>' : '') + '</div>'; }
function infoProgram(p) {
  return '<table style="width:auto;margin-bottom:8pt;border:0"><tbody>' + [['Program', p.nama], ['Kejuruan', p.kejuruan], ['Tanggal', fTgl(p.mulai) + ' s.d. ' + fTgl(p.selesai)], ['Jam Pelatihan', (p.jp || '–') + ' JP · ' + (p.jumlah_hari || (p.hari_list || []).length) + ' hari'], ['Lokasi', p.lokasi]].map(function (r) { return '<tr><td style="border:0;padding:1pt 6pt 1pt 0">' + r[0] + '</td><td style="border:0;padding:1pt 4pt">:</td><td style="border:0;padding:1pt 0"><b>' + esc(r[1] || '–') + '</b></td></tr>'; }).join('') + '</tbody></table>';
}
function bagiHalaman(arr, n) { var o = []; for (var i = 0; i < arr.length; i += n) o.push(arr.slice(i, i + n)); return o.length ? o : [[]]; }

/* ================= NOMINATIF ================= */
function halamanNominatif(p, peserta, o) {
  var per = o.orientasi === 'landscape' ? 16 : 24, kol = ['No', 'Nama', 'NIK', 'Jenis Kelamin', 'Tempat Lahir', 'Tanggal Lahir', 'Umur', 'Pendidikan', 'Alamat', 'No. HP', 'Status'];
  return bagiHalaman(peserta, per).map(function (blok, hi) {
    return (hi === 0 ? kopPelatihan(p) + judulDok('DAFTAR NOMINATIF PESERTA') + infoProgram(p) : '<div style="font-size:9pt;margin-bottom:6pt"><b>' + esc(p.nama) + '</b> — lanjutan</div>') +
      '<table class="ringkas"><thead><tr>' + kol.map(function (k) { return '<th>' + k + '</th>'; }).join('') + '</tr></thead><tbody>' + blok.map(function (s, i) {
        return '<tr><td class="c">' + (hi * per + i + 1) + '</td><td>' + esc(s.nama) + '</td><td class="c">' + esc(s.nik_samar || '') + '</td><td class="c">' + esc(s.jenis_kelamin === 'Perempuan' ? 'P' : 'L') + '</td><td class="c">' + esc(s.tempat_lahir || '') + '</td><td class="c">' + fTgl(s.tanggal_lahir) + '</td><td class="c">' + (s.umur || '') + '</td><td class="c">' + esc(s.pendidikan || '') + '</td><td class="alamat">' + esc(s.alamat_ktp || '') + (s.kab_kota ? ', ' + esc(s.kab_kota) : '') + '</td><td class="c">' + (s.no_hp ? '0' + String(s.no_hp).replace(/^62/, '') : '') + '</td><td class="c">' + esc(s.status || '') + '</td></tr>';
      }).join('') + '</tbody></table>' + (hi === Math.ceil(peserta.length / per) - 1 || !peserta.length ? blokTtd(p) : '');
  });
}
function kotaSurat() { return App.set('KOTA_SURAT') || String(App.set('ALAMAT') || '').split(',').pop().replace(/^\s*(kec(amatan)?\.?|kel(urahan)?\.?|kota|kab(upaten)?\.?)\s+/i, '').trim(); }
function blokTtd(p, kiri) {
  var n = App.sekarang(), stc = typeof Cetak !== 'undefined' ? Cetak.stAktif : null;
  var inst = esc((typeof instansiProgram === 'function' && instansiProgram(p)) || App.set('NAMA_PERUSAHAAN'));   // v1.4.7: nama instansi pemilik program bila ada
  var bungkus = function (isi) { return '<div style="display:flex;justify-content:' + (kiri ? 'space-between' : 'flex-end') + ';margin-top:16pt;font-size:10pt">' + (kiri || '') + isi + '</div>'; };
  /* v1.4.0: bila penanda tangan dipilih di layar cetak, blok ini memakai nama, jabatan, gambar tanda tangan & titik stempel */
  if (stc && stc.ttd) return bungkus(blokTandaTangan(stc, { atas: esc(kotaSurat()) + ', ' + fTgl(n.ymd) + '<br>' + inst, ukuran: '10pt' }));
  /* v1.4.7: "Tanpa tanda tangan" dipilih → tidak ada blok tempat, tanggal, instansi, dan nama sama sekali */
  if (stc && stc.bisaTtd && stc.bolehStempel) return kiri ? bungkus('') : '';
  return bungkus('<div style="text-align:center;min-width:6cm">' + esc(kotaSurat()) + ', ' + fTgl(n.ymd) + '<br>' + inst + '<div style="height:2cm"></div><b><u>' + esc(App.set('DIREKTUR') || '(.................................)') + '</u></b><br>Pimpinan</div>');
}
function cetakNominatif(p) {
  var aktif = p.peserta_list.filter(function (s) { return s.status !== 'Ditolak' && s.status !== 'Mengundurkan diri'; });
  var pil = { status: 'aktif' }, saring = function () { return pil.status === 'aktif' ? aktif : aktif.filter(function (s) { return s.status === pil.status; }); };
  Cetak.buka({ judul: 'Nominatif — ' + p.nama, opsi: { orientasi: 'landscape' }, alat: '<select class="inp kecil" data-pil="status"><option value="aktif">Semua peserta aktif</option><option>Diterima</option><option>Lulus</option></select><label class="cek kecil"><input type="checkbox" data-pil="cv"> Sertakan CV</label>',
    ubah: function (e, o) {
      var k = e.target.getAttribute('data-pil'); if (k === 'status') pil.status = e.target.value;
      if (k === 'cv') { pil.cv = e.target.checked; if (pil.cv) { o.orientasi = 'portrait'; var so = document.querySelector('.cetak-layar [data-o="orientasi"]'); if (so) so.value = 'portrait'; muatCvSemua(saring()).then(function (h) { pil.cvData = h; layar.segarkan(); }); } }
    },
    halaman: function (o) { var hal = halamanNominatif(p, saring(), o), pc = ambilPilihanCv(); if (pil.cv && pil.cvData) pil.cvData.forEach(function (c) { hal.push(pasHalaman(o, htmlCv(c, pc.tpl, pc.warna, true))); }); return hal; },
    xlsx: function () { Xlsx.unduh(p.nama + '-' + p.kejuruan + '-' + (p.jp || 0) + 'JP-' + saring().length + 'peserta', 'Nominatif', ['No', 'Nama', 'NIK', 'Jenis Kelamin', 'Tempat Lahir', 'Tanggal Lahir', 'Umur', 'Pendidikan', 'Alamat', 'Kabupaten/Kota', 'No. HP', 'Email', 'Status'], saring().map(function (s, i) { return [i + 1, s.nama, s.nik_samar, s.jenis_kelamin, s.tempat_lahir, fTgl(s.tanggal_lahir), s.umur, s.pendidikan, s.alamat_ktp, s.kab_kota, s.no_hp ? '0' + String(s.no_hp).replace(/^62/, '') : '', s.email, s.status]; })); } });
  var layar = { segarkan: function () { var x = document.querySelector('.cetak-layar [data-o="kertas"]'); if (x) x.dispatchEvent(new Event('change', { bubbles: true })); } };
}
function muatCvSemua(daftar) { Toast.info('Menyusun CV ' + daftar.length + ' peserta…'); return Promise.all(daftar.map(function (s) { return Q('cv.data', { id: s.id, jenis: 'Siswa' }); })); }

/* ================= DAFTAR HADIR ================= */
function dialogDaftarHadir(p) {
  var orang = p.peserta_list.filter(function (s) { return s.status !== 'Ditolak' && s.status !== 'Mengundurkan diri'; }).map(function (s) { return { id: s.id, nama: s.nama, jenis: 'Siswa' }; });
  if (p.instruktur_data) orang.push({ id: p.instruktur_data.id, nama: p.instruktur_data.nama, jenis: 'Instruktur', id_ttd: p.instruktur_data.id_ttd });
  cetakDaftarHadir(p, p.hari_list, orang, p.hari_list.indexOf(hariIni()) > -1 ? hariIni() : p.hari_list[0], { sel: {} }, true);
}
function cetakDaftarHadir(p, hari, orang, tgl, d, semua) {
  var pil = { tgl: semua ? 'semua' : tgl };
  Cetak.buka({ judul: 'Daftar hadir — ' + p.nama, opsi: { orientasi: 'portrait' }, alat: '<select class="inp kecil" data-pil="tgl">' + (semua ? '<option value="semua">Semua hari (' + hari.length + ')</option>' : '') + hari.map(function (h, i) { return '<option value="' + h + '"' + (h === pil.tgl ? ' selected' : '') + '>Hari ke-' + (i + 1) + ' · ' + fTgl(h, 'pendek') + '</option>'; }).join('') + '</select>',
    ubah: function (e) { if (e.target.getAttribute('data-pil') === 'tgl') pil.tgl = e.target.value; },
    halaman: function (o) {
      var per = o.orientasi === 'landscape' ? 16 : 22, siswa = orang.filter(function (x) { return x.jenis !== 'Instruktur'; }), ins = orang.filter(function (x) { return x.jenis === 'Instruktur'; })[0];
      var tanggal = pil.tgl === 'semua' ? hari : [pil.tgl], out = [];
      tanggal.forEach(function (t) {
        var ke = hari.indexOf(t) + 1;
        bagiHalaman(siswa, per).forEach(function (blok, hi, semuaBlok) {
          out.push(kopPelatihan(p) + judulDok('DAFTAR HADIR PESERTA', 'Hari ke-' + ke + ' · ' + fTgl(t, 'hari')) + (hi === 0 ? infoProgram(p) : '') + '<table><thead><tr><th style="width:1cm">No</th><th>Nama</th><th style="width:1.6cm">Hadir</th><th colspan="2">Tanda Tangan</th></tr></thead><tbody>' +
            blok.map(function (s, i) { var n = hi * per + i + 1, c = (d.sel || {})[s.id + '|' + t] || {}; return '<tr style="height:' + (o.orientasi === 'landscape' ? '0.82cm' : '0.9cm') + '"><td class="c">' + n + '</td><td>' + esc(s.nama) + '</td><td class="c">' + esc(c.k || '') + '</td><td style="width:3.2cm;vertical-align:top;font-size:7pt">' + (n % 2 ? n + '.' : '') + '</td><td style="width:3.2cm;vertical-align:top;font-size:7pt">' + (n % 2 ? '' : n + '.') + '</td></tr>'; }).join('') + '</tbody></table>' +
            (hi === semuaBlok.length - 1 ? '<div style="display:flex;justify-content:flex-end;margin-top:14pt;font-size:10pt"><div style="text-align:center;min-width:6cm">' + esc(istilah('INSTRUKTUR')) + '<div style="height:1.8cm;display:flex;align-items:center;justify-content:center">' + (ins && ins.id_ttd ? '<img data-berkas="' + ins.id_ttd + '" alt="" style="max-height:1.6cm;max-width:4.5cm">' : '') + '</div><b><u>' + esc(ins ? ins.nama : '(.................................)') + '</u></b></div></div>' : ''));
        });
      });
      return out;
    } });
}

/* ================= LAPORAN FOTO ================= */
function cetakLaporanFoto(d) {
  var pil = { item: 'semua' };
  Cetak.buka({ judul: 'Laporan foto — ' + d.program.nama, alat: '<select class="inp kecil" data-pil="item"><option value="semua">Semua item</option>' + d.item.map(function (i) { return '<option>' + esc(i) + '</option>'; }).join('') + '</select>',
    ubah: function (e) { if (e.target.getAttribute('data-pil') === 'item') pil.item = e.target.value; },
    halaman: function () {
      var out = [], items = pil.item === 'semua' ? d.item : [pil.item];
      items.forEach(function (it) {
        var foto = d.foto.filter(function (f) { return f.item === it; }).sort(function (a, b) { return a.hari_ke - b.hari_ke || String(a.waktu).localeCompare(String(b.waktu)); });
        if (!foto.length) return;
        var judul = /kegiatan/i.test(it) ? 'LAPORAN KEGIATAN PELATIHAN' : /konsumsi/i.test(it) ? 'LAPORAN SERAH TERIMA KONSUMSI' : 'LAPORAN SERAH TERIMA ' + it.toUpperCase();
        bagiHalaman(foto, 6).forEach(function (blok, hi) {
          var nama = function (id) { return (d.peserta.filter(function (s) { return s.id === id; })[0] || {}).nama || ''; };
          out.push(kopSurat('', 'laporan', { pemilik: logoPemilik(d.program), set: d.program && d.program.set_logo }) + judulDok(judul, esc(d.program.nama) + (hi ? ' (lanjutan)' : '')) + (hi === 0 ? infoProgram(d.program) : '') +
            '<div class="foto-grid">' + blok.map(function (f) { return '<figure><img alt="" data-berkas="' + f.id_foto + '"><figcaption>Hari ke-' + f.hari_ke + ' · ' + fTgl(f.tanggal, 'pendek') + ' · ' + fJam(f.waktu) + (f.id_siswa ? ' · ' + esc(nama(f.id_siswa)) : '') + '<br>' + esc(d.program.nama) + (d.program.instruktur ? ' · ' + esc(d.program.instruktur) : '') + ' · ' + esc(d.program.lokasi || '') + '</figcaption></figure>'; }).join('') + '</div>');
        });
      });
      return out.length ? out : ['<p>Belum ada foto untuk dicetak.</p>'];
    } });
}

/* ================= SERTIFIKAT ================= */
/* ================= SERTIFIKAT: bawaan & desain dari studio ================= */
var FONT_SERTIFIKAT = ['Plus Jakarta Sans', 'Inter', 'Playfair Display', 'Cinzel', 'Great Vibes', 'Georgia', 'Times New Roman', 'Arial'].concat(['Montserrat', 'Poppins', 'Roboto', 'Open Sans', 'Lato', 'Raleway', 'Oswald', 'Merriweather', 'Lora', 'Libre Baskerville', 'Cormorant Garamond', 'EB Garamond', 'Dancing Script', 'Pinyon Script', 'Alex Brush', 'Calibri', 'Cambria', 'Tahoma', 'Verdana', 'Book Antiqua', 'Courier New']);   // v1.4.2: pilihan huruf bertambah
FONT_SERTIFIKAT.forEach(function (f) { if (typeof FONT_DOKUMEN !== 'undefined' && FONT_DOKUMEN.indexOf(f) < 0) FONT_DOKUMEN.push(f); });
function muatFontSertifikat() {
  if (document.getElementById('font-srt')) return;
  var l = document.createElement('link'); l.id = 'font-srt'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Great+Vibes&family=Playfair+Display:ital,wght@0,400;0,700;1,400' +
    ['Montserrat', 'Poppins', 'Roboto', 'Open+Sans', 'Lato', 'Raleway', 'Oswald', 'Merriweather', 'Libre+Baskerville', 'Cormorant+Garamond', 'EB+Garamond', 'Dancing+Script'].map(function (f) { return '&family=' + f + ':wght@400;700'; }).join('') +
    '&family=Lora:ital,wght@0,400;0,700;1,400&family=Pinyon+Script&family=Alex+Brush&display=swap';   // v1.4.2
  document.head.appendChild(l);
}
/** Isian yang bisa dipakai di teks desain: {nama} {nomor} {program} … */
var ISIAN_SERTIFIKAT = [['nama', 'Nama peserta'], ['nomor', 'Nomor sertifikat'], ['program', 'Nama program'], ['kejuruan', 'Kejuruan'], ['jp', 'Jam pelatihan'], ['mulai', 'Tanggal mulai'], ['selesai', 'Tanggal selesai'],
  ['tanggal_terbit', 'Tanggal terbit'], ['lokasi', 'Lokasi'], ['skema', 'Skema kompetensi'], ['instruktur', 'Instruktur'], ['tempat_lahir', 'Tempat lahir'], ['tanggal_lahir', 'Tanggal lahir'], ['perusahaan', 'Perusahaan'], ['kota', 'Kota']];
function nilaiSertifikat(c) {
  return { nama: c.nama, nomor: c.nomor, program: c.program, kejuruan: c.kejuruan, jp: c.jp, mulai: fTgl(c.mulai), selesai: fTgl(c.selesai), tanggal_terbit: fTgl(c.tanggal_terbit), lokasi: c.lokasi, skema: c.skema,
    instruktur: c.instruktur, tempat_lahir: c.tempat_lahir, tanggal_lahir: c.tanggal_lahir ? fTgl(c.tanggal_lahir) : '', perusahaan: App.set('NAMA_PERUSAHAAN'), kota: kotaSurat() };
}
function isiTeksSrt(teks, v) { return esc(teks).replace(/\{(\w+)\}/g, function (m, k) { var x = v[k] !== undefined ? v[k] : v[k.toLowerCase()]; return x !== undefined && x !== null && x !== '' ? esc(x) : ''; }).replace(/\n/g, '<br>'); }   // v1.4.8: {Nama} = {nama}
/** Satu halaman sertifikat dari desain studio. Posisi dalam mm dari sudut kiri atas kertas. */
function halamanDesain(d, c, opsi) {
  opsi = opsi || {}; var v = nilaiSertifikat(c), t = d.penanda_tangan || {};
  var latar = d.latarUrl ? ' src="' + d.latarUrl + '"' : d.id_latar ? ' data-berkas="' + esc(d.id_latar) + '"' : '';
  var h = '<div class="srt-desain" data-tanpa-stempel>' + (latar ? '<img alt=""' + latar + ' class="srt-latar">' : '');
  (d.elemen || []).forEach(function (e, i) {
    if (e.tampil === false) return;   // v1.4.7: elemen yang disembunyikan juga hilang dari kertas editor (tetap ada di daftar elemen)
    var gaya = 'left:' + (Number(e.x) || 0) + 'mm;top:' + (Number(e.y) || 0) + 'mm;width:' + (Number(e.w) || 50) + 'mm;';
    var at = ' class="srt-el' + (opsi.pilih === i ? ' dipilih' : '') + '"' + (opsi.editor ? ' data-el="' + i + '"' : '');
    var huruf = FONT_SERTIFIKAT.indexOf(e.huruf) > -1 ? e.huruf : 'Plus Jakarta Sans', warna = /^#[0-9a-f]{3,8}$/i.test(e.warna || '') ? e.warna : '#111827';
    var tulis = 'font-family:\'' + huruf + '\',serif;font-size:' + (Number(e.ukuran) || 12) + 'pt;font-weight:' + (e.tebal ? 700 : 400) + ';font-style:' + (e.miring ? 'italic' : 'normal') + ';color:' + warna + ';text-align:' + (['left', 'center', 'right'].indexOf(e.rata) > -1 ? e.rata : 'center') + ';';
    if (e.jenis === 'qr') h += '<div' + at + ' style="' + gaya + '">' + qrSvgTepi(urlVerifikasi(c.qr || 'S.CONTOH.0'), 240) + '</div>';
    else if (e.jenis === 'stempel') { var sid = t.id_berkas_stempel, sd = t.stempel_data; if (sid || sd || opsi.editor) h += '<div' + at + ' style="' + gaya + '">' + (sid ? '<img alt="" data-berkas="' + esc(sid) + '" style="width:100%;display:block">' : sd ? '<img alt="" src="' + sd + '" style="width:100%;display:block">' : '<div class="srt-contoh bulat">Stempel</div>') + '</div>'; }
    else if (e.jenis === 'ttd') {
      var tg = Math.max(8, Math.min(60, Number(e.tinggi) || 20));   // v1.4.2: tinggi gambar tanda tangan (mm), bawaan 20
      var gt = t.id_berkas_ttd ? '<img alt="" class="ttd-gbr" data-berkas="' + esc(t.id_berkas_ttd) + '" style="max-height:' + tg + 'mm;max-width:100%">' : t.ttd_data ? '<img alt="" class="ttd-gbr" src="' + t.ttd_data + '" style="max-height:' + tg + 'mm;max-width:100%">' : (opsi.editor ? '<div class="srt-contoh" style="height:' + Math.round(tg * .8) + 'mm">Tanda tangan</div>' : '');
      h += '<div' + at + ' style="' + gaya + tulis + 'line-height:1.25"><div style="height:' + (tg + 1) + 'mm;display:flex;align-items:flex-end;justify-content:center">' + gt + '</div><b><u>' + esc(t.nama || App.set('DIREKTUR') || '(.................................)') + '</u></b><br>' + esc(t.jabatan || 'Pimpinan') + '</div>';
    }
    else if (e.jenis === 'logo') {   // v1.4.2: logo di desain (besarnya = lebar elemen)
      var lg = e.sumber && e.sumber !== 'LOGO' ? '<img alt="" class="logo-dok" data-berkas="' + esc(e.sumber) + '" style="width:100%;display:block">' : '<img alt="" class="logo-dok" src="assets/logo.png"' + (App.set('LOGO') ? ' data-berkas="' + esc(App.set('LOGO')) + '"' : '') + ' style="width:100%;display:block">';
      h += '<div' + at + ' style="' + gaya + '">' + lg + '</div>';
    }
    else if (e.jenis === 'foto') h += '<div' + at + ' style="' + gaya + 'aspect-ratio:3/4;overflow:hidden">' + (c.foto ? '<img alt="" data-berkas="' + esc(c.foto) + '" style="width:100%;height:100%;object-fit:cover;display:block">' : '<div class="srt-contoh" style="height:100%">Pas foto</div>') + '</div>';
    else h += '<div' + at + ' style="' + gaya + tulis + 'line-height:1.3">' + (isiTeksSrt(e.teks || '', v) || (opsi.editor ? '<span class="redup">(teks kosong)</span>' : '')) + '</div>';
  });
  return h + '</div>';
}
function halamanSertifikatBawaan(c, st) {
  return '<div style="position:absolute;inset:7mm;border:3pt solid #14213D;outline:1.2pt solid #C9A24B;outline-offset:-7pt;border-radius:4pt"></div><div style="position:relative;text-align:center;padding:12mm 18mm 0">' +
    '<img alt="" src="assets/logo.png"' + (App.set('LOGO') ? ' data-berkas="' + esc(App.set('LOGO')) + '"' : '') + ' style="height:calc(2cm * var(--skala-logo, 1))"><div style="font:700 11pt Inter;letter-spacing:2pt;color:#8A6A1F;margin-top:6pt">' + esc(App.set('NAMA_PERUSAHAAN')).toUpperCase() + '</div>' +
    '<div style="font:800 34pt \'Plus Jakarta Sans\',serif;color:#14213D;letter-spacing:3pt;margin-top:10pt">SERTIFIKAT</div><div style="font-size:10pt">Nomor: ' + esc(c.nomor) + '</div>' +
    '<div style="margin-top:14pt;font-size:11pt">Diberikan kepada</div><div style="font:700 26pt \'Plus Jakarta Sans\';color:#14213D;margin:6pt 0;border-bottom:1.5pt solid #C9A24B;display:inline-block;padding:0 24pt 4pt">' + esc(c.nama) + '</div>' +
    '<div style="font-size:11pt;line-height:1.6;max-width:200mm;margin:6pt auto 0">telah mengikuti dan menyelesaikan pelatihan <b>' + esc(c.program) + '</b> (' + esc(c.kejuruan || '') + ') selama <b>' + (c.jp || '–') + ' Jam Pelatihan</b>,<br>pada ' + fTgl(c.mulai) + ' s.d. ' + fTgl(c.selesai) + (c.lokasi ? ' di ' + esc(c.lokasi) : '') + '.</div>' +
    '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:14pt;padding:0 10mm"><div style="text-align:left;font-size:8pt">' + qrSvgTepiPx(urlVerifikasi(c.qr), 80) + '<div>Pindai untuk memeriksa keaslian</div></div>' +
    blokTandaTangan(st, { atas: esc(kotaSurat()) + (kotaSurat() ? ', ' : '') + fTgl(c.tanggal_terbit) + '<br>' + esc(App.set('NAMA_PERUSAHAAN')) }) + '</div></div>';
}
function catatTtdDesain(desain, daftar, judul) {
  Object.keys(desain).forEach(function (k) { var d = desain[k], t = d.penanda_tangan; if (!t || !t.id) return;
    var dipakai = daftar.some(function (c) { return c.id_desain === k; }), el = (d.elemen || []).filter(function (e) { return e.tampil !== false; });
    var pakaiTtd = el.some(function (e) { return e.jenis === 'ttd'; }) && t.id_berkas_ttd, pakaiStempel = el.some(function (e) { return e.jenis === 'stempel'; }) && t.id_berkas_stempel;
    if (dipakai && (pakaiTtd || pakaiStempel)) T('cetak.catat', { id_ttd: t.id, judul: judul, ttd: !!pakaiTtd, stempel: !!pakaiStempel }, { diam: true }).catch(function () { });
  });
}
/** v1.4.9 — opsi: { id_desain (tidak ada = sesuai saat terbit, '' = bawaan, id), pratinjau: {sertifikat, desain} } */
function cetakSertifikat(ids, opsi) {
  opsi = opsi || {}; var pra = opsi.pratinjau, admin = Sesi.boleh('sertifikat.lihat');
  if (!pra && !ids.length) return Toast.galat('Pilih sertifikat yang sudah terbit.');
  muatFontSertifikat();
  var minta = { ids: ids }; if (opsi.id_desain !== undefined) minta.id_desain = opsi.id_desain;
  return Promise.all([pra || Q('sertifikat.cetak', minta, { ttl: 0, paksa: true }), admin && !pra ? Q('desain.list', {}).catch(function () { return []; }) : []]).then(function (h) {
    var r = h[0], daftar = r.sertifikat || r || [], desain = r.desain || {};
    if (!daftar.length) { Toast.galat('Sertifikat tidak ditemukan. Muat ulang halaman.'); return; }
    var pakai = daftar.filter(function (c) { return c.id_desain && desain[c.id_desain]; }), dp = pakai.length ? desain[pakai[0].id_desain] : null, judul = (pra ? 'Pratinjau sertifikat (' : 'Sertifikat (') + daftar.length + ')';
    var bel = { aktif: !!(dp && dp.halaman_belakang === 'Ya') }, adaUnit = daftar.some(function (c) { return c.unit && c.unit.length; });   // v1.3.0: halaman belakang unit kompetensi
    var or = function (d) { return d ? (d.orientasi === 'portrait' ? 'portrait' : 'landscape') : null; }, cap = pra ? '<div class="cap-pratinjau">PRATINJAU</div>' : '';
    var layar = Cetak.buka({ judul: judul, jenisDok: 'sertifikat', opsi: dp ? { kertas: dp.kertas, orientasi: dp.orientasi, margin: 'Tanpa' } : { orientasi: 'landscape', margin: 'Narrow' }, tanpaKaki: !!dp,
      ttd: pakai.length === daftar.length ? null : { dok: 'sertifikat', awal: '*', stempel: true },
      alat: (admin && !pra ? pilihDesainCetak(h[1], opsi.id_desain) : '') + (adaUnit ? '<label class="cek kecil" title="Daftar unit kompetensi di halaman kedua"><input type="checkbox" data-pil="belakang"' + (bel.aktif ? ' checked' : '') + '> Halaman belakang</label>' : ''),
      ubah: function (e) {
        var k = e.target.getAttribute('data-pil');
        if (k === 'belakang') bel.aktif = e.target.checked;
        if (k === 'desain') { var v = e.target.value; $('[data-x="tutup"]', layar.el).click(); cetakSertifikat(ids, v === '*' ? {} : { id_desain: v }); }
      },
      saatCetak: function () { if (!pra) catatTtdDesain(desain, daftar, judul); },
      halaman: function (st) { var out = []; daftar.forEach(function (c) { var d = c.id_desain && desain[c.id_desain], o = or(d) || (dp ? 'landscape' : st.orientasi); out.push({ isi: (d ? halamanDesain(d, c) : halamanSertifikatBawaan(c, st)) + cap, orientasi: o }); if (bel.aktif && c.unit && c.unit.length && typeof halamanUnitKompetensi === 'function') out.push({ isi: halamanUnitKompetensi(c, !!d, st) + cap, orientasi: o }); }); return out; } });
    return layar;
  }, tampilGalat);
}
/** Pilihan desain di bilah layar cetak. nilai undefined = sesuai saat terbit. */
function pilihDesainCetak(daftar, nilai) {
  var v = nilai === undefined ? '*' : nilai;
  return '<select class="inp kecil" data-pil="desain" title="Desain sertifikat untuk cetakan ini" aria-label="Desain sertifikat">' + [['*', 'Desain: sesuai saat terbit'], ['', 'Desain: bawaan aplikasi']].concat((daftar || []).map(function (d) { return [d.id, 'Desain: ' + d.nama]; })).map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>';
}

/* ================= SURAT KETERANGAN SISWA ================= */
function kalimatStatusSurat(s) {
  var p = s.program || {}, now = App.sekarang().ymd, lulus = /lulus/i.test(s.status || '');
  if (!p.nama) return 'adalah benar terdaftar sebagai ' + esc(istilah('SISWA').toLowerCase()) + ' di ' + esc(App.set('NAMA_PERUSAHAAN')) + '.';
  var waktu = 'pada ' + fTgl(p.mulai) + ' s.d. ' + fTgl(p.selesai) + (p.jp ? ' (' + esc(p.jp) + ' Jam Pelatihan)' : '') + (p.lokasi ? ' bertempat di ' + esc(p.lokasi) : '');
  var awal = lulus || (p.selesai && now > p.selesai) ? 'telah mengikuti dan menyelesaikan' : (p.mulai && now >= p.mulai ? 'sedang mengikuti' : 'terdaftar sebagai peserta');
  return 'adalah benar ' + awal + ' pelatihan <b>' + esc(p.nama) + '</b>' + (p.kejuruan ? ' (kejuruan ' + esc(p.kejuruan) + ')' : '') + ' yang diselenggarakan oleh ' + esc(App.set('NAMA_PERUSAHAAN')) + ' ' + waktu + (lulus ? ', dan dinyatakan <b>lulus</b>' : '') + '.';
}
/** v1.4.9: kalimat surat dari template surat itu (s.template); bagian kosong = kalimat bawaan. {penanda} diisi data surat. */
function bagianSurat(s) {
  var t = s.template || {}, sw = s.siswa || {}, p = s.program || {};
  var v = { nama: sw.nama, nik: sw.nik, tempat_lahir: sw.tempat_lahir, tanggal_lahir: sw.tanggal_lahir ? fTgl(sw.tanggal_lahir) : '', jenis_kelamin: sw.jenis_kelamin, alamat: sw.alamat, program: p.nama, kejuruan: p.kejuruan, mulai: p.mulai ? fTgl(p.mulai) : '', selesai: p.selesai ? fTgl(p.selesai) : '',
    jp: p.jp, lokasi: p.lokasi, instruktur: p.instruktur, status: s.status, perusahaan: App.set('NAMA_PERUSAHAAN'), kota: kotaSurat(), nomor: s.nomor, tanggal_surat: fTgl(s.tanggal_surat), keperluan: s.keperluan || 'dipergunakan sebagaimana mestinya' };
  var isi = function (x) { return esc(x).replace(/\{(\w+)\}/g, function (m, k) { k = k.toLowerCase(); if (k === 'keterangan_status') return kalimatStatusSurat(s); return k in v ? (v[k] === undefined || v[k] === null || v[k] === '' ? '–' : '<b>' + esc(v[k]) + '</b>') : m; }).replace(/\n/g, '<br>'); };
  return { judul: t.judul ? isi(t.judul) : 'SURAT KETERANGAN', pembuka: t.pembuka ? isi(t.pembuka) : 'Yang bertanda tangan di bawah ini:', pengantar: t.pengantar ? isi(t.pengantar) : 'menerangkan dengan sebenarnya bahwa:', isi: t.isi ? isi(t.isi) : kalimatStatusSurat(s),
    penutup: t.penutup ? isi(t.penutup) : 'Surat keterangan ini dibuat ' + (s.keperluan ? 'untuk keperluan <b>' + esc(s.keperluan) + '</b>' : 'untuk dipergunakan sebagaimana mestinya') + '. Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.' };
}
function halamanSurat(s, st) {
  var t = ttdDipakai(st, s.penanda_tangan), info = t || s.penanda_tangan || null, sw = s.siswa || {}, tp = bagianSurat(s);   // v1.4.9: template kalimat
  var baris = function (l, v) { return '<tr><td style="border:0;padding:2pt 0;width:4.3cm;vertical-align:top">' + l + '</td><td style="border:0;padding:2pt 6pt;width:.4cm;vertical-align:top">:</td><td style="border:0;padding:2pt 0">' + v + '</td></tr>'; };
  return kopSurat('', 'surat', { pemilik: logoPemilik(s.program) }) + '<div style="text-align:center;margin:10pt 0 14pt"><b style="font-size:13pt;letter-spacing:1pt;text-decoration:underline">' + tp.judul + '</b><div style="font-size:10.5pt">Nomor: ' + esc(s.nomor) + '</div></div>' +
    '<div style="font-size:11pt;line-height:1.55;text-align:justify"><p style="margin:0 0 6pt">' + tp.pembuka + '</p><table style="width:auto;margin:0 0 8pt 1cm;font-size:11pt"><tbody>' +
    baris('Nama', '<b>' + esc(info ? info.nama : (App.set('DIREKTUR') || '.................................')) + '</b>') + baris('Jabatan', esc(info ? info.jabatan : 'Pimpinan')) + baris('Instansi', esc(App.set('NAMA_PERUSAHAAN'))) + '</tbody></table>' +
    '<p style="margin:0 0 6pt">' + tp.pengantar + '</p><table style="width:auto;margin:0 0 8pt 1cm;font-size:11pt"><tbody>' +
    baris('Nama', '<b>' + esc(sw.nama) + '</b>') + baris('NIK', esc(sw.nik || '–')) + baris('Tempat, tanggal lahir', esc(sw.tempat_lahir || '–') + ', ' + fTgl(sw.tanggal_lahir)) + baris('Jenis kelamin', esc(sw.jenis_kelamin || '–')) + baris('Alamat', esc(sw.alamat || '–')) + '</tbody></table>' +
    '<p style="margin:0 0 8pt">' + tp.isi + '</p>' +
    '<p style="margin:0 0 8pt">' + tp.penutup + '</p></div>' +
    '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:18pt"><div style="font-size:8pt;text-align:center">' + qrSvgTepiPx(urlVerifikasi(s.qr), 84) + '<div>Pindai untuk memeriksa keaslian</div></div>' +
    blokTandaTangan({ ttd: t && t.id_berkas_ttd !== undefined ? t : null }, { atas: esc(kotaSurat()) + (kotaSurat() ? ', ' : '') + fTgl(s.tanggal_surat) + '<br>' + esc(App.set('NAMA_PERUSAHAAN')), nama: info && info.nama, jabatan: info && info.jabatan, ukuran: '11pt' }) + '</div>';
}
function cetakSurat(daftar) {
  if (!daftar || !daftar.length) return;
  var awal = (daftar[0].penanda_tangan && daftar[0].penanda_tangan.id) || '*';
  Cetak.buka({ judul: 'Surat keterangan (' + daftar.length + ')', opsi: { kertas: 'A4', orientasi: 'portrait', margin: 'Normal' },
    ttd: { dok: 'surat', awal: awal, stempel: true },
    halaman: function (st) { return daftar.map(function (s) { return halamanSurat(s, st); }); } });
}

/* ================= INVOICE & KWITANSI ================= */
function htmlInvoice(t, st) {
  var pt = ttdDipakai(st, t.penanda_tangan);
  var baris = function (l, v) { return v ? '<tr><td style="border:0;padding:1pt 6pt 1pt 0;color:#4B5563">' + l + '</td><td style="border:0;padding:1pt 0"><b>' + v + '</b></td></tr>' : ''; };
  return kopSurat('', 'tagihan') + '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10pt"><div><div style="font:800 20pt \'Plus Jakarta Sans\';color:#14213D;letter-spacing:1pt">INVOICE</div><div style="font-size:10pt">' + esc(t.nomor || 'DRAF') + '</div>' + (t.status === 'Dibatalkan' ? '<div style="color:#B91C1C;font-weight:700">DIBATALKAN</div>' : t.status === 'Lunas' ? '<div style="color:#15803D;font-weight:700">LUNAS</div>' : '') + '</div>' +
    '<table style="width:auto;border:0;font-size:9.5pt"><tbody>' + baris('Tanggal terbit', fTgl(t.tanggal_terbit)) + baris('Jatuh tempo', fTgl(t.jatuh_tempo)) + '</tbody></table></div>' +
    '<div style="display:flex;gap:16pt;margin-bottom:10pt;font-size:9.5pt"><div style="flex:1;background:#F8FAFC;padding:8pt;border-radius:4pt"><div style="color:#6B7280;font-size:8.5pt">DITAGIHKAN KEPADA</div><b style="font-size:11pt">' + esc(t.nama_siswa) + '</b><div>' + esc(t.id_siswa) + '</div><div>' + esc(t.kontak_siswa || '') + '</div></div>' +
    (t.nama_pelatihan ? '<div style="flex:1;background:#F8FAFC;padding:8pt;border-radius:4pt"><div style="color:#6B7280;font-size:8.5pt">DATA PELATIHAN</div><b>' + esc(t.nama_pelatihan) + '</b><div>' + esc(t.lokasi_pelatihan || '') + '</div><div>' + (t.jam_pelatihan || '–') + ' JP · ' + (t.jumlah_hari || '–') + ' hari' + (t.nama_instruktur ? ' · Instruktur: ' + esc(t.nama_instruktur) : '') + '</div></div>' : '') + '</div>' +
    '<table><thead><tr><th style="width:1cm">No</th><th>Uraian</th><th style="width:1.6cm">Jumlah</th><th style="width:3cm">Harga Satuan</th><th style="width:2.6cm">Potongan</th><th style="width:3.2cm">Subtotal</th></tr></thead><tbody>' +
    t.item.map(function (i, n) { var j = Number(i.jumlah) || 1, h = Number(i.harga_satuan) || 0, p = Number(i.potongan) || 0; return '<tr><td class="c">' + (n + 1) + '</td><td>' + esc(i.uraian) + (i.keterangan ? '<div style="font-size:8pt;color:#6B7280">' + esc(i.keterangan) + '</div>' : '') + '</td><td class="c">' + j + '</td><td class="r">' + fRp(h) + '</td><td class="r">' + (p ? fRp(p) : '–') + '</td><td class="r">' + fRp(j * h - p) + '</td></tr>'; }).join('') +
    '<tr><td colspan="5" class="r">Subtotal</td><td class="r">' + fRp(t.subtotal - t.potongan) + '</td></tr>' + (Number(t.pajak) ? '<tr><td colspan="5" class="r">Pajak ' + t.pajak_persen + '%</td><td class="r">' + fRp(t.pajak) + '</td></tr>' : '') + '<tr><td colspan="5" class="r"><b>TOTAL</b></td><td class="r"><b>' + fRp(t.total) + '</b></td></tr></tbody></table>' +
    '<div style="font-size:9pt;font-style:italic;margin-top:4pt">Terbilang: ' + esc(t.terbilang || terbilang(t.total)) + '</div>' +
    (t.pembayaran && t.pembayaran.length ? '<div style="margin-top:10pt;font-size:9.5pt"><b>Riwayat pembayaran</b><table style="margin-top:4pt"><thead><tr><th>Pembayaran ke-</th><th>Tanggal</th><th>Metode</th><th>No. Kwitansi</th><th>Jumlah</th></tr></thead><tbody>' + t.pembayaran.map(function (b) { return '<tr><td class="c">' + b.pembayaran_ke + '</td><td class="c">' + fTgl(b.tanggal_bayar) + '</td><td class="c">' + esc(b.metode) + '</td><td class="c">' + esc(b.no_kwitansi) + '</td><td class="r">' + fRp(b.jumlah) + '</td></tr>'; }).join('') + '<tr><td colspan="4" class="r"><b>Sisa tagihan</b></td><td class="r"><b>' + fRp(t.sisa) + '</b></td></tr></tbody></table></div>' : '') +
    '<div style="display:flex;gap:16pt;margin-top:12pt;font-size:9.5pt"><div style="flex:1">' + (t.rekening && t.rekening.length ? '<b>Cara pembayaran</b>' + t.rekening.map(function (r) { return '<div>' + esc(r.bank) + ' ' + esc(r.nomor) + ' a.n. ' + esc(r.atas_nama) + '</div>'; }).join('') : '') +
    (t.keterangan ? '<div style="margin-top:6pt"><b>Keterangan</b><div style="white-space:pre-wrap">' + esc(t.keterangan) + '</div></div>' : '') + (t.catatan ? '<div style="margin-top:6pt;white-space:pre-wrap;color:#4B5563">' + esc(t.catatan) + '</div>' : '') + '</div>' +
    '<div style="text-align:center;min-width:5.5cm">' + fTgl(t.tanggal_terbit) + '<br>' + esc(App.set('NAMA_PERUSAHAAN')) + '<div data-titik-stempel style="height:1.8cm;display:flex;align-items:center;justify-content:center">' + (pt && pt.id_berkas_ttd ? '<img alt="" data-berkas="' + pt.id_berkas_ttd + '" style="max-height:1.7cm;max-width:4.5cm">' : '') + '</div><b><u>' + esc(pt ? pt.nama : (App.set('DIREKTUR') || '(.................................)')) + '</u></b><br>' + esc(pt ? pt.jabatan : 'Pimpinan') + '</div></div>';
}
function cetakInvoice(t) { Cetak.buka({ judul: 'Invoice ' + (t.nomor || 'draf'), ttd: { dok: 'invoice', awal: (t.penanda_tangan && t.penanda_tangan.id) || '', stempel: true }, halaman: function (st) { return [htmlInvoice(t, st)]; } }); }
function cetakKwitansi(t, b) {
  Cetak.buka({ judul: 'Kwitansi ' + b.no_kwitansi, opsi: { kertas: 'A4', orientasi: 'portrait' }, ttd: { dok: 'kwitansi', awal: '', stempel: true, posisi: function (w) { return { x: w - 12.7 - 70, y: 95, w: 34 }; } }, halaman: function () {
    var sisa = Number(t.total) - t.pembayaran.filter(function (x) { return Number(x.pembayaran_ke) <= Number(b.pembayaran_ke); }).reduce(function (s, x) { return s + Number(x.jumlah); }, 0);
    var isi = kopSurat('', 'tagihan') + '<div style="display:flex;justify-content:space-between;align-items:center"><div style="font:800 20pt \'Plus Jakarta Sans\';color:#14213D;letter-spacing:1pt">KWITANSI</div><div style="text-align:right;font-size:10pt">No. <b>' + esc(b.no_kwitansi) + '</b><br>' + fTgl(b.tanggal_bayar) + '</div></div>' +
      '<table style="margin-top:10pt;border:0;font-size:11pt"><tbody>' + [['Telah terima dari', esc(t.nama_siswa)], ['Uang sejumlah', '<b style="font-size:13pt">' + fRp(b.jumlah) + '</b>'], ['Terbilang', '<i>' + esc(terbilang(b.jumlah)) + '</i>'], ['Untuk pembayaran', 'Invoice ' + esc(t.nomor) + ' — ' + esc(t.nama_pelatihan || t.jenis) + ' (pembayaran ke-' + b.pembayaran_ke + ')'], ['Metode', esc(b.metode)], ['Sisa tagihan', fRp(Math.max(0, sisa))]].map(function (r) { return '<tr><td style="border:0;padding:4pt 8pt 4pt 0;width:4.2cm;color:#4B5563">' + r[0] + '</td><td style="border:0;border-bottom:1px dotted #9CA3AF;padding:4pt 0">' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:16pt"><div style="font-size:8pt;text-align:center">' + qrSvgTepiPx(urlVerifikasi(b.qr || (b.no_kwitansi + '.' + b.kode_verifikasi)), 84) + '<div>Pindai untuk verifikasi</div></div><div style="text-align:center;min-width:5.5cm;font-size:10.5pt">Penerima<div style="height:1.8cm"></div><b><u>' + esc(b.nama_penerima) + '</u></b><br>' + esc(App.set('NAMA_PERUSAHAAN')) + '</div></div>';
    return [isi + '<div style="border-top:1.5pt dashed #9CA3AF;margin:14mm 0 10mm;text-align:center;font-size:8pt;color:#9CA3AF">potong di sini · salinan arsip</div>' + isi];
  } });
}

/* ================= PAKET BERKAS ================= */
function paketBerkas(p) {
  var m = Modal.buka({ judul: 'Paket berkas — ' + p.nama, isi: '<p class="redup kecil mb16">Pilih berkas yang disusun menjadi satu pratinjau cetak/PDF. Nominatif, daftar hadir, dan laporan foto dicetak <b>landscape</b>; CV otomatis <b>portrait</b> dalam PDF yang sama (gunakan Chrome atau Edge).</p><div class="grid g2" style="gap:10px">' + [['nominatif', 'Nominatif peserta', 1], ['hadir', 'Daftar hadir semua hari', 1], ['foto', 'Laporan foto', 1], ['sertifikat', 'Sertifikat yang sudah terbit', 0], ['cv', 'CV peserta', 0]].concat(typeof PAKET_V13 !== 'undefined' ? PAKET_V13 : []).map(function (x) { return '<label class="kartu tipis klik" style="box-shadow:none;border:1px solid var(--c-garis)"><span class="cek"><input type="checkbox" value="' + x[0] + '"' + (x[2] ? ' checked' : '') + '> <b>' + x[1] + '</b></span></label>'; }).join('') + '</div>' + (typeof pilihFormulirPaket === 'function' ? pilihFormulirPaket() : ''), kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pk-ok">' + ik('folder-down') + ' Buat Semua</button>' });
  if (typeof isiFormulirPaket === 'function') isiFormulirPaket(m.el);
  $('#pk-ok', m.el).onclick = function () {
    var pilih = $$('input:checked', m.el).map(function (x) { return x.value; }), btn = this, aktif = p.peserta_list.filter(function (s) { return s.status !== 'Ditolak' && s.status !== 'Mengundurkan diri'; });
    sibuk(btn, function () {
      return Promise.all([pilih.indexOf('foto') > -1 ? Q('laporan.list', { id_program: p.id }) : null, pilih.indexOf('sertifikat') > -1 ? Q('sertifikat.list', { id_program: p.id }) : null, pilih.indexOf('cv') > -1 ? muatCvSemua(aktif) : null, pilih.indexOf('hadir') > -1 || pilih.indexOf('hadir-ins') > -1 ? Q('absensi.rekap', { id_program: p.id }) : null, typeof formulirPaketData === 'function' ? formulirPaketData(m.el, p, aktif) : null]).then(function (h) {
        m.tutup();
        var srt = h[1] ? h[1].filter(function (x) { return x.nomor; }).map(function (x) { return x.id_pendaftaran; }) : [];
        var desainPaket = {}, srtPaket = [], daftarDesain = [];
        var lanjut = function (dataSrt) {
          var tp = typeof tandaiPdfHal === 'function' ? tandaiPdfHal : function (x) { return x; };   // v1.3.0: penanda bookmark & kelompok untuk PDF/ZIP
          srtPaket = dataSrt || [];
          var layarPaket = Cetak.buka({ judul: 'Paket berkas — ' + p.nama, opsi: { orientasi: 'landscape' }, alat: srtPaket.length ? pilihDesainCetak(daftarDesain) : '',
            ubah: function (e) {   // v1.4.9: desain sertifikat dalam paket bisa dipilih
              if (e.target.getAttribute('data-pil') !== 'desain') return; var v = e.target.value, minta = { ids: srt }; if (v !== '*') minta.id_desain = v;
              Q('sertifikat.cetak', minta, { ttl: 0, paksa: true }).then(function (r) { desainPaket = r.desain || {}; srtPaket = r.sertifikat || []; layarPaket.segarkan(); }, tampilGalat);
            }, pdf: { nama: p.nama + '-' + (p.kejuruan || '') + (pilih.indexOf('cv') > -1 ? '-nominatif-CV' : '-paket-berkas'), zip: !!(h[2] || (dataSrt || []).length || (h[4] && h[4].perOrang)), namaBersama: p.nama + ' - berkas bersama' }, halaman: function (o) {
            var hal = [];
            if (pilih.indexOf('nominatif') > -1) hal = hal.concat(halamanNominatif(p, aktif, o).map(function (x, i) { return i ? x : tp(x, 'Nominatif peserta'); }));
            if (h[3] && pilih.indexOf('hadir') > -1) h[3].hari.forEach(function (t, i) { hal.push((i || typeof tandaPdf !== 'function' ? '' : tandaPdf('Daftar hadir peserta')) + kopPelatihan(p) + judulDok('DAFTAR HADIR PESERTA', 'Hari ke-' + (i + 1) + ' · ' + fTgl(t, 'hari')) + '<table><thead><tr><th>No</th><th>Nama</th><th>Hadir</th><th>Tanda Tangan</th></tr></thead><tbody>' + h[3].orang.filter(function (x) { return x.jenis === 'Siswa'; }).map(function (s, j) { return '<tr style="height:.75cm"><td class="c">' + (j + 1) + '</td><td>' + esc(s.nama) + '</td><td class="c">' + esc((h[3].sel[s.id + '|' + t] || {}).k || '') + '</td><td style="width:5cm"></td></tr>'; }).join('') + '</tbody></table>'); });
            if (h[0]) h[0].item.forEach(function (it) { bagiHalaman(h[0].foto.filter(function (f) { return f.item === it; }), 6).forEach(function (blok, bi) { if (blok.length) hal.push((bi || typeof tandaPdf !== 'function' ? '' : tandaPdf('Laporan foto ' + it)) + kopSurat('', 'laporan', { pemilik: logoPemilik(p), set: p.set_logo }) + judulDok('LAPORAN ' + it.toUpperCase(), esc(p.nama)) + '<div class="foto-grid">' + blok.map(function (f) { return '<figure><img alt="" data-berkas="' + f.id_foto + '"><figcaption>Hari ke-' + f.hari_ke + ' · ' + fTgl(f.tanggal, 'pendek') + '</figcaption></figure>'; }).join('') + '</div>'); }); });
            if (typeof halamanPaketV13 === 'function') hal = hal.concat(halamanPaketV13(pilih, p, aktif, h, o));   // v1.3.0: absensi instruktur, tanda terima, formulir
            srtPaket.forEach(function (c) { hal.push(tp(c.id_desain && desainPaket[c.id_desain] ? halamanDesain(desainPaket[c.id_desain], c) : halamanSertifikatBawaan(c, o), 'Sertifikat ' + c.nama, c.nama)); });
            if (h[2]) { var pc = ambilPilihanCv(), ui = o.ukuranIsi ? o.ukuranIsi('portrait') : o; h[2].forEach(function (c) { hal.push(tp({ isi: pasHalaman(ui, htmlCv(c, pc.tpl, pc.warna, true)), orientasi: 'portrait' }, 'CV ' + c.orang.nama, c.orang.nama)); }); }   // v1.2.0: CV tetap portrait walau paket landscape
            return hal;
          } });
        };
        if (srt.length) { muatFontSertifikat(); Promise.all([Q('sertifikat.cetak', { ids: srt }), Q('desain.list', {}).catch(function () { return []; })]).then(function (x) { desainPaket = x[0].desain || {}; daftarDesain = x[1] || []; lanjut(x[0].sertifikat || x[0]); }, tampilGalat); } else lanjut([]);
      }, tampilGalat);
    });
  };
}

/* ================= CV OTOMATIS ================= */
var TEMPLATE_CV = [
  { id: 1, nama: 'Biru Tua Emas', ada: true }, { id: 2, nama: 'Pita Gelombang' }, { id: 3, nama: 'Lengkung' }, { id: 4, nama: 'Formal Bersih', ada: true }, { id: 5, nama: 'Foto Penuh Samping' },
  { id: 6, nama: 'Abstrak Lembut' }, { id: 7, nama: 'Label Tegas', ada: true }, { id: 8, nama: 'Pita Nama' }, { id: 9, nama: 'Tab Gantung' }, { id: 10, nama: 'Tab Nama Melintang' },
  { id: 11, nama: 'ATS Sederhana', ada: true }, { id: 12, nama: 'Ringkas Satu Halaman' }, { id: 13, nama: 'Eksekutif', ada: true }, { id: 14, nama: 'Garis Waktu Dua Sisi' }, { id: 15, nama: 'Kartu', ada: true },
  { id: 16, nama: 'Infografis' }, { id: 17, nama: 'Minimal' }, { id: 18, nama: 'Fokus Kompetensi', ada: true }, { id: 19, nama: 'Portofolio' }, { id: 20, nama: 'Kop Perusahaan', ada: true }
];
var WARNA_CV = ['#C9A24B', '#14213D', '#2A9D8F', '#B91C1C', '#5B7DB1', '#7C3AED', '#0F766E', '#EA580C'];
function ambilPilihanCv() { try { return JSON.parse(localStorage.getItem('cv_pilihan') || 'null') || { tpl: 1, warna: '#C9A24B' }; } catch (e) { return { tpl: 1, warna: '#C9A24B' }; } }
function kelompokCv(d) { var g = {}; d.item.forEach(function (x) { (g[x.jenis] = g[x.jenis] || []).push(x); }); return g; }
function tingkatHtml(t, warna, gaya) {
  var n = { Dasar: 2, Menengah: 3, Mahir: 4, Ahli: 5, 'Penutur asli': 5 }[t] || Number(t) || 0; if (!n) return '';
  if (gaya === 'bar') return '<div style="height:5px;background:#E5E7EB;border-radius:3px;margin-top:3px"><div style="height:5px;width:' + n * 20 + '%;background:' + warna + ';border-radius:3px"></div></div>';
  return '<span style="letter-spacing:2px;color:' + warna + '">' + '●'.repeat(n) + '<span style="color:#D1D5DB">' + '●'.repeat(5 - n) + '</span></span>';
}
function fotoCv(d, gaya) { return d.orang.foto ? '<img alt="" data-berkas="' + d.orang.foto + '" style="' + gaya + ';object-fit:cover">' : '<div style="' + gaya + ';display:flex;align-items:center;justify-content:center;background:#E8ECF4;color:#14213D;font:700 28px Inter">' + esc(inisial(d.orang.nama)) + '</div>'; }
/** Susun CV dari data terbaru. Bagian kosong disembunyikan otomatis.
 *  v1.3.0: atur = { urut:[judul bagian], sembunyi:[judul bagian] } (pilihan orang itu sendiri bila tidak diberikan) */
function htmlCv(d, tpl, warna, cetak, atur) {
  var h = htmlCvDasar(d, tpl, warna, cetak), a = atur || (d && d.pilihan && d.pilihan.atur);
  return a && ((a.urut || []).length || (a.sembunyi || []).length) && typeof aturCvHtml === 'function' ? aturCvHtml(h, a) : h;
}
function kunciCv(judul) { return String(judul || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(); }
function htmlCvDasar(d, tpl, warna, cetak) {
  var o = d.orang, g = kelompokCv(d), w = warna || '#C9A24B', nv = '#14213D';
  var kontak = [o.no_hp ? '+' + o.no_hp : '', o.email, [o.kab_kota].filter(String).join('')].filter(String);
  var sos = (g.media_sosial || []).map(function (x) { var u = /^https?:\/\//i.test(x.detail || ''); return '<a' + (u ? ' href="' + esc(x.detail) + '"' : '') + ' style="color:inherit">' + esc(x.nama) + (x.detail ? ': ' + esc(String(x.detail).replace(/^https?:\/\/(www\.)?/, '')) : '') + '</a>'; });
  var kerja = d.kerja.map(function (k) { return { j: k.jabatan + ' — ' + k.perusahaan, t: (k.mulai ? fTgl(k.mulai, 'pendek').replace(/^\d+ /, '') : '') + (k.berhenti ? ' – ' + fTgl(k.berhenti, 'pendek').replace(/^\d+ /, '') : k.lama_kerja ? ' · ' + k.lama_kerja : ''), d: k.deskripsi }; });
  var pend = (g.pendidikan || []).map(function (x) { return { j: x.nama, t: [x.tanggal_mulai, x.tanggal_selesai].filter(Boolean).map(function (y) { return String(y).slice(0, 4); }).join(' – '), d: x.detail }; });
  if (!pend.length && o.pendidikan) pend = [{ j: o.pendidikan, t: '', d: '' }];
  var lat = d.pelatihan.map(function (x) { return { j: x.nama, t: x.tahun + (x.jp ? ' · ' + x.jp + ' JP' : ''), d: x.penyelenggara }; }).concat((g.pelatihan_luar || []).map(function (x) { return { j: x.nama, t: (x.tanggal_mulai || '').slice(0, 4), d: x.detail }; }));
  var srt = d.sertifikat.map(function (x) { return { j: x.nama, t: x.tanggal ? fTgl(x.tanggal, 'pendek') : '', d: [x.penerbit, x.nomor].filter(String).join(' · ') }; }).concat((g.sertifikasi || []).map(function (x) { return { j: x.nama, t: (x.tanggal_mulai || '').slice(0, 4), d: x.detail }; }));
  var daftar = function (arr, tl) { return arr.map(function (x) { return '<div style="margin-bottom:9px;' + (tl ? 'position:relative;padding-left:14px;border-left:2px solid ' + w + '40' : '') + '">' + (tl ? '<i style="position:absolute;left:-5px;top:4px;width:8px;height:8px;border-radius:50%;background:' + w + '"></i>' : '') + '<b style="font-size:12px">' + esc(x.j) + '</b>' + (x.t ? '<div style="font-size:10.5px;color:#6B7280">' + esc(x.t) + '</div>' : '') + (x.d ? '<div style="font-size:11px;line-height:1.45;margin-top:2px">' + esc(x.d) + '</div>' : '') + '</div>'; }).join(''); };
  var bag = function (judul, isi, gaya) { return isi ? '<div data-cvb="' + esc(kunciCv(judul)) + '" style="margin-bottom:14px"><div style="' + (gaya || 'font:700 12.5px \'Plus Jakarta Sans\';letter-spacing:1.2px;text-transform:uppercase;color:' + nv + ';border-bottom:1.5px solid ' + w + ';padding-bottom:4px;margin-bottom:8px') + '">' + judul + '</div>' + isi + '</div>' : ''; };
  var skill = (g.keterampilan || []).map(function (x) { return '<div style="font-size:11.5px;margin-bottom:6px">' + esc(x.nama) + tingkatHtml(x.tingkat, w, 'bar') + '</div>'; }).join('');
  var bhs = (g.bahasa || []).map(function (x) { return '<div style="font-size:11.5px;margin-bottom:5px;display:flex;justify-content:space-between;gap:8px">' + esc(x.nama) + ' ' + (tingkatHtml(x.tingkat, w, 'titik') || '<span style="color:#6B7280">' + esc(x.tingkat || '') + '</span>') + '</div>'; }).join('');
  var lain = function (k) { return (g[k] || []).map(function (x) { return '<div style="font-size:11.5px;margin-bottom:4px">• ' + esc(x.nama) + (x.detail ? ' <span style="color:#6B7280">— ' + esc(x.detail) + '</span>' : '') + '</div>'; }).join(''); };
  var hak = d.kaki === '' ? '' : '<div class="cv-kaki" style="position:absolute;bottom:8px;left:0;right:0;text-align:center;font-size:8.5px;color:#9CA3AF">' + (d.kaki ? esc(d.kaki) : 'CV disusun otomatis oleh ' + esc(d.perusahaan)) + '</div>';   // v1.7.0: siswa belum membayar = "Generated by …", sudah membayar = tanpa tulisan
  var hal = function (isi, gayaLuar) { return '<div class="cv-halaman" style="' + (cetak ? 'box-shadow:none;width:auto;min-height:auto;' : '') + 'font-family:Inter,Arial,sans-serif;' + (gayaLuar || '') + '">' + isi + hak + '</div>'; };
  if (typeof CV_EKSTRA !== 'undefined' && CV_EKSTRA[tpl]) return CV_EKSTRA[tpl]({ d: d, o: o, g: g, w: w, nv: nv, kontak: kontak, sos: sos, kerja: kerja, pend: pend, lat: lat, srt: srt, daftar: daftar, bag: bag, skill: skill, bhs: bhs, lain: lain, hal: hal, cetak: cetak });   // v1.2.0: 12 template tambahan (cv-v12.js)
  if (tpl === 11) return hal('<div style="padding:44px 52px;color:#111"><div style="font:700 24px Arial">' + esc(o.nama) + '</div><div style="font-size:13px">' + esc(o.judul_profesi || '') + '</div><div style="font-size:11.5px;margin:6px 0 14px">' + esc(kontak.join(' | ')) + '</div>' + (o.tentang_saya ? bag('Ringkasan', '<div style="font-size:11.5px;line-height:1.55">' + esc(o.tentang_saya) + '</div>', 'font:700 12px Arial;text-transform:uppercase;border-bottom:1px solid #111;margin-bottom:6px') : '') +
    bag('Pengalaman Kerja', daftar(kerja), 'font:700 12px Arial;text-transform:uppercase;border-bottom:1px solid #111;margin-bottom:6px') + bag('Pendidikan', daftar(pend), 'font:700 12px Arial;text-transform:uppercase;border-bottom:1px solid #111;margin-bottom:6px') + bag('Pelatihan', daftar(lat), 'font:700 12px Arial;text-transform:uppercase;border-bottom:1px solid #111;margin-bottom:6px') + bag('Sertifikasi', daftar(srt), 'font:700 12px Arial;text-transform:uppercase;border-bottom:1px solid #111;margin-bottom:6px') +
    bag('Keterampilan', '<div style="font-size:11.5px">' + (g.keterampilan || []).map(function (x) { return esc(x.nama); }).join(', ') + '</div>', 'font:700 12px Arial;text-transform:uppercase;border-bottom:1px solid #111;margin-bottom:6px') + bag('Bahasa', '<div style="font-size:11.5px">' + (g.bahasa || []).map(function (x) { return esc(x.nama) + (x.tingkat ? ' (' + esc(x.tingkat) + ')' : ''); }).join(', ') + '</div>', 'font:700 12px Arial;text-transform:uppercase;border-bottom:1px solid #111;margin-bottom:6px') + '</div>');
  if (tpl === 4 || tpl === 13 || tpl === 18 || tpl === 20) {
    var tengah = tpl === 13, kop = tpl === 20;
    var urut = tpl === 18 ? [['Sertifikasi & Kompetensi', daftar(srt)], ['Pelatihan', daftar(lat, true)], ['Pengalaman Kerja', daftar(kerja, true)], ['Pendidikan', daftar(pend)]] : [['Pengalaman Kerja', daftar(kerja, true)], ['Pendidikan', daftar(pend)], ['Pelatihan', daftar(lat)], ['Sertifikasi', daftar(srt)]];
    return hal((kop ? '<div style="background:' + nv + ';color:#fff;padding:14px 40px;display:flex;align-items:center;gap:12px"><img alt="" src="assets/logo.png"' + (App.set('LOGO') ? ' data-berkas="' + esc(App.set('LOGO')) + '"' : '') + ' style="height:calc(34px * var(--skala-logo, 1));background:#fff;border-radius:6px;padding:2px"><b style="font-size:13px">' + esc(d.perusahaan) + '</b><span style="margin-left:auto;font-size:10.5px;opacity:.8">Profil lulusan pelatihan</span></div>' : '') +
      '<div style="padding:36px 44px"><div style="display:flex;gap:20px;align-items:center;' + (tengah ? 'flex-direction:column;text-align:center' : '') + '">' + (tpl !== 13 ? fotoCv(d, 'width:96px;height:120px;border-radius:6px') : '') + '<div style="flex:1"><div style="font:' + (tengah ? '400 30px Georgia,serif' : '700 26px \'Plus Jakarta Sans\'') + ';color:' + nv + '">' + esc(o.nama) + '</div><div style="font-size:12.5px;letter-spacing:3px;text-transform:uppercase;color:' + w + ';margin-top:2px">' + esc(o.judul_profesi || '') + '</div>' +
      '<div style="font-size:11px;color:#4B5563;border-top:1px solid #E5E7EB;border-bottom:1px solid #E5E7EB;padding:6px 0;margin-top:10px;display:flex;gap:14px;flex-wrap:wrap;' + (tengah ? 'justify-content:center' : '') + '">' + kontak.concat(sos).map(function (k) { return '<span>' + (k.indexOf('<a') === 0 ? k : esc(k)) + '</span>'; }).join('') + '</div></div></div>' +
      (o.tentang_saya ? '<div style="font-size:12px;line-height:1.6;margin:16px 0;' + (tengah ? 'text-align:center;font-style:italic;font-size:12.5px' : '') + '">' + esc(o.tentang_saya) + '</div>' : '') +
      urut.map(function (x) { return bag(x[0], x[1]); }).join('') + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">' + bag('Keterampilan', skill) + bag('Bahasa', bhs) + '</div>' + bag('Prestasi', lain('prestasi')) + bag('Minat', lain('minat')) + bag('Referensi', lain('referensi')) + '</div>');
  }
  if (tpl === 15) return hal('<div style="padding:30px;background:#F3F4F6;min-height:297mm"><div style="background:' + nv + ';color:#fff;border-radius:16px;padding:22px;display:flex;gap:18px;align-items:center">' + fotoCv(d, 'width:84px;height:84px;border-radius:50%;border:3px solid ' + w) + '<div><div style="font:700 24px \'Plus Jakarta Sans\'">' + esc(o.nama) + '</div><div style="color:' + w + ';font-size:12px;letter-spacing:2px;text-transform:uppercase">' + esc(o.judul_profesi || '') + '</div><div style="font-size:11px;opacity:.85;margin-top:6px">' + esc(kontak.join(' · ')) + '</div></div></div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px">' + [['Tentang Saya', o.tentang_saya ? '<div style="font-size:11.5px;line-height:1.55">' + esc(o.tentang_saya) + '</div>' : ''], ['Keterampilan', skill], ['Pengalaman Kerja', daftar(kerja)], ['Pendidikan', daftar(pend)], ['Pelatihan', daftar(lat)], ['Sertifikasi', daftar(srt)], ['Bahasa', bhs], ['Media Sosial', sos.map(function (x) { return '<div style="font-size:11px">' + x + '</div>'; }).join('')]].filter(function (x) { return x[1]; }).map(function (x) { return '<div style="background:#fff;border-radius:14px;padding:14px">' + bag(x[0], x[1], 'font:700 12px \'Plus Jakarta Sans\';color:' + nv + ';margin-bottom:8px;display:flex;align-items:center;gap:6px') + '</div>'; }).join('') + '</div></div>');
  if (tpl === 7) return hal('<div style="display:grid;grid-template-columns:36% 1fr;min-height:297mm"><div style="background:#111827;color:#E5E7EB;padding:30px 22px">' + fotoCv(d, 'width:120px;height:140px;border-radius:18px;display:block;margin:0 auto 14px') + '<div style="font:800 21px \'Plus Jakarta Sans\';color:#fff;text-align:center">' + esc(o.nama) + '</div><div style="text-align:center;color:' + w + ';font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:16px">' + esc(o.judul_profesi || '') + '</div>' +
    kontak.concat(sos).map(function (k) { return '<div style="background:#1F2937;border-radius:999px;padding:5px 12px;font-size:10.5px;margin-bottom:6px">' + (k.indexOf('<a') === 0 ? k : esc(k)) + '</div>'; }).join('') + '<div style="margin-top:16px">' + bag('<span style="background:' + w + ';color:#111;padding:2px 10px;border-radius:4px">Keterampilan</span>', skill, 'font:700 11px Inter;margin-bottom:8px') + bag('<span style="background:' + w + ';color:#111;padding:2px 10px;border-radius:4px">Bahasa</span>', bhs, 'font:700 11px Inter;margin-bottom:8px') + '</div></div>' +
    '<div style="padding:30px 28px">' + (o.tentang_saya ? bag('<span style="background:#111827;color:#fff;padding:3px 12px;border-radius:4px">Tentang Saya</span>', '<div style="font-size:11.5px;line-height:1.6">' + esc(o.tentang_saya) + '</div>', 'margin-bottom:10px;font:700 12px Inter') : '') + [['Pengalaman Kerja', daftar(kerja)], ['Pendidikan', daftar(pend)], ['Pelatihan', daftar(lat)], ['Sertifikasi', daftar(srt)], ['Prestasi', lain('prestasi')]].map(function (x) { return bag('<span style="background:#111827;color:#fff;padding:3px 12px;border-radius:4px">' + x[0] + '</span>', x[1], 'margin-bottom:10px;font:700 12px Inter'); }).join('') + '</div></div>');
  // Template 1 (bawaan): Biru Tua Emas — kolom kiri biru tua bertepi emas, foto bulat bercincin emas, garis waktu bertitik
  return hal('<div style="display:grid;grid-template-columns:34% 1fr;min-height:297mm"><div style="background:' + nv + ';color:#fff;padding:32px 22px;position:relative;box-shadow:inset -5px 0 0 ' + w + '">' + fotoCv(d, 'width:120px;height:120px;border-radius:50%;border:4px solid ' + w + ';display:block;margin:0 auto 16px') +
    (o.tentang_saya ? bag('Tentang Saya', '<div style="font-size:11px;line-height:1.6;opacity:.92">' + esc(o.tentang_saya) + '</div>', 'font:700 12px \'Plus Jakarta Sans\';letter-spacing:1.5px;text-transform:uppercase;color:' + w + ';margin-bottom:8px') : '') +
    bag('Kontak', kontak.concat(sos).map(function (k) { return '<div style="font-size:10.8px;margin-bottom:5px;word-break:break-all">' + (k.indexOf('<a') === 0 ? k : esc(k)) + '</div>'; }).join(''), 'font:700 12px \'Plus Jakarta Sans\';letter-spacing:1.5px;text-transform:uppercase;color:' + w + ';margin-bottom:8px') +
    bag('Keterampilan', skill.replace(/#E5E7EB/g, 'rgba(255,255,255,.2)'), 'font:700 12px \'Plus Jakarta Sans\';letter-spacing:1.5px;text-transform:uppercase;color:' + w + ';margin-bottom:8px') + bag('Bahasa', bhs.replace(/#D1D5DB/g, 'rgba(255,255,255,.25)'), 'font:700 12px \'Plus Jakarta Sans\';letter-spacing:1.5px;text-transform:uppercase;color:' + w + ';margin-bottom:8px') + '</div>' +
    '<div style="padding:34px 30px"><div style="font:400 30px Georgia,\'Times New Roman\',serif;color:' + nv + ';line-height:1.1">' + esc(o.nama) + '</div><div style="font-size:12px;letter-spacing:4px;text-transform:uppercase;color:' + w + ';margin:6px 0 20px">' + esc(o.judul_profesi || '') + '</div>' +
    bag('Pengalaman Kerja', daftar(kerja, true)) + bag('Pendidikan', daftar(pend, true)) + bag('Pelatihan', daftar(lat, true)) + bag('Sertifikasi', daftar(srt)) + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">' + bag('Prestasi', lain('prestasi')) + bag('Minat', lain('minat')) + '</div>' + bag('Referensi', lain('referensi')) +
    '<div style="margin-top:16px;background:#F5F7FA;border-radius:8px;padding:8px 12px;font-size:10.5px;color:#4B5563;display:flex;gap:14px;flex-wrap:wrap">' + [o.tempat_lahir && o.tanggal_lahir ? 'Lahir: ' + o.tempat_lahir + ', ' + fTgl(o.tanggal_lahir) : '', o.jenis_kelamin, o.agama].filter(String).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div></div></div>');
}
/** Editor CV: galeri template + warna + pratinjau langsung; di modal (admin) atau di wadah (profil saya) */
function bukaEditorCv(o) {
  if (typeof bukaEditorCvV13 === 'function') return bukaEditorCvV13(o);   // v1.3.0: pratinjau interaktif, susun bagian, unduh Word
  var wadah = o.wadah, m = null;
  if (!wadah) { m = Modal.buka({ judul: 'CV', lebar: 'sangat-lebar', isi: '<div id="cv-wadah"><div class="sk" style="height:400px"></div></div>', kaki: false }); wadah = $('#cv-wadah', m.el); }
  Q('cv.data', o.id ? { id: o.id, jenis: o.jenis } : {}, { paksa: true }).then(function (d) {
    var pil = ambilPilihanCv(), kunci = !d.akses.terbuka, wa = App.set('WA_ADMIN');
    var gambar = function () {
      var tpl = TEMPLATE_CV.filter(function (t) { return t.id === pil.tpl; })[0];
      wadah.innerHTML = '<div class="grid tata-dash" style="grid-template-columns:300px minmax(0,1fr);align-items:start"><div class="kolom jarak-16">' +
        (kunci ? '<div class="pita-peringatan">' + ik('lock') + '<span><b>CV terkunci.</b> ' + esc(d.akses.alasan || '') + '</span></div>' + (wa ? '<a class="btn btn-emas blok" target="_blank" rel="noopener" href="' + waLink(wa, 'Halo admin, saya ' + d.orang.nama + ' ingin membuka layanan CV.') + '">' + ik('message-circle') + ' Hubungi Admin untuk membuka CV</a>' : '') : (d.akses.sampai ? '<div class="pita-info">' + ik('info') + '<span>Akses CV sampai ' + fTgl(d.akses.sampai) + '.</span></div>' : '')) +
        '<div><b class="kecil">Template (' + TEMPLATE_CV.filter(function (t) { return t.ada; }).length + ' tersedia)</b><div class="galeri-tpl mt8" style="grid-template-columns:repeat(2,1fr);gap:8px">' + TEMPLATE_CV.map(function (t) { return '<button data-tpl="' + t.id + '" class="' + (t.id === pil.tpl ? 'aktif' : '') + '"' + (t.ada ? '' : ' disabled style="opacity:.45;cursor:not-allowed" title="Tersedia di tahap berikutnya"') + '>' + t.id + '. ' + esc(t.nama) + (t.id === 1 ? '<br><span class="pl navy" style="height:18px;line-height:18px">Bawaan</span>' : '') + (t.ada ? '' : '<br><span class="redup" style="font-size:10px">segera</span>') + '</button>'; }).join('') + '</div></div>' +
        '<div><b class="kecil">Warna aksen</b><div class="baris bungkus mt8">' + WARNA_CV.map(function (c) { return '<button class="swatch' + (c === pil.warna ? ' aktif' : '') + '" data-warna="' + c + '" style="background:' + c + '" aria-label="Warna ' + c + '"></button>'; }).join('') + '</div></div>' +
        '<button class="btn btn-emas blok" id="cv-unduh"' + (kunci ? ' disabled' : '') + '>' + ik('download') + ' Unduh PDF</button>' + (o.diri ? '<a class="btn btn-garis blok" href="#/profil-saya?tab=profil">' + ik('pencil') + ' Ubah isi CV</a>' : '') +
        '<p class="redup kecil">CV selalu disusun dari data terbaru. Bagian yang kosong disembunyikan otomatis.</p></div>' +
        '<div class="cv-kanvas' + (kunci ? ' cv-terkunci' : '') + '" style="position:relative">' + (kunci ? '<div class="kunci-label">' + ik('lock') + ' Terkunci</div>' : '') + '<div id="cv-pra" style="transform-origin:top left"></div></div></div>';
      var pra = $('#cv-pra', wadah); pra.innerHTML = htmlCv(d, pil.tpl, pil.warna);
      var lebar = pra.parentNode.clientWidth - 48, skala = Math.min(1, lebar / 794); pra.style.transform = 'scale(' + skala + ')'; pra.style.height = (pra.scrollHeight * skala) + 'px';
      Berkas.pasang(wadah);
    };
    gambar();
    wadah.onclick = function (e) {
      var t = e.target.closest('[data-tpl]'); if (t && !t.disabled) { pil.tpl = +t.getAttribute('data-tpl'); localStorage.setItem('cv_pilihan', JSON.stringify(pil)); gambar(); }
      var w = e.target.closest('[data-warna]'); if (w) { pil.warna = w.getAttribute('data-warna'); localStorage.setItem('cv_pilihan', JSON.stringify(pil)); gambar(); }
      if (e.target.closest('#cv-unduh')) { if (m) m.tutup(); Cetak.buka({ judul: 'CV ' + d.orang.nama, opsi: { margin: 'Tanpa' }, halaman: function (op) { return [pasHalaman(op, htmlCv(d, pil.tpl, pil.warna, true))]; } }); }
    };
  }, function (er) { wadah.innerHTML = kosong('file-x', 'CV tidak bisa dimuat', esc(er.message)); });
}
