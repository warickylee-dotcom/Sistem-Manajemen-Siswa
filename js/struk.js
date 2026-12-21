/* =========================================================
   struk.js — v1.2.0 · Cetak kwitansi ke printer thermal 58/80 mm (skill gas-struk-resi-printer, dipersempit)
   Model = teks direktif yang bisa diubah owner di Pengaturan → Printer Struk (tanpa programmer).
   Satu hasil render dipakai untuk: pratinjau HTML, byte ESC/POS (Web Bluetooth / RawBT), dan dialog cetak browser.
   Semua dikerjakan di perangkat; server hanya menyimpan model & data pembayaran.
   ========================================================= */
'use strict';
var Struk = (function () {
  var KOLOM = { 58: 32, 80: 48 };
  var BAWAAN_KWITANSI = [
    '[LOGO]',
    '[C][B]{{TOKO_NAMA}}',
    '[C]{{TOKO_ALAMAT}}',
    '[C]{{TOKO_TELP}}',
    '[=]',
    '[C][2]KWITANSI',
    '[LR]No.||{{NOMOR}}',
    '[LR]Tanggal||{{TANGGAL|tgl}}',
    '[LR]Invoice||{{INVOICE}}',
    '[-]',
    '[L]Telah terima dari:',
    '[L][B]{{NAMA}}',
    '[L]Untuk: {{UNTUK}}',
    '[-]',
    '[LR]Pembayaran ke-||{{KE}}',
    '[LR]Metode||{{METODE}}',
    '[LR][B]JUMLAH||{{JUMLAH|rp}}',
    '[L]{{JUMLAH|terbilang:rupiah}}',
    '[-]',
    '[LR]Total tagihan||{{TOTAL|rp}}',
    '[LR]Sudah dibayar||{{DIBAYAR|rp}}',
    '[LR][B]Sisa||{{SISA|rp}}',
    '{{?LUNAS}}',
    '[C][BOX] LUNAS ',
    '{{/LUNAS}}',
    '[FEED]',
    '[QR]',
    '[C]Pindai untuk cek keaslian',
    '[C]Petugas: {{PETUGAS}}',
    '[C]Dicetak {{DICETAK}}',
    '[FEED]',
    '[CUT]'
  ].join('\n');
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function rp(n) { n = Math.round(Number(n) || 0); return 'Rp ' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (n < 0 ? ' (-)' : ''); }
  function tgl(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Number(m[3]) + ' ' + BLN[+m[2] - 1] + ' ' + m[1] : String(s || ''); }
  function pengubah(v, mods) {
    v = v === undefined || v === null ? '' : v;
    mods.forEach(function (m) {
      var a = m.split(':'), n = a[0];
      if (n === 'rp') v = rp(v); else if (n === 'angka') v = String(Math.round(Number(v) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      else if (n === 'tgl') v = tgl(v); else if (n === 'kapital') v = String(v).toUpperCase(); else if (n === 'kecil') v = String(v).toLowerCase();
      else if (n === 'terbilang') v = typeof terbilang === 'function' ? terbilang(v).replace(/\s*rupiah\s*$/i, '') + (a[1] === 'rupiah' ? ' rupiah' : '') : String(v);
      else if (n === 'kosong0' && Number(v) === 0) v = '';
    });
    return String(v);
  }
  function isi(teks, data) { return String(teks).replace(/\{\{\s*([A-Z0-9_]+)((?:\|[^}|]+)*)\s*\}\}/g, function (x, k, m) { return pengubah(data[k], m ? m.split('|').slice(1) : []); }); }
  /** Model → daftar baris terstruktur */
  function render(model, data, kertas) {
    kertas = Number(kertas) === 80 ? 80 : 58; var kol = KOLOM[kertas], out = [], baris = String(model || BAWAAN_KWITANSI).replace(/\r/g, '').split('\n'), i = 0;
    var olah = function (daftar, d) {
      for (var j = 0; j < daftar.length; j++) {
        var b = daftar[j], t = b.trim(); if (!t || /^\/\//.test(t)) continue;
        var blok = t.match(/^\{\{\s*([#?])([A-Z0-9_]+)\s*\}\}$/);
        if (blok) {
          var akhir = -1, dalam = 0; for (var k = j + 1; k < daftar.length; k++) { var tk = daftar[k].trim(); if (new RegExp('^\\{\\{\\s*[#?]' + blok[2] + '\\s*\\}\\}$').test(tk)) dalam++; else if (new RegExp('^\\{\\{\\s*/' + blok[2] + '\\s*\\}\\}$').test(tk)) { if (!dalam) { akhir = k; break; } dalam--; } }
          if (akhir < 0) continue;
          var isiBlok = daftar.slice(j + 1, akhir), v = d[blok[2]];
          if (blok[1] === '?') { if (v && v !== '0' && !(Array.isArray(v) && !v.length)) olah(isiBlok, d); }
          else (Array.isArray(v) ? v : []).forEach(function (item) { olah(isiBlok, Object.assign({}, d, item)); });
          j = akhir; continue;
        }
        var g = { rata: 'L', tebal: false, besar: false, box: false };
        while (true) {
          var m = t.match(/^\[(C|L|R|B|2|H|BOX|LR|-|=|QR|LOGO|FEED|CUT)\]/); if (!m) break;
          t = t.slice(m[0].length);
          if (m[1] === 'C' || m[1] === 'L' || m[1] === 'R') g.rata = m[1]; else if (m[1] === 'B') g.tebal = true; else if (m[1] === '2' || m[1] === 'H') g.besar = true; else if (m[1] === 'BOX') g.box = true;
          else if (m[1] === 'LR') g.lr = true; else g.jenis = m[1];
        }
        if (g.jenis === '-' || g.jenis === '=') { out.push({ jenis: 'garis', karakter: g.jenis, kol: kol }); continue; }
        if (g.jenis === 'QR') { out.push({ jenis: 'qr', isi: isi(t.trim(), d) || d.URL_VERIFIKASI || '' }); continue; }
        if (g.jenis === 'LOGO') { if (d.LOGO_URL) out.push({ jenis: 'logo', url: d.LOGO_URL }); continue; }
        if (g.jenis === 'FEED') { out.push({ jenis: 'kosong' }); continue; }
        if (g.jenis === 'CUT') { out.push({ jenis: 'potong' }); continue; }
        var lebar = g.besar ? Math.floor(kol / 2) : kol;
        if (g.lr) { var p = isi(t, d).split('||'); bagiLR(p[0] || '', p.slice(1).join('||'), lebar).forEach(function (s) { out.push(Object.assign({ jenis: 'teks', teks: s }, g, { rata: 'L' })); }); continue; }
        var teks = isi(t, d); if (!teks.trim() && /\{\{/.test(t)) continue;   // baris yang isiannya kosong disembunyikan
        bungkus(teks, lebar).forEach(function (s) { out.push(Object.assign({ jenis: 'teks', teks: s }, g)); });
      }
    };
    olah(baris, data || {});
    return { kertas: kertas, kol: kol, baris: out };
  }
  function bungkus(s, n) { s = String(s); if (s.length <= n) return [s]; var kata = s.split(/\s+/), o = [], b = ''; kata.forEach(function (w) { while (w.length > n) { if (b) { o.push(b); b = ''; } o.push(w.slice(0, n)); w = w.slice(n); } if (!b) b = w; else if ((b + ' ' + w).length <= n) b += ' ' + w; else { o.push(b); b = w; } }); if (b) o.push(b); return o; }
  function bagiLR(kiri, kanan, n) {
    kiri = String(kiri).trim(); kanan = String(kanan).trim();
    if (kiri.length + kanan.length + 1 <= n) return [kiri + ' '.repeat(n - kiri.length - kanan.length) + kanan];
    var ks = bungkus(kiri, Math.max(8, n - Math.min(kanan.length, n - 8) - 1)), akhir = ks.pop() || '', o = ks;
    if (akhir.length + kanan.length + 1 <= n) o.push(akhir + ' '.repeat(n - akhir.length - kanan.length) + kanan); else { o.push(akhir); o.push(' '.repeat(Math.max(0, n - kanan.length)) + kanan.slice(0, n)); }
    return o;
  }
  function ratakan(s, rata, n) { s = String(s); if (s.length >= n) return s.slice(0, n); var sisa = n - s.length; if (rata === 'C') return ' '.repeat(Math.floor(sisa / 2)) + s + ' '.repeat(Math.ceil(sisa / 2)); if (rata === 'R') return ' '.repeat(sisa) + s; return s + ' '.repeat(sisa); }
  /** Pratinjau HTML 1:1 (lebar kertas) */
  function html(r) {
    var e = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    return '<div class="struk struk-' + r.kertas + '">' + r.baris.map(function (b) {
      if (b.jenis === 'garis') return '<div class="sk-baris">' + (b.karakter === '=' ? '='.repeat(r.kol) : '-'.repeat(r.kol)) + '</div>';
      if (b.jenis === 'qr') return b.isi ? '<div class="sk-qr">' + (typeof qrSvg === 'function' ? qrSvg(b.isi, 112) : '') + '</div>' : '';
      if (b.jenis === 'logo') return '<div class="sk-logo"><img alt="" src="' + e(b.url) + '"></div>';
      if (b.jenis === 'kosong') return '<div class="sk-baris">&nbsp;</div>';
      if (b.jenis === 'potong') return '<div class="sk-potong" aria-hidden="true"></div>';
      var n = b.besar ? Math.floor(r.kol / 2) : r.kol, t = ratakan(b.teks, b.rata, n);
      return '<div class="sk-baris' + (b.tebal ? ' tebal' : '') + (b.besar ? ' besar' : '') + '">' + (b.box ? '<span class="sk-box">' + e(t) + '</span>' : e(t)) + '</div>';
    }).join('') + '</div>';
  }
  /* ---------- ESC/POS ---------- */
  function ascii(s) { return String(s).normalize ? String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[·•]/g, '-').replace(/[–—]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[^\x20-\x7E]/g, '?') : s; }
  function escpos(r, opsi) {
    opsi = opsi || {}; var b = [], tulis = function (arr) { for (var i = 0; i < arr.length; i++) b.push(arr[i]); }, teks = function (s) { s = ascii(s); for (var i = 0; i < s.length; i++) b.push(s.charCodeAt(i)); };
    var salinan = Math.max(1, Math.min(3, Number(opsi.rangkap) || 1));
    for (var c = 0; c < salinan; c++) {
      tulis([0x1B, 0x40]);   // ESC @ — mulai ulang
      r.baris.forEach(function (x) {
        if (x.jenis === 'garis') { tulis([0x1B, 0x61, 0]); teks((x.karakter === '=' ? '=' : '-').repeat(r.kol)); tulis([0x0A]); return; }
        if (x.jenis === 'kosong') { tulis([0x0A]); return; }
        if (x.jenis === 'potong') { tulis([0x0A, 0x0A, 0x0A, 0x1D, 0x56, 0x42, 0x00]); return; }
        if (x.jenis === 'logo') return;   // logo bitmap tidak dikirim lewat Bluetooth agar cepat & hemat
        if (x.jenis === 'qr') {
          if (!x.isi) return; var data = ascii(x.isi), n = data.length + 3;
          tulis([0x1B, 0x61, 1, 0x1D, 0x28, 0x6B, 4, 0, 0x31, 0x41, 0x32, 0x00, 0x1D, 0x28, 0x6B, 3, 0, 0x31, 0x43, r.kertas === 80 ? 6 : 5, 0x1D, 0x28, 0x6B, 3, 0, 0x31, 0x45, 0x31, 0x1D, 0x28, 0x6B, n & 0xFF, n >> 8, 0x31, 0x50, 0x30]);
          teks(data); tulis([0x1D, 0x28, 0x6B, 3, 0, 0x31, 0x51, 0x30, 0x0A, 0x1B, 0x61, 0]); return;
        }
        tulis([0x1B, 0x61, x.rata === 'C' ? 1 : x.rata === 'R' ? 2 : 0, 0x1B, 0x45, x.tebal ? 1 : 0, 0x1D, 0x21, x.besar ? 0x11 : 0x00, 0x1D, 0x42, x.box ? 1 : 0]);
        teks(x.rata === 'L' ? x.teks : String(x.teks).trim()); tulis([0x0A, 0x1D, 0x42, 0, 0x1D, 0x21, 0, 0x1B, 0x45, 0]);
      });
      if (!r.baris.some(function (x) { return x.jenis === 'potong'; })) tulis([0x0A, 0x0A, 0x0A, 0x1D, 0x56, 0x42, 0x00]);
    }
    return new Uint8Array(b);
  }
  /** Data contoh untuk pratinjau di Pengaturan */
  function contohKwitansi() {
    return dataKwitansi({ nomor: 'INV/2026/0012', nama_siswa: 'Siti Nur Aisyah', nama_pelatihan: 'Teknisi Listrik Industri', total: 3500000, pembayaran: [{ pembayaran_ke: 1, jumlah: 1500000 }, { pembayaran_ke: 2, jumlah: 2000000 }] },
      { no_kwitansi: 'KW/2026/0034', tanggal_bayar: (window.App && App.sekarang ? App.sekarang().ymd : '2026-12-20'), jumlah: 2000000, pembayaran_ke: 2, metode: 'Transfer', qr: 'CONTOH.123' });
  }
  /** Kamus data datar untuk satu pembayaran (kwitansi) */
  function dataKwitansi(t, b) {
    var dibayar = (t.pembayaran || []).filter(function (x) { return Number(x.pembayaran_ke) <= Number(b.pembayaran_ke); }).reduce(function (s, x) { return s + Number(x.jumlah || 0); }, 0);
    var sisa = Math.max(0, Number(t.total || 0) - dibayar), set = function (k) { return window.App && App.set ? App.set(k) : ''; }, me = window.Sesi && Sesi.boot ? Sesi.boot.me : {};
    var w = window.App && App.sekarang ? App.sekarang() : { ymd: '', jam: '' };
    return {
      TOKO_NAMA: set('NAMA_PERUSAHAAN'), TOKO_ALAMAT: set('ALAMAT'), TOKO_TELP: [set('TELEPON'), set('WA_ADMIN') ? '+' + set('WA_ADMIN') : ''].filter(String).join(' · '), LOGO_URL: '',
      NOMOR: b.no_kwitansi, TANGGAL: b.tanggal_bayar, INVOICE: t.nomor, NAMA: t.nama_siswa, UNTUK: t.nama_pelatihan || 'Biaya pelatihan',
      KE: b.pembayaran_ke, METODE: b.metode || '-', JUMLAH: b.jumlah, TOTAL: t.total, DIBAYAR: dibayar, SISA: sisa, LUNAS: sisa <= 0 ? 'YA' : '',
      ITEM: (t.item || []).map(function (x) { return { URAIAN: x.uraian, QTY: x.jumlah, HARGA: x.harga_satuan, SUB: Number(x.jumlah || 0) * Number(x.harga_satuan || 0) }; }),
      URL_VERIFIKASI: typeof urlVerifikasi === 'function' ? urlVerifikasi(b.qr || (b.no_kwitansi + '.' + (b.kode_verifikasi || ''))) : '',
      PETUGAS: me.nama || '', DICETAK: tgl(w.ymd) + ' ' + String(w.jam || '').slice(0, 5)
    };
  }
  return { KOLOM: KOLOM, BAWAAN_KWITANSI: BAWAAN_KWITANSI, render: render, html: html, escpos: escpos, contohKwitansi: contohKwitansi, dataKwitansi: dataKwitansi };
})();

/* ---------- Pengirim ke printer ---------- */
var StrukPrinter = (function () {
  var LAYANAN = ['000018f0-0000-1000-8000-00805f9b34fb', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2', '49535343-fe7d-4ae5-8fa9-9fafd205e455'];
  var alat = null, kar = null;
  function bisaBluetooth() { return !!(navigator.bluetooth && window.isSecureContext); }
  function adaAndroid() { return /Android/i.test(navigator.userAgent); }
  function sambung() {
    if (kar && alat && alat.gatt && alat.gatt.connected) return Promise.resolve(kar);
    return navigator.bluetooth.requestDevice({ filters: LAYANAN.map(function (s) { return { services: [s] }; }), optionalServices: LAYANAN }).catch(function () { return navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: LAYANAN }); })
      .then(function (d) { alat = d; return d.gatt.connect(); })
      .then(function (srv) { return Promise.all(LAYANAN.map(function (u) { return srv.getPrimaryService(u).then(function (l) { return l.getCharacteristics(); }, function () { return []; }); })); })
      .then(function (semua) {
        var cs = [].concat.apply([], semua), c = cs.filter(function (x) { return x.properties.writeWithoutResponse; })[0] || cs.filter(function (x) { return x.properties.write; })[0];
        if (!c) throw new Error('Printer tidak menyediakan jalur tulis. Coba cara RawBT atau dialog cetak.');
        kar = c; return c;
      });
  }
  function kirimBluetooth(bytes) {
    return sambung().then(function (c) {
      var i = 0, tunda = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
      var berikut = function () {
        if (i >= bytes.length) return Promise.resolve();
        var potong = bytes.slice(i, i + 180); i += 180;
        var p = c.properties.writeWithoutResponse && c.writeValueWithoutResponse ? c.writeValueWithoutResponse(potong) : c.writeValue(potong);
        return p.then(function () { return tunda(18); }).then(berikut);
      };
      return berikut();
    });
  }
  function kirimRawbt(bytes) {
    var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    location.href = 'intent:base64,' + btoa(s) + '#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;';
    return Promise.resolve();
  }
  function cetakBrowser(r, rangkap) {
    var lama = document.getElementById('struk-cetak'); if (lama) lama.remove();
    var w = document.createElement('div'); w.id = 'struk-cetak';
    w.innerHTML = Array.apply(null, Array(Math.max(1, Math.min(3, Number(rangkap) || 1)))).map(function () { return Struk.html(r); }).join('');
    document.body.appendChild(w);
    var gaya = document.getElementById('gaya-struk') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'gaya-struk' }));
    gaya.textContent = '@media print{@page{size:' + r.kertas + 'mm auto;margin:0}}';
    document.body.classList.add('cetak-struk');
    setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('cetak-struk'); w.remove(); }, 600); }, 250);
    return Promise.resolve();
  }
  return { bisaBluetooth: bisaBluetooth, adaAndroid: adaAndroid, kirimBluetooth: kirimBluetooth, kirimRawbt: kirimRawbt, cetakBrowser: cetakBrowser, terhubung: function () { return !!(alat && alat.gatt && alat.gatt.connected); }, namaAlat: function () { return alat ? alat.name || 'Printer' : ''; } };
})();

