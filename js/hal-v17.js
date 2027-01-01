/* =====================================================================
 * hal-v17.js — v1.7.0
 *  Isian CV per jenis · layanan CV berbayar · catatan instruktur · aktivitas siswa · pilihan tampilan daftar
 *  (List / Detail / Card) · corak latar & corak menu · NIK berformat teks · pencatatan pembukaan aplikasi
 * =================================================================== */
'use strict';
aksiBaca('akun.buka aktivitas.siswa catatan.list nik.status');

/* ================= 1. ISIAN CV PER JENIS ================= */
var PENDIDIKAN_BAWAAN = ['SD', 'SMP', 'SMA', 'SMK', 'D1', 'D2', 'D3', 'D4', 'S1', 'S2', 'S3'], TAHAP_CV = ['Dasar', 'Menengah', 'Mahir', 'Ahli'], SKALA_CV = ['Lokal', 'Regional', 'Nasional', 'International'];
var CvForm = {
  /** [jenis, judul, tombol, keterangan, [isian]] — urutan = urutan di formulir */
  JENIS: [
    ['pendidikan', 'Riwayat pendidikan', 'Tambah pendidikan', '', [{ k: 'sekolah', label: 'Alumni / sebelumnya sekolah atau kuliah di mana', ph: 'Contoh: SMK Negeri 1 Bekasi', lebar: 'penuh', utama: 1 }, { k: 'jenjang', label: 'Pendidikan terakhir', tipe: 'pilih', master: 'pendidikan', bantu: 'SMA/SMK boleh dikosongkan.' }, { k: 'jurusan', label: 'Jurusan', bantu: 'SMA cukup tulis SMA, atau dikosongkan.' }, { k: 'gelar', label: 'Gelar', ph: 'Contoh: S.Kom', kapital: false, bantu: 'SMA/SMK boleh dikosongkan.' }, { k: 'tahun', label: 'Tamatan tahun', tahun: 1 }]],
    ['keterampilan', 'Keterampilan', 'Tambah keterampilan', '', [{ k: 'nama', label: 'Nama keterampilan', ph: 'Contoh: Instalasi panel listrik', utama: 1 }, { k: 'tingkat', label: 'Tahapan keterampilan', tipe: 'pilih', opsi: TAHAP_CV }]],
    ['bahasa', 'Bahasa', 'Tambah bahasa', '', [{ k: 'nama', label: 'Bahasa', ph: 'Contoh: Bahasa Jepang', utama: 1 }, { k: 'tingkat', label: 'Tahapan keterampilan', tipe: 'pilih', opsi: TAHAP_CV }]],
    ['sertifikasi', 'Sertifikasi', 'Tambah sertifikasi', '', [{ k: 'nama', label: 'Nama sertifikasi', utama: 1 }, { k: 'keahlian', label: 'Bidang keahlian sertifikasi' }, { k: 'skala', label: 'Skala sertifikasi', tipe: 'pilih', opsi: ['BNSP', 'Non BNSP'] }, { k: 'bidang', label: 'Bidang sertifikasi' }]],
    ['media_sosial', 'Media sosial', 'Tambah media sosial', 'Bisa lebih dari satu.', [{ k: 'nama', label: 'Nama media sosial', ph: 'Nama akun atau tautan, mis. @rina.kusuma', kapital: false, utama: 1 }, { k: 'platform', label: 'Jenis media sosial', tipe: 'pilih', opsi: ['Instagram', 'TikTok', 'Facebook', 'LinkedIn', 'Lainnya'] }, { k: 'platform_lain', label: 'Sebutkan jenis lainnya', ph: 'Contoh: YouTube', kapital: false, jika: ['platform', 'Lainnya'] }]],
    ['prestasi', 'Prestasi', 'Tambah prestasi', '', [{ k: 'nama', label: 'Nama prestasi', utama: 1 }, { k: 'bidang', label: 'Bidang prestasi' }, { k: 'skala', label: 'Skala prestasi', tipe: 'pilih', opsi: SKALA_CV }]],
    ['minat', 'Minat', 'Tambah minat', 'Bisa lebih dari satu.', [{ k: 'nama', label: 'Minat', ph: 'Contoh: Otomotif', lebar: 'penuh', utama: 1 }]],
    ['referensi', 'Referensi', 'Tambah referensi', 'Orang yang bisa dihubungi calon pemberi kerja.', [{ k: 'nama', label: 'Nama', utama: 1 }, { k: 'telp', label: 'Nomor telepon', tipe: 'hp' }, { k: 'email', label: 'Email', tipe: 'email' }, { k: 'bekerja', label: 'Bekerja di' }]],
    ['pelatihan_luar', 'Pelatihan di luar negeri', 'Tambah pelatihan luar negeri', '', [{ k: 'nama', label: 'Nama pelatihan', utama: 1 }, { k: 'bidang', label: 'Bidang pelatihan' }, { k: 'durasi', label: 'Durasi pelatihan', ph: 'Contoh: 3 bulan', kapital: false }, { k: 'tahun', label: 'Tamatan tahun', tahun: 1 }, { k: 'sertifikasi', label: 'Nama sertifikasi' }, { k: 'skala', label: 'Jenis sertifikasi', tipe: 'pilih', opsi: SKALA_CV }, { k: 'negara', label: 'Negara dilaksanakan pelatihan' }]]
  ],
  cari: function (j) { return this.JENIS.filter(function (x) { return x[0] === j; })[0]; },
  /** Baris dari server (baru maupun lama) → isian formulir. Keterangan lama yang tidak punya kotak sendiri tetap ditampilkan. */
  isian: function (d) {
    if (d.ekstra && typeof d.ekstra === 'object') return d.ekstra;
    if (d.ekstra) try { var e = JSON.parse(d.ekstra); if (e && typeof e === 'object') return e; } catch (x) { }
    var t = function (v) { return String(v || '').slice(0, 4).replace(/\D/g, ''); }, n = d.nama || '', det = d.detail || '', o = {};
    if (d.jenis === 'pendidikan') o = { sekolah: n, jurusan: det, tahun: t(d.tanggal_selesai) };
    else if (d.jenis === 'media_sosial') { var p = ['Instagram', 'TikTok', 'Facebook', 'LinkedIn'].filter(function (x) { return x.toLowerCase() === n.trim().toLowerCase(); })[0]; o = { nama: det, platform: p || (n ? 'Lainnya' : ''), platform_lain: p ? '' : n }; }
    else { o = { nama: n, tingkat: d.tingkat || '', ket: det }; if (d.jenis === 'pelatihan_luar') o.tahun = t(d.tanggal_mulai); }
    return o;
  },
  spec: function (j, isi, master) {
    var s = this.cari(j)[4].map(function (x) {
      var o = Object.assign({}, x, { k: 'c_' + x.k, kapital: x.kapital === undefined && !x.tipe ? true : x.kapital }), v = (isi || {})[x.k];
      if (x.master) o.opsi = ((master && master[x.master] && master[x.master].length ? master[x.master] : PENDIDIKAN_BAWAAN)).slice();
      if (x.opsi) o.opsi = x.opsi.slice();
      if (o.opsi && v && o.opsi.indexOf(v) < 0) o.opsi.push({ v: v, l: /^[1-5]$/.test(v) ? 'Tingkat ' + v + ' dari 5 (isian lama)' : v });   // nilai lama tidak hilang
      if (x.tahun) { o.tipe = 'angka'; o.min = 1950; o.ph = 'Contoh: 2022'; }
      if (x.jika) o.kondisi = function (n) { return n['c_' + x.jika[0]] === x.jika[1]; };
      return o;
    });
    if (isi && isi.ket) s.push({ k: 'c_ket', label: 'Keterangan (isian sebelumnya)', lebar: 'penuh', kapital: false });
    return s;
  },
  baris: function (j, d, master) {
    var isi = this.isian(d || {}), v = {}; Object.keys(isi).forEach(function (k) { v['c_' + k] = isi[k]; });
    return '<div class="ulang-baris" data-cvj="' + j + '"' + (isi.ket ? ' data-ket="1"' : '') + (d && d.id ? ' data-rid="' + esc(d.id) + '"' : '') + '><button type="button" class="btn btn-hantu ikon kecil hapus-baris" aria-label="Hapus baris">' + ik('trash-2') + '</button>' + radioUnik(F.render(this.spec(j, isi, master), v)) + '</div>';
  },
  html: function (daftar, master) {
    var self = this, per = {}, kosongSemua; (daftar || []).forEach(function (d) { (per[d.jenis] = per[d.jenis] || []).push(d); });
    kosongSemua = !(daftar || []).some(function (d) { return d.id || d.nama || (d.ekstra && Object.keys(self.isian(d)).length); });
    return '<div data-ulang="cv" class="cv-form">' + this.JENIS.map(function (J) {
      var j = J[0], b = per[j] || [], luar = j === 'pelatihan_luar'; if (!b.length && kosongSemua && ['pendidikan', 'keterampilan', 'bahasa'].indexOf(j) > -1) b = [{ jenis: j }];
      return '<section class="cv-sek" data-sek="' + j + '"><div class="cv-sek-judul"><b>' + esc(J[1]) + '</b>' + (J[3] ? '<span class="redup kecil">' + esc(J[3]) + '</span>' : '') + '</div>' +
        (luar ? '<div class="isian mb8"><label>Apakah pernah pelatihan di luar negeri?</label><div class="segmen" data-luar><label><input type="radio" name="luar~' + (++CvForm.n) + '" value="Ya"' + (b.length ? ' checked' : '') + '>Ya</label><label><input type="radio" name="luar~' + CvForm.n + '" value="Tidak"' + (b.length ? '' : ' checked') + '>Tidak</label></div></div>' : '') +
        '<div data-baris' + (luar && !b.length ? ' class="sembunyi"' : '') + '>' + b.map(function (d) { return self.baris(j, d, master); }).join('') + '</div><button type="button" class="tambah-garis' + (luar && !b.length ? ' sembunyi' : '') + '" data-tambah-cv="' + j + '">' + ik('plus') + esc(J[2]) + '</button></section>';
    }).join('') + '</div>';
  },
  n: 0,
  ikat: function (el, master) {
    var self = this, pasang = function (b) { F.ikat(b, self.spec(b.getAttribute('data-cvj'), b.getAttribute('data-ket') ? { ket: 1 } : {}, master)); };
    $$('[data-ulang="cv"] .ulang-baris', el).forEach(pasang);
    var tambah = function (j, sek) { var w = $('[data-baris]', sek); w.insertAdjacentHTML('beforeend', self.baris(j, {}, master)); var b = w.lastElementChild; pasang(b); return b; };
    el.addEventListener('click', function (e) { var t = e.target.closest('[data-tambah-cv]'); if (!t) return; var x = tambah(t.getAttribute('data-tambah-cv'), t.closest('.cv-sek')).querySelector('input,select'); if (x) x.focus(); });
    el.addEventListener('change', function (e) {
      var s = e.target.closest('[data-luar]'); if (!s) return; var sek = s.closest('.cv-sek'), ya = e.target.value === 'Ya';
      $('[data-baris]', sek).classList.toggle('sembunyi', !ya); $('[data-tambah-cv]', sek).classList.toggle('sembunyi', !ya); if (ya && !$('.ulang-baris', sek)) tambah('pelatihan_luar', sek);
    });
  },
  baca: function (el) {
    var self = this, out = [];
    $$('[data-ulang="cv"] .cv-sek', el).forEach(function (sek) {
      if ($('[data-baris]', sek).classList.contains('sembunyi')) return;
      $$('.ulang-baris', sek).forEach(function (b) {
        var j = b.getAttribute('data-cvj'), v = F.baca(b, self.spec(j, b.getAttribute('data-ket') ? { ket: 1 } : {}, null)), x = {}, ada = false;
        Object.keys(v).forEach(function (k) { var n = v[k] === undefined || v[k] === null ? '' : String(v[k]); if (k === 'c_telp' && n === '62') n = ''; if (n) { x[k.slice(2)] = n; ada = true; } });
        if (x.platform !== 'Lainnya') delete x.platform_lain; if (!ada) return;
        var o = { jenis: j, ekstra: x, urutan: out.length + 1 }; if (b.getAttribute('data-rid')) o.id = b.getAttribute('data-rid'); out.push(o);
      });
    });
    return out;
  },
  /** Baris yang sudah diisi sebagian tetapi nama utamanya kosong → beri tahu, jangan simpan diam-diam */
  lengkap: function (el) {
    var salah = null, self = this;
    $$('[data-ulang="cv"] .cv-sek', el).forEach(function (sek) {
      if ($('[data-baris]', sek).classList.contains('sembunyi')) return;
      $$('.ulang-baris', sek).forEach(function (b) {
        var J = self.cari(b.getAttribute('data-cvj')), u = J[4].filter(function (x) { return x.utama; })[0], n = $('[name="c_' + u.k + '"]', b), lain = $$('input:not([type=radio]),select', b).some(function (i) { return i !== n && i.value.trim(); });
        if (!n.value.trim() && lain && !salah) salah = { n: n, l: J[1] + ': isi "' + u.label + '".' };
        var em = $('[name="c_email"]', b); if (em && em.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim()) && !salah) salah = { n: em, l: 'Referensi: format email tidak valid.' };
      });
    });
    if (!salah) return true; Toast.galat(salah.l); salah.n.scrollIntoView({ block: 'center' }); salah.n.focus(); return false;
  }
};

