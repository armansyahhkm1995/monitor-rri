// Katalog status tampilan: satu sumber untuk halaman Katalog Status UI, ErrorState, dan serah terima ke backend.
import type { NoticeLevel } from './notice'

export interface ToastSpec {
  id: string
  modul: 'Notifikasi WhatsApp' | 'Manajemen Pengguna' | 'Riwayat' | 'Studio' | 'Sistem'
  level: NoticeLevel
  title: string
  message: string
  condition: string
}

export const TOAST_CATALOG: ToastSpec[] = [
  { id: 'T-WA-01', modul: 'Notifikasi WhatsApp', level: 'success', title: 'Penerima ditambahkan', message: 'Teknisi Pemancar akan menerima semua jenis gangguan. Atur jenisnya bila perlu.', condition: 'Penerima baru lolos validasi nomor, tidak ganda, dan belum melewati batas 10 penerima.' },
  { id: 'T-WA-02', modul: 'Notifikasi WhatsApp', level: 'success', title: 'Penerima dihapus', message: 'Teknisi Pemancar tidak akan menerima notifikasi lagi.', condition: 'Admin mengonfirmasi hapus penerima.' },
  { id: 'T-WA-03', modul: 'Notifikasi WhatsApp', level: 'success', title: 'Pesan tes terkirim', message: 'Pesan contoh dikirim ke Teknisi Pemancar.', condition: 'Nomor pengirim tersambung dan pengiriman pesan tes diterima server.' },
  { id: 'T-WA-04', modul: 'Notifikasi WhatsApp', level: 'success', title: 'Nomor pengirim tersambung', message: 'Notifikasi gangguan dan laporan pagi kembali dikirim.', condition: 'Sambungkan ulang berhasil.' },
  { id: 'T-WA-05', modul: 'Notifikasi WhatsApp', level: 'warning', title: 'Nomor pengirim dilepas', message: 'Gangguan dan laporan pagi berhenti terkirim sampai nomor disambungkan lagi.', condition: 'Admin mengonfirmasi Lepas nomor.' },
  { id: 'T-WA-07', modul: 'Notifikasi WhatsApp', level: 'error', title: 'Pengaturan tidak tersimpan', message: 'Perubahan hanya berlaku sampai halaman dimuat ulang.', condition: 'Penyimpanan peramban penuh atau diblokir (di versi backend: permintaan simpan gagal).' },
  { id: 'T-WA-08', modul: 'Notifikasi WhatsApp', level: 'error', title: 'Pesan tes gagal', message: 'Nomor pengirim terputus. Sambungkan ulang lalu coba lagi.', condition: 'Pengiriman pesan tes ditolak karena nomor pengirim terputus atau server WhatsApp tidak menjawab.' },
  { id: 'T-US-01', modul: 'Manajemen Pengguna', level: 'success', title: 'Pengguna ditambahkan', message: 'Dewi Lestari sekarang bisa masuk ke aplikasi.', condition: 'Akun baru lolos validasi email, NIP, dan kata sandi.' },
  { id: 'T-US-02', modul: 'Manajemen Pengguna', level: 'success', title: 'Perubahan disimpan', message: 'Data dan izin akses Dewi Lestari diperbarui.', condition: 'Simpan Perubahan berhasil.' },
  { id: 'T-US-03', modul: 'Manajemen Pengguna', level: 'success', title: 'Pengguna dihapus', message: 'Dewi Lestari tidak bisa masuk lagi.', condition: 'Admin mengonfirmasi hapus pengguna.' },
  { id: 'T-US-04', modul: 'Manajemen Pengguna', level: 'warning', title: 'Akun dinonaktifkan', message: 'Dewi Lestari tidak bisa masuk sampai diaktifkan kembali.', condition: 'Saklar Status Akun dimatikan.' },
  { id: 'T-US-05', modul: 'Manajemen Pengguna', level: 'error', title: 'Tindakan ditolak', message: 'Harus ada minimal satu admin aktif.', condition: 'Menurunkan, menonaktifkan, atau menghapus akun sendiri atau admin aktif terakhir.' },
  { id: 'T-RW-01', modul: 'Riwayat', level: 'success', title: 'Berkas CSV diunduh', message: 'riwayat-status-studio.csv memuat 24 baris.', condition: 'Pengguna dengan izin Unduh CSV menekan tombol saat ada baris yang cocok.' },
  { id: 'T-ST-01', modul: 'Studio', level: 'error', title: 'Siaran tidak dapat diputar', message: 'Periksa koneksi internet Anda lalu coba lagi.', condition: 'Pemutar gagal membuka aliran siaran, misalnya jaringan terputus atau server siaran tidak menjawab.' },
  { id: 'T-SY-00', modul: 'Sistem', level: 'info', title: 'Koneksi pulih', message: 'Data kembali diperbarui dari aplikasi PoCo Monitor.', condition: 'Status koneksi berubah menjadi tersambung setelah sempat usang. Tidak tampil pada sambungan pertama.' },
  { id: 'T-SY-01', modul: 'Sistem', level: 'error', title: 'Kritis', message: 'Pro 2: terputus, tidak ada suara selama 12 dtk padahal sebelumnya bersuara', condition: 'Alarm kritis baru muncul (studio terputus, alarm Power Core gagal). Tampil di kanan atas, menetap sampai ditutup. Alarm yang masih berlangsung tidak diulang.' },
  { id: 'T-SY-02', modul: 'Sistem', level: 'warning', title: 'Peringatan', message: 'Suhu modul MADI port 1 mendekati batas 60 °C', condition: 'Alarm peringatan baru muncul. Tampil di kanan atas dan menutup sendiri setelah 12 detik.' },
]

