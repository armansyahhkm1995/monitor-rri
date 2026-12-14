# Monitoring Studio RRI — tampilan untuk PoCo Monitor

Tampilan web (React + Tailwind, gaya Aintelligence dan Edit Tool) yang membaca **data nyata** dari aplikasi PoCo Monitor buatan Aldi (Lawo Power Core + VisTool). Branch `feat/data-lawo`. Prototype simulasi sebelumnya tetap ada di `main`.

## Sumber data

| API (aplikasi PoCo Monitor) | Dipakai untuk |
|---|---|
| `GET /api/studio` (tiap 1 detik) | Status dan level tiap studio |
| `GET /api/data` (tiap 3 detik) | Kesehatan perangkat PoCo: port MADI, suhu, NVRAM, SD card, jaringan |
| `GET /api/pantauan` (kontrak yang diharapkan tampilan) | Meter bus studio dan jalur transmisi (dB, LUFS), rute sumber ke tujuan, alarm Power Core |
| `GET /api/perangkat` (kontrak yang diharapkan tampilan) | Tegangan, suhu, kipas, kartu I/O, clock, port jaringan |

Dua API terakhir **belum ada di API Aldi**; sumbernya adalah halaman PANTAUAN VisTool dan web Power Core yang dibaca oleh backend terpisah. Bila gagal (404), tampilan menampilkan "belum tersedia dari sumber data ini" dan tidak menganggapnya gangguan. Bentuk JSON-nya ada di `src/lib/pantauan.ts` dan `src/lib/perangkat.ts` (dengan tes), dan data contohnya di `src/mock/pantauan.ts`.

Kontrak `/api/studio`: `{ reason, threshold, now, studios: [{ name, status, since, level }] }`. Status: `aktif`, `tidak aktif`, `tidak diketahui`. Waktu dalam detik (epoch). Status yang tidak dikenal dianggap "tidak diketahui".

**Kiri dan kanan.** Bila item studio menyertakan `left` dan `right` (dB atau null), keduanya ditampilkan terpisah. Bila tidak, keduanya memakai `level` gabungan. Kode Aldi (`studio.py`) sudah membaca dua batang per studio tetapi menggabungkannya dengan `max`.

Jumlah ruangan mengikuti apa yang dikirim API. Tidak ada daftar studio di sisi tampilan.

## Menjalankan

```bash
npm install
npm run dev          # mode demo: memutar ulang data contoh, tanpa server
npm run build        # satu file dist/index.html, mode demo (cocok untuk hosting statis)
npm run dev:live     # data langsung dari API, diteruskan ke http://127.0.0.1:8090 (VITE_PROXY untuk alamat lain)
npm run build:live   # satu file dist/index.html, data langsung: untuk dipasang di PoCo Monitor
npm test             # tes adapter data, pemutar data contoh, dan utilitas
```

- **Skenario demo.** Tambahkan `?skenario=` pada alamat untuk melihat keadaan lain: `alarm` (PSU 2 gagal), `hening` (Pro 2 diam sesudah 20 detik, jadi Terputus sekitar 10 detik kemudian), `putus` (kiriman berhenti sesudah 20 detik: "menyambung ulang", lalu "data usang"), `buta` (VisTool tidak terbaca: Tidak terbaca), `malam` (semua studio Belum ada suara).
- **Data contoh** (`src/mock/rekaman.json`, `src/mock/pantauan.ts`) adalah data **buatan** dengan bentuk yang sama dengan rekaman paket mock Aldi, diputar ulang di browser dengan logika yang sama dengan `mock.py`. Tidak berisi data asli perangkat RRI (rekaman asli bersifat internal, jangan dimasukkan ke repo publik). Nama jalur, rute, dan alamat sengaja dibuat umum (alamat memakai rentang dokumentasi 192.0.2.x), bukan salinan konfigurasi RRI. Di mode demo header menampilkan label "Data contoh". Skenario gangguan API Aldi (`hening`, `buta`, `offline`, `gangguan`) ada di mock Aldi asli (`python mock.py 8090`).
- **Pemasangan:** server PoCo Monitor hanya melayani satu file HTML, jadi hasil build digabung (JS, CSS, gambar) ke `dist/index.html`. Gunakan hasil `npm run build:live`, lalu salin file itu menggantikan `poco-monitor/web/index.html`. Halaman `/vistool` milik Aldi tetap berjalan.

## Halaman

Menu ada di sidebar kiri (laci di ponsel), seperti Aintelligence dan Edit Tool, dalam dua kategori: **MONITORING** (empat halaman di bawah) dan **ADMIN** (Manajemen Pengguna dan Notifikasi WhatsApp, khusus admin, lihat bagian Manajemen pengguna):

- **Studio**: ringkasan "Siaran aman / Perlu diperhatikan / Ada masalah / Data usang" yang menggabungkan studio, alarm Power Core, dan perangkat; jumlah Aktif, Belum ada suara, Terputus, Tidak terbaca (tiap status punya keterangan singkat); kartu besar tiap studio (urutan paling butuh perhatian dulu) dengan loudness bus PGM 1 dan Aux 3; tombol Layar penuh untuk layar dinding (Esc untuk keluar, menampilkan juga ringkasan jalur transmisi).
- **Jalur Transmisi**: kartu "PPM TX (17 meter)" berisi meter L/R tiap jalur ke pemancar, DAB+, dan satelit; jalur hening dibuat redup. Di bawahnya rute sumber ke tujuan dibagi per router (Router: Pro 1, Pro 2, Pro 3, Pro 4, Lainnya) dengan pencarian, sumber yang tidak dikenali ditandai, dan ditutup kartu Alarm Power Core. Hanya untuk dilihat, tidak ada tombol yang mengubah rute.
- **Kesehatan Perangkat**: alarm Power Core di atas, lalu ringkasan, tegangan/suhu/kipas, kartu I/O, sinkronisasi, port jaringan, port MADI, dan grafik suhu.
- **Riwayat**: perubahan status studio dengan empat status yang sama seperti halaman Studio, bisa dicari dan diunduh CSV. Di mode langsung dicatat sejak halaman dibuka.

