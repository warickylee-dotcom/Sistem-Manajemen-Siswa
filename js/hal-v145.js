/* =====================================================================
   v1.4.5 — status program (tombol Selesai), data alumni, peta & cari titik lokasi,
   link pendaftaran per tab (Siswa · Asesor & Instruktur · Penempatan), CV instruktur,
   kunci Admin Penempatan. Hanya tambahan: tampilan & data lain tidak diubah.
   ===================================================================== */
aksiBaca('lokasi.cari');

/* ---------- 1. Status program ---------- */
function tombolStatusProgram(p) {
  var asli = p.status_asli || 'Aktif';
  var label = asli === 'Draf' ? 'Aktifkan' : asli === 'Aktif' ? 'Tandai selesai' : 'Ubah status';
  return '<button class="btn ' + (asli === 'Aktif' || asli === 'Draf' ? 'btn-navy' : 'btn-garis') + ' kecil" id="p-status">' + ik(asli === 'Aktif' ? 'circle-check-big' : 'refresh-cw', 's16') + ' ' + label + '</button>';
}
function formStatusProgram(p, ctx) {
  var asli = p.status_asli || 'Aktif', saran = asli === 'Aktif' ? 'Selesai' : asli === 'Draf' ? 'Aktif' : asli;
  var OPSI = [['Aktif', 'Pendaftaran dan pelatihan berjalan sesuai tanggal. Status tampil otomatis: Pendaftaran dibuka → Berjalan → Selesai.'],
    ['Selesai', 'Pelatihan sudah berakhir. Program tidak ditawarkan lagi; peserta, sertifikat, dan data alumni tetap bisa dikelola.'],
    ['Draf', 'Disimpan dulu, belum ditawarkan ke calon peserta.'], ['Dibatalkan', 'Program tidak jadi dilaksanakan.']];
  var m = Modal.buka({ judul: 'Status program', isi: '<div data-tanpa-kapital><p class="redup kecil" style="margin:0 0 12px">' + esc(p.nama) + ' · sekarang: ' + pill(p.status) + '</p><div class="kolom" style="gap:8px">' +
    OPSI.map(function (o) { return '<label class="kartu tipis klik" style="box-shadow:none;border:1px solid var(--c-garis);display:flex;gap:12px;align-items:flex-start;cursor:pointer;padding:12px 14px"><input type="radio" name="sp" value="' + o[0] + '"' + (o[0] === saran ? ' checked' : '') + ' style="margin-top:3px"><span><b>' + o[0] + '</b>' + (o[0] === asli ? ' <span class="pl abu">tersimpan</span>' : '') + '<br><span class="redup kecil">' + o[1] + '</span></span></label>'; }).join('') +
    '</div>' + (!p.mulai || !p.selesai ? '<div class="pita-info kecil mt16">' + ik('info', 's16') + '<span>Tanggal pelatihan belum lengkap, jadi status Aktif belum bisa dipilih. Isi tanggalnya lewat tombol Ubah.</span></div>' : '') + '</div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="sp-ok">' + ik('save', 's16') + ' Simpan status</button>' });
  $('#sp-ok', m.el).onclick = function () {
    var v = ($('input[name=sp]:checked', m.el) || {}).value; if (!v) return;
    sibuk(this, function () { return T('program.status', { id: p.id, status: v }).then(function () { m.tutup(); Toast.sukses('Status program: ' + v + '.'); ctx.segarkan(); }, tampilGalat); });
  };
}

