/* =====================================================================
 * hal-v148.js — v1.4.8 (hanya tambahan):
 *  1) Studio desain sertifikat diam: kertas diperkecil agar muat tinggi layar, panel kanan bergulir sendiri.
 *  2) Format nomor sertifikat per desain + contoh nomor di kertas mengikuti format (bulan Romawi tanggal selesai).
 *  3) Layar cetak: tanda tangan menyatu dengan tulisan (seperti biasa) atau terpisah & bebas digeser.
 * =================================================================== */

/* ---------- 1) Studio diam ---------- */
/** Tinggi (px CSS) yang tersedia untuk kertas studio; sekaligus mengatur tinggi panel kanan. Infinity = tata letak bertumpuk (layar sempit). */
function ruangStudio(skalaEl) {
  var isi = $('#isi'), wrap = skalaEl && skalaEl.closest('.studio-kanvas-wrap'), panel = wrap && wrap.parentNode && wrap.parentNode.querySelector('.studio-panel');
  if (!isi || !wrap || lebarUi() <= 1100) { if (panel) panel.style.maxHeight = ''; return Infinity; }
  var z = UkuranUi.z || 1, gs = getComputedStyle(isi), bawah = isi.getBoundingClientRect().bottom - parseFloat(gs.paddingBottom) * z;
  var geser = isi.scrollTop * z;   // dihitung seolah halaman belum digulir, agar hasilnya tidak bolak-balik saat digulir
  var sr = skalaEl.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), t = Math.floor(pxUi(bawah - (sr.top + geser) - (wr.bottom - sr.bottom) - 2 * z));
  if (t < 300) { if (panel) panel.style.maxHeight = ''; return Infinity; }   // layar terlalu pendek: kertas tetap lebar & halaman boleh bergulir (seperti sebelumnya)
  if (panel) { var pr = panel.getBoundingClientRect(); panel.style.maxHeight = Math.max(260, Math.floor(pxUi(bawah - (pr.top + geser) - 2 * z))) + 'px'; }
  return t;
}

