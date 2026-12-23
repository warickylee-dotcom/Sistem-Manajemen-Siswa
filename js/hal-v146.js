/* =====================================================================
 * hal-v146.js — v1.4.6 (hanya tambahan; kop yang sudah ada tetap bawaan)
 *  Kop surat custom: semua isi bebas (nama perusahaan & baris teks dalam bahasa apa pun, logo bebas, huruf, garis)
 *  atau dari gambar. Dipilih di layar cetak lewat pilihan "Kop" dan diingat per jenis dokumen.
 *  Pilihan "Kop: otomatis" = perilaku lama (kop instansi pemilik program bila ada, selain itu kop perusahaan).
 * =================================================================== */
var KOP_KONTEKS = null;   // diisi selama halaman cetak digambar: { pilih, dipakai }
function kopCustomDaftar() { var a = []; try { a = JSON.parse(App.set('KOP_CUSTOM') || '[]') || []; } catch (e) { } return Array.isArray(a) ? a : []; }
function kopCustomCari(id) { return kopCustomDaftar().filter(function (k) { return k.id === id; })[0] || null; }
function kopIdentitasBaris() {
  var alamat = [App.set('ALAMAT'), App.set('TELEPON'), App.set('EMAIL_KANTOR'), App.set('WEBSITE')].filter(String).join(' · ');
  return [{ t: App.set('NAMA_PERUSAHAAN') || 'Nama perusahaan', uk: 14, tebal: true }].concat(alamat ? [{ t: alamat, uk: 9 }] : []);
}
function kopCustomBaru() {
  return { nama: '', mode: 'susun', tata: 'kiri', kiri: ['LOGO'], kanan: [], tengah: [], baris: kopIdentitasBaris(), rata: 'tengah', huruf: '',
    tinggi: 22, ukuran: 'sama', garis: 'ganda', warna_garis: '', gambar: '', penuh: 'tidak' };
}
/** HTML satu kop custom. opsi.pemilik = logo instansi pemilik program (token 'PEMILIK'). */
function kopCustomHtml(k, sub, opsi) {
  opsi = opsi || {};
  if (k.mode === 'gambar') {
    var src = k._src ? ' src="' + k._src + '"' : k.gambar ? ' data-berkas="' + esc(k.gambar) + '"' : '';
    return '<div class="kop-gambar' + (k.penuh === 'ya' ? ' penuh' : '') + '" data-kop-custom>' + (src ? '<img alt="Kop surat"' + src + '>' : '') + '</div>' + (sub ? '<div class="kop-gambar-sub">' + sub + '</div>' : '');
  }
  if (k.huruf && typeof muatFontSertifikat === 'function') muatFontSertifikat();
  var tinggi = Math.max(10, Math.min(40, Number(k.tinggi) || 22)), sk = k.ukuran === 'seimbang' ? ' data-seimbang="' + tinggi + '" data-skala="1"' : '';
  var img = function (id) {
    if (id === 'LOGO') return '<img alt=""' + sk + ' src="assets/logo.png"' + (App.set('LOGO') ? ' data-berkas="' + esc(App.set('LOGO')) + '"' : '') + '>';
    if (id === 'PEMILIK') return opsi.pemilik ? '<img alt=""' + sk + ' data-berkas="' + esc(opsi.pemilik) + '">' : '';
    return id ? '<img alt=""' + sk + ' data-berkas="' + esc(id) + '">' : '';
  };
  var grup = function (daftar) { var h = (daftar || []).map(img).filter(String).join(''); return h ? '<div class="kop-logo">' + h + '</div>' : ''; };
  var rata = { kiri: 'left', kanan: 'right' }[k.rata] || 'center';
  var teks = '<div class="tk kop-cus-tk" style="text-align:' + rata + (k.huruf ? ';font-family:\'' + esc(k.huruf) + '\'' : '') + '">' +
    (k.baris || []).filter(function (b) { return b && String(b.t || '').trim(); }).map(function (b) {
      var uk = Math.max(6, Math.min(30, Number(b.uk) || 10));
      return '<div dir="auto" style="font-size:' + uk + 'pt;font-weight:' + (b.tebal ? 700 : 400) + (b.miring ? ';font-style:italic' : '') + (/^#[0-9a-f]{6}$/i.test(b.warna || '') ? ';color:' + b.warna : '') + '">' + esc(b.t) + '</div>';
    }).join('') + (sub ? '<div style="font-size:10pt;margin-top:4pt">' + sub + '</div>' : '') + '</div>';
  var wg = /^#[0-9a-f]{6}$/i.test(k.warna_garis || '') ? k.warna_garis : '#111827';
  var garis = k.garis === 'tidak' ? 'border-bottom:0' : k.garis === 'tunggal' ? 'border-bottom:1.2pt solid ' + wg : 'border-bottom:2.5pt double ' + wg;
  var gaya = ' style="--kop-h:' + tinggi + 'mm;' + garis + '"';
  if (k.tata === 'tengah') return '<div class="kop kop-tengah kop-cus" data-kop-custom' + gaya + '>' + grup(k.tengah) + teks + '</div>';
  if (k.tata === 'tanpa') return '<div class="kop kop-cus" data-kop-custom' + gaya + '>' + teks + '</div>';
  var kiri = k.tata === 'kiri' || k.tata === 'kiri-kanan' ? grup(k.kiri) : '', kanan = k.tata === 'kanan' || k.tata === 'kiri-kanan' ? grup(k.kanan) : '';
  return '<div class="kop kop-cus" data-kop-custom' + gaya + '>' + kiri + teks + kanan + '</div>';
}

/* Pilihan kop di layar cetak memengaruhi semua kop di dokumen itu. Di luar layar cetak (pratinjau editor dll.) tidak berubah. */
(function () {
  var asli = kopSurat;
  kopSurat = function (sub, jenis, opsi) {
    opsi = opsi || {};
    var kx = KOP_KONTEKS;
    if (kx && !opsi.atur) {
      kx.dipakai = true;
      if (kx.pilih === 'perusahaan') return asli(sub, jenis, Object.assign({}, opsi, { kopPemilik: '', set: null }));
      if (kx.pilih && kx.pilih.indexOf('custom:') === 0) { var k = kopCustomCari(kx.pilih.slice(7)); if (k) return kopCustomHtml(k, sub, opsi); }
    }
    return asli(sub, jenis, opsi);
  };
})();

function opsiKopCetak(nilai) {
  var o = [['', 'Kop: otomatis'], ['perusahaan', 'Kop: perusahaan']].concat(kopCustomDaftar().map(function (k) { return ['custom:' + k.id, 'Kop: ' + k.nama]; }));
  if (Sesi.boleh('kop.kelola')) o.push(['__atur', '＋ Buat kop custom…']);
  return o.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === nilai ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('');
}
function pasangPilihKop(el, st, kx, pegang) {
  var sel = $('[data-kop-pilih]', el);
  if (!sel) {
    if (!kx.dipakai) return;
    var g = $('[data-x="gaya"]', el); if (!g) return;
    g.insertAdjacentHTML('beforebegin', '<select class="inp kecil" data-kop-pilih title="Kop surat untuk dokumen ini. Otomatis = kop instansi pemilik program bila ada, selain itu kop perusahaan." aria-label="Kop surat"></select>');
    sel = $('[data-kop-pilih]', el);
    el.addEventListener('change', function (e) {
      if (!e.target.hasAttribute || !e.target.hasAttribute('data-kop-pilih')) return;
      e.stopPropagation();   // bukan pilihan kertas/ubah dokumen: ditangani di sini saja
      var v = e.target.value, s = pegang.st;
      var pakai = function (nilai) {
        s.gaya = s.gaya || {}; s.gaya.kop = nilai;
        if (pegang.r) pegang.r.segarkan();
        if (Sesi.boleh('cetak.stempel') || Sesi.boleh('pengaturan.ubah')) {
          T('cetak.gaya', { dok: pegang.kunci, gaya: s.gaya }, { diam: true }).then(function (r) { App.setting.GAYA_CETAK = JSON.stringify(r || {}); }, function (er) { Toast.galat(er.message || 'Pilihan kop gagal disimpan.'); });
          if (!pegang.diberitahu) { pegang.diberitahu = true; Toast.info('Kop diganti. Pilihan ini diingat untuk dokumen jenis ini.'); }
        }
      };
      if (v === '__atur') { e.target.value = (s.gaya && s.gaya.kop) || ''; bukaKopCustom(null, function (baru) { if (baru) pakai('custom:' + baru.id); }); return; }
      pakai(v);
    }, true);
  }
  sel.hidden = !kx.dipakai;
  sel.innerHTML = opsiKopCetak(kx.pilih || '');
}
(function () {
  if (typeof Cetak === 'undefined' || !Cetak.buka) return;
  var asli = Cetak.buka;
  Cetak.buka = function (o) {
    if (!o || typeof o.halaman !== 'function') return asli.apply(this, arguments);
    var kx = { pilih: '', dipakai: false }, pegang = { kunci: kunciGayaCetak(o) }, h = o.halaman, sg = o.setelahGambar;
    var o2 = Object.assign({}, o, {
      halaman: function (st) {
        pegang.st = st;
        var p = (st && st.gaya && st.gaya.kop) || '';
        if (p.indexOf('custom:') === 0 && !kopCustomCari(p.slice(7))) p = '';   // kop custom sudah dihapus → otomatis
        kx.pilih = p; kx.dipakai = false;
        var lama = KOP_KONTEKS; KOP_KONTEKS = kx;
        try { return h.apply(this, arguments); } finally { KOP_KONTEKS = lama; }
      },
      setelahGambar: function (el, st) {
        try { pasangPilihKop(el, st, kx, pegang); } catch (er) { console.error(er); }
        if (sg) return sg.apply(this, arguments);
      }
    });
    var r = asli.call(this, o2); pegang.r = r; return r;
  };
})();

/* ---------- pratinjau kop dalam lebar A4 yang diperkecil ---------- */
function skalakanKop(pv) {
  var kk = pv && pv.querySelector('.kop-kertas'); if (!kk) return;
  var atur = function () { kk.style.transform = ''; var s = Math.min(1, pv.clientWidth / (kk.offsetWidth || 1)); kk.style.transform = 'scale(' + s + ')'; pv.style.height = Math.ceil(kk.offsetHeight * s) + 'px'; };
  atur();
  if (!pv._kopMuat) { pv._kopMuat = true; pv.addEventListener('load', function () { atur(); setTimeout(atur, 60); }, true); }
}
function pratinjauKopHtml(k) { return '<div class="kop-skala"><div class="kop-kertas">' + kopCustomHtml(k, 'Contoh judul dokumen', { pemilik: '' }) + '<div class="redup kecil">Isi dokumen…</div></div></div>'; }

/* ---------- Master Data → Kop surat: kartu "Kop custom" ---------- */
function kartuKopCustom(w) {
  var daftar = kopCustomDaftar(), boleh = Sesi.boleh('kop.kelola');
  w.innerHTML = '<div class="kartu tipis mt16 kop-cus-kartu"><div class="baris antara" style="flex-wrap:wrap;gap:8px"><h3 style="margin:0">' + ik('layers', 's16') + ' Kop custom (pilihan tambahan)</h3><span class="chip">' + daftar.length + ' kop</span></div>' +
    '<p class="redup kecil">Kop dengan nama perusahaan, teks, dan bahasa apa pun (Indonesia, Inggris, Jepang, Arab, dll.) serta logo bebas, atau dari gambar. Kop di atas tetap menjadi bawaan. Kop custom dipilih saat mencetak lewat pilihan <b>Kop</b> di bilah atas layar cetak, dan pilihan itu diingat per jenis dokumen.</p>' +
    (daftar.length ? '<div class="kolom jarak-12">' + daftar.map(function (k) {
      return '<div class="kop-cus-item"><div class="baris antara" style="gap:8px;flex-wrap:wrap"><b class="potong tumbuh">' + esc(k.nama) + '</b><span class="chip">' + (k.mode === 'gambar' ? 'Gambar' : 'Susun') + '</span>' +
        (boleh ? '<button class="aksi-pil" data-kc-ubah="' + esc(k.id) + '">' + ik('pencil', 's14') + ' Ubah</button><button class="aksi-pil" data-kc-salin="' + esc(k.id) + '">' + ik('copy', 's14') + ' Salin</button><button class="aksi-pil merah" data-kc-hapus="' + esc(k.id) + '" aria-label="Hapus">' + ik('trash-2', 's14') + '</button>' : '') +
        '</div>' + pratinjauKopHtml(k) + '</div>';
    }).join('') + '</div>' : '<p class="redup kecil">Belum ada kop custom.</p>') +
    (boleh ? '<div class="baris mt16"><button class="btn btn-emas kecil" id="kc-tambah">' + ik('plus', 's14') + ' Buat kop custom</button></div>' : '') + '</div>';
  Berkas.pasang(w);
  $$('.kop-skala', w).forEach(skalakanKop);
  var ulang = function () { kartuKopCustom(w); };
  w.onclick = function (e) {
    if (e.target.closest('#kc-tambah')) { bukaKopCustom(null, ulang); return; }
    var u = e.target.closest('[data-kc-ubah]'); if (u) { bukaKopCustom(kopCustomCari(u.getAttribute('data-kc-ubah')), ulang); return; }
    var s = e.target.closest('[data-kc-salin]'); if (s) { var x = JSON.parse(JSON.stringify(kopCustomCari(s.getAttribute('data-kc-salin')) || {})); delete x.id; x.nama = (x.nama || 'Kop') + ' (salinan)'; bukaKopCustom(x, ulang); return; }
    var h = e.target.closest('[data-kc-hapus]'); if (h) {
      var k = kopCustomCari(h.getAttribute('data-kc-hapus')); if (!k) return;
      konfirmasi('Hapus kop custom?', 'Kop "' + esc(k.nama) + '" dihapus. Dokumen yang memakai kop ini kembali ke kop otomatis.', { ya: 'Hapus', bahaya: true }).then(function (y) {
        if (y) T('kop.custom', { hapus: k.id }).then(function (d) { App.setting.KOP_CUSTOM = JSON.stringify(d || []); Toast.sukses('Kop custom dihapus.'); ulang(); }, tampilGalat);
      });
    }
  };
}
if (typeof halKopSurat === 'function') (function () {
  var asli = halKopSurat;
  halKopSurat = function (isi, ctx, d) {
    if (isi && isi.id === 'kop-asli') return asli(isi, ctx, d);
    asli(isi, ctx, d);
    var w = document.createElement('div'); w.id = 'kop-custom-kartu'; isi.appendChild(w);
    kartuKopCustom(w);
  };
})();

/* ---------- Editor kop custom ---------- */
var TATA_KOP_CUS = [['kiri', 'Logo kiri'], ['kanan', 'Logo kanan'], ['kiri-kanan', 'Kiri & kanan'], ['tengah', 'Logo di tengah atas'], ['tanpa', 'Tanpa logo']];
function bukaKopCustom(asal, sesudah) {
  if (!Sesi.boleh('kop.kelola')) { Toast.galat('Anda tidak berizin mengatur kop surat.'); return; }
  var k = Object.assign(kopCustomBaru(), asal ? JSON.parse(JSON.stringify(asal)) : {}), gambarBaru = '', logo = [];
  ['kiri', 'kanan', 'tengah', 'baris'].forEach(function (x) { k[x] = Array.isArray(k[x]) ? k[x] : []; });
  var m = Modal.buka({ judul: k.id ? 'Ubah kop custom' : 'Buat kop custom', lebar: 'lebar', isi: '<div data-tanpa-kapital class="kolom jarak-16" id="kc-isi"><div class="sk" style="height:220px;border-radius:12px"></div></div>',
    kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="kc-simpan">' + ik('save', 's16') + ' Simpan kop</button>' });
  var isi = $('#kc-isi', m.el);
  var pilihanLogo = function () { return [['LOGO', 'Logo perusahaan'], ['PEMILIK', 'Logo instansi pemilik program']].concat(logo.map(function (l) { return [l.id_berkas, l.nama]; })); };
  var namaLogo = function (id) { var x = pilihanLogo().filter(function (p) { return p[0] === id; })[0]; return x ? x[1] : 'Logo terhapus'; };
  var sisiAktif = function () { return k.tata === 'kiri-kanan' ? ['kiri', 'kanan'] : k.tata === 'tanpa' ? [] : [k.tata]; };
  var segmen = function (attr, daftar, nilai) { return '<div class="segmen">' + daftar.map(function (t) { return '<button type="button" data-' + attr + '="' + t[0] + '" class="' + (t[0] === nilai ? 'aktif' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>'; };
  var pilih = function (id, daftar, nilai) { return '<select class="inp" id="' + id + '">' + daftar.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(nilai) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
  var segar = function () { var pv = $('#kc-pra', isi); if (!pv) return; pv.innerHTML = '<div class="kop-kertas">' + kopCustomHtml(k, 'Contoh judul dokumen', { pemilik: '' }) + '<div class="redup kecil">Isi dokumen…</div></div>'; Berkas.pasang(pv); skalakanKop(pv); };
  var barisHtml = function (b, i) {
    return '<div class="kc-baris" data-i="' + i + '"><input class="inp tumbuh" data-kb="t" value="' + esc(b.t || '') + '" placeholder="Teks baris ' + (i + 1) + '" dir="auto">' +
      '<input class="inp kc-uk" type="number" min="6" max="30" step="0.5" data-kb="uk" value="' + (Number(b.uk) || 10) + '" title="Besar huruf (pt)" aria-label="Besar huruf">' +
      '<button type="button" class="kc-tog' + (b.tebal ? ' aktif' : '') + '" data-kb-tog="tebal" title="Tebal" aria-label="Tebal"><b>B</b></button>' +
      '<button type="button" class="kc-tog' + (b.miring ? ' aktif' : '') + '" data-kb-tog="miring" title="Miring" aria-label="Miring"><i>I</i></button>' +
      '<input type="color" class="kc-warna" data-kb="warna" value="' + (b.warna || '#111827') + '" title="Warna tulisan" aria-label="Warna tulisan">' +
      '<button type="button" class="aksi-pil" data-kb-naik="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naikkan">' + ik('arrow-up', 's14') + '</button>' +
      '<button type="button" class="aksi-pil" data-kb-turun="' + i + '"' + (i < k.baris.length - 1 ? '' : ' disabled') + ' aria-label="Turunkan">' + ik('arrow-down', 's14') + '</button>' +
      '<button type="button" class="aksi-pil merah" data-kb-hapus="' + i + '" aria-label="Hapus baris">' + ik('x', 's14') + '</button></div>';
  };
  var gambarForm = function () {
    var h = '<div class="grid g2" style="gap:12px;align-items:end"><div class="isian"><label>Nama kop <span class="wajib">*</span></label><input class="inp" id="kc-nama" value="' + esc(k.nama || '') + '" placeholder="Contoh: Kop English, Kop Jepang, Kop mitra LPK"><span class="redup kecil">Nama ini muncul di pilihan Kop saat mencetak.</span></div>' +
      '<div class="isian"><label>Jenis kop</label>' + segmen('kc-mode', [['susun', 'Susun logo & teks'], ['gambar', 'Dari gambar (JPG, PNG, Word)']], k.mode) + '</div></div>';
    if (k.mode === 'gambar') {
      h += '<div class="kartu tipis" style="box-shadow:none;border:1px solid var(--c-garis)"><p class="redup kecil" style="margin-top:0">' + UKURAN_KOP + '</p>' +
        (k._src || k.gambar ? '<div class="kop-pratinjau-gbr"><img alt="Kop" ' + (k._src ? 'src="' + k._src + '"' : 'data-berkas="' + esc(k.gambar) + '"') + '></div>' : '') +
        '<div class="baris bungkus mt8" style="gap:8px"><button type="button" class="btn btn-garis kecil" id="kc-unggah">' + ik('upload', 's14') + ' ' + (k._src || k.gambar ? 'Ganti gambar' : 'Unggah gambar kop') + '</button>' +
        '<label class="cek kecil"><input type="checkbox" id="kc-penuh"' + (k.penuh === 'ya' ? ' checked' : '') + '> Lebar penuh kertas (melewati margin kiri, kanan & atas)</label></div></div>';
    } else {
      h += '<div class="isian"><label>Teks kop</label><p class="redup kecil" style="margin:0 0 6px">Tulis dalam bahasa apa pun. Baris pertama biasanya nama perusahaan; baris berikutnya alamat, kontak, atau terjemahan.</p>' +
        '<div class="kolom" style="gap:6px" id="kc-baris">' + (k.baris.length ? k.baris.map(barisHtml).join('') : '<p class="redup kecil">Belum ada baris teks.</p>') + '</div>' +
        '<div class="baris bungkus mt8" style="gap:8px"><button type="button" class="btn btn-garis kecil" id="kc-tambah-baris"' + (k.baris.length >= 8 ? ' disabled' : '') + '>' + ik('plus', 's14') + ' Tambah baris</button><button type="button" class="btn btn-hantu kecil" id="kc-identitas">' + ik('rotate-ccw', 's14') + ' Isi dari identitas perusahaan</button></div></div>' +
        '<div class="grid g2" style="gap:12px"><div class="isian"><label>Perataan teks</label>' + segmen('kc-rata', [['kiri', 'Kiri'], ['tengah', 'Tengah'], ['kanan', 'Kanan']], k.rata) + '</div>' +
        '<div class="isian"><label>Jenis huruf</label>' + pilih('kc-huruf', [['', 'Bawaan dokumen']].concat(FONT_DOKUMEN.map(function (f) { return [f, f]; })), k.huruf) + '</div></div>' +
        '<div class="isian"><label>Posisi logo</label>' + segmen('kc-tata', TATA_KOP_CUS, k.tata) + '</div>' +
        (sisiAktif().length ? '<div class="grid g2" style="gap:12px;align-items:start">' + sisiAktif().map(function (sisi) {
          return '<div class="kop-sisi"><div class="baris antara mb8"><b>' + { kiri: 'Logo kiri', kanan: 'Logo kanan', tengah: 'Logo tengah' }[sisi] + '</b><span class="redup kecil">' + k[sisi].length + ' logo</span></div>' +
            (k[sisi].length ? k[sisi].map(function (id, i) { return '<div class="kop-logo-baris"><span class="potong tumbuh">' + esc(namaLogo(id)) + '</span><button type="button" class="aksi-pil" data-kl-naik="' + sisi + '|' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naikkan">' + ik('chevron-up', 's14') + '</button><button type="button" class="aksi-pil merah" data-kl-hapus="' + sisi + '|' + i + '" aria-label="Lepas">' + ik('x', 's14') + '</button></div>'; }).join('') : '<p class="redup kecil">Belum ada logo di sisi ini.</p>') +
            '<select class="inp kecil mt8" data-kl-tambah="' + sisi + '"><option value="">+ Tambah logo…</option>' + pilihanLogo().map(function (p) { return '<option value="' + esc(p[0]) + '">' + esc(p[1]) + '</option>'; }).join('') + '<option value="__unggah">＋ Unggah logo baru…</option></select></div>';
        }).join('') + '</div>' : '') +
        '<div class="grid g3" style="gap:12px"><div class="isian"><label>Tinggi logo (mm)</label><input class="inp" type="number" min="10" max="40" id="kc-tinggi" value="' + (Number(k.tinggi) || 22) + '"></div>' +
        '<div class="isian"><label>Besar logo</label>' + pilih('kc-ukuran', [['sama', 'Tinggi sama'], ['seimbang', 'Seimbang menurut luas']], k.ukuran) + '</div>' +
        '<div class="isian"><label>Garis bawah kop</label><div class="baris" style="gap:6px">' + pilih('kc-garis', [['ganda', 'Garis ganda'], ['tunggal', 'Garis tunggal'], ['tidak', 'Tanpa garis']], k.garis) + '<input type="color" class="kc-warna" id="kc-warna-garis" value="' + (k.warna_garis || '#111827') + '" title="Warna garis" aria-label="Warna garis"></div></div></div>' +
        '<p class="redup kecil" style="margin:0">"Logo instansi pemilik program" otomatis diambil dari program yang dicetak (tidak tampil di pratinjau).</p>';
    }
    h += '<div><div class="redup kecil mb8">Pratinjau (lebar kertas A4)</div><div id="kc-pra" class="kop-skala"></div></div>';
    isi.innerHTML = h;
    Berkas.pasang(isi); segar();
  };
  var unggahGambar = function () {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.jpg,.jpeg,.png,.docx,image/png,image/jpeg,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    inp.onchange = function () { var f = inp.files[0]; if (!f) return; olahKopBerkas(f, true).then(function (hasil) { gambarBaru = hasil.data; k._src = hasil.data; gambarForm(); if (hasil.w < 1240) Toast.info('Gambar kurang lebar (' + hasil.w + ' px). Hasil cetak bisa buram; disarankan minimal 1240 px.'); }, tampilGalat); };
    inp.click();
  };
  var unggahLogo = function (sisi) {
    var m2 = Modal.buka({ judul: 'Unggah logo baru', isi: '<div class="kolom jarak-16" data-tanpa-kapital><div class="isian"><label>Nama logo <span class="wajib">*</span></label><input class="inp" id="kl-nama" placeholder="Contoh: Logo mitra Jepang"></div>' +
      kotakUnggah('kl-gbr', 'Logo mitra', 'image/png,image/jpeg', 'Gambar logo (PNG transparan)', true) + '<p class="redup kecil" style="margin:0">Logo juga tersimpan di Pustaka Logo agar bisa dipakai lagi.</p></div>',
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-emas" id="kl-ok">Simpan logo</button>' });
    pasangUnggah(m2.el);
    $('#kl-ok', m2.el).onclick = function () {
      var d = { nama: $('#kl-nama', m2.el).value.trim(), jenis: 'Lainnya', gambar: nilaiUnggah(m2.el, 'kl-gbr') };
      if (!d.nama) { Toast.galat('Isi nama logo.'); return; }
      if (!d.gambar) { Toast.galat('Pilih gambar logo.'); return; }
      sibuk(this, function () { return T('logo.simpan', { data: d }, { batasMs: 90000 }).then(function (r) { logo.push(r); if (k[sisi].length < 6) k[sisi].push(r.id_berkas); m2.tutup(); gambarForm(); Toast.sukses('Logo tersimpan.'); }, tampilGalat); });
    };
  };
  isi.addEventListener('input', function (e) {
    var t = e.target, kb = t.getAttribute('data-kb');
    if (kb) { var b = k.baris[+t.closest('[data-i]').getAttribute('data-i')]; if (!b) return; b[kb] = kb === 'uk' ? Number(t.value) || 10 : t.value; segar(); return; }
    if (t.id === 'kc-nama') { k.nama = t.value; return; }
    if (t.id === 'kc-tinggi') { k.tinggi = Number(t.value) || 22; segar(); return; }
    if (t.id === 'kc-warna-garis') { k.warna_garis = t.value; segar(); }
  });
  isi.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'kc-huruf') { k.huruf = t.value; segar(); return; }
    if (t.id === 'kc-ukuran') { k.ukuran = t.value; segar(); return; }
    if (t.id === 'kc-garis') { k.garis = t.value; segar(); return; }
    if (t.id === 'kc-penuh') { k.penuh = t.checked ? 'ya' : 'tidak'; segar(); return; }
    var lt = t.getAttribute('data-kl-tambah');
    if (lt && t.value) {
      var v = t.value; t.value = '';
      if (v === '__unggah') { unggahLogo(lt); return; }
      if (k[lt].length >= 6) { Toast.galat('Maksimal 6 logo per sisi.'); return; }
      k[lt].push(v); gambarForm();
    }
  });
  isi.addEventListener('click', function (e) {
    var t = e.target, x;
    if ((x = t.closest('[data-kc-mode]'))) { k.mode = x.getAttribute('data-kc-mode'); gambarForm(); return; }
    if ((x = t.closest('[data-kc-rata]'))) { k.rata = x.getAttribute('data-kc-rata'); $$('[data-kc-rata]', isi).forEach(function (y) { y.classList.toggle('aktif', y === x); }); segar(); return; }
    if ((x = t.closest('[data-kc-tata]'))) {
      k.tata = x.getAttribute('data-kc-tata');
      if (k.tata === 'tengah' && !k.tengah.length) k.tengah = k.kiri.length ? k.kiri.slice() : ['LOGO'];
      if (k.tata === 'kanan' && !k.kanan.length) k.kanan = k.kiri.length ? k.kiri.slice() : ['LOGO'];
      if (k.tata === 'kiri' && !k.kiri.length) k.kiri = k.kanan.length ? k.kanan.slice() : ['LOGO'];
      gambarForm(); return;
    }
    if ((x = t.closest('[data-kb-tog]'))) { var b = k.baris[+x.closest('[data-i]').getAttribute('data-i')], f = x.getAttribute('data-kb-tog'); b[f] = !b[f]; x.classList.toggle('aktif', !!b[f]); segar(); return; }
    if ((x = t.closest('[data-kb-naik]'))) { var i = +x.getAttribute('data-kb-naik'); k.baris.splice(i - 1, 0, k.baris.splice(i, 1)[0]); gambarForm(); return; }
    if ((x = t.closest('[data-kb-turun]'))) { var j = +x.getAttribute('data-kb-turun'); k.baris.splice(j + 1, 0, k.baris.splice(j, 1)[0]); gambarForm(); return; }
    if ((x = t.closest('[data-kb-hapus]'))) { k.baris.splice(+x.getAttribute('data-kb-hapus'), 1); gambarForm(); return; }
    if (t.closest('#kc-tambah-baris')) { if (k.baris.length < 8) k.baris.push({ t: '', uk: 10 }); gambarForm(); var ins = $$('[data-kb="t"]', isi); if (ins.length) ins[ins.length - 1].focus(); return; }
    if (t.closest('#kc-identitas')) { k.baris = kopIdentitasBaris(); gambarForm(); return; }
    if (t.closest('#kc-unggah')) { unggahGambar(); return; }
    if ((x = t.closest('[data-kl-naik]'))) { var p = x.getAttribute('data-kl-naik').split('|'), arr = k[p[0]], n = +p[1]; arr.splice(n - 1, 0, arr.splice(n, 1)[0]); gambarForm(); return; }
    if ((x = t.closest('[data-kl-hapus]'))) { var q = x.getAttribute('data-kl-hapus').split('|'); k[q[0]].splice(+q[1], 1); gambarForm(); }
  });
  $('#kc-simpan', m.el).onclick = function () {
    var nm = $('#kc-nama', m.el); k.nama = (nm ? nm.value : k.nama || '').trim();
    if (!k.nama) { Toast.galat('Beri nama kop ini (mis. "Kop English").'); if (nm) nm.focus(); return; }
    if (k.mode === 'gambar' && !k.gambar && !gambarBaru) { Toast.galat('Unggah gambar kop dulu.'); return; }
    if (k.mode !== 'gambar' && !k.baris.some(function (b) { return String(b.t || '').trim(); }) && !(k.kiri.length + k.kanan.length + k.tengah.length)) { Toast.galat('Isi minimal satu baris teks atau satu logo.'); return; }
    var d = JSON.parse(JSON.stringify(k)); delete d._src; if (gambarBaru) d.gambarBaru = gambarBaru;
    sibuk(this, function () {
      return T('kop.custom', { data: d }, { batasMs: 90000 }).then(function (daftar) {
        daftar = daftar || []; App.setting.KOP_CUSTOM = JSON.stringify(daftar); m.tutup(); Toast.sukses('Kop custom tersimpan.');
        if (sesudah) sesudah(k.id ? kopCustomCari(k.id) : daftar[daftar.length - 1]);
      }, tampilGalat);
    });
  };
  Q('logo.list', {}).then(function (d) { logo = d || []; gambarForm(); }, function () { gambarForm(); });
}
