# Use Cases

## Diagram use case
 
```mermaid
flowchart LR
    P(["👤 Pengunjung"])
    U(["👤 Pengguna terdaftar"])
    U -- generalisasi --> P
 
    subgraph S["Sistem ProfilKu"]
        UC01(["UC-01 Mendaftar akun"])
        UC02(["UC-02 Masuk dan keluar"])
        UC03(["UC-03 Menjelajahi profil"])
        UC04(["UC-04 Melihat profil publik"])
        UC05(["UC-05 Membagikan profil"])
        UC06(["UC-06 Menyimpan profil ke perangkat"])
        UC07(["UC-07 Mengatur pengingat kegiatan"])
        UC08(["UC-08 Mengelola identitas dan tema"])
        UC09(["UC-09 Mengatur foto profil"])
        UC10(["UC-10 Mengelola blok konten"])
        UC11(["UC-11 Melihat pratinjau dan statistik"])
    end
 
    P --- UC01 & UC02 & UC03 & UC04 & UC05 & UC06 & UC07
    U --- UC08 & UC09 & UC10 & UC11
```
 
Pengunjung terhubung ke UC-01 sampai UC-07. Pengguna terdaftar terhubung ke UC-08 sampai UC-11, dan lewat generalisasi juga bisa melakukan semua use case Pengunjung.
 
## Deskripsi use case
 
Sebelas use case mencakup seluruh kebutuhan fungsional: UC-01 sampai UC-07 untuk Pengunjung, UC-08 sampai UC-11 untuk Pengguna terdaftar.
 
| Kode | Use case | Aktor | Kebutuhan |
| --- | --- | --- | --- |
| UC-01 | Mendaftar akun | Pengunjung | KF-10 |
| UC-02 | Masuk dan keluar | Pengunjung, Pengguna terdaftar | KF-11 |
| UC-03 | Menjelajahi profil | Pengunjung | KF-01, KF-02, KF-03 |
| UC-04 | Melihat profil publik | Pengunjung | KF-04, KF-05, KF-09 |
| UC-05 | Membagikan profil | Pengunjung | KF-06 |
| UC-06 | Menyimpan profil ke perangkat | Pengunjung | KF-07 |
| UC-07 | Mengatur pengingat kegiatan | Pengunjung | KF-08 |
| UC-08 | Mengelola identitas dan tema | Pengguna terdaftar | KF-12, KF-13 |
| UC-09 | Mengatur foto profil | Pengguna terdaftar | KF-14 |
| UC-10 | Mengelola blok konten | Pengguna terdaftar | KF-15 – KF-18 |
| UC-11 | Melihat pratinjau dan statistik | Pengguna terdaftar | KF-19, KF-20 |
 
### UC-01 Mendaftar akun
 
**Aktor:** Pengunjung. **Prasyarat:** belum masuk akun. **Hasil:** akun baru dibuat dan pengguna langsung masuk ke Editor.
 
**Alur utama**
 
1. Pengunjung membuka Masuk, lalu memilih tab Daftar.
2. Pengunjung mengisi nama tampilan, username, email, dan kata sandi.
3. Pengunjung menekan Daftar.
4. Sistem memvalidasi data, menyimpan akun dengan kata sandi ter-hash, dan mengirim token.
5. Sistem membuka halaman Editor.
 
**Alur alternatif**
 
- 4a. Username atau email sudah dipakai, atau kata sandi kurang dari 8 karakter: sistem menampilkan pesan error di bawah field yang salah, dan data lain tetap terisi.
 
### UC-02 Masuk dan keluar
 
**Aktor:** Pengunjung (masuk), Pengguna terdaftar (keluar). **Prasyarat:** sudah punya akun. **Hasil:** pengguna masuk dan bisa membuka Editor, atau keluar dan token dihapus.
 
**Alur utama**
 
1. Pengunjung membuka Masuk dan mengisi username serta kata sandi.
2. Pengunjung menekan Masuk.
3. Sistem memeriksa data, mengirim token, dan membuka Editor.
4. Untuk keluar, pengguna menekan Keluar di navbar; sistem menghapus token dan kembali ke tampilan Pengunjung.
 
**Alur alternatif**
 
