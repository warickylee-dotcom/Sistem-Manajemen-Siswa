/* =========================================================
   shell.js — kerangka setelah login: menu samping (connected tab), bilah atas (judul, cari,
   jam server berjalan tiap detik, lencana, akun), pita kaki, laci ponsel, navigasi bawah portal.
   ========================================================= */
'use strict';
var PORTAL_ROLE = { SIS: 1, CAL: 1 };
var Shell = {
  tata: null, jamTimer: null,
  pasang: function (tata) {
    if (tata === this.tata && (tata !== 'admin' || $('#isi'))) return;
    this.tata = tata;
    var root = $('#root');
    if (tata !== 'admin') { root.innerHTML = '<div id="isi"></div>'; clearInterval(this.jamTimer); return; }
    var b = Sesi.boot, me = b.me, s = b.setting, portal = PORTAL_ROLE[me.role];
    var grup = {}, urut = [];
    b.menu.forEach(function (m) { if (!grup[m.grup]) { grup[m.grup] = []; urut.push(m.grup); } grup[m.grup].push(m); });
    var menuHtml = urut.map(function (g) {
      return (urut.length > 1 ? '<div class="sb-grup">' + esc(g) + '</div>' : '') + grup[g].map(function (m) {
        var lc = b.badge && b.badge[m.id] ? '<b class="lencana">' + b.badge[m.id] + '</b>' : '';
        return '<a href="#/' + m.id + '" data-menu="' + m.id + '" title="' + esc(m.label) + '">' + ik(m.ikon) + '<span>' + esc(m.label) + '</span>' + lc + '</a>';
      }).join('');
    }).join('');
    var kartuSb = portal ? ['graduation-cap', esc(s.SLOGAN || 'Siap Kerja'), 'Lengkapi profil dan absensi setiap hari.'] : me.role === 'APN' ? ['plane', 'Penempatan Global', 'Pantau visa & keberangkatan peserta.'] : ['shield-check', 'Satu Data Terpadu', 'Seluruh berkas & sertifikat tersinkron.'];
    var padat = b.menu.length > 9 && !portal;
    root.innerHTML =
      '<aside class="sb' + (padat ? ' padat' : '') + '" id="sb">' +
        '<div class="sb-kepala"><div class="sb-logo">' + logoHtml() + '</div><div class="teks"><div class="sb-nama">' + esc(s.SINGKATAN || s.NAMA_PERUSAHAAN) + '</div><div class="sb-slogan">' + esc(portal ? 'Portal ' + istilah('SISWA') : (s.SLOGAN || '')) + '</div></div></div>' +
        '<div class="sb-profil">' + avatar(me.nama, me.foto, '') + '<div class="teks potong"><b class="potong">' + esc(me.nama) + '</b><span>' + esc(me.roleNama) + '</span></div></div>' +
        '<nav class="sb-menu" aria-label="Menu utama">' + menuHtml + '</nav>' +
        '<div class="sb-kaki"><div class="sb-kartu"><div class="ubin-ikon">' + ik(kartuSb[0], 's16') + '</div><b>' + kartuSb[1] + '</b><span>' + kartuSb[2] + '</span></div>' +
        '<button class="sb-keluar" id="btn-keluar">' + ik('log-out') + '<span>Keluar</span></button></div>' +
      '</aside>' +
      '<div class="app' + (portal ? ' portal' : '') + '">' +
        '<header class="atas">' +
          '<button class="ikon-btn tombol-menu" id="btn-laci" aria-label="Buka menu">' + ik('menu') + '</button>' +
          '<div class="judul tumbuh potong"><h2 id="judul-hal" class="potong"></h2><small id="sub-hal"></small></div>' +
          (Sesi.boleh('cari.lihat') ? '<form class="cari-global inp-ikon" id="cari-global">' + ik('search') + '<input class="inp" name="q" placeholder="Cari di semua data…" autocomplete="off" aria-label="Cari"></form>' : '<div class="tumbuh"></div>') +
          '<div class="jam-chip" id="jam-chip" title="Jam server">' + ik('clock') + '<span></span></div>' +
          '<a class="ikon-btn tooltip" data-tip="Panduan" href="#/panduan" aria-label="Panduan">' + ik('circle-help') + '</a>' +
          '<button class="pengguna" id="btn-akun" aria-haspopup="menu">' + '<span class="teks"><b>Hai, ' + esc(String(me.nama).split(' ')[0]) + '</b><span>' + esc(me.roleNama) + '</span></span>' + avatar(me.nama, me.foto, '') + '</button>' +
        '</header>' +
        (b.peringatan && b.peringatan.length ? b.peringatan.map(function (w) { return '<div class="pita-peringatan">' + ik('triangle-alert') + '<span>' + esc(w) + '</span></div>'; }).join('') : '') +
        '<main id="isi" tabindex="-1"></main>' +
      '</div>' +
      '<footer class="kaki-pita">' + (s.WEBSITE ? '<span>' + ik('globe') + esc(s.WEBSITE) + '</span>' : '') + (s.TELEPON ? '<span>' + ik('phone') + esc(s.TELEPON) + '</span>' : '') + (s.ALAMAT ? '<span>' + ik('map-pin') + esc(s.ALAMAT) + '</span>' : '') + '<span class="hak">© ' + new Date().getFullYear() + ' ' + esc(s.NAMA_PERUSAHAAN) + '</span></footer>' +
      (portal ? '<nav class="nav-bawah">' + b.menu.filter(function (m) { return ['beranda', 'absen', 'pelatihan-saya', 'profil-saya', 'tagihan-saya'].indexOf(m.id) > -1; }).slice(0, 5).map(function (m) { return '<a href="#/' + m.id + '" data-menu="' + m.id + '">' + ik(m.ikon) + esc(m.label.split(' ')[0]) + '</a>'; }).join('') + '</nav>' : '');
    Berkas.pasang(root);
    $('#btn-keluar').onclick = function () { konfirmasi('Keluar dari aplikasi?', 'Sesi di semua tab peramban ini akan diakhiri.', { ya: 'Keluar' }).then(function (y) { if (y) Sesi.keluar('Anda sudah keluar.'); }); };
    $('#btn-laci').onclick = function (e) { e.stopPropagation(); $('#sb').classList.toggle('buka'); };
    document.addEventListener('click', function (e) { var sb = $('#sb'); if (sb && sb.classList.contains('buka') && !e.target.closest('#sb')) sb.classList.remove('buka'); });
    $('#sb').addEventListener('click', function (e) { if (e.target.closest('a')) $('#sb').classList.remove('buka'); });
    var nav = $('.sb-menu'), ujung = function () { nav.classList.toggle('ujung', nav.scrollTop + nav.clientHeight >= nav.scrollHeight - 4); };
    if (Shell._navGulir) nav.scrollTop = Shell._navGulir;   // posisi menu tetap walau kerangka digambar ulang
    nav.addEventListener('scroll', function () { Shell._navGulir = nav.scrollTop; ujung(); }, { passive: true }); setTimeout(ujung, 50);
    // menu melayang (aksi baris, kartu ringkas) ditutup saat isi digulir, karena posisinya terikat ke layar
    /* Popup (kartu ringkas, menu titik tiga) ditutup bila isi benar-benar digulir; gulir kecil otomatis saat klik diabaikan */
    var dasarGulir = null;
    $('#isi').addEventListener('scroll', function () {
      var isi = this, pop = $$('body > .menu-pop, body > .kartu-ringkas').filter(function (m) { return m.id !== 'menu-akun'; });
      if (!pop.length) { dasarGulir = null; return; }
      if (dasarGulir === null) { dasarGulir = isi.scrollTop; return; }
      if (Math.abs(isi.scrollTop - dasarGulir) > 48) { pop.forEach(function (m) { m.remove(); }); dasarGulir = null; }
    }, { passive: true });
    $('#btn-akun').onclick = function (e) { e.stopPropagation(); Shell.menuAkun(this); };
    var cg = $('#cari-global'); if (cg) cg.onsubmit = function (e) { e.preventDefault(); var q = this.q.value.trim(); if (q) Router.ke('#/cari?q=' + encodeURIComponent(q)); };
    this.mulaiJam();
  },
  judul: function (j, sub) { var a = $('#judul-hal'); if (a) { a.textContent = j; $('#sub-hal').textContent = sub || ''; } document.title = (j ? j + ' · ' : '') + (App.set('NAMA_APLIKASI') || 'Sistem Manajemen Siswa'); },
  aktifkanMenu: function (id) {
    var peta = { profil: 'cari', 'siswa-form': 'siswa', 'tagihan-baru': 'tagihan', cetak: 'program', 'sertifikat-desain': 'sertifikat', surat: 'sertifikat', 'siswa-impor': 'siswa' };
    var t = peta[id] || id;
    $$('[data-menu]').forEach(function (a) { a.classList.toggle('aktif', a.getAttribute('data-menu') === t); });
    var akt = $('.sb-menu a.aktif'), nav = $('.sb-menu');
    // menu tidak digeser-geser: hanya bila menu aktif sama sekali tidak terlihat (mis. dibuka dari pencarian), gulir secukupnya
    if (akt && nav) { var r = akt.getBoundingClientRect(), n = nav.getBoundingClientRect(); if (r.bottom <= n.top || r.top >= n.bottom) { nav.scrollTop += r.top < n.top ? r.top - n.top - 8 : r.bottom - n.bottom + 8; Shell._navGulir = nav.scrollTop; } }
  },
  mulaiJam: function () {
    clearInterval(this.jamTimer);
    var tik = function () {
      var el = $('#jam-chip span'); if (!el) return;
      var n = App.sekarang(); el.textContent = n.jam + ' ' + n.zona + ' · ' + fTgl(n.ymd, 'pendek').replace(/^/, HARI[keTgl(n.ymd).getDay()] + ', ');
      var jh = $('#jam-hero'); if (jh) { jh.textContent = n.jam + ' ' + n.zona; }
    };
    tik(); this.jamTimer = setInterval(tik, 1000);
  },
  menuAkun: function (btn) {
    var lama = $('#menu-akun'); if (lama) { lama.remove(); return; }
    var r = btn.getBoundingClientRect(), gelap = document.documentElement.hasAttribute('data-gelap');
    var m = document.createElement('div'); m.className = 'menu-pop'; m.id = 'menu-akun'; m.setAttribute('role', 'menu');
    m.style.top = (r.bottom + window.scrollY + 8) + 'px'; m.style.right = (document.documentElement.clientWidth - r.right) + 'px';
    var me = Sesi.boot.me;
    m.innerHTML = '<div style="padding:8px 12px 10px;border-bottom:1px solid var(--c-garis);margin-bottom:6px"><b>' + esc(me.nama) + '</b><div class="redup kecil">' + esc(me.username) + ' · ' + esc(me.roleNama) + '</div><div class="redup kecil">Masuk ' + (me.loginPada ? new Date(me.loginPada).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.') : '') + '</div></div>' +
      '<button data-a="akun">' + ik('user-round') + 'Akun saya</button><button data-a="sandi">' + ik('key-round') + 'Ganti password</button>' +
      '<button data-a="gelap">' + ik(gelap ? 'sun' : 'moon') + (gelap ? 'Mode terang' : 'Mode gelap') + '</button><button data-a="keluar" style="color:var(--c-merah)">' + ik('log-out') + 'Keluar</button>';
    document.body.appendChild(m);
    var tutup = function (e) { if (!e || !m.contains(e.target)) { m.remove(); document.removeEventListener('click', tutup); } };
    setTimeout(function () { document.addEventListener('click', tutup); }, 0);
    m.onclick = function (e) {
      var a = e.target.closest('[data-a]'); if (!a) return; m.remove();
      var x = a.getAttribute('data-a');
      if (x === 'sandi') formGantiSandi(false);
      if (x === 'akun') formAkunSaya();
      if (x === 'keluar') $('#btn-keluar').click();
      if (x === 'gelap') { try { localStorage.setItem('smsp_gelap', gelap ? 'tidak' : 'ya'); } catch (er) { } App.terapkanSetting(App.setting); }
    };
  },
  statusJaringan: function (ok) {
    var el = $('#offline');
    if (ok) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'offline'; el.className = 'offline'; el.innerHTML = ik('wifi-off', 's16') + ' Koneksi terputus — data yang tampil mungkin belum terbaru'; document.body.appendChild(el); }
  },
  /** Nama interaktif: klik nama → kartu ringkas */
  pasangNama: function () { }
};
document.addEventListener('click', function (e) {
  var n = e.target.closest('[data-orang]'); if (!n) return;
  e.preventDefault(); e.stopPropagation();
  kartuRingkas(n.getAttribute('data-orang'), n.getAttribute('data-jenis') || 'Siswa', n);
});
function logoHtml(besar) {
  var b = Sesi.boot, s = (b && b.setting) || App.setting;
  return s.LOGO ? '<img alt="Logo" data-berkas="' + esc(s.LOGO) + '" src="assets/logo.png">' : '<img alt="Logo" src="assets/logo.png">';
}
function avatarBesar(nama, foto, px) { return '<span class="av" style="width:' + px + 'px;height:' + px + 'px;font-size:' + Math.round(px / 3) + 'px;box-shadow:0 0 0 3px var(--c-aksen)"' + (foto ? ' data-berkas="' + esc(foto) + '"' : '') + '>' + esc(inisial(nama)) + '</span>'; }
function avatar(nama, foto, kls) { return '<span class="av ' + (kls || '') + '"' + (foto ? ' data-berkas="' + esc(foto) + '"' : '') + '>' + esc(inisial(nama)) + '</span>'; }
function namaKlik(nama, id, jenis) { if (!id) return esc(nama || '–'); return '<button type="button" class="nama-klik" data-orang="' + esc(id) + '" data-jenis="' + (jenis || 'Siswa') + '">' + esc(nama || '–') + '</button>'; }

