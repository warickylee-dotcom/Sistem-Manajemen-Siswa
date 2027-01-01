/* =========================================================
   hal-umum.js — halaman login (+OTP, lupa password, login Google), formulir pendaftaran publik
   bertahap (siswa, instruktur, penempatan), verifikasi QR, dan 404.
   ========================================================= */
'use strict';

/* ================= LOGIN ================= */
function brandingTersimpan() { try { return JSON.parse(localStorage.getItem('smsp_branding') || 'null'); } catch (e) { return null; } }
Router.daftar('login', {
  publik: true, tata: 'kosong', judul: 'Masuk', tanpaSegarDiam: true,
  render: function (ctx) {
    if (Sesi.boot) { location.replace('#/' + halamanAwal()); return; }
    API.hangatkan('login');
    var br = brandingTersimpan() || { setting: {} };
    App.terapkanSetting(Object.assign({}, App.setting, br.setting || {}));
    ctx.el.innerHTML = loginHtml(br);
    ctx.nanti(function () {
      ikatLogin(ctx.el);
      if (CFG.GAS_API_URL) Q('publik.branding', {}, { ttl: 0 }).then(function (b) {
        if (!b) return;
        var lama = brandingTersimpan(); try { localStorage.setItem('smsp_branding', JSON.stringify(b)); } catch (e) { }
        if (!lama || hashData(lama) !== hashData(b)) {
          App.terapkanSetting(b.setting); var f = $('#login-wadah');
          if (f && $('#login-form', f) && ($$('#login-form input', f).some(function (x) { return x.value; }) || $('#login-form .memuat', f) || !$('#f-masuk, #f-siswa', f))) {
            /* v1.5.0: pengguna sudah mengisi / sedang masuk → formulir tidak disentuh, hanya panel, logo & nama yang diperbarui. Dulu formulir
               diganti seluruhnya: tekanan tombol Masuk bisa hilang dan pesan "password salah" tidak tampil. */
            var baru = document.createElement('div'); baru.innerHTML = loginHtml(b);
            [['.login-panel'], ['.merek']].forEach(function (x) { var n = $(x[0], baru), l = $(x[0], f); if (n && l) l.replaceWith(n); });
            f.style.cssText = $('.login-hal', baru).style.cssText; $('.login-kartu', f).className = $('.login-kartu', baru).className;
          } else if (f) {        // belum ada yang diketik: gambar ulang, kursor tetap di kotak yang sama
            var fok = document.activeElement && document.activeElement.id;
            f.outerHTML = loginHtml(b); ikatLogin(document);
            var x = fok && document.getElementById(fok); if (x) x.focus();
          }
        }
      }).catch(function () { });
    });
  }
});
function loginHtml(br) {
  var s = br.setting || {}, posisi = s.LOGIN_POSISI === 'kanan' ? ' panel-kanan' : '';
  return '<div class="login-hal" id="login-wadah" style="--panel:' + esc(s.LOGIN_WARNA_PANEL || '#14213D') + '"><div class="login-kartu' + posisi + '">' +
    '<div class="login-panel"><div class="baris"><div class="sb-logo"><img alt="" src="' + (br.logo || 'assets/logo.png') + '"></div><b style="font:700 13px var(--f-isi);letter-spacing:.2px">' + esc(s.NAMA_APLIKASI || 'Sistem Manajemen Siswa') + '</b></div>' +
    '<h1>' + esc(s.LOGIN_JUDUL || 'Kelola data pelatihan dalam satu aplikasi') + '</h1><div class="garis-emas"></div><p>' + esc(s.LOGIN_TEKS || 'Pendaftaran, absensi, laporan, sampai sertifikat, semua tersimpan rapi.') + '</p>' +
    '<div class="gbr"><img alt="Ilustrasi pelatihan" src="' + (br.gambar || 'assets/login.webp') + '"></div></div>' +
    '<div class="login-form" id="login-form">' + loginLangkah('masuk', s, br) + '</div></div></div>';
}
function loginLangkah(l, s, br) {
  s = s || App.setting; br = br || brandingTersimpan() || {};
  var merek = '<div class="merek"><div class="sb-logo"><img alt="" src="' + (br.logo || 'assets/logo.png') + '"></div><div><b style="font:700 15px var(--f-judul)">' + esc(s.NAMA_PERUSAHAAN || 'PT MSS Hub Group Indonesia') + '</b><div class="redup kecil">' + esc(s.SLOGAN ? s.SLOGAN : 'Portal Pelatihan Vokasi') + '</div></div></div>';
  var setup = !CFG.GAS_API_URL ? '<div class="pita-peringatan">' + ik('triangle-alert') + '<span>Alamat server belum diisi. Buka <b>js/config.js</b> lalu isi <b>GAS_API_URL</b> dengan URL /exec Apps Script.</span></div>' : '';
  var tombolWarna = s.LOGIN_WARNA_TOMBOL ? ' style="background:' + esc(s.LOGIN_WARNA_TOMBOL) + '"' : '';
  /* v1.7.0: siswa & calon siswa masuk dengan nama lengkap + tanggal lahir; admin & instruktur dengan username */
  var pakaiNama = !/^tidak$/i.test(s.LOGIN_SISWA_NAMA || '') && !(s.NAMA_PERUSAHAAN !== undefined && s.LOGIN_SISWA_NAMA === undefined) /* backend belum v1.7.0 */, siswa = pakaiNama && LOGIN.mode() === 'siswa', bawah = tombolDemo() + (typeof tombolPasangApp === 'function' && tombolPasangApp() ? '<button type="button" class="btn btn-garis blok mt16" data-pasang-app>' + ik('download', 's16') + ' Pasang aplikasi di HP</button>' : '') +
    '<p class="kecil redup tengah" style="margin:24px 0 0"><a href="tentang.html">Tentang aplikasi</a> · <a href="privasi.html">Kebijakan privasi</a></p>';
  var pilihMode = pakaiNama ? '<div class="segmen login-mode mt16" role="tablist"><button type="button" role="tab" data-lgm="siswa" class="' + (siswa ? 'aktif' : '') + '">' + ik('user-round', 's16') + ' ' + esc(s.ISTILAH_SISWA || 'Siswa') + '</button><button type="button" role="tab" data-lgm="akun" class="' + (siswa ? '' : 'aktif') + '">' + ik('lock', 's16') + ' Admin & ' + esc(s.ISTILAH_INSTRUKTUR || 'Instruktur') + '</button></div>' : '';
  if (l === 'masuk' && siswa) return merek + setup + '<h2>Selamat Datang Kembali</h2><p class="redup">Masuk dengan data yang Anda daftarkan</p>' + pilihMode +
    '<form id="f-siswa" class="kolom jarak-16 mt16" novalidate><div class="isian"><label for="ls-n">Nama lengkap</label><div class="inp-ikon">' + ik('user-round') + '<input class="inp" id="ls-n" name="nama" autocomplete="name" autocapitalize="words" required></div><span class="bantu">Tulis seperti saat mendaftar.</span></div>' +
    '<div class="isian"><label for="ls-t">Tanggal lahir</label><div class="inp-ikon">' + ik('cake') + '<input class="inp" id="ls-t" name="tgl" type="date" min="1930-01-01" autocomplete="bday" required></div></div>' +
    '<div class="isian' + (/^ya$/i.test(s.LOGIN_SISWA_HP || '') ? '' : ' sembunyi') + '" id="ls-hw"><label for="ls-h">4 angka terakhir No. HP</label><div class="inp-ikon">' + ik('smartphone') + '<input class="inp" id="ls-h" name="hp4" inputmode="numeric" maxlength="4" autocomplete="off"></div></div><div id="lg-galat"></div>' +
    '<button class="btn btn-navy blok" style="height:48px' + (s.LOGIN_WARNA_TOMBOL ? ';background:' + esc(s.LOGIN_WARNA_TOMBOL) : '') + '">Masuk</button></form>' + bawah;
  if (l === 'masuk') return merek + setup + '<h2>Selamat Datang Kembali</h2><p class="redup">Silakan masuk ke akun Anda</p>' + pilihMode +
    '<form id="f-masuk" class="kolom jarak-16 mt16" novalidate><div class="isian"><label for="lg-u">Username atau Email</label><div class="inp-ikon">' + ik('user-round') + '<input class="inp" id="lg-u" name="u" autocomplete="username" required></div></div>' +
    '<div class="isian"><label for="lg-p">Password</label><div class="inp-ikon">' + ik('lock') + '<input class="inp" id="lg-p" name="p" type="password" autocomplete="current-password" required><button type="button" class="btn btn-hantu ikon kecil" id="lg-mata" aria-label="Lihat password">' + ik('eye') + '</button></div></div>' +
    '<div class="baris antara"><span></span><a href="#" id="lg-lupa" class="tebal kecil">Lupa password?</a></div><div id="lg-galat"></div>' +
    '<button class="btn btn-navy blok" style="height:48px' + (s.LOGIN_WARNA_TOMBOL ? ';background:' + esc(s.LOGIN_WARNA_TOMBOL) : '') + '">Masuk</button></form>' +
    (s.GOOGLE_CLIENT_ID ? '<div class="pemisah">atau masuk dengan</div><div id="g-tombol" class="baris" style="justify-content:center;min-height:44px"></div>' : '') +
    bawah;
  if (l === 'otp') return merek + '<h2>Verifikasi Kode</h2><p class="redup">Masukkan 6 digit kode yang dikirim ke <b id="otp-email"></b></p><form id="f-otp" class="kolom jarak-16 mt16"><div class="otp" id="login-otp">' + '<input inputmode="numeric" maxlength="1" aria-label="Digit">'.repeat(6) + '</div><div id="lg-galat"></div>' +
    '<button class="btn btn-navy blok" style="height:48px"' + tombolWarna + '>Verifikasi</button><button type="button" class="btn btn-hantu" id="otp-ulang" disabled>Kirim ulang dalam <span>60</span> dtk</button><a href="#" id="kembali-masuk" class="kecil tengah">← Kembali ke halaman masuk</a></form>';
  if (l === 'lupa') return merek + '<h2>Lupa Password</h2><p class="redup">Kode reset dikirim ke email yang terdaftar.</p><form id="f-lupa" class="kolom jarak-16 mt16"><div class="isian"><label>Email</label><div class="inp-ikon">' + ik('mail') + '<input class="inp" name="email" type="email" required></div><span class="bantu">Belum punya email? Hubungi admin.</span></div><div id="lg-galat"></div>' +
    '<button class="btn btn-navy blok" style="height:48px">Kirim Kode Reset</button><a href="#" id="kembali-masuk" class="kecil tengah">← Kembali ke halaman masuk</a></form>';
  if (l === 'reset') return merek + '<h2>Buat Password Baru</h2><p class="redup">Masukkan kode dari email dan password baru Anda.</p><form id="f-reset" class="kolom jarak-16 mt16"><div class="isian"><label>Kode reset</label><input class="inp" name="kode" inputmode="numeric" maxlength="6" required></div>' +
    '<div class="isian"><label>Password baru</label><input class="inp" name="baru" type="password" autocomplete="new-password" required><span class="bantu">Minimal 8 karakter, berisi huruf dan angka.</span></div><div id="lg-galat"></div><button class="btn btn-navy blok" style="height:48px">Simpan Password</button><a href="#" id="kembali-masuk" class="kecil tengah">← Kembali</a></form>';
}
var LOGIN = {
  tiket: '', email: '', _m: '',
  mode: function () { if (!this._m) try { this._m = localStorage.getItem('smsp_masuk') || ''; } catch (e) { } return this._m === 'akun' ? 'akun' : 'siswa'; },
  setel: function (m) { this._m = m; try { localStorage.setItem('smsp_masuk', m); } catch (e) { } }
};
/** v1.7.0: pintu ke akun demo (data contoh di peramban, server asli tidak dipanggil) */
function tombolDemo() { return window.DEMO || window.STUDIO_PRATINJAU || CFG.DEMO === false ? '' : '<a class="btn btn-hantu blok mt16" href="demo.html">' + ik('flask-conical', 's16') + ' Coba akun demo</a>'; }
function ikatLogin(root) {
  var f = $('#login-form', root) || $('#login-form'); if (!f) return;
  var tampilGalatLogin = function (m) { var g = $('#lg-galat', f); if (g) g.innerHTML = '<div class="galat-pil">' + ik('circle-alert') + esc(m) + '</div>'; };
  var ganti = function (l) { f.innerHTML = loginLangkah(l); ikatLogin(root); };
  $$('[data-lgm]', f).forEach(function (b) { b.onclick = function () { if (b.classList.contains('aktif')) return; LOGIN.setel(b.getAttribute('data-lgm')); ganti('masuk'); }; });
  var fs = $('#f-siswa', f);
  if (fs) {
    fs.hp4.oninput = function () { this.value = this.value.replace(/\D/g, ''); };
    fs.onsubmit = function (e) {
      e.preventDefault(); var n = fs.nama.value.trim(), t = fs.tgl.value, h = fs.hp4.value, tampilHp = !$('#ls-hw', f).classList.contains('sembunyi');
      if (!n || !t) return tampilGalatLogin('Isi nama lengkap dan tanggal lahir.'); if (tampilHp && h.length < 4) return tampilGalatLogin('Isi 4 angka terakhir No. HP Anda.');
      sibuk(fs.querySelector('button.btn-navy'), function () {
        return T('auth.masukSiswa', { nama: n, tanggal_lahir: t, hp4: tampilHp ? h : '' }, { lengkap: true, sesudah: sesudahLogin() }).then(function (res) {
          if (res.data.perlu_hp) { $('#ls-hw', f).classList.remove('sembunyi'); tampilGalatLogin('Ada data lain dengan nama dan tanggal lahir yang sama. Isi juga 4 angka terakhir No. HP Anda.'); fs.hp4.focus(); return; }
          LOGIN.setel('siswa'); masukDenganHasil(res);
        }, function (er) { tampilGalatLogin(er.message); });
      });
    };
    setTimeout(function () { var u = $('#ls-n', f); if (u && window.innerWidth > 760 && !sedangIsi(f)) u.focus(); }, 60);
  }
  var fm = $('#f-masuk', f);
  if (fm) {
    $('#lg-mata', f).onclick = function () { var p = $('#lg-p', f); p.type = p.type === 'password' ? 'text' : 'password'; this.innerHTML = ik(p.type === 'password' ? 'eye' : 'eye-off'); };
    $('#lg-lupa', f).onclick = function (e) { e.preventDefault(); ganti('lupa'); };
    fm.onsubmit = function (e) {
      e.preventDefault(); var u = fm.u.value.trim(), p = fm.p.value;
      if (!u || !p) return tampilGalatLogin('Isi username dan password.');
      sibuk(fm.querySelector('button.btn-navy'), function () {
        return T('auth.login', { username: u, password: p }, { lengkap: true, sesudah: sesudahLogin() }).then(function (res) {
          if (res.data.otp) { LOGIN.tiket = res.data.tiket; LOGIN.email = res.data.email; ganti('otp'); return; }
          if (['SIS', 'CAL'].indexOf(res.data.me.role) < 0) LOGIN.setel('akun'); masukDenganHasil(res);
        }, function (er) { tampilGalatLogin(er.message); });
      });
    };
    if (App.set('GOOGLE_CLIENT_ID')) pasangGoogle();
    setTimeout(function () { var u = $('#lg-u', f); if (u && !sedangIsi(f)) u.focus(); }, 60);
  }
  var fo = $('#f-otp', f);
  if (fo) {
    $('#otp-email', f).textContent = LOGIN.email;
    var kotak = $$('#login-otp input', f); kotak[0].focus();
    kotak.forEach(function (k, i) {
      k.oninput = function () { k.value = k.value.replace(/\D/g, '').slice(-1); if (k.value && kotak[i + 1]) kotak[i + 1].focus(); if (kotak.every(function (x) { return x.value; })) fo.requestSubmit ? fo.requestSubmit() : fo.onsubmit(new Event('submit')); };
      k.onkeydown = function (e) { if (e.key === 'Backspace' && !k.value && kotak[i - 1]) kotak[i - 1].focus(); };
      k.onpaste = function (e) { var t = (e.clipboardData.getData('text') || '').replace(/\D/g, ''); if (t.length >= 6) { e.preventDefault(); kotak.forEach(function (x, j) { x.value = t[j] || ''; }); fo.requestSubmit(); } };
    });
    var sisa = 60, tm = setInterval(function () { var b = $('#otp-ulang', f); if (!b) return clearInterval(tm); sisa--; if (sisa <= 0) { clearInterval(tm); b.disabled = false; b.textContent = 'Kirim ulang kode'; } else b.querySelector('span').textContent = sisa; }, 1000);
    $('#otp-ulang', f).onclick = function () { var b = this; sibuk(b, function () { return T('auth.otpUlang', { tiket: LOGIN.tiket }).then(function (d) { LOGIN.tiket = d.tiket; Toast.sukses('Kode baru sudah dikirim.'); }, function (er) { tampilGalatLogin(er.message); }); }); };
    fo.onsubmit = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      var kode = kotak.map(function (x) { return x.value; }).join(''); if (kode.length < 6) return;
      sibuk(fo.querySelector('button.btn-navy'), function () {
        return T('auth.otp', { tiket: LOGIN.tiket, kode: kode }, { lengkap: true, sesudah: sesudahLogin() }).then(masukDenganHasil, function (er) { tampilGalatLogin(er.message); kotak.forEach(function (x) { x.value = ''; }); kotak[0].focus(); });
      });
    };
  }
  var fl = $('#f-lupa', f);
  if (fl) fl.onsubmit = function (e) { e.preventDefault(); var em = fl.email.value.trim(); LOGIN.email = em; sibuk(fl.querySelector('button'), function () { return T('auth.lupa', { email: em }).then(function (d) { Toast.info(d.pesan); ganti('reset'); }, function (er) { tampilGalatLogin(er.message); }); }); };
  var fr = $('#f-reset', f);
  if (fr) fr.onsubmit = function (e) { e.preventDefault(); sibuk(fr.querySelector('button'), function () { return T('auth.reset', { email: LOGIN.email, kode: fr.kode.value.trim(), baru: fr.baru.value }).then(function (d) { Toast.sukses(d.pesan); ganti('masuk'); }, function (er) { tampilGalatLogin(er.message); }); }); };
  $$('#kembali-masuk', f).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); ganti('masuk'); }; });
}
/** Login 1 panggilan: boot + data halaman awal ikut dalam eksekusi yang sama (RBAC tetap diperiksa server) */
function sesudahLogin() {
  Data.hapusSemua();                                   // cache pengguna sebelumnya dibuang SEBELUM hasil baru masuk
  var awal = null; try { awal = localStorage.getItem('smsp_awal'); } catch (e) { }
  var daftar = awal && Hal[awal] && Hal[awal].muat ? Hal[awal].muat({}, []) : Hal.dashboard.muat({}, []).concat(Hal.beranda && Hal.beranda.muat ? Hal.beranda.muat({}, []) : []);
  return [['auth.boot', {}]].concat(daftar).slice(0, 6);
}
function masukDenganHasil(res) {
  Sesi.simpan(res.data.token, res.data.me);
  var boot = res.sesudah && res.sesudah[0];
  var lanjut = function (b) {
    Sesi.terapkanBoot(b);
    var tujuan = sessionStorage.getItem('smsp_tujuan'); sessionStorage.removeItem('smsp_tujuan');
    var awal = '#/' + halamanAwal();
    if (tujuan && tujuan !== '#/login') { var id = tujuan.replace(/^#\/?/, '').split(/[\/?]/)[0]; if (!Hal[id] || !Hal[id].izin || Sesi.boleh(Hal[id].izin)) awal = tujuan; }
    try { localStorage.setItem('smsp_awal', awal.replace(/^#\/?/, '').split(/[\/?]/)[0]); } catch (e) { }
    Shell.tata = null; location.hash = awal;
    if (b.me.wajib_ganti) setTimeout(function () { formGantiSandi(true); }, 400);
    prefetchPeran();
  };
  if (!boot || !boot.ok) return Sesi.muatBoot().then(lanjut); else lanjut(boot.data);
}
function pasangGoogle() {
  var mulai = function () {
    if (!window.google || !google.accounts) return;
    google.accounts.id.initialize({ client_id: App.set('GOOGLE_CLIENT_ID'), callback: function (r) {
      T('auth.google', { credential: r.credential }, { lengkap: true, sesudah: sesudahLogin() }).then(masukDenganHasil, function (er) { var g = $('#lg-galat'); if (g) g.innerHTML = '<div class="galat-pil">' + ik('circle-alert') + esc(er.message) + '</div>'; });
    } });
    var t = $('#g-tombol'); if (t) google.accounts.id.renderButton(t, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', width: 320, locale: 'id' });
  };
  if (window.google && google.accounts) return mulai();
  var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = mulai; document.head.appendChild(s);
}
/** Ambil lebih dulu 3–5 menu teratas milik peran saat peramban senggang */
function prefetchPeran() {
  var m = (Sesi.boot && Sesi.boot.menu) || [];
  var data = function (d) { return d.reduce(function (a, x) { var h = Hal[x.id]; return h && h.muat ? a.concat(h.muat({}, [])) : a; }, []); };
  Data.prefetch(data(m.slice(0, 5)));
  /* v1.6.1: setelah itu menu lainnya, dalam satu permintaan, saat pengguna diam. Dilewati di jaringan lambat / hemat data. */
  var j = navigator.connection || {}; if (j.saveData || /2g/.test(j.effectiveType || '') || window.STUDIO_PRATINJAU) return;
  clearTimeout(prefetchPeran.t); prefetchPeran.t = setTimeout(function () { if (Sesi.boot && document.visibilityState === 'visible') Data.prefetch(data(m.slice(5)).filter(function (x) { return !/^(backup|ai|publik)\./.test(x[0]); }).slice(0, 30)); }, 6000);
}

/* ================= SPESIFIKASI FORMULIR SISWA (dipakai admin & publik) ================= */
function specSiswa(master, opsional, untukAdmin) {
  master = master || {}; opsional = opsional || [];
  var w = function (k) { return opsional.indexOf(k) < 0; };
  return {
    biodata: [
      { k: 'nik', label: 'NIK', tipe: 'nik', wajib: true, ph: '16 digit sesuai KTP', bantu: 'NIK yang sudah terdaftar akan diperiksa admin.' },
      { k: 'nama', label: 'Nama lengkap (sesuai KTP)', wajib: true },
      { k: 'tempat_lahir', label: 'Tempat lahir', wajib: w('tempat_lahir') },
      { k: 'tanggal_lahir', label: 'Tanggal lahir', tipe: 'tanggal', wajib: true, umur: true },
      { k: 'jenis_kelamin', label: 'Jenis kelamin', tipe: 'segmen', opsi: ['Laki-laki', 'Perempuan'], wajib: true },
      { k: 'agama', label: 'Agama', tipe: 'pilih', opsi: master.agama || [], wajib: w('agama') },
      { k: 'disabilitas', label: 'Penyandang disabilitas', tipe: 'yatidak', wajib: true, awal: 'Tidak' },
      { k: 'jenis_disabilitas', label: 'Jenis disabilitas', tipe: 'pilih', opsi: master.jenis_disabilitas || [], kondisi: function (v) { return v.disabilitas === 'Ya'; }, wajib: true },
      { k: 'catatan_disabilitas', label: 'Catatan kebutuhan penanganan', tipe: 'area', baris: 2, kondisi: function (v) { return v.disabilitas === 'Ya'; }, lebar: 'penuh', bantu: 'Ditampilkan ke instruktur kelas Anda agar bisa membantu.' },
    ].concat(untukAdmin ? [{ k: 'bpjs_jkk_jkm', label: 'BPJS Ketenagakerjaan (JKK & JKM) selama pelatihan', tipe: 'yatidak', bantu: 'Diisi admin. Tidak tampil di formulir pendaftaran.' }] : []),
    alamat: [
      { k: 'alamat_ktp', label: 'Alamat sesuai KTP', tipe: 'area', baris: 2, wajib: true, lebar: 'penuh', kapital: true },
      { k: 'provinsi', label: 'Provinsi', tipe: 'provinsi', anak: 'kab_kota', wajib: true },
      { k: 'kab_kota', label: 'Kabupaten/Kota', tipe: 'kabkota', induk: 'provinsi', wajib: true },
      { k: 'kode_pos', label: 'Kode pos (opsional)', ph: '5 digit' },
      { k: 'domisili_sama', label: 'Domisili sama dengan KTP?', tipe: 'yatidak', wajib: true, awal: 'Ya' },
      { k: 'alamat_domisili', label: 'Alamat domisili', tipe: 'area', baris: 2, lebar: 'penuh', kapital: true, kondisi: function (v) { return v.domisili_sama === 'Tidak'; }, wajib: true },
      { k: 'no_hp', label: 'No. HP / WhatsApp', tipe: 'hp', wajib: true, ph: '081234567890', bantu: 'Diketik 08…, otomatis menjadi +62.' },
      { k: 'email', label: 'Email', tipe: 'email', wajib: w('email') },
      { k: 'punya_siapkerja', label: 'Sudah punya akun SIAPkerja (Kemnaker)?', tipe: 'yatidak', wajib: true },
      { k: 'email_siapkerja', label: 'Email akun SIAPkerja', tipe: 'email', kondisi: function (v) { return v.punya_siapkerja === 'Ya'; }, wajib: true }
    ],
    pendidikan: [
      { k: 'pendidikan', label: 'Pendidikan terakhir', tipe: 'pilih', opsi: master.pendidikan || [], wajib: w('pendidikan') },
      { k: 'jurusan_pendidikan', label: 'Jurusan (opsional)' }
    ],
    cv: [
      { k: 'judul_profesi', label: 'Judul profesi (opsional)', ph: 'Contoh: Teknisi Listrik', bantu: 'Tampil tepat di bawah nama di CV.' },
      { k: 'tentang_saya', label: 'Tentang saya', tipe: 'area', maks: 600, lebar: 'penuh', bantu: 'Disarankan 300–600 karakter. Tampil di bawah nama dan foto di CV.' }
    ]
  };
}
/** v1.4.5: riwayat pendidikan, pengalaman kerja, dan keahlian instruktur/asesor (untuk CV) */
function riwayatInsHtml(d, master, atur) {
  var uc = StudioUi.ulang(atur, 'cv'), uk = StudioUi.ulang(atur, 'riwayat_kerja');   // v1.6.0
  var cv = d.cv && d.cv.length ? d.cv : [{ jenis: 'pendidikan' }, { jenis: 'keterampilan' }];
  return '<p class="redup kecil" style="margin:0 0 8px">Diisi agar CV yang dibuat aplikasi tidak kosong. Boleh dilengkapi nanti.</p>' +
    (uc.sembunyi ? '' : '<h4 class="mt16 mb8">' + esc(uc.judul || 'Riwayat pendidikan & profil CV') + '</h4>' + ulangHtml('cv', cv, master)) +
    (uk.sembunyi ? '' : '<h4 class="mt24 mb8">' + esc(uk.judul || 'Pengalaman kerja / mengajar') + '</h4>' + ulangHtml('riwayat_kerja', d.riwayat_kerja || [], master));
}
/** Baris berulang (riwayat kerja, kontak darurat, profil CV) */
var ULANG = {
  riwayat_kerja: { judul: 'Riwayat kerja', tombol: 'Tambah riwayat kerja', spec: [{ k: 'perusahaan', label: 'Perusahaan', wajib: true }, { k: 'jabatan', label: 'Jabatan', wajib: true }, { k: 'mulai', label: 'Mulai', tipe: 'tanggal' }, { k: 'berhenti', label: 'Berhenti', tipe: 'tanggal' }, { k: 'lama_kerja', label: 'Atau lama kerja', ph: 'Contoh: 2 tahun', kapital: false }, { k: 'ada_surat', label: 'Ada surat keterangan?', tipe: 'yatidak' }, { k: 'deskripsi', label: 'Deskripsi pekerjaan', tipe: 'area', baris: 2, lebar: 'penuh' }] },
  kontak_darurat: { judul: 'Kontak darurat', tombol: 'Tambah kontak darurat', spec: [{ k: 'nama', label: 'Nama', wajib: true }, { k: 'hubungan', label: 'Hubungan', tipe: 'pilih', opsi: [], wajib: true }, { k: 'no_hp', label: 'No. HP', tipe: 'hp', wajib: true }, { k: 'serumah', label: 'Tinggal serumah?', tipe: 'yatidak', awal: 'Ya' }, { k: 'alamat_domisili', label: 'Alamat domisili kontak', tipe: 'area', baris: 2, lebar: 'penuh', kondisi: function (v) { return v.serumah === 'Tidak'; } }] },
  cv: { judul: 'Profil CV', tombol: 'Tambah isian CV', spec: [], /* v1.7.0: isian CV per jenis ada di CvForm (hal-v17.js) */ lama: [{ k: 'jenis', label: 'Jenis', tipe: 'pilih', opsi: [{ v: 'pendidikan', l: 'Riwayat pendidikan' }, { v: 'keterampilan', l: 'Keterampilan' }, { v: 'bahasa', l: 'Bahasa' }, { v: 'sertifikasi', l: 'Sertifikasi' }, { v: 'pelatihan_luar', l: 'Pelatihan di luar' }, { v: 'media_sosial', l: 'Media sosial / portofolio' }, { v: 'prestasi', l: 'Prestasi' }, { v: 'minat', l: 'Minat' }, { v: 'referensi', l: 'Referensi' }], wajib: true },
    { k: 'nama', label: 'Nama / judul', wajib: true, ph: 'Contoh: Wiring panel, Bahasa Jepang, LinkedIn' }, { k: 'detail', label: 'Keterangan', kapital: false, ph: 'Sekolah & jurusan, penerbit & nomor, alamat tautan, kontak…' },
    { k: 'tingkat', label: 'Tingkat', tipe: 'pilih', opsi: ['', '1', '2', '3', '4', '5', 'Dasar', 'Menengah', 'Mahir', 'Penutur asli'], bantu: 'Keterampilan 1–5; bahasa dasar–penutur asli.' }, { k: 'tanggal_mulai', label: 'Tahun/tanggal mulai', tipe: 'tanggal' }, { k: 'tanggal_selesai', label: 'Selesai / berlaku sampai', tipe: 'tanggal' }] }
};
function ulangHtml(jenis, daftar, master) {
  if (jenis === 'cv') return CvForm.html(daftar, master);
  var u = ULANG[jenis];
  var spec = u.spec.map(function (s) { return s.k === 'hubungan' ? Object.assign({}, s, { opsi: (master && master.hubungan) || [] }) : s; });
  return '<div data-ulang="' + jenis + '"><div data-baris>' + (daftar || []).map(function (d, i) { return ulangBaris(jenis, spec, d, i); }).join('') + '</div><button type="button" class="tambah-garis" data-tambah="' + jenis + '">' + ik('plus') + esc(u.tombol) + '</button></div>';
}
function ulangBaris(jenis, spec, d, i) {
  var dd = Object.assign({}, d || {}); var html = F.render(spec.map(function (s) { return Object.assign({}, s, { k: s.k }); }), dd);
  return '<div class="ulang-baris" data-idx="' + i + '"' + (d && d.id ? ' data-rid="' + esc(d.id) + '"' : '') + '><button type="button" class="btn btn-hantu ikon kecil hapus-baris" aria-label="Hapus baris">' + ik('trash-2') + '</button>' + radioUnik(html) + '</div>';
}
function ikatUlang(el, master) {
  el.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tambah]');
    if (t) { var j = t.getAttribute('data-tambah'), spec = ULANG[j].spec.map(function (s) { return s.k === 'hubungan' ? Object.assign({}, s, { opsi: (master && master.hubungan) || [] }) : s; }); var wadah = t.previousElementSibling; wadah.insertAdjacentHTML('beforeend', ulangBaris(j, spec, {}, wadah.children.length)); var b = wadah.lastElementChild; F.ikat(b, spec); b.querySelector('input,select').focus(); return; }
    var h = e.target.closest('.hapus-baris'); if (h) h.closest('.ulang-baris').remove();
  });
  CvForm.ikat(el, master);
  Object.keys(ULANG).forEach(function (j) { if (j !== 'cv') $$('[data-ulang="' + j + '"] .ulang-baris', el).forEach(function (b) { F.ikat(b, ULANG[j].spec); }); });
}
function bacaUlang(el, jenis) {
  if (jenis === 'cv') return CvForm.baca(el);
  return $$('[data-ulang="' + jenis + '"] .ulang-baris', el).map(function (b) { var o = F.baca(b, ULANG[jenis].spec); if (b.getAttribute('data-rid')) o.id = b.getAttribute('data-rid'); return o; })
    .filter(function (o) { return Object.keys(o).some(function (k) { return k !== 'id' && k !== 'serumah' && k !== 'ada_surat' && o[k]; }); });
}

/* ================= FORMULIR PENDAFTARAN PUBLIK (bertahap, simpan draf) ================= */
var LANGKAH_DAFTAR = ['Biodata', 'Alamat & Kontak', 'Pendidikan & Riwayat Kerja', 'Profil CV', 'Dokumen', 'Persetujuan'];
Router.daftar('daftar', {
  publik: true, tata: 'kosong', judul: 'Pendaftaran', tanpaSegarDiam: true,
  render: function (ctx) {
    var token = ctx.args[0];
    if (!token) throw new Error('Link pendaftaran tidak lengkap.');
    return Q('publik.link', { token: token }, { ttl: 0 }).then(function (L) {
      document.title = 'Pendaftaran ' + L.judul;
      if (L.status !== 'Aktif') { ctx.nanti(logoPublik); ctx.el.innerHTML = '<div class="publik">' + kepalaPublik(L) + '<div class="kartu">' + kosong('calendar-x', L.status === 'Ditutup' ? 'Link pendaftaran sudah ditutup' : 'Link pendaftaran tidak aktif', 'Hubungi admin bila Anda masih ingin mendaftar.', L.wa_admin ? '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + waLink(L.wa_admin, 'Halo admin, saya ingin bertanya tentang pendaftaran ' + L.judul) + '">' + ik('message-circle') + ' Hubungi Admin</a>' : '') + '</div></div>'; return; }
      formulirPublik(ctx, L, token); ctx.nanti(logoPublik);
    });
  }
});
function kepalaPublik(L) {
  return '<div class="publik-kepala"><div class="sb-logo" style="border:1px solid var(--c-garis)"><img alt="" src="assets/logo.png"></div><div class="tumbuh"><div class="redup kecil">' + esc(L.perusahaan) + ' · Pendaftaran ' + esc(L.jenis === 'Instruktur' || L.jenis === 'Asesor' ? L.jenis : L.jenis === 'Penempatan' ? 'Program Penempatan' : 'Pelatihan') + '</div><h2>' + esc(L.judul) + '</h2>' +
    '</div>' +
    (L.berlaku_sampai ? '<span class="chip emas">' + ik('clock', 's14') + ' Batas: ' + fTgl(L.berlaku_sampai.slice(0, 10), 'pendek') + ', ' + fJam(L.berlaku_sampai) + '</span>' : '') + '</div>';
}
/** Rincian program di atas formulir pendaftaran */
function rincianProgram(L) {
  var p = L.program; if (!p || !p.mulai) return '';
  var b = function (ikon, label, nilai) { return nilai ? '<div class="rinci-item">' + ik(ikon, 's18') + '<div><span>' + label + '</span><b>' + nilai + '</b></div></div>' : ''; };
  return '<section class="kartu rinci-program"><div class="rinci-grid">' +
    b('briefcase', 'Nama program', esc(p.nama)) + b('layers', 'Kejuruan', esc(p.kejuruan)) +
    b('calendar-days', 'Dimulai', fTgl(p.mulai)) + b('calendar-check', 'Selesai', fTgl(p.selesai)) +
    b('clock', 'Jam pelatihan', p.jp ? esc(p.jp) + ' JP' + (p.jumlah_hari ? ' · ' + esc(p.jumlah_hari) + ' hari' : '') : '') +
    b('award', 'Uji kompetensi', p.uji_kompetensi === 'Ya' ? 'Ya' : 'Tidak') +
    (p.uji_kompetensi === 'Ya' ? b('badge-check', 'Skema kompetensi', esc(p.skema || 'Belum ditentukan')) : '') +
    b('user-round-check', 'Instruktur', esc(p.instruktur || 'Akan diumumkan')) + b('map-pin', 'Lokasi pelatihan', esc(p.lokasi || 'Akan diumumkan')) +
    '</div></section>';
}
/** Isian formulir pendaftaran instruktur/asesor (dipakai formulir publik & Studio) */
function specDaftarInstruktur(L) {
  var specIns = [
    { k: 'nik', label: 'NIK', tipe: 'nik', wajib: true }, { k: 'nama', label: 'Nama lengkap', wajib: true }, { k: 'tempat_lahir', label: 'Tempat lahir', wajib: true }, { k: 'tanggal_lahir', label: 'Tanggal lahir', tipe: 'tanggal', umur: true, wajib: true },
    { k: 'jenis_kelamin', label: 'Jenis kelamin', tipe: 'segmen', opsi: ['Laki-laki', 'Perempuan'], wajib: true }, { k: 'pendidikan', label: 'Pendidikan terakhir', tipe: 'pilih', opsi: L.master.pendidikan, wajib: true },
    { k: 'npwp', label: 'NPWP', ph: '15–16 digit' }, { k: 'bpjs', label: 'Punya BPJS Ketenagakerjaan?', tipe: 'yatidak' }
  ];
  var specIns2 = [{ k: 'alamat', label: 'Alamat', tipe: 'area', baris: 2, wajib: true, lebar: 'penuh', kapital: true }, { k: 'provinsi', label: 'Provinsi', tipe: 'provinsi', anak: 'kab_kota', wajib: true }, { k: 'kab_kota', label: 'Kabupaten/Kota', tipe: 'kabkota', wajib: true },
    { k: 'no_hp', label: 'No. HP / WhatsApp', tipe: 'hp', wajib: true }, { k: 'email', label: 'Email', tipe: 'email', wajib: true }, { k: 'bidang', label: 'Bidang pelatihan yang dikuasai', wajib: true, ph: 'Pisahkan dengan koma', lebar: 'penuh' },
    { k: 'judul_profesi', label: 'Judul profesi' }, { k: 'tentang_saya', label: 'Tentang saya', tipe: 'area', maks: 600, lebar: 'penuh' }];
  return { biodata: specIns, kontak: specIns2 };
}
function formulirPublik(ctx, L, token) {
  var ins = L.jenis === 'Instruktur' || L.jenis === 'Asesor', kunciDraf = 'draf_' + token, draf = {};   // v1.4.5: Asesor memakai formulir instruktur
  try { draf = JSON.parse(localStorage.getItem(kunciDraf) || '{}'); } catch (e) { }
  var sp = specSiswa(L.master, L.opsional);
  var langkah = ins ? ['Biodata', 'Kontak & Keahlian', 'Pendidikan & Pengalaman', 'Dokumen', 'Persetujuan'] : LANGKAH_DAFTAR;   // v1.4.5: + riwayat pendidikan & pengalaman kerja untuk CV
  var specTenaga = specDaftarInstruktur(L), specIns = specTenaga.biodata, specIns2 = specTenaga.kontak;
  /* v1.6.0: susunan formulir dari Studio (tanpa Studio = susunan bawaan) */
  var FS = L.form || {}, atur = FS.atur || {}, baru = StudioUi.terapkan(ins ? { biodata: specIns, kontak: specIns2 } : sp, atur, FS.tambahan);
  if (ins) { specIns = baru.biodata; specIns2 = baru.kontak; } else sp = baru;
  langkah = langkah.map(function (n, i) { return (atur.langkah && atur.langkah[i]) || n; });
  var U = function (k, judul, isi) { var u = StudioUi.ulang(atur, k); return u.sembunyi ? '' : '<h4 class="mt24 mb8">' + (u.judul ? esc(u.judul) : judul) + '</h4>' + isi; }, wajibKontak = !StudioUi.ulang(atur, 'kontak_darurat').sembunyi;
  var dokumen = ins ? ['KTP', 'NPWP', 'Ijazah', 'Pas foto', 'Sertifikat', 'CV'] : (L.dokumen ? L.dokumen.map(function (x) { return x.jenis; }) : L.master.jenis_dokumen);
  var wajibDok = ins ? ['KTP', 'Pas foto'] : L.dokumen_wajib;
  var isiLangkah = function (i) {
    if (ins) return [F.render(specIns, draf), F.render(specIns2, draf), riwayatInsHtml(draf, L.master, atur), dokumenHtml(), persetujuanHtml()][i];
    return [(L.ocr ? kotakOcrKtp() : '') + F.render(sp.biodata, draf), F.render(sp.alamat, draf) + U('kontak_darurat', 'Kontak darurat', ulangHtml('kontak_darurat', draf.kontak_darurat || [{}], L.master)),
      F.render(sp.pendidikan, draf) + U('riwayat_kerja', 'Riwayat kerja <span class="redup kecil">(boleh dikosongkan bila belum pernah bekerja)</span>', ulangHtml('riwayat_kerja', draf.riwayat_kerja || [], L.master)),
      F.render(sp.cv, draf) + U('cv', 'Riwayat pendidikan & profil CV', ulangHtml('cv', draf.cv || [], L.master)), dokumenHtml(), persetujuanHtml()][i];
  };
  function dokumenHtml() {
    return '<div class="pita-info mb16">' + ik('info') + '<span>Foto dikompres otomatis di ponsel sebelum dikirim. KTP berupa foto, pas foto JPG/PNG rasio 3:4, dokumen lain boleh PDF.</span></div><div class="grid g2" style="gap:12px">' +
      dokumen.map(function (j) { var w = wajibDok.indexOf(j) > -1; return kotakUnggah('dok-' + j, /pas foto/i.test(j) ? 'Pas foto CV' : 'Dokumen', /pas foto|ktp/i.test(j) ? 'image/*' : 'image/*,application/pdf', j, w); }).join('') + '</div>';
  }
  function persetujuanHtml() {
    return '<div class="kartu tipis" style="background:var(--c-halus);box-shadow:none"><h4 class="mb8">Persetujuan penggunaan data</h4><p class="kecil">' + (atur.persetujuan ? esc(atur.persetujuan.replace(/\{perusahaan\}/g, L.perusahaan)).replace(/\n/g, '<br>') + '</p>' : 'Saya menyetujui ' + esc(L.perusahaan) + ' mengumpulkan dan memakai data pribadi saya (termasuk NIK, foto, dokumen, dan data kesehatan bila ada) untuk keperluan pendaftaran, pelaksanaan pelatihan, pelaporan kepada pemilik program, serta penempatan kerja, sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Saya bisa meminta koreksi atau penghapusan data melalui admin.</p>') +
      '<label class="cek mt8"><input type="checkbox" id="setuju-data"> <b>Saya menyetujui penggunaan data di atas</b></label><label class="cek mt8"><input type="checkbox" id="setuju-wa" checked> Saya bersedia menerima informasi lewat WhatsApp dan email (bisa berhenti kapan saja dengan membalas STOP)</label></div>' +
      (L.izinkan_akun ? '<div class="kartu tipis mt16" style="box-shadow:none;border:1px solid var(--c-garis)"><label class="cek"><input type="checkbox" id="buat-akun"> <b>Buat akun untuk memantau pendaftaran saya</b></label><div id="akun-otp" class="sembunyi mt16"><p class="kecil redup">Kode verifikasi akan dikirim ke email Anda.</p><div class="baris"><button type="button" class="btn btn-garis kecil" id="kirim-otp">Kirim Kode OTP</button><input class="inp kecil" id="kode-otp" inputmode="numeric" maxlength="6" placeholder="6 digit kode" style="max-width:160px"></div></div></div>' : '');
  }
  var st = ctx.st; st.l = st.l || 0; var berkas = {};
  ctx.el.innerHTML = '<div class="publik">' + kepalaPublik(L) + (ins ? '' : rincianProgram(L)) + (atur.pengantar ? '<div class="pita-info mb16 studio-catatan">' + ik('info') + '<span>' + esc(atur.pengantar).replace(/\n/g, '<br>') + '</span></div>' : '') + (typeof bantuanPublik === 'function' ? bantuanPublik(L, ins) : '') + '<div class="langkah" id="lk"></div><div class="kartu" id="lk-isi"></div><div class="tengah mt16 redup kecil">Butuh bantuan? ' + (L.wa_admin ? '<a target="_blank" rel="noopener" href="' + waLink(L.wa_admin, 'Halo admin, saya butuh bantuan mengisi pendaftaran ' + L.judul) + '">Hubungi admin lewat WhatsApp</a>' : 'Hubungi admin.') + '</div></div>' +
    '<div class="bilah-bawah"><div><button class="btn btn-garis" id="lk-kembali">' + ik('arrow-left') + ' Kembali</button><button class="btn btn-hantu" id="lk-draf">Simpan Draf</button><span class="tumbuh"></span><button class="btn btn-emas" id="lk-lanjut">Lanjut ' + ik('arrow-right') + '</button></div></div>';
  var simpanLangkah = function () {
    var isi = $('#lk-isi', ctx.el), spec = ins ? [specIns, specIns2, [], [], []][st.l] : [sp.biodata, sp.alamat, sp.pendidikan, sp.cv, [], []][st.l];
    Object.assign(draf, F.baca(isi, spec));
    ['riwayat_kerja', 'kontak_darurat', 'cv'].forEach(function (j) { if ($('[data-ulang="' + j + '"]', isi)) draf[j] = bacaUlang(isi, j); });
    $$('[data-unggah]', isi).forEach(function (k) { if (k._data) berkas[k.getAttribute('data-unggah')] = k._data; });
    return spec;
  };
  var gambar = function () {
    $('#lk', ctx.el).innerHTML = langkah.map(function (n, i) { return '<div class="' + (i < st.l ? 'selesai' : i === st.l ? 'kini' : '') + '"><i>' + (i < st.l ? ik('check', 's16') : i + 1) + '</i>' + esc(n) + '</div>'; }).join('');
    var isi = $('#lk-isi', ctx.el); isi.innerHTML = '<h3 class="mb16">' + esc(langkah[st.l]) + '</h3>' + (atur.catatan && atur.catatan[st.l] ? '<p class="redup kecil mb16 studio-catatan">' + esc(atur.catatan[st.l]).replace(/\n/g, '<br>') + '</p>' : '') + isiLangkah(st.l);
    var spec = ins ? [specIns, specIns2, [], [], []][st.l] : [sp.biodata, sp.alamat, sp.pendidikan, sp.cv, [], []][st.l];
    F.ikat(isi, spec, draf); ikatUlang(isi, L.master); pasangUnggah(isi);
    if (!ins && L.ocr && st.l === 0) pasangOcrKtp(isi, function (g) { return T('publik.ocrKtp', { token: token, gambar: g }, { batasMs: 90000 }); }, function (nilai, foto) {   // v1.2.0: baca KTP otomatis
      simpanLangkah(); Object.assign(draf, nilai); if (dokumen.indexOf('KTP') > -1) berkas['dok-KTP'] = foto; st.ocrKunci = Object.keys(nilai); gambar();
    }, L.master);
    if (st.ocrKunci) tandaiDiisiAi(isi, st.ocrKunci);
    $$('[data-unggah]', isi).forEach(function (k) { var d = berkas[k.getAttribute('data-unggah')]; if (d) { k._data = d; k.classList.add('terisi'); k.classList.remove('wajib-kosong'); $('.pratinjau', k).innerHTML = /^data:image/.test(d) ? '<img class="pratinjau" alt="" src="' + d + '">' : ik('file-check'); } });
    var ba = $('#buat-akun', isi); if (ba) ba.onchange = function () { $('#akun-otp', isi).classList.toggle('sembunyi', !ba.checked); };
    var ko = $('#kirim-otp', isi); if (ko) ko.onclick = function () { sibuk(ko, function () { return T('publik.otpKirim', { token: token, email: draf.email, nama: draf.nama }).then(function () { Toast.sukses('Kode dikirim ke ' + draf.email); }, tampilGalat); }); };
    $('#lk-kembali', ctx.el).style.visibility = st.l ? 'visible' : 'hidden';
    $('#lk-lanjut', ctx.el).innerHTML = st.l === langkah.length - 1 ? ik('send') + ' ' + esc(atur.tombol || 'Kirim Pendaftaran') : 'Lanjut ' + ik('arrow-right');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  $('#lk-kembali', ctx.el).onclick = function () { simpanLangkah(); st.l = Math.max(0, st.l - 1); gambar(); };
  $('#lk-draf', ctx.el).onclick = function () { simpanLangkah(); try { localStorage.setItem(kunciDraf, JSON.stringify(draf)); Toast.sukses('Draf tersimpan di perangkat ini (tanpa berkas).'); } catch (e) { Toast.galat('Draf gagal disimpan.'); } };
  $('#lk-lanjut', ctx.el).onclick = function () {
    var isi = $('#lk-isi', ctx.el), spec = simpanLangkah();
    if (spec.length && !F.cekWajib(isi, spec)) return;
    if (!CvForm.lengkap(isi)) return;   // v1.7.0
    if ((ins && st.l === 3) || (!ins && st.l === 4)) { var kurang = wajibDok.filter(function (j) { return !berkas['dok-' + j]; }); if (kurang.length) { Toast.galat('Unggah dokumen wajib: ' + kurang.join(', ')); return; } }
    if (!ins && wajibKontak && st.l === 1 && !(draf.kontak_darurat || []).length) { Toast.galat('Isi minimal satu kontak darurat.'); return; }
    if (st.l < langkah.length - 1) { st.l++; gambar(); return; }
    if (!$('#setuju-data', isi).checked) { Toast.galat('Centang persetujuan penggunaan data sebelum mengirim.'); return; }
    var data = Object.assign({}, draf, { persetujuan: true, setuju_wa: $('#setuju-wa', isi).checked ? 'Ya' : 'Tidak' });
    data.dokumen = dokumen.filter(function (j) { return berkas['dok-' + j] && !/pas foto/i.test(j); }).map(function (j) { return { jenis: j, data: berkas['dok-' + j] }; });
    var pf = dokumen.filter(function (j) { return /pas foto/i.test(j); })[0]; if (pf && berkas['dok-' + pf]) data.foto = berkas['dok-' + pf];
    StudioUi.pisahTambahan(data);
    if (ins) data.bidang = String(data.bidang || '').split(',').map(function (x) { return x.trim(); }).filter(String);
    var ba = $('#buat-akun', isi); if (ba && ba.checked) { data.buat_akun = true; data.kode_otp = $('#kode-otp', isi).value.trim(); }
    st.idem = st.idem || uidKlien();
    sibuk(this, function () {
      return T('publik.daftar', { token: token, data: data, idem: st.idem }, { batasMs: 120000 }).then(function (h) {
        try { localStorage.removeItem(kunciDraf); } catch (e) { }
        var noRef = st.idem; delete HST[location.hash]; Object.keys(st).forEach(function (k) { delete st[k]; }); st.l = 0;   // v1.5.0: pendaftar berikutnya di perangkat yang sama mulai dari awal dengan nomor referensi baru
        $('.bilah-bawah').remove();
        $('#lk-isi', ctx.el).innerHTML = '<div class="kosong"><div class="ilust" style="background:var(--t-hijau);color:var(--c-hijau)">' + ik('circle-check', 's48') + '</div><h3>' + (h.status === 'ditinjau' ? 'Data sedang diperiksa' : 'Pendaftaran berhasil') + '</h3><p>' + esc(h.pesan) + '</p>' + (atur.sukses && h.status !== 'ditinjau' ? '<p>' + esc(atur.sukses).replace(/\n/g, '<br>') + '</p>' : '') + (h.akun ? '<div class="pita-info" style="text-align:left;max-width:480px;margin:16px auto">' + ik('user-round') + '<span>' + esc(h.akun) + '</span></div>' : '') + '<p class="kecil redup">Nomor referensi: ' + esc(noRef.toUpperCase()) + '</p></div>';
        $('#lk', ctx.el).innerHTML = langkah.map(function (n) { return '<div class="selesai"><i>' + ik('check', 's16') + '</i>' + esc(n) + '</div>'; }).join('');
      }, function (er) { if (er.fields) {
        /* v1.5.0: buka langkah tempat isian yang salah berada */
        var urut = ins ? [specIns, specIns2] : [sp.biodata, sp.alamat, sp.pendidikan, sp.cv], kunciG = Object.keys(er.fields), langkahGalat = -1;
        urut.forEach(function (spx, i) { if (langkahGalat < 0 && kunciG.some(function (k) { return spx.some(function (s) { return s.k === k; }) || (!ins && ((i === 1 && /^kontak_darurat/.test(k)) || (i === 2 && /^riwayat_kerja/.test(k)))); })) langkahGalat = i; });
        st.l = langkahGalat < 0 ? st.l : langkahGalat; gambar(); F.galat($('#lk-isi', ctx.el), er); } else tampilGalat(er); });
    });
  };
  gambar();
}

/* ================= VERIFIKASI QR (publik) ================= */
Router.daftar('verifikasi', {
  publik: true, tata: 'kosong', judul: 'Verifikasi keaslian',
  render: function (ctx) {
    var kode = ctx.args.join('/');
    return Q('publik.verifikasi', { kode: kode }, { ttl: 0 }).then(function (v) {
      var baris = function (l, n) { return n ? '<div class="baris antara" style="padding:10px 0;border-bottom:1px dashed var(--c-garis)"><span class="redup">' + l + '</span><b class="kanan">' + esc(n) + '</b></div>' : ''; };
      ctx.el.innerHTML = '<div class="login-hal"><div class="kartu" style="max-width:480px;width:100%;position:relative;z-index:1"><div class="tengah"><div class="ilust" style="width:84px;height:84px;margin:0 auto 12px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:' + (v.valid ? 'var(--t-hijau);color:var(--c-hijau)' : 'var(--t-merah);color:var(--c-merah)') + '">' + ik(v.valid ? 'badge-check' : 'shield-x', 's48') + '</div>' +
        '<h2>' + (v.valid ? esc(v.jenis) + ' asli' : v.batal ? esc(v.jenis) + ' dibatalkan' : 'Tidak terverifikasi') + '</h2><p class="redup">' + (v.valid ? 'Data ini tercatat di sistem ' + esc(v.penerbit) + '.' : v.batal ? 'Nomor <b>' + esc(v.nomor) + '</b> pernah diterbitkan ' + esc(v.penerbit) + ', tetapi sudah dibatalkan pada ' + fTgl(v.tanggal_batal) + ' dan tidak berlaku lagi.' : 'Kode tidak cocok dengan data mana pun. Dokumen mungkin dipalsukan atau salah ketik.') + '</p></div>' +
        (v.valid ? '<div class="mt16">' + baris('Nomor', v.nomor) + baris('Nama', v.nama) + baris('Program', v.program) + baris('Jam Pelatihan', v.jp ? v.jp + ' JP' : '') + baris('Invoice', v.invoice) + baris('Pembayaran ke-', v.pembayaran_ke) + baris('Jumlah', v.jumlah) + baris('Tanggal', v.tanggal ? fTgl(v.tanggal) : '') + '</div>' : '') + '</div></div>';
    });
  }
});
Router.daftar('404', { publik: true, judul: 'Halaman tidak ditemukan', render: function (ctx) { ctx.el.innerHTML = '<div class="kartu">' + kosong('compass', 'Halaman tidak ditemukan', 'Alamat yang dibuka tidak ada.', '<a class="btn btn-emas" href="#/">Ke halaman utama</a>') + '</div>'; } });
