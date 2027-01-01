/* =========================================================
   inti.js — utilitas, klien API (POST text/plain), lapisan data SWR + batch + prefetch,
   sesi lintas tab, router hash, kerangka (menu samping, bilah atas, jam server), toast, modal.
   Standar: gas-scale-turbo2. Halaman tidak pernah memanggil fetch langsung, hanya Q() / T().
   ========================================================= */
'use strict';
var CFG = window.DEMO ? { GAS_API_URL: 'demo' } : window.CONFIG || {};   // v1.7.0: akun demo tidak pernah tahu alamat server asli
var VERSI_APP = '1.7.0';

/* ================= UKURAN TAMPILAN (per perangkat) =================
   Otomatis: di laptop/PC Windows dengan skala layar 125%/150%, tampilan diperkecil 1/skala
   (sama seperti zoom browser 80%/67%) sehingga ukurannya sama dengan desain asli. HP, tablet
   tegak, dan layar Retina (skala 200%) tetap 100%. Pengguna bisa memilih ukuran sendiri. */
var UkuranUi = {
  PILIHAN: [['auto', 'Otomatis'], ['0.67', '67%'], ['0.75', '75%'], ['0.8', '80%'], ['0.9', '90%'], ['1', '100%'], ['1.1', '110%']],
  z: 1,
  mode: function () { try { return localStorage.getItem('smsp_ukuran') || 'auto'; } catch (e) { return 'auto'; } },
  hitung: function (mode) {
    var lebar = window.innerWidth || 1280, dpr = window.devicePixelRatio || 1;
    if (lebar < 1000) return 1;                                     // HP & tablet tegak: tidak diperkecil
    if (mode && mode !== 'auto') return Math.max(0.5, Math.min(1.5, Number(mode) || 1));
    if (dpr >= 2 || dpr <= 1) return 1;
    return Math.max(0.67, Math.min(1, Math.round(100 / dpr) / 100));
  },
  terapkan: function () {
    var z = this.hitung(this.mode());
    if (z === this.z && document.documentElement.style.getPropertyValue('--zm')) return;
    this.z = z; document.documentElement.style.setProperty('--zm', String(z));
    document.documentElement.classList.toggle('dizoom', z !== 1);
    try { window.dispatchEvent(new Event('ukuranui')); } catch (e) { }
  },
  pilih: function (mode) { try { if (mode === 'auto') localStorage.removeItem('smsp_ukuran'); else localStorage.setItem('smsp_ukuran', mode); } catch (e) { } this.z = 0; this.terapkan(); },
  label: function () { var m = this.mode(), p = this.PILIHAN.filter(function (x) { return x[0] === m; })[0]; return (p ? p[1] : 'Otomatis') + (m === 'auto' ? ' (' + Math.round(this.z * 100) + '%)' : ''); }
};
/** Koordinat layar (getBoundingClientRect, clientX) → px CSS di dalam tampilan yang diperkecil */
function pxUi(v) { return v / (UkuranUi.z || 1); }
/** Lebar tampilan dalam px CSS (untuk keputusan tata letak di JS) */
function lebarUi() { return (window.innerWidth || 1280) / (UkuranUi.z || 1); }
UkuranUi.terapkan();
window.addEventListener('resize', function () { UkuranUi.terapkan(); });