- 3a. Username atau kata sandi salah: sistem menampilkan pesan error di atas form.
- 3b. Pengunjung membuka Editor tanpa masuk: sistem mengarahkan ke halaman Masuk.
 
### UC-03 Menjelajahi profil
 
**Aktor:** Pengunjung. **Prasyarat:** tidak ada. **Hasil:** daftar kartu profil yang sesuai pencarian dan urutan.
 
**Alur utama**
 
1. Pengunjung membuka menu Jelajahi.
2. Sistem menampilkan kartu semua profil publik, urut Nama (A–Z).
3. Pengunjung mengetik kata kunci di Cari profil dan/atau memilih urutan.
4. Sistem memperbarui daftar kartu.
5. Pengunjung memilih satu kartu; lanjut ke UC-04.
 
**Alur alternatif**
 
- 4a. Tidak ada profil yang cocok: sistem menampilkan “Tidak ada profil yang cocok dengan ‘kata kunci’.”
- 4b. Perangkat offline: sistem menampilkan daftar terakhir yang tersimpan di cache, atau mengarahkan ke menu Tersimpan.
 
### UC-04 Melihat profil publik
 
**Aktor:** Pengunjung. **Prasyarat:** tahu username atau link profil. **Hasil:** halaman profil tampil dan kunjungan tercatat.
 
**Alur utama**
 
1. Pengunjung membuka /u/username.
2. Sistem menampilkan foto, nama, peran, bio, dan blok berstatus Publik sesuai urutan dan tema pemilik.
3. Sistem mencatat satu kunjungan.
4. Pengunjung menekan Lihat PDF pada blok berlampiran; sistem membuka dialog pratinjau PDF.
5. Pengunjung menekan sebuah tautan; sistem membukanya di tab baru dan mencatat klik.
 
**Alur alternatif**
 
- 2a. Username tidak ada: sistem menampilkan halaman 404 “Profil tidak ditemukan”.
- 2b. Offline dan profil belum pernah dibuka: sistem menampilkan pesan offline dan menyarankan menu Tersimpan.
 
### UC-05 Membagikan profil
 
**Aktor:** Pengunjung. **Prasyarat:** sedang membuka profil publik. **Hasil:** link profil terkirim atau tersalin.
 
**Alur utama**
 
1. Pengunjung menekan Bagikan.
2. Sistem membuka menu bagikan bawaan perangkat.
3. Pengunjung memilih aplikasi tujuan.
 
**Alur alternatif**
 
- 2a. Browser tidak mendukung menu bagikan: sistem menyalin link ke clipboard dan menampilkan pesan.
- 1a. Pengunjung memindai kode QR di hero profil dengan kamera HP untuk membuka link yang sama.
 
### UC-06 Menyimpan profil ke perangkat
 
**Aktor:** Pengunjung. **Prasyarat:** sedang membuka profil publik. **Hasil:** profil tersimpan di IndexedDB dan muncul di menu Tersimpan.
 
**Alur utama**
 
1. Pengunjung menekan Simpan profil.
2. Sistem menyimpan data profil ke perangkat dan mengubah tombol menjadi Tersimpan.
3. Pengunjung membuka menu Tersimpan; sistem menampilkan kartu profil tersimpan, yang bisa dicari dan diurutkan.
4. Pengunjung membuka kartu, termasuk saat offline.
 
**Alur alternatif**
 
- 2a. Profil sudah tersimpan: menekan Tersimpan menghapusnya dari perangkat.
- 3a. Pengunjung menekan ikon hapus pada kartu: sistem menghapus profil dari Tersimpan.
- 3b. Belum ada profil tersimpan: sistem menampilkan “Belum ada profil tersimpan. Buka profil lalu klik Simpan profil.”
 
### UC-07 Mengatur pengingat kegiatan
 
**Aktor:** Pengunjung. **Prasyarat:** profil punya blok Kegiatan mendatang. **Hasil:** notifikasi muncul sebelum kegiatan dimulai.
 
**Alur utama**
 
1. Pengunjung menekan Ingatkan saya.
2. Sistem meminta izin notifikasi browser.
3. Pengunjung mengizinkan; sistem menyimpan pengingat dan mengubah tombol menjadi Pengingat aktif.
4. Menjelang kegiatan, sistem menampilkan notifikasi; menekannya membuka profil.
 
