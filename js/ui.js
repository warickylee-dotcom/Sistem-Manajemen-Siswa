/* =========================================================
   ui.js — komponen: pil status, tabel bernomor urut, pembangun formulir, unggah berkas
   (kompres di perangkat + panduan ukuran), grafik SVG, export Excel (.xlsx), pratinjau cetak.
   ========================================================= */
'use strict';

/* ================= PIL STATUS (selalu warna + teks) ================= */
var WARNA_STATUS = {
  'Aktif': 'hijau', 'Lulus': 'hijau', 'Lunas': 'hijau', 'Terbit': 'hijau', 'Hadir': 'hijau', 'Disetujui': 'hijau', 'Terkirim': 'hijau', 'Sesuai': 'hijau', 'Kompeten': 'hijau', 'Sudah penempatan': 'hijau', 'Selesai': 'abu',
  'Menunggu': 'kuning', 'Terdaftar': 'kuning', 'Belum diperiksa': 'kuning', 'Antri': 'kuning', 'Izin': 'kuning', 'Sakit': 'kuning', 'Hari ini': 'emas', 'Terjadwal': 'slate',
  'Ditolak': 'merah', 'Jatuh tempo': 'merah', 'Gagal': 'merah', 'Alpa': 'merah', 'Mengundurkan diri': 'merah', 'Ditutup': 'abu', 'Belum kompeten': 'merah',
  'Diterbitkan': 'navy', 'Proses': 'navy', 'Berjalan': 'navy', 'Diterima': 'navy', 'Interview': 'navy', 'Proses visa': 'emas', 'Berangkat': 'slate',
  'Dibayar sebagian': 'emas', 'Pendaftaran dibuka': 'emas', 'Dibuka': 'emas', 'Draf': 'abu', 'Nonaktif': 'abu', 'Dibatalkan': 'abu', 'Calon': 'slate', 'Pendaftaran selesai': 'abu'
};
function pill(s, kls) { if (!s) return '<span class="pl abu">–</span>'; return '<span class="pl ' + (WARNA_STATUS[s] || 'abu') + (s === 'Dibatalkan' ? ' coret' : '') + ' ' + (kls || '') + '">' + esc(s) + '</span>'; }

/* ================= TABEL ================= */
/**
 * tabel({ kolom:[{k,label,render(r,i),kls,angka}], baris:[], hal:1, per:25, pilih:Set|null, idKey:'id', klik:fn?, kosong:html, kartu:true })
 * Nomor urut dihitung ulang mengikuti filter & halaman.
 */
function tabel(o) {
  var per = o.per || 25, total = o.baris.length, hlm = Math.max(1, Math.min(o.hal || 1, Math.ceil(total / per) || 1)), mulai = (hlm - 1) * per;
  var data = o.baris.slice(mulai, mulai + per), idKey = o.idKey || 'id';
  if (!total) return '<div class="kartu nol">' + (o.kosong || kosong('inbox', 'Belum ada data', '')) + '</div>';
  var semua = o.pilih && data.length && data.every(function (r) { return o.pilih.has(String(r[idKey])); });
  var kt = typeof Tampil === 'undefined' || (o.tanpaKaki && !o.mode) || o.kartu === false ? '' : (o.mode || Tampil.kunci());   // v1.7.0: pilihan List / Detail / Card
  var h = '<div class="kartu nol' + (kt ? ' tmode' : '') + '"' + (kt ? Tampil.atribut(kt) : '') + '>' + (kt ? '<div class="tbl-alat">' + Tampil.tombol(kt) + '</div>' : '') + '<div class="tbl-wrap"><table class="tbl ' + (o.kartu === false ? '' : 'tbl-kartu') + (App.set('TABEL_BELANG') === 'ya' ? ' belang' : '') + '"><thead><tr>' +
    (o.pilih ? '<th class="pilih"><input type="checkbox" class="cek-semua" aria-label="Pilih semua"' + (semua ? ' checked' : '') + '></th>' : '') + (o.tanpaNo ? '' : '<th class="no">No</th>') +
    o.kolom.map(function (k) { return '<th class="' + (k.angka ? 'angka ' : '') + (k.kls || '') + '">' + esc(k.label) + '</th>'; }).join('') + '</tr></thead><tbody>';
  data.forEach(function (r, i) {
    var id = String(r[idKey]), kelas = (o.kelasBaris ? o.kelasBaris(r) : '') + (o.pilih && o.pilih.has(id) ? ' dipilih' : '') + (o.klik ? ' klik' : '');
    h += '<tr data-id="' + esc(id) + '" class="' + kelas + '">' + (o.pilih ? '<td class="pilih"><input type="checkbox" class="cek-baris" value="' + esc(id) + '"' + (o.pilih.has(id) ? ' checked' : '') + ' aria-label="Pilih"></td>' : '') +
      (o.tanpaNo ? '' : '<td class="no">' + (mulai + i + 1) + '</td>') +
      o.kolom.map(function (k) { var v = k.render ? k.render(r, mulai + i) : esc(r[k.k] === '' || r[k.k] == null ? '–' : r[k.k]); return '<td data-l="' + esc(k.label) + '" class="' + (k.angka ? 'angka ' : '') + (k.kls || '') + '">' + v + '</td>'; }).join('') + '</tr>';
  });
  h += '</tbody></table></div>';
  if (!o.tanpaKaki) h += '<div class="kaki-tbl"><span>Menampilkan ' + (mulai + 1) + '–' + Math.min(total, mulai + per) + ' dari ' + fAngka(total) + ' ' + esc(o.satuan || 'data') + '</span>' + halaman(hlm, Math.ceil(total / per)) + '</div>';
  return h + '</div>';
}
function halaman(h, n) {
  if (n <= 1) return '<span></span>';
  var b = [], tambah = function (i) { b.push('<button data-hlm="' + i + '" class="' + (i === h ? 'aktif' : '') + '">' + i + '</button>'); };
  var dari = Math.max(1, h - 2), ke = Math.min(n, dari + 4); dari = Math.max(1, ke - 4);
  for (var i = dari; i <= ke; i++) tambah(i);
  return '<div class="hlm"><button data-hlm="' + (h - 1) + '"' + (h <= 1 ? ' disabled' : '') + '>Sebelumnya</button>' + b.join('') + '<button data-hlm="' + (h + 1) + '"' + (h >= n ? ' disabled' : '') + '>Berikutnya</button></div>';
}
/** Pasang perilaku tabel: halaman, pilih, klik baris (delegasi, bukan per baris) */
function ikatTabel(el, st, opsi) {
  el.addEventListener('click', function (e) {
    var hb = e.target.closest('[data-hlm]'); if (hb && !hb.disabled) { st.hal = +hb.getAttribute('data-hlm'); opsi.gambar(); return; }
    if (e.target.classList.contains('cek-semua')) { $$('.cek-baris', el).forEach(function (c) { c.checked = e.target.checked; if (c.checked) st.pilih.add(c.value); else st.pilih.delete(c.value); }); opsi.gambar(); return; }
    if (e.target.classList.contains('cek-baris')) { if (e.target.checked) st.pilih.add(e.target.value); else st.pilih.delete(e.target.value); opsi.gambar(); return; }
    var tr = e.target.closest('tr[data-id]');
    if (tr && opsi.klik && !e.target.closest('button,a,input,select,label')) opsi.klik(tr.getAttribute('data-id'), e);
  });
}

/** v1.7.0: pilihan Ya/Tidak di baris berulang diberi nama berbeda per baris. Dulu semua baris berbagi satu nama,
 *  jadi memilih "Ya" di baris kedua menghapus pilihan di baris pertama (mis. Ada surat keterangan kerja). */
var _radioN = 0;
function radioUnik(html) { _radioN++; return html.replace(/type="radio" name="([^"]+)"/g, 'type="radio" name="$1~' + _radioN + '" data-nama="$1"').replace(/ (id|for)="f-/g, ' $1="f' + _radioN + '-'); }

/* ================= FORMULIR ================= */
/**
 * Spesifikasi isian: { k, label, tipe, opsi[], wajib, lebar:'penuh', bantu, ph, kondisi(nilai), maks, min, ikon }
 * tipe: teks | email | hp | angka | tanggal | waktu | pilih | segmen | yatidak | area | nik | provinsi | kabkota | cek | warna | sandi
 */