function kartuRingkas(id, jenis, anchor) {
  var lama = $('.kartu-ringkas'); if (lama) lama.remove();
  var el = document.createElement('div'); el.className = 'kartu-ringkas';
  var r = anchor.getBoundingClientRect();
  el.style.top = (r.bottom + window.scrollY + 6) + 'px'; el.style.left = Math.max(8, Math.min(r.left + window.scrollX, document.documentElement.clientWidth - 296)) + 'px';
  el.innerHTML = '<div class="sk" style="height:56px;width:56px;border-radius:50%"></div><div class="sk sk-baris"></div><div class="sk sk-baris" style="width:60%"></div>';
  document.body.appendChild(el);
  var tutup = function (e) { if (!el.contains(e.target)) { el.remove(); document.removeEventListener('mousedown', tutup); } };
  setTimeout(function () { document.addEventListener('mousedown', tutup); }, 0);
  Q('profil.ringkas', { id: id, jenis: jenis }).then(function (d) {
    var baris = jenis === 'Instruktur'
      ? '<div class="redup kecil">' + esc(d.jenis_kelamin || '') + (d.umur ? ' · ' + d.umur + ' tahun' : '') + '</div><div class="mt8 kecil"><b>Bidang:</b> ' + esc(d.bidang || '–') + '</div>' + (d.sertifikasi && d.sertifikasi.length ? '<div class="baris bungkus mt8">' + d.sertifikasi.map(function (x) { return '<span class="chip emas">' + esc(x) + '</span>'; }).join('') + '</div>' : '')
      : '<div class="redup kecil">' + esc(d.program || 'Belum ikut program') + '</div><div class="baris bungkus mt8">' + pill(d.status) + (d.sertifikat ? '<span class="chip">' + ik('award', 's14') + d.sertifikat + ' sertifikat</span>' : '') + (d.disabilitas === 'Ya' ? '<span class="chip emas">Kebutuhan khusus</span>' : '') + '</div>' +
        (d.no_hp ? '<div class="mt8 kecil">' + ik('phone', 's14') + ' ' + fHp(d.no_hp) + '</div>' : '') + (d.email ? '<div class="kecil">' + ik('mail', 's14') + ' ' + esc(d.email) + '</div>' : '');
    var link = d.lengkap ? (jenis === 'Instruktur' ? '#/instruktur/' + id : '#/profil/' + id) : '';
    el.innerHTML = '<div class="baris">' + avatar(d.nama, d.foto) + '<div class="tumbuh"><b>' + esc(d.nama) + '</b>' + (d.umur && jenis !== 'Instruktur' ? '<div class="redup kecil">' + d.umur + ' tahun · ' + esc(d.jenis_kelamin || '') + '</div>' : '') + '</div></div><div class="mt8">' + baris + '</div>' +
      (link ? '<a class="btn btn-emas kecil blok mt16" href="' + link + '">Lihat profil lengkap</a>' : '');
    Berkas.pasang(el);
  }, function (er) { el.innerHTML = '<div class="redup">' + esc(er.message) + '</div>'; });
}