Peringatan MADI, suhu, NVRAM dan SD card tampil sebagai toast (batas tetap di kode: 60 °C dan 10%, perlu dikonfirmasi teknisi RRI).

## Login

Halaman login bergaya Aintelligence dan Edit Tool, dengan tombol Keluar di bawah sidebar. Ini **hanya tampilan**: akun demo ada di `src/lib/auth.ts` dan sesi disimpan di browser, jadi bukan pengamanan. Data baru diambil setelah masuk. Login sungguhan menunggu backend.

## Manajemen pengguna

Tab **Pengguna** (hanya admin) untuk menambah, mengubah, menonaktifkan, dan menghapus akun, dengan pencarian, filter peran dan status, serta paginasi seperti Aintelligence dan Edit Tool.

- Dua peran: **Administrator** (semua izin, tidak bisa dikurangi) dan **Pengguna biasa** (izin dicentang admin).
- 15 izin per tab dan blok. Tab hanya tampil bila izin "Lihat tab"-nya aktif; izin blok tanpa izin lihat tab dibuang. Pengguna baru mulai dengan semua izin.
  - Studio: lihat tab, ringkasan status, kartu studio, loudness.
  - Jalur Transmisi: lihat tab, PPM TX, rute sumber ke tujuan, Alarm Power Core.
  - Kesehatan Perangkat: lihat tab, ringkasan dan alarm, MADI dan grafik suhu, tegangan/suhu/kipas/kartu I/O, jaringan dan sinkronisasi (alamat IP).
  - Riwayat: lihat tab, unduh CSV.
- Tombol Layar penuh tidak memakai izin; semua pengguna bisa memakainya.
- Banner ringkasan dan toast alarm hanya menghitung area yang boleh dilihat pengguna itu.
- Pengaman: tidak bisa menghapus, menonaktifkan, atau menurunkan peran akun sendiri, dan harus selalu ada minimal satu admin aktif.
- Akun demo: admin (semua izin) dan satu pengguna biasa (Studio dan Riwayat). Data akun disimpan di browser (`monitor.accounts`) dengan kata sandi terbuka, jadi izin ini **hanya mengatur tampilan, bukan pengamanan**. Dengan backend, aturan yang sama harus dicek di server.

## Aturan domain

- Empat status studio: **Aktif** (ada suara), **Belum ada suara** (terbaca normal, belum ada suara), **Terputus** (tadinya bersuara, kini hening) dan **Tidak terbaca** (level audio tidak bisa dibaca); selalu ikon + teks + warna. Nama di kode tetap `aktif`, `siaga`, `perlu_perhatian`, `tidak_terhubung`.
  - API Aldi mengirim tiga status mentah (`aktif`, `tidak aktif`, `tidak diketahui`). Pemetaannya: `aktif` = Aktif; `tidak diketahui` = Tidak terbaca; `tidak aktif` = Belum ada suara, kecuali studio yang **pernah aktif sejak halaman dibuka** dan kini tanpa audio **10 detik atau lebih**, itu Terputus (toast kritis). Hening yang lebih singkat dari 10 detik masih dianggap Aktif.
  - Catatan: "pernah aktif" hanya diingat browser sejak halaman dibuka, karena API belum punya riwayat. Studio yang selesai siaran secara wajar juga akan menjadi Terputus sampai halaman dimuat ulang, sebelum ada jadwal siaran. Durasi 10 detik adalah dugaan awal (`DEFAULT_SILENCE_SECONDS`), perlu disepakati dengan teknisi RRI.
- "Aktif" berarti ada audio di atas ambang (termasuk siaran otomatis), bukan berarti ada orang di studio.
- Level dB adalah **perkiraan** dari tinggi batang meter di VisTool, bukan nilai resmi.
- Gangguan koneksi dibedakan: kurang dari 10 detik = "Menyambung ulang" (banner kuning, status tidak berubah); 10 detik atau lebih = "Data usang" (banner merah, angka diredupkan). Header menampilkan umur data.
- Alarm Power Core yang gagal menjadi toast kritis dan membuat ringkasan "Ada masalah"; alarm yang "tidak pasti" hanya membuat "Perlu diperhatikan".
- Jalur transmisi yang hening **tidak** dianggap masalah otomatis (sebagian memang tidak dipakai); hanya ditampilkan.
- Hanya tiga ruangan yang studio (Pro 1, Pro 2, Pro 4). Jalur seperti Pro 3 atau Studio DAB adalah jalur transmisi, bukan studio.
- Level yang tidak terbaca (Tidak terbaca) tidak pernah ditampilkan sebagai Belum ada suara atau hening.

## Belum ada (menunggu data atau keputusan)

Jadwal siaran per studio (supaya hening di luar jam siaran tidak menjadi Terputus), riwayat jangka panjang dari server (sekarang hanya sejak halaman dibuka di mode langsung), alarm di sisi server (sekarang dihitung di browser), login sungguhan, perbandingan level sepanjang rantai studio ke pemancar, korelasi fase, dan status ON AIR gabungan suara dan rute.

## Kredit gambar

Foto latar halaman login: "People working at a video production control desk" oleh AMONWAT DUMKRUT di Unsplash, dipakai di bawah Unsplash License (`src/assets/login-hero.jpg`).