/* ---------- 2. Data alumni (program lampau, data boleh tidak lengkap) ---------- */
var KOLOM_ALUMNI = [['nama', 'Nama', 190], ['nik', 'NIK', 150], ['jenis_kelamin', 'L/P', 64], ['tanggal_lahir', 'Tgl lahir', 108], ['tempat_lahir', 'Tempat lahir', 120], ['no_hp', 'No. HP', 124], ['kab_kota', 'Kab/Kota', 132], ['pendidikan', 'Pendidikan', 104]];
function formAlumni(p, ctx) {
  var baris = function (n) { var h = ''; for (var i = 0; i < n; i++) h += '<tr>' + KOLOM_ALUMNI.map(function (k) { return '<td style="padding:3px"><input class="inp kecil" data-k="' + k[0] + '"' + (k[0] === 'nik' ? ' inputmode="numeric" maxlength="16"' : '') + ' style="min-width:' + k[2] + 'px;height:34px"></td>'; }).join('') + '</tr>'; return h; };
  var m = Modal.buka({ judul: 'Tambah data alumni', lebar: 'lebar', isi: '<div data-tanpa-kapital>' +
    '<div class="pita-info kecil">' + ik('info', 's16') + '<span>Untuk pelatihan yang sudah lewat. <b>Cukup nama</b>; kolom lain boleh kosong dan bisa dilengkapi nanti di Data ' + esc(istilah('SISWA')) + '. Bisa <b>menempel langsung dari Excel</b> (blok sel → Ctrl+C → klik kotak Nama → Ctrl+V) dengan urutan kolom: Nama, NIK, L/P, Tgl lahir, Tempat lahir, No. HP, Kab/Kota, Pendidikan.</span></div>' +
    '<div class="baris bungkus mt16" style="gap:12px"><div class="isian" style="margin:0"><label>Status di program ini</label><select class="inp" id="al-st"><option>Lulus</option><option>Diterima</option><option>Mengundurkan diri</option></select></div><span class="tumbuh"></span><span class="redup kecil" id="al-n"></span></div>' +
    '<div class="tbl-wrap mt8" style="max-height:46vh;overflow:auto;border:1px solid var(--c-garis);border-radius:12px"><table class="tbl" id="al-tbl"><thead><tr>' + KOLOM_ALUMNI.map(function (k) { return '<th style="position:sticky;top:0;background:var(--c-kartu);z-index:1">' + k[1] + (k[0] === 'nama' ? ' <span class="wajib">*</span>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' + baris(8) + '</tbody></table></div>' +
    '<button type="button" class="tambah-garis mt8" id="al-tambah">' + ik('plus') + 'Tambah 5 baris</button><div id="al-hasil"></div></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="al-ok">' + ik('graduation-cap', 's16') + ' Simpan alumni</button>' });
  var tb = $('#al-tbl tbody', m.el);
  var hitung = function () { var n = $$('input[data-k=nama]', tb).filter(function (x) { return x.value.trim(); }).length; $('#al-n', m.el).textContent = n ? n + ' nama terisi' : ''; };
  $('#al-tambah', m.el).onclick = function () { tb.insertAdjacentHTML('beforeend', baris(5)); };
  tb.addEventListener('input', hitung);
  tb.addEventListener('paste', function (e) {   // tempel blok sel dari Excel / Google Sheet
    var t = (e.clipboardData || window.clipboardData).getData('text'); if (!/[\t\n]/.test(t)) return;
    e.preventDefault();
    var inp = e.target.closest('input'), tr = inp.closest('tr'), r0 = [].indexOf.call(tb.children, tr), c0 = KOLOM_ALUMNI.map(function (k) { return k[0]; }).indexOf(inp.getAttribute('data-k'));
    var data = t.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map(function (l) { return l.split('\t'); });
    while (tb.children.length < r0 + data.length) tb.insertAdjacentHTML('beforeend', baris(5));
    data.forEach(function (row, i) { row.forEach(function (v, j) { var td = tb.children[r0 + i] && tb.children[r0 + i].children[c0 + j]; if (td) td.querySelector('input').value = v.trim(); }); });
    hitung();
  });
  $('#al-ok', m.el).onclick = function () {
    var rows = [].map.call(tb.children, function (tr) { var o = {}; $$('input', tr).forEach(function (x) { if (x.value.trim()) o[x.getAttribute('data-k')] = x.value.trim(); }); return o; }).filter(function (o) { return Object.keys(o).length; });
    if (!rows.length) { Toast.galat('Isi minimal satu nama.'); return; }
    sibuk(this, function () {
      return T('program.alumni', { id_program: p.id, status: $('#al-st', m.el).value, rows: rows }, { batasMs: 120000 }).then(function (h) {
        var pesan = h.didaftarkan + ' alumni dimasukkan (' + h.baru + ' data baru, ' + h.lama + ' sudah ada di Data ' + istilah('SISWA') + ')' + (h.sudah ? ', ' + h.sudah + ' sudah terdaftar sebelumnya' : '') + '.';
        if (h.ditolak.length) { $('#al-hasil', m.el).innerHTML = '<div class="pita-peringatan kecil mt16">' + ik('triangle-alert', 's16') + '<span>' + esc(pesan) + ' Belum masuk:<br>' + h.ditolak.map(function (x) { return 'Baris ' + x.baris + ': ' + esc(x.pesan); }).join('<br>') + '</span></div>'; Toast.info(pesan); }
        else { m.tutup(); Toast.sukses(pesan); }
        ctx.segarkan();
      }, tampilGalat);
    });
  };
}

/* ---------- 3. Titik lokasi: cari nama tempat (Google Maps) + peta tampil ---------- */
function petaIframe(lat, lng) {
  lat = Number(lat); lng = Number(lng);
  if (!lat && !lng || !isFinite(lat) || !isFinite(lng)) return '<div class="tengah redup" style="padding:40px 16px">' + ik('map-pinned', 's48 emas') + '<p class="mt8">Titik lokasi belum diatur.<br>Cari nama tempat di atas, atau tekan <b>Pakai lokasi saya sekarang</b>.</p></div>';
  return '<iframe title="Peta titik lokasi" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + lat + ',' + lng + '&z=17&hl=id&output=embed"></iframe>';
}
function petaLokasiHtml(L) {
  return '<div class="kolom" style="gap:10px"><div class="baris" style="gap:8px"><input class="inp" id="t-cari" placeholder="Cari nama tempat / alamat, mis. BLK Medan" autocomplete="off"><button class="btn btn-navy kecil" id="t-cari-btn" style="flex:none">' + ik('search', 's16') + ' Cari</button></div>' +
    '<div id="t-hasil"></div><div class="peta-wadah" id="t-peta">' + petaIframe(L.lintang, L.bujur) + '</div>' +
    '<div class="baris antara kecil redup"><span id="t-radius-ket">' + (L.lintang ? 'Radius ' + (L.radius_m || 100) + ' m dari titik ini' : '') + '</span><a id="t-gmaps" target="_blank" rel="noopener" href="https://www.google.com/maps?q=' + esc(L.lintang) + ',' + esc(L.bujur) + '"' + (L.lintang ? '' : ' hidden') + '>Buka di Google Maps ↗</a></div></div>';
}
function pasangPetaLokasi(el) {
  var lat = $('#t-lat', el), lng = $('#t-lng', el), terakhir = '';
  var segar = function () {
    var a = String(lat.value).replace(',', '.').trim(), b = String(lng.value).replace(',', '.').trim(), k = a + ',' + b; if (k === terakhir) return; terakhir = k;
    $('#t-peta', el).innerHTML = petaIframe(a, b);
    var g = $('#t-gmaps', el); g.hidden = !(Number(a) || Number(b)); g.href = 'https://www.google.com/maps?q=' + encodeURIComponent(a) + ',' + encodeURIComponent(b);
    var r = $('#t-r', el); $('#t-radius-ket', el).textContent = g.hidden ? '' : 'Radius ' + (r ? r.value : 100) + ' m dari titik ini';
  };
  terakhir = String(lat.value).trim() + ',' + String(lng.value).trim();
  var tunda = debounce(segar, 500);
  lat.addEventListener('input', tunda); lng.addEventListener('input', tunda); lat.addEventListener('change', segar); lng.addEventListener('change', segar);
  var r = $('#t-r', el); if (r) r.addEventListener('input', function () { if (!$('#t-gmaps', el).hidden) $('#t-radius-ket', el).textContent = 'Radius ' + r.value + ' m dari titik ini'; });
  var cari = function () {
    var q = $('#t-cari', el).value.trim(), w = $('#t-hasil', el);
    if (q.length < 3) { Toast.info('Ketik minimal 3 huruf nama tempat.'); return; }
    w.innerHTML = '<div class="sk" style="height:44px;border-radius:12px"></div>';
    Q('lokasi.cari', { q: q }, { ttl: 600000 }).then(function (h) {
      w.innerHTML = h.length ? '<div class="kolom" style="gap:6px">' + h.map(function (x, i) { return '<button type="button" class="btn btn-garis kecil" data-lok="' + i + '" style="justify-content:flex-start;height:auto;padding:8px 12px;white-space:normal;text-align:left;text-transform:none">' + ik('map-pin', 's16') + '<span>' + esc(x.nama) + ' <span class="redup">· ' + esc(x.sumber) + '</span></span></button>'; }).join('') + '</div>'
        : '<p class="redup kecil">Tempat tidak ditemukan. Coba tulis lebih lengkap (nama tempat + kota), atau tekan Pakai lokasi saya sekarang di lokasi pelatihan.</p>';
      $$('[data-lok]', w).forEach(function (b) { b.onclick = function () { var x = h[Number(b.getAttribute('data-lok'))]; lat.value = Number(x.lintang).toFixed(6); lng.value = Number(x.bujur).toFixed(6); segar(); w.innerHTML = '<p class="kecil" style="color:var(--c-hijau, #15803D)">' + ik('circle-check', 's14') + ' Titik dipilih: ' + esc(x.nama) + '. Tekan <b>Simpan titik</b> untuk menyimpan.</p>'; }; });
    }, function (er) { w.innerHTML = ''; tampilGalat(er); });
  };
  $('#t-cari-btn', el).onclick = cari;
  $('#t-cari', el).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); cari(); } });
  return segar;
}
