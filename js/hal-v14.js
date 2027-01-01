/* =========================================================
   hal-v14.js — v1.4.0 (tambahan; tampilan & data lama tidak diubah)
   Psikotes link pribadi · notifikasi · absensi foto · penempatan orang baru · corak batik ·
   kop dari gambar/Word · persetujuan stempel & tanda tangan · pilih kolom export · rapikan Google Sheet
   ========================================================= */
'use strict';
aksiBaca('publik.tes notif.saya stempel.izin stempel.persetujuan stempel.arsip contoh.info');
function alamatDasar() { return location.origin + location.pathname.replace(/index\.html$/i, ''); }

/* =====================================================================
 * 1. PSIKOTES — tugaskan (hanya yang dicentang), link pribadi, pantau
 * =================================================================== */
formTugaskanPsi = function (p, ctx) {
  var kanal = 'keduanya';
  var m = Modal.buka({ judul: 'Tugaskan: ' + p.nama, lebar: 'lebar', isi: '<div class="kolom jarak-16">' +
    '<div class="pita-info kecil">' + ik('info', 's16') + '<span>Pilih program, lalu <b>centang nama peserta</b> yang akan mengerjakan. Hanya nama yang dicentang yang ditugaskan. Peserta mengerjakan lewat <b>link pribadi</b> (tanpa akun) atau menu <b>Psikotes</b> bila punya akun. Tugas tampil di tab <b>Hasil tes</b> dengan status <b>Menunggu dikerjakan</b>.</span></div>' +
    '<div class="grid g2" style="gap:12px"><div class="isian"><label>' + esc(istilah('PROGRAM')) + '</label><select class="inp" id="tg-prog"><option value="">Memuat…</option></select></div>' +
    '<div class="isian"><label>Batas mengerjakan</label><input class="inp" type="date" id="tg-batas" value="' + tambahHariYmd(App.sekarang().ymd, 7) + '"></div></div>' +
    '<div id="tg-peserta" class="redup kecil">Pilih program untuk melihat pesertanya.</div>' +
    '<div class="kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis);padding:12px 14px"><label class="cek"><input type="checkbox" id="tg-kirim" checked> <b>Kirim link tes pribadi ke peserta</b></label>' +
    '<div class="segmen mt8" id="tg-kanal"><button type="button" data-kn="keduanya" class="aktif">Email & WhatsApp</button><button type="button" data-kn="email">Email</button><button type="button" data-kn="wa">WhatsApp</button></div>' +
    '<p class="redup kecil mt8" style="margin-bottom:0">Pesan berisi nama, program, durasi, batas waktu, dan link pribadi (template "Link psikotes peserta" di Blast & Pesan → Template). Link juga bisa disalin per orang di tab Hasil tes.</p></div></div>',
    kaki: '<span class="redup kecil tumbuh" id="tg-n">0 dipilih</span><button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="tg-ok" disabled>' + ik('send', 's16') + ' Tugaskan</button>' });
  var hitung = function () { var n = $$('[data-tgs]:checked', m.el).length; $('#tg-n', m.el).textContent = n + ' dipilih'; $('#tg-ok', m.el).disabled = !n; $('#tg-ok', m.el).innerHTML = ik('send', 's16') + (n ? ' Tugaskan ' + n + ' peserta' : ' Tugaskan'); };
  $('#tg-kanal', m.el).onclick = function (e) { var b = e.target.closest('[data-kn]'); if (!b) return; kanal = b.getAttribute('data-kn'); $$('[data-kn]', m.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); };
  $('#tg-kirim', m.el).onchange = function () { $('#tg-kanal', m.el).style.opacity = this.checked ? '' : '.45'; };
  Q('program.list', {}).then(function (prog) {
    $('#tg-prog', m.el).innerHTML = opsiProgram(prog.filter(function (x) { return x.status !== 'Draf'; }), '', 'Pilih program…');
    $('#tg-prog', m.el).onchange = function () {
      var id = this.value, w = $('#tg-peserta', m.el); hitung(); if (!id) { w.innerHTML = ''; return; }
      w.innerHTML = '<div class="sk" style="height:120px"></div>';
      Q('program.get', { id: id }).then(function (pr) {
        var ps = (pr.peserta_list || []).filter(function (s) { return !/ditolak|mengundurkan/i.test(s.status || ''); });
        w.innerHTML = ps.length ? '<div class="baris antara mb8"><b class="kecil">' + ps.length + ' peserta</b><label class="cek kecil"><input type="checkbox" id="tg-semua"> Pilih semua</label></div><input class="inp kecil mb8" id="tg-cari" placeholder="Cari nama…"><div class="daftar-cek" id="tg-daftar">' +
          ps.map(function (s) { return '<label class="cek" data-nm="' + esc(String(s.nama).toLowerCase()) + '"><input type="checkbox" data-tgs="' + s.id + '"> ' + esc(s.nama) + ' <span class="redup kecil">' + esc(s.status || '') + '</span></label>'; }).join('') + '</div>' : kosong('users', 'Belum ada peserta', '');
        var se = $('#tg-semua', w); if (se) se.onchange = function () { $$('#tg-daftar label', w).forEach(function (l) { if (l.style.display !== 'none') $('input', l).checked = se.checked; }); hitung(); };
        var ca = $('#tg-cari', w); if (ca) ca.oninput = function () { var q = this.value.toLowerCase(); $$('#tg-daftar label', w).forEach(function (l) { l.style.display = !q || l.getAttribute('data-nm').indexOf(q) > -1 ? '' : 'none'; }); };
        w.onchange = function (e) { if (e.target.hasAttribute('data-tgs')) hitung(); };
        hitung();
      });
    };
  });
  $('#tg-ok', m.el).onclick = function () {
    var ids = $$('[data-tgs]:checked', m.el).map(function (c) { return c.getAttribute('data-tgs'); }); if (!ids.length) { Toast.galat('Centang minimal satu peserta.'); return; }
    var kirim = $('#tg-kirim', m.el).checked ? kanal : '';
    sibuk(this, function () { return T('psikotes.tugaskan', { id_paket: p.id, ids: ids, id_program: $('#tg-prog', m.el).value, batas: $('#tg-batas', m.el).value, kirim: kirim, basis: alamatDasar() }, { batasMs: 90000 }).then(function (r) { m.tutup(); hasilKirimPsi(r, ctx, true); }, tampilGalat); });
  };
};
/** Ringkasan setelah menugaskan / mengirim link: di mana tugas muncul, berapa pesan antre, siapa yang belum terkirim. */
function hasilKirimPsi(r, ctx, baru) {
  var k = r.kirim || (baru ? null : r), isi = '';
  if (baru) isi += '<div class="pita-info kecil">' + ik('circle-check', 's16') + '<span><b>' + r.ditugaskan + ' peserta ditugaskan</b>' + (r.dilewati ? ', ' + r.dilewati + ' dilewati karena sudah punya tugas paket ini' : '') + '. Batas ' + fTgl(r.batas) + '. Pantau di <b>Psikotes → Hasil tes</b> dengan status <b>Menunggu dikerjakan</b>; peserta berakun juga mendapat notifikasi di menu Psikotes.</span></div>';
  if (k) {
    isi += '<div class="mt16"><b class="kecil">Pengiriman link</b><p class="kecil" style="margin:4px 0">' + (k.antri ? '<b>' + k.antri + ' pesan</b> masuk antrean dan terkirim dalam beberapa menit.' : 'Tidak ada pesan otomatis yang diantrekan.') + '</p>' +
      (!k.email_aktif && !k.wa_otomatis && !k.wa_tombol ? '<div class="pita-peringatan kecil">' + ik('triangle-alert', 's16') + '<span>Email dan WhatsApp otomatis belum aktif (Pengaturan → Email & WhatsApp). Salin link per orang dari tab Hasil tes.</span></div>' : '') +
      (k.tanpa_alamat ? '<div class="pita-peringatan kecil mt8">' + ik('triangle-alert', 's16') + '<span>Alamat web aplikasi belum diisi (Pengaturan → Identitas → Alamat web aplikasi).</span></div>' : '') +
      (k.tanpa && k.tanpa.length ? '<div class="mt8 kecil"><b>Belum terkirim (' + k.tanpa.length + '):</b><ul style="margin:4px 0 0 18px;padding:0">' + k.tanpa.slice(0, 30).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' : '') +
      (k.tombol && k.tombol.length ? '<div class="mt8"><b class="kecil">Kirim lewat WhatsApp (satu klik per orang):</b><div class="baris bungkus mt8" style="gap:6px">' + k.tombol.map(function (t) { return '<a class="btn btn-garis kecil" target="_blank" rel="noopener" href="' + esc(t.url) + '">' + ik('send', 's14') + ' ' + esc(t.nama) + '</a>'; }).join('') + '</div></div>' : '') + '</div>';
  }
  var m = Modal.buka({ judul: baru ? 'Tugas psikotes terkirim' : 'Link tes dikirim', isi: isi, kaki: '<button class="btn btn-garis" data-tutup>Tutup</button><button class="btn btn-emas" id="hk-lihat">' + ik('clipboard-check', 's16') + ' Lihat di Hasil tes</button>' });
  $('#hk-lihat', m.el).onclick = function () { m.tutup(); ctx.st.tab = 'hasil'; ctx.st.fh = { status: 'Ditugaskan', id_paket: '' }; ctx.st.hal = 1; history.replaceState(null, '', '#/psikotes?tab=hasil'); ctx.segarkan(); };
}
var LABEL_STATUS_PSI = { Selesai: 'Selesai', Berjalan: 'Sedang dikerjakan', Ditugaskan: 'Menunggu dikerjakan', Kedaluwarsa: 'Kedaluwarsa' };
tabHasilPsi = function (el, ctx) {
  var st = ctx.st; st.fh = st.fh || { status: 'Selesai', id_paket: '' }; st.hal = st.hal || 1;
  return Promise.all([Q('psikotes.paket.list', {}), Q('psikotes.sesi.list', {})]).then(function (h) {
    if (ctx.basi()) return;
    var paket = h[0].paket, semua = h[1], lihat = Sesi.boleh('psikotes.hasil'), kelola = Sesi.boleh('psikotes.kelola');
    var hit = {}; semua.forEach(function (r) { hit[r.status] = (hit[r.status] || 0) + 1; });
    var saring = function () { return semua.filter(function (r) { return (!st.fh.status || r.status === st.fh.status) && (!st.fh.id_paket || r.id_paket === st.fh.id_paket); }); };
    var gambar = function () {
      var baris = saring(), tunggu = baris.filter(function (r) { return r.status === 'Ditugaskan' || r.status === 'Berjalan'; });
      $('#ph-massal', el).innerHTML = kelola && tunggu.length ? '<button class="btn btn-garis kecil" id="ph-kirim-semua">' + ik('send', 's14') + ' Kirim link ke ' + tunggu.length + ' peserta yang belum selesai</button>' : '';
      $('#ph-tbl', el).innerHTML = tabel({ baris: baris, hal: st.hal, satuan: 'peserta', kolom: [
        { label: 'Nama', render: function (r) { return namaKlik(r.nama, r.id_siswa); } }, { label: 'Paket', k: 'paket' }, { label: 'Program', k: 'program' },
        { label: 'Status', render: function (r) { return pill(r.status === 'Selesai' ? 'Selesai' : r.status === 'Berjalan' ? 'Berjalan' : r.status === 'Kedaluwarsa' ? 'Kedaluwarsa' : 'Menunggu') + (r.link_dikirim && r.status !== 'Selesai' ? '<div class="redup kecil" title="Link dikirim">' + ik('send', 's14') + ' ' + esc(String(r.link_dikirim).slice(0, 16)) + '</div>' : ''); } },
        { label: 'Kode minat', render: function (r) { return r.kode ? '<b class="mono">' + esc(r.kode) + '</b>' : '–'; } },
        { label: 'Komposit', angka: true, render: function (r) { return r.komposit === null || r.komposit === undefined ? '–' : '<b>' + r.komposit + '</b> <span class="redup kecil">' + esc(r.kategori || '') + '</span>'; } },
        { label: 'Selesai', render: function (r) { return r.selesai ? fTgl(r.selesai.slice(0, 10), 'pendek') : (r.batas_waktu ? '<span class="redup kecil">batas ' + fTgl(r.batas_waktu, 'pendek') + '</span>' : '–'); } },
        { label: 'Aksi', kls: 'aksi', render: function (r) {
          var b = (r.status === 'Selesai' && lihat ? '<button class="aksi-pil" data-lap="' + r.id + '">Laporan</button>' : '');
          if (kelola && (r.status === 'Ditugaskan' || r.status === 'Berjalan')) b += '<button class="aksi-pil" data-salin="' + r.id + '" title="Salin link pribadi">' + ik('link', 's14') + ' Link</button><button class="aksi-pil" data-kirim1="' + r.id + '" title="Kirim ulang link lewat email/WhatsApp">' + ik('send', 's14') + ' Kirim</button>';
          if (r.status === 'Ditugaskan' && kelola) b += '<button class="aksi-pil merah" data-batal-tugas="' + r.id + '">Batalkan</button>';
          return b || '–';
        } }],
        kosong: kosong('clipboard-check', 'Belum ada data', kelola ? 'Tugaskan paket tes ke peserta di tab Paket tes.' : '') });
    };
    el.innerHTML = '<div class="baris bungkus mb16" style="gap:8px">' + ['Ditugaskan', 'Berjalan', 'Selesai', 'Kedaluwarsa'].map(function (s) { return '<button class="chip' + (st.fh.status === s ? ' emas' : '') + '" data-chip="' + s + '" style="border:0;cursor:pointer">' + esc(LABEL_STATUS_PSI[s]) + ' <b>' + (hit[s] || 0) + '</b></button>'; }).join('') + '<button class="chip' + (!st.fh.status ? ' emas' : '') + '" data-chip="" style="border:0;cursor:pointer">Semua <b>' + semua.length + '</b></button></div>' +
      '<div class="kartu tipis baris mb16" style="gap:8px;flex-wrap:wrap"><select class="inp kecil" id="ph-status"><option value="">Semua status</option>' + ['Selesai', 'Berjalan', 'Ditugaskan', 'Kedaluwarsa'].map(function (s) { return '<option value="' + s + '"' + (s === st.fh.status ? ' selected' : '') + '>' + LABEL_STATUS_PSI[s] + '</option>'; }).join('') + '</select>' +
      '<select class="inp kecil" id="ph-paket"><option value="">Semua paket</option>' + paket.map(function (p) { return '<option value="' + p.id + '"' + (p.id === st.fh.id_paket ? ' selected' : '') + '>' + esc(p.nama) + '</option>'; }).join('') + '</select>' +
      '<span id="ph-massal"></span><span class="tumbuh"></span><span class="redup kecil">' + ik('info', 's14') + ' Laporan disusun otomatis, bukan hasil pemeriksaan psikolog.</span></div><div id="ph-tbl"></div>';
    var ganti = function (v) { st.fh.status = v; st.hal = 1; $('#ph-status', el).value = v; $$('[data-chip]', el).forEach(function (c) { c.classList.toggle('emas', c.getAttribute('data-chip') === v); }); gambar(); };
    $('#ph-status', el).onchange = function () { ganti(this.value); };
    $('#ph-paket', el).onchange = function () { st.fh.id_paket = this.value; st.hal = 1; gambar(); };
    ikatTabel($('#ph-tbl', el), st, { gambar: gambar });
    var kirimLink = function (ids, btn) {
      var pilih = Modal.buka({ judul: 'Kirim link tes ke ' + ids.length + ' peserta', isi: '<p class="kecil">Pilih saluran. Link pribadi yang sama dikirim ulang (link lama tetap berlaku).</p><div class="segmen mt8" id="kl-kanal"><button type="button" data-kn="keduanya" class="aktif">Email & WhatsApp</button><button type="button" data-kn="email">Email</button><button type="button" data-kn="wa">WhatsApp</button></div>',
        kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="kl-ok">' + ik('send', 's16') + ' Kirim</button>' }), kn = 'keduanya';
      $('#kl-kanal', pilih.el).onclick = function (e) { var b = e.target.closest('[data-kn]'); if (!b) return; kn = b.getAttribute('data-kn'); $$('[data-kn]', pilih.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); };
      $('#kl-ok', pilih.el).onclick = function () { sibuk(this, function () { return T('psikotes.kirimlink', { ids: ids, kanal: kn, basis: alamatDasar() }, { batasMs: 90000 }).then(function (r) { pilih.tutup(); hasilKirimPsi(r, ctx, false); ctx.segarkan(); }, tampilGalat); }); };
    };
    el.addEventListener('click', function (e) {
      var c = e.target.closest('[data-chip]'); if (c) { ganti(c.getAttribute('data-chip')); return; }
      var l = e.target.closest('[data-lap]'); if (l) { bukaLaporanPsi(l.getAttribute('data-lap')); return; }
      var sl = e.target.closest('[data-salin]'); if (sl) { sibuk(sl, function () { return T('psikotes.link', { id: sl.getAttribute('data-salin'), basis: alamatDasar() }).then(function (r) { salinLinkTes(r); }, tampilGalat); }); return; }
      var k1 = e.target.closest('[data-kirim1]'); if (k1) { kirimLink([k1.getAttribute('data-kirim1')], k1); return; }
      if (e.target.closest('#ph-kirim-semua')) { kirimLink(saring().filter(function (r) { return r.status === 'Ditugaskan' || r.status === 'Berjalan'; }).map(function (r) { return r.id; })); return; }
      var b = e.target.closest('[data-batal-tugas]'); if (b) konfirmasi('Batalkan tugas tes?', 'Peserta tidak akan melihat tes ini lagi dan link pribadinya tidak berlaku.', { bahaya: true, ya: 'Batalkan' }).then(function (y) { if (y) T('psikotes.tugas.batal', { id: b.getAttribute('data-batal-tugas') }).then(function () { ctx.segarkan(); }, tampilGalat); });
    });
    gambar();
  });
};
function salinLinkTes(r) {
  if (!/^https?:/.test(r.link)) { var abs = alamatDasar() + r.link.replace(/^\//, ''); r.pesan = String(r.pesan || '').split(r.link).join(abs); r.link = abs; }   // alamat aplikasi belum diisi di Pengaturan
  var m = Modal.buka({ judul: 'Link tes ' + (r.nama || ''), isi: '<p class="redup kecil">Link pribadi — hanya untuk peserta ini. Bisa dibuka tanpa akun.</p><div class="baris mt8" style="gap:8px"><input class="inp mono kecil" id="lt-link" readonly value="' + esc(r.link) + '"><button class="btn btn-emas kecil" id="lt-salin">' + ik('copy', 's14') + ' Salin</button></div>' +
    '<div class="isian mt16"><label>Pesan siap kirim</label><textarea class="inp kecil" id="lt-pesan" rows="7" readonly>' + esc(r.pesan) + '</textarea></div>',
    kaki: (r.wa ? '<a class="btn btn-garis" target="_blank" rel="noopener" href="https://wa.me/' + esc(r.wa) + '?text=' + encodeURIComponent(r.pesan) + '">' + ik('send', 's16') + ' Kirim lewat WhatsApp</a>' : '') + '<button class="btn btn-emas" id="lt-salin2">' + ik('copy', 's16') + ' Salin pesan</button>' });
  var salin = function (t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { Toast.sukses('Tersalin.'); }, function () { Toast.info('Tekan Ctrl+C untuk menyalin.'); }); };
  $('#lt-salin', m.el).onclick = function () { $('#lt-link', m.el).select(); salin(r.link); };
  $('#lt-salin2', m.el).onclick = function () { $('#lt-pesan', m.el).select(); salin(r.pesan); };
}
/* Halaman publik: #/tes/<token> — mengerjakan psikotes tanpa akun */
Router.daftar('tes', {
  publik: true, tata: 'kosong', judul: 'Psikotes', tanpaSegarDiam: true,
  render: function (ctx) {
    var token = ctx.args[0];
    var gagal = function (pesan) { ctx.el.innerHTML = '<div class="publik"><div class="kartu" style="max-width:560px;margin:40px auto">' + kosong('link-2-off', 'Link tes tidak bisa dibuka', esc(pesan || 'Periksa kembali link yang Anda terima atau hubungi admin.')) + '</div></div>'; };
    if (!token) { gagal('Link tes tidak lengkap.'); return; }
    return Q('publik.tes', { token: token }, { ttl: 0, paksa: true }).then(function (t) {
      if (ctx.basi()) return;
      ctx.nanti(logoPublik);   // v1.6.1
      var bisa = (t.status === 'Ditugaskan' || t.status === 'Berjalan') && t.aktif;
      ctx.el.innerHTML = '<div class="publik"><div class="publik-kepala"><div class="sb-logo" style="border:1px solid var(--c-garis)"><img alt="" src="assets/logo.png"></div><div class="tumbuh"><div class="redup kecil">' + esc(t.perusahaan) + ' · Psikotes</div><h2 style="margin:2px 0 0">' + esc(t.paket) + '</h2></div></div>' +
        '<section class="kartu" style="max-width:640px;margin:0 auto"><div class="baris antara" style="flex-wrap:wrap;gap:8px"><div><div class="redup kecil">Peserta</div><h3 style="margin:2px 0">' + esc(t.nama) + '</h3>' + (t.program ? '<div class="redup kecil">' + esc(istilah('PROGRAM')) + ': ' + esc(t.program) + '</div>' : '') + '</div>' + pill(t.status === 'Selesai' ? 'Selesai' : t.status === 'Berjalan' ? 'Berjalan' : t.status === 'Ditugaskan' ? 'Menunggu' : 'Kedaluwarsa') + '</div>' +
        (t.deskripsi ? '<p class="kecil">' + esc(t.deskripsi) + '</p>' : '') +
        '<div class="baris kecil redup mt8" style="gap:16px;flex-wrap:wrap"><span>' + ik('list-checks', 's14') + ' ' + t.jumlah + ' soal</span><span>' + ik('timer', 's14') + ' ' + t.waktu + ' menit</span>' + (t.batas_waktu && bisa ? '<span>' + ik('calendar-days', 's14') + ' Kerjakan sebelum ' + fTgl(t.batas_waktu) + '</span>' : '') + '</div>' +
        (t.modul && t.modul.length ? '<div class="redup kecil mt8">' + esc(t.modul.join(' · ')) + '</div>' : '') +
        (bisa ? '<div class="pita-info kecil mt16">' + ik('info', 's16') + '<span>Siapkan waktu ' + t.waktu + ' menit tanpa gangguan. Jawaban tersimpan otomatis; bila koneksi terputus, buka lagi link ini untuk melanjutkan. Waktu tetap berjalan sejak tes dimulai. Link ini khusus untuk Anda.</span></div><button class="btn btn-emas mt16 blok" id="tes-mulai" style="height:48px">' + ik('play', 's16') + (t.status === 'Berjalan' ? ' Lanjutkan tes' : ' Mulai tes') + '</button>' : '') +
        (t.status === 'Selesai' ? (t.ringkas && t.ringkas.kode ? '<div class="mt16"><b class="kecil">Minat kerja Anda: <span class="mono" style="font-size:16px">' + esc(t.ringkas.kode) + '</span></b></div>' : '<p class="redup kecil mt16">Terima kasih, tes sudah selesai. Hasil disampaikan oleh admin.</p>') : '') +
        (!bisa && t.status !== 'Selesai' ? '<p class="redup kecil mt16">' + (t.aktif ? 'Batas waktu tes sudah lewat.' : 'Paket tes sudah dinonaktifkan.') + ' Hubungi admin' + (t.wa_admin ? ' di WhatsApp +' + esc(t.wa_admin) : '') + '.</p>' : '') + '</section></div>';
      var b = $('#tes-mulai', ctx.el);
      if (b) b.onclick = function () { sibuk(b, function () { return T('publik.tes.mulai', { token: token }).then(function (s) { lembarTesPsi(s, function () { ctx.segarkan(); }, { token: token }); }, tampilGalat); }); };
    }, function (er) { gagal(er.message); });
  }
});

/* =====================================================================
 * 2. NOTIFIKASI (lonceng di bilah atas)
 * =================================================================== */
var Notif = {
  timer: null,
  pasang: function () {
    if (!Sesi.boot || $('#btn-notif')) return;
    var bp = $('#btn-panduan'); if (!bp) return;
    var b = document.createElement('button'); b.className = 'ikon-btn tooltip notif-btn'; b.id = 'btn-notif'; b.setAttribute('data-tip', 'Notifikasi'); b.setAttribute('aria-label', 'Notifikasi');
    b.innerHTML = ik('bell') + '<span class="notif-jml" hidden></span>'; bp.parentNode.insertBefore(b, bp);
    b.onclick = function (e) { e.stopPropagation(); Notif.buka(b); };
    this.atur(Sesi.boot.notif_belum || 0);
    if (!this.timer) this.timer = setInterval(function () { if (!document.hidden && Sesi.boot && $('#btn-notif')) Notif.segarkan(); }, 180000);
  },
  atur: function (n) { var j = $('#btn-notif .notif-jml'); if (j) { j.hidden = !n; j.textContent = n > 9 ? '9+' : String(n); } if (Sesi.boot) Sesi.boot.notif_belum = n; },
  segarkan: function () { return API.panggil('notif.saya', {}, { diam: true }).then(function (d) { Notif.atur(d.belum); return d; }, function () { return null; }); },
  buka: function (b) {
    var ada = $('.notif-panel'); if (ada) { ada.remove(); return; }
    var p = document.createElement('div'), r = b.getBoundingClientRect(); p.className = 'notif-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Notifikasi');
    var zm = parseFloat(document.documentElement.style.getPropertyValue('--zm')) || 1, lebar = window.innerWidth / zm;   // ukuran tampilan (zoom) ikut dihitung
    p.style.top = Math.round((r.bottom + 8) / zm) + 'px';
    if (lebar < 640) { p.style.left = '8px'; p.style.right = '8px'; p.style.width = 'auto'; }
    else p.style.right = Math.max(8, Math.round((window.innerWidth - r.right) / zm)) + 'px';
    p.innerHTML = '<div class="baris antara"><b>Notifikasi</b><button class="btn btn-hantu kecil" data-nb="semua">Tandai semua dibaca</button></div><div class="notif-isi"><div class="sk" style="height:90px;margin-top:8px"></div></div>';
    document.body.appendChild(p);
    var tutup = function (e) { if (!e || !e.target.closest('.notif-panel, #btn-notif')) { p.remove(); document.removeEventListener('click', tutup); } };
    setTimeout(function () { document.addEventListener('click', tutup); }, 0);
    Notif.segarkan().then(function (d) {
      if (!d) { $('.notif-isi', p).innerHTML = '<p class="redup kecil">Gagal memuat.</p>'; return; }
      $('.notif-isi', p).innerHTML = d.daftar.length ? d.daftar.map(function (n) {
        return '<a class="notif-item' + (n.dibaca ? '' : ' baru') + '" href="' + esc(n.tautan || '#') + '" data-nt="' + esc(n.id) + '" data-tautan="' + esc(n.tautan || '') + '"><span class="ubin-ikon ' + (n.jenis === 'psikotes' ? 'navy' : 'emas') + '">' + ik(n.jenis === 'psikotes' ? 'brain' : n.jenis === 'ttd' ? 'pen-line' : 'stamp', 's16') + '</span><span class="tumbuh"><b>' + esc(n.judul) + '</b><span class="redup kecil">' + esc(n.isi || '') + '</span><span class="redup kecil">' + esc(String(n.waktu || '').slice(0, 16)) + '</span></span></a>';
      }).join('') : '<p class="redup kecil" style="padding:12px 0">Belum ada notifikasi.</p>';
    });
    p.addEventListener('click', function (e) {
      if (e.target.closest('[data-nb="semua"]')) { T('notif.baca', { semua: true }, { diam: true }).then(function () { Notif.atur(0); $$('.notif-item.baru', p).forEach(function (x) { x.classList.remove('baru'); }); }, function () { }); return; }
      var a = e.target.closest('[data-nt]'); if (!a) return;
      var tt = a.getAttribute('data-tautan');
      if (a.classList.contains('baru')) T('notif.baca', { ids: [a.getAttribute('data-nt')] }, { diam: true }).then(function () { Notif.segarkan(); }, function () { });
      p.remove(); document.removeEventListener('click', tutup);
      if (tt === '#/akun' || !tt) { e.preventDefault(); if (tt && typeof formAkunSaya === 'function') formAkunSaya(); }
    });
  }
};
(function () { var asli = Shell.pasang; Shell.pasang = function () { var r = asli.apply(this, arguments); try { Notif.pasang(); } catch (e) { } return r; }; })();

/* =====================================================================
 * 3. ABSENSI FOTO oleh instruktur / admin
 * =================================================================== */
function tabAbsenFoto(el, d, ctx, idp) {
  var hari = hariIni();
  if (d.hari.indexOf(hari) < 0) { el.innerHTML = kosong('calendar-off', 'Hari ini bukan hari pelatihan', 'Absen foto hanya tersedia pada hari pelatihan program ini (jam diambil dari server).'); return; }
  var stat = function (c, j) { var jam = j === 'Masuk' ? c.masuk : c.pulang; return jam ? j + ' ' + jam : ''; };
  el.innerHTML = '<div class="pita-info kecil mb16">' + ik('camera', 's16') + '<span>Untuk peserta yang tidak punya akun atau tidak bisa absen sendiri: tekan <b>Foto masuk</b> / <b>Foto pulang</b>, foto wajah peserta, lalu simpan. Jam dari server, lokasi dari perangkat Anda bila diizinkan, dan nama petugas tercetak di foto.</span></div>' +
    '<input class="inp mb16" id="af-cari" placeholder="Cari nama…" style="max-width:360px"><div class="af-daftar">' + d.orang.map(function (o) {
      var c = d.sel[o.id + '|' + hari] || {}, sendiri = c.metode === 'Digital';
      var ket = [stat(c, 'Masuk'), stat(c, 'Pulang')].filter(String).join(' · ');
      return '<div class="af-baris" data-nm="' + esc(String(o.nama).toLowerCase()) + '">' + avatar(o.nama, '', '') + '<div class="tumbuh potong"><b class="potong">' + esc(o.nama) + '</b>' + (o.jenis === 'Instruktur' ? ' <span class="pl navy">Instruktur</span>' : '') +
        '<div class="redup kecil">' + (ket ? esc(ket) + (sendiri ? ' · absen sendiri' : c.metode === 'Foto petugas' ? ' · difoto petugas' : c.metode === 'Manual' ? ' · manual' : '') : 'Belum absen hari ini') + '</div></div>' +
        (c.foto && c.foto.length ? '<img class="af-gbr" alt="" data-berkas="' + esc(c.foto[c.foto.length - 1]) + '">' : '') +
        '<div class="baris" style="gap:6px"><button class="btn btn-garis kecil" data-af="Masuk|' + esc(o.id) + '"' + (c.masuk && sendiri ? ' disabled title="Sudah absen sendiri"' : '') + '>' + ik('camera', 's14') + ' ' + (c.masuk && !sendiri ? 'Foto ulang masuk' : 'Foto masuk') + '</button>' +
        '<button class="btn btn-garis kecil" data-af="Pulang|' + esc(o.id) + '"' + (c.pulang && sendiri ? ' disabled title="Sudah absen sendiri"' : '') + '>' + ik('camera', 's14') + ' Foto pulang</button></div></div>';
    }).join('') + '</div>';
  Berkas.pasang(el);
  $('#af-cari', el).oninput = function () { var q = this.value.toLowerCase(); $$('.af-baris', el).forEach(function (b) { b.style.display = !q || b.getAttribute('data-nm').indexOf(q) > -1 ? '' : 'none'; }); };
  el.onclick = function (e) {
    var b = e.target.closest('[data-af]'); if (!b) return;
    var p = b.getAttribute('data-af').split('|'), o = d.orang.filter(function (x) { return x.id === p[1]; })[0]; if (!o) return;
    kameraAbsen(o.nama + ' — absen ' + p[0].toLowerCase()).then(function (h) {
      if (!h) return;
      var n = App.sekarang(), me = Sesi.boot.me;
      return capFoto(h.data, [o.nama + ' · Absen ' + p[0] + ' (difoto petugas)', fTgl(n.ymd) + ' ' + n.jam + ' ' + n.zona, 'Petugas: ' + me.nama].concat(h.lok ? [h.lok.latitude.toFixed(5) + ', ' + h.lok.longitude.toFixed(5) + ' (±' + Math.round(h.lok.accuracy) + ' m)'] : [])).then(function (cap) {
        return T('absensi.foto', { id_program: idp, id_orang: o.id, jenis_cek: p[0], foto: cap, lintang: h.lok ? h.lok.latitude : '', bujur: h.lok ? h.lok.longitude : '', akurasi: h.lok ? h.lok.accuracy : '' }, { batasMs: 90000 }).then(function (r) {
          Toast.sukses(r.nama + ': absen ' + r.jenis.toLowerCase() + ' pukul ' + r.waktu + ' tersimpan' + (r.luar_radius ? ' (di luar radius ' + r.jarak + ' m)' : '') + '.'); ctx.segarkan();
        });
      });
    }).catch(tampilGalat);
  };
}
/** Kamera di dalam jendela: kamera belakang (bisa ganti), atau pilih foto dari galeri. → Promise<{data, lok}|null> */
function kameraAbsen(judul) {
  return new Promise(function (ok) {
    var stream = null, depan = false, hasil = null, lok = null, beres = false, tertutup = false, urut = 0;   /* v1.5.0: kamera yang siap terlambat langsung dimatikan */
    var m = Modal.buka({ judul: judul, isi: '<div class="af-kamera"><video playsinline autoplay muted></video><img alt="Foto" hidden><div class="af-pesan">Menyalakan kamera…</div></div>' +
      '<div class="baris bungkus mt8" style="gap:8px;justify-content:center"><button class="btn btn-garis kecil" data-k="balik">' + ik('switch-camera', 's14') + ' Ganti kamera</button><label class="btn btn-garis kecil" style="cursor:pointer">' + ik('image-up', 's14') + ' Pilih dari galeri<input type="file" accept="image/*" capture="environment" hidden data-k="berkas"></label></div><p class="redup kecil tengah mt8" data-k="lok">Mencari lokasi…</p>',
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-garis" data-k="ulang" hidden>Ulangi</button><button class="btn btn-emas" data-k="jepret">' + ik('camera', 's16') + ' Ambil foto</button><button class="btn btn-emas" data-k="pakai" hidden>' + ik('save', 's16') + ' Simpan absen</button>',
      saatTutup: function () { tertutup = true; henti(); if (!beres) ok(null); } });
    var vid = $('video', m.el), img = $('.af-kamera img', m.el), pesan = $('.af-pesan', m.el);
    var henti = function () { urut++; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; };
    var nyala = function () {
      henti(); var giliran = urut; pesan.hidden = false; pesan.textContent = 'Menyalakan kamera…';
      if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { pesan.textContent = 'Kamera tidak tersedia di peramban ini. Pakai "Pilih dari galeri".'; return; }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: depan ? 'user' : 'environment', width: { ideal: 1280 } }, audio: false }).then(function (s) { if (tertutup || giliran !== urut) { s.getTracks().forEach(function (t) { t.stop(); }); return; } stream = s; vid.srcObject = s; pesan.hidden = true; }, function () { if (giliran !== urut) return; pesan.textContent = 'Izin kamera ditolak. Nyalakan izin kamera atau pakai "Pilih dari galeri".'; });
    };
    var tampil = function (data) { hasil = data; img.src = data; img.hidden = false; vid.hidden = true; pesan.hidden = true; henti(); $('[data-k=jepret]', m.el).hidden = true; $('[data-k=pakai]', m.el).hidden = false; $('[data-k=ulang]', m.el).hidden = false; };
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition(function (p) { lok = p.coords; var t = $('[data-k=lok]', m.el); if (t) t.textContent = 'Lokasi perangkat ± ' + Math.round(lok.accuracy) + ' m'; }, function () { var t = $('[data-k=lok]', m.el); if (t) t.textContent = 'Lokasi tidak didapat — absen tetap bisa disimpan.'; }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
    nyala();
    m.el.addEventListener('click', function (e) {
      var k = e.target.closest('[data-k]'); if (!k) return; var a = k.getAttribute('data-k');
      if (a === 'balik') { depan = !depan; nyala(); }
      if (a === 'ulang') { hasil = null; img.hidden = true; vid.hidden = false; $('[data-k=jepret]', m.el).hidden = false; $('[data-k=pakai]', m.el).hidden = true; k.hidden = true; nyala(); }
      if (a === 'jepret') {
        if (!stream || !vid.videoWidth) { Toast.galat('Kamera belum siap.'); return; }
        var c = document.createElement('canvas'), w = Math.min(1280, vid.videoWidth), h = Math.round(vid.videoHeight * w / vid.videoWidth); c.width = w; c.height = h;
        var g = c.getContext('2d'); if (depan) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(vid, 0, 0, w, h); tampil(c.toDataURL('image/jpeg', .85));
      }
      if (a === 'pakai' && hasil) { beres = true; var data = hasil; m.tutup(); ok({ data: data, lok: lok }); }
    });
    $('[data-k=berkas]', m.el).onchange = function () { var f = this.files[0]; if (!f) return; siapkanBerkas(f, 'Foto').then(function (x) { tampil(x.data); }, tampilGalat); };
  });
}

/* =====================================================================
 * 4. PENEMPATAN — pilih dari data siswa atau tambah orang baru
 * =================================================================== */
function pilihCalonPenempatan(P, rows, ctx, semuaProg, semuaBaris) {
  // v1.4.1: program penempatan bisa dipilih, plus lokasi & tanggal mulai ditempatkan
  semuaProg = semuaProg && semuaProg.length ? semuaProg : [P];
  var progDipilih = P, sudah = {};
  var hitungSudah = function () { sudah = {}; (semuaBaris || rows || []).forEach(function (r) { if (!semuaBaris || r.id_program_penempatan === progDipilih.id) sudah[r.id_orang] = 1; }); };
  hitungSudah();
  var st = { tab: 'pilih', q: '', asal: '', pilih: {} }, daftar = null;
  var terkunciPpn = !!(Sesi.boot && Sesi.boot.me && Sesi.boot.me.penempatan_terkunci);   // v1.4.5
  var blokPenempatan = '<div class="kartu tipis mb16 pc-tempat" style="box-shadow:none;border:1px solid var(--c-garis)"><b class="kecil baris" style="gap:6px">' + ik('map-pin', 's14') + ' Data penempatan</b>' +
    '<div class="grid g3 mt8" style="gap:12px">' +
    '<div class="isian"><label>Program penempatan <span class="wajib">*</span></label><select class="inp" id="pc-prog">' + semuaProg.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === P.id ? ' selected' : '') + '>' + esc(x.nama) + '</option>'; }).join('') + '</select></div>' +
    '<div class="isian"><label>Perusahaan / lokasi penempatan</label><input class="inp" id="pc-pers" data-kapital placeholder="Mis. PT Maju Jaya"></div>' +
    '<div class="isian"><label>Mulai ditempatkan</label><input class="inp" id="pc-mulai" type="date"></div>' +
    '<div class="isian"><label>Kota</label><input class="inp" id="pc-kota" data-kapital></div>' +
    '<div class="isian"><label>Negara</label><input class="inp" id="pc-negara" data-kapital placeholder="Mis. Indonesia, Jepang"></div>' +
    '<div class="isian" id="pc-gaji-w"><label>Rentang gaji</label><select class="inp" id="pc-gaji"><option value="">Pilih…</option>' + RENTANG_GAJI.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('') + '</select></div>' +   /* v1.7.0 */
    '<p class="redup kecil" style="align-self:end;margin:0 0 10px">Lokasi & tanggal boleh dikosongkan dan diisi nanti.</p></div></div>';
  var m = Modal.buka({ judul: 'Tambah ke ' + (typeof labelMenuPenempatan === 'function' ? labelMenuPenempatan() : 'Penempatan'), lebar: 'lebar', isi: blokPenempatan + '<div class="tab" id="pc-tab"><button data-pc="pilih" class="aktif">' + ik('users', 's14') + ' Pilih dari data ' + esc(istilah('SISWA').toLowerCase()) + '</button><button data-pc="baru">' + ik('user-plus', 's14') + ' Tambah orang baru</button></div><div id="pc-isi" class="mt16"></div>',
    kaki: '<span class="redup kecil tumbuh" id="pc-n"></span><button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pc-ok">Tambahkan</button>' });
  var isi = $('#pc-isi', m.el);
  var hitung = function () { var n = Object.keys(st.pilih).length; $('#pc-n', m.el).textContent = st.tab === 'pilih' ? n + ' dipilih' : ''; $('#pc-ok', m.el).textContent = st.tab === 'pilih' ? (n ? 'Tambahkan ' + n + ' orang' : 'Tambahkan') : 'Simpan orang baru'; };
  var gambarDaftar = function () {
    var w = $('#pc-daftar', isi); if (!w) return;
    if (terkunciPpn && String(st.q || '').trim().length < 3) { w.innerHTML = '<div class="pita-info kecil">' + ik('lock', 's16') + '<span>Ketik minimal 3 huruf nama untuk mencari. Akun Anda dikunci ke program penempatan tertentu, jadi daftar seluruh ' + esc(istilah('SISWA').toLowerCase()) + ' tidak ditampilkan.</span></div>'; return; }   // v1.4.5
    if (!daftar) return;
    var q = st.q.toLowerCase(), cocok = daftar.filter(function (s) { return (!q || String(s.nama).toLowerCase().indexOf(q) > -1) && (!st.asal || (st.asal === 'latih' ? s.pelatihan : !s.pelatihan)); });
    w.innerHTML = cocok.length ? cocok.slice(0, 300).map(function (s) {
      var ada = sudah[s.id];
      return '<label class="jadwal-baris" style="cursor:' + (ada ? 'default' : 'pointer') + ';opacity:' + (ada ? '.55' : '1') + '"><input type="checkbox" value="' + esc(s.id) + '"' + (st.pilih[s.id] ? ' checked' : '') + (ada ? ' disabled' : '') + '><span class="tumbuh"><b>' + esc(s.nama) + '</b> <span class="redup kecil">' + esc([s.umur ? s.umur + ' th' : '', s.kab_kota].filter(String).join(' · ')) + '</span></span>' +
        (ada ? '<span class="pl abu">Sudah di program ini</span>' : s.pelatihan ? '<span class="pl navy">Dari pelatihan</span>' : '<span class="pl emas">Tanpa pelatihan</span>') + '</label>';
    }).join('') + (cocok.length > 300 ? '<p class="redup kecil">Menampilkan 300 dari ' + cocok.length + '. Ketik nama untuk menyaring.</p>' : '')
      : '<div class="tengah" style="padding:20px">' + kosong('search-x', 'Tidak ditemukan', 'Orangnya belum ada di data?') + '<button class="btn btn-emas kecil mt8" id="pc-ke-baru">' + ik('user-plus', 's14') + ' Tambah "' + esc(st.q || 'orang baru') + '"</button></div>';
  };
  var gambar = function () {
    $$('[data-pc]', m.el).forEach(function (b) { b.classList.toggle('aktif', b.getAttribute('data-pc') === st.tab); });
    if (st.tab === 'pilih') {
      isi.innerHTML = '<div class="baris bungkus mb8" style="gap:8px"><input class="inp" id="pc-q" placeholder="Cari nama…" value="' + esc(st.q) + '" style="flex:1;min-width:200px"><div class="segmen" id="pc-asal"><button type="button" data-asal="" class="' + (!st.asal ? 'aktif' : '') + '">Semua</button><button type="button" data-asal="latih" class="' + (st.asal === 'latih' ? 'aktif' : '') + '">Dari pelatihan</button><button type="button" data-asal="tanpa" class="' + (st.asal === 'tanpa' ? 'aktif' : '') + '">Tanpa pelatihan</button></div></div>' +
        '<div id="pc-daftar" style="max-height:48vh;overflow:auto">' + (daftar ? '' : '<div class="sk" style="height:160px"></div>') + '</div>';
      if (terkunciPpn) {   // v1.4.5: Admin Penempatan yang dikunci mencari lewat nama di server (maks. 15 hasil)
        $('#pc-q', isi).oninput = debounce(function () { st.q = this.value; var q = st.q.trim(); if (q.length < 3) { daftar = null; gambarDaftar(); return; } Q('pendataan.kandidat', { q: q }, { ttl: 0 }).then(function (d) { if (st.q.trim() === q) { daftar = d; gambarDaftar(); } }, tampilGalat); }, 350);
        gambarDaftar();
      } else {
      $('#pc-q', isi).oninput = debounce(function () { st.q = this.value; gambarDaftar(); }, 150);
      if (!daftar) Q('pendataan.kandidat', { q: '' }, { ttl: 0 }).then(function (d) { daftar = d; gambarDaftar(); }, tampilGalat); else gambarDaftar();
      }
    } else {
      isi.innerHTML = '<div class="pita-info kecil mb16">' + ik('info', 's16') + '<span>Untuk orang yang <b>tidak ikut pelatihan</b>, mis. kandidat dari perusahaan mitra. Ia tercatat di Data ' + esc(istilah('SISWA')) + ' (sumber: Penempatan) dan bisa dilengkapi nanti.</span></div>' +
        '<div class="grid g2" style="gap:12px" data-tanpa-kapital>' +
        '<div class="isian"><label>Nama lengkap <span class="wajib">*</span></label><input class="inp" id="ob-nama" data-kapital value="' + esc(st.q) + '"></div>' +
        '<div class="isian"><label>No. HP / WhatsApp</label><input class="inp" id="ob-hp" inputmode="tel" placeholder="0812…"></div>' +
        '<div class="isian"><label>Email</label><input class="inp" id="ob-email" type="email"></div>' +
        '<div class="isian"><label>Jenis kelamin</label><select class="inp" id="ob-jk"><option value="">–</option><option>Laki-laki</option><option>Perempuan</option></select></div>' +
        '<div class="isian"><label>Tempat lahir</label><input class="inp" id="ob-tl" data-kapital></div>' +
        '<div class="isian"><label>Tanggal lahir</label><input class="inp" id="ob-tgl" type="date"></div>' +
        '<div class="isian"><label>Kab/Kota domisili</label><input class="inp" id="ob-kota" data-kapital></div>' +
        '<div class="isian"><label>Pendidikan terakhir</label><input class="inp" id="ob-pend" placeholder="SMA/SMK/D3/S1"></div>' +
        '<div class="isian"><label>NIK (opsional)</label><input class="inp" id="ob-nik" inputmode="numeric" maxlength="16"></div>' +
        '<div class="isian"><label>Asal / perusahaan pengirim</label><input class="inp" id="ob-asal" data-kapital placeholder="Mis. PT Mitra Kerja"></div>' +
        '<div class="isian" style="grid-column:1/-1"><label>Catatan</label><textarea class="inp" id="ob-cat" rows="2"></textarea></div></div><div id="ob-galat"></div>';
    }
    hitung();
  };
  m.el.addEventListener('click', function (e) {
    var t = e.target.closest('[data-pc]'); if (t) { st.tab = t.getAttribute('data-pc'); gambar(); return; }
    var a = e.target.closest('[data-asal]'); if (a) { st.asal = a.getAttribute('data-asal'); $$('[data-asal]', m.el).forEach(function (x) { x.classList.toggle('aktif', x === a); }); gambarDaftar(); return; }
    if (e.target.closest('#pc-ke-baru')) { st.tab = 'baru'; gambar(); }
  });
  $('#pc-prog', m.el).onchange = function () {
    var id = this.value; progDipilih = semuaProg.filter(function (x) { return x.id === id; })[0] || P;
    aturGaji(); hitungSudah(); Object.keys(st.pilih).forEach(function (k) { if (sudah[k]) delete st.pilih[k]; }); gambarDaftar(); hitung();
  };
  var lokasi = function () { var v = function (id) { return ($('#' + id, m.el).value || '').trim(); }; return { perusahaan_penempatan: v('pc-pers'), kota: v('pc-kota'), negara: v('pc-negara'), mulai_ditempatkan: v('pc-mulai'), rentang_gaji: progDipilih.jenis === 'OJT' ? '' : v('pc-gaji') }; };
  var aturGaji = function () { $('#pc-gaji-w', m.el).classList.toggle('sembunyi', progDipilih.jenis === 'OJT'); }; aturGaji();
  m.el.addEventListener('change', function (e) { if (e.target.closest('#pc-daftar') && e.target.type === 'checkbox') { if (e.target.checked) st.pilih[e.target.value] = 1; else delete st.pilih[e.target.value]; hitung(); } });
  $('#pc-ok', m.el).onclick = function () {
    if (st.tab === 'pilih') {
      var ids = Object.keys(st.pilih); if (!ids.length) { Toast.galat('Centang minimal satu orang, atau pilih tab "Tambah orang baru".'); return; }
      sibuk(this, function () { return T('pendataan.tambah', { id_program_penempatan: progDipilih.id, ids: ids, lokasi: lokasi() }).then(function (r) { m.tutup(); Toast.sukses(r.jumlah + ' orang ditambahkan ke ' + progDipilih.nama + '.'); if (ctx.st) ctx.st.prog = progDipilih.id; ctx.segarkan(); }, tampilGalat); });
      return;
    }
    var v = function (id) { return ($('#' + id, m.el).value || '').trim(); };
    var data = { nama: v('ob-nama'), no_hp: v('ob-hp'), email: v('ob-email'), jenis_kelamin: v('ob-jk'), tempat_lahir: v('ob-tl'), tanggal_lahir: v('ob-tgl'), kab_kota: v('ob-kota'), pendidikan: v('ob-pend'), nik: v('ob-nik'), asal: v('ob-asal'), catatan: v('ob-cat') };
    if (!data.nama) { Toast.galat('Isi nama.'); $('#ob-nama', m.el).focus(); return; }
    sibuk(this, function () {
      return T('pendataan.orangbaru', { id_program_penempatan: progDipilih.id, data: data, lokasi: lokasi() }).then(function (r) { m.tutup(); Toast.sukses(r.nama + ' ditambahkan ke ' + progDipilih.nama + '.'); if (ctx.st) ctx.st.prog = progDipilih.id; ctx.segarkan(); }, function (er) {
        $('#ob-galat', m.el).innerHTML = '<div class="galat-pil mt8">' + ik('circle-alert') + esc(er.message) + (er.fields ? ' ' + esc(Object.keys(er.fields).filter(function (k) { return k !== 'id_lama'; }).map(function (k) { return er.fields[k]; }).join(' ')) : '') + '</div>';
      });
    });
  };
  gambar();
}