/* ================= UTILITAS ================= */
function $(s, el) { return (el || document).querySelector(s); }
function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ik(n, kls) { return '<svg class="ik ' + (kls || '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function uidKlien() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
function keTgl(s) { if (!s) return null; var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null; }
/** Tanggal: gaya 'panjang' (19 Desember 2026), 'pendek' (19 Des 2026), 'hari' (Sabtu, 19 Desember 2026), atau angka (19/12/2026) sesuai Pengaturan */
function fTgl(s, gaya) {
  var d = keTgl(s); if (!d) return s ? esc(s) : '–';
  if ((gaya || '') === '' && (App.set('FORMAT_TANGGAL') === 'angka')) return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
  if (gaya === 'pendek') return d.getDate() + ' ' + BULAN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear();
  if (gaya === 'hari') return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear();
  return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear();
}
function fJam(s) { var m = String(s || '').match(/(\d{2}):(\d{2})/); return m ? m[1] + '.' + m[2] : ''; }
function fRp(n) { n = Math.round(Number(n) || 0); return (n < 0 ? '-' : '') + 'Rp ' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function fAngka(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function umur(s) { var d = keTgl(s); if (!d) return ''; var n = new Date(), u = n.getFullYear() - d.getFullYear(); if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) u--; return u; }
/* ===== Huruf Besar Di Depan (sama dengan kapital_ di server) =====
 * Kata di daftar Pengaturan → KATA_KAPITAL selalu kapital semua (PT, SMK, API, …).
 * Kata yang sengaja diketik kapital (MSS) dibiarkan, kecuali seluruh isian diketik kapital (gaya KTP). */
var _kataKapital = null, _kataKapitalSumber = null;
function kataKapital() {
  var src = (App && App.setting && App.setting.KATA_KAPITAL) || 'PT, CV, UD, TBK, SD, SMP, SMA, SMK, MA, MTS, S1, S2, S3, D1, D2, D3, D4, RT, RW, NIK, KTP, NPWP, BPJS, JKK, JKM, LPK, BLK, LSP, BNSP, OJT, WBL, HRD, IT, API, K3, PLC, CNC, DKI, DIY, NTB, NTT';
  if (_kataKapital && _kataKapitalSumber === src) return _kataKapital;
  _kataKapital = {}; _kataKapitalSumber = src;
  String(src).split(/[,;\n]+/).forEach(function (k) { k = k.trim().toUpperCase(); if (k) _kataKapital[k] = 1; });
  return _kataKapital;
}
function judulKata(v) {
  var s = String(v === undefined || v === null ? '' : v).replace(/\s+/g, ' ').trim(); if (!s) return s;
  var daftar = kataKapital(), semuaBesar = s.indexOf(' ') > -1 && s === s.toUpperCase() && s !== s.toLowerCase();
  return s.split(' ').map(function (w) {
    return w.split('/').map(function (p) {
      var inti = p.replace(/^[("'\[]+|[)"'\].,;:!?]+$/g, ''); if (!inti) return p;
      var up = inti.toUpperCase();
      if (daftar[up]) return p.replace(inti, up);
      if (!semuaBesar && inti.length > 1 && inti === up && /[A-Z]/.test(inti)) return p;
      return p.toLowerCase().replace(/^([("'\[]*)(\S)/, function (m, a, c) { return a + c.toUpperCase(); });
    }).join('/');
  }).join(' ');
}
/* Saat mengetik: huruf pertama tiap kata langsung besar. Saat selesai (change): dirapikan penuh. */
function bolehKapital(t) { return t && t.matches && t.matches('[data-kapital]') && (t.getAttribute('data-kapital') === 'paksa' || !t.closest('[data-tanpa-kapital]')) && !t.disabled && !t.readOnly; }
document.addEventListener('input', function (e) {
  var t = e.target; if (e.isComposing || !bolehKapital(t)) return;
  var v = t.value, pos = t.selectionStart, b = v.replace(/(^|[\s(\/"])([a-z\u00df-\u00ff])/g, function (m, a, c) { return a + c.toUpperCase(); });
  if (b !== v) { t.value = b; try { t.setSelectionRange(pos, pos); } catch (x) { } }
}, true);
document.addEventListener('change', function (e) { var t = e.target; if (!bolehKapital(t)) return; var b = judulKata(t.value); if (b !== t.value) t.value = b; }, true);
/* v1.5.0: isian rupiah. Kotak angka bawaan browser membaca ketikan "500.000" sebagai 500, sehingga nominal bisa tercatat seribu kali lebih kecil.
 * Kini titik ribuan muncul sendiri saat mengetik dan yang dikirim selalu angka utuh. */
function rpAngka(v) { return Number(String(v === null || v === undefined ? '' : v).replace(/,\d*$/, '').replace(/\D/g, '')) || 0; }
function rpIsi(v) { return v === '' || v === null || v === undefined ? '' : fAngka(v); }
function inpRp(attr, nilai, kls) { return '<input class="inp' + (kls ? ' ' + kls : '') + '" type="text" inputmode="numeric" autocomplete="off" data-rupiah ' + attr + ' value="' + rpIsi(nilai) + '">'; }
document.addEventListener('input', function (e) {
  var t = e.target; if (!t || !t.matches || !t.matches('[data-rupiah]')) return;
  var v = t.value, kanan = v.slice(t.selectionEnd === null ? v.length : t.selectionEnd).replace(/\D/g, '').length;
  if (e.inputType === 'insertFromPaste') v = v.replace(/^(\D*\d+)\.\d{1,2}\s*$/, '$1');   // tempelan "500000.00" dari Excel
  v = v.replace(/,\d*\s*$/, ''); var d = v.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 13), b = d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
  if (b === t.value) return;
  t.value = b; var pos = b.length, n = 0; while (pos > 0 && n < kanan) { pos--; if (/\d/.test(b[pos])) n++; }
  try { t.setSelectionRange(pos, pos); } catch (x) { }
}, true);
function hp62(v) { var s = String(v || '').replace(/[^\d]/g, ''); if (!s) return ''; if (s[0] === '0') s = '62' + s.slice(1); if (s[0] === '8') s = '62' + s; return s; }
function fHp(v) { var s = hp62(v); return s ? '+' + s.slice(0, 2) + ' ' + s.slice(2, 5) + '-' + s.slice(5, 9) + '-' + s.slice(9) : '–'; }
function waLink(hp, teks) { return 'https://wa.me/' + hp62(hp) + (teks ? '?text=' + encodeURIComponent(teks) : ''); }
function inisial(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase(); }
function hariIni() { return App.sekarang().ymd; }
function salinTeks(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { Toast.sukses('Disalin ke papan klip.'); }, function () { prompt('Salin teks berikut:', t); }); }
function hashData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
function istilah(k) { return App.set('ISTILAH_' + k) || { SISWA: 'Siswa', INSTRUKTUR: 'Instruktur', PROGRAM: 'Program' }[k]; }

/* ================= PROGRES MUAT ================= */
var Muat = {
  n: 0, el: null,
  mulai: function () { this.n++; if (!this.el) this.el = $('#muat-bar'); if (this.n === 1 && this.el) { this.el.className = 'muat-bar'; void this.el.offsetWidth; this.el.className = 'muat-bar jalan'; } },
  selesai: function () { this.n = Math.max(0, this.n - 1); if (!this.n && this.el) this.el.className = 'muat-bar selesai'; }
};

/* ================= TOAST ================= */
var Toast = {
  tampil: function (pesan, jenis, ms) {
    var w = $('#toast') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'toast', className: 'toast-wadah' }));
    var ikon = { sukses: 'circle-check', galat: 'circle-alert', peringatan: 'triangle-alert', info: 'info' }[jenis || 'info'];
    var t = document.createElement('div'); t.className = 'toast ' + (jenis || ''); t.setAttribute('role', 'status');
    t.innerHTML = ik(ikon) + '<div class="tumbuh">' + esc(pesan) + '</div>';
    w.appendChild(t);
    setTimeout(function () { t.classList.add('pergi'); setTimeout(function () { t.remove(); }, 320); }, ms || (jenis === 'galat' ? 6000 : 3500));
  },
  sukses: function (p) { this.tampil(p, 'sukses'); }, galat: function (p) { this.tampil(p, 'galat'); }, info: function (p) { this.tampil(p, 'info'); }, peringatan: function (p) { this.tampil(p, 'peringatan'); }
};
function tampilGalat(er) { Toast.galat((er && er.message) || 'Terjadi kesalahan.'); }
/* v1.5.0: jaring pengaman — kegagalan dari server yang lolos dari penanganan halaman tetap terlihat, tidak diam-diam hilang */
window.addEventListener('unhandledrejection', function (e) { if (typeof ApiError !== 'undefined' && e.reason instanceof ApiError) tampilGalat(e.reason); });

/* ================= MODAL & LACI ================= */
/* v1.5.2: fokus otomatis tidak merebut kursor dari kolom yang sudah mulai diisi (dulu ketikan cepat bisa masuk ke kolom yang salah) */
function sedangIsi(w) { var a = document.activeElement; return !!(a && w && w.contains(a) && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)); }
var Modal = {
  buka: function (o) {
    var latar = document.createElement('div'); latar.className = o.laci ? '' : 'latar';
    var kotak = document.createElement('div'); kotak.className = o.laci ? 'laci' : 'modal ' + (o.lebar || ''); kotak.setAttribute('role', 'dialog'); kotak.setAttribute('aria-modal', 'true');
    kotak.innerHTML = '<div class="modal-kepala"><h3>' + esc(o.judul || '') + '</h3>' + (o.tetap ? '' : '<button class="btn btn-hantu ikon kecil" data-tutup aria-label="Tutup">' + ik('x') + '</button>') + '</div>' +
      '<div class="modal-isi">' + (o.isi || '') + '</div>' + (o.kaki !== false ? '<div class="modal-kaki">' + (o.kaki || '<button class="btn btn-garis" data-tutup>Tutup</button>') + '</div>' : '');
    if (o.laci) { var bg = document.createElement('div'); bg.className = 'latar'; bg.style.background = 'rgba(15,23,42,.35)'; document.body.appendChild(bg); latar = bg; document.body.appendChild(kotak); }
    else { latar.appendChild(kotak); document.body.appendChild(latar); }
    var m = { el: kotak, latar: latar, tetap: !!o.tetap, saatTutup: o.saatTutup || null, tertutup: false, tutup: function () {
      if (m.tertutup) return; m.tertutup = true; latar.remove(); if (o.laci) kotak.remove(); document.removeEventListener('keydown', esc_);
      Modal.daftar = Modal.daftar.filter(function (x) { return x !== m; });
      var f = m.saatTutup; m.saatTutup = null; if (f) f(); } };
    var esc_ = function (e) { if (e.key === 'Escape' && !m.tetap && Modal.daftar[Modal.daftar.length - 1] === m) m.tutup(); };
    document.addEventListener('keydown', esc_);
    Modal.daftar.push(m);
    latar.addEventListener('mousedown', function (e) { if (e.target === latar && !m.tetap) m.tutup(); });
    kotak.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]')) m.tutup(); });
    setTimeout(function () { var f = kotak.querySelector('input:not([type=hidden]),select,textarea'); if (f && !o.tanpaFokus && !sedangIsi(kotak)) f.focus(); }, 50);
    return m;
  },
  daftar: [],
  /** Dipanggil saat pindah halaman: tutup dialog & pratinjau cetak yang masih terbuka (kecuali dialog wajib) */
  tutupSemua: function () {
    this.daftar.slice().forEach(function (m) { if (!m.tetap) m.tutup(); });
    $$('.cetak-layar [data-x=tutup]').forEach(function (b) { b.click(); });
    $$('.kartu-ringkas').forEach(function (k) { k.remove(); });
  }
};
function konfirmasi(judul, pesan, opsi) {
  opsi = opsi || {};
  return new Promise(function (ok) {
    var m = Modal.buka({ judul: judul, isi: '<p>' + pesan + '</p>' + (opsi.alasan ? '<div class="isian mt16"><label>' + esc(opsi.alasan) + '</label><textarea class="inp" id="kf-alasan" rows="3"></textarea></div>' : ''),
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn ' + (opsi.bahaya ? 'btn-bahaya' : 'btn-emas') + '" id="kf-ya">' + esc(opsi.ya || 'Ya, lanjutkan') + '</button>', saatTutup: function () { ok(null); } });
    $('#kf-ya', m.el).onclick = function () {
      var al = opsi.alasan ? $('#kf-alasan', m.el).value.trim() : true;
      if (opsi.alasan && !al) { $('#kf-alasan', m.el).focus(); return; }
      m.saatTutup = null; m.tutup(); ok(al);
    };
  });
}
/** Tombol sibuk: tanda sedang diproses langsung muncul */
function sibuk(btn, jalan) { if (!btn) return jalan(); btn.classList.add('memuat'); btn.disabled = true; return Promise.resolve().then(jalan).finally(function () { btn.classList.remove('memuat'); btn.disabled = false; }); }

/* ================= KLIEN API ================= */
var BACA = {};
function aksiBaca(daftar) { daftar.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
aksiBaca('auth.boot dash.data siswa.list siswa.get siswa.nik program.list program.get instruktur.list instruktur.get link.list publik.link publik.branding publik.logo nik.list absen.status absensi.rekap laporan.list ' +
  'tagihan.list tagihan.get tagihan.saya sertifikat.list sertifikat.saya sertifikat.cetak publik.verifikasi penempatan.data pendataan.riwayat pendataan.kandidat blast.penerima blast.riwayat template.list ' +
  'user.list user.aktivitas master.list pengaturan.get audit.list backup.list cek.data panduan.list cv.data portal.beranda portal.profil pelatihan.saya kelas.list cari.semua profil.ringkas profil.lengkap berkas.lihat ' +
  'ttd.list desain.list desain.get surat.list surat.cetak unggahan.list siswa.imporPindai ' +
  'data.ringkasan tdok.unduh pengaturan.ekspor dash.rinci logo.list ai.list ai.katalog psikotes.paket.list psikotes.soal.list psikotes.sesi.list psikotes.hasil psikotes.kelas psikotes.akses.list psikotes.saya tdok.list tdok.terbit');
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);

/** v1.3.0: versi (kolom diubah) data yang terakhir dibaca. Dikirim saat menyimpan; server menolak bila data sudah diubah orang lain. */
var VersiData = {
  v: {},
  AKSI: { 'siswa.simpan': 1, 'instruktur.simpan': 1, 'program.simpan': 1, 'user.simpan': 1, 'tagihan.simpan': 1, 'pendataan.simpan': 2, 'master.simpan': 1, 'desain.simpan': 1, 'psikotes.soal.simpan': 1, 'psikotes.paket.simpan': 1 },
  idTulis: function (aksi, p) { var j = this.AKSI[aksi]; if (!j || !p) return ''; return String((j === 2 ? p.id : p.data && p.data.id) || ''); },
  catat: function (x, d) {
    if (!x || typeof x !== 'object' || d > 5) return;
    if (Array.isArray(x)) { for (var i = 0; i < x.length && i < 5000; i++) this.catat(x[i], d + 1); return; }
    if (x.id && x.diubah && typeof x.id === 'string') this.v[x.id] = String(x.diubah);
    for (var k in x) { var n = x[k]; if (n && typeof n === 'object') this.catat(n, d + 1); }
  }
};
/** v1.4.1: bacaan halaman yang sedang dibuka ikut dikirim bersama aksi simpan, sehingga setelah menyimpan
 *  halaman langsung tampil dengan data terbaru tanpa panggilan kedua ke server. */
var SESUDAH_LEWATI = /^(auth\.|batch$|publik\.|notif\.|psikotes\.(jawab|mulai|selesai)|absen\.kirim|ai\.|kirim\.uji|backup\.|arsip\.|sheet\.|cetak\.catat|stempel\.pakai|siswa\.ocrKtp|tdok\.(unduh|buat)|pengaturan\.ekspor|desain\.konversi)/;
function sesudahOtomatis(action) {
  try {
    if (!API.token || SESUDAH_LEWATI.test(action) || !Router.kini || !Router.kini.def || !Router.kini.def.muat || Router.kini.def.publik) return null;
    var d = Router.kini.def.muat(Router.kini.r.q || {}, Router.kini.r.args || []) || [];
    d = d.filter(function (x) { return x && BACA[x[0]]; }).slice(0, 6);
    return d.length ? d.map(function (x) { return [x[0], x[1] || {}]; }) : null;
  } catch (e) { return null; }
}
/** v1.4.4: server belum mengenal fitur baru = backend Apps Script tertinggal dari tampilan → pesan yang menjelaskan cara memperbaruinya */
function pesanAksiBaru(m) {
  if (!/^Aksi ".+" tidak dikenal\.?$/.test(String(m || ''))) return m;
  var vs = (typeof API !== 'undefined' && API.versiServer) || '';
  return 'Fitur ini belum ada di backend Apps Script' + (vs && vs !== VERSI_APP ? ' (backend masih v' + vs + ', tampilan sudah v' + VERSI_APP + ')' : '') +
    '. Perbarui berkas backend, lalu Deploy → Kelola deployment → ikon pensil → Versi baru → Deploy. Tidak ada data yang diubah.';
}
/** v1.5.0: penanda sekali kirim. Bila koneksi putus saat menyimpan lalu pengguna menekan Simpan lagi, server mengenali simpanan yang sama
 *  dan mengembalikan hasil pertama — tidak ada pembayaran, absen, atau data yang tercatat dua kali. */
var SekaliKirim = {
  v: {}, LEWATI: /^(auth|notif|batch|psikotes\.(mulai|jawab|selesai)|publik\.tes|ai|backup|sheet)/,
  ambil: function (aksi, p) { if (BACA[aksi] || this.LEWATI.test(aksi)) return null; var k = aksi + '|' + hashData(p || {}) + '|' + JSON.stringify(p || {}).length, x = this.v[k]; if (!x || Date.now() - x.t > 600000) x = this.v[k] = { id: uidKlien(), t: Date.now() }; return { k: k, id: x.id }; },
  beres: function (s) { if (s) delete this.v[s.k]; }
};
function versiMinimal(a, b) { a = String(a || '0').split('.').map(Number); b = b.split('.').map(Number); for (var i = 0; i < 3; i++) if ((a[i] || 0) !== b[i]) return (a[i] || 0) > b[i]; return true; }
var API = {
  token: '', putus: false, lastMs: 0, versiServer: '',
  panggil: function (action, payload, o) {
    o = o || {};
    if (!CFG.GAS_API_URL) return Promise.reject(new ApiError('SETUP', 'Alamat server belum diisi. Buka js/config.js lalu isi GAS_API_URL dengan URL /exec Apps Script.'));
    var self = this, req = { action: action, token: this.token, payload: payload || {} };
    if (!o.sesudah && !o.diam && !BACA[action]) { var oto = sesudahOtomatis(action); if (oto) o = Object.assign({}, o, { sesudah: oto }); }   // v1.4.1: simpan + segarkan halaman = 1 panggilan
    if (o.sesudah) req.payload = Object.assign({}, req.payload, { _sesudah: o.sesudah });
    var epAwal = Data.epoch, idVersi = VersiData.idTulis(action, req.payload); if (idVersi && VersiData.v[idVersi]) req.payload = Object.assign({}, req.payload, { _versi: VersiData.v[idVersi] });   // v1.3.0: cegah edit saling timpa
    var sekali = SekaliKirim.ambil(action, payload); if (sekali) req.payload = Object.assign({}, req.payload, { _idem: sekali.id });
    if (!o.diam) Muat.mulai();
    return this._kirim(req, o, 0).then(function (res) {
      SekaliKirim.beres(sekali);
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
      if (res.ms != null) self.lastMs = res.ms;
      if (res.v) self.versiServer = res.v;
      if (res.nq > 0) kurasNotif();
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && !/^auth\.(login|otp)/.test(action)) Sesi.berakhir(er.message);
        throw new ApiError(er.code, pesanAksiBaru(er.message), er.fields);
      }
      if (!BACA[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
      if (idVersi) delete VersiData.v[idVersi];
      if (Data.epoch === epAwal || !BACA[action]) VersiData.catat(res.data, 0);   // bacaan yang dimulai sebelum ada simpanan lain diabaikan
      return o.lengkap ? res : res.data;
    }, function (err) { if (!o.diam) Muat.selesai(); throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.'); });
  },
  _kirim: function (req, o, coba) {
    var self = this, ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 60000);
    var bolehUlang = BACA[req.action] || req.action === 'batch', ulangTulis = !!req.payload._idem && versiMinimal(this.versiServer, '1.5.0');
    var awal = window.AWAL; window.AWAL = null;   // v1.6.1: jawaban yang sudah diminta awal.js saat berkas lain masih dimuat
    return (window.DEMO ? DEMO.kirim(req).then(function (r) { return { ok: true, text: function () { return JSON.stringify(r); } }; }) : (awal && !coba && awal.kunci === req.action + '|' + req.token + '|' + JSON.stringify(req.payload) ? awal.p : null) || fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined }))
      .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons server bukan JSON. Periksa URL /exec dan akses "Anyone".'); } })
      .then(function (res) {
        self.putus = false; Shell.statusJaringan(true);
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (ulangTulis && coba < 1 && !(err && err.name === 'AbortError')) return jeda(1500).then(function () { return self._kirim(req, o, coba + 1); });   // aman: server tidak menyimpan dua kali
        if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        self.putus = true; Shell.statusJaringan(false);
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa koneksi internet.');
      });
  },
  hangatkan: function (lingkup) {
    try { if (!CFG.GAS_API_URL || window.DEMO) return; var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
  }
};
var kurasNotif = debounce(function () { API.panggil('notif.kuras', {}, { diam: true }).catch(function () { }); }, 600);

/* ================= LAPISAN DATA (SWR 30 dtk, dedupe, batch per tik, epoch tulis) ================= */
function salinan(d) { return d === undefined ? d : JSON.parse(JSON.stringify(d)); }
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, waktu: {}, antre: null, SEGAR: 30000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1; this.waktu[k] = Date.now();
    if (e && o.baru && !e.tulis && !e.basi && Date.now() - e.t < o.baru) return Promise.resolve(salinan(e.d));   // v1.7.0: data yang baru saja diambil (mis. disiapkan lebih dulu) langsung dipakai, tidak menunggu server lagi
    if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true); return Promise.resolve(e.d); }
    var pr = this._jaringan(a, p, k, false, o.paksa); return o.baru ? pr.then(salinan) : pr;   // layar yang mengolah datanya mendapat salinan, agar simpanan di memori tidak ikut berubah
  },
  _jaringan: function (a, p, k, latar, segarkan) {
    var self = this, ep = this.epoch;
    var jalan = this.inflight[k];   // v1.5.0: bacaan latar yang gagal diulang saat halamannya benar-benar dibuka (dulu halaman menerima data kosong dan menampilkan pesan teknis)
    if (jalan) return latar || !jalan.latar ? jalan : jalan.then(function (d) { return jalan.gagal ? self._jaringan(a, p, k, false, segarkan) : d; });
    var muatan = segarkan ? Object.assign({ _fresh: true }, p || {}) : p;
    var pr = this._antre(a, muatan, latar).then(function (d) {
      if (self.inflight[k] === pr) delete self.inflight[k];
      if (ep !== self.epoch) return d;   // v1.5.0: bacaan yang dimulai sebelum ada simpanan tidak disimpan sebagai data terbaru
      var lama = self.c[k], h = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: h };
      self.simpanSesi();
      if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) { if (self.inflight[k] === pr) delete self.inflight[k]; if (latar) { pr.gagal = true; return null; } throw er; });
    pr.latar = !!latar; this.inflight[k] = pr; return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) }).then(function (hasil) {
          paket.forEach(function (j, i) {
            var r = hasil[i] || {};
            if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
            if (r.ok) j.ok(r.data); else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, pesanAksiBaru((r.error || {}).message), (r.error || {}).fields)); }
          });
        }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; this.inflight = {}; var c = this.c, self = this;   // bacaan setelah simpan selalu permintaan baru
    Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) { self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; VersiData.catat(r.data, 0); } });
    this.segarkanLatar();
  },
  /** v1.6.1: setelah menyimpan, daftar yang baru saja dilihat diambil ulang di latar dalam SATU permintaan, jadi kembali ke menu lain tidak menunggu lagi */
  LATAR: /^(dash\.data|portal\.beranda|penempatan\.data|pelatihan\.saya|tagihan\.saya|(?!audit|backup|publik)[\w.]+\.list)\|/,
  segarkanLatar: debounce(function () {
    if (!Sesi.boot || document.visibilityState === 'hidden') return; var kini = Date.now(), D = Data;
    Object.keys(D.c).filter(function (k) { return D.c[k].tulis && !D.inflight[k] && D.LATAR.test(k) && kini - (D.waktu[k] || 0) < 900000; }).sort(function (a, b) { return D.waktu[b] - D.waktu[a]; }).slice(0, 8)
      .forEach(function (k) { var i = k.indexOf('|'); D._jaringan(k.slice(0, i), JSON.parse(k.slice(i + 1)), k, true); });
  }, 700),
  hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  simpanSesi: debounce(function () { Data.tulisSesi(); }, 1200),
  tulisSesi: function () { if (!Sesi.boot) return; try { var o = {}; Object.keys(Data.c).filter(function (k) { return k.indexOf('berkas.') !== 0; }).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o)); } catch (e) { } },
  pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
};
window.addEventListener('pagehide', function () { Data.tulisSesi(); });   // v1.6.1: muat ulang sesaat setelah data datang tidak menunggu server lagi
function Q(a, p, o) { return Data.ambil(a, p, o); }
function T(a, p, o) { return API.panggil(a, p, o); }