/* ================= 2. TAMPILAN DAFTAR: LIST · DETAIL · CARD (diingat per halaman di perangkat ini) ================= */
var Tampil = {
  MODE: [['list', 'List', 'list'], ['detail', 'Detail', 'rows-3'], ['card', 'Card', 'layout-grid']],
  semua: function () { try { return JSON.parse(localStorage.getItem('smsp_tampil') || '{}') || {}; } catch (e) { return {}; } },
  ambil: function (k) { return this.semua()[k] || ''; },
  kunci: function () { return (Router.kini && Router.kini.r && Router.kini.r.id) || 'umum'; },
  /** bawaan = tampilan yang dipakai sebelum ada pilihan (tanda aktif di tombol) */
  tombol: function (k, bawaan) {
    var m = this.ambil(k); bawaan = bawaan || (window.innerWidth <= 760 ? 'card' : 'list');
    return '<div class="segmen tm-pilih" role="group" aria-label="Pilih tampilan">' + this.MODE.map(function (x) { return '<button type="button" data-tm="' + x[0] + '" data-tk="' + esc(k) + '" class="' + ((m || bawaan) === x[0] ? 'aktif' : '') + '" title="Tampilan ' + x[1] + '">' + ik(x[2], 's14') + '<span>' + x[1] + '</span></button>'; }).join('') + '</div>';
  },
  atribut: function (k) { var m = this.ambil(k); return ' data-tkunci="' + esc(k) + '"' + (m ? ' data-tmode="' + m + '"' : ''); },
  pilih: function (k, m) {
    var s = this.semua(); s[k] = m; try { localStorage.setItem('smsp_tampil', JSON.stringify(s)); } catch (e) { }
    $$('[data-tkunci="' + CSS.escape(k) + '"]').forEach(function (w) { w.setAttribute('data-tmode', m); });
    $$('[data-tm]').forEach(function (b) { if (b.getAttribute('data-tk') === k) b.classList.toggle('aktif', b.getAttribute('data-tm') === m); });
    PasTabel.jadwal();
  }
};
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-tm]'); if (b) { e.preventDefault(); Tampil.pilih(b.getAttribute('data-tk'), b.getAttribute('data-tm')); } });

