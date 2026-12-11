# Monitoring Studio RRI — tampilan untuk PoCo Monitor

Tampilan web (React + Tailwind, gaya Aintelligence dan Edit Tool) yang membaca **data nyata** dari aplikasi PoCo Monitor buatan Aldi (Lawo Power Core + VisTool). Branch `feat/data-lawo`. Prototype simulasi sebelumnya tetap ada di `main`.

## Sumber data

| API (aplikasi PoCo Monitor) | Dipakai untuk |
|---|---|
| `GET /api/studio` (tiap 1 detik) | Status dan level tiap ruangan: Dashboard, Mode Wall, Detail |
| `GET /api/data` (tiap 3 detik) | Kesehatan perangkat PoCo: port MADI, suhu, NVRAM, SD card, jaringan |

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

- **Data contoh** (`src/mock/rekaman.json`) adalah data **buatan** dengan bentuk yang sama dengan rekaman paket mock Aldi, diputar ulang di browser dengan logika yang sama dengan `mock.py`. Tidak berisi data asli perangkat RRI (rekaman asli bersifat internal, jangan dimasukkan ke repo publik). Di mode demo header menampilkan label "Data contoh". Skenario gangguan (`hening`, `buta`, `offline`, `gangguan`) hanya ada di mock Aldi asli (`python mock.py 8090`).
- **Pemasangan:** server PoCo Monitor hanya melayani satu file HTML, jadi hasil build digabung (JS, CSS, gambar) ke `dist/index.html`. Gunakan hasil `npm run build:live`, lalu salin file itu menggantikan `poco-monitor/web/index.html`. Halaman `/vistool` milik Aldi tetap berjalan.

## Halaman

Dua tab di atas: **Studio** (kartu besar tiap ruangan, diurutkan dari yang paling butuh perhatian; ringkasan jumlah Aktif, Siaga, Perlu perhatian, Tidak terhubung di bawah tab; tombol Layar penuh untuk layar dinding, Esc untuk keluar) dan **Kesehatan Perangkat**. Peringatan MADI, suhu, NVRAM dan SD card tampil sebagai toast (batas tetap di kode: 60 °C dan 10%, perlu dikonfirmasi teknisi RRI).

## Aturan domain

- Empat status studio, sama dengan build pertama: **Aktif**, **Siaga**, **Perlu perhatian**, **Tidak terhubung**; selalu ikon + teks + warna.
  - API Aldi mengirim tiga status mentah (`aktif`, `tidak aktif`, `tidak diketahui`). Pemetaannya: `aktif` = Aktif; `tidak diketahui` = Tidak terhubung; `tidak aktif` = Siaga, kecuali studio yang **pernah aktif sejak halaman dibuka** dan kini tanpa audio **10 detik atau lebih**, itu Perlu perhatian (toast kritis). Hening yang lebih singkat dari 10 detik masih dianggap Aktif.
  - Catatan: "pernah aktif" hanya diingat browser sejak halaman dibuka, karena API belum punya riwayat. Studio yang selesai siaran secara wajar juga akan menjadi Perlu perhatian sampai halaman dimuat ulang, sebelum ada jadwal siaran. Durasi 10 detik adalah dugaan awal (`DEFAULT_SILENCE_SECONDS`), perlu disepakati dengan teknisi RRI.
- "Aktif" berarti ada audio di atas ambang (termasuk siaran otomatis), bukan berarti ada orang di studio.
- Level dB adalah **perkiraan** dari tinggi batang meter di VisTool, bukan nilai resmi.
- Bila aplikasi PoCo Monitor tidak menjawab, data tetap tampil tetapi diberi tanda "Data usang" dan banner merah.
- Level yang tidak terbaca (Tidak terhubung) tidak pernah ditampilkan sebagai Siaga atau hening.

## Belum ada (menunggu data atau keputusan)

Riwayat status studio (API belum menyediakan), alarm di sisi server (alarm sekarang dihitung di browser), login, riwayat routing sumber ke saluran Pro 1/2/4, dan jalur pancar (halaman TRANSMITTER VisTool).
