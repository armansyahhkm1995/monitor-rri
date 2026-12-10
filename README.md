# Monitoring Studio RRI — Prototype

Prototype UI (proof of concept) untuk aplikasi pemantauan studio siaran RRI Jakarta. **Tanpa backend**: semua data dihasilkan oleh mesin simulasi di browser. Gaya visual mengikuti Aintelligence dan Edit Tool.

Cakupan: role **Admin** saja, seluruh fase (MVP, Fase 2, Fase 3). Role lain menyusul.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # tes logika (status, peringatan, dengar, pengguna, simulasi)
npm run build
```

## Akun demo

Akun demo ada pada data awal di `src/data/mockData.ts` (admin: `admin123@rri.co.id`, kata sandi `admin123`). Hanya untuk prototype.

## Halaman

| Grup | Halaman |
|---|---|
| Monitoring | Dashboard, Detail Studio, Mode Wall (layar penuh, Esc untuk keluar), Peringatan, Riwayat, Kesehatan Sistem |
| Admin | Pengguna & Role, Studio, Ambang Peringatan, Koneksi & Audit Log, Simulasi Kondisi |

**Simulasi Kondisi** (khusus prototype) memicu skenario per studio: Normal, Hening, Ember+ putus, Stream gagal; serta mematikan server Monitor atau Dante.

## Aturan domain yang diterapkan

- Status studio: Tidak terhubung, Siaga, Aktif, Perlu perhatian; selalu ikon + teks + warna.
- Saat Ember+ putus, studio **tidak pernah** tampil "Hening" (data tidak diketahui, bukan hening).
- "Hening" hanya memicu peringatan bila ada channel aktif dan melewati durasi ambang.
- Dashboard hanya-baca. "Dengar" bersifat simulasi (tanpa suara), satu studio sekali, berhenti saat pindah halaman.
- Status Dante tidak memengaruhi status studio.

## Asumsi yang belum divalidasi

Semua angka, alamat, path Ember+, nama studio dan ambang awal adalah placeholder. Celah G-01..G-09 ada di `../docs/03-requirement-discovery.md`; yang terpenting: cara mendapatkan level audio dari Power Core, port/akses Ember+, spesifikasi server, dan ambang hening nyata menurut operator.

State disimpan di `localStorage` (kunci `monitor.*`).