var F = {
  isian: function (s, v) {
    var val = v[s.k] === undefined || v[s.k] === null ? (s.awal !== undefined ? s.awal : '') : v[s.k], id = 'f-' + s.k, wajib = s.wajib ? '<span class="wajib">*</span>' : '';
    var sembunyi = s.kondisi && !s.kondisi(v) ? ' sembunyi' : '', bantu = s.bantu ? '<span class="bantu">' + s.bantu + '</span>' : '', inp;
    var attr = ' id="' + id + '" name="' + s.k + '"' + (s.ph ? ' placeholder="' + esc(s.ph) + '"' : '') + (s.wajib ? ' required' : '') + (s.kunci ? ' disabled' : '') + (F.kapital(s) ? ' data-kapital' + (s.kapital === 'paksa' ? '="paksa"' : '') : '');
    switch (s.tipe) {
      case 'area': inp = '<textarea class="inp"' + attr + ' rows="' + (s.baris || 4) + '"' + (s.maks ? ' maxlength="' + s.maks + '"' : '') + '>' + esc(val) + '</textarea>' + (s.maks ? '<span class="bantu kanan" data-hitung="' + s.k + '">' + String(val).length + '/' + s.maks + '</span>' : ''); break;
      case 'pilih': case 'provinsi': case 'kabkota':
        var opsi = s.tipe === 'provinsi' ? Object.keys(WILAYAH) : s.tipe === 'kabkota' ? (WILAYAH[v[s.induk || 'provinsi']] || []) : (s.opsi || []);
        inp = '<select class="inp"' + attr + (s.tipe === 'provinsi' ? ' data-provinsi="' + (s.anak || 'kab_kota') + '"' : '') + '><option value="">' + esc(s.ph || 'Pilih…') + '</option>' +
          opsi.map(function (o) { var nv = typeof o === 'object' ? o.v : o, nl = typeof o === 'object' ? o.l : o; return '<option value="' + esc(nv) + '"' + (String(nv) === String(val) ? ' selected' : '') + '>' + esc(nl) + '</option>'; }).join('') +
          (val && s.tipe !== 'pilih' && opsi.indexOf(val) < 0 ? '<option selected>' + esc(val) + '</option>' : '') + '</select>'; break;
      case 'segmen': case 'yatidak':
        var ops = s.tipe === 'yatidak' ? ['Ya', 'Tidak'] : s.opsi;
        inp = '<div class="segmen" role="radiogroup">' + ops.map(function (o) { return '<label><input type="radio" name="' + s.k + '" value="' + esc(o) + '"' + ((s.tipe === 'yatidak' ? String(o).toLowerCase() === String(val).toLowerCase() : String(o) === String(val)) ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('') + '</div>'; break;
      case 'cek': inp = '<label class="cek"><input type="checkbox" name="' + s.k + '"' + (val === true || val === 'Ya' ? ' checked' : '') + '> ' + (s.teks || '') + '</label>'; break;
      default:
        var tipe = { email: 'email', angka: 'number', tanggal: 'date', waktu: 'datetime-local', sandi: 'password', warna: 'color', hp: 'tel', nik: 'text' }[s.tipe] || 'text';
        var tampil = s.tipe === 'hp' && val ? '0' + String(val).replace(/^62/, '') : val;
        inp = (s.ikon ? '<div class="inp-ikon">' + ik(s.ikon) : '') + '<input class="inp" type="' + tipe + '"' + attr + ' value="' + esc(tampil) + '"' + (s.tipe === 'nik' ? ' inputmode="numeric" maxlength="16" pattern="\\d{16}"' : '') + (s.tipe === 'hp' ? ' inputmode="tel"' : '') + (s.min !== undefined ? ' min="' + s.min + '"' : '') + '>' + (s.ikon ? '</div>' : '');
        if (s.tipe === 'tanggal' && s.umur) inp += '<span class="bantu" data-umur="' + s.k + '">' + (val ? 'Umur: ' + umur(val) + ' tahun' : '') + '</span>';
    }
    return '<div class="isian' + sembunyi + '" data-isian="' + s.k + '"' + (s.lebar === 'penuh' ? ' style="grid-column:1/-1"' : '') + '>' + (s.label ? '<label for="' + id + '">' + esc(s.label) + wajib + '</label>' : '') + inp + bantu + '</div>';
  },
  /** Isian satu baris yang otomatis Huruf Besar Di Depan. Paragraf, email, link, nomor, kode: tidak. */
  kapital: function (s) {
    if (s.kapital === false) return false;
    if (s.kapital) return true;
    if (s.tipe && s.tipe !== 'teks') return false;
    return !/email|user|sandi|pass|url|link|situs|website|kode|nomor|^no_|token|pola|nik|npwp|hp|telepon|wa_|rekening|blanko|warna|media|linkedin|instagram|facebook|tiktok|youtube|client|app_|libur|tanggal|jam|ph$|subjek|alasan|catatan|keterangan|pesan|^isi|singkatan|q$|cari/i.test(s.k);
  },
  render: function (spec, v, kolom) { return '<div class="grid ' + (kolom === 1 ? '' : 'g2') + '" style="gap:16px 20px">' + spec.map(function (s) { return F.isian(s, v || {}); }).join('') + '</div>'; },
  baca: function (el, spec) {
    var o = {};
    spec.forEach(function (s) {
      if (s.tipe === 'segmen' || s.tipe === 'yatidak') { var c = el.querySelector('input[name="' + s.k + '"]:checked, input[data-nama="' + s.k + '"]:checked'); o[s.k] = c ? c.value : ''; return; }
      var n = el.querySelector('[name="' + s.k + '"]'); if (!n) return;
      if (s.tipe === 'cek') o[s.k] = n.checked; else o[s.k] = n.value.trim();
      if (s.tipe === 'hp' && o[s.k]) o[s.k] = hp62(o[s.k]);
      if (s.tipe === 'angka' && o[s.k] !== '') o[s.k] = Number(o[s.k]);
    });
    return o;
  },
  /** Interaksi: isian bersyarat, hitung karakter, umur otomatis, wilayah bertingkat, NIK hanya angka */
  ikat: function (el, spec, nilaiAwal) {
    var segarkan = function () {
      var v = Object.assign({}, nilaiAwal || {}, F.baca(el, spec));
      spec.forEach(function (s) { if (!s.kondisi) return; var n = el.querySelector('[data-isian="' + s.k + '"]'); if (n) n.classList.toggle('sembunyi', !s.kondisi(v)); });
    };
    el.addEventListener('input', function (e) {
      var t = e.target, k = t.name;
      if (t.maxLength > 0 && el.querySelector('[data-hitung="' + k + '"]')) el.querySelector('[data-hitung="' + k + '"]').textContent = t.value.length + '/' + t.maxLength;
      if (t.type === 'date' && el.querySelector('[data-umur="' + k + '"]')) el.querySelector('[data-umur="' + k + '"]').textContent = t.value ? 'Umur: ' + umur(t.value) + ' tahun' : '';
      if (t.pattern === '\\d{16}') { t.value = t.value.replace(/\D/g, '').slice(0, 16); var isn = t.closest('.isian'), b = isn.querySelector('.bantu.nik'); if (!b) { b = document.createElement('span'); b.className = 'bantu nik'; isn.appendChild(b); } b.textContent = t.value.length + '/16 digit' + (t.value.length === 16 ? ' ✓' : ''); }
      var isian = t.closest('.isian.salah'); if (isian) { isian.classList.remove('salah'); var p = isian.querySelector('.pesan-salah'); if (p) p.remove(); }
    });
    el.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-provinsi')) { var anak = el.querySelector('[name="' + t.getAttribute('data-provinsi') + '"]'); if (anak) anak.innerHTML = '<option value="">Pilih kabupaten/kota…</option>' + (WILAYAH[t.value] || []).map(function (x) { return '<option>' + esc(x) + '</option>'; }).join(''); }
      segarkan();
    });
    segarkan();
  },
  galat: function (el, er) {
    F.bersih(el);
    var f = (er && er.fields) || {}, pertama = null;
    Object.keys(f).forEach(function (k) {
      var n = el.querySelector('[data-isian="' + k.split('.')[0] + '"]') || el.querySelector('[data-ulang="' + k.split('.')[0] + '"]'); if (!n) return;
      n.classList.add('salah'); var p = document.createElement('span'); p.className = 'pesan-salah'; p.textContent = f[k]; n.appendChild(p); pertama = pertama || n;
    });
    if (pertama) pertama.scrollIntoView({ behavior: 'smooth', block: 'center' });
    Toast.galat(er.message || 'Periksa kembali isian.');
  },
  bersih: function (el) { $$('.isian.salah,[data-ulang].salah', el).forEach(function (n) { n.classList.remove('salah'); }); $$('.pesan-salah', el).forEach(function (n) { n.remove(); }); },
  /** Cek wajib di peramban sebelum kirim */
  cekWajib: function (el, spec) {
    var v = F.baca(el, spec), err = {};
    spec.forEach(function (s) { if (s.wajib && (s.kondisi ? s.kondisi(v) : true) && (s.wajibJika ? s.wajibJika(v) : true) && (v[s.k] === '' || v[s.k] === undefined || v[s.k] === false)) err[s.k] = 'Wajib diisi.'; if (s.tipe === 'nik' && v[s.k] && v[s.k].length !== 16) err[s.k] = 'NIK harus 16 digit.'; if (s.tipe === 'email' && v[s.k] && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v[s.k])) err[s.k] = 'Format email tidak valid.'; });
    if (Object.keys(err).length) { F.galat(el, { message: 'Lengkapi isian yang ditandai.', fields: err }); return null; }
    return v;
  }
};