/* =====================================================================
 * 5. CORAK LATAR — batik & corak elegan (bawaan tetap "Polos")
 * =================================================================== */
if (typeof CORAK_LATAR !== 'undefined') [['batik-kawung-halus', 'Batik kawung halus'], ['batik-parang-rusak', 'Batik parang rusak'], ['batik-truntum', 'Batik truntum'], ['batik-sidomukti', 'Batik sidomukti'],
  ['batik-ceplok', 'Batik ceplok'], ['batik-lereng', 'Batik lereng'], ['batik-mega-mendung-emas', 'Batik mega mendung (emas)'], ['songket-emas', 'Songket emas'], ['tenun-ikat', 'Tenun ikat'],
  ['damask', 'Damask klasik'], ['art-deco', 'Art deco'], ['geometri-islami', 'Geometri islami'], ['marmer', 'Marmer'], ['linen', 'Tekstur linen']]
  .forEach(function (c) { if (!CORAK_LATAR.some(function (x) { return x[0] === c[0]; })) CORAK_LATAR.push(c); });

/* =====================================================================
 * 6. KOP SURAT DARI GAMBAR / WORD
 * =================================================================== */
function kopGambarSemua() { var a = {}; try { a = JSON.parse(App.set('KOP_ATUR') || '{}') || {}; } catch (e) { } return a._gambar || {}; }
function kopGambarHtml(sub, jenis, opsi) {
  var g = kopGambarSemua(), id = opsi && opsi.kopPemilik || '', penuh = false;
  if (!id) { var x = (jenis && g[jenis]) || g.bawaan; if (x && x.id) { id = x.id; penuh = x.penuh === 'ya'; } }
  if (!id) return '';
  return '<div class="kop-gambar' + (penuh ? ' penuh' : '') + '"><img alt="Kop surat" data-berkas="' + esc(id) + '"></div>' + (sub ? '<div class="kop-gambar-sub">' + sub + '</div>' : '');
}
var UKURAN_KOP = 'Ukuran ideal <b>2480 × 472 piksel</b> (lebar A4 210 mm × tinggi 40 mm pada 300 dpi), rasio sekitar 5 : 1. Minimal lebar 1240 piksel. PNG berlatar putih/transparan paling tajam. Dari Word: isi header (logo & teks) diubah menjadi gambar.';
/** Baca isi ZIP (.docx) di perangkat. → Promise<function(nama) → Promise<Uint8Array|null>> */
function bacaZip(buf) {
  var u = new Uint8Array(buf), dv = new DataView(buf), ujung = -1;
  for (var i = u.length - 22; i >= Math.max(0, u.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { ujung = i; break; }
  if (ujung < 0) return Promise.reject(new Error('Berkas Word tidak valid.'));
  var n = dv.getUint16(ujung + 10, true), off = dv.getUint32(ujung + 16, true), isi = {};
  for (var k = 0; k < n; k++) {
    if (dv.getUint32(off, true) !== 0x02014b50) break;
    var metode = dv.getUint16(off + 10, true), uk = dv.getUint32(off + 20, true), nl = dv.getUint16(off + 28, true), el = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true), lok = dv.getUint32(off + 42, true);
    var nama = new TextDecoder().decode(u.subarray(off + 46, off + 46 + nl));
    var mulai = lok + 30 + dv.getUint16(lok + 26, true) + dv.getUint16(lok + 28, true);
    isi[nama] = { m: metode, d: u.subarray(mulai, mulai + uk) };
    off += 46 + nl + el + cl;
  }
  return Promise.resolve(function (nama) {
    var x = isi[nama]; if (!x) return Promise.resolve(null);
    if (x.m === 0) return Promise.resolve(x.d);
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('Peramban ini belum bisa membaca Word. Simpan kop sebagai PNG/JPG lalu unggah.'));
    return new Response(new Blob([x.d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  });
}
function muatGambarBytes(bytes, nama) {
  var ext = String(nama).split('.').pop().toLowerCase(), mime = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp' }[ext];
  if (!mime) return Promise.resolve(null);
  return new Promise(function (ok) { var im = new Image(), url = URL.createObjectURL(new Blob([bytes], { type: mime })); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = url; });
}
/** Header Word → gambar kop: logo kiri (& kanan) + baris teks di tengah + garis ganda. */
function docxKeKop(file, garis) {
  var W = 2480, PT = 300 / 72, NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', NR = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  var xml = function (b) { return new DOMParser().parseFromString(new TextDecoder().decode(b), 'application/xml'); };
  return file.arrayBuffer().then(bacaZip).then(function (ambil) {
    return Promise.all([ambil('word/document.xml'), ambil('word/_rels/document.xml.rels')]).then(function (h) {
      if (!h[0] || !h[1]) throw new Error('Isi Word tidak terbaca.');
      var doc = xml(h[0]), rels = xml(h[1]), peta = {};
      Array.prototype.forEach.call(rels.getElementsByTagName('Relationship'), function (r) { peta[r.getAttribute('Id')] = r; });
      var refs = doc.getElementsByTagNameNS(NS, 'headerReference'), pilih = null;
      Array.prototype.forEach.call(refs, function (r) { if (!pilih || r.getAttributeNS(NS, 'type') === 'default') pilih = r; });
      var rid = pilih ? pilih.getAttributeNS(NR, 'id') : null, rel = rid && peta[rid];
      if (!rel) { var lain = Array.prototype.filter.call(rels.getElementsByTagName('Relationship'), function (r) { return /\/header$/.test(r.getAttribute('Type')); })[0]; rel = lain; }
      if (!rel) throw new Error('Word ini tidak punya header (kop). Letakkan kop di header Word, atau unggah gambar PNG/JPG.');
      var target = 'word/' + rel.getAttribute('Target').replace(/^\//, '').replace(/^word\//, ''), relH = target.replace(/word\/(.*)$/, 'word/_rels/$1.rels');
      return Promise.all([ambil(target), ambil(relH)]).then(function (hh) {
        var hx = xml(hh[0]), petaH = {};
        if (hh[1]) Array.prototype.forEach.call(xml(hh[1]).getElementsByTagName('Relationship'), function (r) { petaH[r.getAttribute('Id')] = 'word/' + r.getAttribute('Target').replace(/^\//, '').replace(/^word\//, '').replace(/^\.\.\//, ''); });
        var baris = [], gbr = [];
        Array.prototype.forEach.call(hx.getElementsByTagNameNS(NS, 'p'), function (p) {
          var teks = Array.prototype.map.call(p.getElementsByTagNameNS(NS, 't'), function (t) { return t.textContent; }).join('').replace(/\s+/g, ' ').trim();
          var sz = p.getElementsByTagNameNS(NS, 'sz')[0], tebal = p.getElementsByTagNameNS(NS, 'b').length > 0;
          if (teks) baris.push({ t: teks, pt: sz ? Number(sz.getAttributeNS(NS, 'val')) / 2 : 11, b: tebal });
          Array.prototype.forEach.call(p.getElementsByTagName('*'), function (e) {
            var id = e.localName === 'blip' ? e.getAttributeNS(NR, 'embed') : e.localName === 'imagedata' ? e.getAttributeNS(NR, 'id') : null;
            if (id && petaH[id] && gbr.indexOf(petaH[id]) < 0) gbr.push(petaH[id]);
          });
        });
        return Promise.all(gbr.slice(0, 3).map(function (g) { return ambil(g).then(function (b) { return b ? muatGambarBytes(b, g) : null; }); })).then(function (imgs) {
          imgs = imgs.filter(Boolean);
          if (!baris.length && !imgs.length) throw new Error('Header Word kosong atau berisi gambar yang tidak didukung (EMF/WMF). Simpan kop sebagai PNG/JPG.');
          var c = document.createElement('canvas'), g = c.getContext('2d');
          if (!baris.length) { var im0 = imgs[0], s0 = W / im0.naturalWidth; c.width = W; c.height = Math.round(im0.naturalHeight * s0); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im0, 0, 0, c.width, c.height); return c.toDataURL('image/png'); }
          var huruf = function (x) { return (x.b ? 'bold ' : '') + Math.round(Math.max(8, Math.min(28, x.pt)) * PT) + 'px "Times New Roman", Times, serif'; };
          var tinggiTeks = baris.reduce(function (a, x) { return a + Math.round(Math.max(8, Math.min(28, x.pt)) * PT * 1.25); }, 0), pad = 40, H = Math.max(tinggiTeks + pad * 2, 300) + (garis ? 40 : 0);
          c.width = W; c.height = H; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
          var logoH = Math.min(H - pad * 2 - (garis ? 40 : 0), 420), kiriW = 0, kananW = 0;
          if (imgs[0]) { kiriW = Math.round(imgs[0].naturalWidth * logoH / imgs[0].naturalHeight); kiriW = Math.min(kiriW, 600); g.drawImage(imgs[0], pad, pad, kiriW, Math.round(kiriW * imgs[0].naturalHeight / imgs[0].naturalWidth)); }
          if (imgs[1]) { kananW = Math.min(600, Math.round(imgs[1].naturalWidth * logoH / imgs[1].naturalHeight)); g.drawImage(imgs[1], W - pad - kananW, pad, kananW, Math.round(kananW * imgs[1].naturalHeight / imgs[1].naturalWidth)); }
          var tengah = (pad + kiriW + (W - pad - kananW)) / 2, maxTeks = W - 2 * pad - kiriW - kananW - 60, y = pad;
          g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'top';
          baris.forEach(function (x) { g.font = huruf(x); var lh = Math.round(Math.max(8, Math.min(28, x.pt)) * PT * 1.25); g.fillText(x.t, tengah, y, maxTeks); y += lh; });
          if (garis) { g.fillStyle = '#111'; g.fillRect(pad, H - 34, W - 2 * pad, 10); g.fillRect(pad, H - 18, W - 2 * pad, 3); }
          return c.toDataURL('image/png');
        });
      });
    });
  });
}
/** JPG/PNG/Word → data URL kop yang siap disimpan (lebar maks 2480 px). → Promise<{data, w, h}> */
function olahKopBerkas(file, garis) {
  var nama = String(file.name || '').toLowerCase();
  var dariUrl = function (url) { return new Promise(function (ok, gagal) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { gagal(new Error('Gambar tidak terbaca.')); }; im.src = url; }); };
  var akhir = function (im, png) {
    var s = Math.min(1, 2480 / im.naturalWidth), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
    var g = c.getContext('2d'); if (!png) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } g.drawImage(im, 0, 0, c.width, c.height);
    return { data: png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .92), w: c.width, h: c.height };
  };
  if (/\.docx$/.test(nama)) return docxKeKop(file, garis).then(dariUrl).then(function (im) { return akhir(im, true); });
  if (/\.doc$/.test(nama)) return Promise.reject(new Error('Format .doc lama belum didukung. Simpan sebagai .docx (Word 2007+) atau PNG/JPG.'));
  if (!/^image\/(png|jpeg)$/.test(file.type) && !/\.(png|jpe?g)$/.test(nama)) return Promise.reject(new Error('Pilih berkas JPG, PNG, atau Word (.docx).'));
  return dariUrl(URL.createObjectURL(file)).then(function (im) { return akhir(im, /png/.test(file.type) || /\.png$/.test(nama)); });
}
function unggahKop(tujuan, sesudah) {
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.jpg,.jpeg,.png,.docx,image/png,image/jpeg,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  inp.onchange = function () {
    var f = inp.files[0]; if (!f) return; var garis = true, word = /\.docx$/i.test(f.name);
    var pratinjau = function () {
      return olahKopBerkas(f, garis).then(function (h) {
        var r = h.w / h.h, saran = h.w < 1240 ? 'Gambar kurang lebar (' + h.w + ' px) — hasil cetak bisa buram. Disarankan minimal 1240 px.' : (r < 3 || r > 12) ? 'Rasio ' + r.toFixed(1) + ' : 1 kurang ideal untuk kop (disarankan sekitar 5 : 1).' : '';
        var m = Modal.buka({ judul: 'Pratinjau kop surat', lebar: 'lebar', isi: '<div class="kop-pratinjau-gbr"><img alt="Kop" src="' + h.data + '"></div><p class="redup kecil mt8">' + h.w + ' × ' + h.h + ' piksel · rasio ' + r.toFixed(1) + ' : 1</p>' + (saran ? '<div class="pita-peringatan kecil">' + ik('triangle-alert', 's16') + '<span>' + saran + '</span></div>' : '') +
          (word ? '<label class="cek mt8"><input type="checkbox" id="kp-garis"' + (garis ? ' checked' : '') + '> Tambahkan garis ganda di bawah kop</label><p class="redup kecil">Hasil dari Word adalah perkiraan. Bila kurang pas, simpan header Word sebagai gambar (PNG) lalu unggah.</p>' : '') +
          (tujuan.jenis ? '<label class="cek mt8"><input type="checkbox" id="kp-penuh"> Lebar penuh kertas (melewati margin kiri, kanan & atas)</label>' : ''),
          kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="kp-simpan">' + ik('save', 's16') + ' Pakai kop ini</button>' });
        var cg = $('#kp-garis', m.el); if (cg) cg.onchange = function () { garis = cg.checked; m.tutup(); pratinjau().catch(tampilGalat); };
        $('#kp-simpan', m.el).onclick = function () {
          var penuh = $('#kp-penuh', m.el) && $('#kp-penuh', m.el).checked ? 'ya' : 'tidak';
          sibuk(this, function () { return T('kop.gambar', Object.assign({ gambar: h.data, penuh: penuh }, tujuan), { batasMs: 90000 }).then(function (baru) { m.tutup(); if (tujuan.jenis) App.setting.KOP_ATUR = JSON.stringify(baru); Toast.sukses('Kop surat tersimpan.'); sesudah(baru); }, tampilGalat); });
        };
      });
    };
    pratinjau().catch(tampilGalat);
  };
  inp.click();
}
function kartuKopGambar(w, ctx) {
  var st = ctx.st, jenis = st.kopJenis || 'bawaan', g = kopGambarSemua(), x = g[jenis], label = (typeof JENIS_KOP_UI !== 'undefined' ? (JENIS_KOP_UI.filter(function (j) { return j[0] === jenis; })[0] || [0, jenis])[1] : jenis);
  w.innerHTML = '<div class="kartu tipis mb16 kop-g"><div class="baris antara" style="flex-wrap:wrap;gap:8px"><h3 style="margin:0">' + ik('image', 's16') + ' Kop dari gambar (JPG, PNG, atau Word)</h3><span class="chip">' + esc(label) + '</span></div>' +
    '<p class="redup kecil">' + UKURAN_KOP + ' Bila diisi, kop gambar menggantikan kop susun (logo & teks) di bawah untuk jenis dokumen ini.</p>' +
    (x ? '<div class="kop-pratinjau-gbr"><img alt="Kop" data-berkas="' + esc(x.id) + '"></div><div class="baris bungkus mt8" style="gap:8px"><label class="cek kecil"><input type="checkbox" id="kg-penuh"' + (x.penuh === 'ya' ? ' checked' : '') + '> Lebar penuh kertas</label><span class="tumbuh"></span><button class="btn btn-garis kecil" id="kg-ganti">' + ik('upload', 's14') + ' Ganti</button><button class="btn btn-garis kecil" id="kg-lepas">Lepas (pakai kop susun)</button></div>'
      : '<button class="btn btn-emas kecil" id="kg-ganti">' + ik('upload', 's14') + ' Unggah kop untuk "' + esc(label) + '"</button>') +
    '<hr style="border:0;border-top:1px solid var(--c-garis);margin:16px 0"><b class="kecil">Kop per instansi pemilik program</b><p class="redup kecil" style="margin:4px 0 8px">Dipakai otomatis di nominatif, daftar hadir, dan dokumen program milik instansi itu.</p><div id="kg-pemilik"><div class="sk" style="height:60px"></div></div></div>';
  Berkas.pasang(w);
  var ulang = function () { kartuKopGambar(w, ctx); };
  $('#kg-ganti', w).onclick = function () { unggahKop({ jenis: jenis }, ulang); };
  var lp = $('#kg-lepas', w); if (lp) lp.onclick = function () { konfirmasi('Lepas kop gambar?', 'Dokumen "' + esc(label) + '" kembali memakai kop susun (logo & teks).', { ya: 'Lepas' }).then(function (y) { if (y) T('kop.gambar', { jenis: jenis, gambar: null }).then(function (baru) { App.setting.KOP_ATUR = JSON.stringify(baru); ulang(); }, tampilGalat); }); };
  var pn = $('#kg-penuh', w); if (pn) pn.onchange = function () { T('kop.gambarAtur', { jenis: jenis, penuh: pn.checked ? 'ya' : 'tidak' }).then(function (baru) { App.setting.KOP_ATUR = JSON.stringify(baru); Toast.sukses('Tersimpan.'); }, tampilGalat); };
  Q('master.list', {}, { ttl: 0 }).then(function (d) {
    var pm = (d.pemilik || []).filter(function (p) { return p.aktif !== 'Tidak'; }), wp = $('#kg-pemilik', w); if (!wp) return;
    wp.innerHTML = pm.length ? pm.map(function (p) {
      return '<div class="kop-pemilik-baris"><div class="tumbuh potong"><b>' + esc(p.nama) + '</b>' + (p.id_kop ? '<div class="kop-pratinjau-gbr kecil"><img alt="" data-berkas="' + esc(p.id_kop) + '"></div>' : '<div class="redup kecil">Belum ada kop gambar — memakai kop susun dengan logo instansi.</div>') + '</div>' +
        '<button class="btn btn-garis kecil" data-kgp="' + esc(p.id) + '">' + ik('upload', 's14') + ' ' + (p.id_kop ? 'Ganti' : 'Unggah') + '</button>' + (p.id_kop ? '<button class="btn btn-hantu kecil" data-kgl="' + esc(p.id) + '">Lepas</button>' : '') + '</div>';
    }).join('') : '<p class="redup kecil">Belum ada instansi pemilik program (Master Data → Instansi pemilik program).</p>';
    Berkas.pasang(wp);
    wp.onclick = function (e) {
      var u = e.target.closest('[data-kgp]'); if (u) { unggahKop({ id_pemilik: u.getAttribute('data-kgp') }, function () { Data.setelahTulis(); ulang(); }); return; }
      var l = e.target.closest('[data-kgl]'); if (l) T('kop.gambar', { id_pemilik: l.getAttribute('data-kgl'), gambar: null }).then(function () { Data.setelahTulis(); ulang(); }, tampilGalat);
    };
  }, function () { });
}
if (typeof halKopSurat === 'function') (function () {
  var asli = halKopSurat;
  halKopSurat = function (isi, ctx, d) {
    if (isi && isi.id === 'kop-asli') return asli(isi, ctx, d);
    isi.innerHTML = '<div id="kop-gambar-kartu"></div><div id="kop-asli"></div>';
    var kg = $('#kop-gambar-kartu', isi); asli($('#kop-asli', isi), ctx, d);
    if (Sesi.boleh('kop.kelola')) kartuKopGambar(kg, ctx);
    isi.addEventListener('change', function (e) { if (e.target.id === 'kop-jenis') setTimeout(function () { if (Sesi.boleh('kop.kelola')) kartuKopGambar(kg, ctx); }, 0); });
  };
})();

/* =====================================================================
 * 7. STEMPEL & TANDA TANGAN — persetujuan & arsip
 * =================================================================== */
function statusTtdHtml(me) {
  if (!me || !me.id_berkas_ttd) return '';
  var s = me.ttd_status || 'Disetujui';
  if (s === 'Menunggu') return '<div class="pita-info kecil">' + ik('clock', 's16') + '<span>Tanda tangan Anda <b>menunggu persetujuan</b> Super Admin. Setelah disetujui, Anda mendapat notifikasi dan tanda tangan bisa dipakai di dokumen.</span></div>';
  if (s === 'Ditolak') return '<div class="pita-peringatan kecil">' + ik('circle-x', 's16') + '<span>Tanda tangan <b>ditolak</b>' + (me.ttd_catatan ? ': ' + esc(me.ttd_catatan) : '') + '. Unggah ulang tanda tangan yang sesuai.</span></div>';
  return '<div class="redup kecil">' + ik('circle-check', 's14') + ' Tanda tangan sudah disetujui dan bisa dipakai.</div>';
}
function tabPersetujuanStempel(w, ctx) {
  w.innerHTML = '<div class="sk" style="height:200px;border-radius:16px"></div>';
  Q('stempel.persetujuan', {}, { ttl: 0, paksa: true }).then(function (d) {
    if (ctx.basi && ctx.basi()) return;
    var sa = Sesi.boot.me.role === 'SA', h = '';
    if (d.penyetuju) h += '<div class="kartu tipis mb16" style="box-shadow:none;border:1px solid var(--c-garis)"><b class="kecil">Aturan persetujuan</b><div class="baris bungkus mt8" style="gap:16px">' +
      '<label class="cek kecil"><input type="checkbox" id="ps-aktif"' + (d.aktif ? ' checked' : '') + (sa ? '' : ' disabled') + '> Stempel & tanda tangan pejabat perlu persetujuan per dokumen</label>' +
      '<label class="cek kecil"><input type="checkbox" id="ps-ttd"' + (d.ttd_aktif ? ' checked' : '') + (sa ? '' : ' disabled') + '> Tanda tangan pribadi perlu disetujui sebelum dipakai</label>' +
      '<label class="kecil baris" style="gap:6px">Berlaku <input class="inp kecil" type="number" min="1" max="90" id="ps-hari" value="' + d.berlaku_hari + '" style="width:72px"' + (sa ? '' : ' disabled') + '> hari</label></div>' +
      '<p class="redup kecil" style="margin:6px 0 0">' + (sa ? 'Yang boleh menyetujui: Super Admin, atau pengguna yang diberi izin "Stempel & tanda tangan: setujui pemakaian" di Manajemen User.' : 'Hanya Super Admin yang bisa mengubah aturan ini.') + '</p></div>';
    if (d.penyetuju) {
      h += '<h4 class="mb8">Tanda tangan pribadi</h4>' + tabel({ baris: d.ttd, tanpaKaki: true, per: 200, kolom: [
        { label: 'Pengguna', render: function (r) { return '<span class="utama">' + esc(r.nama) + '</span><span class="sub">' + esc(r.peran + (r.jabatan ? ' · ' + r.jabatan : '')) + '</span>'; } },
        { label: 'Tanda tangan', render: function (r) { return '<img alt="" data-berkas="' + esc(r.id_berkas_ttd) + '" style="max-height:44px;max-width:160px">'; } },
        { label: 'Status', render: function (r) { return pill(r.status === 'Menunggu' ? 'Menunggu' : r.status === 'Ditolak' ? 'Ditolak' : 'Aktif') + (r.status === 'Disetujui (sebelum v1.4)' ? '<div class="redup kecil">diunggah sebelum v1.4</div>' : r.penyetuju ? '<div class="redup kecil">' + esc(r.penyetuju) + '</div>' : '') + (r.catatan ? '<div class="redup kecil">' + esc(r.catatan) + '</div>' : ''); } }].concat(d.bisa_hapus ? [
        { label: 'Terakhir dipakai', render: function (r) { return r.terakhir_pakai ? esc(fTgl(String(r.terakhir_pakai).slice(0, 10), 'pendek')) + '<div class="redup kecil">' + esc(String(r.terakhir_pakai).slice(11, 16)) + '</div>' : '<span class="redup kecil">Belum tercatat</span>'; } }] : []).concat([
        { label: 'Aksi', kls: 'aksi', render: function (r) { return (r.status === 'Menunggu' ? '<button class="aksi-pil" data-ttdok="' + r.id + '">Setujui</button><button class="aksi-pil merah" data-ttdno="' + r.id + '">Tolak</button>' : r.status === 'Ditolak' ? '<button class="aksi-pil" data-ttdok="' + r.id + '">Setujui</button>' : '<button class="aksi-pil merah" data-ttdno="' + r.id + '">Cabut</button>') + (d.bisa_hapus ? '<button class="aksi-pil merah" data-ttdhapus="' + r.id + '" title="Hapus tanda tangan yang tidak dipakai lagi">' + ik('trash-2', 's14') + ' Hapus</button>' : ''); } }]),
        kosong: kosong('pen-line', 'Belum ada tanda tangan pribadi', 'Pengguna mengunggah tanda tangan di menu Akun saya.') });
    }
    h += '<h4 class="mt24 mb8">' + (d.penyetuju ? 'Pemakaian stempel per dokumen' : 'Permintaan saya') + '</h4>' + tabel({ baris: d.stempel, tanpaKaki: true, per: 200, kolom: [
      { label: 'Dokumen', render: function (r) { return '<span class="utama">' + esc(r.judul) + '</span><span class="sub">' + esc(r.jenis) + (r.alasan ? ' · ' + esc(r.alasan) : '') + '</span>'; } },
      { label: 'Peminta', render: function (r) { return esc(r.nama_peminta || r.peminta) + '<div class="redup kecil">' + esc(String(r.waktu_minta).slice(0, 16)) + '</div>'; } },
      { label: 'Status', render: function (r) { return pill(r.status === 'Disetujui' ? 'Aktif' : r.status === 'Menunggu' ? 'Menunggu' : r.status === 'Ditolak' || r.status === 'Dicabut' ? 'Ditolak' : r.status) + (r.status === 'Disetujui' && r.berlaku_sampai ? '<div class="redup kecil">s.d. ' + fTgl(r.berlaku_sampai, 'pendek') + '</div>' : '') + (r.catatan ? '<div class="redup kecil">' + esc(r.catatan) + '</div>' : ''); } },
      { label: 'Dipakai', angka: true, render: function (r) { return '<b>' + r.jumlah_pakai + '</b>×'; } },
      { label: 'Aksi', kls: 'aksi', render: function (r) { if (!d.penyetuju) return '–'; return r.status === 'Menunggu' ? '<button class="aksi-pil" data-stok="' + r.id + '">Setujui</button><button class="aksi-pil merah" data-stno="' + r.id + '">Tolak</button>' : r.status === 'Disetujui' ? '<button class="aksi-pil merah" data-stcabut="' + r.id + '">Cabut</button>' : '–'; } }],
      kosong: kosong('stamp', 'Belum ada permintaan', d.penyetuju ? 'Permintaan muncul saat admin memilih stempel/tanda tangan pejabat di layar cetak.' : 'Pilih stempel di layar cetak dokumen, lalu tekan Minta persetujuan.') });
    w.innerHTML = h; Berkas.pasang(w);
    var simpanAturan = function () { T('pengaturan.simpan', { nilai: { STEMPEL_PERSETUJUAN: $('#ps-aktif', w).checked ? 'ya' : 'tidak', TTD_PERSETUJUAN: $('#ps-ttd', w).checked ? 'ya' : 'tidak', STEMPEL_BERLAKU_HARI: String(Math.max(1, Math.min(90, Number($('#ps-hari', w).value) || 7))) } }).then(function () { Toast.sukses('Aturan persetujuan tersimpan.'); }, tampilGalat); };
    ['ps-aktif', 'ps-ttd', 'ps-hari'].forEach(function (id) { var x = $('#' + id, w); if (x && sa) x.onchange = simpanAturan; });
    var putus = function (aksi, id, setuju, judul, cabut) {
      var m = Modal.buka({ judul: judul, isi: (setuju && aksi === 'stempel.putus' ? '<div class="isian"><label>Berlaku (hari)</label><input class="inp" type="number" min="1" max="90" id="pt-hari" value="' + d.berlaku_hari + '"></div>' : '') + '<div class="isian mt16"><label>Catatan' + (setuju ? ' (opsional)' : ' / alasan <span class="wajib">*</span>') + '</label><textarea class="inp" id="pt-cat" rows="2"></textarea></div>',
        kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn ' + (setuju ? 'btn-emas' : 'btn-bahaya') + '" id="pt-ok">' + (setuju ? 'Setujui' : cabut ? 'Cabut' : 'Tolak') + '</button>' });
      $('#pt-ok', m.el).onclick = function () {
        var p = { id: id, setuju: setuju, catatan: $('#pt-cat', m.el).value.trim(), cabut: !!cabut }; if ($('#pt-hari', m.el)) p.berlaku_hari = Number($('#pt-hari', m.el).value) || d.berlaku_hari;
        if (!setuju && !p.catatan) { Toast.galat('Tulis alasannya.'); return; }
        sibuk(this, function () { return T(aksi, p).then(function () { m.tutup(); Toast.sukses('Keputusan tersimpan dan peminta diberi notifikasi.'); tabPersetujuanStempel(w, ctx); }, tampilGalat); });
      };
    };
    w.onclick = function (e) {
      var b;
      if ((b = e.target.closest('[data-ttdok]'))) putus('ttd.putus', b.getAttribute('data-ttdok'), true, 'Setujui tanda tangan');
      else if ((b = e.target.closest('[data-ttdno]'))) putus('ttd.putus', b.getAttribute('data-ttdno'), false, 'Tolak / cabut tanda tangan');
      else if ((b = e.target.closest('[data-stok]'))) putus('stempel.putus', b.getAttribute('data-stok'), true, 'Setujui pemakaian');
      else if ((b = e.target.closest('[data-stno]'))) putus('stempel.putus', b.getAttribute('data-stno'), false, 'Tolak pemakaian');
      else if ((b = e.target.closest('[data-stcabut]'))) putus('stempel.putus', b.getAttribute('data-stcabut'), false, 'Cabut persetujuan', true);
      else if ((b = e.target.closest('[data-ttdhapus]'))) {
        var idH = b.getAttribute('data-ttdhapus'), orangH = (d.ttd || []).filter(function (x) { return x.id === idH; })[0] || {};
        konfirmasi('Hapus tanda tangan ' + (orangH.nama || '') + '?', 'Tanda tangan ini tidak bisa dipakai lagi di dokumen baru. Dokumen yang sudah dicetak tidak berubah. Pemiliknya bisa mengunggah tanda tangan baru di Akun saya.', { bahaya: true, ya: 'Hapus tanda tangan' }).then(function (y) {
          if (y) T('ttd.hapus', { id: idH }).then(function () { Toast.sukses('Tanda tangan dihapus.'); tabPersetujuanStempel(w, ctx); }, tampilGalat);
        });
      }
    };
  }, function (er) { w.innerHTML = kosong('cloud-off', 'Gagal memuat', esc(er.message)); });
}
function tabArsipStempel(w, ctx) {
  var st = ctx.st; st.arsip = st.arsip || { dari: '', sampai: '' };
  w.innerHTML = '<div class="kartu tipis baris bungkus mb16" style="gap:8px;align-items:end"><div class="isian"><label>Dari</label><input class="inp kecil" type="date" id="as-dari" value="' + esc(st.arsip.dari) + '"></div><div class="isian"><label>Sampai</label><input class="inp kecil" type="date" id="as-sampai" value="' + esc(st.arsip.sampai) + '"></div><span class="tumbuh"></span><button class="btn btn-garis kecil" id="as-xlsx">' + ik('file-spreadsheet', 's14') + ' Excel</button></div><div id="as-tbl"><div class="sk" style="height:160px"></div></div>';
  var data = [];
  var muat = function () {
    Q('stempel.arsip', st.arsip, { ttl: 0, paksa: true }).then(function (d) {
      data = d; var total = d.reduce(function (a, r) { return a + r.jumlah_pakai; }, 0);
      $('#as-tbl', w).innerHTML = '<p class="redup kecil mb8">' + d.length + ' dokumen · ' + total + ' kali dipakai</p>' + tabel({ baris: d, per: 50, satuan: 'dokumen', kolom: [
        { label: 'Terakhir dipakai', render: function (r) { return esc(String(r.pakai_terakhir || r.waktu_minta).slice(0, 16)); } },
        { label: 'Dokumen', render: function (r) { return '<span class="utama">' + esc(r.judul) + '</span><span class="sub">' + esc(r.jenis) + '</span>'; } },
        { label: 'Peminta', render: function (r) { return esc(r.nama_peminta || r.peminta); } },
        { label: 'Penyetuju', render: function (r) { return esc(r.penyetuju || '–') + (r.waktu_putus ? '<div class="redup kecil">' + esc(String(r.waktu_putus).slice(0, 16)) + '</div>' : ''); } },
        { label: 'Dipakai', angka: true, render: function (r) { return '<button class="aksi-pil" data-riw="' + r.id + '"><b>' + r.jumlah_pakai + '</b>× · rincian</button>'; } }],
        kosong: kosong('archive', 'Belum ada pemakaian', 'Setiap kali dokumen dicetak atau diunduh dengan stempel/tanda tangan, tercatat di sini.') });
    }, function (er) { $('#as-tbl', w).innerHTML = kosong('cloud-off', 'Gagal memuat', esc(er.message)); });
  };
  $('#as-dari', w).onchange = function () { st.arsip.dari = this.value; muat(); };
  $('#as-sampai', w).onchange = function () { st.arsip.sampai = this.value; muat(); };
  $('#as-xlsx', w).onclick = function () { Xlsx.unduh('Arsip-pemakaian-stempel-' + hariIni(), 'Arsip Pemakaian Stempel', ['No', 'Terakhir Dipakai', 'Dokumen', 'Jenis', 'Peminta', 'Diminta', 'Penyetuju', 'Diputuskan', 'Status', 'Jumlah Dipakai'], data.map(function (r, i) { return [i + 1, r.pakai_terakhir, r.judul, r.jenis, r.nama_peminta || r.peminta, r.waktu_minta, r.penyetuju, r.waktu_putus, r.status, r.jumlah_pakai]; })); };
  w.onclick = function (e) {
    var b = e.target.closest('[data-riw]'); if (!b) return; var r = data.filter(function (x) { return x.id === b.getAttribute('data-riw'); })[0]; if (!r) return;
    Modal.buka({ judul: 'Riwayat pemakaian', lebar: 'lebar', isi: '<p class="kecil"><b>' + esc(r.judul) + '</b> · ' + esc(r.jenis) + ' · ' + r.jumlah_pakai + ' kali (20 terakhir ditampilkan)</p>' + tabelRingkas(['Waktu', 'Cara', 'Halaman', 'Penanda tangan', 'Jenis'], r.riwayat.map(function (x) { return [String(x.w).slice(0, 16), x.c === 'pdf' ? 'Unduh PDF' : x.c === 'zip' ? 'ZIP per orang' : 'Cetak', x.h || '–', x.t || '–', x.j || '']; })) });
  };
  muat();
}
if (typeof halStempel === 'function') (function () {
  var asli = halStempel;
  halStempel = function (isi, ctx) {
    if (isi && isi.id === 'stp-asli') return asli(isi, ctx);
    var st = ctx.st, tab = [['stempel', 'Stempel', 'stamp'], ['setuju', 'Persetujuan', 'shield-check'], ['arsip', 'Arsip pemakaian', 'archive']].filter(function (t) { return t[0] !== 'arsip' || Sesi.boleh('stempel.setujui') || Sesi.boleh('stempel.kelola') || Sesi.boleh('audit.lihat'); });
    st.tabStempel = tab.some(function (t) { return t[0] === st.tabStempel; }) ? st.tabStempel : 'stempel';
    isi.innerHTML = '<div class="tab mb16" role="tablist">' + tab.map(function (t) { return '<button role="tab" data-stab="' + t[0] + '" class="' + (t[0] === st.tabStempel ? 'aktif' : '') + '">' + ik(t[2], 's16') + ' ' + t[1] + '</button>'; }).join('') + '</div><div id="stp-asli"></div>';
    var w = $('#stp-asli', isi);
    if (st.tabStempel === 'setuju') tabPersetujuanStempel(w, ctx); else if (st.tabStempel === 'arsip') tabArsipStempel(w, ctx); else asli(w, ctx);
    $('.tab', isi).onclick = function (e) { var b = e.target.closest('[data-stab]'); if (!b) return; st.tabStempel = b.getAttribute('data-stab'); halStempel(isi, ctx); };
  };
})();
/* Halaman langsung dari notifikasi: #/persetujuan */
Router.daftar('persetujuan', {
  judul: 'Persetujuan Stempel & Tanda Tangan', sub: 'Sistem / Stempel', izin: ['stempel.setujui', 'cetak.stempel', 'stempel.kelola'],
  render: function (ctx) {
    var st = ctx.st; st.tabStempel = st.tabStempel || 'setuju';
    ctx.el.innerHTML = '<div class="kartu"><div class="tab mb16" role="tablist"><button data-pt="setuju" class="' + (st.tabStempel === 'setuju' ? 'aktif' : '') + '">' + ik('shield-check', 's16') + ' Persetujuan</button>' + (Sesi.boleh('stempel.setujui') || Sesi.boleh('stempel.kelola') || Sesi.boleh('audit.lihat') ? '<button data-pt="arsip" class="' + (st.tabStempel === 'arsip' ? 'aktif' : '') + '">' + ik('archive', 's16') + ' Arsip pemakaian</button>' : '') + '</div><div id="pt-isi"></div></div>';
    var w = $('#pt-isi', ctx.el);
    if (st.tabStempel === 'arsip') tabArsipStempel(w, ctx); else tabPersetujuanStempel(w, ctx);
    $('.tab', ctx.el).onclick = function (e) { var b = e.target.closest('[data-pt]'); if (b) { st.tabStempel = b.getAttribute('data-pt'); ctx.segarkan(); } };
  }
});

/* =====================================================================
 * 8. PILIH KOLOM — setiap export Excel & dokumen cetak bertabel
 * =================================================================== */
function kunciPilihan(teks) { var h = 0; String(teks).replace(/\d+/g, '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) | 0; }); return String(h >>> 0); }
function pilihKolomEkspor(judul, kolom) {
  return new Promise(function (ok) {
    var k = 'smsp_kolomx_' + kunciPilihan(judul + '|' + kolom.join('|')), simpan = null; try { simpan = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { }
    var pakai = kolom.map(function (c) { return !simpan || simpan.indexOf(c) < 0; }), beres = false;
    var m = Modal.buka({ judul: 'Pilih data yang diexport', isi: '<p class="redup kecil">' + esc(judul) + ' · centang kolom yang ingin dimasukkan ke Excel. Pilihan diingat di perangkat ini.</p><div class="baris mb8" style="gap:8px"><button class="btn btn-hantu kecil" data-sm="1">Pilih semua</button><button class="btn btn-hantu kecil" data-sm="0">Kosongkan</button></div><div class="daftar-cek kolom-pilih">' +
      kolom.map(function (c, i) { return '<label class="cek"><input type="checkbox" data-ki="' + i + '"' + (pakai[i] ? ' checked' : '') + '> ' + esc(c) + '</label>'; }).join('') + '</div>',
      kaki: '<span class="redup kecil tumbuh" id="pk-n"></span><button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pk-ok">' + ik('file-spreadsheet', 's16') + ' Unduh Excel</button>', saatTutup: function () { if (!beres) ok(null); } });
    var hitung = function () { var n = pakai.filter(Boolean).length; $('#pk-n', m.el).textContent = n + ' dari ' + kolom.length + ' kolom'; $('#pk-ok', m.el).disabled = !n; };
    m.el.addEventListener('change', function (e) { var i = e.target.getAttribute('data-ki'); if (i !== null) { pakai[+i] = e.target.checked; hitung(); } });
    m.el.addEventListener('click', function (e) { var b = e.target.closest('[data-sm]'); if (!b) return; var v = b.getAttribute('data-sm') === '1'; pakai = pakai.map(function () { return v; }); $$('[data-ki]', m.el).forEach(function (x) { x.checked = v; }); hitung(); });
    $('#pk-ok', m.el).onclick = function () { try { localStorage.setItem(k, JSON.stringify(kolom.filter(function (c, i) { return !pakai[i]; }))); } catch (e) { } beres = true; m.tutup(); ok(pakai.slice()); };
    hitung();
  });
}
if (typeof Xlsx !== 'undefined') (function () {
  var asli = Xlsx.unduh; Xlsx.unduhLangsung = asli;
  Xlsx.unduh = function (nama, judul, kolom, baris, opsi) {
    opsi = opsi || {};
    if (opsi.langsung || !kolom || kolom.length < 4) return asli.call(Xlsx, nama, judul, kolom, baris, opsi);
    pilihKolomEkspor(judul, kolom).then(function (pakai) {
      if (!pakai) return; var idx = []; pakai.forEach(function (v, i) { if (v) idx.push(i); });
      asli.call(Xlsx, nama, judul, idx.map(function (i) { return kolom[i]; }), baris.map(function (r) { return idx.map(function (i) { return r[i]; }); }), opsi);
    });
  };
})();
/** Kolom tabel di dokumen cetak (mis. nominatif): sembunyikan/tampilkan per judul kolom; ikut ke cetak & PDF. */
function kolomTabelCetak(el) {
  var label = [], tabel = [];
  $$('.cetak-area table', el).forEach(function (t) {
    var th = $$('thead tr:first-child th', t); if (th.length < 4 || $$('thead tr', t).length > 1 || th.some(function (x) { return x.colSpan > 1 || x.rowSpan > 1; })) return;
    var l = th.map(function (x) { return x.textContent.trim(); }); tabel.push({ t: t, l: l }); l.forEach(function (x) { if (x && label.indexOf(x) < 0) label.push(x); });
  });
  return { label: label, tabel: tabel };
}
function terapkanKolomCetak(el, sembunyi) {
  kolomTabelCetak(el).tabel.forEach(function (x) {
    $$('tr', x.t).forEach(function (tr) { var sel = tr.children; if (sel.length !== x.l.length) return; for (var i = 0; i < sel.length; i++) sel[i].classList.toggle('kol-sembunyi', sembunyi.indexOf(x.l[i]) > -1); });
  });
}
(function () {
  var asli = Cetak.buka;
  Cetak.buka = function (o) {
    var k = 'smsp_kolomc_' + kunciPilihan(o.kolomKunci || String(o.judul || '').split(/[—–-]/)[0].trim()), sembunyi = [];
    try { sembunyi = JSON.parse(localStorage.getItem(k) || '[]') || []; } catch (e) { }
    var lama = o.setelahGambar;
    o.setelahGambar = function (el, st) {
      if (lama) lama(el, st);
      var info = kolomTabelCetak(el); terapkanKolomCetak(el, sembunyi);
      var ada = $('[data-x="kolom"]', el);
      if (!info.label.length) { if (ada) ada.remove(); return; }
      if (!ada) {
        var b = document.createElement('button'); b.className = 'btn btn-garis kecil'; b.setAttribute('data-x', 'kolom'); b.title = 'Pilih kolom yang dicetak/diexport';
        var cetakBtn = $('.cetak-alat [data-x="cetak"]', el); cetakBtn.parentNode.insertBefore(b, cetakBtn);
        b.onclick = function () {
          var inf = kolomTabelCetak(el), m = Modal.buka({ judul: 'Pilih kolom', isi: '<p class="redup kecil">Kolom yang dicentang ikut tercetak & masuk PDF. Pilihan diingat untuk dokumen jenis ini.</p><div class="daftar-cek kolom-pilih">' + inf.label.map(function (l) { return '<label class="cek"><input type="checkbox" data-kl="' + esc(l) + '"' + (sembunyi.indexOf(l) < 0 ? ' checked' : '') + '> ' + esc(l) + '</label>'; }).join('') + '</div>', kaki: '<button class="btn btn-emas" data-tutup>Selesai</button>' });
          m.el.addEventListener('change', function (e) { var l = e.target.getAttribute('data-kl'); if (l === null) return; if (e.target.checked) sembunyi = sembunyi.filter(function (x) { return x !== l; }); else if (sembunyi.indexOf(l) < 0) sembunyi.push(l); try { localStorage.setItem(k, JSON.stringify(sembunyi)); } catch (er) { } terapkanKolomCetak(el, sembunyi); perbaruiLabel(); });
        };
        ada = b;
      }
      var perbaruiLabel = function () { var n = info.label.filter(function (l) { return sembunyi.indexOf(l) > -1; }).length; ada.innerHTML = ik('columns-3', 's14') + ' Kolom' + (n ? ' <span class="chip emas" style="padding:0 6px">−' + n + '</span>' : ''); };
      perbaruiLabel();
    };
    return asli.call(Cetak, o);
  };
})();

/* =====================================================================
 * 9. PEMELIHARAAN — rapikan Google Sheet
 * =================================================================== */
function aksiDataV14(a, b, ctx) {
  if (a !== 'v14-rapikan') return;
  var jalan = function (ulang, total) {
    return T('sheet.rapikan', { ulang: ulang, batasMs: 200000 }, { batasMs: 280000 }).then(function (r) {
      total += r.dirapikan;
      if (!r.selesai) { b.innerHTML = ik('loader', 's14') + ' ' + total + ' tab… lanjut'; return jalan(false, total); }
      Toast.sukses('Google Sheet rapi: ' + total + ' tab memakai tabel bergaris & menu filter.' + (r.gagal.length ? ' Gagal: ' + r.gagal.length + ' tab.' : ''));
    });
  };
  konfirmasi('Rapikan Google Sheet?', 'Setiap tab diberi kepala tabel terkunci, baris selang-seling, menu filter di tiap kolom, dan dropdown untuk kolom pilihan. Isi data tidak diubah. Proses ±1–3 menit.', { ya: 'Rapikan' }).then(function (y) { if (y) sibuk(b, function () { return jalan(true, 0).catch(tampilGalat); }); });
}
