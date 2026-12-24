/* =====================================================================
 * hal-v152.js — v1.5.2: Daftar Nomor sertifikat (nomor, penerima, program, tanggal terbit) + atur nomor urut.
 * =================================================================== */
aksiBaca('sertifikat.register sertifikat.urut');
Router.daftar('sertifikat-nomor', {
  judul: 'Nomor Sertifikat', sub: 'Sertifikat / Daftar Nomor', izin: 'sertifikat.lihat',
  muat: function () { return [['sertifikat.register', {}]]; },
  render: function (ctx) {
    var st = ctx.st; st.hal = st.hal || 1; st.q = st.q || ''; st.prog = st.prog || ''; st.th = st.th || ''; st.status = st.status || '';
    return Q('sertifikat.register', {}).then(function (d) {
      if (ctx.basi()) return;
      d = d || [];
      var unik = function (f) { var o = {}; d.forEach(function (r) { var v = f(r); if (v) o[v] = 1; }); return Object.keys(o).sort(); }, th = function (r) { return String(r.tanggal_terbit || '').slice(0, 4); };
      var opsi = function (awal, l, v) { return '<option value="">' + awal + '</option>' + l.map(function (x) { return '<option value="' + esc(x) + '"' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join(''); };
      var kembar = d.filter(function (r) { return r.kembar; }).length;
      ctx.el.innerHTML = tabSertifikat('sertifikat-nomor') + '<div class="kartu tipis"><div class="saring" data-tanpa-kapital><input class="inp" id="dn-cari" placeholder="Cari nomor, nama, atau program" value="' + esc(st.q) + '">' +
        '<select class="inp" id="dn-prog" aria-label="Program">' + opsi('Semua program', unik(function (r) { return r.program; }), st.prog) + '</select><select class="inp" id="dn-th" aria-label="Tahun terbit">' + opsi('Semua tahun', unik(th).reverse(), st.th) + '</select>' +
        '<select class="inp" id="dn-status" aria-label="Status">' + opsi('Semua status', ['Terbit', 'Dibatalkan', 'Dihapus'], st.status) + '</select></div></div>' +
        (kembar ? '<div class="pita-peringatan">' + ik('triangle-alert') + '<span><b>' + kembar + ' sertifikat memakai nomor yang sama dengan sertifikat lain.</b> Ganti salah satunya lewat tab Sertifikat → Ubah.</span></div>' : '') +
        '<div class="judul-hal"><h2>Daftar Nomor</h2><span class="hitung" id="dn-jml"></span><div class="kanan-aksi">' + (Sesi.boleh('sertifikat.terbit') && Sesi.boleh('pengaturan.ubah') ? '<button class="btn btn-garis kecil" id="dn-urut">' + ik('hash', 's16') + ' Atur nomor urut</button>' : '') +
        '<button class="btn btn-garis kecil" id="dn-xlsx">' + ik('download', 's16') + ' Excel</button></div></div><div id="tbl"></div>';
      var saring = function () {
        var k = st.q.toLowerCase();
        return d.filter(function (r) { return (!st.prog || r.program === st.prog) && (!st.th || th(r) === st.th) && (!st.status || r.status === st.status) && (!k || [r.nomor, r.nama, r.program].join(' ').toLowerCase().indexOf(k) > -1); });
      };
      var gambar = function () {
        var data = saring(); $('#dn-jml', ctx.el).textContent = fAngka(data.length) + ' nomor';
        $('#tbl', ctx.el).innerHTML = tabel({ baris: data, hal: st.hal, satuan: 'nomor', kosong: kosong('award', d.length ? 'Tidak ada yang cocok' : 'Belum ada nomor sertifikat', d.length ? 'Ubah kata kunci atau saringan.' : 'Nomor tercatat di sini setelah sertifikat diterbitkan.'),
          kolom: [{ label: 'Nomor sertifikat', render: function (r) { return '<b data-asli>' + esc(r.nomor) + '</b>' + (r.kembar ? '<span class="sub merah">Nomor kembar</span>' : ''); } },
            { label: 'Diterbitkan kepada', render: function (r) { return '<span class="utama">' + (r.id_siswa ? namaKlik(r.nama, r.id_siswa) : esc(r.nama)) + '</span>'; } }, { label: 'Program', render: function (r) { return esc(r.program); } },
            { label: 'Tanggal terbit', render: function (r) { return '<div>' + fTgl(r.tanggal_terbit) + '<span class="sub">Dibuat ' + fTgl(String(r.dibuat).slice(0, 10), 'pendek') + ' ' + esc(String(r.dibuat).slice(11, 16)) + ' oleh ' + esc(r.penerbit || '–') + '</span></div>'; } },
            { label: 'Status', render: function (r) { return '<div>' + pill(r.status) + (r.akhir ? '<span class="sub">' + fTgl(String(r.akhir).slice(0, 10), 'pendek') + (r.ket ? ': ' + esc(r.ket) : '') + '</span>' : '') + '</div>'; } },
            { label: 'Aksi', kls: 'aksi', render: function (r) { return r.status === 'Terbit' ? '<button class="aksi-pil" data-cetak="' + esc(r.id_pendaftaran) + '">Cetak</button>' : ''; } }] });
      };
      gambar(); ikatTabel($('#tbl', ctx.el), st, { gambar: gambar });
      $('#dn-cari', ctx.el).oninput = debounce(function () { st.q = this.value.trim(); st.hal = 1; gambar(); }, 150);
      [['#dn-prog', 'prog'], ['#dn-th', 'th'], ['#dn-status', 'status']].forEach(function (x) { $(x[0], ctx.el).onchange = function () { st[x[1]] = this.value; st.hal = 1; gambar(); }; });
      $('#dn-xlsx', ctx.el).onclick = function () {
        Xlsx.unduh('Daftar-Nomor-Sertifikat-' + hariIni(), 'Nomor Sertifikat', ['No', 'Nomor Sertifikat', 'Diterbitkan Kepada', 'Program', 'Tanggal Terbit', 'Dibuat Pada', 'Diterbitkan Oleh', 'Status', 'Tanggal Batal/Hapus', 'Keterangan'],
          saring().map(function (r, i) { return [i + 1, r.nomor, r.nama, r.program, fTgl(r.tanggal_terbit), r.dibuat, r.penerbit, r.status, r.akhir ? fTgl(String(r.akhir).slice(0, 10)) : '', r.ket]; }));
      };
      var bu = $('#dn-urut', ctx.el); if (bu) bu.onclick = function () { dialogNomorUrut('', function () { ctx.segarkan(); }); };
      $('#tbl', ctx.el).addEventListener('click', function (e) { var c = e.target.closest('[data-cetak]'); if (c) cetakSertifikat([c.getAttribute('data-cetak')]); });
    });
  }
});

/** Atur nomor urut berikutnya. o: { id_program, id_desain, pola } = konteks dari jendela Terbitkan (boleh kosong). */
function dialogNomorUrut(o, sesudah) {
  o = o || {};
  Promise.all([Q('sertifikat.urut', {}, { ttl: 0, paksa: true }), Q('program.list', {}), Q('desain.list', {})]).then(function (h) {
    var urut = {}; h[0].forEach(function (x) { urut[x.tahun] = x.terakhir; });
    var prog = h[1].slice(), awal = o.id_program || (prog.filter(function (p) { return p.status === 'Selesai'; })[0] || prog[0] || {}).id || '';
    if (!prog.length) { Toast.info('Buat program dulu. Nomor urut dihitung menurut tahun selesai program.'); return; }
    var m = Modal.buka({ judul: 'Atur nomor urut sertifikat', isi: '<div class="kolom jarak-16" data-tanpa-kapital>' +
      '<div class="isian"><label for="nu-prog">Lihat contoh untuk program</label><select class="inp" id="nu-prog"' + (o.id_program ? ' disabled' : '') + '>' + prog.map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === awal ? ' selected' : '') + '>' + esc(p.nama) + '</option>'; }).join('') + '</select></div>' +
      (o.id_program ? '' : '<div class="isian"><label for="nu-desain">Desain sertifikat</label><select class="inp" id="nu-desain">' + opsiDesain(h[2], '*', [['*', 'Sesuai pilihan program']]) + '</select></div>') +
      '<div class="isian"><label for="nu-mulai">Nomor urut berikutnya <span id="nu-th"></span></label><input class="inp" id="nu-mulai" type="text" inputmode="numeric" maxlength="6" autocomplete="off"><span class="redup kecil" id="nu-kini"></span></div>' +
      '<div>Nomor yang akan terbit: <b id="nu-contoh" class="ts-contoh">memuat…</b></div><div id="nu-lompat"></div>' +
      '<p class="redup kecil" style="margin:0">Satu urutan dipakai bersama semua program yang selesai di tahun yang sama. Sertifikat yang sudah terbit tidak berubah.</p></div>',
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="nu-ok" disabled>' + ik('save', 's16') + ' Simpan</button>' });
    var inp = $('#nu-mulai', m.el), ok = $('#nu-ok', m.el), out = $('#nu-contoh', m.el), lo = $('#nu-lompat', m.el), no = 0, tahun = '';
    var hitung = function (baru) {
      var g = ++no, q = { id_program: $('#nu-prog', m.el).value, mulai: baru ? 1 : inp.value.trim() }, ds = $('#nu-desain', m.el);
      if (o.pola) q.pola = o.pola; if (o.id_desain !== undefined) q.id_desain = o.id_desain; else if (ds && ds.value !== '*') q.id_desain = ds.value;
      ok.disabled = true; out.textContent = 'memuat…'; out.classList.remove('merah'); lo.innerHTML = '';
      if (!baru && !/^\d{1,6}$/.test(q.mulai) || Number(q.mulai) < 1) { out.textContent = 'Isi angka 1 sampai 999999'; out.classList.add('merah'); return; }
      API.panggil('sertifikat.nomor', q, { diam: true }).then(function (r) {
        if (g !== no) return;
        if (r.tahun !== tahun) { tahun = r.tahun; $('#nu-th', m.el).textContent = '(program selesai tahun ' + tahun + ')'; $('#nu-kini', m.el).textContent = 'Saat ini berikutnya: ' + ((urut[tahun] || 0) + 1) + '. Isi 1 untuk memulai lagi dari 001.'; }
        if (baru) { inp.value = (urut[tahun] || 0) + 1; hitung(); return; }
        out.textContent = r.contoh; ok.disabled = false;
        lo.innerHTML = r.lompat_jumlah ? '<div class="pita-info kecil">' + ik('info', 's16') + '<span>' + fAngka(r.lompat_jumlah) + ' nomor dilompati karena masih tercatat:<br>' + r.lompat.map(function (x) { return '<b>' + esc(x.nomor) + '</b> · ' + esc(x.nama) + ' (' + esc(x.status) + ')'; }).join('<br>') + (r.lompat_jumlah > r.lompat.length ? '<br>dan lainnya' : '') + '<br>Bila itu sertifikat percobaan, hapus dulu: tab Sertifikat → Batalkan → pilih <b>Hapus</b>. Yang berstatus Dibatalkan: tombol Dibatalkan → Pulihkan, lalu Hapus.</span></div>' : '';
      }, function (er) { if (g !== no) return; out.textContent = er.message; out.classList.add('merah'); });
    };
    inp.oninput = debounce(function () { hitung(); }, 300); inp.addEventListener('input', function () { no++; ok.disabled = true; out.textContent = 'memuat…'; });
    $('#nu-prog', m.el).onchange = function () { hitung(true); }; var ds = $('#nu-desain', m.el); if (ds) ds.onchange = function () { hitung(); };
    ok.onclick = function () {
      sibuk(ok, function () { return T('sertifikat.urutAtur', { tahun: tahun, mulai: inp.value.trim() }).then(function () { m.tutup(); Toast.sukses('Nomor urut diatur.'); if (sesudah) sesudah(); }, tampilGalat); });
    };
    hitung(true);
  }, tampilGalat);
}
