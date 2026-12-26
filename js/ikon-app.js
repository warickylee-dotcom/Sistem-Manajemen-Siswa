/* =========================================================
   ikon-app.js — v1.6.1: ikon tab, bookmark, dan layar utama iPhone mengikuti logo perusahaan
   (atau ikon khusus dari Pengaturan → Identitas). Gambar dibuat di perangkat; logo asli tidak diubah.
   ========================================================= */
'use strict';
var IkonApp = window.IkonApp = {
  KUNCI: 'smsp_ikon', jalan: '',
  tersimpan: function () { try { return JSON.parse(localStorage.getItem(this.KUNCI) || 'null'); } catch (e) { return null; } },
  /** Dipanggil setiap pengaturan diterapkan. gambar = { ikon, logo } bila sudah ada di tangan (halaman publik) */
  perbarui: function (s, gambar) {
    if (window.STUDIO_PRATINJAU || !s || s.LOGO === undefined) return;
    var self = this, k = s.IKON ? 'I' + s.IKON : s.LOGO ? 'L' + s.LOGO : '', ada = this.tersimpan();
    if (!k) { this.jalan = ''; if (ada) { try { localStorage.removeItem(this.KUNCI); } catch (e) { } pasangIkonTab(null); } return; }
    if (ada && ada.k === k) { this.jalan = k; return; }
    if (this.jalan === k) return;
    var br = typeof brandingTersimpan === 'function' ? brandingTersimpan() : null, src = gambar && (s.IKON ? gambar.ikon : gambar.logo);
    if (!src && br && br.setting) src = s.IKON ? (br.setting.IKON === s.IKON ? br.ikon : '') : (br.setting.LOGO === s.LOGO ? br.logo : '');
    if (!src && !Sesi.token()) return;
    this.jalan = k;
    (src ? Promise.resolve({ data: src }) : Berkas.ambil(s.IKON || s.LOGO)).then(function (b) { if (!b || !b.data) throw new Error('gambar tidak tersedia'); return self.buat(b.data, !s.IKON); }).then(function (h) {
      if (self.jalan !== k) return;
      var o = { k: k, i32: h.png(64), i180: h.png(180) }; pasangIkonTab(o); try { localStorage.setItem(self.KUNCI, JSON.stringify(o)); } catch (e) { }
    }).catch(function () { if (self.jalan === k) self.jalan = ''; });
  },
  /** Potong tepi kosong, lalu letakkan di tengah bidang persegi. rapat = ikon khusus mengisi penuh bidang */
  buat: function (src, dariLogo) {
    return new Promise(function (ok, gagal) {
      var img = new Image(); img.onerror = function () { gagal(new Error('Gambar tidak bisa dibaca.')); };
      img.onload = function () {
        try {
          var s = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * s)), h = Math.max(1, Math.round(img.naturalHeight * s));
          var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
          var kx = 0, ky = 0, kw = w, kh = h;
          if (dariLogo) {
            var d = g.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1;
            for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var i = (y * w + x) * 4; if (d[i + 3] > 20 && !(d[i] > 246 && d[i + 1] > 246 && d[i + 2] > 246)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
            if (x1 >= x0 && y1 >= y0) { kx = x0; ky = y0; kw = x1 - x0 + 1; kh = y1 - y0 + 1; }
          }
          var kanvas = function (u) {
            var k = document.createElement('canvas'); k.width = k.height = u; var q = k.getContext('2d'); q.imageSmoothingQuality = 'high';
            var tepi = !dariLogo ? 0 : u > 64 ? .12 : .02, ruang = u * (1 - tepi * 2), z = Math.min(ruang / kw, ruang / kh);
            if (u > 64) { q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, u, u); }   // iPhone memberi latar hitam pada gambar transparan
            q.drawImage(c, kx, ky, kw, kh, (u - kw * z) / 2, (u - kh * z) / 2, kw * z, kh * z); return k;
          };
          ok({ kanvas: kanvas, png: function (u) { return kanvas(u).toDataURL('image/png'); }, panjang: Math.max(kw / kh, kh / kw) });
        } catch (e) { gagal(e); }
      };
      img.src = src;
    });
  },
  sumber: function (s) { return s.IKON || s.LOGO ? Berkas.ambil(s.IKON || s.LOGO).then(function (b) { return b && b.data; }) : Promise.resolve(''); },
  /** Berkas ikon untuk folder assets di repositori (dipakai saat aplikasi dipasang di Android) */
  unduh: function (s) {
    var self = this;
    return this.sumber(s).then(function (d) { if (!d) throw new Error('Logo belum diganti, ikon bawaan sudah sesuai.'); return self.buat(d, !s.IKON); }).then(function (h) {
      var isi = [['favicon-32.png', 32], ['icon-180.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]].map(function (x) { var b = atob(h.png(x[1]).split(',')[1]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return { n: 'assets/' + x[0], d: u }; });
      unduhBlob(Zip.buat(isi), 'ikon-aplikasi.zip');
    });
  },
  /** Bagian "Ikon tab & bookmark" di Pengaturan → Identitas */
  bagian: function (v, ubah) {
    return '<h4 class="mt24 mb8">Ikon tab & bookmark</h4><p class="redup kecil mb8">Otomatis mengikuti logo. Unggah ikon khusus bila logo Anda memanjang atau tulisannya terlalu kecil di tab.</p><div class="grid g2" style="gap:12px">' +
      (ubah ? kotakUnggah('IKON', 'Ikon aplikasi', 'image/png,image/jpeg', 'Ikon khusus (opsional)') : '<div></div>') +
      '<div class="kolom" style="gap:10px"><div class="baris bungkus" id="ikon-lihat" style="gap:14px"><span class="ikon-tab"><img alt="" src="assets/favicon-32.png"><span class="potong">' + esc(App.set('NAMA_APLIKASI') || 'Sistem Manajemen Siswa') + '</span></span><img class="ikon-hp" alt="Ikon di layar HP" src="assets/icon-180.png"></div>' +
      '<div class="baris bungkus">' + (v.IKON && ubah ? '<button class="btn btn-garis kecil" data-gbr-hapus="IKON">Ikuti logo</button>' : '') + (v.IKON || v.LOGO ? '<button type="button" class="btn btn-garis kecil" id="ikon-unduh">' + ik('download', 's16') + ' Unduh berkas ikon</button>' : '') + '</div>' +
      '<span class="redup kecil">' + (v.IKON ? 'Memakai ikon khusus.' : v.LOGO ? 'Mengikuti logo perusahaan.' : 'Memakai ikon bawaan.') + '</span></div></div>';
  },
  pasangBagian: function (form, v) {
    var w = $('#ikon-lihat', form), self = this; if (!w) return;
    var tampil = function (d, dariLogo) { if (d) self.buat(d, dariLogo).then(function (h) { $('.ikon-tab img', w).src = h.png(64); $('.ikon-hp', w).src = h.png(180); }, function () { }); };
    this.sumber(v).then(function (d) { tampil(d, !v.IKON); });
    form.addEventListener('berkas', function (e) { var n = e.target.getAttribute('data-unggah'); if (n === 'IKON') tampil(e.detail.data, false); else if (n === 'LOGO' && !v.IKON && !nilaiUnggah(form, 'IKON')) tampil(e.detail.data, true); });
    var u = $('#ikon-unduh', form); if (u) u.onclick = function (e) { e.preventDefault(); sibuk(u, function () { return self.unduh(v).then(function () { Toast.sukses('Ekstrak, salin isinya ke folder assets di repositori, lalu push.'); }, tampilGalat); }); };
  }
};
/** Logo perusahaan di halaman yang dibuka tanpa masuk (pendaftaran, psikotes lewat link). Dulu selalu logo bawaan. */
function logoPublik() {
  var pasang = function (d) { if (d) $$('.publik-kepala .sb-logo img').forEach(function (n) { n.src = d; }); }, br = brandingTersimpan() || {}; pasang(br.logo);
  Q('publik.logo', {}, { ttl: 600000 }).then(function (r) { if (!r) return; pasang(r.logo); IkonApp.perbarui({ LOGO: r.LOGO || '', IKON: r.IKON || '' }, r); }).catch(function () { });
}
