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
      '<aside class="sb' + (padat ? ' padat' : '') + '" id="sb"><div class="sb-corak" aria-hidden="true"><i></i></div>' +
        '<button type="button" class="sb-ciut" id="sb-ciut" aria-label="Ringkas atau lebarkan menu" title="Ringkas / lebarkan menu">' + ik('chevrons-left', 's16') + '</button>' +   /* v1.4.5 */
        '<div class="sb-kepala"><div class="sb-logo">' + logoHtml() + '</div><div class="teks"><div class="sb-nama">' + esc(s.SINGKATAN || s.NAMA_PERUSAHAAN) + '</div><div class="sb-slogan">' + esc(portal ? 'Portal ' + istilah('SISWA') : (s.SLOGAN || '')) + '</div></div></div>' +
        '<div class="sb-profil">' + avatar(me.nama, me.foto, '') + '<div class="teks potong"><b class="potong">' + esc(me.nama) + '</b><span>' + esc(me.roleNama) + '</span></div></div>' +
        '<nav class="sb-menu" aria-label="Menu utama">' + menuHtml + '</nav>' +
        '<div class="sb-kaki"><div class="sb-kartu"><div class="ubin-ikon">' + ik(kartuSb[0], 's16') + '</div><b>' + kartuSb[1] + '</b><span>' + kartuSb[2] + '</span></div>' +
        (typeof tombolPasangApp === 'function' && tombolPasangApp() ? '<button class="sb-keluar sb-pasang" data-pasang-app title="Pasang aplikasi di HP">' + ik('download') + '<span>Pasang aplikasi</span></button>' : '') +   /* v1.4.4 */
        '<button class="sb-keluar" id="btn-keluar">' + ik('log-out') + '<span>Keluar</span></button></div>' +
      '</aside>' +
      '<div class="app' + (portal ? ' portal' : '') + '">' +
        '<header class="atas">' +
          '<button class="ikon-btn tombol-menu" id="btn-laci" aria-label="Buka menu">' + ik('menu') + '</button>' +
          '<button class="ikon-btn tombol-tetap tooltip" id="btn-menu-tetap" data-tip="Sembunyikan/tampilkan menu" aria-label="Sembunyikan atau tampilkan menu">' + ik('menu') + '</button>' +
          '<div class="judul tumbuh potong"><h2 id="judul-hal" class="potong"></h2><small id="sub-hal"></small></div>' +
          (Sesi.boleh('cari.lihat') ? '<form class="cari-global inp-ikon" id="cari-global">' + ik('search') + '<input class="inp" name="q" placeholder="Cari di semua data…" autocomplete="off" aria-label="Cari"></form>' : '<div class="tumbuh"></div>') +
          '<div class="jam-chip" id="jam-chip" title="Jam server">' + ik('clock') + '<span></span></div>' +
          '<a class="ikon-btn tooltip" data-tip="Panduan halaman ini" href="#/panduan" id="btn-panduan" aria-label="Panduan">' + ik('circle-help') + '</a>' +
          '<button class="pengguna" id="btn-akun" aria-haspopup="menu">' + '<span class="teks"><b>Hai, ' + esc(String(me.nama).split(' ')[0]) + '</b><span>' + esc(me.roleNama) + '</span></span>' + avatar(me.nama, me.foto, '') + '</button>' +
        '</header>' +
        pitaVersiServer(b) +
        (b.peringatan && b.peringatan.length ? b.peringatan.map(function (w) { return '<div class="pita-peringatan">' + ik('triangle-alert') + '<span>' + esc(w) + '</span></div>'; }).join('') : '') +
        '<main id="isi" tabindex="-1"></main>' +
      '</div>' +
      '<footer class="kaki-pita">' + (s.WEBSITE ? '<span>' + ik('globe') + esc(s.WEBSITE) + '</span>' : '') + (s.TELEPON ? '<span>' + ik('phone') + esc(s.TELEPON) + '</span>' : '') + (s.ALAMAT ? '<span>' + ik('map-pin') + esc(s.ALAMAT) + '</span>' : '') + '<span class="hak">© ' + new Date().getFullYear() + ' ' + esc(s.NAMA_PERUSAHAAN) + '</span></footer>' +
      (portal ? '<nav class="nav-bawah">' + StudioUi.nav(b.menu, ['beranda', 'absen', 'pelatihan-saya', 'profil-saya', 'tagihan-saya']).map(function (m) { return '<a href="#/' + m.id + '" data-menu="' + m.id + '">' + ik(m.ikon) + esc(m.label.split(' ')[0]) + '</a>'; }).join('') + '</nav>' : '');
    Berkas.pasang(root);
    $('#btn-keluar').onclick = function () { konfirmasi('Keluar dari aplikasi?', 'Sesi di semua tab peramban ini akan diakhiri.', { ya: 'Keluar' }).then(function (y) { if (y) Sesi.keluar('Anda sudah keluar.'); }); };
    $('#btn-laci').onclick = function (e) { e.stopPropagation(); $('#sb').classList.toggle('buka'); };
    $('#sb-ciut').onclick = function (e) {   // v1.4.5: ringkas menu jadi ikon saja / lebarkan lagi (layar lebar), diingat per perangkat
      e.stopPropagation();
      var de = document.documentElement, mini = !de.hasAttribute('data-menu-mini');
      de.classList.add('menu-gerak'); setTimeout(function () { de.classList.remove('menu-gerak'); window.dispatchEvent(new Event('resize')); }, 260);
      if (mini) de.setAttribute('data-menu-mini', 'ya'); else de.removeAttribute('data-menu-mini');
      try { localStorage.setItem('smsp_menu_mini', mini ? 'ya' : 'tidak'); } catch (x) { }
    };
    $('#btn-menu-tetap').onclick = function () {   // v1.3.0: sembunyikan/tampilkan menu samping di layar lebar (pilihan per perangkat)
      var de = document.documentElement, tutup = !de.hasAttribute('data-menu-tutup');
      if (tutup) de.setAttribute('data-menu-tutup', 'ya'); else de.removeAttribute('data-menu-tutup');
      try { localStorage.setItem('smsp_menu_tutup', tutup ? 'ya' : 'tidak'); } catch (x) { }
      window.dispatchEvent(new Event('resize'));
    };
    if (!Shell._tutupLaci) { Shell._tutupLaci = 1; document.addEventListener('click', function (e) { var sb = $('#sb'); if (sb && sb.classList.contains('buka') && !e.target.closest('#sb')) sb.classList.remove('buka'); }); }
    $('#sb').addEventListener('click', function (e) { if (e.target.closest('a')) $('#sb').classList.remove('buka'); });
    var nav = $('.sb-menu'), ujung = function () { nav.classList.toggle('ujung', nav.scrollTop + nav.clientHeight >= nav.scrollHeight - 4); };
    if (Shell._navGulir) nav.scrollTop = Shell._navGulir;   // posisi menu tetap walau kerangka digambar ulang
    nav.addEventListener('scroll', function () { Shell._navGulir = nav.scrollTop; ujung(); }, { passive: true }); setTimeout(ujung, 50);
    // menu melayang (aksi baris, kartu ringkas) ditutup saat isi digulir, karena posisinya terikat ke layar
    /* Popup (kartu ringkas, menu titik tiga) ditutup bila isi benar-benar digulir; gulir kecil otomatis saat klik diabaikan */
    var dasarGulir = null;
    $('#isi').addEventListener('scroll', function (e) {
      var isi = e.target && e.target.nodeType === 1 ? e.target : this, pop = $$('body > .menu-pop, body > .kartu-ringkas').filter(function (m) { return m.id !== 'menu-akun'; });
      if (!pop.length) { dasarGulir = null; return; }
      if (dasarGulir === null) { dasarGulir = isi.scrollTop; return; }
      if (Math.abs(isi.scrollTop - dasarGulir) > 48) { pop.forEach(function (m) { m.remove(); }); dasarGulir = null; }
    }, { passive: true, capture: true });
    PasTabel.pasang();
    $('#btn-akun').onclick = function (e) { e.stopPropagation(); Shell.menuAkun(this); };
    var cg = $('#cari-global'); if (cg) cg.onsubmit = function (e) { e.preventDefault(); var q = this.q.value.trim(); if (q) Router.ke('#/cari?q=' + encodeURIComponent(q)); };
    this.mulaiJam();
  },
  /** v1.6.1: boot terbaru dari server. Menu & lencana diperbarui di tempat; halaman yang sedang diisi TIDAK digambar ulang
   *  (dulu, saat lencana berubah, formulir yang sedang diketik kembali kosong). */
  bootBaru: function (b) {
    var l = Sesi.boot; if (!l) return Sesi.terapkanBoot(b);
    var sama = function (f) { return hashData(f(b) || 0) === hashData(f(l) || 0); };
    var izin = sama(function (x) { return x.me.izin; }) && sama(function (x) { return x.me.role; }), setelan = sama(function (x) { return x.setting; }) && sama(function (x) { return x.studio; });
    var kerangka = setelan && izin && sama(function (x) { return x.menu; }) && sama(function (x) { return x.peringatan; }) && sama(function (x) { return [x.me.nama, x.me.foto, x.me.roleNama, x.server.versi]; }), lencana = sama(function (x) { return x.badge; });
    Sesi.terapkanBoot(b); if (this.tata !== 'admin') return;
    if (!kerangka) this.gambarKerangka();
    else if (!lencana) $$('.sb-menu a[data-menu]').forEach(function (a) { var n = (b.badge || {})[a.getAttribute('data-menu')], c = $('.lencana', a); if (!n) { if (c) c.remove(); return; } if (!c) { c = document.createElement('b'); c.className = 'lencana'; a.appendChild(c); } c.textContent = n; });
    if (!setelan || !izin) Router.segarkanDiam();
  },
  /** Bangun ulang menu & bilah atas, isi halaman dipindahkan utuh (isian, posisi gulir, dan kursor tetap) */
  gambarKerangka: function () {
    var isi = $('#isi'); if (!isi) return; var anak = [].slice.call(isi.childNodes), y = isi.scrollTop, f = document.activeElement, dalam = f && isi.contains(f) ? f : null, jd = ($('#judul-hal') || {}).textContent, sb = ($('#sub-hal') || {}).textContent, dari = null, ke = null;
    if (dalam) try { dari = dalam.selectionStart; ke = dalam.selectionEnd; } catch (e) { }
    this.tata = null; this.pasang('admin'); var baru = $('#isi'); anak.forEach(function (n) { baru.appendChild(n); }); baru.scrollTop = y;
    this.judul(jd || '', sb || ''); this.aktifkanMenu(Router.urai().id);
    if (dalam) { dalam.focus({ preventScroll: true }); if (dari !== null) try { dalam.setSelectionRange(dari, ke); } catch (e) { } }
  },
  judul: function (j, sub) { var a = $('#judul-hal'); if (a) { a.textContent = j; $('#sub-hal').textContent = sub || ''; } document.title = (j ? j + ' · ' : '') + (App.set('NAMA_APLIKASI') || 'Sistem Manajemen Siswa'); },
  aktifkanMenu: function (id) {
    var peta = { profil: 'cari', 'siswa-form': 'siswa', 'tagihan-baru': 'tagihan', cetak: 'program', 'sertifikat-desain': 'studio', 'sertifikat-nomor': 'sertifikat', 'sertifikat-unit': 'sertifikat', surat: 'sertifikat', 'siswa-impor': 'siswa' };
    var t = peta[id] || id;
    $$('[data-menu]').forEach(function (a) { a.classList.toggle('aktif', a.getAttribute('data-menu') === t); });
    var bp = $('#btn-panduan'); if (bp) bp.setAttribute('href', '#/panduan' + (typeof topikPanduan === 'function' ? '?h=' + encodeURIComponent(topikPanduan(id)) : ''));   // v1.3.0: panduan halaman ini
    var akt = $('.sb-menu a.aktif'), nav = $('.sb-menu');
    // menu tidak digeser-geser: hanya bila menu aktif sama sekali tidak terlihat (mis. dibuka dari pencarian), gulir secukupnya
    if (akt && nav) { var r = akt.getBoundingClientRect(), n = nav.getBoundingClientRect(); if (r.bottom <= n.top || r.top >= n.bottom) { nav.scrollTop += r.top < n.top ? pxUi(r.top - n.top) - 8 : pxUi(r.bottom - n.bottom) + 8; Shell._navGulir = nav.scrollTop; } }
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
    m.style.top = (pxUi(r.bottom + window.scrollY) + 8) + 'px'; m.style.right = pxUi(window.innerWidth - r.right) + 'px';
    var me = Sesi.boot.me;
    m.innerHTML = '<div style="padding:8px 12px 10px;border-bottom:1px solid var(--c-garis);margin-bottom:6px"><b>' + esc(me.nama) + '</b><div class="redup kecil">' + esc(me.username) + ' · ' + esc(me.roleNama) + '</div><div class="redup kecil">Masuk ' + (me.loginPada ? new Date(me.loginPada).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.') : '') + '</div></div>' +
      '<button data-a="akun">' + ik('user-round') + 'Akun saya</button><button data-a="sandi">' + ik('key-round') + 'Ganti password</button>' +
      (typeof tombolPasangApp === 'function' && tombolPasangApp() ? '<button data-a="pasang">' + ik('download') + 'Pasang aplikasi di HP</button>' : '') + '<button data-a="ukuran">' + ik('zoom-in') + 'Ukuran tampilan <span class="redup kecil" style="margin-left:auto;padding-left:12px">' + esc(UkuranUi.label()) + '</span></button>' + '<button data-a="gelap">' + ik(gelap ? 'sun' : 'moon') + (gelap ? 'Mode terang' : 'Mode gelap') + '</button><button data-a="keluar" style="color:var(--c-merah)">' + ik('log-out') + 'Keluar</button>';
    document.body.appendChild(m);
    var tutup = function (e) { if (!e || !m.contains(e.target)) { m.remove(); document.removeEventListener('click', tutup); } };
    setTimeout(function () { document.addEventListener('click', tutup); }, 0);
    m.onclick = function (e) {
      var a = e.target.closest('[data-a]'); if (!a) return; m.remove();
      var x = a.getAttribute('data-a');
      if (x === 'sandi') formGantiSandi(false);
      if (x === 'akun') formAkunSaya();
      if (x === 'ukuran') formUkuranTampilan();
      if (x === 'pasang' && typeof PasangApp !== 'undefined') PasangApp.buka();   // v1.4.4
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
  return s.LOGO ? '<img alt="Logo" data-berkas="' + esc(s.LOGO) + '" src="' + ((Berkas.c[s.LOGO] || {}).data || 'assets/logo.png') + '">' : '<img alt="Logo" src="assets/logo.png">';
}
function avatarBesar(nama, foto, px) { return '<span class="av" style="width:' + px + 'px;height:' + px + 'px;font-size:' + Math.round(px / 3) + 'px;box-shadow:0 0 0 3px var(--c-aksen)"' + (foto ? ' data-berkas="' + esc(foto) + '"' : '') + '>' + esc(inisial(nama)) + '</span>'; }
function avatar(nama, foto, kls) { return '<span class="av ' + (kls || '') + '"' + (foto ? ' data-berkas="' + esc(foto) + '"' : '') + '>' + esc(inisial(nama)) + '</span>'; }
function namaKlik(nama, id, jenis) { if (!id) return esc(nama || '–'); return '<button type="button" class="nama-klik" data-orang="' + esc(id) + '" data-jenis="' + (jenis || 'Siswa') + '">' + esc(nama || '–') + '</button>'; }

function kartuRingkas(id, jenis, anchor) {
  var lama = $('.kartu-ringkas'); if (lama) lama.remove();
  var el = document.createElement('div'); el.className = 'kartu-ringkas';
  var r = anchor.getBoundingClientRect();
  el.style.top = (pxUi(r.bottom + window.scrollY) + 6) + 'px'; el.style.left = Math.max(8, Math.min(pxUi(r.left + window.scrollX), lebarUi() - 296)) + 'px';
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

/* v1.2.1 — pilih ukuran tampilan untuk perangkat ini */
function formUkuranTampilan() {
  var tombol = function () {
    var m = UkuranUi.mode();
    return UkuranUi.PILIHAN.map(function (x) { return '<button type="button" data-uk="' + x[0] + '" class="' + (x[0] === m ? 'aktif' : '') + '">' + esc(x[1]) + '</button>'; }).join('');
  };
  var md = Modal.buka({ judul: 'Ukuran tampilan', isi:
    '<p class="redup">Berlaku untuk browser di perangkat ini saja. <b>Otomatis</b> memperkecil tampilan di laptop/PC yang memakai skala layar Windows 125% atau 150%, sehingga ukurannya sama seperti zoom browser 80% atau 67%. HP dan tablet tetap 100%.</p>' +
    '<div class="segmen" id="uk-pil">' + tombol() + '</div>' +
    '<p class="redup kecil mt16" id="uk-info"></p>' });
  var info = function () { $('#uk-info', md.el).textContent = 'Sekarang: ' + Math.round(UkuranUi.z * 100) + '% · zoom browser sebaiknya 100% (tekan Ctrl+0).'; };
  info();
  $('#uk-pil', md.el).onclick = function (e) {
    var b = e.target.closest('[data-uk]'); if (!b) return;
    UkuranUi.pilih(b.getAttribute('data-uk')); this.innerHTML = tombol(); info();
  };
}

/* v1.2.1 — tabel utama halaman bergulir di tempatnya sendiri: pencarian, filter, tombol, dan judul kolom
   tetap terlihat; hanya baris data yang naik-turun. Hanya bila halaman berisi satu tabel dan layar cukup lebar. */
var PasTabel = {
  isi: null, obs: null, t: 0,
  pasang: function () {
    var isi = $('#isi'), self = this; if (!isi || isi === this.isi) return;
    this.isi = isi; if (this.obs) this.obs.disconnect();
    if (window.MutationObserver) { this.obs = new MutationObserver(function () { self.jadwal(); }); this.obs.observe(isi, { childList: true, subtree: true }); }
    if (!this._dengar) { this._dengar = 1; window.addEventListener('resize', function () { self.jadwal(); }); window.addEventListener('ukuranui', function () { self.jadwal(); }); }
    this.jadwal();
  },
  jadwal: function () { var self = this; clearTimeout(this.t); this.t = setTimeout(function () { self.atur(); }, 80); },
  atur: function () {
    var isi = this.isi; if (!isi || !document.body.contains(isi)) return;
    var posisi = [];   // v1.4.5: posisi gulir panel dipertahankan saat ukurannya dihitung ulang
    $$('.tbl-gulir, .panel-gulir', isi).forEach(function (w) { posisi.push([w, w.scrollTop]); w.classList.remove('tbl-gulir', 'panel-gulir'); w.style.maxHeight = ''; });
    this.aturTabel(isi);
    this.aturPanel(isi);
    posisi.forEach(function (x) { if (x[1] && (x[0].classList.contains('tbl-gulir') || x[0].classList.contains('panel-gulir'))) x[0].scrollTop = x[1]; });
  },
  aturTabel: function (isi) {
    var semua = $$('.tbl-wrap', isi).filter(function (w) { return !w.closest('.modal, .laci') && w.getClientRects().length; });
    if (semua.length !== 1 || lebarUi() <= 760) return;
    var w = semua[0], hal = isi.lastElementChild; if (!hal || w.style.maxHeight) return;
    var z = UkuranUi.z || 1, gs = getComputedStyle(isi), zi = isi.getBoundingClientRect(), r = w.getBoundingClientRect(), h = hal.getBoundingClientRect();
    var bawah = Math.max(0, h.bottom - r.bottom);                                         // isi di bawah tabel (nomor halaman, dll.)
    var ruang = zi.height - (parseFloat(gs.paddingTop) + parseFloat(gs.paddingBottom)) * z;    // tinggi tampak area isi
    var tersedia = ruang - (r.top - h.top) - bawah - 6 * z;                                   // tinggi tampak yang tersisa untuk tabel
    if (tersedia >= 190 * z && r.height > tersedia + 4) { w.style.maxHeight = Math.floor(pxUi(tersedia)) + 'px'; w.classList.add('tbl-gulir'); }
  },
  /* v1.4.5 — halaman tanpa satu tabel utama (panel kiri-kanan, tab, daftar kartu, papan, formulir panjang):
     bagian daftar/isi bergulir di tempatnya sendiri; judul, pencarian, tab, dan tombol Simpan tetap diam — sama seperti Data Siswa.
     Dashboard tetap bergulir utuh. Di HP (≤ 760 px) seluruh isi tetap bergulir seperti biasa. */
  PANEL: {
    panduan: ['#pd-toc', '#pd-badan'],
    pengaturan: ['#pg-f', '#ai-panel'],
    program: ['#kartu-prog'],
    master: ['#ms > .kartu > .kolom'],
    penempatan: ['#pp-isi .papan'],
    ekspor: ['.isi-hal > .grid.tata-dash > .kolom:last-child'],
    'siswa-form': ['#sf > .kolom'],                                          // v1.4.8: formulir siswa — navigasi kiri & tombol Simpan tetap
    'tagihan-baru': ['.isi-hal > .grid.tata-dash > .kolom:first-child'],      // v1.4.8: buat invoice — ringkasan kanan tetap
    'siswa-impor': ['#imp-riwayat'], 'sertifikat-unit': ['#uk-isi'],
    'sertifikat-desain': ['.desain-grid'], template: ['.isi-hal > .grid.g2']
  },
  LEWATI: { dashboard: 1 },
  aturPanel: function (isi) {
    var r = Router.kini && Router.kini.r, id = r && r.id, hal = isi.lastElementChild, z = UkuranUi.z || 1;
    if (!hal || !id || this.LEWATI[id] || lebarUi() <= 760) return;
    var luber = function () { return isi.scrollHeight - isi.clientHeight > 2; };
    if (!luber()) return;
    var calon = [];
    (this.PANEL[id] || []).forEach(function (sel) { $$(sel, isi).forEach(function (e) { calon.push(e); }); });
    $$('.tab + *', isi).forEach(function (e) { if (!e.classList.contains('tab')) calon.push(e); });   // isi tab di dalam kartu (Blast, Manajemen User, dll.)
    calon = calon.filter(function (e, i) { return calon.indexOf(e) === i && !e.closest('.modal, .laci') && e.getClientRects().length && !e.querySelector('.tbl-gulir') && !e.closest('.tbl-gulir'); })
      .sort(function (a, b) { return b.getBoundingClientRect().height - a.getBoundingClientRect().height; });
    var gs = getComputedStyle(isi), bawahIsi = isi.getBoundingClientRect().bottom - parseFloat(gs.paddingBottom) * z;
    var ruangBawah = function (e) {   // tinggi yang tetap harus terlihat di bawah elemen: tombol/kaki di bawahnya + jarak dalam kartu pembungkusnya
      var t = 0, n = e;
      while (n && n !== hal && n.parentElement) {
        var p = n.parentElement, rb = n.getBoundingClientRect().bottom, maks = rb;
        [].forEach.call(p.children, function (c) { if (c === n || !c.getClientRects().length) return; var cr = c.getBoundingClientRect(); if (cr.top >= rb - 1) maks = Math.max(maks, cr.bottom + parseFloat(getComputedStyle(c).marginBottom) * z); });
        var ps = getComputedStyle(p); t += (maks - rb) + (parseFloat(ps.paddingBottom) + parseFloat(ps.borderBottomWidth)) * z;
        if (p === hal) break; n = p;
      }
      return t;
    };
    for (var i = 0; i < calon.length && luber(); i++) {
      var e = calon[i]; if (e.closest('.panel-gulir')) continue;
      var er = e.getBoundingClientRect(), tersedia = bawahIsi - er.top - ruangBawah(e) - 6 * z;
      if (tersedia >= 200 * z && er.height > tersedia + 4) { e.style.maxHeight = Math.floor(pxUi(tersedia)) + 'px'; e.classList.add('panel-gulir'); }
    }
  }
};

/* v1.2.1 — peringatan bila kode Apps Script (backend) lebih lama dari tampilan (frontend) */
function versiBeda(vs) { return !!vs && String(vs) !== VERSI_APP; }   // v1.4.4: beda angka terakhir (mis. 1.4.2 vs 1.4.3) juga diberi tahu
function pitaVersiServer(b) {
  var vs = b && b.server && b.server.versi;
  if (!versiBeda(vs) || !Sesi.boleh('pengaturan.lihat')) return '';
  var a = String(vs).split('.').map(Number), f = VERSI_APP.split('.').map(Number);
  if (a[0] > f[0] || (a[0] === f[0] && (a[1] > f[1] || (a[1] === f[1] && (a[2] || 0) > (f[2] || 0)))))   // v1.3.0: backend lebih baru daripada tampilan
    return '<div class="pita-peringatan">' + ik('triangle-alert') + '<span><b>Tampilan masih versi ' + esc(VERSI_APP) + ', backend sudah versi ' + esc(vs) + '.</b> Salin berkas frontend versi terbaru ke folder repository, lalu <b>git add . → git commit → git push</b>. Setelah Vercel selesai, tekan <b>Ctrl+Shift+R</b>.</span></div>';
  return '<div class="pita-peringatan">' + ik('triangle-alert') + '<span><b>Backend Apps Script masih versi ' + esc(vs) + ', tampilan sudah versi ' + esc(VERSI_APP) + '.</b> ' +
    'Menu dan fitur baru belum muncul sampai backend diperbarui: ganti/tambah berkas .gs, jalankan <b>migrasiSkema</b>, lalu <b>Deploy → Kelola deployment → ikon pensil → Versi baru → Deploy</b>.</span></div>';
}

