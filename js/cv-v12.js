/* =========================================================
   cv-v12.js — v1.2.0 · 12 template CV tambahan (lengkap 20 template)
   Memakai bahan yang sama dengan htmlCv (cetak.js): bagian kosong otomatis disembunyikan, warna aksen bisa dipilih.
   ========================================================= */
'use strict';
var CV_EKSTRA = (function () {
  var PJS = "'Plus Jakarta Sans',Inter,sans-serif";
  function kontakArr(B) { return B.kontak.concat(B.sos).map(function (k) { return k.indexOf('<a') === 0 ? k : esc(k); }); }
  function tentang(B, gaya) { return B.o.tentang_saya ? '<div style="font-size:11.5px;line-height:1.6;' + (gaya || '') + '">' + esc(B.o.tentang_saya) + '</div>' : ''; }
  function utama(B, tl) { return [['Pengalaman Kerja', B.daftar(B.kerja, tl)], ['Pendidikan', B.daftar(B.pend, tl)], ['Pelatihan', B.daftar(B.lat, tl)], ['Sertifikasi', B.daftar(B.srt)]]; }
  function samping(B) { return [['Keterampilan', B.skill], ['Bahasa', B.bhs], ['Prestasi', B.lain('prestasi')], ['Minat', B.lain('minat')], ['Referensi', B.lain('referensi')]]; }
  function pribadi(B) { var o = B.o; return [o.tempat_lahir && o.tanggal_lahir ? 'Lahir: ' + o.tempat_lahir + ', ' + fTgl(o.tanggal_lahir) : '', o.jenis_kelamin, o.agama].filter(String); }
  function nama(B, gaya) { return '<div style="' + gaya + '">' + esc(B.o.nama) + '</div>'; }
  function profesi(B, gaya) { return B.o.judul_profesi ? '<div style="' + gaya + '">' + esc(B.o.judul_profesi) + '</div>' : ''; }
  function semua(B, daftar, gaya) { return daftar.map(function (x) { return B.bag(x[0], x[1], gaya); }).join(''); }

  return {
    /* 2. Pita Gelombang — kepala biru tua bergelombang, foto bulat di kanan */
    2: function (B) {
      var w = B.w, nv = B.nv;
      return B.hal('<div style="position:relative;background:' + nv + ';color:#fff;padding:36px 44px 78px">' + nama(B, 'font:800 30px ' + PJS + ';max-width:72%') + profesi(B, 'font-size:12px;letter-spacing:3px;text-transform:uppercase;color:' + w + ';margin-top:4px') +
        '<div style="font-size:11px;opacity:.9;margin-top:12px;display:flex;flex-wrap:wrap;gap:6px 16px;max-width:72%">' + kontakArr(B).map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div>' +
        '<div style="position:absolute;right:48px;top:30px">' + fotoCv(B.d, 'width:118px;height:118px;border-radius:50%;border:4px solid ' + w + ';display:block') + '</div>' +
        '<svg viewBox="0 0 794 70" preserveAspectRatio="none" style="position:absolute;left:0;bottom:-1px;width:100%;height:70px"><path d="M0,34 C180,78 420,0 794,40 L794,70 L0,70 Z" fill="#fff"/><path d="M0,44 C200,84 440,10 794,50" stroke="' + w + '" stroke-width="4" fill="none"/></svg></div>' +
        '<div style="padding:6px 44px 34px;display:grid;grid-template-columns:1.6fr 1fr;gap:28px"><div>' + (B.o.tentang_saya ? B.bag('Tentang Saya', tentang(B)) : '') + semua(B, utama(B, true).slice(0, 3)) + '</div><div>' + semua(B, [['Sertifikasi', B.daftar(B.srt)]].concat(samping(B))) + '</div></div>');
    },
    /* 3. Lengkung — kolom samping dengan sudut lengkung besar */
    3: function (B) {
      var w = B.w, nv = B.nv, gs = 'font:700 11.5px ' + PJS + ';letter-spacing:1.4px;text-transform:uppercase;color:' + w + ';margin-bottom:8px';
      return B.hal('<div style="display:grid;grid-template-columns:34% 1fr;min-height:297mm"><div style="background:' + nv + ';color:#fff;padding:34px 22px;border-top-right-radius:120px;border-bottom-right-radius:28px;margin:18px 0 18px 0">' +
        fotoCv(B.d, 'width:124px;height:124px;border-radius:50%;border:4px solid #fff;display:block;margin:0 auto 18px') + B.bag('Kontak', kontakArr(B).map(function (k) { return '<div style="font-size:10.8px;margin-bottom:5px;word-break:break-all">' + k + '</div>'; }).join(''), gs) +
        B.bag('Keterampilan', B.skill.replace(/#E5E7EB/g, 'rgba(255,255,255,.2)'), gs) + B.bag('Bahasa', B.bhs.replace(/#D1D5DB/g, 'rgba(255,255,255,.25)'), gs) + B.bag('Data Diri', pribadi(B).map(function (x) { return '<div style="font-size:10.8px;margin-bottom:4px">' + esc(x) + '</div>'; }).join(''), gs) + '</div>' +
        '<div style="padding:44px 34px"><div style="background:' + w + '1F;border-radius:0 60px 60px 0;margin-left:-34px;padding:16px 34px 16px">' + nama(B, 'font:800 28px ' + PJS + ';color:' + nv) + profesi(B, 'font-size:12px;letter-spacing:3px;text-transform:uppercase;color:' + nv + ';opacity:.75;margin-top:2px') + '</div>' +
        '<div style="margin-top:18px">' + (B.o.tentang_saya ? B.bag('Profil', tentang(B)) : '') + semua(B, utama(B, true)) + semua(B, samping(B).slice(2)) + '</div></div></div>');
    },
    /* 5. Foto Penuh Samping — foto memenuhi bagian atas kolom samping */
    5: function (B) {
      var w = B.w, gs = 'font:700 11px ' + PJS + ';letter-spacing:1.4px;text-transform:uppercase;color:' + w + ';margin-bottom:8px';
      return B.hal('<div style="display:grid;grid-template-columns:38% 1fr;min-height:297mm"><div style="background:#1F2937;color:#E5E7EB">' + fotoCv(B.d, 'width:100%;height:300px;display:block') +
        '<div style="padding:22px">' + B.bag('Kontak', kontakArr(B).map(function (k) { return '<div style="font-size:10.8px;margin-bottom:5px;word-break:break-all">' + k + '</div>'; }).join(''), gs) + B.bag('Keterampilan', B.skill.replace(/#E5E7EB/g, 'rgba(255,255,255,.18)'), gs) + B.bag('Bahasa', B.bhs.replace(/#D1D5DB/g, 'rgba(255,255,255,.25)'), gs) + B.bag('Minat', B.lain('minat'), gs) + '</div></div>' +
        '<div style="padding:40px 32px">' + nama(B, 'font:800 32px/1.05 ' + PJS + ';color:#111827') + profesi(B, 'display:inline-block;margin-top:10px;background:' + w + ';color:#111;padding:4px 12px;border-radius:4px;font:700 11px Inter;letter-spacing:1.5px;text-transform:uppercase') +
        '<div style="height:18px"></div>' + (B.o.tentang_saya ? B.bag('Tentang Saya', tentang(B)) : '') + semua(B, utama(B, true)) + semua(B, [['Prestasi', B.lain('prestasi')], ['Referensi', B.lain('referensi')]]) + '</div></div>');
    },
    /* 6. Abstrak Lembut — bentuk bulat lembut di sudut, kepala di tengah */
    6: function (B) {
      var w = B.w, nv = B.nv, gs = 'font:700 12px ' + PJS + ';color:' + nv + ';margin-bottom:8px;display:flex;align-items:center;gap:8px';
      var bag = function (t, isi) { return B.bag('<i style="width:18px;height:6px;border-radius:3px;background:' + w + ';display:inline-block"></i>' + t, isi, gs); };
      return B.hal('<div style="min-height:297mm;padding:40px 48px;background:radial-gradient(circle at 96% 4%, ' + w + '40 0 130px, transparent 131px),radial-gradient(circle at 2% 98%, ' + nv + '26 0 170px, transparent 171px),radial-gradient(circle at 86% 78%, ' + w + '1F 0 90px, transparent 91px),radial-gradient(circle at 8% 22%, ' + nv + '14 0 60px, transparent 61px)">' +
        '<div style="text-align:center">' + fotoCv(B.d, 'width:112px;height:112px;border-radius:50%;border:5px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.12);display:inline-block') + nama(B, 'font:800 28px ' + PJS + ';color:' + nv + ';margin-top:10px') + profesi(B, 'font-size:12px;letter-spacing:3px;text-transform:uppercase;color:' + w) +
        '<div style="font-size:11px;color:#4B5563;margin-top:8px;display:flex;justify-content:center;flex-wrap:wrap;gap:6px 14px">' + kontakArr(B).map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div></div>' +
        (B.o.tentang_saya ? '<div style="background:#ffffffD9;border-radius:16px;padding:14px 18px;margin:18px 0;text-align:center;font-style:italic">' + tentang(B) + '</div>' : '<div style="height:18px"></div>') +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:22px"><div>' + bag('Pengalaman Kerja', B.daftar(B.kerja, true)) + bag('Pelatihan', B.daftar(B.lat, true)) + '</div><div>' + bag('Pendidikan', B.daftar(B.pend)) + bag('Sertifikasi', B.daftar(B.srt)) + bag('Keterampilan', B.skill) + bag('Bahasa', B.bhs) + bag('Prestasi', B.lain('prestasi')) + '</div></div></div>');
    },
    /* 8. Pita Nama — nama di atas pita berwarna yang melintang */
    8: function (B) {
      var w = B.w, nv = B.nv;
      return B.hal('<div style="padding:36px 0 0"><div style="display:flex;align-items:center;gap:0;padding-left:44px">' + fotoCv(B.d, 'width:118px;height:140px;border-radius:12px;border:4px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.15);position:relative;z-index:1') +
        '<div style="flex:1;position:relative;margin-left:-14px;background:' + w + ';color:#111;padding:18px 44px 18px 34px;clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%)">' + nama(B, 'font:800 28px ' + PJS) + profesi(B, 'font-size:12px;letter-spacing:3px;text-transform:uppercase;margin-top:2px') + '</div></div>' +
        '<div style="padding:14px 44px 0;font-size:11px;color:#4B5563;display:flex;flex-wrap:wrap;gap:6px 16px">' + kontakArr(B).map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div>' +
        '<div style="padding:18px 44px 34px">' + (B.o.tentang_saya ? B.bag('Tentang Saya', tentang(B)) : '') + '<div style="display:grid;grid-template-columns:1.5fr 1fr;gap:26px"><div>' + semua(B, utama(B, true).slice(0, 3)) + '</div><div>' + semua(B, [['Sertifikasi', B.daftar(B.srt)]].concat(samping(B))) + '</div></div></div></div>');
    },
    /* 9. Tab Gantung — judul bagian seperti tab yang menggantung dari garis */
    9: function (B) {
      var w = B.w, nv = B.nv;
      var tab = function (t, isi) { return isi ? '<div style="border-top:2px solid ' + nv + ';margin-bottom:14px"><span style="display:inline-block;background:' + nv + ';color:#fff;padding:4px 14px 5px;border-radius:0 0 9px 9px;font:700 11px ' + PJS + ';letter-spacing:1px;text-transform:uppercase;margin-bottom:8px">' + t + '</span>' + isi + '</div>' : ''; };
      return B.hal('<div style="padding:38px 46px"><div style="display:flex;gap:22px;align-items:center;margin-bottom:22px"><div style="flex:1">' + nama(B, 'font:800 30px ' + PJS + ';color:' + nv) + profesi(B, 'color:' + w + ';font-size:12.5px;letter-spacing:3px;text-transform:uppercase;margin-top:4px') +
        '<div style="font-size:11px;color:#4B5563;margin-top:10px;display:flex;flex-wrap:wrap;gap:6px 14px">' + kontakArr(B).map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div></div>' + fotoCv(B.d, 'width:104px;height:128px;border-radius:10px;border:3px solid ' + w) + '</div>' +
        tab('Tentang Saya', tentang(B)) + '<div style="display:grid;grid-template-columns:1.55fr 1fr;gap:26px"><div>' + tab('Pengalaman Kerja', B.daftar(B.kerja, true)) + tab('Pelatihan', B.daftar(B.lat, true)) + tab('Pendidikan', B.daftar(B.pend)) + '</div><div>' + tab('Sertifikasi', B.daftar(B.srt)) + tab('Keterampilan', B.skill) + tab('Bahasa', B.bhs) + tab('Prestasi', B.lain('prestasi')) + tab('Referensi', B.lain('referensi')) + '</div></div></div>');
    },
    /* 10. Tab Nama Melintang — nama ditulis tegak di pita samping */
    10: function (B) {
      var w = B.w, nv = B.nv;
      return B.hal('<div style="display:grid;grid-template-columns:86px 1fr;min-height:297mm"><div style="background:' + nv + ';display:flex;align-items:flex-end;justify-content:center;padding:36px 0;box-shadow:inset -6px 0 0 ' + w + '"><div style="writing-mode:vertical-rl;transform:rotate(180deg);font:800 40px ' + PJS + ';color:#fff;letter-spacing:4px;white-space:nowrap;max-height:270mm;overflow:hidden">' + esc(B.o.nama) + '</div></div>' +
        '<div style="padding:38px 40px"><div style="display:flex;gap:20px;align-items:flex-start;margin-bottom:16px"><div style="flex:1">' + profesi(B, 'font:700 20px ' + PJS + ';color:' + nv) + '<div style="font-size:11px;color:#4B5563;margin-top:8px;display:flex;flex-wrap:wrap;gap:6px 14px">' + kontakArr(B).map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div>' + tentang(B, 'margin-top:12px') + '</div>' + fotoCv(B.d, 'width:110px;height:136px;border-radius:8px') + '</div>' +
        '<div style="display:grid;grid-template-columns:1.5fr 1fr;gap:26px"><div>' + semua(B, utama(B, true).slice(0, 3)) + '</div><div>' + semua(B, [['Sertifikasi', B.daftar(B.srt)]].concat(samping(B))) + '</div></div></div></div>');
    },
    /* 12. Ringkas Satu Halaman — padat, tiga kolom, cocok untuk banyak isi */
    12: function (B) {
      var w = B.w, nv = B.nv, gs = 'font:700 10.5px ' + PJS + ';letter-spacing:1px;text-transform:uppercase;color:' + nv + ';border-bottom:1.2px solid ' + w + ';padding-bottom:3px;margin-bottom:6px';
      var kecil = function (h) { return h.replace(/font-size:12px/g, 'font-size:10.8px').replace(/font-size:11px/g, 'font-size:10px').replace(/font-size:10\.5px/g, 'font-size:9.5px').replace(/margin-bottom:9px/g, 'margin-bottom:6px'); };
      return B.hal('<div style="padding:28px 34px"><div style="display:flex;gap:16px;align-items:center;border-bottom:3px solid ' + nv + ';padding-bottom:12px;margin-bottom:12px">' + fotoCv(B.d, 'width:70px;height:86px;border-radius:6px') + '<div style="flex:1">' + nama(B, 'font:800 24px ' + PJS + ';color:' + nv) + profesi(B, 'font-size:11px;letter-spacing:2px;text-transform:uppercase;color:' + w) + '</div>' +
        '<div style="font-size:10px;color:#374151;text-align:right;line-height:1.6">' + kontakArr(B).join('<br>') + '</div></div>' + (B.o.tentang_saya ? tentang(B, 'font-size:10.5px;margin-bottom:10px') : '') +
        '<div style="display:grid;grid-template-columns:1fr 1fr 0.8fr;gap:18px"><div>' + kecil(B.bag('Pengalaman Kerja', B.daftar(B.kerja), gs) + B.bag('Pendidikan', B.daftar(B.pend), gs)) + '</div><div>' + kecil(B.bag('Pelatihan', B.daftar(B.lat), gs) + B.bag('Sertifikasi', B.daftar(B.srt), gs)) + '</div><div>' +
        kecil(B.bag('Keterampilan', B.skill, gs) + B.bag('Bahasa', B.bhs, gs) + B.bag('Prestasi', B.lain('prestasi'), gs) + B.bag('Minat', B.lain('minat'), gs) + B.bag('Data Diri', pribadi(B).map(function (x) { return '<div style="font-size:10px;margin-bottom:3px">' + esc(x) + '</div>'; }).join(''), gs)) + '</div></div></div>');
    },
    /* 14. Garis Waktu Dua Sisi — kerja di kiri, pendidikan & pelatihan di kanan, garis di tengah */
    14: function (B) {
      var w = B.w, nv = B.nv, kiri = B.kerja, kanan = B.pend.concat(B.lat);
      var item = function (x, sisi) { return '<div style="position:relative;margin-bottom:12px;' + (sisi === 'kiri' ? 'text-align:right;padding-right:22px' : 'padding-left:22px') + '"><i style="position:absolute;top:4px;' + (sisi === 'kiri' ? 'right:-6px' : 'left:-6px') + ';width:10px;height:10px;border-radius:50%;background:' + w + ';border:2px solid #fff;box-shadow:0 0 0 2px ' + w + '"></i><b style="font-size:12px">' + esc(x.j) + '</b>' + (x.t ? '<div style="font-size:10.5px;color:#6B7280">' + esc(x.t) + '</div>' : '') + (x.d ? '<div style="font-size:11px;line-height:1.45;margin-top:2px">' + esc(x.d) + '</div>' : '') + '</div>'; };
      var judul = function (t) { return '<div style="font:700 12px ' + PJS + ';letter-spacing:1.3px;text-transform:uppercase;color:' + nv + ';margin-bottom:10px">' + t + '</div>'; };
      return B.hal('<div style="padding:36px 40px"><div style="text-align:center;margin-bottom:20px">' + fotoCv(B.d, 'width:96px;height:96px;border-radius:50%;border:4px solid ' + w + ';display:inline-block') + nama(B, 'font:800 28px ' + PJS + ';color:' + nv + ';margin-top:8px') + profesi(B, 'font-size:12px;letter-spacing:3px;text-transform:uppercase;color:' + w) +
        '<div style="font-size:11px;color:#4B5563;margin-top:8px;display:flex;justify-content:center;flex-wrap:wrap;gap:6px 14px">' + kontakArr(B).map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div>' + tentang(B, 'max-width:560px;margin:12px auto 0;font-style:italic') + '</div>' +
        (kiri.length || kanan.length ? '<div style="display:grid;grid-template-columns:1fr 1fr;position:relative;margin-bottom:16px"><div style="position:absolute;left:50%;top:0;bottom:0;width:2px;background:' + w + '55;transform:translateX(-1px)"></div><div>' + (kiri.length ? judul('<span style="display:block;text-align:right;padding-right:22px">Pengalaman Kerja</span>') + kiri.map(function (x) { return item(x, 'kiri'); }).join('') : '') + '</div><div>' + (kanan.length ? judul('<span style="padding-left:22px">Pendidikan & Pelatihan</span>') + kanan.map(function (x) { return item(x, 'kanan'); }).join('') : '') + '</div></div>' : '') +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px">' + B.bag('Sertifikasi', B.daftar(B.srt)) + B.bag('Keterampilan', B.skill) + B.bag('Bahasa', B.bhs) + '</div>' + semua(B, [['Prestasi', B.lain('prestasi')], ['Referensi', B.lain('referensi')]]) + '</div>');
    },
    /* 16. Infografis — angka ringkas, batang keterampilan besar, lingkar bahasa */
    16: function (B) {
      var w = B.w, nv = B.nv, g = B.g;
      var angka = [[B.kerja.length, 'Pengalaman kerja'], [B.lat.length, 'Pelatihan'], [B.srt.length, 'Sertifikat'], [(g.bahasa || []).length, 'Bahasa']].filter(function (x) { return x[0]; });
      var tk = function (t) { return { Dasar: 40, Menengah: 60, Mahir: 80, 'Penutur asli': 100 }[t] || (Number(t) ? Number(t) * 20 : 50); };
      var skill = (g.keterampilan || []).map(function (x) { var p = tk(x.tingkat); return '<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:11.5px"><b>' + esc(x.nama) + '</b><span style="color:#6B7280">' + esc(x.tingkat || '') + '</span></div><div style="height:10px;background:#E5E7EB;border-radius:6px;margin-top:3px"><div style="height:10px;width:' + p + '%;background:linear-gradient(90deg,' + nv + ',' + w + ');border-radius:6px"></div></div></div>'; }).join('');
      var bhs = (g.bahasa || []).map(function (x) { var p = tk(x.tingkat); return '<div style="text-align:center;width:84px"><div style="width:64px;height:64px;border-radius:50%;margin:0 auto;background:conic-gradient(' + w + ' ' + p + '%, #E5E7EB 0);display:flex;align-items:center;justify-content:center"><div style="width:46px;height:46px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font:700 11px Inter">' + p + '%</div></div><div style="font-size:10.5px;margin-top:4px">' + esc(x.nama) + '</div></div>'; }).join('');
      return B.hal('<div style="padding:34px 40px"><div style="display:flex;gap:20px;align-items:center;background:' + nv + ';color:#fff;border-radius:18px;padding:20px 24px">' + fotoCv(B.d, 'width:92px;height:92px;border-radius:50%;border:3px solid ' + w) + '<div style="flex:1">' + nama(B, 'font:800 26px ' + PJS) + profesi(B, 'color:' + w + ';font-size:12px;letter-spacing:2.5px;text-transform:uppercase') + '<div style="font-size:10.8px;opacity:.88;margin-top:6px">' + kontakArr(B).join(' · ') + '</div></div></div>' +
        (angka.length ? '<div style="display:grid;grid-template-columns:repeat(' + angka.length + ',1fr);gap:12px;margin:16px 0">' + angka.map(function (x) { return '<div style="border:1.5px solid ' + w + '66;border-radius:14px;padding:10px;text-align:center"><div style="font:800 26px ' + PJS + ';color:' + nv + '">' + x[0] + '</div><div style="font-size:10.5px;color:#4B5563">' + x[1] + '</div></div>'; }).join('') + '</div>' : '<div style="height:16px"></div>') +
        (B.o.tentang_saya ? B.bag('Tentang Saya', tentang(B)) : '') + '<div style="display:grid;grid-template-columns:1.3fr 1fr;gap:24px"><div>' + semua(B, utama(B, true).slice(0, 3)) + '</div><div>' + B.bag('Keterampilan', skill) + (bhs ? B.bag('Bahasa', '<div style="display:flex;flex-wrap:wrap;gap:8px">' + bhs + '</div>') : '') + B.bag('Sertifikasi', B.daftar(B.srt)) + B.bag('Prestasi', B.lain('prestasi')) + '</div></div></div>');
    },
    /* 17. Minimal — banyak ruang kosong, tipografi tipis, label di kiri */
    17: function (B) {
      var w = B.w;
      var baris = function (t, isi) { return isi ? '<div style="display:grid;grid-template-columns:130px 1fr;gap:20px;padding:12px 0;border-top:1px solid #E5E7EB"><div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#6B7280;padding-top:2px">' + t + '</div><div>' + isi + '</div></div>' : ''; };
      return B.hal('<div style="padding:60px 64px;color:#111827">' + nama(B, 'font:300 36px/1.1 ' + PJS + ';letter-spacing:-.5px') + profesi(B, 'font-size:12px;letter-spacing:4px;text-transform:uppercase;color:#6B7280;margin-top:8px') +
        '<div style="width:40px;height:2px;background:' + w + ';margin:18px 0"></div><div style="font-size:11px;color:#4B5563;display:flex;flex-wrap:wrap;gap:6px 18px;margin-bottom:22px">' + kontakArr(B).map(function (k) { return '<span>' + k + '</span>'; }).join('') + '</div>' +
        baris('Profil', tentang(B)) + baris('Pengalaman', B.daftar(B.kerja).replace(/border-left:2px[^;"]*;?/g, '')) + baris('Pendidikan', B.daftar(B.pend)) + baris('Pelatihan', B.daftar(B.lat)) + baris('Sertifikasi', B.daftar(B.srt)) +
        baris('Keterampilan', (B.g.keterampilan || []).map(function (x) { return esc(x.nama); }).join(' · ') ? '<div style="font-size:11.5px">' + (B.g.keterampilan || []).map(function (x) { return esc(x.nama); }).join(' · ') + '</div>' : '') +
        baris('Bahasa', (B.g.bahasa || []).length ? '<div style="font-size:11.5px">' + (B.g.bahasa || []).map(function (x) { return esc(x.nama) + (x.tingkat ? ' (' + esc(x.tingkat) + ')' : ''); }).join(' · ') + '</div>' : '') + baris('Prestasi', B.lain('prestasi')) + '</div>');
    },
    /* 19. Portofolio — pelatihan & sertifikat ditampilkan sebagai kartu karya */
    19: function (B) {
      var w = B.w, nv = B.nv;
      var kartu = B.lat.map(function (x) { return [x, 'Pelatihan']; }).concat(B.srt.map(function (x) { return [x, 'Sertifikat']; }));
      return B.hal('<div style="display:grid;grid-template-columns:1fr 32%;min-height:297mm"><div style="padding:38px 34px"><div style="display:flex;gap:18px;align-items:center;margin-bottom:16px">' + fotoCv(B.d, 'width:96px;height:96px;border-radius:18px') + '<div>' + nama(B, 'font:800 28px ' + PJS + ';color:' + nv) + profesi(B, 'font-size:12px;letter-spacing:3px;text-transform:uppercase;color:' + w) + '</div></div>' +
        (B.o.tentang_saya ? tentang(B, 'margin-bottom:16px') : '') + (kartu.length ? B.bag('Portofolio Pelatihan & Sertifikasi', '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + kartu.map(function (k) { var x = k[0]; return '<div style="border:1px solid #E5E7EB;border-top:4px solid ' + (k[1] === 'Sertifikat' ? w : nv) + ';border-radius:10px;padding:10px 12px"><div style="font-size:9.5px;letter-spacing:1.2px;text-transform:uppercase;color:#6B7280">' + k[1] + (x.t ? ' · ' + esc(x.t) : '') + '</div><b style="font-size:12px;display:block;margin-top:2px">' + esc(x.j) + '</b>' + (x.d ? '<div style="font-size:10.5px;color:#4B5563;margin-top:3px">' + esc(x.d) + '</div>' : '') + '</div>'; }).join('') + '</div>') : '') +
        B.bag('Pengalaman Kerja', B.daftar(B.kerja, true)) + B.bag('Pendidikan', B.daftar(B.pend)) + '</div>' +
        '<div style="background:' + w + '1A;padding:38px 22px">' + B.bag('Kontak', kontakArr(B).map(function (k) { return '<div style="font-size:10.8px;margin-bottom:5px;word-break:break-all">' + k + '</div>'; }).join('')) + semua(B, samping(B)) + B.bag('Data Diri', pribadi(B).map(function (x) { return '<div style="font-size:10.8px;margin-bottom:4px">' + esc(x) + '</div>'; }).join('')) + '</div></div>');
    }
  };
})();
TEMPLATE_CV.forEach(function (t) { if (CV_EKSTRA[t.id]) t.ada = true; });