/* ================= BERKAS PRIBADI (foto & dokumen lewat API, di-cache di memori) ================= */
var Berkas = {
  c: {}, tunggu: {}, antre: [],
  ambil: function (id) {
    if (!id) return Promise.resolve(null);
    if (this.c[id]) return Promise.resolve(this.c[id]);
    if (this.tunggu[id]) return this.tunggu[id].p;
    var self = this, t = {}; t.p = new Promise(function (ok) { t.ok = ok; }); this.tunggu[id] = t; this.antre.push(id);
    clearTimeout(this.tm); this.tm = setTimeout(function () { self._kirim(); }, 40);
    return t.p;
  },
  _kirim: function () {
    var self = this;
    while (this.antre.length) {
      var ids = this.antre.splice(0, 8);
      (function (ids) {
        API.panggil('berkas.lihat', { ids: ids }, { diam: true }).then(function (h) {
          ids.forEach(function (id) { var x = h[id] || {}; if (x.data) self.c[id] = x; var t = self.tunggu[id]; delete self.tunggu[id]; if (t) t.ok(x.data ? x : null); });
        }, function () { ids.forEach(function (id) { var t = self.tunggu[id]; delete self.tunggu[id]; if (t) t.ok(null); }); });
      })(ids);
    }
  },
  /** Isi semua <img data-berkas="id"> dan .av[data-berkas] di dalam elemen */
  pasang: function (el) {
    $$('[data-berkas]', el).forEach(function (n) {
      var id = n.getAttribute('data-berkas'); if (!id || n.dataset.terpasang) return; n.dataset.terpasang = '1';
      Berkas.ambil(id).then(function (b) {
        if (!b) return;
        if (n.tagName === 'IMG') n.src = b.data;
        else if (/^image\//.test(b.mime)) n.innerHTML = '<img alt="" src="' + b.data + '">';
      });
    });
  }
};

/* ================= SESI (token dibagi antar tab, data per tab) ================= */
var Sesi = {
  uid: '', boot: null,
  token: function () { try { return localStorage.getItem('smsp_token') || ''; } catch (e) { return ''; } },
  simpanToken: function (t) { try { localStorage.setItem('smsp_token', t); } catch (e) { } API.token = t; },
  simpan: function (token, me) { this.simpanToken(token); this.uid = me.id; try { localStorage.setItem('smsp_uid', me.id); } catch (e) { } },
  bootTersimpan: function () { try { this.uid = localStorage.getItem('smsp_uid') || ''; var x = sessionStorage.getItem('boot_' + this.uid);
    if (!x) {   // v1.6.1: tab baru / aplikasi dibuka lagi → kerangka langsung tampil, lalu disegarkan dari server. Isinya hanya menu, nama akun, dan pengaturan (bukan data siswa)
      var h = JSON.parse(localStorage.getItem('smsp_boot') || 'null'); if (!h || !this.uid || h.uid !== this.uid || h.v !== VERSI_APP || !this.masihBerlaku()) return null; x = h.b;
    }
    return JSON.parse(x || 'null'); } catch (e) { return null; } },
  masihBerlaku: function () { try { var p = this.token().split('.')[0].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(atob(p)).x > Date.now() + 5000; } catch (e) { return false; } },
  terapkanBoot: function (b) {
    this.boot = b; this.uid = b.me.id;
    var br = typeof brandingTersimpan === 'function' ? brandingTersimpan() : null;   // v1.6.1: logo dari halaman masuk dipakai langsung, tidak diunduh lagi
    if (br && br.logo && br.setting && br.setting.LOGO && br.setting.LOGO === b.setting.LOGO && !Berkas.c[b.setting.LOGO]) Berkas.c[b.setting.LOGO] = { data: br.logo, mime: (br.logo.match(/^data:([^;]+)/) || [])[1] || 'image/png' };
    App.terapkanSetting(b.setting);
    if (b._selisih !== undefined) App.selisihJam = b._selisih; else App.setelJam(b.server.now);   // v1.6.1: boot tersimpan memakai selisih jam, bukan jam lama
    var simpan = JSON.stringify(Object.assign({}, b, { _selisih: App.selisihJam }));
    try { sessionStorage.setItem('boot_' + b.me.id, simpan); } catch (e) { }
    try { if (!window.STUDIO_PRATINJAU) localStorage.setItem('smsp_boot', JSON.stringify({ uid: b.me.id, v: VERSI_APP, b: simpan })); } catch (e) { }
  },
  muatBoot: function () { return API.panggil('auth.boot', {}).then(function (b) { Sesi.terapkanBoot(b); return b; }); },
  boleh: function (izin) { var me = this.boot && this.boot.me; if (!me) return false; if (!izin) return true; if (typeof izin === 'function') return izin(me); var arr = Array.isArray(izin) ? izin : [izin]; return arr.some(function (k) { return me.izin.indexOf(k) > -1; }); },
  hapus: function () {
    try { sessionStorage.removeItem('boot_' + this.uid); localStorage.removeItem('smsp_token'); localStorage.removeItem('smsp_uid'); localStorage.removeItem('smsp_boot'); } catch (e) { }
    Data.hapusSemua(); API.token = ''; this.boot = null; Berkas.c = {}; HST = {};
  },
  keluar: function (pesan) {
    var t = API.token; if (t) API.panggil('auth.logout', {}, { diam: true }).catch(function () { });
    try { localStorage.setItem('smsp_keluar', String(Date.now())); } catch (e) { }
    this.hapus(); if (pesan) Toast.info(pesan); location.hash = '#/login';
  },
  berakhir: function (pesan) { if (!this.boot) return; this.hapus(); Toast.peringatan(pesan || 'Sesi berakhir. Silakan masuk kembali.'); location.hash = '#/login'; }
};
window.addEventListener('storage', function (e) {
  if (e.key === 'smsp_keluar' && Sesi.boot) { Sesi.hapus(); location.hash = '#/login'; Toast.info('Anda keluar dari tab lain.'); }
  if (e.key === 'smsp_token' && e.newValue) API.token = e.newValue;
  /* v1.5.0: akun lain masuk di tab sebelah → tab ini ikut berganti, supaya simpanan tidak tercatat atas akun yang salah */
  if (e.key === 'smsp_uid' && e.newValue && Sesi.boot && e.newValue !== Sesi.uid) location.reload();
});

/* ================= APLIKASI: setting, tema, jam server ================= */
var TEMA = {
  'navy-emas': ['#14213D', '#22355F', '#1F3463', '#C9A24B', '#8A6A1F'], 'hijau-emas': ['#1B4332', '#2D6A4F', '#24563F', '#D4A017', '#8A6A1F'], 'biru-langit': ['#1E3A5F', '#2B5283', '#244569', '#F5A623', '#8A5A00'],
  'indigo': ['#312E81', '#4338CA', '#3730A3', '#10B981', '#047857'], 'marun': ['#5B1A2B', '#7A2638', '#6A2032', '#D4A373', '#8A5A2B'], 'teal': ['#134E4A', '#1F6F69', '#1A5E59', '#F59E0B', '#92400E'],
  'grafit': ['#1F2937', '#374151', '#2B3544', '#C9A24B', '#8A6A1F'], 'ungu': ['#3B0764', '#581C87', '#4C1D95', '#F0ABFC', '#86198F'], 'biru-kobalt': ['#0B3D91', '#1554C0', '#0F49A6', '#FFC857', '#8A6500'],
  'cokelat': ['#3E2723', '#5D4037', '#4E342E', '#FFB74D', '#8A5A00'], 'zamrud': ['#064E3B', '#047857', '#065F46', '#FCD34D', '#92400E'], 'merah-bata': ['#7F1D1D', '#991B1B', '#8B1E1E', '#FBBF24', '#92400E'],
  'samudra': ['#0C4A6E', '#0369A1', '#075985', '#38BDF8', '#075985'], 'malam': ['#0F172A', '#1E293B', '#172033', '#A78BFA', '#6D28D9'], 'hutan': ['#14532D', '#166534', '#15502D', '#A3E635', '#4D7C0F'],
  'pasir': ['#44403C', '#57534E', '#4B4743', '#EAB308', '#854D0E'], 'koral': ['#831843', '#9D174D', '#8F1446', '#FDA4AF', '#9F1239'], 'baja': ['#334155', '#475569', '#3B4A5E', '#F97316', '#9A3412'],
  'zaitun': ['#365314', '#4D7C0F', '#3F6212', '#FDE047', '#854D0E'], 'tinta': ['#111827', '#1F2937', '#18202E', '#60A5FA', '#1D4ED8']
};
var App = {
  setting: {}, selisihJam: 0, waktuMasuk: 0,
  set: function (k) { return this.setting[k] || ''; },
  terapkanSetting: function (s) {
    this.setting = s || {};
    var t = TEMA[this.setting.TEMA] || TEMA['navy-emas'], r = document.documentElement.style;
    r.setProperty('--c-primer', t[0]); r.setProperty('--c-primer-2', t[1]); r.setProperty('--c-primer-3', t[2]); r.setProperty('--c-aksen', t[3]); r.setProperty('--c-aksen-tua', t[4]);
    var gelapUser = null; try { gelapUser = localStorage.getItem('smsp_gelap'); } catch (e) { }
    var gelap = gelapUser ? gelapUser === 'ya' : this.setting.MODE_GELAP === 'ya';
    if (gelap) document.documentElement.setAttribute('data-gelap', '1'); else document.documentElement.removeAttribute('data-gelap');
    document.title = this.setting.NAMA_APLIKASI || 'Sistem Manajemen Siswa';
    if (window.IkonApp) IkonApp.perbarui(this.setting);   // v1.6.1: ikon tab & bookmark mengikuti logo
    /* v1.3.0: corak latar, posisi menu, jenis huruf, kecepatan animasi (bawaan = tampilan sebelumnya) */
    var de = document.documentElement, atr = function (k, v, bawaan) { if (v && v !== bawaan) de.setAttribute(k, v); else de.removeAttribute(k); }, tutup = null;
    atr('data-corak', this.setting.CORAK_LATAR, 'polos'); atr('data-menu-posisi', this.setting.POSISI_MENU, 'kiri'); atr('data-huruf', this.setting.JENIS_HURUF, 'bawaan'); atr('data-animasi', this.setting.ANIMASI, 'normal');
    if (window.Corak) Corak.pasang(this.setting);   // v1.7.0: corak baru & corak menu
    try { tutup = localStorage.getItem('smsp_menu_tutup'); } catch (e) { }
    atr('data-menu-tutup', tutup === 'ya' && ['kiri', 'kanan', '', undefined].indexOf(this.setting.POSISI_MENU) > -1 ? 'ya' : '', '');
    var mini = null; try { mini = localStorage.getItem('smsp_menu_mini'); } catch (e) { }   // v1.4.5: menu ringkas (ikon saja), pilihan per perangkat
    atr('data-menu-mini', mini === 'ya' && ['kiri', 'kanan', '', undefined].indexOf(this.setting.POSISI_MENU) > -1 ? 'ya' : '', '');
  },
  setelJam: function (serverNow) { this.selisihJam = (serverNow || Date.now()) - Date.now(); },
  /** Waktu sekarang menurut jam server & zona waktu Pengaturan (benar walau jam perangkat salah) */
  sekarang: function () {
    var d = new Date(Date.now() + this.selisihJam), tz = this.set('ZONA_WAKTU') || 'Asia/Jakarta', p = {};
    try { new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hour12: false }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; }); }
    catch (e) { p = { year: d.getFullYear(), month: ('0' + (d.getMonth() + 1)).slice(-2), day: ('0' + d.getDate()).slice(-2), hour: ('0' + d.getHours()).slice(-2), minute: ('0' + d.getMinutes()).slice(-2), second: ('0' + d.getSeconds()).slice(-2) }; }
    if (p.hour === '24') p.hour = '00';
    var ymd = p.year + '-' + p.month + '-' + p.day;
    return { ymd: ymd, jam: p.hour + '.' + p.minute + '.' + p.second, zona: this.set('LABEL_ZONA') || 'WIB', ms: d.getTime() };
  }
};

