/* =====================================================================
 * hal-v147.js — v1.4.7 (hanya tambahan):
 *  1) Dokumen program: nama instansi di blok tanda tangan & label "Dicetak oleh …" mengikuti instansi pemilik program.
 *  2) Terbitkan sertifikat: konfirmasi format nomor per program (kode program, {bulan} Romawi & {tahun} dari tanggal selesai).
 * =================================================================== */
var INSTANSI_CETAK = '';   // nama instansi pemilik program dokumen yang sedang digambar di layar cetak
function instansiProgram(p) { return (p && p.pemilik_data && p.pemilik_data.nama) || ''; }
function instansiCetak() { return INSTANSI_CETAK || App.set('NAMA_PERUSAHAAN'); }
(function () {
  var kp = kopPelatihan, ip = infoProgram;
  kopPelatihan = function (p) { var n = instansiProgram(p); if (n) INSTANSI_CETAK = n; return kp.apply(this, arguments); };
  infoProgram = function (p) { var n = instansiProgram(p); if (n) INSTANSI_CETAK = n; return ip.apply(this, arguments); };
  if (typeof Cetak === 'undefined' || !Cetak.buka) return;
  var asli = Cetak.buka;
  Cetak.buka = function (o) {
    if (!o || typeof o.halaman !== 'function') return asli.apply(this, arguments);
    var h = o.halaman;
    return asli.call(this, Object.assign({}, o, { halaman: function () { INSTANSI_CETAK = ''; return h.apply(this, arguments); } }));
  };
})();