/* ================= UNGGAH BERKAS (kompres di perangkat + panduan ukuran) ================= */
var PANDUAN_GAMBAR = {
  'Logo perusahaan': { format: 'PNG transparan (JPG diterima)', saran: [0, 600], min: [0, 300], cetak: 'Tinggi 2,2 cm di kop, lebar maks. 5 cm', png: true, maks: 2400 },
  'Logo mitra': { format: 'PNG transparan (JPG diterima)', saran: [0, 600], min: [0, 300], cetak: 'Luas ±3 cm², tinggi 0,8–2,0 cm', png: true, maks: 2400 },
  'Ikon aplikasi': { format: 'PNG persegi', saran: [1024, 1024], min: [512, 512], cetak: 'Dibuat ke 32, 180, 192, 512 px', png: true, maks: 1024 },
  'Kop surat': { format: 'PNG atau JPG', saran: [2400, 300], min: [2200, 0], cetak: 'Selebar area cetak ±18,5 cm', maks: 2400 },
  'Stempel': { format: 'PNG transparan', saran: [600, 600], min: [400, 400], cetak: 'Diameter 3,5–4 cm', png: true, maks: 1000 },
  'Tanda tangan': { format: 'PNG transparan (JPG diterima)', saran: [800, 400], min: [500, 250], cetak: 'Lebar 4–5 cm', png: true, maks: 1200 },
  'Pas foto CV': { format: 'JPG/PNG rasio 3:4', saran: [600, 800], min: [360, 480], cetak: '3 × 4 cm', maks: 900 },
  'Gambar login': { format: 'PNG, JPG, WebP', saran: [1200, 1200], min: [800, 800], cetak: 'Mengisi panel login', maks: 1600 },
  'Foto': { format: 'JPG/PNG', saran: [0, 0], min: [0, 0], maks: 1600 }, 'Dokumen': { format: 'Foto atau PDF', saran: [0, 0], min: [0, 0], maks: 1800, pdf: true }
};
function kotakUnggah(id, jenis, accept, judul, wajib) {
  var p = PANDUAN_GAMBAR[jenis] || PANDUAN_GAMBAR.Foto;
  var info = p.saran[0] || p.saran[1] ? 'Disarankan ' + (p.saran[0] ? p.saran[0] + ' × ' : 'tinggi ') + (p.saran[1] || '') + ' px' + (p.cetak ? ' · Cetak: ' + p.cetak : '') : p.format;
  return '<label class="unggah' + (wajib ? ' wajib-kosong' : '') + '" data-unggah="' + id + '" data-jenis="' + esc(jenis) + '"><span class="pratinjau">' + ik(jenis === 'Dokumen' ? 'file-up' : 'image-plus') + '</span><span class="tumbuh"><b class="kecil" style="font-size:13px">' + esc(judul || jenis) + (wajib ? ' <span class="emas">*</span>' : '') + '</b><br><span class="redup kecil" data-info>' + esc(info) + '</span></span><span data-status></span>' +
    '<input type="file" accept="' + (accept || 'image/*') + '" aria-label="' + esc(judul || jenis) + '"></label>';
}
/* v1.5.2: tombol simpan yang ditekan saat gambar masih diproses menunggu sampai siap. Dulu data tersimpan tanpa gambarnya, tanpa peringatan. */
var UnggahProses = { n: 0, gagal: 0, tunggu: [], mulai: function () { this.n++; }, selesai: function (galat) {
  if (galat) this.gagal = 1;
  if (--this.n > 0) return; this.n = 0;
  var t = this.tunggu, g = this.gagal; this.tunggu = []; this.gagal = 0;
  t.forEach(function (b) { b.classList.remove('memuat'); b.disabled = false; if (!g && document.contains(b)) b.click(); });
} };
document.addEventListener('click', function (e) {
  if (!UnggahProses.n || !e.target.closest) return;
  var b = e.target.closest('button'); if (!b || b.hasAttribute('data-tutup') || !(b.type === 'submit' && b.form || b.classList.contains('btn-emas') || b.classList.contains('btn-navy'))) return;
  e.preventDefault(); e.stopImmediatePropagation(); if (UnggahProses.tunggu.indexOf(b) > -1) return;
  UnggahProses.tunggu.push(b); b.classList.add('memuat'); b.disabled = true;
}, true);
function pasangUnggah(el) {
  $$('[data-unggah] input[type=file]', el).forEach(function (inp) {
    inp.onchange = function () {
      var kotak = inp.closest('[data-unggah]'), f = inp.files[0]; if (!f) return;
      var maksMb = Number(App.set('UKURAN_UNGGAH_MB')) || 5;
      var beres = false, usai = function (galat) { if (!beres) { beres = true; UnggahProses.selesai(galat); } }; UnggahProses.mulai();
      siapkanBerkas(f, kotak.getAttribute('data-jenis')).then(function (h) {
        if (h.ukuran > maksMb * 1048576) { usai(true); Toast.galat('Ukuran berkas melebihi ' + maksMb + ' MB setelah dikompres.'); inp.value = ''; return; }
        kotak._data = h.data; kotak.classList.add('terisi'); kotak.classList.remove('wajib-kosong');
        $('.pratinjau', kotak).innerHTML = /^data:image/.test(h.data) ? '<img class="pratinjau" alt="" src="' + h.data + '">' : ik('file-check');
        $('[data-info]', kotak).textContent = f.name.slice(0, 40) + ' · ' + (h.ukuran / 1024).toFixed(0) + ' KB' + (h.w ? ' · ' + h.w + ' × ' + h.h + ' px' : '');
        $('[data-status]', kotak).innerHTML = h.mutu ? pill(h.mutu, '') .replace('pl abu', 'pl ' + ({ Bagus: 'hijau', Cukup: 'kuning', 'Terlalu kecil': 'merah' }[h.mutu])) : '';
        if (h.mutu === 'Terlalu kecil') Toast.peringatan('Gambar di bawah ukuran minimal — tetap bisa dipakai, tetapi bisa pecah saat dicetak.');
        kotak.dispatchEvent(new CustomEvent('berkas', { bubbles: true, detail: h })); usai();
      }, function (er) { usai(true); Toast.galat(er.message || 'Berkas tidak bisa dibaca.'); inp.value = ''; }).catch(function () { usai(true); });
    };
  });
}
function nilaiUnggah(el, id) { var k = el.querySelector('[data-unggah="' + id + '"]'); return k && k._data ? k._data : ''; }
/** Kompres foto di perangkat; PDF dikirim apa adanya. Mengembalikan {data, ukuran, w, h, mutu} */
function siapkanBerkas(file, jenis) {
  var p = PANDUAN_GAMBAR[jenis] || PANDUAN_GAMBAR.Foto;
  return new Promise(function (ok, gagal) {
    var rd = new FileReader();
    rd.onerror = function () { gagal(new Error('Berkas tidak bisa dibaca.')); };
    rd.onload = function () {
      if (file.type === 'application/pdf') { if (!p.pdf) return gagal(new Error('Untuk kolom ini unggah gambar (JPG/PNG).')); return ok({ data: rd.result, ukuran: file.size }); }
      if (!/^image\//.test(file.type)) return gagal(new Error('Jenis berkas tidak didukung. Gunakan JPG, PNG, atau PDF.'));
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight, mutu = '';
        if (p.saran[0] || p.saran[1]) {
          var cukupSaran = (!p.saran[0] || w >= p.saran[0]) && (!p.saran[1] || h >= p.saran[1]), cukupMin = (!p.min[0] || w >= p.min[0]) && (!p.min[1] || h >= p.min[1]);
          mutu = cukupSaran ? 'Bagus' : cukupMin ? 'Cukup' : 'Terlalu kecil';
        }
        var skala = Math.min(1, (p.maks || 1600) / Math.max(w, h)), cw = Math.round(w * skala), ch = Math.round(h * skala);
        var c = document.createElement('canvas'); c.width = cw; c.height = ch; var g = c.getContext('2d');
        var png = p.png && file.type === 'image/png';
        if (!png) { g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); }
        g.drawImage(img, 0, 0, cw, ch);
        var pangkas = /^(Logo |Stempel$|Tanda tangan$)/.test(jenis) ? pangkasTepi(c) : null;   // v1.3.0: ruang kosong & latar transparan di sekeliling logo dibuang (v1.4.3: juga tanda tangan)
        if (pangkas) {
          c = pangkas; w = Math.round(c.width / skala); h = Math.round(c.height / skala);
          if (p.saran[0] || p.saran[1]) { var cs = (!p.saran[0] || w >= p.saran[0]) && (!p.saran[1] || h >= p.saran[1]), cm = (!p.min[0] || w >= p.min[0]) && (!p.min[1] || h >= p.min[1]); mutu = cs ? 'Bagus' : cm ? 'Cukup' : 'Terlalu kecil'; }
        }
        var data = c.toDataURL(png ? 'image/png' : 'image/jpeg', .82);
        // v1.4.1: PNG besar (mis. foto tanda tangan) diperkecil bertahap agar tidak ditolak batas ukuran unggah
        var batasB = (Number(App.set('UKURAN_UNGGAH_MB')) || 5) * 1048576 * .9;
        for (var coba = 0; png && data.length * .75 > batasB && coba < 3; coba++) {
          var k2 = document.createElement('canvas'); k2.width = Math.max(1, Math.round(c.width * .7)); k2.height = Math.max(1, Math.round(c.height * .7));
          k2.getContext('2d').drawImage(c, 0, 0, k2.width, k2.height); c = k2; data = c.toDataURL('image/png');
        }
        if (png && data.length * .75 > batasB) { var k3 = document.createElement('canvas'); k3.width = c.width; k3.height = c.height; var g3 = k3.getContext('2d'); g3.fillStyle = '#fff'; g3.fillRect(0, 0, k3.width, k3.height); g3.drawImage(c, 0, 0); data = k3.toDataURL('image/jpeg', .82); }
        ok({ data: data, ukuran: Math.round(data.length * .75), w: w, h: h, mutu: mutu, dipangkas: !!pangkas });
      };
      img.onerror = function () { gagal(new Error('Gambar rusak atau tidak didukung.')); };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  });
}
/** v1.3.0: pangkas tepi kosong (transparan atau putih polos). null bila tidak ada yang perlu dipangkas. */
function pangkasTepi(c) {
  try {
    var w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4; if (d[i + 3] < 12 || (d[i] > 244 && d[i + 1] > 244 && d[i + 2] > 244)) continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < 0) return null;
    var pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02); x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
    var nw = x1 - x0 + 1, nh = y1 - y0 + 1; if (nw > w * 0.97 && nh > h * 0.97) return null;
    var c2 = document.createElement('canvas'); c2.width = nw; c2.height = nh; c2.getContext('2d').drawImage(c, x0, y0, nw, nh, 0, 0, nw, nh); return c2;
  } catch (e) { return null; }
}
/** Cap teks di foto (hari ke-, tanggal, jam, nama pelatihan, lokasi) */
function capFoto(dataUrl, baris) {
  return new Promise(function (ok) {
    var img = new Image(); img.onload = function () {
      var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; var g = c.getContext('2d'); g.drawImage(img, 0, 0);
      var fs = Math.max(14, Math.round(c.width / 38)), tinggi = (baris.length * fs * 1.35) + fs;
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, c.height - tinggi, c.width, tinggi);
      g.fillStyle = '#fff'; g.font = '600 ' + fs + 'px Inter, Arial, sans-serif';
      baris.forEach(function (t, i) { g.fillText(t, fs * .7, c.height - tinggi + fs * 1.25 + i * fs * 1.35); });
      ok(c.toDataURL('image/jpeg', .85));
    }; img.src = dataUrl;
  });
}

