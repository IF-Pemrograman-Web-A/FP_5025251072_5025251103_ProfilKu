## Kebutuhan Fungsional 
Sistem memenuhi 20 kebutuhan fungsional: 11 dapat dipakai Pengunjung (termasuk mendaftar dan masuk) dan 9 khusus Pengguna terdaftar.
 
| Kode | Kebutuhan | Aktor |
| --- | --- | --- |
| KF-01 | Sistem menampilkan daftar profil publik dalam bentuk kartu berwarna sesuai tema pemiliknya | Pengunjung |
| KF-02 | Sistem menyediakan pencarian profil berdasarkan nama, username, atau peran | Pengunjung |
| KF-03 | Sistem mengurutkan daftar profil berdasarkan Nama (A–Z), Nama (Z–A), atau Terbaru | Pengunjung |
| KF-04 | Sistem menampilkan halaman profil publik di alamat /u/username: foto, nama, peran, bio, dan blok konten publik | Pengunjung |
| KF-05 | Sistem menampilkan lampiran blok berupa gambar dan pratinjau PDF | Pengunjung |
| KF-06 | Sistem menyediakan tombol Bagikan (menu bagikan bawaan perangkat atau salin link) dan kode QR profil | Pengunjung |
| KF-07 | Sistem menyimpan profil ke perangkat (IndexedDB) dan menampilkannya di menu Tersimpan, termasuk saat offline; profil tersimpan bisa dicari, diurutkan, dan dihapus | Pengunjung |
| KF-08 | Sistem mengirim notifikasi pengingat untuk blok Kegiatan mendatang | Pengunjung |
| KF-09 | Sistem mencatat kunjungan profil dan klik tautan | Pengunjung |
| KF-10 | Sistem menyediakan pendaftaran akun (nama tampilan, username, email, kata sandi) dengan validasi per field | Pengunjung |
| KF-11 | Sistem menyediakan masuk dan keluar akun dengan token | Pengunjung (masuk), Pengguna terdaftar (keluar) |
| KF-12 | Sistem menyediakan pengubahan identitas: nama tampilan, username, peran, bio | Pengguna terdaftar |
| KF-13 | Sistem menyediakan pilihan tema halaman: Indigo, Hutan, Senja, Grafit | Pengguna terdaftar |
| KF-14 | Sistem menyediakan unggah foto profil dari file atau kamera, dengan konfirmasi, ulangi, crop bulat, zoom, dan deskripsi foto | Pengguna terdaftar |
| KF-15 | Sistem menyediakan tambah, ubah, dan hapus blok konten (dengan konfirmasi) untuk 5 jenis: Tentang, Proyek, Skill, Tautan, Kegiatan mendatang | Pengguna terdaftar |
| KF-16 | Sistem menyediakan pengubahan urutan blok lewat drag & drop atau tombol naik/turun | Pengguna terdaftar |
| KF-17 | Sistem menyediakan status blok Publik atau Draft; blok Draft tidak tampil di halaman publik | Pengguna terdaftar |
| KF-18 | Sistem menyediakan lampiran blok berupa gambar (JPG/PNG) dan/atau PDF | Pengguna terdaftar |
| KF-19 | Sistem menampilkan pratinjau langsung halaman publik saat profil diedit | Pengguna terdaftar |
| KF-20 | Sistem menampilkan statistik kunjungan dan klik tautan selama 7 hari terakhir | Pengguna terdaftar |
 
## Kebutuhan non-fungsional
 
Kebutuhan non-fungsional ProfilKu berfokus pada aksesibilitas, tampilan di berbagai layar, akses offline, dan keamanan data.
 
| Kode | Kategori | Kebutuhan |
| --- | --- | --- |
| KNF-01 | Aksesibilitas | Semua fitur bisa dipakai dengan keyboard; tersedia tautan “Lewati ke konten utama” dan fokus yang terlihat jelas |
| KNF-02 | Aksesibilitas | Gambar punya teks alternatif (deskripsi foto); tombol ikon dan pesan status punya label untuk pembaca layar |
| KNF-03 | Aksesibilitas | Warna teks dan tombol memenuhi kontras yang cukup di mode terang dan mode gelap |
| KNF-04 | Tampilan | Tata letak menyesuaikan layar HP (di bawah 768 px), tablet, dan laptop |
| KNF-05 | Tampilan | Pengguna bisa beralih antara mode terang dan mode gelap |
| KNF-06 | Ketersediaan | Aplikasi bisa di-install (PWA); halaman dan profil yang pernah dibuka tetap bisa dibuka offline |
| KNF-07 | Ketersediaan | Status koneksi (Online/Offline) selalu terlihat di navbar |
| KNF-08 | Keamanan | Halaman Editor dan API pengelolaan profil hanya bisa diakses dengan token yang sah |
| KNF-09 | Keamanan | Input divalidasi di browser dan di server; kata sandi minimal 8 karakter dan disimpan dalam bentuk hash |
| KNF-10 | Keamanan | File diperiksa jenisnya di server: foto JPG/PNG, lampiran JPG/PNG/PDF; jenis lain ditolak |
| KNF-11 | Batas file | Foto profil maksimal 10 MB saat dipilih (dikompres menjadi maksimal 2 MB); lampiran blok maksimal 100 MB; file yang melebihi batas ditolak dengan pesan error |
| KNF-12 | Kegunaan | Setiap aksi memberi umpan balik: pesan sukses, pesan error per field, dan konfirmasi sebelum menghapus |