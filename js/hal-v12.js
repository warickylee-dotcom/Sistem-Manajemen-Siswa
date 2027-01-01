/* =========================================================
   hal-v12.js — v1.2.0
   Dashboard yang bisa diatur (kartu & grafik bisa diklik sampai rincian), tanda tangan sendiri (Akun saya),
   Pustaka Logo & Kop Surat (Master Data), Penyedia AI & baca KTP, Psikotes, Template Dokumen, Printer Struk.
   ========================================================= */
'use strict';
WARNA_STATUS.Kedaluwarsa = 'abu'; WARNA_STATUS['Waktu habis'] = 'abu';

/* ================= DASHBOARD v2 ================= */
var BLN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function filterDash(f) { var o = {}; if (f && f.tahun) o.tahun = f.tahun; if (f && f.kejuruan) o.kejuruan = f.kejuruan; return o; }
function spanWidget(jenis, uk) { uk = Math.max(1, Math.min(3, Number(uk) || 1)); return jenis === 'kartu' ? ['', 'w-3', 'w-4', 'w-6'][uk] : ['', 'w-4', 'w-8', 'w-12'][uk]; }
function grafikWidgetHtml(info, isi) {
  var data = isi && isi.data, opsi = { klik: !!info.rinci, label: info.label };
  if (info.jenis === 'garis') return grafikGaris((data || []).map(function (x) { return { label: x.label, pendek: BLN_PENDEK[+String(x.label).slice(5, 7) - 1] || x.label, nilai: x.nilai }; }), opsi);
  if (info.jenis === 'donat') return grafikDonat(data || {}, opsi);
  return grafikBatang(data || {}, Object.assign(opsi, { urutLabel: info.id === 'g_umur', maks: 8 }));
}
function htmlWidget(info, uk, isi, ubah) {
  var alat = ubah ? '<div class="dw-alat" role="toolbar" aria-label="Atur ' + esc(info.label) + '"><span class="dw-pegang" title="Seret untuk memindah">' + ik('grip-vertical', 's14') + '</span>' +
    '<button type="button" data-geser="-1" title="Geser ke kiri" aria-label="Geser ke kiri">' + ik('chevron-left', 's14') + '</button><button type="button" data-geser="1" title="Geser ke kanan" aria-label="Geser ke kanan">' + ik('chevron-right', 's14') + '</button>' +
    [1, 2, 3].map(function (n) { return '<button type="button" data-uk="' + n + '" class="' + (n === uk ? 'aktif' : '') + '" title="Ukuran ' + ['kecil', 'sedang', 'besar'][n - 1] + '">' + 'SML'[n - 1] + '</button>'; }).join('') +
    '<button type="button" data-sembunyi title="Sembunyikan" aria-label="Sembunyikan">' + ik('x', 's14') + '</button></div>' : '';
  var atr = ' data-w="' + info.id + '"' + (ubah ? ' draggable="true"' : '');
  if (info.jenis === 'kartu') {
    if (!isi) return '<section class="kartu dw dw-kartu ' + spanWidget('kartu', uk) + '"' + atr + '>' + alat + '<div class="sk" style="height:84px;border-radius:12px"></div></section>';
    return '<section class="kartu dw dw-kartu ' + spanWidget('kartu', uk) + '"' + atr + '>' + alat + '<button type="button" class="stat dw-stat" data-buka="' + info.id + '"><div class="lbl">' + esc(info.label) + '</div><div class="nilai">' + fAngka(isi.nilai) + '</div>' + trenHtml(isi.tren, isi.ket) +
      '<span class="dw-lihat">' + (info.rinci ? 'Lihat rincian' : info.link ? 'Buka halaman' : '') + (info.rinci || info.link ? ' ' + ik('arrow-right', 's14') : '') + '</span></button></section>';
  }
  return '<section class="kartu dw dw-grafik ' + spanWidget(info.jenis, uk) + '"' + atr + '>' + alat + '<div class="kartu-judul"><h3>' + esc(info.label) + '</h3>' + (info.rinci ? '<button type="button" class="tautan-kecil" data-buka="' + info.id + '">Rincian ' + ik('arrow-right', 's14') + '</button>' : '') + '</div>' +
    (isi ? grafikWidgetHtml(info, isi) : '<div class="sk" style="height:160px;border-radius:12px"></div>') + (info.rinci ? '<p class="redup kecil mt8" style="margin-bottom:0">Klik bagian grafik untuk melihat daftar orangnya.</p>' : '') + '</section>';
}
/** Rincian di balik kartu / potongan grafik — tabel, cari, unduh Excel, buka halaman */
function bukaRinciDash(id, seg, filter) {
  var m = Modal.buka({ judul: 'Memuat rincian…', lebar: 'sangat-lebar', isi: '<div class="sk" style="height:44px;border-radius:22px"></div><div class="sk mt16" style="height:260px;border-radius:16px"></div>', kaki: false, tanpaFokus: true });
  Q('dash.rinci', Object.assign({ id: id }, seg === undefined || seg === null ? {} : { seg: seg }, filterDash(filter)), { ttl: 30000 }).then(function (d) {
    if (m.tertutup) return;
    $('.modal-kepala h3', m.el).textContent = d.judul + ' · ' + fAngka(d.total);
    var st = { hal: 1, q: '' }, semua = d.baris.map(function (b, i) { var o = { id: b.id || ('r' + i), _id: b.id, _tipe: b.tipe }; d.kolom.forEach(function (k, j) { o['k' + j] = b.v[j]; }); return o; });
    var kolom = d.kolom.map(function (k, j) {
      return { label: k, render: function (r) {
        var v = r['k' + j]; if (j !== 0 || !r._id) return esc(v === '' || v == null ? '–' : v);
        if (r._tipe === 'Siswa' || r._tipe === 'Instruktur') return namaKlik(v, r._id, r._tipe);
        if (r._tipe === 'Program') return '<a href="#/program/' + esc(r._id) + '">' + esc(v) + '</a>';
        return esc(v);
      } };
    });
    m.el.querySelector('.modal-isi').innerHTML = '<div class="baris antara mb16" style="flex-wrap:wrap;gap:8px"><input class="inp" id="rd-cari" placeholder="Cari di rincian ini…" style="max-width:320px">' +
      '<div class="baris" style="gap:8px">' + (d.total ? '<button class="btn btn-garis kecil" id="rd-xlsx">' + ik('file-spreadsheet') + ' Unduh Excel</button>' : '') + (d.link ? '<a class="btn btn-garis kecil" href="#/' + esc(d.link) + '">' + ik('external-link') + ' Buka halaman</a>' : '') + '</div></div>' +
      (d.total > d.baris.length ? '<div class="pita-info kecil mb16">' + ik('info', 's16') + '<span>Menampilkan ' + fAngka(d.baris.length) + ' baris pertama dari ' + fAngka(d.total) + '. Gunakan halaman terkait untuk daftar lengkap.</span></div>' : '') + '<div id="rd-tbl"></div>';
    var gambar = function () {
      var q = st.q.toLowerCase(), baris = q ? semua.filter(function (r) { return d.kolom.some(function (k, j) { return String(r['k' + j] || '').toLowerCase().indexOf(q) > -1; }); }) : semua;
      $('#rd-tbl', m.el).innerHTML = tabel({ baris: baris, kolom: kolom, hal: st.hal, per: 15, satuan: 'baris', kosong: kosong('inbox', 'Tidak ada data', q ? 'Coba kata lain.' : 'Belum ada data untuk bagian ini.') });
    };
    ikatTabel($('#rd-tbl', m.el), st, { gambar: gambar });
    $('#rd-cari', m.el).oninput = debounce(function () { st.q = this.value.trim(); st.hal = 1; gambar(); }, 200);
    var bx = $('#rd-xlsx', m.el); if (bx) bx.onclick = function () { Xlsx.unduh('Rincian ' + d.judul, d.judul, d.kolom, d.baris.map(function (b) { return b.v; })); };
    gambar();
  }, function (er) { if (!m.tertutup) m.el.querySelector('.modal-isi').innerHTML = kosong('lock', 'Rincian tidak bisa dibuka', esc(er.message)); });
}
var DASH_V11 = Hal.dashboard;   // dipakai bila backend belum versi 1.2 (data dashboard bentuk lama)
Router.daftar('dashboard', {
  judul: 'Dashboard Admin', sub: 'Utama / Ringkasan Operasional', izin: 'dashboard.lihat', kerangka: 'dashboard',
  muat: function () { return [['dash.data', filterDash((HST['#/dashboard'] || {}).filter)]]; },
  render: function (ctx) {
    var st = ctx.st; st.filter = st.filter || {};
    return Q('dash.data', filterDash(st.filter)).then(function (d) {
      if (!d || !d.katalog || !d.tata) return DASH_V11 && DASH_V11.render ? DASH_V11.render.call(DASH_V11, ctx) : (ctx.el.innerHTML = kosong('cloud-off', 'Dashboard belum siap', 'Backend Apps Script belum diperbarui ke versi 1.2.'));
      if (ctx.basi()) return;
      var me = Sesi.boot.me, n = App.sekarang(), masuk = me.loginPada ? new Date(me.loginPada) : null;
      var aksi = [['user-plus', 'navy', 'Tambah ' + istilah('SISWA'), 'Input Baru', '#/siswa-form', 'btn-navy', 'siswa.tambah'], ['link', 'emas', 'Buat Link Pendaftaran', 'Bagikan Link', '#/link?baru=1', 'btn-emas', 'link.kelola'],
        ['folder-down', 'hijau', 'Paket Berkas', 'Susun PDF', '#/program', 'btn-garis', 'cetak.lihat'], ['send', 'slate', 'Kirim Blast', 'WA & Email', '#/blast', 'btn-garis', 'blast.kirim']].filter(function (a) { return Sesi.boleh(a[6]); });
      var pendaftar = (d.grafik.pendaftar || []).map(function (x) { return x.nilai; });
      var pg = (d.pengumuman && d.pengumuman.length ? d.pengumuman : [{ judul: 'Selamat bekerja', isi: 'Tambahkan pengumuman untuk tim di Pengaturan → Identitas.' }]);
      var katalog = {}; d.katalog.forEach(function (w) { katalog[w.id] = w; });
      if (!st.ubah) st.tata = d.tata.map(function (x) { return [x[0], x[1]]; });
      var filterAktif = !!(st.filter.tahun || st.filter.kejuruan);
      ctx.el.innerHTML =
        '<div class="grid tata-dash" style="grid-template-columns:minmax(0,1fr) 300px;align-items:start"><div class="kolom jarak-24">' +
        (typeof heroDashboard === 'function' ? heroDashboard(d) : '<section class="hero"><div class="tumbuh" style="z-index:1"><h1>Selamat datang kembali, ' + esc(String(me.nama).split(' ')[0]) + '!</h1><p>Pantau pelatihan, peserta, dan penempatan hari ini.</p>' + (Sesi.boleh('program.kelola') ? '<a class="btn btn-putih" href="#/program?baru=1">Tambah ' + esc(istilah('PROGRAM')) + ' ' + ik('arrow-right', 's16') + '</a>' : '') + '</div>' +
          '<div class="kaca-kolom"><div class="kaca"><b id="jam-hero">' + n.jam + ' ' + n.zona + '</b><small>' + fTgl(n.ymd, 'hari') + (masuk ? ' · Masuk ' + ('0' + masuk.getHours()).slice(-2) + '.' + ('0' + masuk.getMinutes()).slice(-2) : '') + '</small></div>' +
          '<div class="kaca baris antara"><div><div class="sub">' + esc(istilah('PROGRAM')) + ' berjalan</div><b>' + d.berjalan + '</b></div>' + sparkline(pendaftar) + '</div></div>' +
          '<div class="ilustrasi"><img alt="" src="assets/dashboard.webp"></div></section>') +
        (aksi.length ? '<div class="grid g4 aksi-grid" style="gap:16px">' + aksi.map(function (a) { return '<a class="kartu tipis aksi-cepat klik" href="' + a[4] + '" style="text-decoration:none;color:inherit"><span class="ubin-ikon ' + a[1] + '">' + ik(a[0]) + '</span><h4>' + esc(a[2]) + '</h4><span class="btn ' + a[5] + ' blok">' + esc(a[3]) + '</span></a>'; }).join('') + '</div>' : '') +
        '<div class="kartu tipis dash-filter"><div class="baris" style="gap:8px;flex-wrap:wrap">' + ik('filter', 's16') +
          '<select class="inp kecil" id="df-tahun" aria-label="Tahun"><option value="">Semua tahun</option>' + d.filter.tahun.map(function (t) { return '<option' + (t === st.filter.tahun ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
          '<select class="inp kecil" id="df-kej" aria-label="Kejuruan"><option value="">Semua kejuruan</option>' + d.filter.kejuruan.map(function (k) { return '<option' + (k === st.filter.kejuruan ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select>' +
          (filterAktif ? '<button class="btn btn-hantu kecil" id="df-reset">' + ik('x', 's14') + ' Hapus filter</button>' : '') + '</div>' +
          '<div class="baris" style="gap:8px"><button class="btn btn-garis kecil" id="segar-dash">' + ik('refresh-cw', 's14') + ' Segarkan</button><button class="btn ' + (st.ubah ? 'btn-emas' : 'btn-garis') + ' kecil" id="atur-dash" aria-pressed="' + !!st.ubah + '">' + ik(st.ubah ? 'check' : 'layout-dashboard', 's14') + (st.ubah ? ' Selesai' : ' Atur dashboard') + '</button></div></div>' +
        '<div id="dash-atur"></div><div class="dash-grid" id="dash-grid"></div>' +
        '</div><div class="kolom jarak-24">' +
        '<section class="kartu"><div class="kartu-judul"><h3>Pemberitahuan</h3></div>' + (d.notif.length ? d.notif.map(function (x) { var w = { merah: 'merah', kuning: 'kuning', abu: 'slate' }[x.warna]; return '<a class="notif-baris" href="#/' + x.link + '" style="text-decoration:none;color:inherit"><span class="ubin-ikon ' + w + '">' + ik(x.ikon, 's16') + '</span><b>' + esc(x.label) + '</b><span class="pl ' + (x.warna === 'abu' ? 'abu' : x.warna) + '">' + x.jumlah + '</span></a>'; }).join('') : '<p class="redup kecil">' + ik('circle-check', 's16') + ' Tidak ada yang perlu ditindaklanjuti.</p>') + '</section>' +
        '<section class="kartu"><div class="kartu-judul"><h3>' + esc(istilah('PROGRAM')) + ' Mendatang</h3><a class="tautan-kecil" href="#/program">Lihat semua</a></div>' + (d.mendatang.length ? d.mendatang.map(function (p) { var t = keTgl(p.mulai); return '<a class="jadwal-baris" href="#/program/' + p.id + '" style="text-decoration:none;color:inherit"><div class="blok-tgl"><b>' + t.getDate() + '</b><small>' + BULAN[t.getMonth()].slice(0, 3).toUpperCase() + '</small></div><div class="tumbuh potong"><b class="potong" style="display:block;font-size:13.5px">' + esc(p.nama) + '</b><span class="redup kecil">' + p.peserta + ' peserta · ' + esc(p.lokasi || '') + '</span></div>' + pill(p.status === 'Pendaftaran dibuka' ? 'Dibuka' : p.status) + '</a>'; }).join('') : '<p class="redup kecil">Belum ada program mendatang.</p>') + '</section>' +
        '<section class="kartu"><div class="kartu-judul"><h3>Pengumuman</h3></div><div id="pg-isi"></div><div class="titik-geser" id="pg-titik">' + pg.map(function (x, i) { return '<i data-i="' + i + '" class="' + (i ? '' : 'aktif') + '"></i>'; }).join('') + '</div></section>' +
        '</div></div>';
      if (typeof pasangHero === 'function') pasangHero(ctx, d);   // v1.4.1
      var grid = $('#dash-grid', ctx.el), panel = $('#dash-atur', ctx.el);
      var gambarGrid = function () {
        grid.classList.toggle('dash-ubah', !!st.ubah);
        grid.innerHTML = st.tata.filter(function (x) { return katalog[x[0]]; }).map(function (x) { return htmlWidget(katalog[x[0]], x[1], d.widget[x[0]], st.ubah); }).join('') ||
          '<div class="kartu w-12">' + kosong('layout-dashboard', 'Dashboard kosong', 'Tekan Atur dashboard lalu tambahkan kartu atau grafik.') + '</div>';
        if (!st.ubah) { panel.innerHTML = ''; return; }
        var ada = {}; st.tata.forEach(function (x) { ada[x[0]] = 1; });
        var sisa = d.katalog.filter(function (w) { return !ada[w.id]; });
        panel.innerHTML = '<div class="kartu tipis dash-panel"><div class="baris antara" style="flex-wrap:wrap;gap:8px"><div><b>Atur dashboard</b><div class="redup kecil">Seret kotak atau pakai ◀ ▶ untuk memindah, S/M/L untuk ukuran, ✕ untuk menyembunyikan. Tersimpan otomatis untuk akun Anda.</div></div>' +
          '<div class="baris" style="gap:8px;flex-wrap:wrap"><button class="btn btn-hantu kecil" id="da-bawaan">' + ik('rotate-ccw', 's14') + ' Kembalikan bawaan</button>' + (d.bisaBawaan ? '<button class="btn btn-garis kecil" id="da-semua">' + ik('users', 's14') + ' Jadikan bawaan semua pengguna</button>' : '') + '</div></div>' +
          (sisa.length ? '<div class="mt16"><div class="redup kecil mb8">Tambahkan:</div><div class="baris bungkus" style="gap:6px">' + sisa.map(function (w) { return '<button class="chip-tambah" data-tambah-w="' + w.id + '">' + ik(w.jenis === 'kartu' ? 'square' : w.jenis === 'garis' ? 'chart-line' : w.jenis === 'donat' ? 'chart-pie' : 'chart-bar', 's14') + ' ' + esc(w.label) + '</button>'; }).join('') + '</div></div>' : '') + '</div>';
      };
      var simpan = debounce(function () {
        T('dash.tata', { tata: st.tata }, { diam: true }).then(function () {
          if (st.tata.some(function (x) { return !d.widget[x[0]]; })) Q('dash.data', filterDash(st.filter), { paksa: true }).then(function (d2) { if (ctx.basi()) return; d.widget = d2.widget; gambarGrid(); });
        }, tampilGalat);
      }, 700);
      var ubahTata = function (fn) { fn(); gambarGrid(); simpan(); };
      gambarGrid();
      var tampilPg = function (i) { $('#pg-isi', ctx.el).innerHTML = '<div class="pengumuman"><b>' + esc(pg[i].judul) + '</b><p class="kecil mt8" style="margin:6px 0 0">' + esc(pg[i].isi) + '</p></div>'; $$('#pg-titik i', ctx.el).forEach(function (t, j) { t.classList.toggle('aktif', i === j); }); };
      tampilPg(0); $('#pg-titik', ctx.el).onclick = function (e) { var t = e.target.closest('[data-i]'); if (t) tampilPg(+t.getAttribute('data-i')); };
      $('#segar-dash', ctx.el).onclick = function () { var b = this; sibuk(b, function () { return Q('dash.data', filterDash(st.filter), { paksa: true }).then(function () { ctx.segarkan(); }); }); };
      $('#atur-dash', ctx.el).onclick = function () { st.ubah = !st.ubah; ctx.segarkan(); };
      var gantiFilter = function () { st.filter = { tahun: $('#df-tahun', ctx.el).value, kejuruan: $('#df-kej', ctx.el).value }; ctx.segarkan(); };
      $('#df-tahun', ctx.el).onchange = gantiFilter; $('#df-kej', ctx.el).onchange = gantiFilter;
      var rs = $('#df-reset', ctx.el); if (rs) rs.onclick = function () { st.filter = {}; ctx.segarkan(); };
      ctx.el.addEventListener('click', function (e) {
        var w = e.target.closest('[data-w]'), id = w && w.getAttribute('data-w');
        if (st.ubah && w) {
          var i = st.tata.map(function (x) { return x[0]; }).indexOf(id);
          var g = e.target.closest('[data-geser]'); if (g) { var j = i + Number(g.getAttribute('data-geser')); if (j >= 0 && j < st.tata.length) ubahTata(function () { var x = st.tata.splice(i, 1)[0]; st.tata.splice(j, 0, x); }); return; }
          var u = e.target.closest('[data-uk]'); if (u) { ubahTata(function () { st.tata[i][1] = Number(u.getAttribute('data-uk')); }); return; }
          if (e.target.closest('[data-sembunyi]')) { ubahTata(function () { st.tata.splice(i, 1); }); return; }
          return;   // saat mengatur, klik isi widget tidak membuka rincian
        }
        var tw = e.target.closest('[data-tambah-w]'); if (tw) { ubahTata(function () { var k = katalog[tw.getAttribute('data-tambah-w')]; st.tata.push([k.id, k.jenis === 'kartu' ? 1 : 2]); }); return; }
        if (e.target.closest('#da-bawaan')) { konfirmasi('Kembalikan susunan bawaan?', 'Susunan dashboard akun Anda dikembalikan ke susunan bawaan perusahaan.', { ya: 'Kembalikan' }).then(function (y) { if (y) T('dash.tata', { tata: null }).then(function () { st.ubah = false; ctx.segarkan(); }, tampilGalat); }); return; }
        if (e.target.closest('#da-semua')) { konfirmasi('Jadikan bawaan semua pengguna?', 'Susunan ini dipakai semua pengguna yang belum mengatur dashboard sendiri. Susunan milik pengguna lain tidak diubah.', { ya: 'Jadikan bawaan' }).then(function (y) { if (y) T('dash.tata', { tata: st.tata, semua: true }).then(function () { Toast.sukses('Susunan bawaan semua pengguna diperbarui.'); }, tampilGalat); }); return; }
        if (!w) return;
        var info = katalog[id], sg = e.target.closest('[data-seg]');
        if (sg && info.rinci) { bukaRinciDash(id, sg.getAttribute('data-seg'), st.filter); return; }
        if (e.target.closest('[data-buka]')) { if (info.rinci) bukaRinciDash(id, null, st.filter); else if (info.link) location.hash = '#/' + info.link; }
      });
      ctx.el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-seg]')) { e.preventDefault(); e.target.click(); } });
      /* seret untuk memindah (laptop) */
      var seret = null;
      grid.addEventListener('dragstart', function (e) { var w = e.target.closest('[data-w]'); if (!w || !st.ubah) return; seret = w.getAttribute('data-w'); w.classList.add('diseret'); try { e.dataTransfer.setData('text/plain', seret); e.dataTransfer.effectAllowed = 'move'; } catch (x) { } });
      grid.addEventListener('dragover', function (e) { if (seret) e.preventDefault(); });
      grid.addEventListener('dragend', function () { seret = null; $$('.diseret', grid).forEach(function (x) { x.classList.remove('diseret'); }); });
      grid.addEventListener('drop', function (e) {
        e.preventDefault(); var t = e.target.closest('[data-w]'); if (!seret || !t) return;
        var ids = st.tata.map(function (x) { return x[0]; }), a = ids.indexOf(seret), b = ids.indexOf(t.getAttribute('data-w')); seret = null;
        if (a < 0 || b < 0 || a === b) return;
        ubahTata(function () { var x = st.tata.splice(a, 1)[0]; st.tata.splice(b, 0, x); });
      });
    });
  }
});

/* ================= AKUN SAYA: jabatan & tanda tangan sendiri ================= */
function formAkunSaya() {
  var me = Sesi.boot.me, staf = ['SIS', 'CAL'].indexOf(me.role) < 0 && !me.darurat;
  var m = Modal.buka({ judul: 'Akun saya', lebar: staf ? 'lebar' : '', isi: '<div class="baris mb16">' + avatar(me.nama, me.foto, '') + '<div><b>' + esc(me.nama) + '</b><div class="redup kecil">' + esc(me.username) + ' · ' + esc(me.roleNama) + '</div></div></div>' +
    '<div class="kolom jarak-16"><div class="isian"><label>Email</label><input class="inp" id="ak-email" type="email" value="' + esc(me.email || '') + '"><span class="bantu">Dipakai untuk kode OTP dan reset password.</span></div>' +
    '<div class="isian"><label>Foto profil</label>' + kotakUnggah('ak-foto', 'Pas foto CV', 'image/*') + '</div>' +
    (staf ? '<hr style="border:0;border-top:1px solid var(--c-garis);width:100%"><div><b>Tanda tangan saya</b><p class="redup kecil" style="margin:4px 0 0">Dipakai saat Anda memilih <b>Tanda tangan saya</b> ketika mencetak surat, invoice, atau kwitansi. Hanya Anda yang bisa memakainya, dan setiap pemakaian tercatat.</p></div>' +
      (typeof statusTtdHtml === 'function' ? statusTtdHtml(me) : '') +
      '<div class="isian"><label for="ak-jabatan">Jabatan (tertulis di bawah tanda tangan)</label><input class="inp" id="ak-jabatan" data-kapital value="' + esc(me.jabatan || '') + '" placeholder="Contoh: Kepala Bagian Pelatihan"></div>' +
      '<div class="grid g2" style="gap:12px;align-items:center">' + kotakUnggah('ak-ttd', 'Tanda tangan', 'image/png,image/jpeg', 'Unggah tanda tangan (PNG transparan)') +
      '<div class="kotak-ttd" id="ak-ttd-lihat">' + (me.id_berkas_ttd ? '<img alt="Tanda tangan saat ini" data-berkas="' + esc(me.id_berkas_ttd) + '" style="max-height:70px;max-width:100%"><button class="btn btn-hantu kecil" id="ak-ttd-hapus">' + ik('trash-2', 's14') + ' Hapus tanda tangan</button>' : '<span class="redup kecil">Belum ada tanda tangan.</span>') + '</div></div>' : '') + '</div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="ak-simpan">Simpan</button>' });
  pasangUnggah(m.el); Berkas.pasang(m.el);
  var hapusTtd = false, bh = $('#ak-ttd-hapus', m.el);
  if (bh) bh.onclick = function () { hapusTtd = true; $('#ak-ttd-lihat', m.el).innerHTML = '<span class="redup kecil">Tanda tangan akan dihapus saat disimpan.</span>'; };
  $('#ak-simpan', m.el).onclick = function () {
    var p = { email: $('#ak-email', m.el).value.trim() }, f = nilaiUnggah(m.el, 'ak-foto'); if (f) p.foto = f;
    if (staf) { p.jabatan = $('#ak-jabatan', m.el).value.trim(); var t = nilaiUnggah(m.el, 'ak-ttd'); if (t) p.ttd = t; else if (hapusTtd) p.hapus_ttd = true; }
    sibuk(this, function () { return T('akun.ubah', p).then(function (h) { m.tutup(); Toast.sukses(h && h.ttd_status === 'Menunggu' ? 'Akun diperbarui. Tanda tangan baru dikirim untuk disetujui — Anda akan mendapat notifikasi.' : 'Akun diperbarui.'); return Sesi.muatBoot().then(function () { Shell.tata = null; Router.tampilkan(); }); }, tampilGalat); });
  };
}

/* ================= PUSTAKA LOGO (Master Data) ================= */
var JENIS_LOGO = ['Perusahaan', 'Mitra', 'Pemerintah', 'Lembaga sertifikasi', 'Lainnya'];
function halPustakaLogo(isi, ctx) {
  isi.innerHTML = '<div class="sk" style="height:200px;border-radius:16px"></div>';
  Q('logo.list', {}).then(function (daftar) {
    if (ctx.basi()) return;
    isi.innerHTML = '<div class="baris antara mb16"><h3>Pustaka logo</h3><button class="btn btn-emas kecil" id="lg-tambah">' + ik('plus') + ' Tambah logo</button></div>' +
      '<p class="redup kecil mb16">Logo mitra, instansi pemerintah, atau lembaga sertifikasi yang bisa dipasang di kop surat. Atur posisinya di <b>Kop surat</b>.</p>' +
      (daftar.length ? '<div class="logo-grid">' + daftar.map(function (l) { return '<div class="logo-ubin"><div class="logo-gbr"><img alt="" data-berkas="' + esc(l.id_berkas) + '"></div><b class="potong">' + esc(l.nama) + '</b><span class="redup kecil">' + esc(l.jenis) + '</span><div class="baris" style="gap:6px"><button class="aksi-pil" data-lg-ubah="' + l.id + '">Ubah</button><button class="aksi-pil merah" data-lg-hapus="' + l.id + '">Hapus</button></div></div>'; }).join('') + '</div>'
        : kosong('image', 'Belum ada logo', 'Tambahkan logo mitra atau instansi agar bisa dipasang di kop surat.')) + '<div id="lg-set"></div>';
    Berkas.pasang(isi);
    if (typeof bagianSetLogo === 'function') bagianSetLogo($('#lg-set', isi), ctx, daftar);   // v1.3.0: set logo per program
    var form = function (v) {
      v = v || { jenis: 'Mitra' };
      var m = Modal.buka({ judul: v.id ? 'Ubah logo' : 'Tambah logo', isi: '<div class="kolom jarak-16"><div class="isian"><label>Nama <span class="wajib">*</span></label><input class="inp" id="lg-nama" data-kapital value="' + esc(v.nama || '') + '" placeholder="Contoh: Kementerian Ketenagakerjaan"></div>' +
        '<div class="isian"><label>Jenis</label><select class="inp" id="lg-jenis">' + JENIS_LOGO.map(function (j) { return '<option' + (j === v.jenis ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select></div>' +
        kotakUnggah('lg-gbr', 'Logo mitra', 'image/png,image/jpeg', v.id ? 'Ganti gambar (opsional)' : 'Gambar logo (PNG transparan)', !v.id) + (v.id ? '<img alt="" data-berkas="' + esc(v.id_berkas) + '" style="max-height:60px;align-self:flex-start">' : '') + '</div>',
        kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="lg-ok">Simpan</button>' });
      pasangUnggah(m.el); Berkas.pasang(m.el);
      $('#lg-ok', m.el).onclick = function () {
        var d = { id: v.id, nama: $('#lg-nama', m.el).value.trim(), jenis: $('#lg-jenis', m.el).value, gambar: nilaiUnggah(m.el, 'lg-gbr') || undefined };
        if (!d.nama) { Toast.galat('Isi nama logo.'); return; }
        sibuk(this, function () { return T('logo.simpan', { data: d }).then(function () { m.tutup(); Toast.sukses('Logo tersimpan.'); halPustakaLogo(isi, ctx); }, tampilGalat); });
      };
    };
    $('#lg-tambah', isi).onclick = function () { form(); };
    isi.onclick = function (e) {
      var u = e.target.closest('[data-lg-ubah]'); if (u) { form(daftar.filter(function (l) { return l.id === u.getAttribute('data-lg-ubah'); })[0]); return; }
      var h = e.target.closest('[data-lg-hapus]'); if (h) konfirmasi('Hapus logo?', 'Logo ini juga hilang dari kop surat yang memakainya.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('logo.hapus', { id: h.getAttribute('data-lg-hapus') }).then(function () { halPustakaLogo(isi, ctx); }, tampilGalat); });
    };
  }, function (er) { isi.innerHTML = kosong('cloud-off', 'Gagal memuat', esc(er.message)); });
}

/* ================= KOP SURAT per jenis dokumen (Master Data) ================= */
var JENIS_KOP_UI = [['bawaan', 'Semua dokumen (bawaan)'], ['surat', 'Surat keterangan'], ['tagihan', 'Invoice & kwitansi'], ['pelatihan', 'Nominatif & daftar hadir'], ['laporan', 'Laporan foto']];
var TATA_KOP = [['kiri', 'Logo kiri'], ['kanan', 'Logo kanan'], ['kiri-kanan', 'Kiri & kanan'], ['tengah', 'Logo di tengah atas']];
function halKopSurat(isi, ctx) {
  var st = ctx.st; st.kopJenis = st.kopJenis || 'bawaan';
  isi.innerHTML = '<div class="sk" style="height:200px;border-radius:16px"></div>';
  Q('logo.list', {}).then(function (logo) {
    if (ctx.basi()) return;
    var semua = {}; try { semua = JSON.parse(App.set('KOP_ATUR') || '{}') || {}; } catch (e) { }
    var punya = !!semua[st.kopJenis], a = Object.assign({}, KOP_BAWAAN, semua.bawaan || {}, semua[st.kopJenis] || {});
    ['kiri', 'kanan', 'tengah'].forEach(function (k) { a[k] = (a[k] || []).slice(); });
    var pilihan = [['LOGO', 'Logo perusahaan'], ['PEMILIK', 'Logo instansi pemilik program']].concat(logo.map(function (l) { return [l.id_berkas, l.nama]; }));
    var namaLogo = function (id) { var x = pilihan.filter(function (p) { return p[0] === id; })[0]; return x ? x[1] : 'Logo terhapus'; };
    var sisiAktif = function () { return a.tata === 'kiri-kanan' ? ['kiri', 'kanan'] : [a.tata]; };
    var gambar = function () {
      var pv = $('#kop-pratinjau', isi);
      pv.innerHTML = '<div class="kop-kertas">' + kopSurat('Contoh judul dokumen', null, { atur: a, pemilik: '' }) + '<div class="redup kecil">Isi dokumen…</div></div>';
      var kk = $('.kop-kertas', pv), skala = Math.min(1, pv.clientWidth / kk.offsetWidth); kk.style.transform = 'scale(' + skala + ')'; pv.style.height = Math.ceil(kk.offsetHeight * skala) + 'px';
      $('#kop-sisi', isi).innerHTML = sisiAktif().map(function (sisi) {
        return '<div class="kop-sisi"><div class="baris antara mb8"><b>' + { kiri: 'Logo kiri', kanan: 'Logo kanan', tengah: 'Logo tengah' }[sisi] + '</b><span class="redup kecil">' + a[sisi].length + ' logo</span></div>' +
          (a[sisi].length ? a[sisi].map(function (id, i) { return '<div class="kop-logo-baris"><span class="potong tumbuh">' + esc(namaLogo(id)) + '</span><button class="aksi-pil" data-kop-naik="' + sisi + '|' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naikkan">' + ik('chevron-up', 's14') + '</button><button class="aksi-pil merah" data-kop-hapus="' + sisi + '|' + i + '" aria-label="Lepas">' + ik('x', 's14') + '</button></div>'; }).join('') : '<p class="redup kecil">Belum ada logo di sisi ini.</p>') +
          '<select class="inp kecil mt8" data-kop-tambah="' + sisi + '"><option value="">+ Tambah logo…</option>' + pilihan.map(function (p) { return '<option value="' + esc(p[0]) + '">' + esc(p[1]) + '</option>'; }).join('') + '</select></div>';
      }).join('');
      Berkas.pasang(isi);
    };
    isi.innerHTML = '<div class="baris antara mb16" style="flex-wrap:wrap;gap:8px"><h3>Kop surat</h3><select class="inp kecil" id="kop-jenis" style="max-width:280px">' + JENIS_KOP_UI.map(function (j) { return '<option value="' + j[0] + '"' + (j[0] === st.kopJenis ? ' selected' : '') + '>' + j[1] + (semua[j[0]] ? ' ✓' : '') + '</option>'; }).join('') + '</select></div>' +
      '<p class="redup kecil mb16">' + (st.kopJenis === 'bawaan' ? 'Dipakai semua dokumen yang tidak diatur khusus.' : (punya ? 'Jenis dokumen ini memakai pengaturan khusus.' : 'Saat ini mengikuti kop bawaan. Simpan untuk membuat pengaturan khusus.')) + ' Logo bisa lebih dari satu di tiap sisi. "Logo instansi pemilik program" otomatis diambil dari program yang dicetak.</p>' +
      '<div class="kolom jarak-16">' +
        '<div class="isian"><label>Posisi logo</label><div class="segmen" id="kop-tata">' + TATA_KOP.map(function (t) { return '<button type="button" data-tata="' + t[0] + '" class="' + (t[0] === a.tata ? 'aktif' : '') + '">' + t[1] + '</button>'; }).join('') + '</div></div>' +
        '<div id="kop-sisi" class="grid g2" style="gap:12px;align-items:start"></div>' +
        '<div class="grid g3" style="gap:12px"><div class="isian"><label>Tinggi logo (mm)</label><input class="inp" type="number" min="10" max="35" id="kop-tinggi" value="' + (Number(a.tinggi) || 22) + '"></div>' +
        '<div class="isian"><label>Alamat & kontak</label><select class="inp" id="kop-alamat">' + [['samping', 'Di bawah nama'], ['bawah', 'Di bawah garis'], ['tidak', 'Tidak ditampilkan']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === a.alamat ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="isian"><label>Garis bawah kop</label><select class="inp" id="kop-garis">' + [['ganda', 'Garis ganda'], ['tunggal', 'Garis tunggal'], ['tidak', 'Tanpa garis']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === a.garis ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="isian"><label>Besar logo</label><select class="inp" id="kop-ukuran">' + [['sama', 'Tinggi sama (bawaan)'], ['seimbang', 'Seimbang menurut luas']].map(function (o) { return '<option value="' + o[0] + '"' + ((a.ukuran || 'sama') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select><span class="redup kecil">Seimbang: logo lebar & logo tinggi tampak sama besar.</span></div></div>' +
        '<div><div class="redup kecil mb8">Pratinjau (lebar kertas A4)</div><div id="kop-pratinjau" class="kop-skala"></div></div>' +
        '<div class="baris" style="gap:8px;flex-wrap:wrap"><button class="btn btn-emas" id="kop-simpan">' + ik('save') + ' Simpan kop</button>' + (punya && st.kopJenis !== 'bawaan' ? '<button class="btn btn-garis" id="kop-ikut">Ikuti kop bawaan</button>' : '') + '</div></div>';
    gambar();
    $('#kop-jenis', isi).onchange = function () { st.kopJenis = this.value; halKopSurat(isi, ctx); };
    $('#kop-tata', isi).onclick = function (e) { var b = e.target.closest('[data-tata]'); if (!b) return; a.tata = b.getAttribute('data-tata'); if (a.tata === 'tengah' && !a.tengah.length) a.tengah = a.kiri.length ? a.kiri.slice() : ['LOGO']; if (a.tata === 'kanan' && !a.kanan.length) a.kanan = a.kiri.length ? a.kiri.slice() : ['LOGO']; $$('[data-tata]', isi).forEach(function (x) { x.classList.toggle('aktif', x === b); }); gambar(); };
    ['kop-tinggi', 'kop-alamat', 'kop-garis', 'kop-ukuran'].forEach(function (id) { $('#' + id, isi).oninput = $('#' + id, isi).onchange = function () { a.ukuran = $('#kop-ukuran', isi).value; a.tinggi = Number($('#kop-tinggi', isi).value) || 22; a.alamat = $('#kop-alamat', isi).value; a.garis = $('#kop-garis', isi).value; gambar(); }; });
    isi.onchange = function (e) { var t = e.target.closest('[data-kop-tambah]'); if (!t || !t.value) return; var sisi = t.getAttribute('data-kop-tambah'); if (a[sisi].length >= 8) { Toast.galat('Maksimal 8 logo per sisi.'); return; } a[sisi].push(t.value); gambar(); };
    isi.onclick = function (e) {
      var n = e.target.closest('[data-kop-naik]'); if (n) { var p = n.getAttribute('data-kop-naik').split('|'), arr = a[p[0]], i = +p[1]; var x = arr.splice(i, 1)[0]; arr.splice(i - 1, 0, x); gambar(); return; }
      var h = e.target.closest('[data-kop-hapus]'); if (h) { var q = h.getAttribute('data-kop-hapus').split('|'); a[q[0]].splice(+q[1], 1); gambar(); return; }
      if (e.target.closest('#kop-simpan')) { sibuk(e.target.closest('#kop-simpan'), function () { return T('kop.simpan', { jenis: st.kopJenis, atur: a }).then(function (baru) { App.setting.KOP_ATUR = JSON.stringify(baru); Toast.sukses('Kop surat tersimpan.'); halKopSurat(isi, ctx); }, tampilGalat); }); return; }
      if (e.target.closest('#kop-ikut')) { T('kop.simpan', { jenis: st.kopJenis, atur: null }).then(function (baru) { App.setting.KOP_ATUR = JSON.stringify(baru); Toast.sukses('Kembali mengikuti kop bawaan.'); halKopSurat(isi, ctx); }, tampilGalat); }
    };
  }, function (er) { isi.innerHTML = kosong('cloud-off', 'Gagal memuat', esc(er.message)); });
}

/* ================= BACA KTP OTOMATIS (AI) ================= */
function kotakOcrKtp() {
  return '<div class="ocr-ktp" data-ocr><span class="ubin-ikon emas">' + ik('scan-line') + '</span><div class="tumbuh"><b>Isi otomatis dari foto KTP</b><div class="redup kecil">Foto KTP dibaca AI untuk mengisi NIK, nama, tempat & tanggal lahir, jenis kelamin, agama, dan alamat. Hasilnya tetap perlu Anda periksa.</div></div>' +
    '<label class="btn btn-emas kecil" style="cursor:pointer">' + ik('camera', 's16') + ' Foto / pilih KTP<input type="file" accept="image/*" capture="environment" hidden data-ocr-berkas></label></div>';
}
function samaTeks(a, b) { return String(a || '').toLowerCase().replace(/[^a-z0-9]/g, '') === String(b || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
/** Cocokkan saran AI dengan pilihan formulir (provinsi, kab/kota, agama) */
function cocokkanKtp(s, master) {
  var o = {}, W = window.WILAYAH || {};
  ['nik', 'nama', 'tempat_lahir', 'tanggal_lahir', 'jenis_kelamin', 'alamat_ktp'].forEach(function (k) { if (s[k]) o[k] = s[k]; });
  if (s.agama) o.agama = ((master && master.agama) || []).filter(function (a) { return samaTeks(a, s.agama) || (/kristen/i.test(s.agama) && /^kristen/i.test(a) && !/katolik/i.test(a)); })[0] || s.agama;
  var prov = Object.keys(W).filter(function (p) { return samaTeks(p, s.provinsi) || samaTeks('DKI ' + p, s.provinsi) || samaTeks(p, String(s.provinsi).replace(/^(dki|di|daerah istimewa|daerah khusus ibukota)\s+/i, '')); })[0];
  if (prov) {
    o.provinsi = prov;
    var kab = String(s.kab_kota || '').replace(/^kab\.?\s+/i, 'Kabupaten ');
    o.kab_kota = (W[prov] || []).filter(function (k) { return samaTeks(k, kab) || samaTeks(k, 'Kabupaten ' + kab) || samaTeks(k, 'Kota ' + kab); })[0] || s.kab_kota || '';
  } else if (s.provinsi) { o.provinsi = s.provinsi; if (s.kab_kota) o.kab_kota = s.kab_kota; }
  return o;
}
/** Pasang tombol baca KTP: kirim(gambar) → Promise hasil server; terapkan(nilai, fotoKtp, hasil) */
function pasangOcrKtp(el, kirim, terapkan, master) {
  var kotak = $('[data-ocr]', el); if (!kotak) return;
  var inp = $('[data-ocr-berkas]', kotak);
  inp.onchange = function () {
    var f = inp.files[0]; if (!f) return;
    var lbl = inp.closest('label'); lbl.classList.add('memuat');
    siapkanBerkas(f, 'Foto').then(function (h) {
      return kirim(h.data).then(function (r) {
        var nilai = cocokkanKtp(r.saran || {}, master), n = Object.keys(nilai).length;
        terapkan(nilai, h.data, r);
        var kb = $('[data-ocr]', el) || kotak; kb.innerHTML = '<span class="ubin-ikon hijau">' + ik('circle-check') + '</span><div class="tumbuh"><b>' + n + ' isian terisi dari KTP</b><div class="redup kecil">Kolom bertanda kuning diisi AI. <b>Periksa dan perbaiki</b> bila ada yang salah sebelum melanjutkan.' + (r.nik_valid === false ? ' NIK belum terbaca 16 digit, mohon ketik manual.' : '') + '</div></div>';
      });
    }).catch(function (er) { lbl.classList.remove('memuat'); inp.value = ''; Toast.galat((er && er.message) || 'KTP belum bisa dibaca. Silakan isi manual.'); });
  };
}
/** Isi kolom formulir yang sudah tampil di layar (formulir admin) */
function isiKolomDariKtp(el, nilai) {
  var urut = ['nik', 'nama', 'tempat_lahir', 'tanggal_lahir', 'jenis_kelamin', 'agama', 'alamat_ktp', 'provinsi', 'kab_kota'];
  urut.forEach(function (k) {
    if (nilai[k] === undefined) return;
    var daftar = $$('[name="' + k + '"]', el); if (!daftar.length) return;
    var x = daftar[0];
    if (x.type === 'radio') { daftar.forEach(function (r) { r.checked = samaTeks(r.value, nilai[k]); if (r.checked) r.dispatchEvent(new Event('change', { bubbles: true })); }); x = daftar[0].closest('.isian') || x; }
    else if (x.tagName === 'SELECT') {
      var op = Array.prototype.filter.call(x.options, function (o) { return samaTeks(o.value, nilai[k]); })[0];
      if (!op) { op = document.createElement('option'); op.value = op.textContent = nilai[k]; x.appendChild(op); }
      x.value = op.value; x.dispatchEvent(new Event('change', { bubbles: true }));
    } else { x.value = nilai[k]; x.dispatchEvent(new Event('input', { bubbles: true })); x.dispatchEvent(new Event('change', { bubbles: true })); }
    (x.classList ? x : x).classList.add('diisi-ai');
  });
}
function tandaiDiisiAi(el, kunci) { kunci.forEach(function (k) { $$('[name="' + k + '"]', el).forEach(function (x) { (x.type === 'radio' ? (x.closest('.isian') || x) : x).classList.add('diisi-ai'); }); }); }
function lampirkanKtp(el, foto) {
  var k = $('[data-unggah="dok-KTP"]', el); if (!k || !foto) return;
  k._data = foto; k.classList.add('terisi'); k.classList.remove('wajib-kosong');
  $('.pratinjau', k).innerHTML = '<img class="pratinjau" alt="" src="' + foto + '">';
  var inf = $('[data-info]', k); if (inf) inf.textContent = 'Foto KTP dari pembacaan otomatis';
}
/* Formulir siswa (admin): pasang kotak baca KTP di bagian Biodata */
(function () {
  var asli = Hal['siswa-form'] && Hal['siswa-form'].render; if (!asli) return;
  Hal['siswa-form'].render = function (ctx) {
    ctx.nanti(function () {
      if (!(Sesi.boot && Sesi.boot.server && Sesi.boot.server.ocr)) return;
      var bag = $('#sf-biodata', ctx.el); if (!bag || $('[data-ocr]', bag)) return;
      $('h3', bag).insertAdjacentHTML('afterend', kotakOcrKtp());
      Q('master.list', {}).then(function (m) {
        pasangOcrKtp(bag, function (gbr) { return T('siswa.ocrKtp', { gambar: gbr }, { batasMs: 90000 }); }, function (nilai, foto) { var sf = $('#sf', ctx.el); isiKolomDariKtp(sf, nilai); lampirkanKtp(sf, foto); }, masterPeta(m));
      });
    });
    return asli.call(this, ctx);
  };
})();

/* ================= PENGATURAN: Penyedia AI & Printer Struk ================= */
function tabAiPengaturan(f) {
  return '<div class="pita-info mb16">' + ik('shield-check') + '<span>Foto KTP dikirim ke penyedia AI hanya untuk dibaca. Di aplikasi, foto itu hanya tersimpan sebagai lampiran dokumen KTP bila formulir disimpan. Pakai kunci dari proyek Google AI Studio yang <b>sudah mengaktifkan penagihan (berbayar)</b>, agar data tidak dipakai untuk melatih AI.</span></div>' +
    '<div class="grid g2" style="gap:16px">' + f('OCR_KTP_AKTIF', 'Baca KTP otomatis', 'yatidak', null, 'Tombol "Isi otomatis dari foto KTP" di formulir pendaftaran & formulir siswa.') + f('OCR_BATAS_HARI', 'Batas pembacaan KTP per hari', 'angka', null, 'Menjaga biaya tetap terkendali.') + '</div>';
}
function pasangPanelAi(el) {
  if (!el || !window.AiSetup) return;
  el.setAttribute('style', '--card:var(--c-kartu);--ink:var(--c-teks);--ink-2:var(--c-redup);--line:var(--c-garis);--yellow:var(--c-aksen);--subtle:var(--c-isian);--r-card:18px');
  AiSetup.pasang(el, {
    api: function (aksi, data) { return API.panggil(aksi, data, { diam: true, batasMs: 90000 }).then(function (r) { return { success: true, data: r && r.data !== undefined ? r.data : r, message: (r && r.pesan) || '' }; }, function (er) { return { success: false, data: null, message: er.message || 'Gagal.' }; }); },
    toast: function (p, j) { if (j === 'ok') Toast.sukses(p); else if (j === 'bad') Toast.galat(p); else Toast.info(p); },
    konfirmasi: function (html, op) { op = op || {}; return konfirmasi('Konfirmasi', html, { bahaya: op.bahaya, ya: op.ok }).then(function (v) { return !!v; }); },
    panel: function (o) { var m = Modal.buka({ judul: o.judul, isi: o.isi, kaki: o.kaki }); return { el: m.el, tutup: m.tutup }; },
    ikon: function (n) { return ik({ naik: 'arrow-up', turun: 'arrow-down', uji: 'zap', ubah: 'pencil', hapus: 'trash-2', tambah: 'plus', muat: 'refresh-cw', tautan: 'external-link', info: 'info' }[n] || 'info', 's14'); },
    saatBerubah: function () { }
  });
}
function tabStrukPengaturan(f, v) {
  return '<div class="grid g2" style="gap:16px">' + f('STRUK_KERTAS', 'Lebar kertas printer thermal bawaan', 'segmen', ['58', '80'], '58 mm = 32 huruf per baris · 80 mm = 48 huruf. Tiap perangkat bisa memilih sendiri saat mencetak.') + '</div>' +
    '<h4 class="mt24 mb8">Model struk kwitansi</h4><p class="redup kecil mb8">Ubah susunan struk tanpa bantuan programmer. Kosongkan untuk memakai model bawaan.</p>' +
    '<div class="grid g2" style="gap:16px;align-items:start"><div><textarea class="inp mono" name="STRUK_KWITANSI" id="st-model" rows="22" spellcheck="false" style="font:12px/1.5 ui-monospace,Consolas,monospace">' + esc(v.STRUK_KWITANSI || '') + '</textarea>' +
    '<div class="baris mt8" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-garis kecil" id="st-bawaan">' + ik('rotate-ccw', 's14') + ' Salin model bawaan</button><button type="button" class="btn btn-garis kecil" id="st-uji">' + ik('printer', 's14') + ' Uji cetak</button></div>' +
    '<details class="mt8"><summary class="kecil tebal">Petunjuk penulisan</summary><div class="kecil redup" style="line-height:1.7">[C] tengah · [L] kiri · [R] kanan · [B] tebal · [2] huruf besar · [LR]kiri||kanan · [-] garis · [=] garis ganda · [BOX]teks sorot · [QR] kode QR verifikasi · [LOGO] · [FEED] baris kosong · [CUT] potong kertas · // komentar<br>Isian: {{NAMA}} {{NOMOR}} {{TANGGAL|tgl}} {{JUMLAH|rp}} {{JUMLAH|terbilang:rupiah}} {{SISA|rp}} {{INVOICE}} {{UNTUK}} {{METODE}} {{KE}} {{TOTAL|rp}} {{DIBAYAR|rp}} {{PETUGAS}} {{DICETAK}} {{TOKO_NAMA}} {{TOKO_ALAMAT}} {{TOKO_TELP}}<br>Baris rincian: {{#ITEM}} … {{/ITEM}} (URAIAN, QTY, HARGA, SUB) · Bersyarat: {{?LUNAS}} … {{/LUNAS}}</div></details></div>' +
    '<div><div class="redup kecil mb8">Pratinjau (data contoh)</div><div id="st-pratinjau"></div></div></div>';
}
function pasangTabStruk(form) {
  var ta = $('#st-model', form); if (!ta || !window.Struk) return;
  var gambar = function () { var kertas = Number(($('[name=STRUK_KERTAS]:checked', form) || {}).value || App.set('STRUK_KERTAS') || 58); $('#st-pratinjau', form).innerHTML = Struk.html(Struk.render(ta.value.trim() || Struk.BAWAAN_KWITANSI, Struk.contohKwitansi(), kertas)); };
  ta.addEventListener('input', debounce(gambar, 250)); form.addEventListener('change', function (e) { if (e.target.name === 'STRUK_KERTAS') gambar(); });
  $('#st-bawaan', form).onclick = function () { ta.value = Struk.BAWAAN_KWITANSI; gambar(); };
  $('#st-uji', form).onclick = function () { StrukUI.pratinjau({ judul: 'Uji cetak struk', model: ta.value.trim() || Struk.BAWAAN_KWITANSI, data: Struk.contohKwitansi() }); };
  gambar();
}

/* ================= PSIKOTES (pengelola, instruktur) ================= */
var LIKERT_PSI = { riasec: ['Sangat tidak suka', 'Tidak suka', 'Biasa saja', 'Suka', 'Sangat suka'], lain: ['Sangat tidak sesuai', 'Tidak sesuai', 'Netral', 'Sesuai', 'Sangat sesuai'] };
var PETUNJUK_PSI = {
  riasec: 'Seberapa Anda suka melakukan kegiatan berikut? Tidak ada jawaban benar atau salah.',
  penalaran: 'Pilih satu jawaban yang paling tepat. Kerjakan dengan teliti.',
  bigfive: 'Seberapa sesuai pernyataan berikut dengan diri Anda sehari-hari? Jawab apa adanya.',
  sikap: 'Bayangkan Anda berada di situasi berikut. Pilih tindakan yang paling mungkin Anda lakukan.',
  integritas: 'Seberapa sesuai pernyataan berikut dengan diri Anda? Jawab dengan jujur.'
};
var KUNCI_BOBOT_PSI = [['penalaran', 'Penalaran (total)'], ['penalaran.verbal', 'Penalaran verbal'], ['penalaran.numerik', 'Penalaran numerik'], ['penalaran.logika', 'Penalaran logika'], ['sikap', 'Sikap kerja'], ['integritas', 'Integritas & konsistensi'],
  ['bigfive.C', 'Kesungguhan'], ['bigfive.A', 'Keramahan'], ['bigfive.S', 'Stabilitas emosi'], ['bigfive.E', 'Ekstraversi'], ['bigfive.O', 'Keterbukaan']];
Router.daftar('psikotes', {
  judul: 'Psikotes', sub: 'Pelatihan / Pemetaan Potensi', izin: ['psikotes.kelola', 'psikotes.hasil', 'psikotes.ajukan'],
  muat: function () { return Sesi.boleh('psikotes.kelola') || Sesi.boleh('psikotes.hasil') ? [['psikotes.paket.list', {}], ['psikotes.sesi.list', {}]] : [['psikotes.kelas', {}]]; },
  render: function (ctx) {
    var st = ctx.st, kelola = Sesi.boleh('psikotes.kelola'), hasil = Sesi.boleh('psikotes.hasil'), ins = Sesi.boleh('psikotes.ajukan') && !kelola && !hasil;
    var tab = [hasil || kelola ? ['hasil', 'Hasil tes', 'clipboard-check'] : null, kelola ? ['paket', 'Paket tes', 'layers'] : null, kelola ? ['soal', 'Bank soal', 'list-checks'] : null, hasil ? ['akses', 'Akses instruktur', 'user-check'] : null, Sesi.boleh('psikotes.ajukan') ? ['kelas', 'Kelas saya', 'users'] : null].filter(Boolean);
    st.tab = tab.some(function (t) { return t[0] === (ctx.q.tab || st.tab); }) ? (ctx.q.tab || st.tab) : tab[0][0];
    var wadah = '<div class="tab" role="tablist">' + tab.map(function (t) { return '<button role="tab" data-ptab="' + t[0] + '" class="' + (t[0] === st.tab ? 'aktif' : '') + '">' + ik(t[2], 's16') + ' ' + t[1] + '</button>'; }).join('') + '</div><div id="psi-isi"></div>';
    var muatTab = { hasil: tabHasilPsi, paket: tabPaketPsi, soal: tabSoalPsi, akses: tabAksesPsi, kelas: tabKelasPsi }[st.tab];
    ctx.el.innerHTML = wadah;
    ctx.el.addEventListener('click', function (e) { var t = e.target.closest('[data-ptab]'); if (t) { st.tab = t.getAttribute('data-ptab'); history.replaceState(null, '', '#/psikotes?tab=' + st.tab); ctx.segarkan(); } });
    return muatTab($('#psi-isi', ctx.el), ctx, ins);
  }
});
function tabHasilPsi(el, ctx) {
  var st = ctx.st; st.fh = st.fh || { status: 'Selesai', id_paket: '' }; st.hal = st.hal || 1;
  return Promise.all([Q('psikotes.paket.list', {}), Q('psikotes.sesi.list', {})]).then(function (h) {
    if (ctx.basi()) return;
    var paket = h[0].paket, semua = h[1], lihat = Sesi.boleh('psikotes.hasil');
    var gambar = function () {
      var baris = semua.filter(function (r) { return (!st.fh.status || r.status === st.fh.status) && (!st.fh.id_paket || r.id_paket === st.fh.id_paket); });
      $('#ph-tbl', el).innerHTML = tabel({ baris: baris, hal: st.hal, satuan: 'peserta', kolom: [
        { label: 'Nama', render: function (r) { return namaKlik(r.nama, r.id_siswa); } }, { label: 'Paket', k: 'paket' }, { label: 'Program', k: 'program' },
        { label: 'Status', render: function (r) { return pill(r.status === 'Selesai' ? 'Selesai' : r.status === 'Berjalan' ? 'Berjalan' : r.status === 'Kedaluwarsa' ? 'Kedaluwarsa' : 'Menunggu'); } },
        { label: 'Kode minat', render: function (r) { return r.kode ? '<b class="mono">' + esc(r.kode) + '</b>' : '–'; } },
        { label: 'Komposit', angka: true, render: function (r) { return r.komposit === null || r.komposit === undefined ? '–' : '<b>' + r.komposit + '</b> <span class="redup kecil">' + esc(r.kategori || '') + '</span>'; } },
        { label: 'Selesai', render: function (r) { return r.selesai ? fTgl(r.selesai.slice(0, 10), 'pendek') : (r.batas_waktu ? '<span class="redup kecil">batas ' + fTgl(r.batas_waktu, 'pendek') + '</span>' : '–'); } },
        { label: 'Aksi', kls: 'aksi', render: function (r) { return (r.status === 'Selesai' && lihat ? '<button class="aksi-pil" data-lap="' + r.id + '">Laporan</button>' : '') + (r.status === 'Ditugaskan' && Sesi.boleh('psikotes.kelola') ? '<button class="aksi-pil merah" data-batal-tugas="' + r.id + '">Batalkan</button>' : ''); } }],
        kosong: kosong('clipboard-check', 'Belum ada data', Sesi.boleh('psikotes.kelola') ? 'Tugaskan paket tes ke peserta di tab Paket tes.' : '') });
    };
    el.innerHTML = '<div class="kartu tipis baris mb16" style="gap:8px;flex-wrap:wrap"><select class="inp kecil" id="ph-status"><option value="">Semua status</option>' + ['Selesai', 'Berjalan', 'Ditugaskan', 'Kedaluwarsa'].map(function (s) { return '<option' + (s === st.fh.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
      '<select class="inp kecil" id="ph-paket"><option value="">Semua paket</option>' + paket.map(function (p) { return '<option value="' + p.id + '"' + (p.id === st.fh.id_paket ? ' selected' : '') + '>' + esc(p.nama) + '</option>'; }).join('') + '</select>' +
      '<span class="tumbuh"></span><span class="redup kecil">' + ik('info', 's14') + ' Laporan disusun otomatis, bukan hasil pemeriksaan psikolog.</span></div><div id="ph-tbl"></div>';
    $('#ph-status', el).onchange = function () { st.fh.status = this.value; st.hal = 1; gambar(); };
    $('#ph-paket', el).onchange = function () { st.fh.id_paket = this.value; st.hal = 1; gambar(); };
    ikatTabel($('#ph-tbl', el), st, { gambar: gambar });
    el.addEventListener('click', function (e) {
      var l = e.target.closest('[data-lap]'); if (l) { bukaLaporanPsi(l.getAttribute('data-lap')); return; }
      var b = e.target.closest('[data-batal-tugas]'); if (b) konfirmasi('Batalkan tugas tes?', 'Peserta tidak akan melihat tes ini lagi.', { bahaya: true, ya: 'Batalkan' }).then(function (y) { if (y) T('psikotes.tugas.batal', { id: b.getAttribute('data-batal-tugas') }).then(function () { ctx.segarkan(); }, tampilGalat); });
    });
    gambar();
  });
}
function tabPaketPsi(el, ctx) {
  return Q('psikotes.paket.list', {}).then(function (d) {
    if (ctx.basi()) return;
    el.innerHTML = '<div class="baris antara mb16"><p class="redup kecil" style="margin:0">Paket menentukan modul tes, jumlah soal, waktu, dan bobot nilai komposit untuk kebutuhan rekrutmen.</p><button class="btn btn-emas kecil" id="pk-baru">' + ik('plus') + ' Paket baru</button></div>' +
      '<div class="grid g2" style="gap:16px">' + d.paket.map(function (p) {
        var jml = p.modul.reduce(function (a, m) { return a + m.jumlah; }, 0);
        return '<section class="kartu"><div class="baris antara"><h3>' + esc(p.nama) + '</h3>' + pill(p.aktif ? 'Aktif' : 'Nonaktif') + '</div><p class="redup kecil">' + esc(p.deskripsi || '') + '</p>' +
          '<div class="baris bungkus" style="gap:6px">' + p.modul.map(function (m) { return '<span class="chip">' + esc((d.modul[m.modul] || {}).nama || m.modul) + ' · ' + m.jumlah + '</span>'; }).join('') + '</div>' +
          '<div class="baris mt16 kecil redup" style="gap:16px;flex-wrap:wrap"><span>' + ik('list-checks', 's14') + ' ' + jml + ' soal</span><span>' + ik('timer', 's14') + ' ' + p.atur.waktu + ' menit</span><span>' + ik('users', 's14') + ' ' + p.tugas + ' ditugaskan · ' + p.selesai + ' selesai</span><span>' + (p.atur.tampil_hasil === 'ringkas' ? 'Peserta melihat ringkasan' : 'Hasil hanya untuk admin') + '</span></div>' +
          '<div class="baris mt16" style="gap:8px;flex-wrap:wrap"><button class="btn btn-emas kecil" data-tugaskan="' + p.id + '"' + (p.aktif ? '' : ' disabled') + '>' + ik('send', 's14') + ' Tugaskan</button><button class="btn btn-garis kecil" data-ubah-pk="' + p.id + '">' + ik('pencil', 's14') + ' Ubah</button><button class="btn btn-hantu kecil" data-hapus-pk="' + p.id + '">' + ik('trash-2', 's14') + '</button></div></section>';
      }).join('') + '</div>';
    el.addEventListener('click', function (e) {
      if (e.target.closest('#pk-baru')) { formPaketPsi(null, d, ctx); return; }
      var u = e.target.closest('[data-ubah-pk]'); if (u) { formPaketPsi(d.paket.filter(function (p) { return p.id === u.getAttribute('data-ubah-pk'); })[0], d, ctx); return; }
      var t = e.target.closest('[data-tugaskan]'); if (t) { formTugaskanPsi(d.paket.filter(function (p) { return p.id === t.getAttribute('data-tugaskan'); })[0], ctx); return; }
      var h = e.target.closest('[data-hapus-pk]'); if (h) konfirmasi('Hapus paket tes?', 'Hasil tes yang sudah ada tetap tersimpan.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('psikotes.paket.hapus', { id: h.getAttribute('data-hapus-pk') }).then(function () { ctx.segarkan(); }, tampilGalat); });
    });
  });
}
function formPaketPsi(p, d, ctx) {
  p = p || { nama: '', deskripsi: '', modul: [], atur: { waktu: 45, tampil_hasil: 'tidak' }, bobot: {}, aktif: true };
  var pm = {}; p.modul.forEach(function (m) { pm[m.modul] = m.jumlah; });
  var m = Modal.buka({ judul: p.id ? 'Ubah paket tes' : 'Paket tes baru', lebar: 'lebar', isi: '<div class="kolom jarak-16"><div class="grid g2" style="gap:12px"><div class="isian"><label>Nama paket <span class="wajib">*</span></label><input class="inp" id="pp-nama" data-kapital value="' + esc(p.nama) + '"></div>' +
    '<div class="isian"><label>Waktu mengerjakan (menit)</label><input class="inp" type="number" min="5" max="240" id="pp-waktu" value="' + p.atur.waktu + '"></div></div>' +
    '<div class="isian"><label>Keterangan</label><textarea class="inp" id="pp-desk" rows="2">' + esc(p.deskripsi) + '</textarea></div>' +
    '<div><b class="kecil">Modul & jumlah soal</b><div class="grid g2 mt8" style="gap:8px">' + Object.keys(d.modul).map(function (k) { return '<label class="kartu tipis baris" style="gap:10px;box-shadow:none;border:1px solid var(--c-garis)"><input type="checkbox" data-pm="' + k + '"' + (pm[k] ? ' checked' : '') + '><span class="tumbuh"><b class="kecil">' + esc(d.modul[k].nama) + '</b><br><span class="redup kecil">' + (d.bank[k] || 0) + ' soal di bank</span></span><input class="inp kecil" type="number" min="1" style="width:76px" data-pmj="' + k + '" value="' + (pm[k] || d.bank[k] || 10) + '" aria-label="Jumlah soal"></label>'; }).join('') + '</div></div>' +
    '<div class="isian"><label>Hasil untuk peserta</label><div class="segmen" id="pp-tampil">' + [['tidak', 'Hanya admin yang melihat'], ['ringkas', 'Peserta melihat ringkasan minat']].map(function (x) { return '<button type="button" data-v="' + x[0] + '" class="' + (p.atur.tampil_hasil === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
    '<div><b class="kecil">Bobot nilai komposit (kebutuhan rekrutmen)</b><p class="redup kecil" style="margin:2px 0 8px">Isi bobot bagian yang penting untuk lowongan ini. 0 = tidak dihitung.</p><div class="grid g3" style="gap:8px">' + KUNCI_BOBOT_PSI.map(function (b) { return '<label class="isian"><span class="kecil">' + b[1] + '</span><input class="inp kecil" type="number" min="0" max="100" data-bobot="' + b[0] + '" value="' + (p.bobot[b[0]] || 0) + '"></label>'; }).join('') + '</div></div>' +
    '<label class="cek"><input type="checkbox" id="pp-aktif"' + (p.aktif ? ' checked' : '') + '> Paket aktif</label></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pp-ok">Simpan</button>' });
  $('#pp-tampil', m.el).onclick = function (e) { var b = e.target.closest('[data-v]'); if (!b) return; $$('[data-v]', this).forEach(function (x) { x.classList.toggle('aktif', x === b); }); };
  $('#pp-ok', m.el).onclick = function () {
    var data = { id: p.id, nama: $('#pp-nama', m.el).value.trim(), deskripsi: $('#pp-desk', m.el).value.trim(), aktif: $('#pp-aktif', m.el).checked ? 'Ya' : 'Tidak',
      modul: $$('[data-pm]:checked', m.el).map(function (c) { var k = c.getAttribute('data-pm'); return { modul: k, jumlah: Number($('[data-pmj="' + k + '"]', m.el).value) || 1 }; }),
      atur: { waktu: Number($('#pp-waktu', m.el).value) || 45, tampil_hasil: ($('#pp-tampil .aktif', m.el) || {}).getAttribute ? $('#pp-tampil .aktif', m.el).getAttribute('data-v') : 'tidak' }, bobot: {} };
    $$('[data-bobot]', m.el).forEach(function (x) { if (Number(x.value) > 0) data.bobot[x.getAttribute('data-bobot')] = Number(x.value); });
    sibuk(this, function () { return T('psikotes.paket.simpan', { data: data }).then(function () { m.tutup(); Toast.sukses('Paket tersimpan.'); ctx.segarkan(); }, tampilGalat); });
  };
}
function formTugaskanPsi(p, ctx) {
  var m = Modal.buka({ judul: 'Tugaskan: ' + p.nama, lebar: 'lebar', isi: '<div class="kolom jarak-16"><div class="grid g2" style="gap:12px"><div class="isian"><label>' + esc(istilah('PROGRAM')) + '</label><select class="inp" id="tg-prog"><option value="">Memuat…</option></select></div>' +
    '<div class="isian"><label>Batas mengerjakan</label><input class="inp" type="date" id="tg-batas" value="' + tambahHariYmd(App.sekarang().ymd, 7) + '"></div></div><div id="tg-peserta" class="redup kecil">Pilih program untuk melihat pesertanya.</div></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="tg-ok" disabled>' + ik('send', 's16') + ' Tugaskan</button>' });
  Q('program.list', {}).then(function (prog) {
    $('#tg-prog', m.el).innerHTML = opsiProgram(prog.filter(function (x) { return x.status !== 'Draf'; }), '', 'Pilih program…');
    $('#tg-prog', m.el).onchange = function () {
      var id = this.value, w = $('#tg-peserta', m.el); $('#tg-ok', m.el).disabled = true; if (!id) { w.innerHTML = ''; return; }
      w.innerHTML = '<div class="sk" style="height:120px"></div>';
      Q('program.get', { id: id }).then(function (pr) {
        var ps = (pr.peserta_list || []).filter(function (s) { return !/ditolak|mengundurkan/i.test(s.status || ''); });
        w.innerHTML = ps.length ? '<div class="baris antara mb8"><b class="kecil">' + ps.length + ' peserta</b><label class="cek kecil"><input type="checkbox" id="tg-semua" checked> Pilih semua</label></div><div class="daftar-cek">' + ps.map(function (s) { return '<label class="cek"><input type="checkbox" data-tgs="' + s.id + '" checked> ' + esc(s.nama) + ' <span class="redup kecil">' + esc(s.status || '') + '</span></label>'; }).join('') + '</div>' : kosong('users', 'Belum ada peserta', '');
        var se = $('#tg-semua', w); if (se) se.onchange = function () { $$('[data-tgs]', w).forEach(function (c) { c.checked = se.checked; }); };
        $('#tg-ok', m.el).disabled = !ps.length;
      });
    };
  });
  $('#tg-ok', m.el).onclick = function () {
    var ids = $$('[data-tgs]:checked', m.el).map(function (c) { return c.getAttribute('data-tgs'); }); if (!ids.length) { Toast.galat('Pilih minimal satu peserta.'); return; }
    sibuk(this, function () { return T('psikotes.tugaskan', { id_paket: p.id, ids: ids, id_program: $('#tg-prog', m.el).value, batas: $('#tg-batas', m.el).value }).then(function (r) { m.tutup(); Toast.sukses(r.ditugaskan + ' peserta ditugaskan' + (r.dilewati ? ', ' + r.dilewati + ' sudah punya tugas paket ini' : '') + '. Batas ' + fTgl(r.batas) + '.'); ctx.segarkan(); }, tampilGalat); });
  };
}
function tambahHariYmd(ymd, n) { var d = keTgl(ymd); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function tabSoalPsi(el, ctx) {
  var st = ctx.st; st.modulSoal = st.modulSoal || 'riasec'; st.hal = st.hal || 1;
  return Q('psikotes.soal.list', {}).then(function (d) {
    if (ctx.basi()) return;
    var gambar = function () {
      var baris = d.soal.filter(function (s) { return s.modul === st.modulSoal; }), M = d.modul[st.modulSoal];
      $('#ps-tbl', el).innerHTML = tabel({ baris: baris, hal: st.hal, per: 30, satuan: 'soal', kolom: [
        { label: 'Pertanyaan', render: function (s) { return esc(s.teks) + (s.opsi.length ? '<div class="redup kecil">' + s.opsi.map(function (o, i) { return (s.jenis === 'pilihan' && i === s.kunci ? '<b>✓ ' + esc(o) + '</b>' : esc(o)) + (s.jenis === 'situasi' ? ' (' + (s.bobot[i] || 0) + ')' : ''); }).join(' · ') + '</div>' : ''); } },
        { label: 'Dimensi', render: function (s) { return esc(M.dimensi[s.dimensi] || s.dimensi) + (s.arah === '-' ? ' <span class="pl abu" title="Butir terbalik">terbalik</span>' : '') + (s.pasangan ? ' <span class="redup kecil">pasangan ' + esc(s.pasangan) + '</span>' : ''); } },
        { label: 'Status', render: function (s) { return pill(s.aktif ? 'Aktif' : 'Nonaktif') + (s.contoh ? ' <span class="pl abu">contoh</span>' : ''); } },
        { label: 'Aksi', kls: 'aksi', render: function (s) { return '<button class="aksi-pil" data-ubah-sq="' + s.id + '">Ubah</button><button class="aksi-pil merah" data-hapus-sq="' + s.id + '">Hapus</button>'; } }] });
    };
    el.innerHTML = '<div class="baris antara mb16" style="flex-wrap:wrap;gap:8px"><div class="segmen" id="ps-modul">' + Object.keys(d.modul).map(function (k) { return '<button type="button" data-m="' + k + '" class="' + (k === st.modulSoal ? 'aktif' : '') + '">' + esc(d.modul[k].nama) + '</button>'; }).join('') + '</div><button class="btn btn-emas kecil" id="sq-baru">' + ik('plus') + ' Soal baru</button></div>' +
      '<div class="pita-info kecil mb16">' + ik('info', 's16') + '<span>Bank soal awal adalah <b>contoh</b> yang bisa diubah. Soal bertanda "terbalik" dihitung terbalik (setuju = skor rendah). Kunci jawaban tidak pernah dikirim ke peserta.</span></div><div id="ps-tbl"></div>';
    $('#ps-modul', el).onclick = function (e) { var b = e.target.closest('[data-m]'); if (!b) return; st.modulSoal = b.getAttribute('data-m'); st.hal = 1; $$('[data-m]', this).forEach(function (x) { x.classList.toggle('aktif', x === b); }); gambar(); };
    ikatTabel($('#ps-tbl', el), st, { gambar: gambar });
    el.addEventListener('click', function (e) {
      if (e.target.closest('#sq-baru')) { formSoalPsi({ modul: st.modulSoal }, d, ctx); return; }
      var u = e.target.closest('[data-ubah-sq]'); if (u) { formSoalPsi(d.soal.filter(function (s) { return s.id === u.getAttribute('data-ubah-sq'); })[0], d, ctx); return; }
      var h = e.target.closest('[data-hapus-sq]'); if (h) konfirmasi('Hapus soal?', 'Tes yang sudah dikerjakan tetap memakai jawaban lamanya.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('psikotes.soal.hapus', { id: h.getAttribute('data-hapus-sq') }).then(function () { ctx.segarkan(); }, tampilGalat); });
    });
    gambar();
  });
}
function formSoalPsi(s, d, ctx) {
  s = Object.assign({ jenis: d.modul[s.modul].jenis, opsi: [], bobot: [], arah: '+', aktif: true }, s);
  var M = d.modul[s.modul], opsi = s.opsi.length ? s.opsi.slice() : (M.jenis === 'likert' ? [] : ['', '', '', '']);
  var m = Modal.buka({ judul: (s.id ? 'Ubah soal · ' : 'Soal baru · ') + M.nama, lebar: 'lebar', isi: '<div class="kolom jarak-16"><div class="isian"><label>Dimensi yang diukur</label><select class="inp" id="sq-dim">' + Object.keys(M.dimensi).map(function (k) { return '<option value="' + k + '"' + (k === s.dimensi ? ' selected' : '') + '>' + esc(M.dimensi[k]) + '</option>'; }).join('') + '</select></div>' +
    '<div class="isian"><label>Pertanyaan / pernyataan <span class="wajib">*</span></label><textarea class="inp" id="sq-teks" rows="3">' + esc(s.teks || '') + '</textarea></div>' +
    (M.jenis === 'likert' ? '<div class="grid g2" style="gap:12px"><div class="isian"><label>Arah penilaian</label><select class="inp" id="sq-arah"><option value="+"' + (s.arah !== '-' ? ' selected' : '') + '>Normal (setuju = skor tinggi)</option><option value="-"' + (s.arah === '-' ? ' selected' : '') + '>Terbalik (setuju = skor rendah)</option></select></div>' +
      (s.modul === 'integritas' ? '<div class="isian"><label>Kode pasangan</label><input class="inp" id="sq-pas" value="' + esc(s.pasangan || '') + '" placeholder="mis. P5 — sama untuk 2 soal yang saling mengecek"></div>' : '') + '</div>'
      : '<div><b class="kecil">Pilihan jawaban</b><div id="sq-opsi" class="kolom mt8" style="gap:6px"></div><button type="button" class="tambah-garis mt8" id="sq-tambah">' + ik('plus', 's14') + ' Tambah pilihan</button></div>') +
    '<label class="cek"><input type="checkbox" id="sq-aktif"' + (s.aktif ? ' checked' : '') + '> Aktif</label></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="sq-ok">Simpan</button>' });
  var gambarOpsi = function () {
    var w = $('#sq-opsi', m.el); if (!w) return;
    w.innerHTML = opsi.map(function (o, i) { return '<div class="baris" style="gap:8px">' + (M.jenis === 'pilihan' ? '<input type="radio" name="sq-kunci" value="' + i + '"' + (i === s.kunci ? ' checked' : '') + ' aria-label="Jawaban benar">' : '<input class="inp kecil" type="number" min="0" max="3" style="width:64px" data-sb="' + i + '" value="' + (s.bobot[i] || 0) + '" title="Nilai 0–3">') + '<input class="inp tumbuh" data-so="' + i + '" value="' + esc(o) + '" placeholder="Pilihan ' + (i + 1) + '"><button type="button" class="btn btn-hantu ikon kecil" data-sh="' + i + '" aria-label="Hapus pilihan">' + ik('x', 's14') + '</button></div>'; }).join('') +
      '<div class="redup kecil">' + (M.jenis === 'pilihan' ? 'Tandai bulatan pada jawaban yang benar.' : 'Beri nilai 0–3 untuk tiap pilihan (3 = paling diharapkan).') + '</div>';
  };
  var baca = function () { $$('[data-so]', m.el).forEach(function (x) { opsi[+x.getAttribute('data-so')] = x.value; }); $$('[data-sb]', m.el).forEach(function (x) { s.bobot[+x.getAttribute('data-sb')] = Number(x.value) || 0; }); var k = $('[name=sq-kunci]:checked', m.el); if (k) s.kunci = +k.value; };
  gambarOpsi();
  m.el.addEventListener('click', function (e) {
    if (e.target.closest('#sq-tambah')) { baca(); if (opsi.length < 6) { opsi.push(''); gambarOpsi(); } return; }
    var h = e.target.closest('[data-sh]'); if (h) { baca(); var i = +h.getAttribute('data-sh'); opsi.splice(i, 1); s.bobot.splice(i, 1); if (s.kunci === i) s.kunci = null; else if (s.kunci > i) s.kunci--; gambarOpsi(); }
  });
  $('#sq-ok', m.el).onclick = function () {
    baca();
    var data = { id: s.id, modul: s.modul, dimensi: $('#sq-dim', m.el).value, teks: $('#sq-teks', m.el).value.trim(), aktif: $('#sq-aktif', m.el).checked ? 'Ya' : 'Tidak' };
    if (M.jenis === 'likert') { data.arah = $('#sq-arah', m.el).value; var ps = $('#sq-pas', m.el); if (ps) data.pasangan = ps.value.trim(); }
    else { var keep = opsi.map(function (o, i) { return [o.trim(), i]; }).filter(function (x) { return x[0]; }); data.opsi = keep.map(function (x) { return x[0]; }); data.bobot = keep.map(function (x) { return s.bobot[x[1]] || 0; }); data.kunci = keep.map(function (x) { return x[1]; }).indexOf(s.kunci); }
    sibuk(this, function () { return T('psikotes.soal.simpan', { data: data }).then(function () { m.tutup(); Toast.sukses('Soal tersimpan.'); ctx.segarkan(); }, tampilGalat); });
  };
}
function tabAksesPsi(el, ctx) {
  return Q('psikotes.akses.list', {}).then(function (d) {
    if (ctx.basi()) return;
    el.innerHTML = '<p class="redup kecil mb16">Instruktur dapat meminta melihat hasil psikotes siswa di kelasnya. Akses berlaku sesuai jumlah hari yang Anda setujui.</p>' + tabel({ baris: d, tanpaKaki: true, kolom: [
      { label: 'Instruktur', k: 'instruktur' }, { label: 'Siswa', render: function (a) { return namaKlik(a.siswa, a.id_siswa); } }, { label: 'Alasan', k: 'alasan' }, { label: 'Diajukan', render: function (a) { return fTgl(String(a.diajukan).slice(0, 10), 'pendek'); } },
      { label: 'Status', render: function (a) { return pill(a.status === 'Menunggu' ? 'Menunggu' : a.status === 'Disetujui' ? 'Disetujui' : 'Ditolak') + (a.berlaku_sampai ? '<div class="redup kecil">s.d. ' + fTgl(a.berlaku_sampai, 'pendek') + '</div>' : ''); } },
      { label: 'Aksi', kls: 'aksi', render: function (a) { return a.status === 'Menunggu' ? '<button class="aksi-pil hijau" data-akses="' + a.id + '|1">Setujui</button><button class="aksi-pil merah" data-akses="' + a.id + '|0">Tolak</button>' : a.status === 'Disetujui' ? '<button class="aksi-pil merah" data-akses="' + a.id + '|0">Cabut</button>' : ''; } }],
      kosong: kosong('user-check', 'Belum ada pengajuan', 'Pengajuan instruktur akan muncul di sini.') });
    el.onclick = function (e) {
      var b = e.target.closest('[data-akses]'); if (!b) return; var p = b.getAttribute('data-akses').split('|');
      if (p[1] === '1') { var m = Modal.buka({ judul: 'Setujui akses', isi: '<div class="isian"><label>Berlaku berapa hari?</label><input class="inp" type="number" min="1" max="180" id="ak-hari" value="30"></div>', kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="ak-ok">Setujui</button>' });
        $('#ak-ok', m.el).onclick = function () { sibuk(this, function () { return T('psikotes.akses.putus', { id: p[0], setuju: true, hari: Number($('#ak-hari', m.el).value) || 30 }).then(function () { m.tutup(); ctx.segarkan(); }, tampilGalat); }); }; }
      else T('psikotes.akses.putus', { id: p[0], setuju: false }).then(function () { ctx.segarkan(); }, tampilGalat);
    };
  });
}
function tabKelasPsi(el, ctx) {
  return Q('psikotes.kelas', {}).then(function (d) {
    if (ctx.basi()) return;
    el.innerHTML = '<p class="redup kecil mb16">Hasil psikotes siswa hanya bisa dibuka setelah admin menyetujui pengajuan Anda.</p>' + tabel({ baris: d.map(function (x, i) { return Object.assign({ id: x.id_siswa + '|' + i }, x); }), kolom: [
      { label: 'Siswa', render: function (r) { return namaKlik(r.nama, r.id_siswa); } }, { label: esc(istilah('PROGRAM')), k: 'program' },
      { label: 'Tes selesai', render: function (r) { return r.hasil.length ? r.hasil.map(function (h) { return esc(h.paket || 'Tes') + ' <span class="redup kecil">' + fTgl(String(h.selesai).slice(0, 10), 'pendek') + '</span>'; }).join('<br>') : '<span class="redup kecil">Belum ada</span>'; } },
      { label: 'Akses', render: function (r) { return r.akses ? pill(r.akses === 'Disetujui' ? 'Disetujui' : r.akses === 'Menunggu' ? 'Menunggu' : r.akses === 'Berakhir' ? 'Selesai' : 'Ditolak') + (r.berlaku_sampai && r.akses === 'Disetujui' ? '<div class="redup kecil">s.d. ' + fTgl(r.berlaku_sampai, 'pendek') + '</div>' : '') : '–'; } },
      { label: 'Aksi', kls: 'aksi', render: function (r) { return r.akses === 'Disetujui' ? r.hasil.filter(function (h) { return h.id; }).map(function (h) { return '<button class="aksi-pil" data-lap="' + h.id + '">Laporan</button>'; }).join('') : r.hasil.length && r.akses !== 'Menunggu' ? '<button class="aksi-pil" data-ajukan="' + r.id_siswa + '|' + r.id_program + '">Ajukan akses</button>' : ''; } }],
      satuan: 'siswa', kosong: kosong('users', 'Belum ada siswa di kelas Anda', '') });
    el.onclick = function (e) {
      var l = e.target.closest('[data-lap]'); if (l) { bukaLaporanPsi(l.getAttribute('data-lap')); return; }
      var a = e.target.closest('[data-ajukan]'); if (!a) return; var p = a.getAttribute('data-ajukan').split('|');
      var m = Modal.buka({ judul: 'Ajukan akses hasil psikotes', isi: '<div class="isian"><label>Alasan <span class="wajib">*</span></label><textarea class="inp" id="aj-alasan" rows="3" placeholder="Contoh: untuk menyesuaikan cara mengajar dan pembagian kelompok praktik"></textarea></div>', kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="aj-ok">Ajukan</button>' });
      $('#aj-ok', m.el).onclick = function () { sibuk(this, function () { return T('psikotes.akses.ajukan', { id_siswa: p[0], id_program: p[1], alasan: $('#aj-alasan', m.el).value.trim() }).then(function () { m.tutup(); Toast.sukses('Pengajuan terkirim ke admin.'); ctx.segarkan(); }, tampilGalat); }); };
    };
  });
}

/* ---------- Laporan Pemetaan Potensi (cetak) ---------- */
var INFO_RIASEC = {
  R: ['Realistik', 'Senang bekerja dengan alat, mesin, dan kegiatan fisik yang hasilnya nyata.', 'Teknisi, operator produksi, mekanik, juru las, teknisi listrik'],
  I: ['Investigatif', 'Senang menganalisis, mencari tahu penyebab, dan memecahkan masalah.', 'Analis mutu, teknisi laboratorium, pemrogram, peneliti'],
  A: ['Artistik', 'Senang mencipta, mendesain, dan mengekspresikan ide.', 'Desainer grafis, pembuat konten, fotografer, penata busana'],
  S: ['Sosial', 'Senang membantu, mengajar, dan melayani orang lain.', 'Perawat, pengajar, layanan pelanggan, caregiver'],
  E: ['Wirausaha', 'Senang memimpin, meyakinkan orang, dan mengambil keputusan.', 'Penjual, wirausaha, supervisor, pemasaran'],
  C: ['Konvensional', 'Senang bekerja teratur, teliti, dan mengikuti prosedur.', 'Staf administrasi, kasir, petugas gudang, staf keuangan']
};
var INFO_BIGFIVE = { O: ['Keterbukaan', 'terbuka pada ide & cara baru', 'lebih menyukai cara yang sudah biasa'], C: ['Kesungguhan', 'teratur, tepat waktu, dan bertanggung jawab', 'lebih santai dan fleksibel terhadap aturan'], E: ['Ekstraversi', 'aktif bergaul dan bersemangat di keramaian', 'lebih tenang dan nyaman bekerja mandiri'], A: ['Keramahan', 'peduli, kooperatif, dan mudah bekerja sama', 'lebih lugas dan kompetitif'], S: ['Stabilitas emosi', 'tenang menghadapi tekanan', 'lebih peka terhadap tekanan, perlu dukungan'] };
function batangPsi(label, nilai, ket) { nilai = Math.max(0, Math.min(100, Number(nilai) || 0)); return '<div style="display:grid;grid-template-columns:4.2cm 1fr 1.2cm;gap:8pt;align-items:center;margin-bottom:5pt;font-size:10pt"><span>' + esc(label) + '</span><span style="height:9pt;background:#E5E7EB;border-radius:5pt;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact"><i style="display:block;height:100%;width:' + nilai + '%;background:' + (nilai >= 70 ? '#14213D' : nilai >= 45 ? '#5B7DB1' : '#C9A24B') + '"></i></span><b style="text-align:right">' + nilai + '</b></div>' + (ket ? '<div style="font-size:8.5pt;color:#4B5563;margin:-3pt 0 6pt 4.5cm">' + ket + '</div>' : ''); }
function bukaLaporanPsi(id) {
  Q('psikotes.hasil', { id: id }, { paksa: true }).then(function (d) {
    var s = d.skor || {}, sw = d.siswa, M = d.modul, judul = d.judul || 'Laporan Pemetaan Potensi';
    var bagian = function (t, isi) { return isi ? '<div style="margin-top:12pt"><div style="font:700 11pt \'Plus Jakarta Sans\',sans-serif;color:#14213D;border-bottom:1.2pt solid #C9A24B;padding-bottom:3pt;margin-bottom:7pt">' + t + '</div>' + isi + '</div>' : ''; };
    var identitas = '<table style="border:0;width:100%;font-size:10pt"><tbody>' + [['Nama', sw.nama], ['Jenis kelamin / umur', [sw.jenis_kelamin, sw.umur !== '' && sw.umur != null ? sw.umur + ' tahun' : ''].filter(String).join(' · ')], ['Pendidikan', sw.pendidikan], ['Paket tes', d.sesi.paket], ['Program', d.sesi.program], ['Tanggal tes', d.sesi.selesai ? fTgl(d.sesi.selesai.slice(0, 10)) : '-'], ['Lama mengerjakan', s.durasi_dtk ? Math.round(s.durasi_dtk / 60) + ' menit' : '-'], ['Soal dijawab', (s.dijawab || 0) + ' dari ' + (s.soal || 0)]].map(function (x) { return '<tr><td style="border:0;padding:1.5pt 0;width:4.2cm;color:#4B5563">' + x[0] + '</td><td style="border:0;padding:1.5pt 0"><b>' + esc(x[1] || '-') + '</b></td></tr>'; }).join('') + '</tbody></table>';
    var ringkas = '<div style="display:flex;gap:10pt;margin-top:10pt">' + (s.komposit ? '<div style="flex:1;border:1pt solid #E5E7EB;border-radius:8pt;padding:9pt"><div style="font-size:9pt;color:#4B5563">Nilai komposit kebutuhan rekrutmen</div><div style="font:800 24pt \'Plus Jakarta Sans\',sans-serif;color:#14213D">' + s.komposit.nilai + '</div><b>' + esc(s.komposit.kategori) + '</b></div>' : '') +
      (s.riasec ? '<div style="flex:1;border:1pt solid #E5E7EB;border-radius:8pt;padding:9pt"><div style="font-size:9pt;color:#4B5563">Kode minat kerja (RIASEC)</div><div style="font:800 24pt \'Plus Jakarta Sans\',sans-serif;color:#14213D;letter-spacing:3pt">' + esc(s.riasec.kode) + '</div><b>' + s.riasec.kode.split('').map(function (k) { return INFO_RIASEC[k][0]; }).join(' · ') + '</b></div>' : '') +
      (s.penalaran ? '<div style="flex:1;border:1pt solid #E5E7EB;border-radius:8pt;padding:9pt"><div style="font-size:9pt;color:#4B5563">Penalaran</div><div style="font:800 24pt \'Plus Jakarta Sans\',sans-serif;color:#14213D">' + s.penalaran.total + '</div><b>' + s.penalaran.benar + ' benar dari ' + s.penalaran.jumlah + ' soal</b></div>' : '') + '</div>';
    var riasec = s.riasec ? Object.keys(INFO_RIASEC).map(function (k) { return batangPsi(INFO_RIASEC[k][0], s.riasec.dim[k]); }).join('') + '<div style="margin-top:6pt;font-size:9.5pt">' + s.riasec.kode.split('').map(function (k, i) { return '<div style="margin-bottom:4pt"><b>' + (i + 1) + '. ' + INFO_RIASEC[k][0] + '</b> — ' + INFO_RIASEC[k][1] + ' <span style="color:#4B5563">Contoh pekerjaan: ' + INFO_RIASEC[k][2] + '.</span></div>'; }).join('') + '</div>' : '';
    var nalar = s.penalaran ? Object.keys(s.penalaran.dim).map(function (k) { return batangPsi('Penalaran ' + (M.penalaran.dimensi[k] || k).toLowerCase(), s.penalaran.dim[k]); }).join('') : '';
    var bf = s.bigfive ? ['C', 'A', 'S', 'E', 'O'].filter(function (k) { return s.bigfive.dim[k] !== undefined; }).map(function (k) { var v = s.bigfive.dim[k], inf = INFO_BIGFIVE[k]; return batangPsi(inf[0], v, v >= 60 ? 'Cenderung ' + inf[1] + '.' : v <= 40 ? 'Cenderung ' + inf[2] + '.' : 'Seimbang.'); }).join('') : '';
    var sikap = s.sikap ? Object.keys(s.sikap.dim).map(function (k) { return batangPsi((M.sikap.dimensi[k] || k), s.sikap.dim[k]); }).join('') + batangPsi('Sikap kerja (total)', s.sikap.total) : '';
    var integ = s.integritas ? batangPsi('Sikap integritas', s.integritas.total) + (s.integritas.konsistensi !== null ? batangPsi('Konsistensi jawaban', s.integritas.konsistensi, s.integritas.konsistensi < 60 ? 'Beberapa jawaban saling bertentangan; hasil bagian ini perlu dikonfirmasi lewat wawancara.' : '') : '') : '';
    var komposit = s.komposit ? '<div style="font-size:9.5pt">' + s.komposit.rinci.map(function (r) { var lbl = (KUNCI_BOBOT_PSI.filter(function (b) { return b[0] === r.kunci; })[0] || [0, r.kunci])[1]; return lbl + ' ' + r.nilai + ' × bobot ' + r.bobot; }).join(' · ') + '</div>' : '';
    var catatan = '<div style="margin-top:14pt;border:1pt solid #C9A24B;background:#FFFBEB;border-radius:6pt;padding:8pt;font-size:9pt;-webkit-print-color-adjust:exact;print-color-adjust:exact"><b>Catatan:</b> ' + esc(d.catatan) + ' Hasil ini menggambarkan kecenderungan berdasarkan jawaban pada saat tes dan sebaiknya dipakai bersama wawancara serta pengamatan selama pelatihan.</div>';
    var judulHtml = '<div style="text-align:center;margin:4pt 0 8pt"><b style="font-size:14pt;letter-spacing:.5pt">' + esc(judul.toUpperCase()) + '</b><div style="font-size:9.5pt;color:#4B5563">Rahasia — hanya untuk keperluan pembinaan dan penempatan</div></div>';
    Cetak.buka({ judul: judul + ' — ' + sw.nama, opsi: { orientasi: 'portrait' }, halaman: function () {
      return [kopSurat('', 'surat') + judulHtml + identitas + ringkas + bagian('Minat kerja (RIASEC)', riasec) + bagian('Penalaran', nalar),
        '<div style="font-size:9pt;margin-bottom:6pt"><b>' + esc(sw.nama) + '</b> — ' + esc(judul) + ' (lanjutan)</div>' + bagian('Kepribadian kerja', bf) + bagian('Sikap kerja', sikap) + bagian('Integritas', integ) + bagian('Rincian nilai komposit', komposit) + catatan];
    } });
  }, tampilGalat);
}

/* ================= PSIKOTES: halaman peserta & lembar tes ================= */
Router.daftar('psikotes-saya', {
  judul: 'Psikotes', sub: 'Tes pemetaan potensi', izin: 'psikotes.diri',
  muat: function () { return [['psikotes.saya', {}]]; },
  render: function (ctx) {
    return Q('psikotes.saya', {}, { paksa: true, baru: 30000 }).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = '<div class="kolom jarak-16">' + (d.length ? d.map(function (t) {
        var bisa = t.status === 'Ditugaskan' || t.status === 'Berjalan';
        return '<section class="kartu"><div class="baris antara" style="flex-wrap:wrap;gap:8px"><div><h3>' + esc(t.paket) + '</h3><div class="redup kecil">' + esc(t.modul.join(' · ')) + '</div></div>' + pill(t.status === 'Selesai' ? 'Selesai' : t.status === 'Berjalan' ? 'Berjalan' : t.status === 'Ditugaskan' ? 'Menunggu' : 'Kedaluwarsa') + '</div>' +
          (t.deskripsi ? '<p class="kecil">' + esc(t.deskripsi) + '</p>' : '') +
          '<div class="baris kecil redup mt8" style="gap:16px;flex-wrap:wrap"><span>' + ik('list-checks', 's14') + ' ' + t.jumlah + ' soal</span><span>' + ik('timer', 's14') + ' ' + t.waktu + ' menit</span>' + (t.batas_waktu && bisa ? '<span>' + ik('calendar-days', 's14') + ' Kerjakan sebelum ' + fTgl(t.batas_waktu) + '</span>' : '') + '</div>' +
          (bisa ? '<div class="pita-info kecil mt16">' + ik('info', 's16') + '<span>Siapkan waktu ' + t.waktu + ' menit tanpa gangguan. Jawaban tersimpan otomatis; bila koneksi terputus, Anda bisa melanjutkan. Waktu tetap berjalan sejak tes dimulai.</span></div><button class="btn btn-emas mt16" data-mulai="' + t.id + '">' + ik('play', 's16') + (t.status === 'Berjalan' ? ' Lanjutkan tes' : ' Mulai tes') + '</button>' : '') +
          (t.ringkas && t.ringkas.kode ? '<div class="mt16"><b class="kecil">Minat kerja Anda: <span class="mono" style="font-size:16px">' + esc(t.ringkas.kode) + '</span></b><div class="redup kecil">' + t.ringkas.kode.split('').map(function (k) { return INFO_RIASEC[k][0] + ' — ' + INFO_RIASEC[k][1]; }).join('<br>') + '</div></div>' : t.status === 'Selesai' ? '<p class="redup kecil mt8">Terima kasih. Hasil tes akan disampaikan oleh admin.</p>' : '') + '</section>';
      }).join('') : '<div class="kartu">' + kosong('brain', 'Belum ada tes untuk Anda', 'Tes akan muncul di sini bila admin menugaskannya.') + '</div>') + '</div>';
      ctx.el.onclick = function (e) { var b = e.target.closest('[data-mulai]'); if (b) sibuk(b, function () { return T('psikotes.mulai', { id: b.getAttribute('data-mulai') }).then(function (s) { lembarTesPsi(s, function () { ctx.segarkan(); }); }, tampilGalat); }); };
    });
  }
});
function lembarTesPsi(s, selesai, mode) {
  mode = mode || {};   // v1.4.0: { token } = dikerjakan lewat link pribadi tanpa akun
  var jaw = Object.assign({}, s.jawaban), i = Math.min(s.posisi || 0, s.soal.length - 1), sisa = s.sisa_dtk, kotor = {}, akhirKirim = Date.now(), tutup = false, kirimJalan = false;
  /* v1.4.1: cadangan jawaban di perangkat — tidak hilang walau sinyal putus / halaman tertutup */
  var kunciLokal = 'smsp_tes_' + (mode.token ? String(mode.token).slice(0, 24) : s.id), adaSoal = {};
  s.soal.forEach(function (q) { adaSoal[q.id] = 1; });
  try { var cad = JSON.parse(localStorage.getItem(kunciLokal) || 'null'); if (cad && cad.j) { Object.keys(cad.j).forEach(function (k) { if (adaSoal[k] && jaw[k] !== cad.j[k]) { jaw[k] = kotor[k] = cad.j[k]; } }); if (cad.i > i && cad.i < s.soal.length) i = cad.i; } } catch (e) { }
  var simpanLokal = function () { try { localStorage.setItem(kunciLokal, JSON.stringify({ j: jaw, i: i, t: Date.now() })); } catch (e) { } };
  var el = document.createElement('div'); el.className = 'tes-layar'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Lembar tes');
  document.body.appendChild(el); document.body.style.overflow = 'hidden';
  var keluar = function (e) { if (!tutup) { e.preventDefault(); e.returnValue = ''; } };
  window.addEventListener('beforeunload', keluar);
  var kirim = function (paksa) {
    if ((!Object.keys(kotor).length && !paksa) || (kirimJalan && !paksa)) return Promise.resolve();
    var isi = Object.assign({}, kotor); kotor = {}; akhirKirim = Date.now(); kirimJalan = true;
    // v1.4.1: kirim SEMUA jawaban (bukan hanya yang baru) agar tidak ada yang tertinggal walau ada kiriman yang gagal
    return T(mode.token ? 'publik.tes.jawab' : 'psikotes.jawab', mode.token ? { token: mode.token, jawaban: jaw, posisi: i } : { id: s.id, jawaban: jaw, posisi: i }, { diam: true }).then(function (r) { kirimJalan = false; if (r && r.waktu_habis) akhiri(true); else if (r && r.sisa_dtk !== undefined) sisa = Math.min(sisa, r.sisa_dtk); }, function () { kirimJalan = false; Object.assign(kotor, isi); });
  };
  var akhiri = function (waktuHabis) {
    if (tutup) return; tutup = true; clearInterval(jam);
    el.innerHTML = '<div class="tes-tengah"><div class="sk" style="width:64px;height:64px;border-radius:50%"></div><p>Menyimpan jawaban…</p></div>';
    T(mode.token ? 'publik.tes.selesai' : 'psikotes.selesai', mode.token ? { token: mode.token, jawaban: jaw } : { id: s.id, jawaban: jaw }, { batasMs: 60000 }).then(function (r) {
      try { localStorage.removeItem(kunciLokal); } catch (e) { }
      el.innerHTML = '<div class="tes-tengah"><span class="ubin-ikon hijau" style="width:64px;height:64px">' + ik('circle-check', 's32') + '</span><h2>' + (waktuHabis ? 'Waktu habis — jawaban tersimpan' : 'Tes selesai') + '</h2>' +
        (r.ringkas && r.ringkas.kode ? '<p>Minat kerja Anda: <b class="mono" style="font-size:20px">' + esc(r.ringkas.kode) + '</b></p>' : '<p class="redup">Terima kasih. Hasil akan disampaikan oleh admin.</p>') + '<button class="btn btn-emas" data-x="tutup">Kembali</button></div>';
    }, function (er) { tutup = false; Toast.galat(er.message); gambar(); });
  };
  var modulKe = function (k) { return s.soal[k] && s.soal[k].modul; };
  var gambar = function () {
    var q = s.soal[i], M = s.modul[q.modul], dijawab = Object.keys(jaw).length, awalModul = i === 0 || modulKe(i - 1) !== q.modul;
    var pilihan = q.jenis === 'likert' ? (q.modul === 'riasec' ? LIKERT_PSI.riasec : LIKERT_PSI.lain).map(function (l, k) { return [k + 1, l]; }) : q.opsi.map(function (o, k) { return [k, o]; });
    el.innerHTML = '<div class="tes-atas"><b class="potong">' + esc(s.paket) + '</b><span class="tumbuh"></span><span class="tes-waktu" id="tes-waktu" aria-live="off">' + ik('timer', 's16') + ' <span></span></span><button class="btn btn-garis kecil" data-x="selesai">Selesai</button></div>' +
      '<div class="tes-maju"><i style="width:' + Math.round(dijawab * 100 / s.soal.length) + '%"></i></div>' +
      '<div class="tes-isi"><div class="tes-kartu">' + (awalModul ? '<div class="pita-info kecil mb16">' + ik('info', 's16') + '<span><b>' + esc(M.nama) + '.</b> ' + esc(PETUNJUK_PSI[q.modul] || '') + '</span></div>' : '') +
      '<div class="redup kecil">Soal ' + (i + 1) + ' dari ' + s.soal.length + ' · ' + esc(M.nama) + '</div><h2 class="tes-tanya">' + esc(q.teks) + '</h2>' +
      '<div class="tes-pilih ' + (q.jenis === 'likert' ? 'likert' : '') + '" role="radiogroup">' + pilihan.map(function (p, k) { return '<button type="button" role="radio" aria-checked="' + (jaw[q.id] === p[0]) + '" class="' + (jaw[q.id] === p[0] ? 'dipilih' : '') + '" data-j="' + p[0] + '"><kbd>' + (q.jenis === 'likert' ? k + 1 : 'ABCDEF'[k]) + '</kbd><span>' + esc(p[1]) + '</span></button>'; }).join('') + '</div></div></div>' +
      '<div class="tes-bawah"><button class="btn btn-garis" data-x="mundur"' + (i ? '' : ' disabled') + '>' + ik('arrow-left', 's16') + ' Sebelumnya</button><span class="redup kecil">' + dijawab + ' dijawab</span><button class="btn btn-emas" data-x="maju">' + (i === s.soal.length - 1 ? 'Selesai' : 'Berikutnya ' + ik('arrow-right', 's16')) + '</button></div>';
    tulisWaktu();
  };
  var tulisWaktu = function () { var w = $('#tes-waktu span', el); if (!w) return; var m = Math.floor(sisa / 60), d = sisa % 60; w.textContent = m + ':' + ('0' + d).slice(-2); $('#tes-waktu', el).classList.toggle('mepet', sisa <= 120); };
  var ke = function (n) { i = Math.max(0, Math.min(s.soal.length - 1, n)); gambar(); simpanLokal(); if (Object.keys(kotor).length >= 8 || Date.now() - akhirKirim > 45000) kirim(); };
  var tanyaSelesai = function () {
    var kosongN = s.soal.length - Object.keys(jaw).length;
    konfirmasi('Selesaikan tes?', kosongN ? '<b>' + kosongN + ' soal belum dijawab.</b> Soal yang kosong tidak dinilai. Setelah selesai, jawaban tidak bisa diubah.' : 'Semua soal sudah dijawab. Setelah selesai, jawaban tidak bisa diubah.', { ya: 'Ya, selesai' }).then(function (y) { if (y) akhiri(false); });
  };
  el.addEventListener('click', function (e) {
    var j = e.target.closest('[data-j]'); if (j) { var q = s.soal[i]; jaw[q.id] = kotor[q.id] = Number(j.getAttribute('data-j')); simpanLokal(); $$('[data-j]', el).forEach(function (b) { b.classList.toggle('dipilih', b === j); b.setAttribute('aria-checked', b === j); }); if (i < s.soal.length - 1) setTimeout(function () { ke(i + 1); }, q.jenis === 'likert' ? 180 : 260); else gambar(); return; }
    var x = e.target.closest('[data-x]'); if (!x) return; var a = x.getAttribute('data-x');
    if (a === 'mundur') ke(i - 1); if (a === 'maju') { if (i === s.soal.length - 1) tanyaSelesai(); else ke(i + 1); }
    if (a === 'selesai') tanyaSelesai();
    if (a === 'tutup') { window.removeEventListener('beforeunload', keluar); el.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', tombol); if (selesai) selesai(); }
  });
  var tombol = function (e) {
    if (tutup || document.querySelector('.latar')) return; var q = s.soal[i]; if (!q) return;
    var n = q.jenis === 'likert' ? '12345'.indexOf(e.key) : 'abcdef'.indexOf(String(e.key).toLowerCase());
    if (n > -1) { var b = $$('[data-j]', el)[n]; if (b) b.click(); }
    if (e.key === 'ArrowRight') ke(i + 1); if (e.key === 'ArrowLeft') ke(i - 1);
  };
  document.addEventListener('keydown', tombol);
  var jam = setInterval(function () { if (tutup) return; sisa = Math.max(0, sisa - 1); tulisWaktu(); if (sisa === 0) { kirim(true).then(function () { akhiri(true); }); } else if (Date.now() - akhirKirim > 45000) kirim(); }, 1000);
  document.addEventListener('visibilitychange', function () { if (document.hidden && !tutup) kirim(); });
  gambar();
}

/* ================= TEMPLATE DOKUMEN (contoh Word/Excel → dokumen otomatis) ================= */
var LINGKUP_TPL = [['siswa', 'Per siswa'], ['program', 'Per program (daftar peserta)'], ['umum', 'Umum (diisi manual)'], ['tagihan', 'Per invoice / tagihan'], ['instruktur', 'Per instruktur']];
function bacaBerkasDataUrl(f) { return new Promise(function (ok, gagal) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { gagal(new Error('Berkas tidak bisa dibaca.')); }; r.readAsDataURL(f); }); }
function qrPng(teks, px) {
  /* v1.4.3: QR untuk template Word/Excel digambar per modul (tajam, tanpa pembulatan) dengan tepi putih 4 modul agar pasti terbaca */
  return new Promise(function (ok) {
    try {
      var q = qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(teks))); q.make();
      var n = q.getModuleCount(), m = 4, sel = Math.max(4, Math.floor((px || 240) / (n + 2 * m))), c = document.createElement('canvas'); c.width = c.height = sel * (n + 2 * m);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
      for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + m) * sel, (r + m) * sel, sel, sel);
      ok(c.toDataURL('image/png'));
    } catch (e) { ok(''); }
  });
}
function unduhDataUrl(nama, dataUrl) { var a = document.createElement('a'); a.href = dataUrl; a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 100); }
function unduhTerbit(idBerkas, btn) { return sibuk(btn, function () { return T('tdok.unduh', { id_berkas: idBerkas }, { batasMs: 90000 }).then(function (r) { unduhDataUrl(r.nama, r.data); }, tampilGalat); }); }
Router.daftar('template', {
  judul: 'Template Dokumen', sub: 'Pelatihan / Dokumen dari contoh Word & Excel', izin: ['template.kelola', 'template.cetak'],
  muat: function () { return [['tdok.list', {}]]; },
  render: function (ctx) {
    var kelola = Sesi.boleh('template.kelola'), cetak = Sesi.boleh('template.cetak');
    return Q('tdok.list', {}).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = '<div class="baris antara mb16" style="flex-wrap:wrap;gap:8px"><p class="redup kecil" style="margin:0;max-width:720px">Unggah contoh surat atau daftar dari Word/Excel yang berisi penanda seperti <code>{{NAMA}}</code>. Sistem mengisinya otomatis dari data siswa atau program, lalu menghasilkan PDF, Word, atau Excel. Berkas contoh asli tidak pernah diubah.</p>' +
        (kelola ? '<button class="btn btn-emas" id="tp-unggah">' + ik('file-up', 's16') + ' Unggah contoh</button>' : '') + '</div>' +
        (d.template.length ? '<div class="grid g2" style="gap:16px">' + d.template.map(function (t) {
          var isian = t.bidang.filter(function (b) { return (t.peta[b.kunci] || b.sumber) === 'isian'; }).length;
          return '<section class="kartu"><div class="baris antara" style="gap:8px"><div class="baris" style="gap:10px"><span class="ubin-ikon ' + (t.engine === 'docs' ? 'navy' : t.engine === 'latar' ? 'emas' : 'hijau') + '">' + ik(t.engine === 'docs' ? 'file-text' : t.engine === 'latar' ? 'image' : 'file-spreadsheet') + '</span><div><h3>' + esc(t.nama) + '</h3><div class="redup kecil">' + esc(t.nama_berkas) + ' · versi ' + t.versi + '</div></div></div>' + pill(t.status === 'Siap' ? 'Aktif' : 'Draf') + '</div>' +
            '<div class="baris kecil redup mt16" style="gap:14px;flex-wrap:wrap"><span>' + esc((LINGKUP_TPL.filter(function (l) { return l[0] === t.lingkup; })[0] || [0, t.lingkup])[1]) + '</span><span>' + t.bidang.length + ' penanda' + (isian ? ' · ' + isian + ' diisi manual' : '') + '</span><span>Hasil: ' + t.keluaran.toUpperCase() + '</span><span>' + t.terbit + ' dokumen dibuat</span></div>' +
            '<div class="baris mt16" style="gap:8px;flex-wrap:wrap">' + (cetak && t.status === 'Siap' ? '<button class="btn btn-emas kecil" data-tp-buat="' + t.id + '">' + ik('wand-sparkles', 's14') + ' Buat dokumen</button>' : '') +
            (kelola ? '<button class="btn btn-garis kecil" data-tp-atur="' + t.id + '">' + ik('settings-2', 's14') + (t.status === 'Siap' ? ' Pemetaan' : ' Periksa & kunci') + '</button><button class="btn btn-hantu kecil" data-tp-versi="' + t.id + '">' + ik('upload', 's14') + ' Versi baru</button>' : '') +
            (t.terbit ? '<button class="btn btn-hantu kecil" data-tp-riwayat="' + t.id + '">' + ik('history', 's14') + ' Riwayat</button>' : '') + (kelola ? '<button class="btn btn-hantu kecil" data-tp-hapus="' + t.id + '" aria-label="Hapus template">' + ik('trash-2', 's14') + '</button>' : '') + '</div></section>';
        }).join('') + '</div>' : '<div class="kartu">' + kosong('file-stack', 'Belum ada template', kelola ? 'Unggah contoh Word atau Excel yang berisi penanda {{...}}.' : 'Minta pengelola template mengunggah contoh dokumen.') + '</div>');
      var cari = function (id) { return d.template.filter(function (t) { return t.id === id; })[0]; };
      ctx.el.onclick = function (e) {
        if (e.target.closest('#tp-unggah')) { formUnggahTpl(null, d, ctx); return; }
        var a = e.target.closest('[data-tp-atur]'); if (a) { var ta = cari(a.getAttribute('data-tp-atur')); (ta.engine === 'latar' ? formLatarTpl : formAturTpl)(ta, d, ctx); return; }
        var v = e.target.closest('[data-tp-versi]'); if (v) { formUnggahTpl(cari(v.getAttribute('data-tp-versi')), d, ctx); return; }
        var b = e.target.closest('[data-tp-buat]'); if (b) { formBuatTpl(cari(b.getAttribute('data-tp-buat')), d, ctx); return; }
        var r = e.target.closest('[data-tp-riwayat]'); if (r) { riwayatTpl(cari(r.getAttribute('data-tp-riwayat'))); return; }
        var h = e.target.closest('[data-tp-hapus]'); if (h) konfirmasi('Hapus template?', 'Dokumen yang sudah dibuat tetap tersimpan dan QR-nya tetap bisa diverifikasi.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('tdok.hapus', { id: h.getAttribute('data-tp-hapus') }).then(function () { ctx.segarkan(); }, tampilGalat); });
      };
    });
  }
});
function formUnggahTpl(t, d, ctx) {
  var m = Modal.buka({ judul: t ? 'Versi baru: ' + t.nama : 'Unggah contoh dokumen', lebar: 'lebar', isi: '<div class="kolom jarak-16">' +
    (t ? '' : '<div class="grid g2" style="gap:12px"><div class="isian"><label>Nama template</label><input class="inp" id="tu-nama" data-kapital placeholder="Kosong = dari nama berkas"></div><div class="isian"><label>Dipakai untuk</label><select class="inp" id="tu-lingkup"><option value="">Otomatis</option>' + LINGKUP_TPL.map(function (l) { return '<option value="' + l[0] + '">' + l[1] + '</option>'; }).join('') + '</select></div></div>') +
    '<label class="unggah" style="cursor:pointer"><span class="pratinjau">' + ik('file-up') + '</span><span class="tumbuh"><b class="kecil" style="font-size:13px">Word (.docx), Excel (.xlsx), gambar (JPG/PNG), atau PDF</b><br><span class="redup kecil" id="tu-info">Maksimal 10 MB. Gambar & PDF menjadi latar: isian diletakkan di atasnya.</span></span><input type="file" id="tu-berkas" accept=".docx,.doc,.xlsx,.xls,.png,.jpg,.jpeg,.pdf" hidden></label>' +
    '<details open><summary class="tebal kecil">Cara menulis penanda</summary><div class="kecil" style="line-height:1.7;margin-top:6px">Ketik penanda di tempat yang ingin diisi, misalnya <code>{{NAMA}}</code>, <code>{{TTL}}</code>, <code>{{PROGRAM}}</code>, <code>{{PERIODE}}</code>, <code>{{NOMOR}}</code>, <code>{{TANGGAL}}</code>, <code>{{PENANDA_TANGAN}}</code>.<br>' +
      'Pengubah: <code>{{NAMA|kapital}}</code> · <code>{{TANGGAL_LAHIR|tanggal}}</code> · <code>{{BIAYA|rupiah}}</code> · <code>{{BIAYA|terbilang:rupiah}}</code> · <code>{{NILAI|bawaan:-}}</code><br>' +
      'Gambar (sendirian di satu sel/baris): <code>{{QR}}</code> <code>{{LOGO}}</code> <code>{{TTD}}</code> <code>{{STEMPEL}}</code> <code>{{FOTO}}</code>. Besarnya bisa ditulis langsung, mis. <code>{{TTD|45mm}}</code> atau <code>{{LOGO|3cm}}</code>, atau diatur saat membuat dokumen.<br>' +
      'Daftar peserta: di baris tabel pertama peserta tulis <code>{{#PESERTA}}{{NO}}</code> di sel pertama lalu <code>{{NAMA}}</code>, <code>{{NIK_SAMAR}}</code>, dst. di sel lain. Baris itu diulang untuk setiap peserta.<br>' +
      'Penanda yang tidak dikenali sistem (mis. <code>{{NILAI_UJIAN}}</code>) akan diisi manual saat membuat dokumen.</div></details></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="tu-ok" disabled>' + ik('upload', 's16') + ' Unggah & pindai</button>' });
  var data = null, nama = '', latar = null;
  $('#tu-berkas', m.el).onchange = function () {
    var f = this.files[0]; if (!f) return;
    if (!/\.(docx?|xlsx?|png|jpe?g|pdf)$/i.test(f.name)) { Toast.galat('Pilih berkas Word, Excel, JPG/PNG, atau PDF.'); return; }
    if (f.size > 10 * 1048576) { Toast.galat('Berkas lebih dari 10 MB.'); return; }
    if (/\.(png|jpe?g|pdf)$/i.test(f.name)) {   // v1.3.0: gambar/PDF → latar (PDF halaman 1 diubah ke gambar di perangkat)
      latar = null; $('#tu-ok', m.el).disabled = true; $('#tu-info', m.el).textContent = 'Menyiapkan gambar…';
      olahLatar(f, function (t) { $('#tu-info', m.el).textContent = t; }).then(function (g) { latar = g; data = g.data; nama = f.name; $('#tu-info', m.el).textContent = f.name + ' · ' + g.w + '×' + g.h + ' px · latar ' + (g.w > g.h ? 'landscape' : 'portrait'); $('#tu-ok', m.el).disabled = false; }, function (er) { $('#tu-info', m.el).textContent = er.message; Toast.galat(er.message); });
      return;
    }
    latar = null;
    bacaBerkasDataUrl(f).then(function (u) { data = u; nama = f.name; $('#tu-info', m.el).textContent = f.name + ' · ' + Math.round(f.size / 1024) + ' KB'; $('#tu-ok', m.el).disabled = false; });
  };
  $('#tu-ok', m.el).onclick = function () {
    var p = { id: t ? t.id : undefined, nama_berkas: nama, berkas: data };
    if (latar) { p.nama_berkas = nama.replace(/\.\w+$/, '') + '.jpg'; p.nama_asli = nama; p.asal = /\.pdf$/i.test(nama) ? 'pdf' : 'gambar'; p.orientasi = latar.w > latar.h ? 'landscape' : 'portrait'; }
    if (t && latar && t.engine !== 'latar') { Toast.galat('Versi baru harus berjenis sama dengan template ini (Word/Excel).'); return; }
    if (t && !latar && t.engine === 'latar') { Toast.galat('Versi baru template berlatar harus berupa gambar atau PDF.'); return; }
    if (!t) { p.nama = $('#tu-nama', m.el).value.trim(); p.lingkup = $('#tu-lingkup', m.el).value || undefined; }
    sibuk(this, function () { return T('tdok.unggah', p, { batasMs: 180000 }).then(function (r) { m.tutup(); if (r.engine === 'latar') { Toast.sukses('Latar tersimpan. Letakkan isian di atas gambar.'); formLatarTpl(r, d, ctx); return; } Toast.sukses(r.bidang.length + ' penanda ditemukan. Periksa pemetaannya.'); formAturTpl(r, d, ctx); }, tampilGalat); });
  };
}
function formAturTpl(t, d, ctx) {
  var sumber = d.sumber, opsiSumber = function (lingkup, pilih) {
    var grupBoleh = { siswa: ['siswa', 'program'], program: ['siswa', 'program'], tagihan: ['tagihan', 'siswa', 'program'], instruktur: ['instruktur', 'siswa', 'program'] }[lingkup] || [];
    var boleh = sumber.filter(function (s) { return s.lingkup === 'umum' || grupBoleh.indexOf(s.lingkup) > -1; });
    return '<option value="isian"' + (pilih === 'isian' ? ' selected' : '') + '>✎ Diisi manual saat membuat</option>' + ['umum', 'tagihan', 'instruktur', 'siswa', 'program'].map(function (g) { var x = boleh.filter(function (s) { return s.lingkup === g; }); return x.length ? '<optgroup label="' + { umum: 'Umum & penanda tangan', siswa: lingkup === 'instruktur' ? 'Data diri instruktur' : 'Data siswa' + (lingkup === 'program' ? ' (baris peserta)' : ''), program: 'Data program', tagihan: 'Data invoice', instruktur: 'Data instruktur' }[g] + '">' + x.map(function (s) { return '<option value="' + s.kunci + '"' + (s.kunci === pilih ? ' selected' : '') + '>' + esc(s.label) + (s.gambar ? ' (gambar)' : '') + '</option>'; }).join('') + '</optgroup>' : ''; }).join('');
  };
  var m = Modal.buka({ judul: 'Pemetaan penanda: ' + t.nama, lebar: 'sangat-lebar', isi: '<div class="grid g3 mb16" style="gap:12px"><div class="isian"><label>Nama template</label><input class="inp" id="ta-nama" data-kapital value="' + esc(t.nama) + '"></div>' +
    '<div class="isian"><label>Dipakai untuk</label><select class="inp" id="ta-lingkup">' + LINGKUP_TPL.map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === t.lingkup ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('') + '</select></div>' +
    '<div class="isian"><label>Hasil</label><select class="inp" id="ta-keluaran">' + opsiKeluaranTpl(t).map(function (k) { return '<option value="' + k[0] + '"' + (k[0] === t.keluaran ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></div></div>' +
    (t.blokPeserta ? '<div class="pita-info kecil mb16">' + ik('info', 's16') + '<span>Ada baris <code>{{#PESERTA}}</code>: baris itu diulang untuk setiap peserta program.</span></div>' : '') +
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Penanda di berkas</th><th>Diisi dengan</th></tr></thead><tbody id="ta-baris"></tbody></table></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-hantu" id="ta-draf">Simpan sebagai draf</button><button class="btn btn-emas" id="ta-kunci">' + ik('lock', 's16') + ' Simpan & kunci</button>' });
  var gambar = function () {
    var lk = $('#ta-lingkup', m.el).value;
    $('#ta-baris', m.el).innerHTML = t.bidang.map(function (b) { var pilih = t.peta[b.kunci] || b.sumber; return '<tr><td><code>{{' + esc(b.kunci) + (b.pengubah.length ? '|' + esc(b.pengubah.join('|')) : '') + '}}</code></td><td><select class="inp kecil" data-peta="' + esc(b.kunci) + '">' + opsiSumber(lk, pilih) + '</select></td></tr>'; }).join('');
  };
  gambar(); $('#ta-lingkup', m.el).onchange = function () { $$('[data-peta]', m.el).forEach(function (s) { t.peta[s.getAttribute('data-peta')] = s.value; }); gambar(); };
  var simpan = function (kunci, btn) {
    var peta = {}; $$('[data-peta]', m.el).forEach(function (s) { peta[s.getAttribute('data-peta')] = s.value; });
    sibuk(btn, function () { return T('tdok.atur', { id: t.id, nama: $('#ta-nama', m.el).value.trim(), lingkup: $('#ta-lingkup', m.el).value, keluaran: $('#ta-keluaran', m.el).value, peta: peta, kunci: kunci }).then(function () { m.tutup(); Toast.sukses(kunci ? 'Template dikunci dan siap dipakai.' : 'Disimpan sebagai draf.'); ctx.segarkan(); }, tampilGalat); });
  };
  $('#ta-kunci', m.el).onclick = function () { simpan(true, this); }; $('#ta-draf', m.el).onclick = function () { simpan(false, this); };
}
/** v1.4.3: besar gambar di template Word/Excel (mm) — [label, ukuran bawaan] */
var UKURAN_GBR_TPL = { TTD: ['Tanda tangan', 38.8], STEMPEL: ['Stempel', 31.8], LOGO: ['Logo', 21.2], QR: ['QR', 25.4], FOTO: ['Pas foto', 30] };
function formBuatTpl(t, d, ctx) {
  var pakai = function (k) { return t.bidang.some(function (b) { return (t.peta[b.kunci] || b.sumber) === k; }); };
  var gbrDipakai = Object.keys(UKURAN_GBR_TPL).filter(pakai);
  var isian = t.bidang.filter(function (b) { return (t.peta[b.kunci] || b.sumber) === 'isian'; });
  var butuhTtd = ['PENANDA_TANGAN', 'JABATAN', 'TTD', 'STEMPEL'].some(pakai) || (t.elemen || []).some(function (e) { return e.jenis === 'ttd' || e.jenis === 'stempel'; }), butuhProg = (t.lingkup === 'siswa' || t.lingkup === 'instruktur') && d.sumber.some(function (s) { return s.lingkup === 'program' && pakai(s.kunci); });
  var m = Modal.buka({ judul: 'Buat dokumen: ' + t.nama, lebar: 'sangat-lebar', isi: '<div class="kolom jarak-16">' +
    (t.lingkup === 'umum' ? '' : '<div><b class="kecil">' + ({ program: 'Pilih program', tagihan: 'Pilih invoice', instruktur: 'Pilih instruktur' }[t.lingkup] || 'Pilih siswa') + ' <span class="redup">(maks. 50)</span></b><div class="baris mt8" style="gap:8px;flex-wrap:wrap"><select class="inp kecil" id="tb-prog" style="max-width:340px"><option value="">Memuat…</option></select>' + (t.lingkup === 'siswa' || t.lingkup === 'tagihan' || t.lingkup === 'instruktur' ? '<input class="inp kecil" id="tb-cari" placeholder="Cari nama…" style="max-width:220px">' : '') + '</div><div id="tb-subjek" class="daftar-cek mt8"></div><div class="redup kecil mt8" id="tb-jml"></div></div>') +
    (isian.length ? '<div><b class="kecil">Isian manual</b><div class="grid g2 mt8" style="gap:10px">' + isian.map(function (b) { return '<div class="isian"><label>' + esc(b.kunci.replace(/_/g, ' ').toLowerCase().replace(/^\w/, function (c) { return c.toUpperCase(); })) + '</label><input class="inp" data-isian="' + esc(b.kunci) + '"></div>'; }).join('') + '</div><div class="redup kecil mt8">Nilai yang sama dipakai untuk semua dokumen yang dibuat sekarang.</div></div>' : '') +
    (butuhTtd ? '<div class="isian"><label>Penanda tangan</label><select class="inp" id="tb-ttd"><option value="">Memuat…</option></select></div>' : '') +
    (t.engine !== 'latar' && gbrDipakai.length ? '<div><b class="kecil">Besar gambar (mm)</b> <span class="redup kecil">Kosongkan = ' + (t.engine === 'sheets' ? 'ukuran asli gambar' : 'ukuran bawaan') + '. Ukuran ini disimpan untuk template ini.</span><div class="baris bungkus mt8" style="gap:10px">' +
      gbrDipakai.map(function (k) { return '<label class="isian" style="width:118px;margin:0"><span class="kecil">' + UKURAN_GBR_TPL[k][0] + '</span><input class="inp kecil" type="number" min="5" max="200" step="0.5" data-ukg="' + k + '" value="' + esc((t.ukuran_gambar || {})[k] || '') + '" placeholder="' + (t.engine === 'sheets' ? 'asli' : UKURAN_GBR_TPL[k][1]) + '"></label>'; }).join('') + '</div></div>' : '') +
    '<div class="grid g2" style="gap:12px"><div class="isian"><label>Hasil</label><select class="inp" id="tb-keluaran">' + opsiKeluaranTpl(t).map(function (k) { return '<option value="' + k[0] + '"' + (k[0] === t.keluaran ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></div>' +
    (t.lingkup === 'umum' ? '' : '<label class="cek" style="align-self:end"><input type="checkbox" id="tb-gabung"> Gabungkan menjadi satu berkas</label>') + '</div>' +
    '<div id="tb-hasil"></div></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Tutup</button><button class="btn btn-emas" id="tb-ok">' + ik('wand-sparkles', 's16') + ' Buat dokumen</button>' });
  var ukuranGbrDipilih = function () { if (t.engine === 'latar' || !gbrDipakai.length) return undefined; var o = {}; $$('[data-ukg]', m.el).forEach(function (x) { o[x.getAttribute('data-ukg')] = Number(x.value) || 0; }); return o; };
  var pilih = new Set(), daftarSubjek = [];
  var gambarSubjek = function () {
    var w = $('#tb-subjek', m.el); if (!w) return; var q = ($('#tb-cari', m.el) || {}).value || '';
    var tampil = daftarSubjek.filter(function (x) { return !q || x.nama.toLowerCase().indexOf(q.toLowerCase()) > -1; }).slice(0, 300);
    w.innerHTML = tampil.length ? tampil.map(function (x) { return '<label class="cek"><input type="checkbox" data-sbj="' + x.id + '"' + (pilih.has(x.id) ? ' checked' : '') + '> ' + esc(x.nama) + (x.ket ? ' <span class="redup kecil">' + esc(x.ket) + '</span>' : '') + '</label>'; }).join('') : '<span class="redup kecil">Tidak ada data.</span>';
    $('#tb-jml', m.el).textContent = pilih.size + ' dipilih';
  };
  if (t.lingkup !== 'umum') {
    Q('program.list', {}).then(function (prog) {
      var sel = $('#tb-prog', m.el);
      if (t.lingkup === 'program') { sel.outerHTML = ''; daftarSubjek = prog.map(function (p) { return { id: p.id, nama: p.nama, ket: fTgl(p.mulai, 'pendek') + ' · ' + (p.status || '') }; }); gambarSubjek(); return; }
      if (t.lingkup === 'tagihan') { sel.outerHTML = ''; Q('tagihan.list', {}).then(function (tg) { daftarSubjek = (tg.baris || []).filter(function (x) { return x.status !== 'Dibatalkan' && x.status !== 'Draf'; }).map(function (x) { return { id: x.id, nama: (x.nomor || x.id) + ' · ' + x.nama_siswa, ket: fRp(x.total) + ' · ' + x.status }; }); gambarSubjek(); }, tampilGalat); return; }
      if (t.lingkup === 'instruktur') {
        sel.innerHTML = opsiProgram(prog, '', butuhProg ? 'Pilih program (untuk data program)' : 'Tanpa data program'); if (!butuhProg) sel.style.display = 'none';
        Q('instruktur.list', {}).then(function (ins) { daftarSubjek = ins.filter(function (x) { return x.status !== 'Nonaktif'; }).map(function (x) { return { id: x.id, nama: x.nama, ket: x.no_hp || '' }; }); gambarSubjek(); }, tampilGalat);
        sel.onchange = function () { var pr = prog.filter(function (x) { return x.id === sel.value; })[0]; if (pr && pr.id_instruktur && !pilih.size) { pilih.add(pr.id_instruktur); gambarSubjek(); } };
        return;
      }
      sel.innerHTML = opsiProgram(prog, '', 'Semua siswa (atau pilih program)');
      var muat = function () {
        var idp = sel.value; pilih.clear();
        (idp ? Q('program.get', { id: idp }).then(function (pr) { return (pr.peserta_list || []).map(function (s) { return { id: s.id, nama: s.nama, ket: s.status }; }); }) : Q('siswa.list', {}).then(function (r) { return barisSiswa(r).map(function (s) { return { id: s.id, nama: s.nama, ket: s.kab_kota || '' }; }); }))
          .then(function (x) { daftarSubjek = x; if (idp) x.forEach(function (s) { pilih.add(s.id); }); gambarSubjek(); });
      };
      sel.onchange = muat; muat();
    });
    m.el.addEventListener('change', function (e) { var c = e.target.closest('[data-sbj]'); if (!c) return; var id = c.getAttribute('data-sbj'); if (c.checked) { if (pilih.size >= 50) { c.checked = false; Toast.galat('Maksimal 50 dokumen sekali buat.'); return; } pilih.add(id); } else pilih.delete(id); $('#tb-jml', m.el).textContent = pilih.size + ' dipilih'; });
    var ci = $('#tb-cari', m.el); if (ci) ci.oninput = debounce(gambarSubjek, 200);
  }
  if (butuhTtd) Q('ttd.list', {}).then(function (l) { $('#tb-ttd', m.el).innerHTML = '<option value="">Tanpa penanda tangan</option>' + l.map(function (x) { return '<option value="' + esc(x.id) + '">' + (x.milik === 'saya' ? 'Tanda tangan saya · ' + esc(x.jabatan) : esc(x.nama + ' · ' + x.jabatan)) + '</option>'; }).join(''); }, function () { $('#tb-ttd', m.el).innerHTML = '<option value="">Tanpa penanda tangan</option>'; });
  $('#tb-ok', m.el).onclick = function () {
    var ids = Array.from(pilih); if (t.lingkup !== 'umum' && !ids.length) { Toast.galat(t.lingkup === 'program' ? 'Pilih program.' : 'Pilih siswa.'); return; }
    var nilai = {}; $$('[data-isian]', m.el).forEach(function (x) { nilai[x.getAttribute('data-isian')] = x.value.trim(); });
    var gabung = !!($('#tb-gabung', m.el) || {}).checked, btn = this, hasil = $('#tb-hasil', m.el);
    if (t.engine === 'latar') { var pe = $('#tb-prog', m.el); buatLatarTpl(t, { ids: ids, isian: nilai, id_penanda_tangan: butuhTtd ? $('#tb-ttd', m.el).value : '', id_program: butuhProg && pe ? pe.value : '' }, btn, hasil, m); return; }   // v1.3.0
    sibuk(btn, function () {
      hasil.innerHTML = '<div class="pita-info kecil">' + ik('loader', 's16') + '<span>Menyiapkan nomor & kode verifikasi…</span></div>';
      return T('tdok.siapkan', { id: t.id, ids: ids, gabung: gabung }).then(function (r) {
        hasil.innerHTML = '<div class="pita-info kecil">' + ik('loader', 's16') + '<span>Membuat ' + r.dokumen.length + ' dokumen di Google Drive… Ini bisa memakan waktu beberapa detik per dokumen.</span></div>';
        return Promise.all(pakai('QR') ? r.dokumen.map(function (x) { return qrPng(urlVerifikasi(x.kode)); }) : []).then(function (qr) {
          var mapQr = {}; r.dokumen.forEach(function (x, i) { if (qr[i]) mapQr[x.id] = qr[i]; });
          var progEl = $('#tb-prog', m.el);
          return T('tdok.buat', { id: t.id, ids_terbit: r.dokumen.map(function (x) { return x.id; }), qr: mapQr, isian: nilai, gabung: gabung, keluaran: $('#tb-keluaran', m.el).value, id_penanda_tangan: butuhTtd ? $('#tb-ttd', m.el).value : '', id_program: butuhProg && progEl ? progEl.value : '',
            ukuran: ukuranGbrDipilih(), basis: location.origin + location.pathname }, { batasMs: 330000 });
        });
      }).then(function (h) {
        hasil.innerHTML = '<div class="pita-sukses kecil mb8">' + ik('circle-check', 's16') + ' <span>' + h.berkas.length + ' berkas siap diunduh.</span></div><div class="kolom" style="gap:6px">' + h.berkas.map(function (b) { return '<div class="baris antara kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis);padding:8px 12px"><span class="potong">' + esc(b.judul) + (b.nomor ? ' <span class="redup kecil">' + esc(b.nomor) + '</span>' : '') + '</span><button class="btn btn-garis kecil" data-unduh-tb="' + b.id_berkas + '">' + ik('download', 's14') + ' ' + h.keluaran.toUpperCase() + '</button></div>'; }).join('') + '</div>';
        hasil.onclick = function (e) { var u = e.target.closest('[data-unduh-tb]'); if (u) unduhTerbit(u.getAttribute('data-unduh-tb'), u); };
        Data.setelahTulis();
      }, function (er) { hasil.innerHTML = '<div class="galat-pil">' + ik('circle-alert') + esc(er.message) + '</div>'; throw er; });
    }).catch(function () { });
  };
}
function riwayatTpl(t) {
  var m = Modal.buka({ judul: 'Riwayat: ' + t.nama, lebar: 'lebar', isi: '<div class="sk" style="height:200px"></div>' });
  Q('tdok.terbit', { id_template: t.id }, { paksa: true }).then(function (d) {
    var st = { hal: 1 }, w = m.el.querySelector('.modal-isi');
    var gambar = function () { w.innerHTML = tabel({ baris: d, hal: st.hal, per: 15, satuan: 'dokumen', kolom: [{ label: 'Nomor', render: function (r) { return esc(r.nomor || '–'); } }, { label: 'Judul', k: 'judul' }, { label: 'Dibuat', render: function (r) { return fTgl(String(r.dibuat).slice(0, 10), 'pendek') + ' <span class="redup kecil">' + esc(r.penerbit) + '</span>'; } }, { label: 'Unduh', kls: 'aksi', render: function (r) { return '<button class="aksi-pil" data-unduh-tb="' + r.id_berkas + '">' + esc(String(r.keluaran || '').toUpperCase()) + '</button>'; } }] }); };
    ikatTabel(w, st, { gambar: gambar }); w.addEventListener('click', function (e) { var u = e.target.closest('[data-unduh-tb]'); if (u) unduhTerbit(u.getAttribute('data-unduh-tb'), u); });
    gambar();
  }, tampilGalat);
}