/* ---------- 2) Nomor sertifikat ---------- */
var ROMAWI_BLN8 = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
function kodeKejuruan(k) { return String(k || 'PLT').split(/\s+/).map(function (w) { return w.charAt(0); }).join('').toUpperCase().slice(0, 4); }
/** Sama dengan isiPolaSertifikat_ di backend (38_V147). */
function isiPolaNomor(pola, n, tgl, kejuruan) {
  var bln = Number(String(tgl).slice(5, 7)) || 1;
  return String(pola || '').replace(/\{(\w+)\}/g, function (m, k) {
    var x = k.toLowerCase();
    if (x === 'tahun') return String(tgl).slice(0, 4);
    if (x === 'bulan' || x === 'romawi') return ROMAWI_BLN8[bln - 1];
    if (x === 'bulanangka') return ('0' + bln).slice(-2);
    if (x === 'kode') return kodeKejuruan(kejuruan);
    var u = x.match(/^(urut|nomor|no)(\d)?$/);
    if (u) { var s = String(n), w = Number(u[2] || (u[1] === 'urut' ? 1 : 3)); while (s.length < w) s = '0' + s; return s; }
    return m;
  });
}
function polaUmumSertifikat() { return App.set('POLA_SERTIFIKAT') || '{urut4}/{kode}/{tahun}'; }
function polaNomorDesain(d) { return (d && d.pola_nomor) || polaUmumSertifikat(); }
function polaNomorSah(v) { return /\{(urut|nomor|no)\d?\}/i.test(String(v || '')); }
/** Data contoh studio dengan nomor sesuai format desain (bulan & tahun dari tanggal selesai contoh). */
function contohSertifikatDesain(d) {
  var c = Object.assign({}, CONTOH_SERTIFIKAT), tgl = /^\d{4}-\d{2}-\d{2}/.test(c.selesai || '') ? c.selesai : (typeof hariIni === 'function' ? hariIni() : '2026-01-01');
  c.nomor = isiPolaNomor(polaNomorDesain(d), 1, tgl, c.kejuruan);
  return c;
}
/** Teks elemen yang menulis format nomor setelah {nomor} (mis. "Nomor: {nomor}/Cert/L/BJP/{Bulan}/{Tahun}") → akan tercetak dobel. */
function formatDiTeksNomor(d) {
  var hasil = null;
  (d.elemen || []).some(function (e, i) {
    if (e.jenis !== 'teks' && e.jenis !== undefined) return false;
    var m = String(e.teks || '').match(/\{nomor\}[^\s]*/i);
    if (m && m[0].length > 7 && /[\/\-.]/.test(m[0].slice(7)) && /[\w{]/.test(m[0].slice(8))) { hasil = { i: i, format: m[0] }; return true; }
    return false;
  });
  return hasil;
}
/** Kotak "Nomor sertifikat" di panel studio. ubah() = tandai belum disimpan + gambar ulang kertas. */
function pasangNomorStudio(w, d, ubah) {
  if (!w) return;
  var umum = polaUmumSertifikat(), salah = formatDiTeksNomor(d);
  var gambar = function () {
    var pola = d.pola_nomor || '', c = contohSertifikatDesain(d), sah = !pola || polaNomorSah(pola);
    w.innerHTML = '<div class="sd-nomor"><h3>' + ik('hash', 's16') + ' Nomor sertifikat</h3>' +
      (salah ? '<div class="pita-peringatan kecil sd-nomor-salah">' + ik('triangle-alert', 's16') + '<span>Teks <b>' + esc(d.elemen[salah.i].teks) + '</b> menulis format nomor setelah {nomor}, sehingga tercetak dobel/kacau. Format nomor diatur di kotak ini; di teks cukup <b>{nomor}</b>.<br><button type="button" class="btn btn-emas kecil mt8" id="sd-rapikan">' + ik('wand-sparkles', 's14') + ' Jadikan format nomor</button></span></div>' : '') +
      '<div class="isian"><label for="sd-pola">Format nomor desain ini</label><input class="inp" id="sd-pola" spellcheck="false" autocomplete="off" value="' + esc(pola) + '" placeholder="Kosong = pola umum: ' + esc(umum) + '"></div>' +
      '<div class="baris bungkus" style="gap:6px">' + [['{nomor}', 'Nomor urut 001'], ['{bulan}', 'Bulan selesai pelatihan (Romawi)'], ['{tahun}', 'Tahun selesai pelatihan'], ['{kode}', 'Singkatan kejuruan']].map(function (t) { return '<button type="button" class="sisip" data-sd-token="' + t[0] + '" title="' + t[1] + '">' + t[0] + '</button>'; }).join('') + '</div>' +
      '<div class="kecil">Contoh di kertas: <b class="sd-nomor-contoh' + (sah ? '' : ' merah') + '">' + (sah ? esc(c.nomor) : 'Format harus memuat {nomor}') + '</b></div>' +
      (pola && sah && pola !== umum && Sesi.boleh('pengaturan.ubah') ? '<div><button type="button" class="tautan-kecil" id="sd-pola-umum" title="Dipakai desain lain yang belum punya format dan program tanpa format">Jadikan pola umum (semua desain)</button></div>' : '') +
      '<div class="baris bungkus" id="sd-pola-lain" style="gap:6px"></div>' +
      '<p class="redup kecil" style="margin:0">Di teks sertifikat cukup tulis <b>{nomor}</b>. {bulan} = bulan selesai pelatihan dalam angka Romawi. Saat menerbitkan, kode (mis. BJP) bisa diganti per program.</p></div>';
    Q('desain.list', {}).then(function (l) {
      var lain = {}; (l || []).forEach(function (x) { if (x.pola_nomor && x.id !== d.id && x.pola_nomor !== d.pola_nomor) lain[x.pola_nomor] = x.nama; });
      var k = Object.keys(lain).slice(0, 4), wl = $('#sd-pola-lain', w); if (!wl || !k.length) return;
      wl.innerHTML = '<span class="redup kecil">Pakai format desain lain:</span>' + k.map(function (p) { return '<button type="button" class="aksi-pil" data-sd-pola="' + esc(p) + '" title="' + esc(lain[p]) + '">' + esc(p) + '</button>'; }).join('');
    }, function () { });
  };
  var segar = function () {
    var c = contohSertifikatDesain(d), sah = !d.pola_nomor || polaNomorSah(d.pola_nomor), b = $('.sd-nomor-contoh', w);
    if (b) { b.textContent = sah ? c.nomor : 'Format harus memuat {nomor}'; b.classList.toggle('merah', !sah); }
  };
  w._periksa = function () { var s2 = formatDiTeksNomor(d); if ((s2 && s2.format) !== (salah && salah.format)) { salah = s2; gambar(); } else segar(); };   // dipanggil setiap kertas digambar ulang
  w.oninput = function (e) { if (e.target.id !== 'sd-pola') return; d.pola_nomor = e.target.value.trim(); segar(); ubah(); };
  w.onclick = function (e) {
    var t = e.target.closest('[data-sd-token]'), inp = $('#sd-pola', w);
    if (t && inp) {
      var tok = t.getAttribute('data-sd-token'), a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
      if (!inp.value) { inp.value = umum; a = z = inp.value.length; }
      inp.value = inp.value.slice(0, a) + tok + inp.value.slice(z); inp.focus(); inp.setSelectionRange(a + tok.length, a + tok.length);
      d.pola_nomor = inp.value.trim(); segar(); ubah(); return;
    }
    if (e.target.closest('#sd-pola-umum')) {
      var pu = d.pola_nomor;
      konfirmasi('Jadikan pola umum?', 'Pola nomor umum di Pengaturan → Tagihan & Nomor diganti menjadi <b>' + esc(pu) + '</b>. Dipakai desain lain yang belum punya format sendiri dan program tanpa format. Nomor yang sudah terbit tidak berubah.', { ya: 'Jadikan pola umum' }).then(function (y) {
        if (!y) return;
        T('pengaturan.simpan', { nilai: { POLA_SERTIFIKAT: pu } }).then(function () { App.setting.POLA_SERTIFIKAT = pu; umum = pu; gambar(); Toast.sukses('Pola umum nomor sertifikat diperbarui.'); }, tampilGalat);
      });
      return;
    }
    var pl = e.target.closest('[data-sd-pola]'); if (pl) { d.pola_nomor = pl.getAttribute('data-sd-pola'); gambar(); ubah(); return; }
    if (e.target.closest('#sd-rapikan') && salah) {
      var el = d.elemen[salah.i]; d.pola_nomor = salah.format; el.teks = String(el.teks).replace(salah.format, '{nomor}');
      salah = formatDiTeksNomor(d); gambar(); ubah(true);
      Toast.sukses('Format nomor dipindah. Tekan Simpan untuk menyimpan desain.');
    }
  };
  gambar();
}

/* ---------- 3) Tanda tangan menyatu / bebas digeser ---------- */
function letakTtdBebas(b, p) {
  var lb = b.closest('.lembar'), t = b._titik; if (!lb || !t || !document.body.contains(t)) return;
  var lr = lb.getBoundingClientRect(), tr = t.getBoundingClientRect(), mm = lr.height / (Number(lb.getAttribute('data-h')) || 297); if (!mm) return;
  b.style.width = (tr.width / mm).toFixed(2) + 'mm'; b.style.height = (tr.height / mm).toFixed(2) + 'mm';
  b.style.left = (Math.round(((tr.left - lr.left) / mm + (p.x || 0)) * 10) / 10) + 'mm'; b.style.top = (Math.round(((tr.top - lr.top) / mm + (p.y || 0)) * 10) / 10) + 'mm';
}
function pasangTtdBebas(el, pegang) {
  var st = pegang.st, area = $('.cetak-area', el); if (!st || !area) return;
  $$('.ttd-bebas', area).forEach(function (x) { x.remove(); });
  var sumber = $$('[data-titik-stempel] img', area).filter(function (im) { return !im.closest('.ttd-lap, .srt-desain'); });
  sumber.forEach(function (im) { im.style.visibility = ''; });
  var sel = $('[data-ttd-mode]', el);
  if (!sel) {
    var acuan = $('[data-o="idTtd"]', el), dasar = acuan || $('[data-x="gaya"]', el); if (!dasar) return;
    dasar.insertAdjacentHTML(acuan ? 'afterend' : 'beforebegin', '<select class="inp kecil" data-ttd-mode title="Letak gambar tanda tangan" aria-label="Letak tanda tangan" hidden><option value="">Ttd menyatu dengan tulisan</option><option value="bebas">Ttd terpisah, bebas digeser</option></select>');
    sel = $('[data-ttd-mode]', el);
    el.addEventListener('change', function (e) {
      if (!e.target.hasAttribute || !e.target.hasAttribute('data-ttd-mode')) return;
      e.stopPropagation(); pegang.st.gaya = pegang.st.gaya || {}; pegang.st.gaya.ttd_bebas = e.target.value === 'bebas' ? 'ya' : '';
      pasangTtdBebas(el, pegang); simpanGayaTtd(pegang);
      if (e.target.value === 'bebas') Toast.info('Geser gambar tanda tangan di kertas. Tulisan (kota, tanggal, instansi, nama, jabatan) tetap di tempatnya.');
    }, true);
    var seret = null;
    el.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('.ttd-bebas'); if (!b) return;
      e.preventDefault(); e.stopPropagation();
      var lb = b.closest('.lembar'), sk = lb.getBoundingClientRect().height / (Number(lb.getAttribute('data-h')) || 297);
      seret = { b: b, sk: sk, x0: e.clientX, y0: e.clientY, p: Object.assign({ x: 0, y: 0 }, pegang.st.gaya.ttd_pos || {}) };
      b.setPointerCapture(e.pointerId); b.classList.add('diseret');
    }, true);
    el.addEventListener('pointermove', function (e) {
      if (!seret) return;
      var p = { x: Math.round((seret.p.x + (e.clientX - seret.x0) / seret.sk) * 10) / 10, y: Math.round((seret.p.y + (e.clientY - seret.y0) / seret.sk) * 10) / 10 };
      p.x = Math.max(-280, Math.min(280, p.x)); p.y = Math.max(-280, Math.min(280, p.y));
      pegang.st.gaya.ttd_pos = p; $$('.ttd-bebas', el).forEach(function (x) { letakTtdBebas(x, p); });
    }, true);
    var lepas = function () { if (!seret) return; seret.b.classList.remove('diseret'); seret = null; simpanGayaTtd(pegang); };
    el.addEventListener('pointerup', lepas, true); el.addEventListener('pointercancel', lepas, true);
    area.addEventListener('load', function () { var p = Object.assign({ x: 0, y: 0 }, (pegang.st.gaya || {}).ttd_pos || {}); $$('.ttd-bebas', el).forEach(function (x) { letakTtdBebas(x, p); }); }, true);   // kop/logo selesai dimuat → posisi tulisan bisa bergeser
  }
  var bebas = !!(st.gaya && st.gaya.ttd_bebas === 'ya');
  sel.hidden = !sumber.length; sel.value = bebas ? 'bebas' : '';
  if (!sumber.length || !bebas) return;
  var p = Object.assign({ x: 0, y: 0 }, st.gaya.ttd_pos || {});
  sumber.forEach(function (im) {
    var lb = im.closest('.lembar'), t = im.closest('[data-titik-stempel]'); if (!lb || !t) return;
    var b = document.createElement('div'); b.className = 'ttd-bebas'; b.title = 'Geser untuk memindahkan tanda tangan'; b._titik = t;
    var c = im.cloneNode(true); c.style.visibility = ''; c.removeAttribute('id'); c.classList.add('ttd-gbr'); b.appendChild(c);   // ttd-gbr: besar tanda tangan tetap berlaku
    lb.appendChild(b); letakTtdBebas(b, p); im.style.visibility = 'hidden';
  });
  Berkas.pasang(area);
}
var simpanGayaTtd = debounce(function (pegang) {
  if (!(Sesi.boleh('cetak.stempel') || Sesi.boleh('pengaturan.ubah')) || !pegang.kunci) return;
  T('cetak.gaya', { dok: pegang.kunci, gaya: pegang.st.gaya }, { diam: true }).then(function (r) { App.setting.GAYA_CETAK = JSON.stringify(r || {}); }, function (er) { Toast.galat(er.message || 'Letak tanda tangan gagal disimpan.'); });
}, 700);
(function () {
  if (typeof Cetak === 'undefined' || !Cetak.buka) return;
  var asli = Cetak.buka;
  Cetak.buka = function (o) {
    if (!o || typeof o.halaman !== 'function') return asli.apply(this, arguments);
    var pegang = { kunci: kunciGayaCetak(o) }, h = o.halaman, sg = o.setelahGambar;
    var r = asli.call(this, Object.assign({}, o, {
      halaman: function (st) { pegang.st = st; return h.apply(this, arguments); },
      setelahGambar: function (el) { var x = sg ? sg.apply(this, arguments) : undefined; try { pasangTtdBebas(el, pegang); } catch (er) { console.error(er); } return x; }
    }));
    pegang.r = r; return r;
  };
})();
