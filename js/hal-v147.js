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
          '<div class="kecil">Nomor berikutnya: <b data-ts-contoh="' + i + '" class="ts-contoh">memuat…</b>' + (i === 0 && Sesi.boleh('pengaturan.ubah') && typeof dialogNomorUrut === 'function' ? ' <button type="button" class="tautan-kecil" id="ts-urut">Atur nomor urut</button>' : '') + '</div>' +
          '<label class="cek kecil"><input type="checkbox" data-ts-simpan="' + i + '" checked> Simpan format ini untuk program ini</label></div>';
      }).join('') + '</div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-garis" id="ts-pra">' + ik('eye', 's16') + ' Pratinjau</button><button class="btn btn-emas" id="ts-ok">' + ik('award', 's16') + ' Terbitkan ' + belum.length + '</button>' });
  var isi = $('#ts-isi', m.el), galat = {};
  /* v1.5.2: contoh nomor memperhitungkan peserta program di atasnya (satu urutan dipakai bersama) */
  var sebelum = function (i) { return daftar.slice(0, i).map(function (g, j) { return { id_program: g.id, pola: $('[data-ts-pola="' + j + '"]', isi).value.trim(), jumlah: g.ids.length }; }); };
  var giliranC = {}, tundaB, segarBawah = function (i) { clearTimeout(tundaB); tundaB = setTimeout(function () { for (var j = 1; j < daftar.length; j++) if (j > i && $('[data-ts-pola="' + j + '"]', isi).value) contoh(j); }, 250); };
  var contoh = function (i) {
    var noC = giliranC[i] = (giliranC[i] || 0) + 1, g = daftar[i], inp = $('[data-ts-pola="' + i + '"]', isi), out = $('[data-ts-contoh="' + i + '"]', isi), v = inp.value;
    return API.panggil('sertifikat.nomor', i ? { id_program: g.id, pola: v, sebelum: sebelum(i) } : { id_program: g.id, pola: v }, { diam: true }).then(function (r) {
      if (inp.value !== v || noC !== giliranC[i]) return; galat[i] = ''; out.textContent = r.contoh; out.classList.remove('merah');
    }, function (er) { if (inp.value !== v || noC !== giliranC[i]) return; galat[i] = er.message; out.textContent = er.message; out.classList.add('merah'); });
  };
  var tunda = {};
  /* v1.4.9: tanggal terbit, desain, dan pratinjau sebelum terbit */
  isi.insertAdjacentHTML('afterbegin', '<div class="isian" style="max-width:260px"><label for="ts-tgl">Tanggal terbit</label><input class="inp" type="date" id="ts-tgl" value="' + hariIni() + '"></div>');
  Q('desain.list', {}).then(function (l) { $$('[data-ts-desain]', isi).forEach(function (x) { x.innerHTML = opsiDesain(l, '*', [['*', 'Sesuai pilihan program']]); }); }, function () { });
  var bu = $('#ts-urut', isi); if (bu) bu.onclick = function () {   // v1.5.2
    var v = $('[data-ts-desain="0"]', isi).value, k = { id_program: daftar[0].id, pola: $('[data-ts-pola="0"]', isi).value.trim() }; if (v !== '*') k.id_desain = v;
    if (!polaNomorSah(k.pola)) { Toast.galat('Format nomor harus memuat {nomor} (nomor urut).'); return; }
    dialogNomorUrut(k, function () { contoh(0); segarBawah(0); });
  };
  var data = function (g, i) {
    var o = { ids: g.ids, pola: $('[data-ts-pola="' + i + '"]', isi).value.trim(), tanggal: $('#ts-tgl', isi).value }, v = $('[data-ts-desain="' + i + '"]', isi).value;
    if (v !== '*') o.id_desain = v; return o;
  };
  $('#ts-pra', m.el).onclick = function () {
    var btn = this;
    sibuk(btn, function () {
      return Promise.all(daftar.map(function (g, i) { return API.panggil('sertifikat.pratinjau', Object.assign(data(g, i), i ? { sebelum: sebelum(i) } : {})); })).then(function (h) {
        var r = { sertifikat: [], desain: {} }; h.forEach(function (x) { r.sertifikat = r.sertifikat.concat(x.sertifikat); Object.assign(r.desain, x.desain); });
        return cetakSertifikat([], { pratinjau: r });
      }).catch(tampilGalat);
    });
  };
  /* v1.5.1: format nomor mengikuti desain yang dipilih, dan dimuat ulang setiap desain diganti */
  var giliran = {};
  var muatPola = function (i) {
    var g = daftar[i], inp = $('[data-ts-pola="' + i + '"]', isi), out = $('[data-ts-contoh="' + i + '"]', isi), v = $('[data-ts-desain="' + i + '"]', isi).value, q = { id_program: g.id }, no = giliran[i] = (giliran[i] || 0) + 1;
    if (v !== '*') q.id_desain = v;
    clearTimeout(tunda[i]); inp.value = ''; out.textContent = 'memuat…'; out.classList.remove('merah');
    var lama = $('.ts-asal', inp.closest('.isian')); if (lama) lama.remove();
    API.panggil('sertifikat.nomor', q, { diam: true }).then(function (r) {
      if (no !== giliran[i]) return;
      if (!inp.value) { inp.value = r.pola; out.textContent = i ? '…' : r.contoh; if (i) contoh(i); segarBawah(i); }
      var asal = { program: 'format yang tersimpan untuk program ini', desain: 'format desain sertifikat' + (r.desain ? ' "' + r.desain + '"' : ''), umum: 'pola umum di Pengaturan → Tagihan & Nomor' }[r.sumber], lain = [];
      if (r.pola_desain && r.pola_desain !== r.pola) lain.push(['Pakai format desain', r.pola_desain]);
      if (r.pola_program && r.pola_program !== r.pola) lain.push(['Pakai format lama program', r.pola_program]);
      inp.closest('.isian').insertAdjacentHTML('beforeend', '<div class="ts-asal kolom" style="gap:6px">' + (asal ? '<span class="redup kecil">Diambil dari ' + esc(asal) + '.' + (r.desain && r.pola_desain === '' ? ' Desain "' + esc(r.desain) + '" belum punya format nomor; isi di studio desain → Nomor sertifikat, lalu Simpan.' : '') + '</span>' : '') +
        (lain.length ? '<div class="baris bungkus" style="gap:6px">' + lain.map(function (x) { return '<button type="button" class="aksi-pil" data-ts-pakai="' + i + '" data-pola="' + esc(x[1]) + '">' + x[0] + ': <span style="text-transform:none">' + esc(x[1]) + '</span></button>'; }).join('') + '</div>' : '') + '</div>');
    }, function (er) { if (no !== giliran[i]) return; out.textContent = er.message; out.classList.add('merah'); });
  };
  daftar.forEach(function (g, i) { muatPola(i); });
  isi.addEventListener('change', function (e) { var i = e.target.getAttribute('data-ts-desain'); if (i !== null) muatPola(+i); });
  isi.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ts-pakai]'); if (!b) return;
    var inp = $('[data-ts-pola="' + b.getAttribute('data-ts-pakai') + '"]', isi); inp.value = b.getAttribute('data-pola'); inp.dispatchEvent(new Event('input', { bubbles: true }));
  });
  isi.addEventListener('input', function (e) {
    var i = e.target.getAttribute('data-ts-pola'); if (i === null) return;
    clearTimeout(tunda[i]); $('[data-ts-contoh="' + i + '"]', isi).textContent = '…'; tunda[i] = setTimeout(function () { contoh(+i); segarBawah(+i); }, 450);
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