/* ---------- Terbitkan sertifikat: konfirmasi format nomor per program ---------- */
aksiBaca('sertifikat.nomor');
var ROMAWI_BLN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
function dialogTerbitSertifikat(baris, sesudah) {
  var belum = (baris || []).filter(function (r) { return r && !r.nomor; });
  if (!belum.length) { Toast.info('Peserta terpilih sudah punya sertifikat.'); return; }
  var grup = {}, urut = [];
  belum.forEach(function (r) { var k = r.id_program || '-'; if (!grup[k]) { grup[k] = { id: r.id_program, nama: r.program, selesai: r.selesai, ids: [] }; urut.push(k); } grup[k].ids.push(r.id_pendaftaran); });
  var daftar = urut.map(function (k) { return grup[k]; });
  var tglInfo = function (g) {
    var s = String(g.selesai || '').slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(s) ? 'Selesai pelatihan ' + fTgl(s) + ' → {bulan} = <b>' + ROMAWI_BLN[Number(s.slice(5, 7)) - 1] + '</b>, {tahun} = <b>' + s.slice(0, 4) + '</b>' : 'Tanggal selesai pelatihan kosong → bulan & tahun memakai tanggal hari ini.';
  };
  var m = Modal.buka({ judul: 'Terbitkan ' + belum.length + ' sertifikat', lebar: 'lebar',
    isi: '<div data-tanpa-kapital class="kolom jarak-16" id="ts-isi"><div class="pita-info kecil">' + ik('info', 's16') + '<span>Periksa format nomor tiap program. Ganti kode (mis. <b>BJP</b>) sesuai program ini. <b>{nomor}</b> = nomor urut (001), <b>{bulan}</b> = bulan selesai pelatihan dalam angka Romawi, <b>{tahun}</b> = tahun selesai pelatihan.</span></div>' +
      daftar.map(function (g, i) {
        return '<div class="ts-prog" data-ts="' + i + '"><div class="baris antara" style="gap:8px;flex-wrap:wrap"><b class="potong tumbuh">' + esc(g.nama || 'Program') + '</b><span class="chip">' + g.ids.length + ' peserta</span></div>' +
          '<div class="redup kecil">' + tglInfo(g) + '</div>' +
          '<div class="isian"><label for="ts-desain-' + i + '">Desain sertifikat</label><select class="inp" id="ts-desain-' + i + '" data-ts-desain="' + i + '"><option value="*">Sesuai pilihan program</option></select></div>' +
          '<div class="isian"><label for="ts-pola-' + i + '">Format nomor sertifikat</label><input class="inp" id="ts-pola-' + i + '" data-ts-pola="' + i + '" spellcheck="false" autocomplete="off" placeholder="{nomor}/Cert/L/KODE/{bulan}/{tahun}"></div>' +
          '<div class="baris bungkus" style="gap:6px">' + [['{nomor}', 'Nomor urut'], ['{bulan}', 'Bulan Romawi'], ['{tahun}', 'Tahun'], ['{kode}', 'Singkatan kejuruan']].map(function (t) { return '<button type="button" class="sisip" data-ts-sisip="' + i + '" data-token="' + t[0] + '" title="' + t[1] + '">' + t[0] + '</button>'; }).join('') + '</div>' +
          '<div class="kecil">Nomor berikutnya: <b data-ts-contoh="' + i + '" class="ts-contoh">memuat…</b></div>' +
          '<label class="cek kecil"><input type="checkbox" data-ts-simpan="' + i + '" checked> Simpan format ini untuk program ini</label></div>';
      }).join('') + '</div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-garis" id="ts-pra">' + ik('eye', 's16') + ' Pratinjau</button><button class="btn btn-emas" id="ts-ok">' + ik('award', 's16') + ' Terbitkan ' + belum.length + '</button>' });
  var isi = $('#ts-isi', m.el), galat = {};
  var contoh = function (i) {
    var g = daftar[i], inp = $('[data-ts-pola="' + i + '"]', isi), out = $('[data-ts-contoh="' + i + '"]', isi), v = inp.value;
    return API.panggil('sertifikat.nomor', { id_program: g.id, pola: v }, { diam: true }).then(function (r) {
      if (inp.value !== v) return; galat[i] = ''; out.textContent = r.contoh; out.classList.remove('merah');
    }, function (er) { if (inp.value !== v) return; galat[i] = er.message; out.textContent = er.message; out.classList.add('merah'); });
  };
  var tunda = {};
  /* v1.4.9: tanggal terbit, desain, dan pratinjau sebelum terbit */
  isi.insertAdjacentHTML('afterbegin', '<div class="isian" style="max-width:260px"><label for="ts-tgl">Tanggal terbit</label><input class="inp" type="date" id="ts-tgl" value="' + hariIni() + '"></div>');
  Q('desain.list', {}).then(function (l) { $$('[data-ts-desain]', isi).forEach(function (x) { x.innerHTML = opsiDesain(l, '*', [['*', 'Sesuai pilihan program']]); }); }, function () { });
  var data = function (g, i) {
    var o = { ids: g.ids, pola: $('[data-ts-pola="' + i + '"]', isi).value.trim(), tanggal: $('#ts-tgl', isi).value }, v = $('[data-ts-desain="' + i + '"]', isi).value;
    if (v !== '*') o.id_desain = v; return o;
  };
  $('#ts-pra', m.el).onclick = function () {
    var btn = this;
    sibuk(btn, function () {
      return Promise.all(daftar.map(function (g, i) { return API.panggil('sertifikat.pratinjau', data(g, i)); })).then(function (h) {
        var r = { sertifikat: [], desain: {} }; h.forEach(function (x) { r.sertifikat = r.sertifikat.concat(x.sertifikat); Object.assign(r.desain, x.desain); });
        return cetakSertifikat([], { pratinjau: r });
      }).catch(tampilGalat);
    });
  };
  daftar.forEach(function (g, i) {
    API.panggil('sertifikat.nomor', { id_program: g.id }, { diam: true }).then(function (r) {
      var inp = $('[data-ts-pola="' + i + '"]', isi); if (!inp) return; inp.value = r.pola; $('[data-ts-contoh="' + i + '"]', isi).textContent = r.contoh;
      if (r.pola_program) $('[data-ts-simpan="' + i + '"]', isi).closest('label').insertAdjacentHTML('beforeend', ' <span class="redup">(format program ini sudah tersimpan)</span>');
      var asal = { program: 'format yang tersimpan untuk program ini', desain: 'format desain sertifikat' + (r.desain ? ' "' + r.desain + '"' : ''), umum: 'pola umum di Pengaturan → Tagihan & Nomor' }[r.sumber];   // v1.4.8
      if (asal) inp.closest('.isian').insertAdjacentHTML('beforeend', '<span class="redup kecil">Diambil dari ' + esc(asal) + '.</span>');
    }, function (er) { var out = $('[data-ts-contoh="' + i + '"]', isi); if (out) { out.textContent = er.message; out.classList.add('merah'); } });
  });
  isi.addEventListener('input', function (e) {
    var i = e.target.getAttribute('data-ts-pola'); if (i === null) return;
    clearTimeout(tunda[i]); $('[data-ts-contoh="' + i + '"]', isi).textContent = '…'; tunda[i] = setTimeout(function () { contoh(+i); }, 450);
  });
  isi.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ts-sisip]'); if (!b) return;
    var i = b.getAttribute('data-ts-sisip'), inp = $('[data-ts-pola="' + i + '"]', isi), t = b.getAttribute('data-token'), a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
    inp.value = inp.value.slice(0, a) + t + inp.value.slice(z); inp.focus(); inp.setSelectionRange(a + t.length, a + t.length);
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  });
  $('#ts-ok', m.el).onclick = function () {
    var btn = this, tot = { terbit: 0, dilewati: 0 };
    for (var i = 0; i < daftar.length; i++) {
      var v = $('[data-ts-pola="' + i + '"]', isi).value.trim();
      if (!v) { Toast.galat('Isi format nomor untuk ' + (daftar[i].nama || 'program') + '.'); return; }
      if (!/\{(urut|nomor|no)\d?\}/i.test(v)) { Toast.galat('Format nomor harus memuat {nomor} (nomor urut).'); return; }
    }
    sibuk(btn, function () {
      return daftar.reduce(function (pr, g, i) {
        return pr.then(function () {
          return T('sertifikat.terbitkan', Object.assign(data(g, i), { simpan_pola: $('[data-ts-simpan="' + i + '"]', isi).checked }), { batasMs: 120000 })
            .then(function (r) { tot.terbit += r.terbit || 0; tot.dilewati += r.dilewati || 0; });
        });
      }, Promise.resolve()).then(function () {
        m.tutup(); Toast.sukses(tot.terbit + ' sertifikat terbit' + (tot.dilewati ? ', ' + tot.dilewati + ' dilewati (belum Lulus)' : '') + '.');
        if (sesudah) sesudah(tot);
      }, function (er) { tampilGalat(er); if (tot.terbit && sesudah) sesudah(tot); });
    });
  };
}