/* ================= ROUTER (hash, bisa dibuka di tab baru) ================= */
var Hal = {}, HST = {};
var Router = {
  seq: 0, kini: null,
  daftar: function (id, def) { Hal[id] = def; },
  urai: function () {
    var decodeURIComponent = function (x) { try { return window.decodeURIComponent(x); } catch (e) { return x; } };   // v1.5.0: alamat berisi % yang tidak lengkap tidak membuat halaman kosong
    var h = location.hash.replace(/^#\/?/, ''), qi = h.indexOf('?'), jalur = qi > -1 ? h.slice(0, qi) : h, q = {};
    if (qi > -1) h.slice(qi + 1).split('&').forEach(function (x) { var kv = x.split('='); if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); });
    var bag = jalur.split('/').filter(String).map(decodeURIComponent);
    return { id: bag[0] || '', args: bag.slice(1), q: q, hash: '#/' + jalur };
  },
  ke: function (h) { if (location.hash === h) this.tampilkan(); else location.hash = h; },
  tampilkan: function (opsi) {
    opsi = opsi || {};
    var r = this.urai(), self = this, def = Hal[r.id];
    if (!r.id) { location.replace(Sesi.boot ? '#/' + halamanAwal() : '#/login'); return; }
    if (!def) def = Hal['404'];
    if (!def.publik && !Sesi.boot) { sessionStorage.setItem('smsp_tujuan', location.hash); location.replace('#/login'); return; }
    if (!opsi.muatUlang && !opsi.diam && this.hashKini !== location.hash) Modal.tutupSemua();
    this.hashKini = location.hash;
    var seq = ++this.seq; this.kini = { r: r, def: def };
    Data.dipakai = {};   // v1.6.1: data halaman yang sudah ditinggalkan tidak lagi menggambar ulang halaman ini
    Shell.pasang(def.tata || (Sesi.boot ? 'admin' : 'kosong'));
    var wadah = $('#isi');
    if (!wadah) return;
    if (def.izin && !Sesi.boleh(def.izin)) { Shell.judul('Akses ditolak', ''); wadah.innerHTML = '<div class="isi-hal kartu">' + kosong('lock', 'Anda tidak punya akses ke halaman ini', 'Hubungi admin bila Anda memerlukan akses.') + '</div>'; return; }
    Shell.aktifkanMenu(r.id);
    var judul = typeof def.judul === 'function' ? def.judul(r) : def.judul;
    Shell.judul(judul || '', typeof def.sub === 'function' ? def.sub(r) : (def.sub || ''));
    var el = document.createElement('div'); el.className = 'isi-hal';
    var selesai = false, skel = null;
    if (!opsi.diam && !opsi.muatUlang) skel = setTimeout(function () { if (!selesai && seq === self.seq) { wadah = $('#isi') || wadah; wadah.innerHTML = '<div class="isi-hal">' + kerangka(def.kerangka) + '</div>'; } }, 90);
    if (opsi.muatUlang) wadah.classList.add('meredup');
    var gulir = opsi.diam ? ambilGulir() : 0;
    var ctx = { el: el, args: r.args, q: r.q, id: r.id, seq: seq, st: HST[r.hash] = HST[r.hash] || {},
      basi: function () { return seq !== self.seq; }, nanti: function (fn) { ctx._nanti.push(fn); }, _nanti: [],
      segarkan: function () { Router.tampilkan({ muatUlang: true }); } };
    Promise.resolve().then(function () { return def.render(ctx); }).then(function () {
      selesai = true; clearTimeout(skel); wadah = $('#isi') || wadah; wadah.classList.remove('meredup');   // v1.6.1: kerangka bisa digambar ulang selagi data ditunggu
      if (ctx.basi()) return;
      StudioUi.catatan(el, r.id);   // v1.6.0
      wadah.innerHTML = ''; wadah.appendChild(el);
      if (opsi.diam) { el.classList.remove('isi-hal'); aturGulir(gulir); } else if (!opsi.muatUlang) aturGulir(0);
      ctx._nanti.forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
      Berkas.pasang(el); Shell.pasangNama(el);
    }, function (er) {
      selesai = true; clearTimeout(skel); wadah = $('#isi') || wadah; wadah.classList.remove('meredup');
      if (ctx.basi()) return;
      console.error(er);
      wadah.innerHTML = '<div class="isi-hal kartu">' + kosong('cloud-off', 'Halaman gagal dimuat', esc(er.message || 'Terjadi kesalahan.'), '<button class="btn btn-emas" onclick="Router.tampilkan({muatUlang:true})">' + ik('refresh-cw') + ' Coba lagi</button>') + '</div>';
    });
  },
  segarkanDiam: debounce(function () {
    var f = document.activeElement;   // v1.5.0: jangan menggambar ulang halaman saat pengguna sedang mengetik di dalamnya
    if (f && f.closest && f.closest('#isi') && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName) && !/^(checkbox|radio|button|submit)$/.test(f.type)) { setTimeout(function () { Router.segarkanDiam(); }, 1200); return; }
    if (Router.kini && !document.querySelector('.latar,.laci,.cetak-layar') && !Router.kini.def.tanpaSegarDiam) Router.tampilkan({ diam: true }); }, 120)
};
function halamanAwal() { var m = Sesi.boot && Sesi.boot.menu; return m && m.length ? m[0].id : 'login'; }
function kosong(ikon, judul, pesan, cta) { return '<div class="kosong"><div class="ilust">' + ik(ikon, 's32') + '</div><h4>' + esc(judul) + '</h4><p>' + (pesan || '') + '</p>' + (cta || '') + '</div>'; }
/** Area yang bergulir: di dalam aplikasi hanya #isi (menu & bilah atas diam); di halaman publik seluruh jendela */
function areaGulir() { return document.querySelector('.app > #isi'); }
function ambilGulir() { var a = areaGulir(); return a ? a.scrollTop : window.scrollY; }
function aturGulir(y) { var a = areaGulir(); if (a) a.scrollTop = y; else window.scrollTo(0, y); }
function kerangka(jenis) {
  if (jenis === 'dashboard') return '<div class="sk" style="height:200px;border-radius:20px"></div><div class="grid g4 mt24">' + '<div class="sk sk-kartu"></div>'.repeat(4) + '</div><div class="grid g2 mt24"><div class="sk" style="height:260px;border-radius:16px"></div><div class="sk" style="height:260px;border-radius:16px"></div></div>';
  if (jenis === 'form') return '<div class="kartu"><div class="sk sk-judul"></div>' + '<div class="grid g2">' + '<div><div class="sk sk-baris" style="width:30%"></div><div class="sk" style="height:44px;border-radius:22px"></div></div>'.repeat(6) + '</div></div>';
  return '<div class="kartu tipis"><div class="sk" style="height:44px;border-radius:22px"></div></div><div class="sk sk-judul mt24" style="width:200px"></div><div class="kartu nol">' + '<div style="padding:14px 16px;border-bottom:1px dashed var(--c-garis)"><div class="sk sk-baris" style="width:60%"></div><div class="sk sk-baris" style="width:35%;height:10px"></div></div>'.repeat(6) + '</div>';
}
window.addEventListener('hashchange', function () { Router.tampilkan(); });

/* ================= PREFETCH NIAT (kursor/jari mendekat ke tautan menu) ================= */
var niatTerakhir = {};
['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
  document.addEventListener(ev, function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.boot) return;
    var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0], d = Hal[id];
    if (!d || !d.muat || Date.now() - (niatTerakhir[id] || 0) < 30000 || (d.izin && !Sesi.boleh(d.izin))) return;
    niatTerakhir[id] = Date.now(); Data.prefetch(d.muat({}), true);
  }, { passive: true });
});