/* ================= 3. CATATAN PENANGANAN & PENILAIAN ================= */
function bukaCatatan(s, programBawaan, selesai) {
  var berubah = false, m = Modal.buka({ laci: true, judul: 'Catatan · ' + s.nama, isi: '<div id="ct-isi"><div class="sk" style="height:200px"></div></div>' }), w = $('#ct-isi', m.el), ubahId = '', jenis = s.jenis || 'Penanganan';
  m.saatTutup = function () { if (berubah && selesai) selesai(); };
  var muat = function () {
    return Q('catatan.list', { id_siswa: s.id }, { paksa: true }).then(function (d) {
      var x = d.siswa, edit = d.daftar.filter(function (c) { return c.id === ubahId; })[0] || {}, tulis = !!programBawaan || Sesi.boleh('siswa.ubah'), jn = edit.jenis || jenis;
      w.innerHTML = (x.disabilitas === 'Ya' ? '<div class="pita-info mb16">' + ik('info') + '<span><b>Kebutuhan khusus:</b> ' + esc(x.jenis_disabilitas || 'Ya') + (x.catatan_disabilitas ? '<br>' + esc(x.catatan_disabilitas) : '') + '</span></div>' : '') +
        (tulis ? '<form id="ct-f" class="kartu tipis mb16" style="box-shadow:none;border:1px solid var(--c-garis)"><div class="segmen mb8" id="ct-j">' + ['Penanganan', 'Penilaian'].map(function (j) { return '<button type="button" data-cj="' + j + '" class="' + (jn === j ? 'aktif' : '') + '">' + j + '</button>'; }).join('') + '</div>' +
          '<div class="isian"><label for="ct-t">Catatan <span class="wajib">*</span></label><textarea class="inp" id="ct-t" rows="3" maxlength="2000" placeholder="' + (jn === 'Penilaian' ? 'Contoh: teliti saat wiring, perlu latihan membaca gambar.' : 'Contoh: duduk di depan, beri instruksi tertulis.') + '">' + esc(edit.isi || '') + '</textarea></div>' +
          '<div class="grid g2 mt8" style="gap:12px"><div class="isian"><label for="ct-d">Tanggal</label><input class="inp" type="date" id="ct-d" value="' + esc(edit.tanggal || hariIni()) + '"></div><div class="isian' + (jn === 'Penilaian' ? '' : ' sembunyi') + '" id="ct-nw"><label for="ct-n">Nilai 0–100 (opsional)</label><input class="inp" type="number" min="0" max="100" id="ct-n" value="' + esc(edit.nilai || '') + '"></div></div>' +
          '<div class="baris mt16" style="justify-content:flex-end">' + (ubahId ? '<button type="button" class="btn btn-garis kecil" id="ct-batal">Batal ubah</button>' : '') + '<button class="btn btn-emas kecil">' + ik('save', 's16') + (ubahId ? ' Simpan perubahan' : ' Simpan catatan') + '</button></div></form>' : '') +
        (d.daftar.length ? d.daftar.map(function (c) { return '<div class="kartu tipis mb8 ct-baris" style="box-shadow:none;border:1px solid var(--c-garis)"><div class="baris antara bungkus"><span class="pl ' + (c.jenis === 'Penilaian' ? 'emas' : 'navy') + '">' + esc(c.jenis) + (c.nilai !== '' ? ' · ' + esc(c.nilai) : '') + '</span><span class="redup kecil">' + fTgl(c.tanggal, 'pendek') + '</span></div><p class="mt8" style="white-space:pre-wrap;margin-bottom:6px">' + esc(c.isi) + '</p><div class="baris antara bungkus"><span class="redup kecil">' + esc(c.penulis) + (c.program ? ' · ' + esc(c.program) : '') + '</span>' + (c.milik && tulis ? '<span><button type="button" class="tautan-kecil" data-cu="' + esc(c.id) + '">Ubah</button> <button type="button" class="tautan-kecil" data-ch="' + esc(c.id) + '">Hapus</button></span>' : '') + '</div></div>'; }).join('') : kosong('notebook-pen', 'Belum ada catatan', tulis ? 'Tulis catatan pertama di atas.' : ''));
      var f = $('#ct-f', w); if (!f) return;
      $('#ct-j', f).onclick = function (e) { var b = e.target.closest('[data-cj]'); if (!b) return; jn = jenis = b.getAttribute('data-cj'); $$('[data-cj]', f).forEach(function (y) { y.classList.toggle('aktif', y === b); }); $('#ct-nw', f).classList.toggle('sembunyi', jn !== 'Penilaian'); };
      var bt = $('#ct-batal', f); if (bt) bt.onclick = function () { ubahId = ''; muat(); };
      f.onsubmit = function (e) {
        e.preventDefault(); var isi = $('#ct-t', f).value.trim(); if (!isi) { Toast.galat('Tulis catatannya dulu.'); $('#ct-t', f).focus(); return; }
        sibuk(f.querySelector('.btn-emas'), function () { return T('catatan.simpan', { data: { id: ubahId || undefined, id_siswa: s.id, id_program: programBawaan || '', jenis: jn, isi: isi, tanggal: $('#ct-d', f).value, nilai: jn === 'Penilaian' ? $('#ct-n', f).value : '' } }).then(function () { berubah = true; ubahId = ''; Toast.sukses('Catatan tersimpan.'); return muat(); }, tampilGalat); });
      };
    }, function (er) { w.innerHTML = kosong('file-x', 'Catatan tidak bisa dimuat', esc(er.message)); });
  };
  w.addEventListener('click', function (e) {
    var u = e.target.closest('[data-cu]'), h = e.target.closest('[data-ch]');
    if (u) { ubahId = u.getAttribute('data-cu'); muat().then(function () { var t = $('#ct-t', w); if (t) t.focus(); }); }
    if (h) konfirmasi('Hapus catatan?', 'Catatan ini dihapus dari daftar.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('catatan.hapus', { id: h.getAttribute('data-ch') }).then(function () { berubah = true; Toast.sukses('Catatan dihapus.'); muat(); }, tampilGalat); });
  });
  muat();
}
function tombolCatatan(s, idp) {
  var c = s.catatan || { penanganan: 0, penilaian: 0, rata: '' }, t = function (j, n, tambah) { return '<button type="button" class="aksi-pil" data-ct="' + esc(s.id) + '" data-ctj="' + j + '" data-ctp="' + esc(idp) + '">' + ik(j === 'Penilaian' ? 'clipboard-check' : 'notebook-pen', 's14') + ' ' + j + (n ? ' (' + n + ')' : '') + (tambah || '') + '</button>'; };
  return '<div class="baris bungkus" style="gap:6px">' + t('Penanganan', c.penanganan) + t('Penilaian', c.penilaian, c.rata !== '' ? ' · ' + c.rata : '') + '</div>';
}

/* ================= 4. AKTIVITAS SISWA (tab di Audit Log) ================= */
function aktivitasSiswa(ctx, w) {
  var st = ctx.st; st.ah = st.ah || 30; st.aq = st.aq || ''; st.as = st.as || ''; st.ahal = st.ahal || 1;
  return Q('aktivitas.siswa', { hari: st.ah }).then(function (d) {
    if (ctx.basi()) return; var maks = Math.max.apply(null, [1].concat(d.grafik.map(function (g) { return g.orang; }))), kotak = function (l, n, k) { return '<div class="stat" style="cursor:default"><div class="lbl">' + l + '</div><div class="nilai">' + fAngka(n) + '</div>' + (k ? '<div class="redup kecil">' + k + '</div>' : '') + '</div>'; }, atas = d.daftar[0], sis = istilah('SISWA');
    w.innerHTML = '<div class="baris bungkus mb16"><div class="segmen" id="ak-h">' + [7, 30, 90].map(function (h) { return '<button data-ah="' + h + '" class="' + (st.ah === h ? 'aktif' : '') + '">' + h + ' hari</button>'; }).join('') + '</div><span class="tumbuh"></span><button class="btn btn-garis kecil" id="ak-x">' + ik('download', 's16') + ' Export</button></div>' +
      '<div class="grid g4">' + kotak(esc(sis) + ' membuka aplikasi', d.buka, 'dari ' + fAngka(d.siswa) + ' ' + esc(sis.toLowerCase())) + kotak('Masuk dengan nama & tanggal lahir', d.lewat_nama, 'orang') + kotak('Rutin membuka', d.rutin, '≥ 3 hari dalam 7 hari terakhir') + kotak('Paling sering', atas ? atas.buka : 0, atas ? '<b>' + esc(atas.nama) + '</b>' : 'Belum ada data') + '</div>' +
      '<div class="kartu tipis mt16"><b class="kecil">' + esc(sis) + ' yang membuka aplikasi per hari</b><div class="ak-grafik mt8" role="img" aria-label="Jumlah orang per hari">' + d.grafik.map(function (g) { return '<div title="' + fTgl(g.tanggal) + ': ' + g.orang + ' orang"><i style="height:' + Math.round(g.orang * 100 / maks) + '%"></i></div>'; }).join('') + '</div><div class="baris antara redup kecil mt8"><span>' + fTgl(d.grafik[0].tanggal, 'pendek') + '</span><span>' + fTgl(d.grafik[d.grafik.length - 1].tanggal, 'pendek') + '</span></div></div>' +
      '<div class="kartu tipis mt16"><div class="saring"><input class="inp" id="ak-q" placeholder="Cari nama atau program…" value="' + esc(st.aq) + '"><select class="inp" id="ak-s">' + [['', 'Semua'], ['Rutin', 'Rutin'], ['Kadang', 'Kadang'], ['Jarang', 'Jarang']].map(function (x) { return '<option value="' + x[0] + '"' + (st.as === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div></div><div id="ak-t" class="mt16"></div><p class="redup kecil mt8">Dihitung sekali per 20 menit untuk setiap orang, sejak versi 1.7.0 dipasang.</p>';
    var saring = function () { var q = st.aq.toLowerCase(); return d.daftar.filter(function (r) { return (!q || (r.nama + ' ' + r.program).toLowerCase().indexOf(q) > -1) && (!st.as || r.rutin === st.as); }); };
    var gambar = function () { $('#ak-t', w).innerHTML = tabel({ baris: saring(), hal: st.ahal, per: 25, satuan: 'orang', kosong: kosong('activity', 'Belum ada aktivitas', 'Data muncul setelah siswa membuka aplikasi.'), kolom: [{ label: 'Nama', render: function (r) { return '<span class="utama">' + (r.id_orang ? namaKlik(r.nama, r.id_orang) : esc(r.nama)) + '</span><span class="sub">' + esc(r.program || (r.peran === 'CAL' ? 'Calon' : '–')) + '</span>'; } }, { label: 'Kebiasaan', render: function (r) { return '<span class="pl ' + (r.rutin === 'Rutin' ? 'hijau' : r.rutin === 'Kadang' ? 'kuning' : 'abu') + '">' + r.rutin + '</span>' + (r.beruntun > 1 ? '<span class="sub">' + r.beruntun + ' hari berturut-turut</span>' : ''); } },
      { label: 'Membuka', angka: true, render: function (r) { return r.buka + '×'; } }, { label: 'Hari aktif', angka: true, k: 'hari_aktif' }, { label: 'Nama & tgl lahir', angka: true, render: function (r) { return r.lewat_nama + '×'; } }, { label: 'Terakhir', render: function (r) { return fTgl(r.terakhir.slice(0, 10), 'pendek') + ', ' + fJam(r.terakhir); } }] }); };
    gambar(); ikatTabel($('#ak-t', w), { get hal() { return st.ahal; }, set hal(v) { st.ahal = v; } }, { gambar: gambar });
    $('#ak-h', w).onclick = function (e) { var b = e.target.closest('[data-ah]'); if (b) { st.ah = +b.getAttribute('data-ah'); st.ahal = 1; ctx.segarkan(); } };
    $('#ak-q', w).oninput = debounce(function () { st.aq = this.value; st.ahal = 1; gambar(); }, 200); $('#ak-s', w).onchange = function () { st.as = this.value; st.ahal = 1; gambar(); };
    $('#ak-x', w).onclick = function () { Xlsx.unduh('Aktivitas-' + sis + '-' + hariIni(), 'Aktivitas', ['No', 'Nama', 'Program', 'Kebiasaan', 'Membuka (kali)', 'Hari aktif', 'Hari aktif 7 hari terakhir', 'Hari berturut-turut', 'Lewat nama & tanggal lahir', 'Terakhir'], saring().map(function (r, i) { return [i + 1, r.nama, r.program, r.rutin, r.buka, r.hari_aktif, r.minggu_ini, r.beruntun, r.lewat_nama, r.terakhir]; })); };
  });
}
/** Mencatat pembukaan aplikasi: sekali per 20 menit, setelah layar selesai tampil supaya tidak memperlambat */
(function () {
  if (window.STUDIO_PRATINJAU) return;
  var catat = function () {
    if (!window.Sesi || !Sesi.boot || !API.token || document.hidden) return; var t = 0; try { t = +sessionStorage.getItem('smsp_buka') || 0; } catch (e) { }
    if (Date.now() - t < 1200000) return; try { sessionStorage.setItem('smsp_buka', String(Date.now())); } catch (e) { }
    API.panggil('akun.buka', {}, { diam: true }).catch(function () { });
  };
  window.addEventListener('load', function () { setTimeout(catat, 6000); }); document.addEventListener('visibilitychange', function () { setTimeout(catat, 3000); }); window.addEventListener('hashchange', function () { setTimeout(catat, 6000); });
})();

/* ================= 5. LAYANAN CV ================= */
function kartuLayananCv(d) {
  var a = d.akses || {}, h = a.harga || {}, t = a.tagihan || {}; if (a.template === undefined) return '';
  var b = function (k, judul, ket) {
    return '<div class="lay-cv"><div class="tumbuh"><b>' + judul + '</b><span class="redup kecil">' + ket + '</span></div>' + (a[k] ? '<span class="pl hijau">Aktif</span>' : t[k] ? '<a class="aksi-pil" href="#/tagihan-saya">Menunggu pembayaran</a>' : '<button type="button" class="btn btn-emas kecil" data-pesan-cv="' + k + '">Buka · ' + fRp(h[k]) + '</button>') + '</div>';
  };
  return '<div class="kartu tipis" id="lay-cv" style="box-shadow:none;border:1px solid var(--c-garis)"><b class="kecil">Layanan CV (sekali bayar)</b>' + b('template', 'Semua template & warna', 'Tulisan "Generated by" ikut hilang.') + b('word', 'Unduh Word (.docx)', 'CV bisa diedit sendiri.') + '</div>';
}
function pesanCv(d, k, selesai) {
  var h = (d.akses.harga || {})[k], n = k === 'word' ? 'unduhan Word' : 'semua template & warna CV';
  return konfirmasi('Buka ' + n + '?', 'Tagihan <b>' + fRp(h) + '</b> (sekali bayar) akan dibuat di menu Tagihan Saya. Layanan aktif setelah admin mencatat pembayaran Anda.', { ya: 'Buat tagihan' }).then(function (y) {
    if (!y) return;
    return T('cv.pesan', { paket: k }).then(function (r) {
      var wa = App.set('WA_ADMIN');
      Modal.buka({ judul: 'Tagihan dibuat', isi: '<p>Nomor <b>' + esc(r.nomor) + '</b><br>Jumlah <b>' + fRp(r.total) + '</b> · jatuh tempo ' + fTgl(r.jatuh_tempo) + '</p><p class="redup kecil mt8">Cara bayar dan rekening tujuan ada di rincian tagihan. Kirim bukti pembayaran ke admin agar layanan segera diaktifkan.</p>', kaki: '<a class="btn btn-garis" href="#/tagihan-saya" data-tutup>Lihat tagihan</a>' + (wa ? '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + waLink(wa, 'Halo admin, saya ' + d.orang.nama + ' memesan layanan CV (' + n + '), invoice ' + r.nomor + ' sebesar ' + fRp(r.total) + '.') + '">' + ik('message-circle') + ' Hubungi admin</a>' : '') });
      if (selesai) selesai();
    }, tampilGalat);
  });
}

/** Alamat link pendaftaran. Di akun demo, link dibuka di halaman demo juga. */
function alamatLink(l) { return window.DEMO ? location.origin + location.pathname.replace(/[^\/]*$/, '') + 'demo.html#/daftar/' + l.token : App.set('APP_URL') ? l.url : location.origin + location.pathname + '#/daftar/' + l.token; }

/* ================= 6. CORAK LATAR & CORAK MENU ================= */
var Corak = {
  /* id: [nama, lebar, tinggi, garis (SVG), isi (SVG), gerak, detik] */
  D: {
    'jajar-genjang': ['Jajar genjang', 48, 28, '<path d="M0 28L12 0h24L24 28zM24 28L36 0h24"/>', ''], 'segitiga': ['Segitiga', 48, 42, '<path d="M0 42L24 0l24 42zM0 0h48M24 42L0 0M24 42L48 0"/>', ''],
    'bintang-kecil': ['Bintang kecil', 64, 64, '', '<path d="M16 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM48 38l1.5 4.5L54 44l-4.5 1.5L48 50l-1.5-4.5L42 44l4.5-1.5z"/><circle cx="46" cy="14" r="1.4"/><circle cx="14" cy="46" r="1.4"/>'],
    'silang': ['Tanda tambah', 40, 40, '<path d="M10 6v8M6 10h8M30 26v8M26 30h8"/>', ''], 'zigzag': ['Zigzag', 40, 20, '<path d="M0 15L10 5l10 10L30 5l10 10"/>', ''], 'sisik-ikan': ['Sisik ikan', 40, 40, '<path d="M0 20a20 20 0 0 0 40 0M-20 0a20 20 0 0 0 40 0M20 0a20 20 0 0 0 40 0M-20 40a20 20 0 0 0 40 0M20 40a20 20 0 0 0 40 0"/>', ''],
    'anyaman-bambu': ['Anyaman bambu', 48, 48, '<path d="M0 4h20v16H0zM4 0M28 0v20h16V0M24 28h24v16H24zM4 24v24h16V24"/><path d="M0 12h20M36 0v20M24 36h24M12 24v24"/>', ''], 'jaring': ['Jaring', 32, 32, '<path d="M0 0l32 32M32 0L0 32"/>', '<circle cx="16" cy="16" r="1.6"/><circle cx="0" cy="0" r="1.6"/><circle cx="32" cy="0" r="1.6"/><circle cx="0" cy="32" r="1.6"/><circle cx="32" cy="32" r="1.6"/>'],
    'topografi': ['Topografi', 200, 200, '<path d="M100 30c40 0 66 26 66 62s-22 74-62 74-70-30-70-66 26-70 66-70z"/><path d="M100 52c28 0 46 18 46 42s-16 50-44 50-48-20-48-44 18-48 46-48z"/><path d="M100 74c16 0 26 10 26 22s-10 26-26 26-28-10-28-24 12-24 28-24z"/><path d="M0 20c20 0 34-8 40-20M200 20c-20 0-34-8-40-20M0 180c20 0 34 8 40 20M200 180c-20 0-34 8-40 20"/>', ''],
    'sirkuit': ['Sirkuit', 80, 80, '<path d="M0 20h24l10 10v20M80 20H56L46 30v10M0 60h20l10 10v10M80 60H60l-8 8v12M40 0v14"/>', '<circle cx="34" cy="53" r="2.6"/><circle cx="46" cy="43" r="2.6"/><circle cx="40" cy="17" r="2.6"/>'],
    'daun': ['Daun', 60, 60, '<path d="M15 25c0-10 6-18 15-20 2 10-4 20-15 20zM15 25L27 9M45 55c0-10 6-18 15-20 2 10-4 20-15 20zM45 55l12-16"/><path d="M-15 55c0-10 6-18 15-20 2 10-4 20-15 20z"/>', ''], 'bunga-tanjung': ['Bunga tanjung', 56, 56, '<path d="M28 28c-8-6-8-16 0-22 8 6 8 16 0 22zM28 28c-8 6-8 16 0 22 8-6 8-16 0-22zM28 28c6-8 16-8 22 0-6 8-16 8-22 0zM28 28c-6-8-16-8-22 0 6 8 16 8 22 0z"/>', '<circle cx="28" cy="28" r="2"/><circle cx="0" cy="0" r="2"/><circle cx="56" cy="0" r="2"/><circle cx="0" cy="56" r="2"/><circle cx="56" cy="56" r="2"/>'],
    'mandala': ['Mandala', 120, 120, '<circle cx="60" cy="60" r="18"/><circle cx="60" cy="60" r="34"/><circle cx="60" cy="60" r="50"/><path d="M60 10v32M60 78v32M10 60h32M78 60h32M25 25l22 22M73 73l22 22M95 25L73 47M47 73L25 95"/>', '<circle cx="0" cy="0" r="3"/><circle cx="120" cy="0" r="3"/><circle cx="0" cy="120" r="3"/><circle cx="120" cy="120" r="3"/>'], 'catur': ['Kotak catur', 40, 40, '', '<path d="M0 0h20v20H0zM20 20h20v20H20z" opacity=".55"/>'],
    'garis-ganda': ['Garis ganda', 30, 30, '<path d="M6 0v30M11 0v30" />', ''], 'origami': ['Origami', 72, 72, '<path d="M0 0l36 18L72 0M0 72l36-18 36 18M36 18v36M0 0v72l36-18M72 0v72M0 36l36-18 36 18-36 18z"/>', ''], 'awan': ['Awan', 120, 72, '<path d="M14 44c-8 0-8-12 2-12 0-10 14-14 20-6 8-6 20 0 18 10 8 0 8 10 0 10H14zM74 68c-6 0-6-9 2-9 0-8 11-10 15-4 6-4 15 0 14 8 6 0 6 7 0 7"/>', ''],
    'kelopak': ['Kelopak', 48, 48, '<path d="M0 24C0 11 11 0 24 0c0 13-11 24-24 24zM48 24C48 11 37 0 24 0c0 13 11 24 24 24zM0 24c0 13 11 24 24 24 0-13-11-24-24-24zM48 24c0 13-11 24-24 24 0-13 11-24 24-24z"/>', ''], 'tumpal': ['Batik tumpal', 48, 60, '<path d="M0 60L24 6l24 54zM10 60l14-32 14 32zM18 60l6-14 6 14M0 2h48"/>', '<circle cx="0" cy="18" r="2"/><circle cx="48" cy="18" r="2"/>'], 'ombak-besar': ['Ombak besar', 120, 40, '<path d="M0 20c20-20 40-20 60 0s40 20 60 0M0 32c20-20 40-20 60 0s40 20 60 0M0 8c20-20 40-20 60 0s40 20 60 0"/>', ''],
    'gerak-hujan': ['Hujan (bergerak)', 60, 90, '<path d="M10 4l-3 14M34 30l-3 14M52 8l-3 14M20 58l-3 14M46 66l-3 14"/>', '', 'turun', 5], 'gerak-salju': ['Salju (bergerak)', 90, 110, '', '<circle cx="12" cy="14" r="2.4"/><circle cx="50" cy="34" r="1.6"/><circle cx="76" cy="10" r="2"/><circle cx="28" cy="70" r="1.8"/><circle cx="66" cy="88" r="2.6"/>', 'turun', 14], 'gerak-gelembung': ['Gelembung naik (bergerak)', 120, 140, '<circle cx="20" cy="30" r="9"/><circle cx="74" cy="18" r="5"/><circle cx="96" cy="80" r="12"/><circle cx="44" cy="96" r="6"/><circle cx="14" cy="122" r="4"/>', '', 'naik', 18],
    'gerak-bintang': ['Bintang melintas (bergerak)', 140, 90, '<path d="M20 20l18-6M90 60l18-6"/>', '<circle cx="18" cy="21" r="1.8"/><circle cx="88" cy="61" r="1.8"/><circle cx="60" cy="12" r="1.2"/><circle cx="120" cy="24" r="1.2"/><circle cx="36" cy="72" r="1.2"/>', 'kanan', 12], 'gerak-ombak': ['Ombak (bergerak)', 120, 36, '<path d="M0 18c20-16 40-16 60 0s40 16 60 0M0 30c20-16 40-16 60 0s40 16 60 0"/>', '', 'kanan', 10], 'gerak-awan': ['Awan (bergerak)', 200, 110, '<path d="M24 50c-10 0-10-15 3-15 0-13 18-17 25-7 10-8 25 0 23 12 10 0 10 13 0 13H24zM120 96c-8 0-8-11 2-11 0-10 14-13 19-5 8-6 19 0 17 9 8 0 8 9 0 9h-38z"/>', '', 'kanan', 34],
    'gerak-diagonal': ['Garis miring (bergerak)', 28, 28, '<path d="M-4 32L32-4M-18 18L18-18M10 46L46 10"/>', '', 'serong', 4], 'gerak-titik': ['Titik (bergerak)', 26, 26, '', '<circle cx="13" cy="13" r="1.8"/>', 'serong', 5], 'gerak-kisi': ['Kisi (bergerak)', 36, 36, '<path d="M0 0h36M0 0v36"/>', '', 'serong', 7], 'gerak-zigzag': ['Zigzag (bergerak)', 40, 20, '<path d="M0 15L10 5l10 10L30 5l10 10"/>', '', 'kanan', 5],
    'gerak-heksagon': ['Heksagon (bergerak)', 48, 83, '<path d="M24 1 47 14v27L24 55 1 41V14zM24 55v28"/>', '', 'naik', 14], 'gerak-daun': ['Daun gugur (bergerak)', 120, 130, '<path d="M15 25c0-10 6-18 15-20 2 10-4 20-15 20zM15 25L27 9M80 50c8-6 18-6 24 0-6 8-16 8-24 0zM80 50h22M40 100c0-9 5-16 13-18 2 9-3 18-13 18zM40 100l11-15"/>', '', 'serong', 16], 'gerak-konfeti': ['Konfeti (bergerak)', 110, 120, '<path d="M14 20l6 6M80 14h8M50 50l-5 7M96 70l4 7M24 88h7M66 102l6-4"/>', '<circle cx="46" cy="16" r="2"/><circle cx="18" cy="56" r="2"/><circle cx="84" cy="44" r="2"/>', 'turun', 13], 'gerak-sirkuit': ['Sirkuit (bergerak)', 80, 80, '<path d="M0 20h24l10 10v20M80 20H56L46 30v10M0 60h20l10 10v10M80 60H60l-8 8v12M30 0M52 0"/>', '<circle cx="34" cy="53" r="2.6"/><circle cx="46" cy="43" r="2.6"/>', 'kanan', 16],
    'gerak-kawung': ['Batik kawung (bergerak)', 60, 60, '<ellipse cx="30" cy="14" rx="8" ry="12.5"/><ellipse cx="30" cy="46" rx="8" ry="12.5"/><ellipse cx="14" cy="30" rx="12.5" ry="8"/><ellipse cx="46" cy="30" rx="12.5" ry="8"/>', '', 'serong', 14], 'gerak-parang': ['Batik parang (bergerak)', 64, 64, '<path d="M-8 56L56-8M8 72L72 8M2 46c6-2 8-8 6-13s2-11 8-12M34 30c6-2 8-8 6-13"/>', '', 'serong', 12], 'gerak-mendung': ['Mega mendung (bergerak)', 160, 96, '<path d="M10 70c0-12 10-20 22-18 2-12 14-20 26-16 6-10 22-12 30-2 12-4 24 4 24 16 10 0 18 8 18 18M18 70c0-8 7-13 15-12 2-9 11-14 20-11 5-7 16-8 22-1 9-3 18 3 18 12 8 0 13 6 13 12"/>', '', 'kanan', 24], 'gerak-segitiga': ['Segitiga (bergerak)', 48, 42, '<path d="M0 42L24 0l24 42zM0 0h48"/>', '', 'naik', 8],
    'gerak-kunang': ['Kunang-kunang (berkedip)', 150, 150, '', '<circle cx="22" cy="30" r="2.6"/><circle cx="90" cy="18" r="2"/><circle cx="126" cy="74" r="3"/><circle cx="58" cy="84" r="2.2"/><circle cx="28" cy="126" r="2.6"/><circle cx="104" cy="130" r="2"/>', 'kedip', 5], 'gerak-aurora': ['Aurora (bergerak)', 900, 700, '', '', 'aurora', 22]
  },
  gerak: function (id) { return !!(this.D[id] && this.D[id][5]); },
  latar: function (id, warna, kuat) {
    var c = this.D[id]; if (!c) return null; if (id === 'gerak-aurora') return { i: 'radial-gradient(closest-side at 28% 32%, color-mix(in srgb, var(--c-aksen) 20%, transparent), transparent), radial-gradient(closest-side at 72% 64%, color-mix(in srgb, ' + (warna === '#FFFFFF' ? '#ffffff' : 'var(--c-primer)') + ' 14%, transparent), transparent)', s: '900px 700px' };
    var s = "<svg xmlns='http://www.w3.org/2000/svg' width='" + c[1] + "' height='" + c[2] + "' viewBox='0 0 " + c[1] + ' ' + c[2] + "'><g fill='none' stroke='" + warna + "' stroke-opacity='" + kuat + "' stroke-width='1.2' stroke-linecap='round'>" + c[3] + "</g><g fill='" + warna + "' fill-opacity='" + (kuat * 1.3).toFixed(3) + "'>" + c[4] + '</g></svg>';
    return { i: 'url("data:image/svg+xml,' + encodeURIComponent(s.replace(/"/g, "'")) + '")', s: c[1] + 'px ' + c[2] + 'px' };
  },
  /** Corak lama ada di app.css: dibaca dari sana supaya bisa dipakai juga di menu & galeri */
  lama: function (id, gelap) {
    var cari = function (sel) { for (var i = 0; i < document.styleSheets.length; i++) { var r; try { r = document.styleSheets[i].cssRules; } catch (e) { continue; } for (var j = 0; r && j < r.length; j++) if (r[j].selectorText === sel) return r[j].style; } return null; };
    var a = cari('[data-corak="' + id + '"] body'), b = gelap ? cari('[data-gelap][data-corak="' + id + '"] body') : null; if (!a) return null;
    return { i: (b || a).backgroundImage, s: a.backgroundSize, p: a.backgroundPosition };
  },
  gaya: function (id, gelap) { return this.D[id] ? this.latar(id, gelap ? '#FFFFFF' : '#14213D', gelap ? .09 : .085) : this.lama(id, gelap); },
  teks: function (g) { return 'background-image:' + g.i + ';background-size:' + (g.s || 'auto') + (g.p ? ';background-position:' + g.p : '') + ';'; },
  pasang: function (s) {
    var id = s.CORAK_LATAR || 'polos', mn = s.CORAK_MENU || 'polos', gelap = document.documentElement.hasAttribute('data-gelap'), css = '', c = this.D[id], g, h = document.documentElement;
    if (c) {
      g = this.gaya(id, gelap);
      if (!c[5]) css += 'body{' + this.teks(g) + '}';
      else css += '#corak-gerak{' + this.teks(g) + this.animasi(c) + '}';
    }
    if (mn !== 'polos') { g = this.D[mn] ? this.latar(mn, '#FFFFFF', .1) : this.lama(mn, true); if (g) css += '.sb>.sb-corak{display:block}.sb>.sb-corak>i{--c-corak:rgba(255,255,255,.07);' + this.teks(g) + (this.gerak(mn) ? this.animasi(this.D[mn]) : '') + '}'; }
    var st = document.getElementById('corak-css'); if (!st) { if (!css) return; st = document.createElement('style'); st.id = 'corak-css'; document.head.appendChild(st); }
    if (st.textContent !== css) st.textContent = css;
    var el = document.getElementById('corak-gerak'); if (c && c[5]) { if (!el && document.body) { el = document.createElement('div'); el.id = 'corak-gerak'; el.setAttribute('aria-hidden', 'true'); document.body.insertBefore(el, document.body.firstChild); } } else if (el) el.remove();
    if (c) h.setAttribute('data-corak-baru', '1'); else h.removeAttribute('data-corak-baru');
  },
  animasi: function (c) { var w = c[1], t = c[2], k = { turun: [0, t], naik: [0, -t], kanan: [w, 0], serong: [w, t] }[c[5]]; return k ? '--gx:' + k[0] + 'px;--gy:' + k[1] + 'px;animation:corak-geser ' + c[6] + 's linear infinite;' : 'animation:corak-' + c[5] + ' ' + c[6] + 's ease-in-out infinite alternate;'; },
  galeri: function (nama, nilai, menu) {
    var self = this;
    return '<details class="corak-galeri"><summary>Lihat semua corak ' + (menu ? 'menu' : 'latar') + ' (' + CORAK_LATAR.length + ')</summary><div class="corak-grid">' + CORAK_LATAR.map(function (c) { var g = c[0] === 'polos' ? null : self.gaya(c[0], !!menu); return '<button type="button" data-corak-pilih="' + nama + '" data-v="' + c[0] + '" class="' + ((nilai || 'polos') === c[0] ? 'aktif' : '') + (menu ? ' menu' : '') + '"><i style="' + (g ? esc(self.teks(g)) : '') + '"></i><span>' + esc(c[1]) + '</span></button>'; }).join('') + '</div></details>';
  }
};
Object.keys(Corak.D).forEach(function (k) { CORAK_LATAR.push([k, Corak.D[k][0]]); });
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-corak-pilih]'); if (!b) return; var f = b.closest('form'), s = f && f.querySelector('[name="' + b.getAttribute('data-corak-pilih') + '"]'); if (!s) return;
  s.value = b.getAttribute('data-v'); s.dispatchEvent(new Event('change', { bubbles: true }));
});
document.addEventListener('change', function (e) { var n = e.target.name; if (n !== 'CORAK_LATAR' && n !== 'CORAK_MENU') return; $$('[data-corak-pilih="' + n + '"]').forEach(function (b) { b.classList.toggle('aktif', b.getAttribute('data-v') === e.target.value); }); });

/* ================= 7. NIK UNTUK APLIKASI LAIN (Pengaturan → Data & Google Sheet) ================= */
function kartuNik(sa) { return sa ? '<h4 class="mt24 mb8">NIK untuk aplikasi lain</h4><div class="kartu tipis" id="nik-teks" style="box-shadow:none;border:1px solid var(--c-garis)"><div class="sk" style="height:72px"></div></div>' : ''; }
function pasangNik(form) {
  var w = $('#nik-teks', form); if (!w) return;
  var gambar = function (d) {
    var h = d.hasil;
    w.innerHTML = '<div class="baris antara bungkus"><div class="tumbuh"><b>Tab Data_NIK</b> ' + (d.aktif ? '<span class="pl hijau">Aktif</span>' : '<span class="pl abu">Mati</span>') + '<p class="redup kecil mt4">NIK lengkap berformat Teks biasa, jadi digit terakhir tidak hilang saat ditarik aplikasi lain. Diperbarui otomatis. NIK di tab Siswa dan Instruktur tetap terenkripsi.</p></div><button type="button" class="btn ' + (d.aktif ? 'btn-garis' : 'btn-emas') + ' kecil" id="nik-saklar">' + (d.aktif ? 'Matikan & hapus tab' : 'Aktifkan') + '</button></div>' +
      (d.aktif && h ? '<div class="grid g3 mt16" style="gap:12px"><div class="stat" style="cursor:default"><div class="lbl">NIK siap ditarik</div><div class="nilai">' + fAngka(h.siap) + '</div></div><div class="stat" style="cursor:default"><div class="lbl">Tidak dipakai</div><div class="nilai">' + fAngka(h.ditolak) + '</div></div><div class="stat" style="cursor:default"><div class="lbl">Disusun</div><div class="nilai" style="font-size:15px">' + esc(h.waktu) + '</div></div></div>' + (h.ditolak ? '<p class="kecil mt8">Perlu diperbaiki: ' + h.contoh.map(function (x) { return esc(x.nama || x.id); }).join(', ') + (h.ditolak > h.contoh.length ? ' dan lainnya' : '') + '</p>' : '') + '<div class="baris bungkus mt8"><a class="btn btn-garis kecil" target="_blank" rel="noopener" href="' + esc(d.tautan) + '">Buka Google Sheet</a><button type="button" class="btn btn-garis kecil" id="nik-ulang">Susun ulang sekarang</button></div>' : '');
    $('#nik-saklar', w).onclick = function () {
      var b = this, jalan = function () { sibuk(b, function () { return T('nik.teks', { aktif: !d.aktif }, { batasMs: 120000 }).then(function (r) { Toast.sukses(r.aktif ? 'Tab Data_NIK dibuat: ' + r.hasil.siap + ' NIK siap ditarik.' : 'Tab Data_NIK dihapus.'); gambar(r); }, tampilGalat); }); };
      if (d.aktif) jalan(); else konfirmasi('Aktifkan tab Data_NIK?', 'Tab ini berisi <b>NIK lengkap tanpa enkripsi</b>. Siapa pun yang bisa membuka spreadsheet bisa melihatnya. Pastikan spreadsheet hanya dibagikan ke orang yang berhak.', { ya: 'Aktifkan' }).then(function (y) { if (y) jalan(); });
    };
    var u = $('#nik-ulang', w); if (u) u.onclick = function () { sibuk(u, function () { return T('nik.teks', {}, { batasMs: 120000 }).then(function (r) { Toast.sukses('Selesai: ' + r.hasil.siap + ' siap, ' + r.hasil.ditolak + ' tidak dipakai.'); gambar(r); }, tampilGalat); }); };
  };
  Q('nik.status', {}, { paksa: true }).then(gambar, function (er) { w.innerHTML = '<span class="redup kecil">' + esc(er.message) + '</span>'; });
}
var RENTANG_GAJI = ['Rp 1.000.000 – 2.499.999', 'Rp 2.500.000 – 3.999.999', 'Rp 4.000.000 – 4.999.999', 'Rp 5.000.000 – 6.499.999', 'Di atas Rp 6.500.000'];

/* ================= 8. RINCIAN DISIAPKAN LEBIH DULU (v1.7.0) =================
   Rincian program dan tagihan diambil saat kursor/jari mendekat, dan 4 baris teratas saat layar diam.
   Profil siswa dan instruktur sengaja tidak ikut: setiap pembukaannya dicatat di Audit Log. */
var niatRincian = { peta: { program: 'program.get', tagihan: 'tagihan.get' }, t: {},
  dari: function (el) { var m = /^#\/(program|tagihan)\/([A-Za-z0-9_-]+)$/.exec((el && el.getAttribute('href')) || ''); return m && Hal[m[1]] && (!Hal[m[1]].izin || Sesi.boleh(Hal[m[1]].izin)) ? [this.peta[m[1]], { id: m[2] }] : null; },
  siapkan: function (x, segera) { var k = x.map(function (r) { return r[1].id; }).join(), kini = Date.now(); if (!x.length || kini - (this.t[k] || 0) < 30000) return; this.t[k] = kini; Data.prefetch(x, segera); } };
['mouseover', 'touchstart'].forEach(function (ev) {
  document.addEventListener(ev, function (e) {
    if (!Sesi.boot || window.STUDIO_PRATINJAU || !e.target.closest) return;
    var a = e.target.closest('a[href^="#/"]'), b = a ? null : e.target.closest('#isi tr'); a = a || (b && b.querySelector('a[href^="#/"]'));
    var x = niatRincian.dari(a); if (x) niatRincian.siapkan([x], true);
  }, { passive: true });
});
window.addEventListener('hashchange', function () {
  clearTimeout(niatRincian.j); var c = navigator.connection || {}; if (c.saveData || /2g/.test(c.effectiveType || '') || window.STUDIO_PRATINJAU) return;
  niatRincian.j = setTimeout(function () {
    if (!Sesi.boot || document.visibilityState !== 'visible' || !/^#\/(program|tagihan)$/.test(location.hash)) return;
    var ada = {}; niatRincian.siapkan($$('#isi a[href^="#/"]').map(function (a) { return niatRincian.dari(a); }).filter(function (x) { if (!x || ada[x[1].id]) return false; ada[x[1].id] = 1; return true; }).slice(0, 4), false);
  }, 900);
});
