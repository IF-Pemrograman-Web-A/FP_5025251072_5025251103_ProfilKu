# Testing

## Pengujian manual

Pengujian dilakukan dengan mencoba langsung setiap fitur di browser (Chrome, macOS), di localhost (XAMPP) dan di hasil deploy https://profilku.infinityfree.io. Akun uji: `nadia` / `rahasia123`.

| ID | Use case | Skenario | Langkah | Hasil yang diharapkan | Status |
| --- | --- | --- | --- | --- | --- |
| TC-01 | UC-01 | Daftar dengan data valid | Buka Masuk → Daftar, isi nama tampilan, username baru, password → kirim | Akun dibuat, langsung masuk ke Editor | |
| TC-02 | UC-01 | Daftar dengan username yang sudah dipakai | Daftar dengan username `nadia` | Muncul error di kolom username (409), akun tidak dibuat | |
| TC-03 | UC-01 | Daftar dengan isian kosong | Kirim form tanpa mengisi | Muncul error di kolom yang kosong (422) | |
| TC-04 | UC-02 | Masuk dengan data benar | Isi `nadia` / `rahasia123` → Masuk | Masuk ke Editor, navbar menampilkan tombol Keluar | |
| TC-05 | UC-02 | Masuk dengan password salah | Isi password salah → Masuk | Muncul pesan gagal (401), tetap di halaman Masuk | |
| TC-06 | UC-02 | Keluar | Klik Keluar, lalu buka `/editor` | Diarahkan ke halaman Masuk | |
| TC-07 | UC-03 | Melihat daftar profil | Buka `/jelajahi` | Kartu profil pengguna tampil | |
| TC-08 | UC-03 | Mencari profil | Ketik nama atau peran di kotak cari | Hanya profil yang cocok yang tampil | |
| TC-09 | UC-03 | Mengubah urutan | Pilih urutan lain | Urutan kartu berubah | |
| TC-10 | UC-03 | Pencarian tanpa hasil | Cari kata yang tidak ada | Muncul pesan bahwa profil tidak ditemukan | |
| TC-11 | UC-04 | Membuka profil publik | Buka `/u/nadia` tanpa login | Foto, nama, peran, bio, dan blok Publik tampil sesuai urutan dan tema | |
| TC-12 | UC-04 | Blok Draft tidak tampil | Ubah satu blok jadi Draft di Editor, lalu buka `/u/nadia` | Blok Draft tidak muncul di halaman publik | |
| TC-13 | UC-04 | Username tidak ada | Buka `/u/tidakada` | Muncul halaman 404 | |
| TC-14 | UC-04 | Kunjungan tercatat | Buka `/u/nadia`, lalu cek statistik di Editor | Jumlah kunjungan bertambah | |
| TC-15 | UC-05 | Membagikan lewat QR | Di `/u/nadia`, buka QR, pindai dengan HP | HP membuka halaman profil yang sama | |
| TC-16 | UC-05 | Membagikan link | Klik tombol Bagikan / salin link | Link profil tersalin atau menu bagikan terbuka | |
| TC-17 | UC-06 | Menyimpan kartu profil | Di `/u/nadia`, klik simpan kartu, lalu buka Tersimpan | Kartu Nadia muncul di Tersimpan | |
| TC-18 | UC-06 | Membuka kartu saat offline | Matikan internet (DevTools → Network → Offline), buka Tersimpan | Kartu tetap tampil | |
| TC-19 | UC-07 | Mengatur pengingat agenda | Di blok Agenda, klik pengingat, izinkan notifikasi | Pengingat tersimpan dan notifikasi muncul sesuai jadwal | |
| TC-20 | UC-08 | Mengubah identitas | Ubah nama tampilan, peran, bio → Simpan & publikasikan | Muncul pesan sukses, perubahan tampil di `/u/nadia` | |
| TC-21 | UC-08 | Username bentrok | Ganti username menjadi `rizky` → Simpan | Muncul error di kolom username (409) | |
| TC-22 | UC-08 | Mengganti tema | Pilih tema Hutan → Simpan | Pratinjau dan halaman publik berubah warna | |
| TC-23 | UC-08 | Draft dipulihkan | Ubah bio tanpa menyimpan, muat ulang halaman | Isian bio kembali dengan pesan draft dipulihkan | |
| TC-24 | UC-09 | Unggah foto valid | Unggah file JPG di bawah 2 MB, isi teks alternatif → Simpan | Foto tampil di Editor dan halaman publik | |
| TC-25 | UC-09 | Foto terlalu besar | Unggah file di atas 2 MB | Muncul error ukuran file (413), foto tidak terunggah | |
| TC-26 | UC-09 | Ambil foto dari kamera | Klik Ambil dari kamera → izinkan → Ambil foto | Foto terunggah, fokus pindah ke kolom teks alternatif | |
| TC-27 | UC-09 | Foto tanpa teks alternatif | Unggah foto, kosongkan teks alternatif → Simpan | Muncul error di kolom teks alternatif | |
| TC-28 | UC-10 | Menambah blok | Tambah blok untuk tiap jenis (Tentang, Proyek, Skill, Link, Agenda) | Blok muncul di daftar dan pratinjau | |
| TC-29 | UC-10 | Validasi blok | Simpan blok dengan judul kosong, Link tanpa `http`, Agenda tanpa tanggal | Dialog tetap terbuka, error tampil di kolom terkait (422) | |
| TC-30 | UC-10 | Mengedit blok | Klik Edit, ubah judul → Simpan blok | Judul berubah di daftar dan pratinjau | |
| TC-31 | UC-10 | Menghapus blok | Klik Hapus → konfirmasi | Blok hilang dari daftar | |
| TC-32 | UC-10 | Mengubah status blok | Klik tombol Publik pada satu blok | Status berubah jadi Draft dan blok hilang dari pratinjau | |
| TC-33 | UC-10 | Mengubah urutan blok | Klik Naik/Turun atau seret blok, lalu muat ulang | Urutan baru tetap tersimpan | |
| TC-34 | UC-11 | Pratinjau langsung | Ketik di kolom nama tampilan | Pratinjau ikut berubah tanpa perlu disimpan | |
| TC-35 | UC-11 | Melihat statistik | Buka Editor | Grafik kunjungan 7 hari tampil | |