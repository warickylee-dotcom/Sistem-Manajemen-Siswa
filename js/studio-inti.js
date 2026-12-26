/* =====================================================================
 * studio-inti.js — v1.6.0: menerapkan hasil Studio (tampilan HP & formulir) di layar pengguna.
 * Bila Studio belum menerbitkan apa pun, semua fungsi di sini mengembalikan masukannya apa adanya.
 * =================================================================== */
'use strict';
var StudioUi = {
  data: function () { return (Sesi.boot && Sesi.boot.studio) || {}; },
  tampilan: function () { return this.data().tampilan || {}; },
  form: function () { return this.data().form || {}; },
  /** Sama dengan menuStudio_ di server */
  menu: function (menu, s) {
    if (!s || !s.menu) return menu; var peta = {}; s.menu.forEach(function (x, i) { peta[x.id] = { i: i, x: x }; });
    var h = menu.filter(function (m) { return !(peta[m.id] && peta[m.id].x.sembunyi); }).map(function (m, i) { var p = peta[m.id]; return { o: p ? p.i : 100 + i, m: p && p.x.label ? Object.assign({}, m, { label: p.x.label }) : m }; });
    return h.length ? h.sort(function (a, b) { return a.o - b.o; }).map(function (x) { return x.m; }) : menu;
  },
  /** Navigasi bawah portal (maks. 5) */
  nav: function (menu, bawaan) {
    var n = this.tampilan().nav; if (!n) return menu.filter(function (m) { return bawaan.indexOf(m.id) > -1; }).slice(0, 5);
    return n.map(function (id) { return menu.filter(function (m) { return m.id === id; })[0]; }).filter(Boolean).slice(0, 5);
  },
  halaman: function (id) { return (this.tampilan().halaman || {})[id] || null; },
  judul: function (j, sub) { var h = Router.kini && this.halaman(Router.kini.r.id); return [h && h.judul || j, h && h.sub || sub]; },
  catatan: function (el, id) {
    var h = this.halaman(id); if (!h || !h.catatan || !el) return;
    el.insertAdjacentHTML('afterbegin', '<div class="' + (h.jenis === 'peringatan' ? 'pita-peringatan' : 'pita-info mb16') + ' studio-catatan">' + ik(h.jenis === 'peringatan' ? 'triangle-alert' : 'info') + '<span>' + esc(h.catatan).replace(/\n/g, '<br>') + '</span></div>');
  },
  isi: function (t, d) {
    var p = (d && d.program) || {}, v = { nama: String((d && d.orang && d.orang.nama) || (Sesi.boot && Sesi.boot.me.nama) || '').split(' ')[0], program: p.nama || '', hari_ke: p.hari_ke || '', jumlah_hari: p.jumlah_hari || '', perusahaan: App.set('NAMA_PERUSAHAAN') };
    return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; });
  },
  pengumuman: function (asli) { var b = this.tampilan().beranda; return b && b.pengumuman && b.pengumuman.length ? b.pengumuman : asli; },
  beranda: function (el, d) {
    var t = this.tampilan(), b = t.beranda, ada = {}; if (!b && !t.menu) return; b = b || {};
    Sesi.boot.menu.forEach(function (m) { ada[m.id] = 1; });
    var teks = function (s, v) { var n = $(s, el); if (n && v) n.textContent = v; };
    teks('.hero h1', this.isi(b.salam, d)); teks('.hero p', this.isi(b.sub, d));
    if (b.tombol) { var tb = $('.hero .btn', el); if (tb) tb.innerHTML = esc(b.tombol) + ' ' + ik('arrow-right', 's16'); }
    var g = $('.aksi-grid', el);
    if (g) {
      (b.aksi || []).forEach(function (x) { var k = $('[data-aksi="' + x.id + '"]', g); if (!k) return; if (x.sembunyi) { k.remove(); return; } if (x.judul) $('h4', k).textContent = x.judul; if (x.sub) $('.redup', k).textContent = x.sub; if (x.tombol) $('.btn', k).textContent = x.tombol; g.appendChild(k); });
      $$('[data-aksi]', g).forEach(function (k) { if (t.menu && !ada[k.getAttribute('data-aksi')]) k.remove(); });
      if (!g.children.length) g.remove();
    }
    if (b.blok) {
      var tata = $('.tata-dash', el); if (tata) tata.classList.add('studio-urut');
      b.blok.forEach(function (x, i) {
        $$('[data-blok="' + x.id + '"]', el).forEach(function (n) {
          if (x.sembunyi) { n.remove(); return; } n.style.order = i + 1;
          if (x.judul) { var h = $('[data-judul]', n); if (h) h.textContent = x.judul; }
        });
      });
      $$('.grid.g2', el).forEach(function (n) { if (!n.children.length) n.remove(); });
    }
    var fab = $('.fab', el); if (fab) { if (b.wa_sembunyi) fab.remove(); else if (b.wa_teks) fab.innerHTML = ik('message-circle') + ' ' + esc(b.wa_teks); }
  },

  /* ---------- formulir ---------- */
  specTambahan: function (x) {
    var o = { k: x.k, label: x.label, wajib: !!x.wajib, kapital: false, tambahan: true }; if (x.tipe !== 'teks') o.tipe = x.tipe;
    if (x.tipe === 'area') { o.baris = 3; o.maks = 2000; o.lebar = 'penuh'; } if (x.opsi) o.opsi = x.opsi; if (x.ph) o.ph = x.ph; if (x.bantu) o.bantu = esc(x.bantu); return o;
  },
  /** bagian: { id: [spec] } → susunan baru menurut atur (urutan, label, wajib, tersembunyi) + pertanyaan tambahan */
  terapkan: function (bagian, atur, tambahan) {
    atur = atur || {}; tambahan = tambahan || []; var is = atur.isian || {};
    if (!atur.isian && !atur.urut && !tambahan.length) return bagian;
    var peta = {}, out = {}, ada = {}, id = Object.keys(bagian), IKUT = { jenis_disabilitas: 'disabilitas', catatan_disabilitas: 'disabilitas', alamat_domisili: 'domisili_sama', email_siapkerja: 'punya_siapkerja', kab_kota: 'provinsi' };
    id.forEach(function (b) { bagian[b].forEach(function (s) { peta[s.k] = { s: s, b: b }; }); });
    tambahan.forEach(function (x) { peta[x.k] = { s: StudioUi.specTambahan(x), b: bagian[x.bagian] ? x.bagian : id[0] }; });
    var u = atur.urut || {};
    id.forEach(function (b) { out[b] = (u[b] || []).filter(function (k) { var y = peta[k] && !ada[k]; if (y) ada[k] = 1; return y; }); });
    Object.keys(peta).forEach(function (k) { if (!ada[k]) out[peta[k].b].push(k); });
    id.forEach(function (b) {
      out[b] = out[b].filter(function (k) { return !(is[k] && is[k].sembunyi) && !(IKUT[k] && is[IKUT[k]] && is[IKUT[k]].sembunyi); }).map(function (k) {
        var x = is[k], s = peta[k].s; if (!x) return s; s = Object.assign({}, s);
        if (x.label) s.label = x.label; if (x.ph) s.ph = x.ph; if (x.tanpa_bantu) delete s.bantu; else if (x.bantu) s.bantu = esc(x.bantu); if (typeof x.wajib === 'boolean') s.wajib = x.wajib; return s;
      });
    });
    return out;
  },
  ulang: function (atur, k) { return (atur && atur.ulang && atur.ulang[k]) || {}; },
  /** Pisahkan jawaban pertanyaan tambahan (kunci x_…) dari data utama */
  pisahTambahan: function (v) { var t = {}, n = 0; Object.keys(v).forEach(function (k) { if (/^x_[a-z0-9]{4,20}$/.test(k)) { t[k] = v[k] === null || v[k] === undefined ? '' : String(v[k]); delete v[k]; n++; } }); if (n) v.tambahan = t; return v; },
  jawaban: function (d) { var o = {}; try { o = JSON.parse((d && d.isian_tambahan) || '{}') || {}; } catch (e) { } return o; },
  daftarTambahan: function (ins, untuk) { return (this.form()[ins ? 'tambahan_instruktur' : 'tambahan_siswa'] || []).filter(function (x) { return untuk === 'semua' || (!x.arsip && (untuk !== 'profil' || x.profil)); }); },
  /** Untuk profil diri: spec satu bagian + pertanyaan tambahan yang boleh diisi sendiri */
  specProfil: function (spec, ins) { return this.terapkan({ profil: spec }, this.form()[ins ? 'profil_instruktur' : 'profil_siswa'], this.daftarTambahan(ins, 'profil').map(function (x) { return Object.assign({}, x, { bagian: 'profil' }); })).profil; },
  /** Formulir admin: semua pertanyaan tambahan, tidak wajib */
  specAdmin: function (ins) { return this.daftarTambahan(ins, 'admin').map(function (x) { return Object.assign(StudioUi.specTambahan(x), { wajib: false }); }); },
  /** Jawaban untuk halaman profil (termasuk pertanyaan yang sudah diarsipkan) */
  barisJawaban: function (d, ins, baris) { var j = this.jawaban(d); return this.daftarTambahan(ins, 'semua').filter(function (x) { return j[x.k]; }).map(function (x) { return baris(esc(x.label), x.tipe === 'tanggal' ? fTgl(j[x.k]) : esc(j[x.k]).replace(/\n/g, '<br>')); }).join(''); }
};
(function () { var asli = Shell.judul; Shell.judul = function (j, sub) { var x = StudioUi.judul(j, sub); return asli.call(Shell, x[0], x[1]); }; })();