/* ---------- Ganti password & akun ---------- */
function formGantiSandi(wajib) {
  var m = Modal.buka({ judul: wajib ? 'Ganti password terlebih dahulu' : 'Ganti password', tanpaFokus: false, tetap: !!wajib,
    isi: (wajib ? '<div class="pita-info mb16">' + ik('shield-check') + '<span>Demi keamanan, password bawaan wajib diganti sebelum memakai aplikasi.</span></div>' : '') +
      '<div class="kolom jarak-16"><div class="isian"><label>Password lama</label><input class="inp" type="password" id="pw-lama" autocomplete="current-password"></div>' +
      '<div class="isian"><label>Password baru</label><input class="inp" type="password" id="pw-baru" autocomplete="new-password"><div class="kekuatan mt8" id="pw-kuat"><i></i><i></i><i></i></div><span class="bantu">Minimal 8 karakter, berisi huruf dan angka.</span></div>' +
      '<div class="isian"><label>Ulangi password baru</label><input class="inp" type="password" id="pw-ulang" autocomplete="new-password"></div><div id="pw-galat"></div></div>',
    kaki: (wajib ? '<button class="btn btn-hantu" id="pw-keluar">Keluar</button>' : '<button class="btn btn-garis" data-tutup>Batal</button>') + '<button class="btn btn-emas" id="pw-simpan">Simpan dan Lanjut</button>' });

  $('#pw-baru', m.el).oninput = function () { var v = this.value, k = (v.length >= 8 ? 1 : 0) + (/[A-Za-z]/.test(v) && /\d/.test(v) ? 1 : 0) + (v.length >= 12 || /[^A-Za-z0-9]/.test(v) ? 1 : 0); $('#pw-kuat', m.el).className = 'kekuatan mt8 k' + k; };
  if (wajib) $('#pw-keluar', m.el).onclick = function () { m.tutup(); Sesi.keluar(); };
  $('#pw-simpan', m.el).onclick = function () {
    var lama = $('#pw-lama', m.el).value, baru = $('#pw-baru', m.el).value, g = $('#pw-galat', m.el);
    if (baru !== $('#pw-ulang', m.el).value) { g.innerHTML = '<div class="galat-pil">' + ik('circle-alert') + 'Ulangan password tidak sama.</div>'; return; }
    sibuk(this, function () {
      return T('auth.ganti', { lama: lama, baru: baru }).then(function (d) {
        Sesi.simpanToken(d.token); Sesi.boot.me.wajib_ganti = false; try { sessionStorage.setItem('boot_' + Sesi.uid, JSON.stringify(Sesi.boot)); } catch (e) { }
        m.saatTutup = null; m.tutup(); Toast.sukses('Password berhasil diganti.');
      }, function (er) { g.innerHTML = '<div class="galat-pil">' + ik('circle-alert') + esc(er.message) + '</div>'; });
    });
  };
}
function formAkunSaya() {
  var me = Sesi.boot.me;
  var m = Modal.buka({ judul: 'Akun saya', isi: '<div class="baris mb16">' + avatar(me.nama, me.foto, '') + '<div><b>' + esc(me.nama) + '</b><div class="redup kecil">' + esc(me.username) + ' · ' + esc(me.roleNama) + '</div></div></div>' +
    '<div class="kolom jarak-16"><div class="isian"><label>Email</label><input class="inp" id="ak-email" type="email" value="' + esc(me.email || '') + '"><span class="bantu">Dipakai untuk kode OTP dan reset password.</span></div>' +
    '<div class="isian"><label>Foto profil</label>' + kotakUnggah('ak-foto', 'Pas foto CV', 'image/*') + '</div></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="ak-simpan">Simpan</button>' });
  pasangUnggah(m.el);
  $('#ak-simpan', m.el).onclick = function () {
    var p = { email: $('#ak-email', m.el).value.trim() }, f = nilaiUnggah(m.el, 'ak-foto'); if (f) p.foto = f;
    sibuk(this, function () { return T('akun.ubah', p).then(function () { m.tutup(); Toast.sukses('Akun diperbarui.'); return Sesi.muatBoot().then(function () { Shell.tata = null; Router.tampilkan(); }); }, tampilGalat); });
  };
}