/* ---------- Jendela pratinjau & cetak ---------- */
var StrukUI = {
  pref: function () { try { return JSON.parse(localStorage.getItem('smsp_struk') || '{}') || {}; } catch (e) { return {}; } },
  simpanPref: function (p) { try { localStorage.setItem('smsp_struk', JSON.stringify(p)); } catch (e) { } },
  /** pratinjau({ judul, model, data }) */
  pratinjau: function (o) {
    var pref = Object.assign({ kertas: Number(App.set('STRUK_KERTAS')) || 58, rangkap: 1, metode: StrukPrinter.bisaBluetooth() ? 'bluetooth' : StrukPrinter.adaAndroid() ? 'rawbt' : 'browser' }, StrukUI.pref());
    var model = o.model || App.set('STRUK_KWITANSI') || Struk.BAWAAN_KWITANSI;
    var metode = [['bluetooth', 'Bluetooth langsung', StrukPrinter.bisaBluetooth()], ['rawbt', 'Aplikasi RawBT (Android)', StrukPrinter.adaAndroid()], ['browser', 'Dialog cetak (USB/LAN)', true]];
    var m = Modal.buka({ judul: o.judul || 'Cetak struk', lebar: 'lebar', isi: '<div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,260px);gap:20px;align-items:start" id="sk-grid"><div class="struk-wadah" id="sk-pra"></div><div class="kolom jarak-16">' +
      '<div class="isian"><label>Lebar kertas</label><div class="segmen" id="sk-kertas">' + [58, 80].map(function (k) { return '<button type="button" data-k="' + k + '" class="' + (k === pref.kertas ? 'aktif' : '') + '">' + k + ' mm</button>'; }).join('') + '</div></div>' +
      '<div class="isian"><label>Rangkap</label><div class="segmen" id="sk-rangkap">' + [1, 2, 3].map(function (k) { return '<button type="button" data-r="' + k + '" class="' + (k === pref.rangkap ? 'aktif' : '') + '">' + k + '×</button>'; }).join('') + '</div></div>' +
      '<div class="isian"><label>Cara mencetak</label><div class="kolom" style="gap:6px">' + metode.map(function (x) { return '<label class="cek' + (x[2] ? '' : ' redup') + '"><input type="radio" name="sk-metode" value="' + x[0] + '"' + (x[0] === pref.metode ? ' checked' : '') + (x[2] ? '' : ' disabled') + '> ' + x[1] + '</label>'; }).join('') + '</div>' +
      '<span class="bantu">Bluetooth langsung: Chrome/Edge di Android atau laptop. RawBT: pasang aplikasi RawBT di HP Android. Dialog cetak: printer kasir USB/LAN yang sudah terpasang drivernya.</span></div>' +
      '<div class="redup kecil" id="sk-status">' + (StrukPrinter.terhubung() ? 'Terhubung ke ' + esc(StrukPrinter.namaAlat()) : '') + '</div></div></div>',
      kaki: '<button class="btn btn-garis" data-tutup>Tutup</button><button class="btn btn-emas" id="sk-cetak">' + ik('printer', 's16') + ' Cetak</button>' });
    if (window.innerWidth < 700) $('#sk-grid', m.el).style.gridTemplateColumns = '1fr';
    var r, gambar = function () { r = Struk.render(model, o.data, pref.kertas); $('#sk-pra', m.el).innerHTML = Struk.html(r); };
    $('#sk-kertas', m.el).onclick = function (e) { var b = e.target.closest('[data-k]'); if (!b) return; pref.kertas = +b.getAttribute('data-k'); $$('[data-k]', this).forEach(function (x) { x.classList.toggle('aktif', x === b); }); StrukUI.simpanPref(pref); gambar(); };
    $('#sk-rangkap', m.el).onclick = function (e) { var b = e.target.closest('[data-r]'); if (!b) return; pref.rangkap = +b.getAttribute('data-r'); $$('[data-r]', this).forEach(function (x) { x.classList.toggle('aktif', x === b); }); StrukUI.simpanPref(pref); };
    m.el.addEventListener('change', function (e) { if (e.target.name === 'sk-metode') { pref.metode = e.target.value; StrukUI.simpanPref(pref); } });
    $('#sk-cetak', m.el).onclick = function () {
      var btn = this, st = $('#sk-status', m.el), bytes = function () { return Struk.escpos(r, { rangkap: pref.rangkap }); };
      if (o.saatCetak) try { o.saatCetak(); } catch (er) { }
      if (pref.metode === 'browser') { StrukPrinter.cetakBrowser(r, pref.rangkap); return; }
      if (pref.metode === 'rawbt') { StrukPrinter.kirimRawbt(bytes()); return; }
      sibuk(btn, function () {
        st.textContent = 'Memilih & menghubungkan printer…';
        return StrukPrinter.kirimBluetooth(bytes()).then(function () { st.textContent = 'Terkirim ke ' + StrukPrinter.namaAlat() + '.'; Toast.sukses('Struk terkirim ke printer.'); }, function (er) {
          st.textContent = ''; if (er && er.name === 'NotFoundError') return;
          Toast.galat((er && er.message ? er.message + '. ' : '') + 'Beralih ke dialog cetak.'); StrukPrinter.cetakBrowser(r, pref.rangkap);
        });
      });
    };
    gambar();
    return m;
  }
};
/** Dipanggil dari daftar pembayaran / tagihan: kwitansi ke printer thermal */
function cetakStrukKwitansi(t, b) {
  StrukUI.pratinjau({ judul: 'Struk kwitansi ' + b.no_kwitansi, data: Struk.dataKwitansi(t, b), saatCetak: function () { T('cetak.catat', { judul: 'Struk kwitansi ' + b.no_kwitansi }, { diam: true }).catch(function () { }); } });
}
