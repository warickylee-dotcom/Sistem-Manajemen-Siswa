/* =====================================================================
   v1.4.3 — Kosongkan semua data (mulai dari nol), hanya Super Admin.
   Cadangan Google Sheet dibuat otomatis lebih dulu. Pengaturan & tampilan selalu dipertahankan.
   ===================================================================== */
if (typeof dataV13 === 'function') {
  var dataV13Asli143 = dataV13;
  dataV13 = function (d, sa, v) {
    var h = dataV13Asli143(d, sa, v);
    if (!Sesi.boot || Sesi.boot.me.role !== 'SA') return h;
    return h + '<h4 class="mt24 mb8 teks-merah">Zona berbahaya</h4><div class="kartu tipis" style="box-shadow:none;border:1.5px solid #FCA5A5;background:rgba(254,226,226,.35)"><h4>' + ik('trash-2', 's16') + ' Kosongkan semua data (mulai dari nol)</h4>' +
      '<p class="redup kecil mt8">Menghapus semua data siswa, program, absensi, sertifikat, tagihan, penempatan, hasil psikotes, dokumen terbit, notifikasi, dan log — di aplikasi dan di Google Sheet — sehingga aplikasi kembali seperti baru. Pengaturan & tampilan tetap. Cadangan dibuat otomatis lebih dulu.</p>' +
      '<button class="btn btn-bahaya kecil mt8" data-data="v143-kosong">' + ik('trash-2', 's16') + ' Kosongkan data…</button></div>';
  };
}
if (typeof aksiTabData === 'function') {
  var aksiTabDataAsli143 = aksiTabData;
  aksiTabData = function (b, ctx) { if (b.getAttribute('data-data') === 'v143-kosong') return kosongkanData(b, ctx); return aksiTabDataAsli143(b, ctx); };
}
function kosongkanData(btn, ctx) {
  sibuk(btn, function () {
    return Q('data.ringkasan', {}, { ttl: 0, paksa: true }).then(function (r) {
      var fAng = function (n) { return '<b>' + fAngka(n || 0) + '</b>'; };
      var m = Modal.buka({ judul: 'Kosongkan semua data', lebar: 'lebar', isi: '<div data-tanpa-kapital>' +
        '<div class="pita-peringatan">' + ik('triangle-alert', 's16') + '<span>Data yang dikosongkan <b>hilang dari aplikasi dan Google Sheet</b>. Sebelum menghapus, aplikasi membuat <b>cadangan</b> (salinan Google Sheet di folder Backup) yang bisa dipakai lewat <b>Pulihkan dari backup</b>.</span></div>' +
        '<h4 class="mt16 mb8">Yang dihapus</h4><ul class="kecil" style="margin:0;padding-left:18px;line-height:1.7">' +
          '<li>' + esc(r.label.data) + ' — ' + fAng(r.data) + ' baris</li><li>' + esc(r.label.log) + ' — ' + fAng(r.log) + ' baris</li><li>' + esc(r.label.akun) + ' — ' + fAng(r.akun) + ' akun</li>' +
          '<li>Nomor urut dokumen (sertifikat, invoice, kwitansi, surat) mulai lagi dari 1</li></ul>' +
        '<h4 class="mt16 mb8">Pilih yang dipertahankan</h4>' +
        '<label class="cek"><input type="checkbox" id="ks-staf" checked><span>Akun staf (selain Super Admin) — ' + fAng(r.staf) + ' akun</span></label>' +
        '<label class="cek mt8" style="align-items:flex-start"><input type="checkbox" id="ks-master" checked style="flex:none;margin-top:1px"><span>' + esc(r.label.master) + ' — ' + fAng(r.master) + ' baris</span></label>' +
        '<p class="redup kecil mt8">Selalu dipertahankan: pengaturan & tampilan, peran & hak akses, template pesan, panduan, penyedia AI, dan ' + r.sa + ' akun Super Admin. Berkas di Google Drive (foto & dokumen unggahan) tidak dihapus.</p>' +
        '<div class="grid g2 mt16" style="gap:12px"><div class="isian"><label>Frasa konfirmasi</label><input class="inp" id="ks-frasa" autocomplete="off" spellcheck="false" placeholder="' + esc(r.frasa) + '"><small class="redup kecil">Ketik persis: <b>' + esc(r.frasa) + '</b></small></div>' +
        '<div class="isian"><label>Kata sandi Anda</label><input class="inp" id="ks-sandi" type="password" autocomplete="current-password"></div></div></div>',
        kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-bahaya" id="ks-ok" disabled>' + ik('trash-2', 's16') + ' Kosongkan data</button>' });
      var frasa = $('#ks-frasa', m.el), sandi = $('#ks-sandi', m.el), ok = $('#ks-ok', m.el);
      var cek = function () { ok.disabled = frasa.value.trim().toUpperCase() !== r.frasa || !sandi.value; };
      frasa.oninput = sandi.oninput = cek;
      ok.onclick = function () {
        sibuk(ok, function () {
          return T('data.kosongkan', { frasa: frasa.value, sandi: sandi.value, simpan_staf: $('#ks-staf', m.el).checked, simpan_master: $('#ks-master', m.el).checked }, { batasMs: 330000 }).then(function (h) {
            m.tutup();
            try { Data.hapusSemua(); sessionStorage.clear(); } catch (e) { }
            Modal.buka({ judul: 'Data sudah dikosongkan', isi: '<div class="pita-sukses">' + ik('circle-check', 's16') + '<span>' + fAngka(h.total) + ' baris dihapus. Aplikasi kini kosong seperti baru, dengan pengaturan yang sama.</span></div>' +
              '<p class="kecil mt16">Cadangan sebelum dikosongkan: <b>' + esc(h.cadangan.nama) + '</b><br><a href="' + esc(h.cadangan.url) + '" target="_blank" rel="noopener">Buka cadangan di Google Sheet ↗</a></p>',
              kaki: '<button class="btn btn-emas" id="ks-muat">' + ik('rotate-ccw', 's16') + ' Muat ulang aplikasi</button>' }).el.querySelector('#ks-muat').onclick = function () { location.hash = '#/dashboard'; location.reload(); };
          }, function (er) { tampilGalat(er); if (er && er.fields && er.fields.sandi) sandi.focus(); });
        });
      };
      frasa.focus();
    }, tampilGalat);
  });
}