/* ================= GRAFIK SVG (tanpa pustaka) ================= */
var WARNA_GRAFIK = ['var(--c-primer)', 'var(--c-aksen)', '#5B7DB1', '#2A9D8F', '#E9D8A6', '#CBD5E1', '#8A6A1F', '#94A3B8'];
function grafikGaris(data, opsi) {
  opsi = opsi || {}; var W = 520, H = 200, pl = 8, pr = 12, pt = 16, pb = 28, maks = Math.max(1, Math.max.apply(null, data.map(function (d) { return d.nilai; })));
  var x = function (i) { return pl + i * (W - pl - pr) / Math.max(1, data.length - 1); }, y = function (v) { return pt + (H - pt - pb) * (1 - v / maks); };
  var titik = data.map(function (d, i) { return x(i).toFixed(1) + ',' + y(d.nilai).toFixed(1); });
  var area = 'M' + titik.join(' L') + ' L' + x(data.length - 1) + ',' + (H - pb) + ' L' + x(0) + ',' + (H - pb) + 'Z';
  var garisBantu = [0.25, 0.5, 0.75].map(function (f) { var yy = pt + (H - pt - pb) * f; return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--c-garis)" stroke-dasharray="4 4"/>'; }).join('');
  var akhir = data[data.length - 1] || { nilai: 0 };
  return '<div class="grafik"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opsi.label || 'Grafik') + '"><defs><linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14213D" stop-opacity=".16"/><stop offset="1" stop-color="#14213D" stop-opacity="0"/></linearGradient></defs>' + garisBantu +
    '<path d="' + area + '" fill="url(#gArea)"/><polyline points="' + titik.join(' ') + '" fill="none" stroke="var(--c-primer)" stroke-width="2.5" stroke-linejoin="round"/>' +
    data.map(function (d, i) { var sg = opsi.klik ? ' class="seg" data-seg="' + esc(d.label) + '" tabindex="0" role="button" aria-label="Lihat rincian ' + esc(d.pendek || d.label) + '"' : '';
      return (opsi.klik ? '<rect class="seg-hit" data-seg="' + esc(d.label) + '" x="' + (x(i) - 18) + '" y="' + pt + '" width="36" height="' + (H - pt) + '" fill="transparent"/>' : '') + '<circle' + sg + ' cx="' + x(i) + '" cy="' + y(d.nilai) + '" r="' + (i === data.length - 1 ? 5 : 3.5) + '" fill="' + (i === data.length - 1 ? 'var(--c-aksen)' : 'var(--c-kartu)') + '" stroke="var(--c-primer)" stroke-width="2"><title>' + esc(d.label) + ': ' + d.nilai + '</title></circle><text x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle"' + (i === data.length - 1 ? ' style="font-weight:700;fill:var(--c-teks)"' : '') + '>' + esc(d.pendek || d.label) + '</text>'; }).join('') +
    '</svg></div>';
}
function grafikDonat(obj, opsi) {
  opsi = opsi || {}; var e = Object.keys(obj).map(function (k) { return [k, obj[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  if (e.length > 6) { var lain = e.slice(5).reduce(function (s, x) { return s + x[1]; }, 0); e = e.slice(0, 5).concat([['Lainnya', lain]]); }
  var total = e.reduce(function (s, x) { return s + x[1]; }, 0) || 1, R = 52, C = 2 * Math.PI * R, off = 0;
  var busur = e.map(function (x, i) { var p = x[1] / total, s = '<circle' + (opsi.klik ? ' class="seg" data-seg="' + esc(x[0]) + '"' : '') + ' r="' + R + '" cx="70" cy="70" fill="none" stroke="' + WARNA_GRAFIK[i % 8] + '" stroke-width="22" stroke-dasharray="' + (p * C).toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-off * C).toFixed(2) + '" transform="rotate(-90 70 70)"><title>' + esc(x[0]) + ': ' + x[1] + '</title></circle>'; off += p; return s; }).join('');
  return '<div class="baris jarak-24" style="gap:24px;flex-wrap:wrap"><div class="grafik" style="width:140px;flex:none"><svg viewBox="0 0 140 140">' + (e.length ? busur : '<circle r="52" cx="70" cy="70" fill="none" stroke="var(--c-garis)" stroke-width="22"/>') +
    (opsi.tengah ? '<text x="70" y="68" text-anchor="middle" style="font:700 20px var(--f-judul);fill:var(--c-teks)">' + esc(opsi.tengah) + '</text><text x="70" y="86" text-anchor="middle">' + esc(opsi.sub || '') + '</text>' : '') + '</svg></div>' +
    '<div class="legenda tumbuh">' + (e.length ? e.map(function (x, i) { return '<div' + (opsi.klik ? ' class="seg" data-seg="' + esc(x[0]) + '" tabindex="0" role="button" title="Lihat rincian"' : '') + '><i style="background:' + WARNA_GRAFIK[i % 8] + '"></i>' + esc(x[0]) + '<b>' + Math.round(x[1] * 100 / total) + '%</b></div>'; }).join('') : '<span class="redup">Belum ada data</span>') + '</div></div>';
}
function grafikBatang(obj, opsi) {
  opsi = opsi || {}; var e = Object.keys(obj).map(function (k) { return [k, obj[k]]; });
  if (opsi.urut !== false) e.sort(function (a, b) { return opsi.urutLabel ? String(a[0]).localeCompare(String(b[0]), 'id', { numeric: true }) : b[1] - a[1]; });
  e = e.slice(0, opsi.maks || 8); var m = Math.max(1, Math.max.apply(null, e.map(function (x) { return x[1]; })));
  return e.length ? '<div class="batang-h">' + e.map(function (x) { return '<div' + (opsi.klik ? ' class="seg" data-seg="' + esc(x[0]) + '" tabindex="0" role="button"' : '') + '><span class="potong" title="' + esc(x[0]) + '">' + esc(x[0]) + '</span><span class="rel"><i style="width:' + (x[1] * 100 / m) + '%"></i></span><b>' + x[1] + '</b></div>'; }).join('') + '</div>' : '<span class="redup">Belum ada data</span>';
}
function sparkline(nilai) { var m = Math.max.apply(null, nilai.concat([1])), w = 80, h = 24; return '<svg width="' + w + '" height="' + h + '"><polyline class="sparkline" points="' + nilai.map(function (v, i) { return (i * w / Math.max(1, nilai.length - 1)).toFixed(1) + ',' + (h - 2 - (v / m) * (h - 4)).toFixed(1); }).join(' ') + '"/></svg>'; }

/* ================= EXPORT EXCEL (.xlsx asli, tanpa pustaka) ================= */
var Xlsx = (function () {
  var crcT = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function u8(s) { return new TextEncoder().encode(s); }
  function zip(files) {
    var parts = [], central = [], off = 0;
    files.forEach(function (f) {
      var nama = u8(f.n), d = u8(f.d), c = crc(d), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nama.length, true);
      parts.push(new Uint8Array(h.buffer), nama, d);
      var ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint32(16, c, true); ch.setUint32(20, d.length, true); ch.setUint32(24, d.length, true); ch.setUint16(28, nama.length, true); ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), nama); off += 30 + nama.length + d.length;
    });
    var cl = central.reduce(function (s, x) { return s + x.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cl, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(central, [new Uint8Array(e.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function x(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
  function kol(i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  return {
    /** buat(namaBerkas, judulSheet, kolom[], baris[][]) — angka tetap angka, No. HP/NIK tetap teks */
    unduh: function (nama, judul, kolom, baris, opsi) {
      opsi = opsi || {};
      var nA = (opsi.atas || []).length;   // v1.3.0: baris judul di atas kepala tabel (opsional)
      var rows = (opsi.atas || []).map(function (t) { return [t]; }).concat([kolom], baris).map(function (r, ri) {
        return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
          var ref = kol(ci) + (ri + 1), s = ri === nA ? ' s="1"' : ri < nA ? ' s="3"' : '';
          if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + s + '><v>' + v + '</v></c>';
          return '<c r="' + ref + '" t="inlineStr"' + s + '><is><t xml:space="preserve">' + x(v == null ? '' : v) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('');
      var lebar = kolom.map(function (k, i) { var m = Math.max.apply(null, [String(k).length].concat(baris.slice(0, 200).map(function (r) { return String(r[i] == null ? '' : r[i]).length; }))); return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + Math.min(60, Math.max(6, m + 2)) + '" customWidth="1"' + (opsi.teks ? ' style="2"' : '') + '/>'; }).join('');
      var files = [
        { n: '[Content_Types].xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
        { n: '_rels/.rels', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
        { n: 'xl/workbook.xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + x(String(judul || 'Data').slice(0, 31).replace(/[\\\/?*\[\]:]/g, ' ')) + '" sheetId="1" r:id="rId1"/></sheets></workbook>' },
        { n: 'xl/_rels/workbook.xml.rels', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
        { n: 'xl/styles.xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8ECF4"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>' + (nA ? '<cellXfs count="4"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="49" applyNumberFormat="1"/><xf fontId="1" applyFont="1"/></cellXfs>' : '<cellXfs count="3"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="49" applyNumberFormat="1"/></cellXfs>') + '</styleSheet>' },
        { n: 'xl/worksheets/sheet1.xml', d: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="' + (nA + 1) + '" topLeftCell="A' + (nA + 2) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' + lebar + '</cols><sheetData>' + rows + '</sheetData></worksheet>' }
      ];
      unduhBlob(zip(files), nama.replace(/[^\w\- .()]/g, '') + '.xlsx');
    }
  };
})();
/** Baca .xlsx (lembar pertama) atau .csv di perangkat → { kolom:[judul], baris:[[nilai…]], angka:{'r,c':true} } tanpa pustaka luar */
function bacaTabelBerkas(file) {
  var bacaBuf = function () { return new Promise(function (ok, gagal) { var r = new FileReader(); r.onload = function () { ok(new Uint8Array(r.result)); }; r.onerror = gagal; r.readAsArrayBuffer(file); }); };
  if (/\.csv$/i.test(file.name)) return bacaBuf().then(function (b) {
    var t = new TextDecoder().decode(b).replace(/^\ufeff/, ''), pemisah = (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    var baris = [], sel = '', r = [], kutip = false;
    for (var i = 0; i < t.length; i++) { var c = t[i];
      if (kutip) { if (c === '"' && t[i + 1] === '"') { sel += '"'; i++; } else if (c === '"') kutip = false; else sel += c; }
      else if (c === '"') kutip = true; else if (c === pemisah) { r.push(sel); sel = ''; } else if (c === '\n') { r.push(sel.replace(/\r$/, '')); baris.push(r); r = []; sel = ''; } else sel += c; }
    if (sel || r.length) { r.push(sel); baris.push(r); }
    var kepala = (baris.shift() || []).map(String), nomor = [], isi = [];
    baris.forEach(function (r, i) { if (r.some(function (x) { return String(x).trim() !== ''; })) { isi.push(r); nomor.push(i + 2); } });
    return { kolom: kepala, baris: isi, angka: {}, nomor: nomor };
  });
  return bacaBuf().then(function (b) {
    var dv = new DataView(b.buffer), ujung = -1;
    for (var i = b.length - 22; i >= 0; i--) if (dv.getUint32(i, true) === 0x06054b50) { ujung = i; break; }
    if (ujung < 0) throw new Error('Berkas bukan .xlsx yang valid. Simpan ulang dari Excel sebagai "Excel Workbook (.xlsx)".');
    var n = dv.getUint16(ujung + 10, true), pos = dv.getUint32(ujung + 16, true), isi = {};
    for (var k = 0; k < n; k++) {
      var metode = dv.getUint16(pos + 10, true), ukur = dv.getUint32(pos + 20, true), pn = dv.getUint16(pos + 28, true), ex = dv.getUint16(pos + 30, true), km = dv.getUint16(pos + 32, true), lok = dv.getUint32(pos + 42, true);
      var nama = new TextDecoder().decode(b.subarray(pos + 46, pos + 46 + pn));
      var mulai = lok + 30 + dv.getUint16(lok + 26, true) + dv.getUint16(lok + 28, true);
      isi[nama] = { metode: metode, data: b.subarray(mulai, mulai + ukur) };
      pos += 46 + pn + ex + km;
    }
    var teks = function (nama) {
      var f = isi[nama]; if (!f) return Promise.resolve('');
      if (f.metode === 0) return Promise.resolve(new TextDecoder().decode(f.data));
      if (!window.DecompressionStream) return Promise.reject(new Error('Peramban ini terlalu lama untuk membaca .xlsx. Gunakan Chrome/Edge terbaru atau simpan sebagai .csv.'));
      return new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    };
    var xml = function (s) { return new DOMParser().parseFromString(s, 'application/xml'); };
    return Promise.all([teks('xl/workbook.xml'), teks('xl/_rels/workbook.xml.rels'), teks('xl/sharedStrings.xml')]).then(function (h) {
      var wb = xml(h[0]), rels = xml(h[1]), lembar = wb.getElementsByTagName('sheet')[0]; if (!lembar) throw new Error('Lembar kerja tidak ditemukan.');
      var rid = lembar.getAttribute('r:id') || lembar.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), target = 'worksheets/sheet1.xml';
      Array.prototype.forEach.call(rels.getElementsByTagName('Relationship'), function (r) { if (r.getAttribute('Id') === rid) target = r.getAttribute('Target'); });
      target = target.replace(/^\/?xl\//, '').replace(/^\//, '');
      var ss = h[2] ? Array.prototype.map.call(xml(h[2]).getElementsByTagName('si'), function (si) { return Array.prototype.map.call(si.getElementsByTagName('t'), function (t) { return t.textContent; }).join(''); }) : [];
      return teks('xl/' + target).then(function (sh) {
        var doc = xml(sh), baris = [];
        var kolomKe = function (ref) { var m = String(ref).match(/^([A-Z]+)/), v = 0; if (!m) return -1; for (var i = 0; i < m[1].length; i++) v = v * 26 + m[1].charCodeAt(i) - 64; return v - 1; };
        Array.prototype.forEach.call(doc.getElementsByTagName('row'), function (row) {
          var r = [], nf = [];
          Array.prototype.forEach.call(row.getElementsByTagName('c'), function (c, urut) {
            var ci = c.getAttribute('r') ? kolomKe(c.getAttribute('r')) : urut, t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], val = '';
            if (t === 's') val = ss[Number(v && v.textContent)] || ''; else if (t === 'inlineStr') val = Array.prototype.map.call(c.getElementsByTagName('t'), function (x) { return x.textContent; }).join(''); else if (v) val = v.textContent;
            if ((!t || t === 'n') && v) nf[ci] = true;
            r[ci] = val;
          });
          if (r.some(function (x) { return x !== undefined && String(x).trim() !== ''; })) baris.push({ v: r, n: nf, r: Number(row.getAttribute('r')) || 0 });
        });
        var kepala = ((baris.shift() || {}).v || []).map(function (x) { return x == null ? '' : String(x); }), angka = {};
        return { kolom: kepala, baris: baris.map(function (b, bi) { var o = []; for (var i = 0; i < kepala.length; i++) { o[i] = b.v[i] == null ? '' : b.v[i]; if (b.n[i]) angka[bi + ',' + i] = true; } return o; }), angka: angka, nomor: baris.map(function (b, bi) { return b.r || bi + 2; }) };
      });
    });
  });
}
function unduhBlob(blob, nama) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }

/* ================= PRATINJAU CETAK ================= */
var KERTAS = { A4: [210, 297], F4: [215, 330], Letter: [216, 279], Amplop: [220, 110] }, MARGIN = { Narrow: 12.7, Normal: 25.4, Wide: 38.1, Tanpa: 0 };
/** Masukkan halaman A4 (mis. CV) ke area cetak apa pun dengan skala yang pas */
/** Pengaman: isi yang lebih tinggi dari kertas diperkecil agar tidak menabrak kaki halaman atau terpotong */
function pasLembar(el, hMm, mMm) {
  $$('.lembar', el).forEach(function (lb) {
    var isi = lb.firstElementChild; if (!isi || !isi.classList.contains('lembar-isi')) return;
    isi.style.transform = ''; isi.style.width = '';
    var hL = Number(lb.getAttribute('data-h')) || hMm, pxPerMm = lb.clientHeight / hL, tersedia = (hL - 2 * mMm - 5) * pxPerMm, tinggi = isi.scrollHeight;
    if (tinggi <= tersedia + 1) return;
    /* v1.4.9: kop gambar selebar kertas ikut meninggi saat isi dilebarkan → ukur ulang sampai benar-benar muat */
    for (var s = 1, n = 0; n < 12 && s > 0.55 && tinggi * s > tersedia + 1; n++) { s = Math.max(0.55, s * tersedia / (tinggi * s)); isi.style.width = (100 / s) + '%'; tinggi = isi.scrollHeight; }
    isi.style.transform = 'scale(' + s.toFixed(4) + ')';
  });
}
/** v1.3.0: pilihan stempel di bilah cetak bila menu Stempel berisi lebih dari satu stempel */
function pilihStempelCetak() {
  var d = (Sesi.boot && Sesi.boot.server && Sesi.boot.server.stempel) || []; if (d.length < 2) return '';
  return '<select class="inp kecil" data-o="idStempel" title="Stempel">' + d.map(function (x) { return '<option value="' + esc(x.id_berkas) + '"' + (x.utama ? ' selected' : '') + '>' + esc(x.nama) + '</option>'; }).join('') + '</select>';
}
function pasHalaman(o, html) { var s = Math.min(1, o.lebarIsi / 210, o.tinggiIsi / 297); return '<div style="width:210mm;transform:scale(' + s.toFixed(3) + ');transform-origin:top left">' + html + '</div>'; }
var Cetak = {
  /**
   * buka({ judul, opsi:{kertas, orientasi, margin}, halaman: function(st) → [html halaman…], alat, xlsx, ubah,
   *        tanpaKaki, tanpaPas,
   *        ttd: { dok:'surat', awal:id, stempel:true, posisi:function(w,h){return {x,y,w}} } })
   * Dengan ttd: pilih penanda tangan & stempel (hanya peran berizin). Stempel bisa digeser; posisinya disimpan per jenis dokumen.
   */
  buka: function (o) {
    if (!o.ttd) o.ttd = { dok: 'umum', awal: '', stempel: false, lepas: true };   // v1.4.0: setiap dokumen bisa diberi tanda tangan & stempel
    var st = Object.assign({ kertas: 'A4', orientasi: 'portrait', margin: 'Narrow' }, o.opsi || {});
    var bisaTtd = !!(o.ttd && (Sesi.boleh('cetak.stempel') || (Sesi.boot && Sesi.boot.me.id_berkas_ttd))), daftarTtd = [], bolehStempel = Sesi.boleh('cetak.stempel');
    st.idTtd = o.ttd && o.ttd.awal ? o.ttd.awal : ''; st.stempel = !!(o.ttd && o.ttd.stempel); st.ttd = null; st.bisaTtd = bisaTtd; st.ttdSiap = false; st.bolehStempel = bolehStempel;
    /* v1.4.2: tampilan cetak per jenis dokumen (besar logo & tanda tangan, huruf, warna tulisan) */
    var kunciGaya = kunciGayaCetak(o), bolehGaya = Sesi.boleh('cetak.stempel') || Sesi.boleh('pengaturan.ubah');
    st.gaya = gayaCetak(kunciGaya); if (st.gaya.huruf && typeof muatFontSertifikat === 'function') muatFontSertifikat();
    var el = document.createElement('div'); el.className = 'cetak-layar';
    el.innerHTML = '<div class="cetak-alat"><button class="btn btn-hantu kecil" data-x="tutup">' + ik('arrow-left') + ' Kembali</button><b class="tumbuh potong">' + esc(o.judul) + '</b>' +
      (o.kunciKertas ? '' : '<select class="inp kecil" data-o="kertas">' + Object.keys(KERTAS).map(function (k) { return '<option' + (k === st.kertas ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select>' +
      '<select class="inp kecil" data-o="orientasi"><option value="portrait"' + (st.orientasi === 'portrait' ? ' selected' : '') + '>Portrait</option><option value="landscape"' + (st.orientasi === 'landscape' ? ' selected' : '') + '>Landscape</option></select>' +
      '<select class="inp kecil" data-o="margin">' + Object.keys(MARGIN).map(function (k) { return '<option' + (k === st.margin ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select>') + (o.alat || '') +
      '<span class="baris kecil cg-ttd" data-ukuran-ttd hidden title="Besar tanda tangan">' + ik('pen-line', 's14') + '<input type="range" min="30" max="300" step="5" data-g="ttd" aria-label="Besar tanda tangan" value="' + Math.round((Number(st.gaya.ttd) || 1) * 100) + '" style="width:90px"><b data-gv="ttd">' + Math.round((Number(st.gaya.ttd) || 1) * 100) + '%</b></span>' +
      (bisaTtd ? '<select class="inp kecil" data-o="idTtd" title="Penanda tangan"><option value="">' + (bolehStempel ? 'Tanpa tanda tangan' : 'Penanda tangan bawaan dokumen') + '</option></select>' + (bolehStempel ? '<label class="cek kecil" title="Stempel"><input type="checkbox" data-o="stempel"' + (st.stempel ? ' checked' : '') + '> Stempel</label>' + pilihStempelCetak() : '') + '<span class="baris kecil" data-ukuran-stempel hidden><input type="range" min="20" max="55" step="1" data-o="stempelW" aria-label="Ukuran stempel" style="width:90px"></span>' : '') +
      (o.xlsx ? '<button class="btn btn-garis kecil" data-x="xlsx">' + ik('file-spreadsheet') + ' Excel</button>' : '') +
      (o.pdf ? '<button class="btn btn-garis kecil" data-x="pdf" title="PDF dengan penanda (bookmark) per bagian">' + ik('download') + ' Unduh PDF</button>' + (o.pdf.zip ? '<button class="btn btn-garis kecil" data-x="zip" title="Satu PDF untuk setiap orang, dikemas dalam ZIP">' + ik('folder-down') + ' ZIP per orang</button>' : '') : '') +
      '<button class="btn btn-garis kecil" data-x="gaya" title="Besar logo, tanda tangan & stempel, jenis huruf, warna tulisan">' + ik('sliders-horizontal') + ' Tampilan</button>' +
      '<button class="btn btn-emas kecil" data-x="cetak">' + ik('printer') + ' Cetak / PDF</button><span class="redup kecil" data-info></span></div>' +
      '<div class="cetak-gaya" hidden></div>' +
      (bisaTtd ? '<div class="pita-info kecil" data-tip-stempel hidden style="margin:8px 16px 0">' + ik('move', 's16') + '<span>Geser stempel di pratinjau agar pas menimpa tanda tangan. Posisinya disimpan untuk dokumen jenis ini.</span></div>' : '') +
      (bisaTtd ? '<div class="pita-info kecil pita-izin" data-izin-stempel hidden style="margin:8px 16px 0"></div>' : '') +
      '<div class="cetak-area"></div>';
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    var ukuran = function () { var k = KERTAS[st.kertas], w = st.orientasi === 'landscape' ? k[1] : k[0], h = st.orientasi === 'landscape' ? k[0] : k[1]; return { w: w, h: h, m: MARGIN[st.margin] }; };
    var posisi = function () {
      var semua = {}; try { semua = JSON.parse(App.set('POSISI_STEMPEL') || '{}'); } catch (e) { }
      var u = ukuran(), awal = st.berjangkar ? { x: 2, y: -4, w: 36 } : o.ttd && o.ttd.posisi ? o.ttd.posisi(u.w, u.h) : { x: u.w - u.m - 75, y: u.h - u.m - 70, w: 38 };
      return Object.assign({}, awal, semua[o.ttd.dok] || {}, st.posStempel || {});
    };
    /* Stempel menempel ke blok tanda tangan ([data-titik-stempel]) bila ada, sehingga tetap pas walau panjang isi tiap halaman berbeda.
       Posisi tersimpan = jarak (mm) dari titik itu; tanpa titik = jarak dari sudut kiri atas kertas. */
    var titikStempel = function (lb) {
      var t = lb.querySelector('[data-titik-stempel]'); if (!t) return null;
      var lr = lb.getBoundingClientRect(), tr = t.getBoundingClientRect(), mm = lr.height / (Number(lb.getAttribute('data-h')) || ukuran().h); if (!mm) return null;
      return { x: (tr.left - lr.left) / mm, y: (tr.top - lr.top) / mm };
    };
    var geserTitik = function () { var p = null; $$('.stempel-lap', el).forEach(function (im) { var lb = im.closest('.lembar'); if (!lb) return; im._titik = titikStempel(lb); letakkan(im, p || (p = posisi())); }); };
    var letakkan = function (im, p) { var a = im._titik || { x: 0, y: 0 }; im.style.left = Math.round((a.x + p.x) * 10) / 10 + 'mm'; im.style.top = Math.round((a.y + p.y) * 10) / 10 + 'mm'; };
    var pasangStempel = function () {
      $$('.stempel-lap', el).forEach(function (x) { x.remove(); });
      var tip = $('[data-tip-stempel]', el), uk = $('[data-ukuran-stempel]', el);
      var aktif = bisaTtd && bolehStempel && st.stempel && st.ttd && st.stempelBerkas;
      if (tip) tip.hidden = !aktif; if (uk) uk.hidden = !aktif;
      if (!aktif) return;
      var lembar = $$('.lembar', el).filter(function (lb) { return !lb.querySelector('[data-tanpa-stempel]') && (!o.ttd.lepas || lb.querySelector('[data-titik-stempel]')); });
      st.berjangkar = lembar.some(function (lb) { return !!lb.querySelector('[data-titik-stempel]'); });
      var p = posisi(); if (uk) $('input', uk).value = p.w;
      lembar.forEach(function (lb) {
        var im = document.createElement('img'); im.className = 'stempel-lap'; im.alt = 'Stempel'; im.draggable = false; im._titik = titikStempel(lb);
        im.setAttribute('data-berkas', st.stempelBerkas); letakkan(im, p); im.style.width = p.w + 'mm';
        lb.appendChild(im);
      });
      Berkas.pasang(el);
    };
    var simpanPosisi = debounce(function () { var p = posisi(); T('cetak.posisiStempel', { dok: o.ttd.dok, x: p.x, y: p.y, w: p.w }, { diam: true }).then(function (semua) { App.setting.POSISI_STEMPEL = JSON.stringify(semua); }, function () { }); }, 600);
    var pasUlang = null;
    var gambar = function () {
      var u = ukuran(), w = u.w, h = u.h, m = u.m;
      st.lebarIsi = w - 2 * m; st.tinggiIsi = h - 2 * m;
      st.ttd = bisaTtd ? daftarTtd.filter(function (t) { return t.id === st.idTtd; })[0] || null : null;
      st.stempelBerkas = st.ttd ? (st.ttd.id_berkas_stempel || (bolehStempel ? (daftarTtd.filter(function (t) { return t.id_berkas_stempel; })[0] || {}).id_berkas_stempel || '' : '')) : '';
      if (st.ttd && bolehStempel && st.idStempel) st.stempelBerkas = st.idStempel;   // v1.3.0: stempel dipilih dari menu Stempel
      /* v1.4.0: stempel & tanda tangan pejabat perlu persetujuan per dokumen (kecuali penyetuju / persetujuan dimatikan) */
      st.butuhIzin = !!(st.ttd && (st.ttd.milik !== 'saya' || (bolehStempel && st.stempel && st.stempelBerkas)));
      if (st.butuhIzin && !st.izin) { st.ditahan = true; cekIzin(); } else st.ditahan = !!(st.butuhIzin && st.izin && st.izin.perlu && st.izin.status !== 'Disetujui');
      tulisIzin();
      if (st.ditahan) { st.ttdTertahan = st.ttd; st.ttd = null; st.stempelBerkas = ''; }
      Cetak.stAktif = st;
      var kt = KERTAS[st.kertas], dimensi = function (or) { return or === 'landscape' ? { w: kt[1], h: kt[0] } : { w: kt[0], h: kt[1] }; };
      st.ukuranIsi = function (or) { var d = dimensi(or || st.orientasi); return { lebarIsi: d.w - 2 * m, tinggiIsi: d.h - 2 * m }; };
      var hal = o.halaman(st).map(function (x) { return typeof x === 'string' ? { isi: x } : x; }), gaya = document.getElementById('gaya-cetak') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'gaya-cetak' }));
      /* v1.2.0: halaman boleh beda orientasi (mis. nominatif landscape + CV portrait) → @page bernama per lembar */
      var campur = hal.some(function (x) { return x.orientasi && x.orientasi !== st.orientasi; }), dp = dimensi('portrait'), dl = dimensi('landscape');
      gaya.textContent = '@media print{@page{size:' + w + 'mm ' + h + 'mm;margin:0}' + (campur ? '@page cp-portrait{size:' + dp.w + 'mm ' + dp.h + 'mm;margin:0}@page cp-landscape{size:' + dl.w + 'mm ' + dl.h + 'mm;margin:0}.lembar[data-or=portrait]{page:cp-portrait}.lembar[data-or=landscape]{page:cp-landscape}' : '') + '}';
      st.campur = campur;
      $('.cetak-area', el).innerHTML = hal.map(function (x, i) { var or = x.orientasi || st.orientasi, d = dimensi(or); return '<div class="lembar" data-or="' + or + '" data-h="' + d.h + '" style="width:' + d.w + 'mm;height:' + d.h + 'mm;padding:' + m + 'mm;--mlb:' + m + 'mm"><div class="lembar-isi">' + x.isi + '</div>' + (o.tanpaKaki ? '' : '<div class="kaki-cetak" style="padding:0 ' + m + 'mm">' + kakiCetak(i + 1, hal.length) + '</div>') + '</div>'; }).join('');
      $('[data-info]', el).textContent = hal.length + ' halaman' + (campur ? ' · portrait & landscape' : '');
      terapkanGayaCetak($('.cetak-area', el), st.gaya);
      var ukTtd = $('[data-ukuran-ttd]', el); if (ukTtd) ukTtd.hidden = !$('.cetak-area [data-titik-stempel] img, .cetak-area img.ttd-gbr', el);   // v1.4.3
      Berkas.pasang(el);
      /* v1.4.9: gambar kop/logo/tanda tangan dari Drive baru punya src setelah berkasnya diunduh → ukur ulang setiap gambar selesai dimuat (dulu isi bawah bisa terpotong) */
      pasUlang = o.tanpaPas ? null : function () { pasLembar(el, h, m); geserTitik(); };
      if (pasUlang) { pasLembar(el, h, m); if (!el._dengarGambar) { el._dengarGambar = true; $('.cetak-area', el).addEventListener('load', function () { if (pasUlang) pasUlang(); }, true); } }
      pasangTtdLepas();
      pasangStempel();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(geserTitik);
      if (o.setelahGambar) try { o.setelahGambar(el, st); } catch (er) { console.error(er); }   // v1.4.0: mis. pilihan kolom
    };
    /* v1.4.2: panel Tampilan */
    var simpanGaya = debounce(function (semua) {
      if (!bolehGaya) return;
      T('cetak.gaya', { dok: kunciGaya, gaya: st.gaya, semua: !!semua }, { diam: true }).then(function (r) { App.setting.GAYA_CETAK = JSON.stringify(r || {}); if (semua) Toast.sukses('Tampilan dipakai untuk semua jenis dokumen.'); }, function (er) { Toast.galat(er.message || 'Tampilan gagal disimpan.'); });
    }, 700);
    var panelGaya = function () {
      var p = $('.cetak-gaya', el); if (!p.hidden) { p.hidden = true; return; }
      var g = st.gaya, pct = function (v) { return Math.round((Number(v) || 1) * 100); };
      var geser = function (k, label, nilai, min, max) { return '<label class="cg-isian"><span>' + label + ' <b data-gv="' + k + '">' + nilai + (k === 'stempel' ? ' mm' : '%') + '</b></span><input type="range" data-g="' + k + '" min="' + min + '" max="' + max + '" step="' + (k === 'stempel' ? 1 : 5) + '" value="' + nilai + '"></label>'; };
      var adaStempel = bisaTtd && bolehStempel && st.stempel && st.ttd && st.stempelBerkas;
      p.innerHTML = '<div class="cg-baris">' + geser('logo', 'Besar logo', pct(g.logo), 30, 300) + geser('ttd', 'Besar tanda tangan', pct(g.ttd), 30, 300) +
        (adaStempel ? geser('stempel', 'Besar stempel', posisi().w, 20, 55) : '') +
        '<label class="cg-isian"><span>Jenis huruf</span><select class="inp kecil" data-g="huruf"><option value="">Bawaan dokumen</option>' + FONT_DOKUMEN.map(function (f) { return '<option' + (f === g.huruf ? ' selected' : '') + ' style="font-family:\'' + f + '\'">' + f + '</option>'; }).join('') + '</select></label>' +
        '<label class="cg-isian"><span>Warna tulisan</span><span class="baris" style="gap:6px"><input type="color" data-g="warna" value="' + (g.warna || '#111827') + '"><label class="cek kecil"><input type="checkbox" data-g="warnaAsli"' + (g.warna ? '' : ' checked') + '> Bawaan</label></span></label></div>' +
        '<div class="cg-baris cg-kaki"><span class="redup kecil tumbuh">' + (bolehGaya ? 'Tersimpan otomatis untuk dokumen jenis ini.' : 'Hanya untuk cetakan ini (menyimpan butuh izin stempel atau pengaturan).') + ' Besar stempel juga bisa diatur di sini saat stempel dipakai.</span>' +
        '<button class="btn btn-hantu kecil" data-gx="reset">' + ik('rotate-ccw', 's14') + ' Kembalikan bawaan</button>' + (bolehGaya ? '<button class="btn btn-garis kecil" data-gx="semua">' + ik('copy', 's14') + ' Pakai untuk semua dokumen</button>' : '') + '<button class="btn btn-hantu kecil" data-gx="tutup" aria-label="Tutup">' + ik('x', 's14') + '</button></div>';
      p.hidden = false;
    };
    el.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-g'); if (!k) return;
      var lbl = $('[data-gv="' + k + '"]', el);
      if (k === 'logo' || k === 'ttd') { st.gaya[k] = Number(e.target.value) / 100; $$('[data-g="' + k + '"]', el).forEach(function (x) { if (x !== e.target) x.value = e.target.value; }); $$('[data-gv="' + k + '"]', el).forEach(function (x) { x.textContent = e.target.value + '%'; }); terapkanGayaCetak($('.cetak-area', el), st.gaya, true); if (pasUlang) pasUlang(); }
      else if (k === 'stempel') { if (lbl) lbl.textContent = e.target.value + ' mm'; var ps = posisi(); st.posStempel = { x: ps.x, y: ps.y, w: Number(e.target.value) }; $$('.stempel-lap', el).forEach(function (x) { x.style.width = e.target.value + 'mm'; }); var us = $('[data-o=stempelW]', el); if (us) us.value = e.target.value; simpanPosisi(); }
      else if (k === 'warna') { st.gaya.warna = e.target.value; var c = $('[data-g=warnaAsli]', el); if (c) c.checked = false; terapkanGayaCetak($('.cetak-area', el), st.gaya, true); }
    });
    el.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-g'); if (!k) return;
      if (k === 'huruf') { st.gaya.huruf = e.target.value; if (st.gaya.huruf && typeof muatFontSertifikat === 'function') muatFontSertifikat(); }
      if (k === 'warnaAsli') st.gaya.warna = e.target.checked ? '' : ($('[data-g=warna]', el) || {}).value || '#111827';
      if (k === 'stempel') return;
      gambar(); simpanGaya();
    });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-gx]'); if (!b) return; var a = b.getAttribute('data-gx'), p = $('.cetak-gaya', el);
      if (a === 'tutup') { p.hidden = true; return; }
      if (a === 'reset') { st.gaya = { logo: 1, ttd: 1, huruf: '', warna: '' }; gambar(); simpanGaya(); p.hidden = true; panelGaya(); return; }
      if (a === 'semua') konfirmasi('Pakai untuk semua dokumen?', 'Besar logo & tanda tangan, jenis huruf, dan warna tulisan ini akan dipakai di semua jenis dokumen, menggantikan pengaturan per dokumen yang sudah ada.', { ya: 'Pakai untuk semua' }).then(function (y) { if (y) simpanGaya(true); });
    });
    /* v1.4.0: izin stempel per dokumen */
    var cekIzin = function () {
      if (st.memeriksaIzin) return; st.memeriksaIzin = true;
      Q('stempel.izin', { judul: o.judul, dok: o.ttd.dok }, { ttl: 0, paksa: true }).then(function (r) { st.izin = r || { perlu: false }; st.memeriksaIzin = false; gambar(); }, function () { st.izin = { perlu: false, galat: true }; st.memeriksaIzin = false; gambar(); });
    };
    var tulisIzin = function () {
      var p = $('[data-izin-stempel]', el); if (!p) return;
      var iz = st.izin, tampil = st.butuhIzin && iz && iz.perlu && iz.status !== 'Disetujui';
      p.hidden = !(tampil || (st.butuhIzin && !iz));
      if (st.butuhIzin && !iz) { p.innerHTML = ik('loader', 's16') + '<span>Memeriksa izin stempel & tanda tangan…</span>'; return; }
      if (!tampil) return;
      var teks = iz.status === 'Menunggu' ? 'Permintaan memakai stempel/tanda tangan di dokumen ini sudah dikirim dan <b>menunggu persetujuan</b>. Anda akan mendapat notifikasi saat disetujui.'
        : iz.status === 'Ditolak' ? 'Permintaan sebelumnya <b>ditolak</b>' + (iz.catatan ? ': ' + esc(iz.catatan) : '') + '. Anda bisa meminta lagi.'
          : iz.status === 'Kedaluwarsa' ? 'Persetujuan untuk dokumen ini sudah lewat masa berlaku. Minta persetujuan baru.'
            : 'Stempel dan tanda tangan pejabat baru bisa dipakai setelah <b>disetujui</b> untuk dokumen ini. Setiap pemakaian dicatat di arsip.';
      p.innerHTML = ik('shield-check', 's16') + '<span class="tumbuh">' + teks + '</span>' + (iz.status === 'Menunggu' ? '<button class="btn btn-garis kecil" data-x="izin-cek">Periksa lagi</button>' : '<button class="btn btn-emas kecil" data-x="izin-minta">Minta persetujuan</button>');
    };
    var mintaIzin = function () {
      var t = st.ttdTertahan, jenis = t && t.milik !== 'saya' && st.stempel && bolehStempel ? 'Stempel + tanda tangan' : t && t.milik !== 'saya' ? 'Tanda tangan pejabat' : 'Stempel';
      var m = Modal.buka({ judul: 'Minta persetujuan ' + jenis.toLowerCase(), isi: '<p class="kecil">Dokumen: <b>' + esc(o.judul) + '</b></p><div class="isian mt16"><label>Alasan / keperluan</label><textarea class="inp" id="iz-alasan" rows="2" placeholder="Contoh: laporan ke dinas tenaga kerja"></textarea></div><p class="redup kecil mt8">Penyetuju (Super Admin atau yang diberi izin) mendapat notifikasi. Setelah disetujui, buka lagi dokumen ini lalu cetak.</p>',
        kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="iz-kirim">' + ik('send', 's16') + ' Kirim permintaan</button>' });
      $('#iz-kirim', m.el).onclick = function () { sibuk(this, function () { return T('stempel.minta', { judul: o.judul, dok: o.ttd.dok, jenis: jenis, alasan: $('#iz-alasan', m.el).value }).then(function () { m.tutup(); st.izin = Object.assign({}, st.izin, { status: 'Menunggu' }); Toast.sukses('Permintaan terkirim ke penyetuju.'); gambar(); }, tampilGalat); }); };
    };
    var catatPakai = function (cara) {
      var t = st.ttd; if (!t) return;
      var pakaiStempel = !!(bolehStempel && st.stempel && st.stempelBerkas), pakaiTtd = !!t.id_berkas_ttd;
      if (!pakaiStempel && !pakaiTtd) return;
      T('stempel.pakai', { id_ttd: t.id, judul: o.judul, dok: o.ttd.dok, ttd: pakaiTtd, stempel: pakaiStempel, cara: cara, halaman: $$('.cetak-area .lembar', el).length }, { diam: true }).catch(function () { });
    };
    /* v1.4.0: dokumen tanpa blok tanda tangan → blok tanda tangan lepas di halaman terakhir, bisa digeser */
    var kunciLepas = 'smsp_ttdlap_' + (o.ttd.dok || 'umum');
    var posLepas = function () { var u = ukuran(), p = null; try { p = JSON.parse(localStorage.getItem(kunciLepas) || 'null'); } catch (e) { } return p || { x: u.w - u.m - 72, y: u.h - u.m - 58 }; };
    var pasangTtdLepas = function () {
      $$('.ttd-lap', el).forEach(function (x) { x.remove(); });
      if (!o.ttd.lepas || !st.ttd || $('.cetak-area [data-titik-stempel]', el)) return;
      var semua = $$('.cetak-area .lembar', el), lb = semua[semua.length - 1]; if (!lb) return;
      var n = App.sekarang(), t = st.ttd, p = posLepas(), d = document.createElement('div');
      d.className = 'ttd-lap'; d.style.left = p.x + 'mm'; d.style.top = p.y + 'mm'; d.title = 'Geser untuk memindahkan';
      d.innerHTML = '<div>' + esc(typeof kotaSurat === 'function' ? kotaSurat() : '') + ', ' + fTgl(n.ymd) + '</div><div>' + esc(typeof instansiCetak === 'function' ? instansiCetak() : App.set('NAMA_PERUSAHAAN')) + '</div><div data-titik-stempel class="ttd-lap-gbr">' + (t.id_berkas_ttd ? '<img alt="" data-berkas="' + esc(t.id_berkas_ttd) + '">' : '') + '</div><b><u>' + esc(t.nama || '') + '</u></b><div>' + esc(t.jabatan || '') + '</div>';
      lb.appendChild(d); Berkas.pasang(lb);
    };
    /* Geser stempel: posisi dalam mm dari sudut kiri atas kertas, sama untuk semua halaman */
    var seret = null;
    el.addEventListener('pointerdown', function (e) {
      var tl = e.target.closest('.ttd-lap');
      if (tl && !e.target.closest('.stempel-lap')) {   // v1.4.0: geser blok tanda tangan lepas
        e.preventDefault(); var lb0 = tl.closest('.lembar'), sk = lb0.getBoundingClientRect().height / (Number(lb0.getAttribute('data-h')) || ukuran().h), p0 = posLepas();
        seret = { ttd: tl, skala: sk, x0: e.clientX, y0: e.clientY, p: p0 }; tl.setPointerCapture(e.pointerId); tl.classList.add('diseret'); return;
      }
      var im = e.target.closest('.stempel-lap'); if (!im) return; e.preventDefault();
      var lb = im.closest('.lembar'), skala = lb.getBoundingClientRect().height / (Number(lb.getAttribute('data-h')) || ukuran().h);
      seret = { im: im, skala: skala, x0: e.clientX, y0: e.clientY, p: posisi() }; im.setPointerCapture(e.pointerId); im.classList.add('diseret');
    });
    el.addEventListener('pointermove', function (e) {
      if (seret && seret.ttd) { var uu = ukuran(), nx = Math.max(0, Math.min(uu.w - 40, seret.p.x + (e.clientX - seret.x0) / seret.skala)), ny = Math.max(0, Math.min(uu.h - 20, seret.p.y + (e.clientY - seret.y0) / seret.skala)); seret.baru = { x: Math.round(nx * 10) / 10, y: Math.round(ny * 10) / 10 }; seret.ttd.style.left = seret.baru.x + 'mm'; seret.ttd.style.top = seret.baru.y + 'mm'; geserTitik(); return; }
      if (!seret) return; var u = ukuran();
      var a = seret.im._titik || { x: 0, y: 0 }, x = a.x + seret.p.x + (e.clientX - seret.x0) / seret.skala, y = a.y + seret.p.y + (e.clientY - seret.y0) / seret.skala;
      x = Math.max(0, Math.min(u.w - seret.p.w, x)) - a.x; y = Math.max(0, Math.min(u.h - seret.p.w, y)) - a.y;     // tetap di dalam kertas
      st.posStempel = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w: seret.p.w };
      $$('.stempel-lap', el).forEach(function (s) { letakkan(s, st.posStempel); });
    });
    el.addEventListener('pointerup', function () {
      if (seret && seret.ttd) { seret.ttd.classList.remove('diseret'); if (seret.baru) try { localStorage.setItem(kunciLepas, JSON.stringify(seret.baru)); } catch (e) { } seret = null; return; }
      if (!seret) return; seret.im.classList.remove('diseret'); seret = null; if (st.posStempel) simpanPosisi(); });
    el.addEventListener('input', function (e) { if (e.target.getAttribute('data-o') === 'stempelW') { var p = posisi(); st.posStempel = { x: p.x, y: p.y, w: Number(e.target.value) }; $$('.stempel-lap', el).forEach(function (s) { s.style.width = e.target.value + 'mm'; }); simpanPosisi(); } });
    el.addEventListener('change', function (e) {
      if (e.target.closest('.cetak-gaya') || e.target.hasAttribute('data-g')) return;   // v1.4.2: panel Tampilan punya penangan sendiri
      var k = e.target.getAttribute('data-o'); if (k === 'stempelW') return;
      if (k === 'stempel') { st.stempel = e.target.checked; gambar(); return; }   // v1.4.0: gambar ulang agar izin stempel ikut diperiksa
      if (k === 'idStempel') { st.idStempel = e.target.value; gambar(); return; }
      if (k) { st[k] = e.target.value; gambar(); } else if (o.ubah) { o.ubah(e, st); gambar(); }
    });
    el.addEventListener('click', function (e) {
      var x = e.target.closest('[data-x]'); if (!x) return; var a = x.getAttribute('data-x');
      if (a === 'tutup') { el.remove(); document.body.style.overflow = ''; Cetak.stAktif = null; }
      if (a === 'izin-minta') mintaIzin();
      if (a === 'gaya') panelGaya();
      if (a === 'izin-cek') { st.izin = null; gambar(); }
      if ((a === 'pdf' || a === 'zip') && typeof unduhPdfCetak === 'function') { catatPakai(a); unduhPdfCetak(el, o, a, x); }   // v1.3.0 (+ arsip stempel v1.4.0)
      if (a === 'cetak') {
        catatPakai('cetak');   // v1.4.0: arsip pemakaian stempel & tanda tangan
        if (o.saatCetak) try { o.saatCetak(st); } catch (er) { }
        document.body.classList.add('mencetak'); setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('mencetak'); }, 500); }, 300);
      }
      if (a === 'xlsx') o.xlsx();
    });
    gambar();
    if (bisaTtd) Q('ttd.list', {}).then(function (d) {
      daftarTtd = d || []; st.ttdSiap = true; var sel = $('[data-o=idTtd]', el); if (!sel) return;
      if (st.idTtd === '*') st.idTtd = (daftarTtd[0] || {}).id || '';
      if (st.idTtd === 'SAYA') st.idTtd = (daftarTtd.filter(function (t) { return t.milik === 'saya'; })[0] || {}).id || '';
      sel.innerHTML = '<option value="">' + (bolehStempel ? 'Tanpa tanda tangan' : 'Penanda tangan bawaan dokumen') + '</option>' + daftarTtd.map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === st.idTtd ? ' selected' : '') + '>' + (t.milik === 'saya' ? 'Tanda tangan saya · ' + esc(t.jabatan) : esc(t.nama + ' · ' + t.jabatan) + (t.id_berkas_stempel || !bolehStempel ? '' : ' (tanpa stempel)')) + '</option>'; }).join('');
      gambar();
    }, function () { });
    return { segarkan: gambar, st: st, el: el };
  }
};
/* v1.4.2: tampilan cetak per jenis dokumen — besar logo & tanda tangan, jenis huruf, warna tulisan */
var FONT_DOKUMEN = ['Inter', 'Plus Jakarta Sans', 'Arial', 'Calibri', 'Tahoma', 'Verdana', 'Times New Roman', 'Georgia', 'Cambria', 'Book Antiqua', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Raleway', 'Merriweather', 'Lora', 'Playfair Display', 'Libre Baskerville', 'Cormorant Garamond', 'EB Garamond', 'Cinzel', 'Oswald', 'Great Vibes', 'Dancing Script', 'Courier New'];
function kunciGayaCetak(o) {
  if (o.jenisDok) return o.jenisDok;
  if (o.ttd && o.ttd.dok && o.ttd.dok !== 'umum') return o.ttd.dok;
  var j = String(o.judul || 'umum').split(/ — | · |\(/)[0].trim();
  if (/^cv\b/i.test(j)) j = 'cv'; else if (/^berkas lengkap/i.test(j)) j = 'berkas-lengkap';
  return j.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'umum';
}
function gayaCetak(kunci) {
  var a = {}; try { a = JSON.parse(App.set('GAYA_CETAK') || '{}') || {}; } catch (e) { }
  return Object.assign({ logo: 1, ttd: 1, huruf: '', warna: '' }, a.bawaan || {}, a[kunci] || {});
}
function gelapWarna(c) { var m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c || ''); if (!m || (m[4] !== undefined && Number(m[4]) < .5)) return false; return (.2126 * m[1] + .7152 * m[2] + .0722 * m[3]) / 255 < .45; }
/** Terapkan tampilan ke area cetak. Warna hanya mengganti tulisan berwarna gelap (tulisan putih di pita berwarna tetap terbaca). */
function terapkanGayaCetak(area, g, langsung) {
  if (!area) return; g = g || {};
  area.style.setProperty('--skala-logo', String(Number(g.logo) || 1)); area.style.setProperty('--skala-ttd', String(Number(g.ttd) || 1));
  area.classList.toggle('dok-huruf', !!g.huruf); if (g.huruf) area.style.setProperty('--dok-huruf', "'" + g.huruf + "', 'Inter', Arial, sans-serif"); else area.style.removeProperty('--dok-huruf');
  $$('[data-seimbang]', area).forEach(function (im) { if (im.complete) seimbangLogo(im); });
  $$('[data-warna-asli]', area).forEach(function (x) { var a = x.getAttribute('data-warna-asli'); x.style.removeProperty('color'); if (a) x.style.setProperty('color', a); x.removeAttribute('data-warna-asli'); });
  if (!g.warna) return;
  $$('.lembar, .lembar *', area).forEach(function (x) {
    if (x.closest('svg') || x.tagName === 'IMG') return;
    if (gelapWarna(getComputedStyle(x).color)) { x.setAttribute('data-warna-asli', x.style.getPropertyValue('color') || ''); x.style.setProperty('color', g.warna, 'important'); }
  });
}
/** Blok tanda tangan untuk dokumen: tanggal & tempat, nama perusahaan, gambar tanda tangan (bila dipilih), nama & jabatan */
/** Penanda tangan yang dipakai dokumen: pilihan di toolbar (peran berizin), selain itu data bawaan dokumen */
function ttdDipakai(st, cadangan) { return st && st.bisaTtd ? (st.ttdSiap ? (st.ttd || (st.bolehStempel ? null : cadangan || null)) : cadangan) : (cadangan || null); }
function blokTandaTangan(st, o) {
  o = o || {}; var t = st && st.ttd;
  var gbr = t && t.id_berkas_ttd ? '<img alt="" class="ttd-gbr" data-berkas="' + esc(t.id_berkas_ttd) + '" style="max-height:1.9cm;max-width:5cm">' : (o.ttdData ? '<img alt="" src="' + o.ttdData + '" style="max-height:1.9cm;max-width:5cm">' : '');
  var nama = t ? t.nama : (o.nama || App.set('DIREKTUR') || '(.................................)'), jab = t ? t.jabatan : (o.jabatan || 'Pimpinan');
  return '<div style="text-align:center;min-width:6cm;font-size:' + (o.ukuran || '10.5pt') + '">' + (o.atas || '') + '<div data-titik-stempel style="height:2cm;display:flex;align-items:center;justify-content:center">' + gbr + '</div><b><u>' + esc(nama) + '</u></b><br>' + esc(jab) + '</div>';
}
function kakiCetak(i, n) {
  var me = Sesi.boot ? Sesi.boot.me : {}, w = App.sekarang();
  return '<div style="display:flex;justify-content:space-between"><span>Dicetak oleh ' + esc(typeof instansiCetak === 'function' ? instansiCetak() : App.set('NAMA_PERUSAHAAN')) + ', pengguna ' + esc(me.username || '-') + ', pada ' + fTgl(w.ymd) + ' ' + w.jam.slice(0, 5) + ' ' + w.zona + '</span><span>Halaman ' + i + ' dari ' + n + '</span></div>';
}
/** v1.2.0: kop surat per jenis dokumen (Master Data → Kop Surat): posisi logo kiri/kanan/keduanya/tengah, banyak logo,
 *  token 'LOGO' (logo perusahaan), 'PEMILIK' (logo instansi pemilik program) atau ID berkas dari Pustaka Logo. */
var KOP_BAWAAN = { tata: 'kiri', kiri: ['LOGO'], kanan: [], tengah: [], alamat: 'samping', tinggi: 22, garis: 'ganda' };
function kopAtur(jenis) { var a = {}; try { a = JSON.parse(App.set('KOP_ATUR') || '{}') || {}; } catch (e) { } return Object.assign({}, KOP_BAWAAN, a.bawaan || {}, (jenis && a[jenis]) || {}); }
function kopSurat(sub, jenis, opsi) {
  opsi = opsi || {};
  if (!opsi.atur && typeof kopGambarHtml === 'function') { var kg = kopGambarHtml(sub, jenis, opsi); if (kg) return kg; }   // v1.4.0: kop dari gambar (per instansi pemilik / jenis dokumen)
  var a = opsi.atur || kopAtur(jenis), tinggi = Math.max(10, Math.min(35, Number(a.tinggi) || 22));
  /* v1.3.0: set logo program menggantikan daftar logo (tata letak, alamat & garis tetap dari Kop surat) */
  var set = opsi.set && opsi.set.logo && opsi.set.logo.length ? opsi.set : null, skala = {};
  if (set) {
    a = Object.assign({}, a); var sisi = { kiri: [], kanan: [], tengah: [] };
    set.logo.forEach(function (x) { var id = x.id === 'LOGO' || x.id === 'PEMILIK' ? x.id : x.id_berkas; sisi[x.sisi] = sisi[x.sisi] || []; sisi[x.sisi].push(id); skala[id] = x.skala || 1; });
    a.kiri = sisi.kiri; a.kanan = sisi.kanan; a.tengah = sisi.tengah; a.ukuran = 'seimbang';
    a.tata = sisi.tengah.length && !sisi.kiri.length && !sisi.kanan.length ? 'tengah' : sisi.kiri.length && sisi.kanan.length ? 'kiri-kanan' : sisi.kiri.length ? 'kiri' : 'kanan';
    if (a.tata === 'tengah') a.tengah = sisi.tengah; else if (sisi.tengah.length) a.kanan = a.kanan.concat(sisi.tengah);
  }
  var seimbang = a.ukuran === 'seimbang' ? ' data-seimbang="' + tinggi + '"' : '';
  var img = function (id) {
    var sk = seimbang ? seimbang + ' data-skala="' + (skala[id] || 1) + '"' : '';
    if (id === 'LOGO') return '<img alt=""' + sk + ' src="assets/logo.png"' + (App.set('LOGO') ? ' data-berkas="' + esc(App.set('LOGO')) + '"' : '') + '>';
    if (id === 'PEMILIK') return opsi.pemilik ? '<img alt=""' + sk + ' data-berkas="' + esc(opsi.pemilik) + '">' : '';
    return id ? '<img alt=""' + sk + ' data-berkas="' + esc(id) + '">' : '';
  };
  var grup = function (daftar) { var h = (daftar || []).map(img).filter(String).join(''); return h ? '<div class="kop-logo">' + h + '</div>' : ''; };
  var alamat = esc([App.set('ALAMAT'), App.set('TELEPON'), App.set('EMAIL_KANTOR'), App.set('WEBSITE')].filter(String).join(' · '));
  var teks = '<div class="tk"><b>' + esc(App.set('NAMA_PERUSAHAAN')) + '</b>' + (a.alamat === 'samping' ? '<small>' + alamat + '</small>' : '') + (sub ? '<div style="font-size:10pt;margin-top:4pt">' + sub + '</div>' : '') + '</div>';
  var kiri = a.tata === 'kiri' || a.tata === 'kiri-kanan' ? grup(a.kiri) : '', kanan = a.tata === 'kanan' || a.tata === 'kiri-kanan' ? grup(a.kanan) : '';
  var garis = a.garis === 'tidak' ? 'border-bottom:0' : a.garis === 'tunggal' ? 'border-bottom:1.2pt solid #111827' : '';
  var badan = a.tata === 'tengah' ? '<div class="kop kop-tengah" style="--kop-h:' + tinggi + 'mm;' + garis + '">' + grup(a.tengah) + teks + '</div>'
    : '<div class="kop" style="--kop-h:' + tinggi + 'mm;' + garis + '">' + kiri + teks + kanan + '</div>';
  return badan + (a.alamat === 'bawah' ? '<div class="kop-alamat">' + alamat + '</div>' : '');
}
/** v1.3.0: besar logo diseimbangkan menurut luas (bukan lebar), dibatasi tinggi kop dan lebar 4 cm. skala = geser per logo. */
function seimbangLogo(im) {
  var nw = im.naturalWidth, nh = im.naturalHeight; if (!nw || !nh) return;
  var r = nw / nh, sk = Math.max(0.6, Math.min(1.6, Number(im.getAttribute('data-skala')) || 1)), hMaks = Number(im.getAttribute('data-seimbang')) || 22;
  /* v1.4.2: tinggi logo di Kop Surat dan "Besar logo" di layar cetak ikut berlaku (sebelumnya dibatasi 20 mm). Bawaan (22 mm, 100%) sama persis dengan sebelumnya. */
  var g = Number(getComputedStyle(im).getPropertyValue('--skala-logo')) || 1, f = Math.max(1, hMaks / 22) * g;
  var luas = 300 * sk * sk * f * f, h = Math.sqrt(luas / r), w = h * r;
  h = Math.max(8 * g, Math.min(Math.min(20 * f, hMaks * g), h)); w = h * r; if (w > 40 * f) { w = 40 * f; h = w / r; }
  im.style.height = h.toFixed(1) + 'mm'; im.style.width = w.toFixed(1) + 'mm'; im.style.maxWidth = 'none';
}
document.addEventListener('load', function (e) { var t = e.target; if (t && t.tagName === 'IMG' && t.hasAttribute('data-seimbang')) seimbangLogo(t); }, true);
/** QR sebagai SVG (pustaka kecil di qr.js) */
function qrSvg(teks, ukuran) { try { return QR.svg(teks, ukuran || 96); } catch (e) { return ''; } }
/** v1.4.3: QR untuk sertifikat & dokumen — tepi putih 4 modul (standar QR) agar pasti terbaca walau di atas gambar latar.
 *  Besar kode yang tampil tetap sama: tepi tambahan melebar ke luar kotaknya. */
function qrSvgTepi(teks, ukuran) {
  try {
    var q = qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(teks))); q.make();
    var n = q.getModuleCount(), m = 4, c = Math.max(2, Math.floor((ukuran || 240) / (n + 2))), skala = (n + 2 * m) / (n + 2) * 100, geser = (m - 1) / (n + 2) * 100;
    return q.createSvgTag(c, c * m).replace('<svg', '<svg data-qr-tepi shape-rendering="crispEdges" style="width:' + skala.toFixed(3) + '%;height:auto;display:block;max-width:none;margin:-' + geser.toFixed(3) + '%;-webkit-print-color-adjust:exact;print-color-adjust:exact"');
  } catch (e) { return ''; }
}
/** Varian berukuran tetap (px) untuk QR di dalam baris teks (sertifikat bawaan, surat, kwitansi). Ukuran tampil = ukuran lama. */
function qrSvgTepiPx(teks, ukuran) {
  try { var q = qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(teks))); q.make(); var n = q.getModuleCount(), w = Math.max(2, Math.floor((ukuran || 96) / (n + 2))) * (n + 2);
    return '<span style="display:inline-block;width:' + w + 'px;height:' + w + 'px;vertical-align:top;line-height:0">' + qrSvgTepi(teks, ukuran) + '</span>'; } catch (e) { return qrSvg(teks, ukuran); }
}