**Alur alternatif**
 
- 3a. Izin ditolak: sistem menampilkan pesan bahwa pengingat tidak bisa dipasang.
 
### UC-08 Mengelola identitas dan tema
 
**Aktor:** Pengguna terdaftar. **Prasyarat:** sudah masuk. **Hasil:** identitas dan tema baru tampil di halaman publik.
 
**Alur utama**
 
1. Pengguna membuka Profil Saya (Editor).
2. Pengguna mengubah nama tampilan, username, peran, bio, dan memilih tema.
3. Sistem menampilkan perubahan di Pratinjau.
4. Pengguna menekan Simpan & publikasikan; sistem menyimpan dan menampilkan pesan sukses.
 
**Alur alternatif**
 
- 4a. Username sudah dipakai atau field wajib kosong: sistem menampilkan pesan error di bawah field.
 
### UC-09 Mengatur foto profil
 
**Aktor:** Pengguna terdaftar. **Prasyarat:** sudah masuk dan berada di Editor. **Hasil:** foto profil baru tersimpan.
 
**Alur utama**
 
1. Pengguna menekan Unggah file dan memilih foto JPG/PNG.
2. Sistem membuka dialog Atur foto dengan lingkaran crop dan slider zoom.
3. Pengguna menggeser dan memperbesar foto, lalu menekan Simpan foto.
4. Sistem memotong dan mengompres foto, mengunggahnya, dan menampilkannya.
5. Pengguna mengisi deskripsi foto untuk pembaca layar.
 
**Alur alternatif**
 
- 1a. Pengguna memilih Ambil dari kamera: sistem membuka kamera, pengguna memotret, lalu memilih Ulangi atau lanjut ke langkah 2.
- 1b. File bukan JPG/PNG atau lebih dari 10 MB: sistem menolak dan menampilkan pesan error.
- 3a. Pengguna menekan Batal: foto lama tidak berubah.
 
### UC-10 Mengelola blok konten
 
**Aktor:** Pengguna terdaftar. **Prasyarat:** sudah masuk dan berada di Editor. **Hasil:** blok tersimpan dengan isi, urutan, dan status yang diinginkan.
 
**Alur utama**
 
1. Pengguna menekan Tambah blok dan memilih jenis: Tentang, Proyek, Skill, Tautan, atau Kegiatan mendatang.
2. Pengguna mengisi judul dan isi sesuai jenis (URL untuk Tautan, tanggal & jam untuk Kegiatan mendatang).
3. Pengguna melampirkan gambar dan/atau PDF bila perlu.
4. Pengguna menekan Simpan blok; sistem menyimpan blok dan menampilkannya di daftar.
5. Pengguna mengubah urutan dengan drag & drop atau tombol naik/turun, dan mengubah status Publik/Draft lewat badge.
 
**Alur alternatif**
 
- 3a. Lampiran bukan JPG/PNG/PDF atau lebih dari 100 MB: sistem menolak dan menampilkan pesan error.
- 4a. Field wajib kosong: sistem menampilkan pesan error di dialog.
- 5a. Pengguna menekan ikon edit: dialog terbuka berisi data blok, lalu kembali ke langkah 4.
- 5b. Pengguna menekan ikon hapus: sistem meminta konfirmasi, lalu menghapus blok beserta lampirannya.
 
### UC-11 Melihat pratinjau dan statistik
 
**Aktor:** Pengguna terdaftar. **Prasyarat:** sudah masuk dan berada di Editor. **Hasil:** pengguna melihat tampilan publik dan jumlah kunjungan.
 
**Alur utama**
 
1. Sistem menampilkan Pratinjau berisi hero dan blok publik dengan tema pengguna.
2. Setiap perubahan identitas atau blok langsung tampil di Pratinjau.
3. Sistem menampilkan grafik kunjungan per hari selama 7 hari terakhir beserta total kunjungan dan klik tautan.
 
**Alur alternatif**
 
- 1a. Belum ada blok publik: Pratinjau menampilkan “Belum ada blok publik.”
- 3a. Data statistik gagal dimuat: sistem menampilkan pesan error di kartu statistik.