export type ErrorCode = 401 | 403 | 404 | 500 | 'offline'

export interface ErrorSpec {
  code: ErrorCode
  httpLabel: string
  title: string
  description: string
  actionLabel: string
  condition: string
}

export const ERROR_CATALOG: ErrorSpec[] = [
  { code: 401, httpLabel: 'HTTP 401', title: 'Sesi berakhir', description: 'Sesi Anda telah berakhir atau tidak valid. Masuk kembali untuk melanjutkan.', actionLabel: 'Masuk kembali', condition: 'Token kedaluwarsa, akun dinonaktifkan saat sesi berjalan, atau permintaan tanpa login.' },
  { code: 403, httpLabel: 'HTTP 403', title: 'Akses terbatas', description: 'Akun Anda belum diberi izin untuk halaman ini. Hubungi Admin untuk meminta izin.', actionLabel: 'Kembali ke halaman awal', condition: 'Pengguna biasa membuka halaman Admin, atau tidak punya izin Lihat pada halaman mana pun.' },
  { code: 404, httpLabel: 'HTTP 404', title: 'Halaman tidak ditemukan', description: 'Halaman yang Anda tuju tidak ada atau sudah dipindahkan.', actionLabel: 'Kembali ke halaman awal', condition: 'Rute tidak terdaftar atau data yang diminta tidak ditemukan di server.' },
  { code: 500, httpLabel: 'HTTP 500', title: 'Terjadi kesalahan pada aplikasi', description: 'Tampilan ini gagal dimuat. Data tidak berubah. Muat ulang halaman atau hubungi tim teknis bila berulang.', actionLabel: 'Muat ulang halaman', condition: 'Galat tak tertangani saat menggambar halaman (ErrorBoundary) atau server membalas 5xx.' },
  { code: 'offline', httpLabel: 'Tanpa koneksi', title: 'Tidak ada koneksi internet', description: 'Perangkat Anda sedang offline. Periksa jaringan lalu coba lagi.', actionLabel: 'Coba lagi', condition: 'Peramban melaporkan offline atau semua permintaan data gagal berturut-turut.' },
]

export interface EmptySpec {
  id: string
  halaman: string
  title: string
  description: string
  actionLabel?: string
  condition: string
}

export const EMPTY_CATALOG: EmptySpec[] = [
  { id: 'E-ST-01', halaman: 'Studio', title: 'Belum ada ruangan yang dibaca', description: 'Aplikasi PoCo Monitor belum mengirim daftar ruangan.', condition: 'Respons /api/studio berhasil tetapi daftar ruangan kosong.' },
  { id: 'E-KS-01', halaman: 'Kesehatan Perangkat', title: 'Belum ada data perangkat', description: 'Data Power Core belum diterima. Tabel terisi setelah pengambilan data pertama berhasil.', condition: 'Respons /api/perangkat belum ada atau tabel kartu, clock, port, atau jaringan kosong.' },
  { id: 'E-RW-01', halaman: 'Riwayat', title: 'Belum ada perubahan status', description: 'Perubahan status studio akan tercatat di sini begitu terjadi.', condition: 'Tidak ada peristiwa status sejak sesi dimulai.' },
  { id: 'E-RW-02', halaman: 'Riwayat', title: 'Studio tidak ditemukan', description: 'Tidak ada baris yang cocok dengan pencarian. Ubah atau kosongkan kolom pencarian.', actionLabel: 'Kosongkan pencarian', condition: 'Pencarian nama studio tidak cocok dengan baris mana pun.' },
  { id: 'E-US-01', halaman: 'Manajemen Pengguna', title: 'Tidak ada pengguna yang cocok', description: 'Ubah kata kunci atau filter peran dan status.', actionLabel: 'Hapus filter', condition: 'Kombinasi pencarian, peran, dan status tidak cocok dengan akun mana pun.' },
  { id: 'E-WA-01', halaman: 'Notifikasi WhatsApp', title: 'Belum ada penerima', description: 'Tambahkan nomor atau grup agar gangguan bisa dikirim.', condition: 'Daftar penerima kosong.' },
  { id: 'E-WA-02', halaman: 'Notifikasi WhatsApp', title: 'Belum ada pesan terkirim', description: 'Kirim pesan tes untuk memastikan penerima menerima notifikasi.', actionLabel: 'Kirim pesan tes', condition: 'Riwayat pengiriman kosong.' },
  { id: 'E-AK-01', halaman: 'Semua halaman', title: 'Belum ada akses halaman', description: 'Akun ini belum punya izin ke halaman mana pun. Hubungi Admin.', condition: 'Pengguna biasa tanpa satu pun izin Lihat.' },
]
