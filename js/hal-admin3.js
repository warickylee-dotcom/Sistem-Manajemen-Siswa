/* =========================================================
   hal-admin3.js — Tagihan & Pembayaran, Penempatan Kerja (papan tahapan), Blast & Template,
   Manajemen User & Peran, Master Data, Pengaturan, Audit Log & Backup, Pencarian.
   ========================================================= */
'use strict';

/* ================= TAGIHAN ================= */
Router.daftar('tagihan', {
  judul: function (r) { return r.args[0] ? 'Detail Invoice' : 'Daftar Tagihan & Pembayaran'; }, sub: 'Tagihan / Daftar Invoice', izin: 'tagihan.lihat',
  muat: function (q, a) { return a && a[0] ? [['tagihan.get', { id: a[0] }]] : [['tagihan.list', {}], ['program.list', {}]]; },
  render: function (ctx) {
    if (ctx.args[0]) return detailTagihan(ctx, ctx.args[0]);
    var st = ctx.st; st.hal = st.hal || 1; st.f = st.f || { q: '', status: ctx.q.status || '', program: '' }; if (ctx.q.status) st.f.status = ctx.q.status;
    return Promise.all([Q('tagihan.list', {}), Q('program.list', {})]).then(function (h) {
      if (ctx.basi()) return;
      var d = h[0], r = d.ringkas, persen = r.total ? Math.round(r.terbayar * 100 / r.total) : 0;
      ctx.el.innerHTML = '<div class="grid g3">' +
        '<div class="kartu baris antara"><div><div class="redup kecil">Total tagihan</div><div class="nilai" style="font:700 26px/34px var(--f-judul)">' + fRp(r.total) + '</div><div class="redup kecil">' + r.jumlah + ' invoice aktif</div></div><span class="ubin-ikon navy" style="width:48px;height:48px">' + ik('file-text', 's24') + '</span></div>' +
        '<div class="kartu baris antara"><div><div class="redup kecil">Terbayar</div><div style="font:700 26px/34px var(--f-judul)">' + fRp(r.terbayar) + '</div><div class="tren naik">' + persen + '% terkumpul</div></div>' + grafikCincin(persen) + '</div>' +
        '<div class="kartu baris antara"><div><div class="redup kecil">Sisa</div><div style="font:700 26px/34px var(--f-judul)">' + fRp(r.sisa) + '</div><div class="tren turun">' + r.jatuh_tempo + ' jatuh tempo</div></div><span class="ubin-ikon emas" style="width:48px;height:48px">' + ik('clock-alert', 's24') + '</span></div></div>' +
        '<div class="kartu tipis mt24"><div class="saring"><input class="inp" id="tq" placeholder="Cari nomor invoice atau nama siswa…" value="' + esc(st.f.q) + '"><select class="inp" id="tp">' + opsiProgram(h[1], st.f.program) + '</select><select class="inp" id="ts"><option value="">Semua status</option>' + ['Draf', 'Diterbitkan', 'Dibayar sebagian', 'Lunas', 'Jatuh tempo', 'Dibatalkan'].map(function (s) { return '<option' + (st.f.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="judul-hal"><h2>Invoice</h2><span class="hitung" id="jml"></span><div class="kanan-aksi"><button class="btn btn-garis kecil" id="t-xlsx">' + ik('download') + ' Export</button>' + (Sesi.boleh('tagihan.kelola') ? '<a class="btn btn-emas kecil" href="#/tagihan-baru">' + ik('plus') + ' Buat Invoice</a>' : '') + '</div></div><div id="tbl"></div>';
      var saring = function () { var q = st.f.q.toLowerCase(); return d.baris.filter(function (t) { return (!q || (String(t.nomor) + ' ' + t.nama_siswa).toLowerCase().indexOf(q) > -1) && (!st.f.status || t.status === st.f.status) && (!st.f.program || t.id_program === st.f.program); }); };
      var gambar = function () {
        var data = saring(); $('#jml', ctx.el).textContent = data.length;
        $('#tbl', ctx.el).innerHTML = tabel({ baris: data, hal: st.hal, satuan: 'invoice', kosong: kosong('receipt', 'Belum ada tagihan', 'Buat invoice dari data pendaftaran siswa.', Sesi.boleh('tagihan.kelola') ? '<a class="btn btn-emas" href="#/tagihan-baru">Buat Invoice</a>' : ''),
          kolom: [{ label: 'Nomor Invoice', render: function (t) { return '<b style="letter-spacing:.3px">' + esc(t.nomor || 'DRAF') + '</b><span class="sub">' + (t.tanggal_terbit ? fTgl(t.tanggal_terbit, 'pendek') : '') + '</span>'; } },
            { label: 'Siswa', render: function (t) { return namaKlik(t.nama_siswa, t.id_siswa); } }, { label: 'Program', render: function (t) { return esc(t.nama_pelatihan || t.jenis); } },
            { label: 'Total', angka: true, render: function (t) { return fRp(t.total); } }, { label: 'Sisa', angka: true, render: function (t) { return '<b style="color:' + (t.status === 'Jatuh tempo' ? 'var(--c-merah)' : t.sisa ? 'var(--c-aksen-tua)' : 'var(--c-redup)') + '">' + fRp(t.sisa) + '</b>'; } },
            { label: 'Status', render: function (t) { return pill(t.status); } }, { label: 'Aksi', kls: 'aksi', render: function (t) { return '<a class="aksi-pil" href="#/tagihan/' + t.id + '">Lihat</a>'; } }] });
      };
      gambar(); ikatTabel($('#tbl', ctx.el), st, { gambar: gambar, klik: function (id) { location.hash = '#/tagihan/' + id; } });
      $('#tq', ctx.el).oninput = debounce(function () { st.f.q = this.value; st.hal = 1; gambar(); }, 150);
      $('#ts', ctx.el).onchange = function () { st.f.status = this.value; st.hal = 1; gambar(); };
      $('#tp', ctx.el).onchange = function () { st.f.program = this.value; st.hal = 1; gambar(); };
      $('#t-xlsx', ctx.el).onclick = function () { Xlsx.unduh('Tagihan-' + hariIni(), 'Tagihan', ['No', 'Nomor', 'Siswa', 'Program', 'Tanggal Terbit', 'Jatuh Tempo', 'Total', 'Terbayar', 'Sisa', 'Status'], saring().map(function (t, i) { return [i + 1, t.nomor || 'DRAF', t.nama_siswa, t.nama_pelatihan, t.tanggal_terbit, t.jatuh_tempo, t.total, t.terbayar, t.sisa, t.status]; })); };
    });
  }
});
function grafikCincin(p) { var C = 2 * Math.PI * 20; return '<svg width="56" height="56" viewBox="0 0 56 56" aria-label="' + p + '%"><circle cx="28" cy="28" r="20" fill="none" stroke="var(--t-abu)" stroke-width="7"/><circle cx="28" cy="28" r="20" fill="none" stroke="var(--c-aksen)" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (C * p / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 28 28)"/></svg>'; }

Router.daftar('tagihan-baru', {
  judul: 'Buat Invoice', sub: 'Tagihan / Formulir', izin: 'tagihan.kelola', kerangka: 'form', tanpaSegarDiam: true,
  muat: function () { return [['siswa.list', {}], ['program.list', {}], ['master.list', {}]]; },
  render: function (ctx) {
    var idDraf = ctx.q.draf;
    return Promise.all([Q('siswa.list', {}), Q('program.list', {}), Q('master.list', {}), idDraf ? Q('tagihan.get', { id: idDraf }, { paksa: true }) : null]).then(function (h) {
      if (ctx.basi()) return;
      var siswa = barisSiswa(h[0]), prog = h[1], M = masterPeta(h[2]), draf = h[3], rek = []; try { rek = JSON.parse(App.set('REKENING') || '[]'); } catch (e) { }
      var st = { penerima: new Set(ctx.q.siswa ? [ctx.q.siswa] : draf ? [draf.id_siswa] : []), mode: 'siswa', item: draf ? draf.item : [{ uraian: 'Biaya pelatihan', jumlah: 1, harga_satuan: '', potongan: '' }] };
      ctx.el.innerHTML = '<a href="#/tagihan" class="tebal kecil">' + ik('arrow-left', 's16') + ' Kembali</a><div class="grid mt16 tata-dash" style="grid-template-columns:minmax(0,1fr) 380px;align-items:start"><div class="kolom jarak-16">' +
        '<section class="kartu"><div class="baris antara mb16"><h3>Penerima</h3>' + (draf ? '<span class="chip">' + esc(draf.nama_siswa) + '</span>' : '<div class="segmen" id="mode"><button data-m="siswa" class="aktif">Siswa terpilih</button><button data-m="program">Seluruh peserta program</button></div>') + '</div>' +
          '<div id="pen-siswa"' + (draf ? ' class="sembunyi"' : '') + '><input class="inp" id="cari-siswa" placeholder="Ketik nama siswa lalu pilih…" list="dl-siswa" autocomplete="off"><datalist id="dl-siswa">' + siswa.slice(0, 2000).map(function (s) { return '<option value="' + esc(s.nama) + ' — ' + esc(s.nik_samar) + '" data-id="' + s.id + '">'; }).join('') + '</datalist><div class="baris bungkus mt8" id="chips"></div></div>' +
          '<div id="pen-prog" class="sembunyi"><select class="inp" id="idp">' + opsiProgram(prog, '', 'Pilih program…') + '</select><p class="redup kecil mt8">Satu invoice dibuat untuk setiap peserta aktif program.</p></div>' +
          '<div class="isian mt16"><label>Ambil data pelatihan dari program (opsional)</label><select class="inp" id="idp-data">' + opsiProgram(prog, draf ? draf.id_program : '', 'Otomatis: program terakhir siswa') + '</select><span class="bantu">Nama pelatihan, lokasi, JP, jumlah hari, dan instruktur disalin saat terbit.</span></div></section>' +
        '<section class="kartu"><div class="grid g3" style="gap:16px"><div class="isian"><label>Jenis</label><select class="inp" id="jenis"><option>Pelatihan</option><option>Layanan CV</option><option>Lainnya</option></select></div><div class="isian"><label>Tanggal terbit</label><input class="inp" type="date" id="tgl" value="' + (draf ? draf.tanggal_terbit : hariIni()) + '"></div><div class="isian"><label>Jatuh tempo</label><input class="inp" type="date" id="tempo" value="' + (draf ? draf.jatuh_tempo : '') + '"></div></div>' +
          '<div class="isian mt16 sembunyi" id="cv-akses"><label>Masa akses CV (hari, 0 = tanpa batas)</label><input class="inp" type="number" id="masa" value="' + (draf ? draf.masa_akses_cv_hari || 30 : 30) + '"></div></section>' +
        '<section class="kartu"><h3 class="mb16">Rincian</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Uraian</th><th style="width:80px">Jumlah</th><th style="width:150px">Harga satuan</th><th style="width:130px">Potongan</th><th class="angka" style="width:130px">Subtotal</th><th></th></tr></thead><tbody id="items"></tbody></table></div><button class="tambah-garis mt8" id="tambah-item">' + ik('plus') + ' Baris</button>' +
          '<datalist id="dl-uraian">' + (M.uraian_tagihan || []).map(function (u) { return '<option>' + esc(u) + '</option>'; }).join('') + '</datalist>' +
          '<div class="grid g2 mt16" style="gap:16px"><div class="isian"><label>Pajak (%)</label><input class="inp" type="number" id="pajak" value="' + (draf ? draf.pajak_persen : (App.set('PAJAK_PERSEN') || 0)) + '" min="0"></div><div class="kanan"><div class="redup kecil">Total</div><div id="total" style="font:700 28px/36px var(--f-judul);color:var(--c-primer)"></div><div class="redup kecil" id="terbilang"></div></div></div></section>' +
        '<section class="kartu"><h3 class="mb16">Cara bayar & catatan</h3><div class="kolom" id="rek">' + rek.map(function (r, i) { return '<label class="cek"><input type="checkbox" value="' + i + '" checked> ' + esc(r.bank) + ' ' + esc(r.nomor) + ' a.n. ' + esc(r.atas_nama) + '</label>'; }).join('') + (rek.length ? '' : '<span class="redup kecil">Rekening belum diatur di Pengaturan → Tagihan.</span>') + '</div>' +
          '<div class="grid g2 mt16" style="gap:16px"><div class="isian"><label>Keterangan (opsional — kosong = tidak tampil)</label><textarea class="inp" id="ket" rows="3">' + esc(draf ? draf.keterangan : '') + '</textarea></div><div class="isian"><label>Catatan & syarat</label><textarea class="inp" id="cat" rows="3">' + esc(draf ? draf.catatan : '') + '</textarea></div></div>' +
          (Sesi.boleh('cetak.stempel') ? '<div class="isian mt16"><label>Penanda tangan</label><select class="inp" id="ttd"><option value="">Tanpa tanda tangan pejabat</option>' + (h[2].penanda_tangan || []).map(function (t) { return '<option value="' + t.id + '"' + (draf && draf.id_penanda_tangan === t.id ? ' selected' : '') + '>' + esc(t.nama) + ' — ' + esc(t.jabatan) + '</option>'; }).join('') + '</select></div>' : '') + '</section></div>' +
        '<aside class="kartu" style="position:sticky;top:16px"><h3 class="mb16">Ringkasan</h3><div id="ring" class="kolom kecil"></div><div class="kolom mt24"><button class="btn btn-emas blok" id="terbit">' + ik('send') + ' Terbitkan</button><button class="btn btn-garis blok" id="draf">Simpan Draf</button><p class="redup kecil">Invoice yang sudah terbit dikunci dan tidak bisa diubah. Koreksi dilakukan dengan membatalkan lalu menerbitkan pengganti.</p></div></aside></div>';
      var tbody = $('#items', ctx.el);
      var gambarItem = function () { tbody.innerHTML = st.item.map(function (it, i) { return '<tr data-i="' + i + '"><td><input class="inp kecil" list="dl-uraian" data-k="uraian" value="' + esc(it.uraian) + '"></td><td><input class="inp kecil" type="number" min="1" data-k="jumlah" value="' + esc(it.jumlah) + '"></td><td>' + inpRp('data-k="harga_satuan"', it.harga_satuan, 'kecil') + '</td><td>' + inpRp('data-k="potongan"', it.potongan, 'kecil') + '</td><td class="angka tebal" data-sub>' + fRp((Number(it.jumlah) || 1) * (Number(it.harga_satuan) || 0) - (Number(it.potongan) || 0)) + '</td><td><button class="btn btn-hantu ikon kecil" data-hapus-item="' + i + '">' + ik('x', 's16') + '</button></td></tr>'; }).join(''); hitung(); };
      var hitung = function () {
        var sub = st.item.reduce(function (s, it) { return s + (Number(it.jumlah) || 1) * (Number(it.harga_satuan) || 0) - (Number(it.potongan) || 0); }, 0), pajak = Math.round(sub * (Number($('#pajak', ctx.el).value) || 0) / 100), total = sub + pajak;
        $('#total', ctx.el).textContent = fRp(total); $('#terbilang', ctx.el).textContent = terbilang(total);
        var n = st.mode === 'program' ? 'Seluruh peserta program' : st.penerima.size + ' penerima';
        $('#ring', ctx.el).innerHTML = '<div class="baris antara"><span class="redup">Penerima</span><b>' + n + '</b></div><div class="baris antara"><span class="redup">Subtotal</span><b>' + fRp(sub) + '</b></div><div class="baris antara"><span class="redup">Pajak</span><b>' + fRp(pajak) + '</b></div><div class="baris antara" style="border-top:1px solid var(--c-garis);padding-top:8px"><span>Total per invoice</span><b style="font-size:16px">' + fRp(total) + '</b></div>';
        $$('tr[data-i]', tbody).forEach(function (tr) { var it = st.item[+tr.getAttribute('data-i')]; $('[data-sub]', tr).textContent = fRp((Number(it.jumlah) || 1) * (Number(it.harga_satuan) || 0) - (Number(it.potongan) || 0)); });
      };
      var gambarChip = function () { $('#chips', ctx.el).innerHTML = Array.from(st.penerima).map(function (id) { var s = siswa.filter(function (x) { return x.id === id; })[0] || { nama: id }; return '<span class="chip">' + esc(s.nama) + ' <button class="btn btn-hantu ikon mini" data-lepas="' + id + '" style="height:20px;width:20px">' + ik('x', 's14') + '</button></span>'; }).join(''); hitung(); };
      gambarItem(); gambarChip();
      tbody.addEventListener('input', function (e) { var tr = e.target.closest('tr'), k = e.target.getAttribute('data-k'); st.item[+tr.getAttribute('data-i')][k] = e.target.hasAttribute('data-rupiah') ? (e.target.value ? rpAngka(e.target.value) : '') : e.target.value; hitung(); });
      ctx.el.addEventListener('click', function (e) {
        var m = e.target.closest('[data-m]'); if (m) { st.mode = m.getAttribute('data-m'); $$('#mode button', ctx.el).forEach(function (b) { b.classList.toggle('aktif', b === m); }); $('#pen-siswa', ctx.el).classList.toggle('sembunyi', st.mode !== 'siswa'); $('#pen-prog', ctx.el).classList.toggle('sembunyi', st.mode !== 'program'); hitung(); }
        var hi = e.target.closest('[data-hapus-item]'); if (hi) { st.item.splice(+hi.getAttribute('data-hapus-item'), 1); gambarItem(); }
        var lp = e.target.closest('[data-lepas]'); if (lp) { st.penerima.delete(lp.getAttribute('data-lepas')); gambarChip(); }
      });
      $('#tambah-item', ctx.el).onclick = function () { st.item.push({ uraian: '', jumlah: 1, harga_satuan: '', potongan: '' }); gambarItem(); };
      $('#pajak', ctx.el).oninput = hitung;
      $('#jenis', ctx.el).onchange = function () { $('#cv-akses', ctx.el).classList.toggle('sembunyi', this.value !== 'Layanan CV'); };
      if (draf) { $('#jenis', ctx.el).value = draf.jenis; $('#jenis', ctx.el).onchange(); }
      $('#cari-siswa', ctx.el).onchange = function () { var v = this.value, s = siswa.filter(function (x) { return v.indexOf(x.nama + ' — ') === 0 && v.indexOf(x.nik_samar) > -1; })[0] || siswa.filter(function (x) { return x.nama === v; })[0]; if (s) { st.penerima.add(s.id); this.value = ''; gambarChip(); } };
      var kirim = function (terbitkan, btn) {
        var data = { jenis: $('#jenis', ctx.el).value, tanggal_terbit: $('#tgl', ctx.el).value, jatuh_tempo: $('#tempo', ctx.el).value, item: st.item, pajak_persen: $('#pajak', ctx.el).value, keterangan: $('#ket', ctx.el).value, catatan: $('#cat', ctx.el).value,
          rekening: $$('#rek input:checked', ctx.el).map(function (c) { return +c.value; }), id_program: $('#idp-data', ctx.el).value, masa_akses_cv_hari: $('#masa', ctx.el).value, terbitkan: terbitkan, id_penanda_tangan: ($('#ttd', ctx.el) || {}).value || '' };
        if (draf) data.id = draf.id;
        else if (st.mode === 'program') { data.mode = 'program'; data.id_program = $('#idp', ctx.el).value || data.id_program; if (!$('#idp', ctx.el).value) return Toast.galat('Pilih program.'); }
        else data.penerima = Array.from(st.penerima);
        sibuk(btn, function () { return T('tagihan.simpan', { data: data }).then(function (r) { if (draf && terbitkan) return T('tagihan.terbitkan', { ids: [draf.id] }).then(function () { location.hash = '#/tagihan/' + draf.id; }); Toast.sukses(r.ids.length + ' invoice ' + (terbitkan ? 'diterbitkan' : 'disimpan sebagai draf') + '.'); location.hash = r.ids.length === 1 ? '#/tagihan/' + r.ids[0] : '#/tagihan'; }, function (er) { tampilGalat(er); }); });
      };
      $('#terbit', ctx.el).onclick = function () { kirim(true, this); };
      $('#draf', ctx.el).onclick = function () { kirim(false, this); };
    });
  }
});
function terbilang(n) {
  n = Math.floor(Math.abs(Number(n) || 0)); var s = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  var t = function (x) { if (x < 12) return s[x]; if (x < 20) return t(x - 10) + ' belas'; if (x < 100) return t(Math.floor(x / 10)) + ' puluh ' + t(x % 10); if (x < 200) return 'seratus ' + t(x - 100); if (x < 1000) return t(Math.floor(x / 100)) + ' ratus ' + t(x % 100); if (x < 2000) return 'seribu ' + t(x - 1000); if (x < 1e6) return t(Math.floor(x / 1000)) + ' ribu ' + t(x % 1000); if (x < 1e9) return t(Math.floor(x / 1e6)) + ' juta ' + t(x % 1e6); return t(Math.floor(x / 1e9)) + ' miliar ' + t(x % 1e9); };
  return n ? (t(n).replace(/\s+/g, ' ').trim() + ' rupiah').replace(/^./, function (c) { return c.toUpperCase(); }) : 'Nol rupiah';
}
function detailTagihan(ctx, id) {
  return Q('tagihan.get', { id: id }).then(function (t) {
    if (ctx.basi()) return;
    Shell.judul(t.nomor || 'Draf invoice', 'Tagihan / Detail');
    var bisaBayar = ['Diterbitkan', 'Dibayar sebagian', 'Jatuh tempo'].indexOf(t.status) > -1;
    ctx.el.innerHTML = '<a href="#/tagihan" class="tebal kecil">' + ik('arrow-left', 's16') + ' Daftar tagihan</a><div class="grid mt16 tata-dash" style="grid-template-columns:minmax(0,1fr) 360px;align-items:start">' +
      '<div class="cv-kanvas" style="max-height:none"><div class="lembar" style="width:min(210mm,100%);min-height:auto;padding:14mm;margin:0 auto">' + htmlInvoice(t) + '</div></div>' +
      '<aside class="kolom jarak-16"><div class="kartu"><div class="baris antara"><h3>' + esc(t.nomor || 'Draf') + '</h3>' + pill(t.status) + '</div>' +
        '<div class="mt16 kolom kecil"><div class="baris antara"><span class="redup">Total</span><b>' + fRp(t.total) + '</b></div><div class="baris antara"><span class="redup">Terbayar</span><b style="color:var(--c-hijau)">' + fRp(t.terbayar) + '</b></div><div class="baris antara"><span class="redup">Sisa</span><b style="color:' + (t.sisa ? 'var(--c-merah)' : 'inherit') + '">' + fRp(t.sisa) + '</b></div><div class="progres mt8"><i style="width:' + (t.total ? Math.round(t.terbayar * 100 / t.total) : 0) + '%"></i></div></div>' +
        (t.menggantikan ? '<p class="kecil mt16">Pengganti dari ' + esc(t.menggantikan) + '</p>' : '') + (t.status === 'Dibatalkan' ? '<p class="kecil mt16" style="color:var(--c-merah)">Dibatalkan: ' + esc(t.alasan_batal) + (t.pengganti ? ' · pengganti ' + esc(t.pengganti) : '') + '</p>' : '') +
        '<div class="kolom mt16">' + (t.status === 'Draf' && Sesi.boleh('tagihan.kelola') ? '<button class="btn btn-emas blok" id="d-terbit">' + ik('send') + ' Terbitkan</button><a class="btn btn-garis blok" href="#/tagihan-baru?draf=' + t.id + '">' + ik('pencil') + ' Ubah draf</a><button class="btn btn-bahaya-garis blok" id="d-hapus">Hapus draf</button>' : '') +
          (bisaBayar && Sesi.boleh('tagihan.bayar') ? '<button class="btn btn-emas blok" id="d-bayar">' + ik('banknote') + ' Catat Pembayaran</button>' : '') +
          '<button class="btn btn-garis blok" id="d-cetak">' + ik('printer') + ' Cetak / PDF</button>' + (t.kontak_siswa && t.status !== 'Draf' ? '<a class="btn btn-wa blok" target="_blank" rel="noopener" href="' + waLink((t.kontak_siswa.match(/\+?(\d{9,15})/) || [])[1] || '', 'Halo ' + t.nama_siswa + ', berikut tagihan ' + t.nomor + ' sebesar ' + fRp(t.total) + ', jatuh tempo ' + fTgl(t.jatuh_tempo) + '. Sisa: ' + fRp(t.sisa) + '.') + '">' + ik('message-circle') + ' Kirim lewat WhatsApp</a>' : '') +
          (t.status !== 'Draf' && t.status !== 'Dibatalkan' && Sesi.boleh('tagihan.batal') ? '<button class="btn btn-bahaya-garis blok" id="d-batal">Batalkan & terbitkan pengganti</button>' : '') + '</div></div>' +
        '<div class="kartu"><h3 class="mb16">Riwayat pembayaran</h3>' + (t.pembayaran.length ? t.pembayaran.map(function (b) { return '<div class="jadwal-baris atas"><span class="ubin-ikon hijau">' + ik('check', 's16') + '</span><div class="tumbuh"><b>Pembayaran ke-' + b.pembayaran_ke + '</b> · ' + fRp(b.jumlah) + '<div class="redup kecil">' + fTgl(b.tanggal_bayar) + ' · ' + esc(b.metode) + ' · diterima ' + esc(b.nama_penerima) + '</div><div class="baris mt8"><button class="aksi-pil" data-foto="' + b.id_foto_penerimaan + '">Foto penerimaan</button>' + (b.id_bukti ? '<button class="aksi-pil" data-foto="' + b.id_bukti + '">Bukti</button>' : '') + '<button class="aksi-pil" data-kw="' + b.id + '">Kwitansi</button><button class="aksi-pil" data-struk="' + b.id + '" title="Cetak ke printer thermal 58/80 mm">Struk</button></div></div></div>'; }).join('') : '<p class="redup kecil">Belum ada pembayaran.</p>') + '</div></aside></div>';
    Berkas.pasang(ctx.el);
    var on = function (s, f) { var x = $(s, ctx.el); if (x) x.onclick = f; };
    on('#d-cetak', function () { cetakInvoice(t); });
    on('#d-terbit', function () { var b = this; sibuk(b, function () { return T('tagihan.terbitkan', { ids: [t.id] }).then(function () { Toast.sukses('Invoice diterbitkan.'); ctx.segarkan(); }, tampilGalat); }); });
    on('#d-hapus', function () { konfirmasi('Hapus draf?', 'Draf invoice akan dihapus.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('tagihan.hapusDraf', { id: t.id }).then(function () { location.hash = '#/tagihan'; }, tampilGalat); }); });
    on('#d-batal', function () { konfirmasi('Batalkan invoice ' + t.nomor + '?', 'Nomor dan riwayatnya tetap tersimpan. Draf pengganti dibuat dengan isi yang sama untuk dikoreksi.', { bahaya: true, ya: 'Batalkan', alasan: 'Alasan pembatalan' }).then(function (a) { if (a) T('tagihan.batal', { id: t.id, alasan: a, pengganti: true }).then(function (r) { Toast.sukses('Invoice dibatalkan, draf pengganti dibuat.'); location.hash = '#/tagihan-baru?draf=' + r.id_pengganti; }, tampilGalat); }); });
    on('#d-bayar', function () { formBayar(t, ctx); });
    ctx.el.addEventListener('click', function (e) { var f = e.target.closest('[data-foto]'); if (f) bukaBerkas(f.getAttribute('data-foto')); var k = e.target.closest('[data-kw]'); if (k) cetakKwitansi(t, t.pembayaran.filter(function (b) { return b.id === k.getAttribute('data-kw'); })[0]); var sk = e.target.closest('[data-struk]'); if (sk) cetakStrukKwitansi(t, t.pembayaran.filter(function (b) { return b.id === sk.getAttribute('data-struk'); })[0]); });
  });
}
function formBayar(t, ctx) {
  var M = ['Tunai', 'Transfer bank', 'QRIS'];
  var m = Modal.buka({ judul: 'Catat pembayaran ke-' + (t.pembayaran.length + 1), isi: '<div class="pita-info mb16">' + ik('info') + '<span>Sisa tagihan <b>' + fRp(t.sisa) + '</b>. Foto penerimaan <b>wajib</b>: foto saat uang diterima oleh penerimanya.</span></div><div class="grid g2" style="gap:16px">' +
    '<div class="isian"><label>Tanggal bayar</label><input class="inp" type="date" id="b-tgl" value="' + hariIni() + '"></div><div class="isian"><label>Jumlah (Rp)</label>' + inpRp('id="b-jml" aria-describedby="b-jml-ket"', t.sisa) + '<span class="bantu" id="b-jml-ket"></span></div>' +
    '<div class="isian"><label>Metode</label><div class="segmen" id="b-metode">' + M.map(function (x, i) { return '<label><input type="radio" name="metode" value="' + x + '"' + (i ? '' : ' checked') + '>' + x + '</label>'; }).join('') + '</div></div><div class="isian"><label>Nama penerima uang</label><input class="inp" id="b-penerima" value="' + esc(Sesi.boot.me.nama) + '"></div></div>' +
    '<div class="grid g2 mt16" style="gap:12px">' + kotakUnggah('foto', 'Foto', 'image/*', 'Foto penerimaan (wajib)', true) + kotakUnggah('bukti', 'Dokumen', 'image/*,application/pdf', 'Bukti transfer (opsional)') + '</div><p class="redup kecil mt8" id="b-cap">Foto diberi cap tanggal dan jam otomatis.</p>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="b-ok" disabled>Simpan Pembayaran</button>' });
  pasangUnggah(m.el);
  var ketJml = function () { var j = rpAngka($('#b-jml', m.el).value), k = $('#b-jml-ket', m.el); k.textContent = j > t.sisa ? 'Melebihi sisa tagihan ' + fRp(t.sisa) + '.' : j ? terbilang(j) + (j === t.sisa ? ' (lunas)' : ' — sisa ' + fRp(t.sisa - j)) : ''; };   // v1.5.0: nominal dibaca ulang dengan huruf sebelum disimpan
  $('#b-jml', m.el).addEventListener('input', ketJml); ketJml();
  m.el.addEventListener('berkas', function () { $('#b-ok', m.el).disabled = !nilaiUnggah(m.el, 'foto'); });
  $('#b-ok', m.el).onclick = function () {
    var foto = nilaiUnggah(m.el, 'foto'); if (!foto) return Toast.galat('Foto penerimaan wajib diunggah.');
    var n = App.sekarang(), btn = this;
    sibuk(btn, function () {
      return capFoto(foto, ['Diterima ' + fTgl(n.ymd) + ' ' + n.jam.slice(0, 5) + ' ' + n.zona, (t.nomor || '') + ' · ' + t.nama_siswa]).then(function (cap) {
        return T('bayar.catat', { id_tagihan: t.id, tanggal_bayar: $('#b-tgl', m.el).value, jumlah: rpAngka($('#b-jml', m.el).value), metode: $('input[name=metode]:checked', m.el).value, nama_penerima: $('#b-penerima', m.el).value, foto_penerimaan: cap, bukti: nilaiUnggah(m.el, 'bukti') || '' }, { batasMs: 120000 });
      }).then(function (r) { m.tutup(); Toast.sukses('Pembayaran ke-' + r.pembayaran_ke + ' tercatat (' + r.no_kwitansi + '). Status: ' + r.status + '.'); ctx.segarkan(); }, function (er) { tampilGalat(er); });
    });
  };
}

/* ================= PENEMPATAN KERJA ================= */
var WARNA_TAHAP = ['#CBD5E1', 'var(--c-primer)', 'var(--c-aksen)', '#2A9D8F', 'var(--c-hijau)', '#5B7DB1', '#8A6A1F'];
Router.daftar('penempatan', {
  judul: function () { return typeof labelMenuPenempatan === 'function' ? labelMenuPenempatan() : 'Penempatan/OJT'; }, sub: function () { return (typeof labelMenuPenempatan === 'function' ? labelMenuPenempatan() : 'Penempatan/OJT') + ' / Papan Tahapan'; }, izin: 'penempatan.lihat', muat: function () { return [['penempatan.data', {}]]; },
  render: function (ctx) {
    var st = ctx.st; st.tampil = st.tampil || 'papan';
    return Q('penempatan.data', {}).then(function (d) {
      if (ctx.basi()) return;
      if (!d.program.length) { ctx.el.innerHTML = '<div class="kartu">' + kosong('globe', 'Belum ada program penempatan', 'Tambahkan program penempatan, misalnya Jepang atau WBL.', Sesi.boleh('penempatan.kelola') ? '<button class="btn btn-emas" id="pp-baru">Tambah Program</button>' : '') + '</div>'; var b0 = $('#pp-baru', ctx.el); if (b0) b0.onclick = function () { formProgramPenempatan({}, ctx); }; return; }
      st.prog = st.prog && d.program.some(function (p) { return p.id === st.prog; }) ? st.prog : d.program[0].id;
      var P = d.program.filter(function (p) { return p.id === st.prog; })[0], rows = d.baris.filter(function (r) { return r.id_program_penempatan === st.prog; });
      var kelola = Sesi.boleh('penempatan.kelola'), apn = Sesi.boot.me.role === 'APN';
      ctx.el.innerHTML = (apn ? '<div class="grid g3 mb24" style="grid-template-columns:repeat(' + Math.min(6, P.tahap.length + 1) + ',minmax(0,1fr))"><div class="stat"><div class="lbl">Pendataan</div><div class="nilai">' + rows.length + '</div></div>' + P.tahap.map(function (t) { return '<div class="stat"><div class="lbl">' + esc(t) + '</div><div class="nilai">' + rows.filter(function (r) { return r.tahap === t; }).length + '</div></div>'; }).join('') + '</div>' : '') +
        '<div class="baris bungkus mb24">' + d.program.map(function (p) { return '<button class="btn ' + (p.id === st.prog ? 'btn-navy' : 'btn-garis') + '" data-prog="' + p.id + '">' + esc(p.nama.replace(/^Penempatan /, '')) + '</button>'; }).join('') + (kelola ? '<button class="btn btn-hantu" style="border:1.5px dashed var(--c-garis)" id="pp-baru">+ Program</button>' : '') +
        '<span class="tumbuh"></span>' + (kelola ? '<button class="btn btn-garis kecil" id="pd-tambah">' + ik('user-plus', 's16') + ' Tambah peserta</button><button class="btn btn-hantu kecil" id="pp-ubah" title="Ubah nama, tahap, atau hapus program ini">' + ik('settings-2', 's16') + ' Atur program</button>' : '') + '<button class="btn btn-garis kecil" id="pd-xlsx">' + ik('download', 's16') + '</button><div class="segmen"><button data-tampil="papan" class="' + (st.tampil === 'papan' ? 'aktif' : '') + '">Papan</button><button data-tampil="tabel" class="' + (st.tampil === 'tabel' ? 'aktif' : '') + '">Tabel</button></div></div><div id="pp-isi"></div>';
      var isi = $('#pp-isi', ctx.el);
      if (st.tampil === 'papan') {
        isi.innerHTML = '<div class="papan">' + P.tahap.map(function (t, i) { var k = rows.filter(function (r) { return r.tahap === t; }); return '<div class="kolom-papan" data-tahap="' + esc(t) + '" style="--warna:' + WARNA_TAHAP[i % 7] + '"><h4>' + esc(t) + ' <span class="hitung">' + k.length + '</span></h4>' +
          k.map(function (r) { return '<div class="kartu-papan" draggable="' + kelola + '" data-pd="' + r.id + '"><div class="baris">' + avatar(r.nama, r.foto) + '<div class="tumbuh potong"><b class="potong">' + esc(r.nama) + '</b><span class="redup kecil">' + esc(r.id_orang) + '</span></div></div><div class="baris antara mt8 kecil"><span class="redup">' + fTgl(r.tanggal_tahap, 'pendek') + '</span>' + (r.negara || r.kota ? '<span class="chip emas" style="height:22px">' + esc([r.negara, r.kota].filter(String).join(' · ')) + '</span>' : '') + '</div></div>'; }).join('') + '</div>'; }).join('') + '</div>';
        if (kelola) {
          var seret = null;
          isi.addEventListener('dragstart', function (e) { seret = e.target.closest('[data-pd]'); if (seret) seret.classList.add('seret'); });
          isi.addEventListener('dragend', function () { if (seret) seret.classList.remove('seret'); $$('.kolom-papan', isi).forEach(function (k) { k.classList.remove('hover'); }); });
          isi.addEventListener('dragover', function (e) { var k = e.target.closest('.kolom-papan'); if (k) { e.preventDefault(); $$('.kolom-papan', isi).forEach(function (x) { x.classList.toggle('hover', x === k); }); } });
          isi.addEventListener('drop', function (e) { var k = e.target.closest('.kolom-papan'); if (!k || !seret) return; e.preventDefault(); var r = rows.filter(function (x) { return x.id === seret.getAttribute('data-pd'); })[0], t = k.getAttribute('data-tahap'); if (r.tahap !== t) ubahTahap(r, t, ctx); });
        }
      } else {
        isi.innerHTML = tabel({ baris: rows, per: 50, satuan: 'orang', kolom: [{ label: 'Nama', render: function (r) { return '<span class="utama">' + namaKlik(r.nama, r.id_orang) + '</span><span class="sub">' + esc(r.kab_kota || '') + (r.umur ? ' · ' + r.umur + ' th' : '') + '</span>'; } }, { label: 'Tahap', render: function (r) { return pill(r.tahap) + '<span class="sub">' + fTgl(r.tanggal_tahap, 'pendek') + '</span>'; } },
          { label: 'Penempatan', render: function (r) { return esc(r.perusahaan_penempatan || '–') + '<span class="sub">' + esc([r.kota, r.negara].filter(String).join(', ') + (r.mulai_ditempatkan ? ([r.kota, r.negara].filter(String).length ? ' · ' : '') + 'Mulai ' + fTgl(r.mulai_ditempatkan, 'pendek') : '')) + '</span>' + (r.rentang_gaji ? '<span class="sub">' + esc(r.rentang_gaji) + '</span>' : ''); } }, { label: 'Petugas', k: 'petugas' }, { label: 'Aksi', kls: 'aksi', render: function (r) { return '<button class="aksi-pil" data-pd="' + r.id + '">Buka</button>'; } }] });
      }
      Berkas.pasang(isi);
      ctx.el.addEventListener('click', function (e) {
        var pg = e.target.closest('[data-prog]'); if (pg) { st.prog = pg.getAttribute('data-prog'); ctx.segarkan(); return; }
        var tp = e.target.closest('[data-tampil]'); if (tp) { st.tampil = tp.getAttribute('data-tampil'); ctx.segarkan(); return; }
        var pd = e.target.closest('[data-pd]'); if (pd && !e.target.closest('.nama-klik')) { lacikPendataan(rows.filter(function (x) { return x.id === pd.getAttribute('data-pd'); })[0], P, ctx); return; }
        if (e.target.closest('#pp-baru')) formProgramPenempatan({}, ctx);
        if (e.target.closest('#pp-ubah')) formProgramPenempatan(P, ctx);
        if (e.target.closest('#pd-xlsx')) Xlsx.unduh('Penempatan-' + P.nama + '-' + hariIni(), P.nama, ['No', 'Nama', 'Tahap', 'Tanggal Tahap', 'Perusahaan', 'Kota', 'Negara', 'Mulai Ditempatkan', 'Masa Kontrak'].concat(P.jenis === 'OJT' ? [] : ['Rentang Gaji'], ['Petugas']), rows.map(function (r, i) { return [i + 1, r.nama, r.tahap, r.tanggal_tahap, r.perusahaan_penempatan, r.kota, r.negara, r.mulai_ditempatkan, r.masa_kontrak].concat(P.jenis === 'OJT' ? [] : [r.rentang_gaji], [r.petugas]); }));
        if (e.target.closest('#pd-tambah') && typeof pilihCalonPenempatan === 'function') { pilihCalonPenempatan(P, rows, ctx, d.program, d.baris); return; }   // v1.4.0: pilih siswa atau tambah orang baru
        if (e.target.closest('#pd-tambah')) Q('pendataan.kandidat', { q: '' }).then(function (k) { pilihSiswaDialog(k.map(function (x) { return { id: x.id, nama: x.nama, nik_samar: (x.umur ? x.umur + ' th' : ''), kab_kota: x.kab_kota }; }), function (ids) { return T('pendataan.tambah', { id_program_penempatan: st.prog, ids: ids }).then(function (r) { Toast.sukses(r.jumlah + ' orang ditambahkan.'); ctx.segarkan(); }); }); });
      });
    });
  }
});
function ubahTahap(r, tahap, ctx) {
  var m = Modal.buka({ judul: 'Pindah ke tahap "' + tahap + '"', isi: '<p><b>' + esc(r.nama) + '</b>: ' + esc(r.tahap) + ' → <b>' + esc(tahap) + '</b></p><div class="isian mt16"><label>Tanggal</label><input class="inp" type="date" id="tt" value="' + hariIni() + '"></div><div class="isian mt16"><label>Catatan</label><textarea class="inp" id="tc" rows="2" placeholder="Contoh: jadwal interview 20 Desember, 09.00 WIB"></textarea></div><label class="cek mt16"><input type="checkbox" id="tk"> Kirim pemberitahuan ke peserta (WhatsApp/email)</label>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="t-ok">Simpan</button>' });
  $('#t-ok', m.el).onclick = function () { sibuk(this, function () { return T('pendataan.tahap', { id: r.id, tahap: tahap, tanggal: $('#tt', m.el).value, catatan: $('#tc', m.el).value, kirim: $('#tk', m.el).checked }).then(function () { m.tutup(); Toast.sukses('Tahap diperbarui.'); ctx.segarkan(); }, tampilGalat); }); };
}
function lacikPendataan(r, P, ctx) {
  var kelola = Sesi.boleh('penempatan.kelola');
  var spec = [{ k: 'perusahaan_penempatan', label: 'Perusahaan / tempat kerja', lebar: 'penuh' }, { k: 'kota', label: 'Kota' }, { k: 'negara', label: 'Negara' }, { k: 'mulai_ditempatkan', label: 'Mulai ditempatkan', tipe: 'tanggal' }, { k: 'masa_kontrak', label: 'Masa kontrak (opsional)', ph: 'Contoh: 3 tahun' }].concat(P.jenis === 'OJT' ? [] : [{ k: 'rentang_gaji', label: 'Rentang gaji', tipe: 'pilih', opsi: RENTANG_GAJI }], [ /* v1.7.0: gaji tidak berlaku untuk OJT */ { k: 'catatan', label: 'Catatan', tipe: 'area', baris: 2, lebar: 'penuh' }]);
  var m = Modal.buka({ laci: true, judul: r.nama, isi: '<div class="baris mb16">' + avatarBesar(r.nama, r.foto, 56) + '<div><div class="baris bungkus">' + pill(r.tahap) + '<span class="chip abu">' + esc(P.nama) + '</span></div><div class="redup kecil mt8">' + fHp(r.no_hp) + '</div></div></div>' +
    (kelola ? '<div class="isian mb16"><label>Pindah tahap</label><select class="inp" id="ld-t">' + P.tahap.map(function (t) { return '<option' + (t === r.tahap ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>' : '') +
    '<h4 class="mb8">Data penempatan</h4>' + F.render(spec, r) + '<h4 class="mt24 mb8">Riwayat tahap</h4><div id="ld-r"><div class="sk sk-baris"></div></div>',
    kaki: kelola ? '<button class="btn btn-bahaya-garis kecil" id="ld-hapus">Hapus</button><span class="tumbuh"></span><button class="btn btn-garis" data-tutup>Tutup</button><button class="btn btn-emas" id="ld-ok">Simpan</button>' : undefined });
  Berkas.pasang(m.el);
  if (!kelola) $$('input,textarea,select', m.el).forEach(function (x) { x.disabled = true; });
  Q('pendataan.riwayat', { id: r.id }, { ttl: 0 }).then(function (h) { $('#ld-r', m.el).innerHTML = h.map(function (x) { return '<div class="baris atas kecil" style="padding:6px 0">' + ik('circle-dot', 's14 emas') + '<div><b>' + esc(x.tahap) + '</b> <span class="redup">· ' + fTgl(x.tanggal, 'pendek') + ' · ' + esc(x.petugas) + '</span>' + (x.catatan ? '<div>' + esc(x.catatan) + '</div>' : '') + '</div></div>'; }).join('') || '<p class="redup kecil">Belum ada.</p>'; });
  if (!kelola) return;
  $('#ld-ok', m.el).onclick = function () {
    var data = F.baca(m.el, spec), t = $('#ld-t', m.el).value;
    sibuk(this, function () { return T('pendataan.simpan', { id: r.id, data: data }).then(function () { if (t !== r.tahap) return T('pendataan.tahap', { id: r.id, tahap: t }); }).then(function () { m.tutup(); Toast.sukses('Tersimpan.'); ctx.segarkan(); }, tampilGalat); });
  };
  $('#ld-hapus', m.el).onclick = function () { konfirmasi('Hapus dari program penempatan?', esc(r.nama) + ' dikeluarkan dari ' + esc(P.nama) + '.', { bahaya: true, ya: 'Hapus' }).then(function (y) { if (y) T('pendataan.hapus', { id: r.id }).then(function () { m.tutup(); ctx.segarkan(); }, tampilGalat); }); };
}
function formProgramPenempatan(p, ctx) {
  var m = Modal.buka({ judul: p.id ? 'Atur program penempatan' : 'Tambah program penempatan', isi: '<div class="kolom jarak-16"><div class="isian"><label>Nama program</label><input class="inp" id="pp-n" value="' + esc(p.nama || '') + '" placeholder="Contoh: Penempatan Jepang"></div><div class="isian"><label>Jenis</label><select class="inp" id="pp-j">' + ['Jepang', 'WBL', 'OJT', 'Lainnya'].map(function (x) { return '<option' + (p.jenis === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
    '<div class="isian"><label>Tahapan (satu per baris, berurutan)</label><textarea class="inp" id="pp-t" rows="6">' + esc((p.tahap || ['Pendaftaran selesai', 'Interview', 'Proses visa', 'Berangkat', 'Sudah penempatan']).join('\n')) + '</textarea><span class="bantu">Contoh WBL tanpa proses visa.</span></div></div>', kaki: (p.id ? '<button class="btn btn-bahaya" id="pp-hapus" style="margin-right:auto">' + ik('trash-2', 's16') + ' Hapus program</button>' : '') + '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="pp-ok">Simpan</button>' });
  var bh = $('#pp-hapus', m.el);   // v1.4.1: program penempatan bisa dikurangi
  if (bh) bh.onclick = function () {
    var hapus = function (yakin) { return T('penempatan.program.hapus', { id: p.id, yakin: !!yakin }); };
    konfirmasi('Hapus program ' + p.nama + '?', 'Program hilang dari daftar ' + (typeof labelMenuPenempatan === 'function' ? labelMenuPenempatan() : 'Penempatan') + '. Bisa dipulihkan admin bila diperlukan.', { bahaya: true, ya: 'Lanjut hapus' }).then(function (y) {
      if (!y) return;
      hapus(false).then(function (r) {
        if (r && r.dihapus) { m.tutup(); Toast.sukses('Program ' + p.nama + ' dihapus.'); if (ctx.st) ctx.st.prog = null; ctx.segarkan(); return; }
        if (!r || !r.perlu_yakin) return;
        konfirmasi('Program masih berisi data', 'Program <b>' + esc(r.nama) + '</b> berisi <b>' + r.anggota + ' orang</b>' + (r.link ? ' dan dipakai <b>' + r.link + ' link pendaftaran aktif</b>' : '') + '. Data orang tetap tersimpan (tidak ikut terhapus), tetapi tidak tampil lagi di papan ini' + (r.link ? ' dan link tersebut tidak bisa dipakai' : '') + '. Tetap hapus program?', { bahaya: true, ya: 'Ya, hapus program' }).then(function (y2) {
          if (y2) hapus(true).then(function () { m.tutup(); Toast.sukses('Program ' + p.nama + ' dihapus.'); if (ctx.st) ctx.st.prog = null; ctx.segarkan(); }, tampilGalat);
        });
      }, tampilGalat);
    });
  };
  $('#pp-ok', m.el).onclick = function () { sibuk(this, function () { return T('penempatan.program', { data: { id: p.id, nama: $('#pp-n', m.el).value, jenis: $('#pp-j', m.el).value, daftar_tahap: $('#pp-t', m.el).value.split('\n').map(function (x) { return x.trim(); }).filter(String) } }).then(function () { m.tutup(); ctx.segarkan(); }, tampilGalat); }); };
}

/* ================= BLAST & TEMPLATE PESAN ================= */
Router.daftar('blast', {
  judul: 'Blast WhatsApp & Email', sub: 'Komunikasi / Blast', izin: 'blast.kirim', tanpaSegarDiam: true,
  muat: function () { return [['program.list', {}], ['blast.riwayat', {}], ['template.list', {}]]; },
  render: function (ctx) {
    var st = ctx.st; st.tab = st.tab || 'kirim'; st.l = st.l || 1; st.s = st.s || { mode: ctx.q.mode || 'program', saluran: 'wa', ids: [] };
    try { var pre = JSON.parse(sessionStorage.getItem('blast_ids') || 'null'); if (pre) { st.s.mode = 'orang'; st.s.ids = pre; sessionStorage.removeItem('blast_ids'); } } catch (e) { }
    return Promise.all([Q('program.list', {}), Q('blast.riwayat', {}), Q('template.list', {}), Q('master.list', {})]).then(function (h) {
      if (ctx.basi()) return;
      var prog = h[0], riwayat = h[1], tpl = h[2], ppn = h[3].program_penempatan || [];
      ctx.el.innerHTML = '<div class="kartu"><div class="tab"><button data-tab="kirim" class="' + (st.tab === 'kirim' ? 'aktif' : '') + '">Kirim Blast</button><button data-tab="riwayat" class="' + (st.tab === 'riwayat' ? 'aktif' : '') + '">Riwayat Kirim</button>' + (Sesi.boleh('blast.template') ? '<button data-tab="template" class="' + (st.tab === 'template' ? 'aktif' : '') + '">Template Pesan</button>' : '') + '</div><div id="bl-isi"></div></div>';
      var el = $('#bl-isi', ctx.el);
      var gambar = function () {
        if (st.tab === 'riwayat') { el.innerHTML = tabel({ baris: riwayat, per: 20, satuan: 'blast', kosong: kosong('send', 'Belum ada blast', ''), kolom: [{ label: 'Judul', render: function (b) { return '<span class="utama">' + esc(b.judul) + '</span><span class="sub">' + esc(b.dibuat) + ' · ' + esc(b.pengubah) + '</span>'; } }, { label: 'Saluran', render: function (b) { return '<span class="chip">' + esc(b.saluran) + '</span>'; } }, { label: 'Hasil', render: function (b) { var t = b.terkirim + b.antri + b.gagal || 1; return '<div style="display:flex;height:8px;border-radius:4px;overflow:hidden;width:140px;background:var(--t-abu)"><i style="width:' + (b.terkirim * 100 / t) + '%;background:var(--c-hijau)"></i><i style="width:' + (b.antri * 100 / t) + '%;background:#CBD5E1"></i><i style="width:' + (b.gagal * 100 / t) + '%;background:var(--c-merah)"></i></div><span class="sub">' + b.terkirim + ' terkirim · ' + b.antri + ' antre · ' + b.gagal + ' gagal</span>'; } }, { label: 'Penerima', angka: true, k: 'total' }] }); return; }
        if (st.tab === 'template') { el.innerHTML = '<div class="grid g2">' + tpl.map(function (t) { return '<div class="kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis)"><div class="baris antara"><b>' + esc(t.nama) + '</b><span class="chip ' + (t.saluran === 'email' ? '' : 'emas') + '">' + esc(t.saluran) + '</span></div><div class="redup kecil">' + esc(t.kode) + (t.status_persetujuan ? ' · ' + esc(t.status_persetujuan) : '') + '</div><p class="kecil mt8" style="white-space:pre-wrap;max-height:90px;overflow:hidden">' + esc(t.isi) + '</p><button class="aksi-pil" data-tpl="' + esc(t.kode) + '">Ubah</button></div>'; }).join('') + '</div>'; return; }
        var mode = st.s.mode;
        el.innerHTML = '<div class="langkah">' + ['Penerima', 'Saluran', 'Isi Pesan', 'Kirim'].map(function (n, i) { return '<div class="' + (i + 1 < st.l ? 'selesai' : i + 1 === st.l ? 'kini' : '') + '"><i>' + (i + 1 < st.l ? ik('check', 's16') : i + 1) + '</i>' + n + '</div>'; }).join('') + '</div><div id="bl-l"></div>';
        var L = $('#bl-l', el);
        if (st.l === 1) {
          L.innerHTML = '<div class="segmen mb16" id="bl-mode">' + [['program', 'Per program/kelas'], ['status', 'Per status'], ['tahap', 'Per tahap penempatan'], ['orang', 'Per orang']].map(function (x) { return '<button data-mode="' + x[0] + '" class="' + (mode === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="grid g2" style="gap:16px">' +
            (mode === 'program' || mode === 'status' ? '<div class="isian"><label>Program</label><select class="inp" id="bl-prog">' + opsiProgram(prog, st.s.id_program, mode === 'status' ? 'Semua program' : 'Pilih program…') + '</select></div><div class="isian"><label>Status peserta</label><select class="inp" id="bl-status"><option value="">Semua status</option>' + ['Terdaftar', 'Diterima', 'Lulus'].map(function (s) { return '<option' + (st.s.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' : '') +
            (mode === 'tahap' ? '<div class="isian"><label>Program penempatan</label><select class="inp" id="bl-ppn"><option value="">Pilih…</option>' + ppn.map(function (p) { return '<option value="' + p.id + '"' + (st.s.id_program_penempatan === p.id ? ' selected' : '') + '>' + esc(p.nama) + '</option>'; }).join('') + '</select></div><div class="isian"><label>Tahap</label><select class="inp" id="bl-tahap"><option value="">Semua tahap</option>' + (ppn.filter(function (p) { return p.id === st.s.id_program_penempatan; })[0] || { tahap: [] }).tahap.map(function (t) { return '<option' + (st.s.tahap === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>' : '') +
            (mode === 'orang' ? '<div class="isian" style="grid-column:1/-1"><label>Penerima terpilih</label><div class="baris bungkus" id="bl-orang">' + (st.s.ids.length ? st.s.ids.length + ' orang dipilih dari Data Siswa' : '<span class="redup kecil">Pilih siswa di menu Data Siswa, centang, lalu tekan Kirim WhatsApp.</span>') + '</div></div>' : '') + '</div><div id="bl-hasil" class="mt16"></div>' +
            '<div class="baris mt16" style="justify-content:flex-end"><button class="btn btn-emas" id="bl-l1">Lanjut ' + ik('arrow-right') + '</button></div>';
          var muatPenerima = function () {
            var p = { mode: mode, id_program: (($('#bl-prog', L) || {}).value) || '', status: (($('#bl-status', L) || {}).value) || '', id_program_penempatan: (($('#bl-ppn', L) || {}).value) || '', tahap: (($('#bl-tahap', L) || {}).value) || '', ids: st.s.ids };
            Object.assign(st.s, p);
            if ((mode === 'program' && !p.id_program) || (mode === 'tahap' && !p.id_program_penempatan) || (mode === 'orang' && !p.ids.length)) { $('#bl-hasil', L).innerHTML = ''; st.penerima = []; return; }
            $('#bl-hasil', L).innerHTML = '<div class="sk sk-baris"></div>';
            Q('blast.penerima', p, { ttl: 0 }).then(function (r) { st.penerima = r; var hpSalah = r.filter(function (x) { return !x.hp_valid; }).length, stop = r.filter(function (x) { return x.berhenti; }).length; $('#bl-hasil', L).innerHTML = '<div class="pita-info">' + ik('users') + '<span><b>' + r.length + ' penerima</b>' + (hpSalah ? ' · <span style="color:var(--c-merah)">' + hpSalah + ' nomor tidak valid</span>' : '') + (stop ? ' · ' + stop + ' berhenti berlangganan (dilewati)' : '') + '</span></div>'; }, tampilGalat);
          };
          L.onchange = function (e) { if (e.target.id === 'bl-ppn') { st.s.id_program_penempatan = e.target.value; st.s.tahap = ''; gambar(); return; } muatPenerima(); };
          muatPenerima();
          $('#bl-mode', L).onclick = function (e) { var b = e.target.closest('[data-mode]'); if (b) { st.s.mode = b.getAttribute('data-mode'); gambar(); } };
          $('#bl-l1', L).onclick = function () { if (!st.penerima || !st.penerima.length) return Toast.galat('Pilih penerima dulu.'); st.l = 2; gambar(); };
        } else if (st.l === 2) {
          L.innerHTML = '<div class="grid g3">' + [['wa', 'message-circle', 'WhatsApp', 'Lewat nomor WhatsApp perusahaan'], ['email', 'mail', 'Email', 'Lewat pengirim email di Pengaturan'], ['keduanya', 'send', 'Keduanya', 'WhatsApp dan email']].map(function (x) { return '<button class="kartu klik" data-sal="' + x[0] + '" style="text-align:left;border:2px solid ' + (st.s.saluran === x[0] ? 'var(--c-aksen)' : 'transparent') + '"><span class="ubin-ikon ' + (x[0] === 'wa' ? 'hijau' : 'navy') + '">' + ik(x[1]) + '</span><h4 class="mt8">' + x[2] + '</h4><p class="redup kecil">' + x[3] + '</p></button>'; }).join('') + '</div>' +
            (App.set('WA_MODE') === 'tombol' || !App.set('WA_MODE') ? '<div class="pita-peringatan mt16">' + ik('info') + '<span>WhatsApp otomatis belum tersambung, jadi WhatsApp dikirim lewat tombol sekali klik per penerima.</span></div>' : '') +
            '<div class="baris mt16" style="justify-content:space-between"><button class="btn btn-garis" data-l="1">' + ik('arrow-left') + ' Kembali</button><button class="btn btn-emas" data-l="3">Lanjut ' + ik('arrow-right') + '</button></div>';
          L.onclick = function (e) { var s = e.target.closest('[data-sal]'); if (s) { st.s.saluran = s.getAttribute('data-sal'); gambar(); } var l = e.target.closest('[data-l]'); if (l) { st.l = +l.getAttribute('data-l'); gambar(); } };
        } else if (st.l === 3) {
          var contoh = st.penerima[0] || { vars: {} }, vars = ['nama', 'program', 'tanggal_mulai', 'lokasi', 'link_peta', 'instruktur', 'kontak_admin', 'perusahaan'];
          L.innerHTML = '<div class="grid g2"><div class="kolom jarak-16"><div class="isian"><label>Judul blast (untuk riwayat)</label><input class="inp" id="bl-judul" value="' + esc(st.s.judul || '') + '"></div><div class="isian"><label>Pakai template</label><select class="inp" id="bl-tpl"><option value="">Tulis sendiri</option>' + tpl.map(function (t) { return '<option value="' + esc(t.kode) + '">' + esc(t.nama) + '</option>'; }).join('') + '</select></div>' +
            '<div class="baris bungkus">' + vars.map(function (v) { return '<button type="button" class="chip" data-var="{' + v + '}" style="border:0;cursor:pointer">{' + v + '}</button>'; }).join('') + '</div>' +
            (st.s.saluran !== 'email' ? '<div class="isian"><label>Pesan WhatsApp</label><textarea class="inp" id="bl-wa" rows="7">' + esc(st.s.isi_wa || 'Halo {nama},\n\n') + '</textarea></div>' : '') +
            (st.s.saluran !== 'wa' ? '<div class="isian"><label>Subjek email</label><input class="inp" id="bl-sub" value="' + esc(st.s.subjek_email || 'Informasi {program}') + '"></div><div class="isian"><label>Isi email</label><textarea class="inp" id="bl-em" rows="6">' + esc(st.s.isi_email || st.s.isi_wa || 'Halo {nama},\n\n') + '</textarea></div>' : '') + '</div>' +
            '<div><div class="redup kecil mb8">Pratinjau dengan data ' + esc(contoh.nama || '') + '</div><div style="background:#ECE5DD;border-radius:20px;padding:20px;min-height:260px"><div id="bl-pra" style="background:#DCF8C6;border-radius:12px 12px 12px 4px;padding:10px 12px;white-space:pre-wrap;font-size:13.5px;color:#111827;max-width:92%;box-shadow:0 1px 1px rgba(0,0,0,.1)"></div></div><div id="bl-kosong" class="mt8"></div></div></div>' +
            '<div class="baris mt16" style="justify-content:space-between"><button class="btn btn-garis" data-l="2">' + ik('arrow-left') + ' Kembali</button><button class="btn btn-emas" data-l="4">Lanjut ' + ik('arrow-right') + '</button></div>';
          var aktif = null;
          var pra = function () {
            st.s.judul = $('#bl-judul', L).value; if ($('#bl-wa', L)) st.s.isi_wa = $('#bl-wa', L).value; if ($('#bl-em', L)) { st.s.isi_email = $('#bl-em', L).value; st.s.subjek_email = $('#bl-sub', L).value; }
            var v = Object.assign({ perusahaan: App.set('NAMA_PERUSAHAAN'), kontak_admin: App.set('WA_ADMIN') ? '+' + App.set('WA_ADMIN') : '' }, contoh.vars || {}), teks = st.s.saluran === 'email' ? st.s.isi_email : st.s.isi_wa;
            var hasil = String(teks || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] ? v[k] : '⟨' + k + ' kosong⟩'; });
            $('#bl-pra', L).textContent = hasil;
            var kos = (String(teks || '').match(/\{(\w+)\}/g) || []).filter(function (m) { return !v[m.slice(1, -1)]; });
            $('#bl-kosong', L).innerHTML = kos.length ? '<div class="pita-peringatan">' + ik('triangle-alert') + '<span>Isian kosong untuk penerima ini: ' + esc(kos.join(', ')) + '. Blast akan ditahan bila ada isian kosong.</span></div>' : '';
          };
          L.addEventListener('focusin', function (e) { if (e.target.tagName === 'TEXTAREA' || e.target.id === 'bl-sub') aktif = e.target; });
          L.oninput = pra; pra();
          L.onclick = function (e) {
            var v = e.target.closest('[data-var]'); if (v) { var t = aktif || $('#bl-wa', L) || $('#bl-em', L); var p = t.selectionStart || t.value.length; t.value = t.value.slice(0, p) + v.getAttribute('data-var') + t.value.slice(p); t.focus(); pra(); }
            var l = e.target.closest('[data-l]'); if (l) { pra(); st.l = +l.getAttribute('data-l'); gambar(); }
          };
          $('#bl-tpl', L).onchange = function () { var t = tpl.filter(function (x) { return x.kode === this.value; }.bind(this))[0]; if (!t) return; if ($('#bl-wa', L)) $('#bl-wa', L).value = t.isi; if ($('#bl-em', L)) { $('#bl-em', L).value = t.isi; $('#bl-sub', L).value = t.subjek; } pra(); };
        } else {
          var n = st.penerima.filter(function (x) { return !x.berhenti; }).length;
          L.innerHTML = '<div class="grid g2"><div class="kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis)"><h4 class="mb8">Ringkasan</h4><div class="kolom kecil"><div class="baris antara"><span class="redup">Penerima</span><b>' + n + '</b></div><div class="baris antara"><span class="redup">Saluran</span><b>' + esc(st.s.saluran) + '</b></div><div class="baris antara"><span class="redup">Jeda antarpesan</span><b>' + esc(App.set('WA_JEDA_DETIK') || 4) + ' detik</b></div></div></div>' +
            '<div class="kolom jarak-16"><div class="segmen" id="bl-jad"><button data-j="sekarang" class="aktif">Kirim sekarang</button><button data-j="nanti">Jadwalkan</button></div><input class="inp sembunyi" type="datetime-local" id="bl-waktu"></div></div>' +
            '<div class="baris mt16" style="justify-content:space-between"><button class="btn btn-garis" data-l="3">' + ik('arrow-left') + ' Kembali</button><button class="btn btn-emas" id="bl-kirim">' + ik('send') + ' Kirim ke ' + n + ' penerima</button></div><div id="bl-tombol" class="mt16"></div>';
          L.onclick = function (e) { var j = e.target.closest('[data-j]'); if (j) { $$('#bl-jad button', L).forEach(function (b) { b.classList.toggle('aktif', b === j); }); $('#bl-waktu', L).classList.toggle('sembunyi', j.getAttribute('data-j') !== 'nanti'); } var l = e.target.closest('[data-l]'); if (l) { st.l = +l.getAttribute('data-l'); gambar(); } };
          $('#bl-kirim', L).onclick = function () {
            var w = $('#bl-waktu', L), jadwal = !w.classList.contains('sembunyi') && w.value ? w.value.replace('T', ' ') + ':00' : '';
            sibuk(this, function () { return T('blast.kirim', { sasaran: { mode: st.s.mode, id_program: st.s.id_program, status: st.s.status, id_program_penempatan: st.s.id_program_penempatan, tahap: st.s.tahap, ids: st.s.ids }, saluran: st.s.saluran, judul: st.s.judul, isi_wa: st.s.isi_wa, subjek_email: st.s.subjek_email, isi_email: st.s.isi_email, jadwal: jadwal }).then(function (r) {
              Toast.sukses(r.antri + ' pesan masuk antrean' + (jadwal ? ' terjadwal' : '') + '.');
              if (r.tombol && r.tombol.length) $('#bl-tombol', L).innerHTML = '<div class="pita-info mb8">' + ik('info') + '<span>Klik satu per satu untuk mengirim lewat WhatsApp di perangkat ini.</span></div><div class="kolom">' + r.tombol.map(function (t) { return '<a class="jadwal-baris" target="_blank" rel="noopener" href="' + esc(t.url) + '" style="color:inherit;text-decoration:none">' + ik('message-circle') + '<b class="tumbuh">' + esc(t.nama) + '</b><span class="btn btn-wa mini">Kirim</span></a>'; }).join('') + '</div>';
              else { st.l = 1; st.tab = 'riwayat'; ctx.segarkan(); }
            }, tampilGalat); });
          };
        }
      };
      gambar();
      ctx.el.addEventListener('click', function (e) {
        var t = e.target.closest('[data-tab]'); if (t) { st.tab = t.getAttribute('data-tab'); $$('[data-tab]', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === t); }); gambar(); }
        var tp = e.target.closest('[data-tpl]'); if (tp) formTemplate(tpl.filter(function (x) { return x.kode === tp.getAttribute('data-tpl'); })[0], ctx);
      });
    });
  }
});
function formTemplate(t, ctx) {
  var m = Modal.buka({ judul: 'Template: ' + t.nama, lebar: 'lebar', isi: '<div class="grid g2" style="gap:16px"><div class="isian"><label>Nama</label><input class="inp" id="tp-n" value="' + esc(t.nama) + '"></div><div class="isian"><label>Saluran</label><select class="inp" id="tp-s">' + ['wa', 'email', 'keduanya'].map(function (x) { return '<option' + (t.saluran === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
    '<div class="isian" style="grid-column:1/-1"><label>Subjek email</label><input class="inp" id="tp-j" value="' + esc(t.subjek) + '"></div><div class="isian" style="grid-column:1/-1"><label>Isi</label><textarea class="inp" id="tp-i" rows="8">' + esc(t.isi) + '</textarea><span class="bantu">Isian otomatis: {nama} {program} {tanggal_mulai} {lokasi} {link_peta} {instruktur} {link} {kontak_admin} {perusahaan} {kode} {nomor} {jumlah}</span></div>' +
    '<div class="isian"><label>Status persetujuan Meta (API resmi)</label><input class="inp" id="tp-p" value="' + esc(t.status_persetujuan || '') + '" placeholder="Disetujui / Menunggu"></div></div>', kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="tp-ok">Simpan</button>' });
  $('#tp-ok', m.el).onclick = function () { sibuk(this, function () { return T('template.simpan', { id: t.id, kode: t.kode, nama: $('#tp-n', m.el).value, saluran: $('#tp-s', m.el).value, subjek: $('#tp-j', m.el).value, isi: $('#tp-i', m.el).value, status_persetujuan: $('#tp-p', m.el).value }).then(function () { m.tutup(); Toast.sukses('Template tersimpan.'); ctx.segarkan(); }, tampilGalat); }); };
}