/* ---------- di dalam bingkai HP Studio ---------- */
if (window.STUDIO_PRATINJAU) {
  API.panggil = function (a, p, o) {
    o = o || {};
    return STUDIO_PRATINJAU.jembatan.panggil(STUDIO_PRATINJAU.peran, a, JSON.parse(JSON.stringify(p || {}))).then(function (d) { d = d === undefined ? null : JSON.parse(JSON.stringify(d)); return o.lengkap ? { ok: true, data: d } : d; }, function (e) { throw new ApiError((e && e.code) || 'PRATINJAU', (e && e.message) || 'Tidak tersedia di pratinjau.'); });
  };
  API.hangatkan = function () { };
  /* Dipanggil halaman Studio. setTimeout: alamat halaman dihitung dari bingkai ini, bukan dari halaman Studio di luarnya. */
  var nanti = function (f) { return function (x) { setTimeout(function () { f(x); }, 0); }; }, keLangkah = false;
  window.StudioAnak = {
    segarkan: nanti(function () {   // setelan draf berubah: ambil boot baru lalu gambar ulang tanpa memuat ulang bingkai
      Data.hapusSemua();
      if (!Sesi.boot) { Router.tampilkan({ muatUlang: true }); if (keLangkah) gulirLangkah(); return; }
      Sesi.muatBoot().then(function () { var g = ambilGulir(); Shell.tata = null; Router.tampilkan({ muatUlang: true }); setTimeout(function () { aturGulir(g); }, 60); });
    }),
    ke: nanti(function (h) { if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h); Router.tampilkan(); }),
    langkah: nanti(function (n) { var h = Router.urai().hash; keLangkah = true; (HST[h] = HST[h] || {}).l = n; Router.tampilkan({ muatUlang: true }); gulirLangkah(); })
  };
  var gulirLangkah = function () { setTimeout(function () { var l = document.getElementById('lk'); if (l) window.scrollTo(0, Math.max(0, l.getBoundingClientRect().top + window.scrollY - 12)); }, 260); };
}
