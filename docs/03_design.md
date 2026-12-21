# Design

## Desain Umum
ProfilKu adalah aplikasi halaman profil (link-in-bio) untuk membantu pengguna menampilkan identitas, proyek, skill, tautan, dan agenda dalam satu halaman publik yang mudah dibagikan lewat link atau QR code. Pengunjung dapat menjelajahi profil, menyimpan kartu profil untuk dibuka offline, dan memasang pengingat agenda.

| Bagian | Teknologi |
| --- | --- |
| Frontend | React (Vite), React Router, Bootstrap 5.3, Lucide (ikon), react-easy-crop |
| Backend | PHP native sebagai REST API |
| Basis data | MySQL |
| Autentikasi | Token Bearer |
| Fitur browser | Service Worker (PWA), IndexedDB, Media Capture (kamera), Notification API, Web Share API |
| Hosting | InfinityFree |

## Desain Sistem
 
ProfilKu terdiri dari dua bagian: **React SPA** yang berjalan di browser, dan **API PHP + MySQL** di server (XAMPP saat lokal, InfinityFree saat deploy). Keduanya hanya berkomunikasi lewat JSON melalui satu pintu, `src/lib/api.js`.
 
```mermaid
flowchart LR
  subgraph B["Browser (HP / laptop pengguna)"]
    R["React SPA (Vite)<br/>Jelajahi, Editor, /u/:username,<br/>Tersimpan, Login"]
    LS[("localStorage<br/>token, mode gelap")]
    IDB[("IndexedDB<br/>drafts, cards, queue, reminders")]
    A["src/lib/api.js<br/>fetch + Authorization: Bearer token"]
    SW["Service Worker (sw.js)<br/>cache profilku-v2"]
    R --> LS
    R --> IDB
    R --> A
    A --> SW
  end
  subgraph S["Server (XAMPP / InfinityFree)"]
    API["API PHP (REST)<br/>15 endpoint, JSON"]
    DB[("MySQL / MariaDB")]
    UP["Folder uploads/<br/>foto profil dan blok"]
    API --> DB
    API --> UP
  end
  SW -- HTTPS --> API
```
 
- **localStorage** menyimpan token login dan pilihan mode terang/gelap.
- **IndexedDB** menyimpan draft editor, kartu profil tersimpan, antrean perubahan saat offline, dan pengingat agenda.
- **Service Worker** dilewati setiap permintaan. Saat online permintaan diteruskan ke server, saat offline dijawab dari cache.
- **API PHP** membaca dan menulis MySQL memakai mysqli prepared statement, dan menyimpan foto di folder `uploads/`.

## Desain Basis Data
Basis data ProfilKu terdiri dari 5 tabel yang semuanya terhubung ke tabel users: setiap profil, blok konten, token login, dan catatan kunjungan milik satu akun.
 
```mermaid
erDiagram
    users ||--|| profiles : "punya"
    users ||--o{ tokens : "masuk di"
    users ||--o{ blocks : "memiliki"
    users ||--o{ visits : "dikunjungi"
    blocks |o--o{ visits : "diklik"
 
    users {
        INT id PK
        VARCHAR email UK
        VARCHAR username UK
        VARCHAR password_hash
        DATETIME created_at
    }
    tokens {
        INT id PK
        INT user_id FK
        CHAR token_hash UK
        DATETIME expires_at
        DATETIME created_at
    }
    profiles {
        INT user_id PK, FK
        VARCHAR display_name
        VARCHAR headline
        TEXT bio
        VARCHAR photo_path
        VARCHAR photo_alt
        ENUM theme
        DATETIME updated_at
    }
    blocks {
        INT id PK
        INT user_id FK
        ENUM type
        VARCHAR title
        TEXT content
        VARCHAR url
        VARCHAR image_path
        VARCHAR image_alt
        VARCHAR doc_path
        VARCHAR doc_name
        INT doc_size
        DATETIME event_at
        INT position
        ENUM visibility
        DATETIME created_at
    }
    visits {
        INT id PK
        INT profile_user_id FK
        INT block_id FK "boleh NULL"
        DATETIME visited_at
    }
```
 
| Relasi | Kardinalitas | Keterangan |
| --- | --- | --- |
| users – profiles | 1 : 1 | Setiap akun punya satu profil; profiles.user\_id sekaligus primary key dan foreign key |
| users – tokens | 1 : N | Satu akun bisa masuk di beberapa perangkat; satu baris token = satu sesi |
| users – blocks | 1 : N | Satu akun punya banyak blok, diurutkan dengan kolom position |
| users – visits | 1 : N | profile\_user\_id menunjuk profil yang dikunjungi |
| blocks – visits | 0..1 : N | block\_id terisi untuk klik tautan dan kosong (NULL) untuk kunjungan halaman |
 
Semua foreign key ke users memakai ON DELETE CASCADE: menghapus akun ikut menghapus profil, token, blok, dan kunjungannya. Foreign key visits.block\_id memakai ON DELETE SET NULL, sehingga catatan kunjungan tetap ada walaupun bloknya dihapus.

### Users
 
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| id | INT, AUTO\_INCREMENT | Primary key |
| email | VARCHAR(120) | Wajib, unik |
| username | VARCHAR(30) | Wajib, unik; dipakai di alamat /u/username |
| password\_hash | VARCHAR(255) | Hash kata sandi |
| created\_at | DATETIME | Waktu akun dibuat |
 
### Tokens
 
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| id | INT, AUTO\_INCREMENT | Primary key |
| user\_id | INT | Foreign key ke users.id |
| token\_hash | CHAR(64) | SHA-256 dari token, unik; token asli tidak disimpan |
| expires\_at | DATETIME | Batas berlaku token |
| created\_at | DATETIME | Waktu masuk |
 
### Profiles
 
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| user\_id | INT | Primary key sekaligus foreign key ke users.id |
| display\_name | VARCHAR(80) | Nama tampilan, wajib |
| headline | VARCHAR(80) | Peran, boleh kosong |
| bio | TEXT | Bio, boleh kosong |
| photo\_path | VARCHAR(255) | Lokasi file foto profil |
| photo\_alt | VARCHAR(160) | Deskripsi foto untuk pembaca layar |
| theme | ENUM(‘indigo’,’hutan’,’senja’,’grafit’) | Tema halaman, bawaan indigo |
| updated\_at | DATETIME | Terakhir diperbarui; dipakai untuk urutan Terbaru |
 
### Blocks
 
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| id | INT, AUTO\_INCREMENT | Primary key |
| user\_id | INT | Foreign key ke users.id |
| type | ENUM(‘about’,’project’,’skill’,’link’,’agenda’) | Jenis blok: Tentang, Proyek, Skill, Tautan, Kegiatan mendatang |
| title | VARCHAR(120) | Judul blok, wajib |
| content | TEXT | Isi blok; untuk Skill berupa daftar dipisah koma |
| url | VARCHAR(255) | Alamat tujuan untuk blok Tautan |
| image\_path | VARCHAR(255) | Lokasi gambar lampiran |
| image\_alt | VARCHAR(160) | Deskripsi gambar |
| doc\_path | VARCHAR (255) | Lokasi file PDF lampiran |
| doc\_name | VARCHAR(160) | Nama asli file PDF |
| doc\_size | INT UNSIGNED | Ukuran PDF dalam byte |
| event\_at | DATETIME | Tanggal dan jam untuk Kegiatan mendatang |
| position | INT | Urutan tampil |
| visibility | ENUM(‘public’,’draft’) | Publik atau Draft, bawaan public |
| created\_at | DATETIME | Waktu blok dibuat |
 
### Visits
 
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| id | INT, AUTO\_INCREMENT | Primary key |
| profile\_user\_id | INT | Foreign key ke users.id: profil yang dikunjungi |
| block\_id | INT | Foreign key ke blocks.id; terisi saat mencatat klik tautan |
| visited\_at | DATETIME | Waktu kunjungan atau klik |

## Desain API (Endpoints)
 
Format sukses `{"data": ...}`. Format gagal `{"error": {"status", "message", "fields"}}`, dengan `fields` berisi pesan error per kolom. Endpoint yang perlu login wajib mengirim header `Authorization: Bearer <token>`. Semua endpoint juga menjawab **405** untuk method yang salah dan **500** untuk error tak terduga.
 
| Metode | Path | Fungsi | Login | Sukses | Error |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | Membuat akun baru | Tidak | 201 | 400, 409, 415, 422 |
| POST | `/api/auth/login` | Masuk dan mendapat token | Tidak | 200 | 400, 401, 415, 422 |
| POST | `/api/auth/logout` | Keluar dan menghapus token | Ya | 204 | 401 |
| GET | `/api/me` | Mengambil profil milik sendiri | Ya | 200 | 401 |
| PUT | `/api/me/profile` | Menyimpan identitas, tema, dan foto | Ya | 200 | 400, 401, 409, 415, 422 |
| GET | `/api/me/blocks` | Mengambil semua blok milik sendiri (termasuk Draft), urut posisi | Ya | 200 | 401 |
| GET | `/api/me/stats` | Mengambil statistik kunjungan | Ya | 200 | 401 |
| POST | `/api/blocks` | Menambah blok di urutan paling bawah | Ya | 201 | 400, 401, 415, 422 |
| PUT | `/api/blocks/{id}` | Mengganti seluruh isi blok | Ya | 200 | 400, 401, 403, 404, 415, 422 |
| PATCH | `/api/blocks/{id}` | Mengubah posisi dan/atau visibilitas saja | Ya | 200 | 400, 401, 403, 404, 415, 422 |
| DELETE | `/api/blocks/{id}` | Menghapus blok beserta foto dan PDF-nya | Ya | 204 | 401, 403,  404 |
| POST | `/api/media` | Mengunggah foto (`multipart/form-data`, `purpose` = `profile`, `block` atau `doc` untuk PDF) | Ya | 201 | 401, 413, 415, 422 |
| GET | `/api/profiles?q=&sort=` | Daftar profil untuk Jelajahi, dengan pencarian dan urutan | Tidak | 200 | 400 |
| GET | `/api/profiles/{username}` | Profil publik beserta blok Publik | Tidak | 200 | 404 |
| POST | `/api/visits` | Mencatat satu kunjungan ke profil publik | Tidak | 201 | 400, 404, 415, 422 |
 
Arti kode error yang sering muncul: **401** token tidak ada atau kedaluwarsa, **403** blok milik orang lain, **409** username **atau email** sudah dipakai, **413** file melebihi batas (foto profil 2 MB, lampiran blok 100 MB), **415** format kiriman atau jenis file salah, **422** isian tidak valid.
 
## Desain Halaman
 
Menu di navbar: **Profil Saya**, **Jelajahi**, **Tersimpan**, lalu tombol **Masuk/Keluar**. Logo mengarah ke `/jelajahi`, yang juga menjadi halaman pertama saat aplikasi dibuka dari ikon PWA (`start_url`).
 
| Rute | Halaman | Perlu login | Isi |
| --- | --- | --- | --- |
| `/jelajahi` | Jelajahi | Tidak | Daftar kartu profil, pencarian, dan urutan |
| `/u/:username` | Profil publik | Tidak | Identitas dan blok Publik sesuai urutan, QR dan Bagikan, simpan kartu, pengingat agenda |
| `/tersimpan` | Tersimpan | Tidak | Kartu profil yang disimpan di perangkat, bisa dibuka offline |
| `/login` | Masuk  | Tidak | Form masuk: username dan kata sandi |
| `/daftar` | Daftar | Tidak | Form daftar akun: nama tampilan, username, email, dan kata sandi (minimal 8 karakter) |
| `/editor` | Profil Saya (Editor) | **Ya** | Form identitas, kamera, blok konten, pratinjau langsung, statistik |
 
Kalau token tidak ada atau kedaluwarsa (API menjawab 401), token dihapus dan pengguna diarahkan ke `/login`.
 
## Desain UI
Link Figma: https://www.figma.com/design/ykwFuL3HKrikxsdjjkvqHy/ProfilKu-UI-Design?node-id=0-1&t=dk7Nsf1quvHwfIIT-1 

### Halaman Daftar (UC-01)
![Halaman Daftar](images/daftar.png)

Pengunjung membuat akun baru dengan mengisi username, email, dan kata sandi pada tab Daftar.

### Halaman Masuk (UC-02)
![Halaman Masuk](images/login.png)

Pengguna terdaftar masuk menggunakan username dan kata sandi. Setelah masuk, tombol Masuk di navbar berganti menjadi Keluar.

### Halaman Jelajahi (UC-03)
![Halaman Jelajahi](images/jelajahi.png)

Pengunjung menelusuri direktori profil mahasiswa tanpa harus masuk. Profil dapat dicari berdasarkan nama, username, atau peran, serta diurutkan (misalnya berdasarkan nama A–Z). Setiap kartu menampilkan nama, username, dan peran, dengan warna sesuai tema profil.

### Halaman Profil Publik (UC-04, UC-05, UC-06, UC-07)
![Halaman Profil Publik](images/publik.png)

Pengunjung melihat identitas pemilik profil beserta blok kontennya, seperti proyek, keahlian, pengalaman, dan tautan. Profil dapat dibagikan lewat tombol Bagikan atau kode QR (UC-05), disimpan ke perangkat lewat Simpan profil (UC-06), dan kegiatan mendatang dapat diberi pengingat lewat Ingatkan saya (UC-07).

### Halaman Profil Tidak Ditemukan (UC-04, alur alternatif)
![Halaman 404](images/404.png)

Jika username pada alamat profil tidak terdaftar, sistem menampilkan halaman 404 beserta petunjuk untuk memeriksa kembali username.

### Halaman Profil Tersimpan (UC-06)
![Halaman Tersimpan](images/tersimpan.png)

Menampilkan profil yang sudah disimpan di perangkat. Daftar ini tetap dapat dibuka saat pengguna sedang offline.

### Halaman Editor Profil (UC-08, UC-09, UC-10, UC-11)
![Halaman Editor Profil](images/editor.png)

Pengguna terdaftar mengelola identitas dan tema halaman publik (UC-08), mengambil atau mengunggah dan mengatur foto profil (UC-09), serta menambah, mengubah, menghapus, dan mengurutkan blok konten (UC-10). Pratinjau langsung dan statistik kunjungan 7 hari terakhir tersedia di sisi kanan (UC-11).

## Desain offline dan PWA
 
Aplikasi bisa dipasang (Install App) lewat `manifest.webmanifest` dan bekerja offline lewat Service Worker `sw.js` dengan cache bernama `profilku-v2`.
 
**Apa yang di-cache Service Worker**
 
| Permintaan | Strategi | Alasan |
| --- | --- | --- |
| Shell aplikasi: `/`, `/index.html`, manifest, ikon 192 dan 512 | Disimpan saat install | Aplikasi tetap terbuka tanpa internet |
| Navigasi halaman (semua rute React) | Network-first, offline memakai `index.html` dari cache | Selalu versi terbaru saat online |
| `/api/profiles` dan `/api/profiles/{username}` | Stale-while-revalidate | Jelajahi dan profil publik yang pernah dibuka tetap tampil saat offline |
| API lain (`/api/me`, `/api/me/blocks`, dst.) | Network-only, tidak di-cache | Data editor harus selalu terbaru |
| File hasil build (`/assets/...`) dan foto | Stale-while-revalidate | Cepat dimuat, diperbarui di belakang |
| Permintaan selain GET atau ke domain lain | Tidak disentuh | Simpan dan hapus data selalu langsung ke server |
 
Saat versi cache naik, cache lama yang namanya diawali `profilku-` dihapus ketika Service Worker aktif.
 
**Apa yang disimpan di perangkat**
 
| Tempat | Nama | Isi | Dipakai untuk |
| --- | --- | --- | --- |
| localStorage | token login | Token Bearer | Mengirim header Authorization |
| localStorage | mode | `light` atau `dark` | Mode gelap (`data-bs-theme` di `<html>`) |
| IndexedDB | `drafts` | Isian form identitas yang belum disimpan | Draft dipulihkan saat editor dibuka lagi |
| IndexedDB | `queue` | Permintaan simpan yang gagal karena offline | Dikirim ulang otomatis saat kembali online |
| IndexedDB | `cards` | Kartu profil yang disimpan pengunjung (kunci: username) | Halaman Tersimpan, bisa dibuka offline |
| IndexedDB | `reminders` | Pengingat agenda yang diaktifkan pengunjung | Menampilkan notifikasi pengingat |
 
**Alur draft dan antrean offline (editor)**
 
1. Setiap kolom identitas berubah, isinya disimpan ke store `drafts` (dengan jeda 400 ms) dan muncul status "Draft tersimpan di perangkat".
2. Saat tombol Simpan ditekan tetapi jaringan putus, permintaan masuk ke store `queue` dan pengguna diberi tahu.
3. Begitu event `online` terjadi, isi `queue` dikirim satu per satu. Yang berhasil dihapus dari antrean. Yang ditolak server juga dihapus, dan alasannya ditampilkan.
4. Setelah profil berhasil disimpan ke server, draft di perangkat dihapus.
 
**Pengingat agenda**
 
Pengunjung mengaktifkan pengingat pada blok Agenda di halaman publik. Data pengingat disimpan di store `reminders`, lalu notifikasi ditampilkan 15 menit sebelum acara, selama ProfilKu terbuka. Saat notifikasi diklik, Service Worker membuka halaman yang tersimpan di data notifikasi.
 
## Desain keamanan dan validasi
 
**Akun dan token**
 
- Password tidak disimpan dalam bentuk asli, tetapi di-hash dengan `password_hash()` dan dicek dengan `password_verify()`.
- Token login disimpan di tabel `tokens` sebagai hash SHA-256 dan berlaku 7 hari. Logout menghapus token.
- Endpoint pribadi menolak permintaan tanpa token yang valid (401). Blok hanya bisa diubah atau dihapus oleh pemiliknya (403).
 
**Database**
 
- Semua query memakai mysqli prepared statement (`prepare` + `bind_param`), jadi aman dari SQL injection.
- Kredensial database ada di file `.env` yang tidak ikut masuk repo.
 
**Validasi blok (`blocks.php`)**
 
| Kolom | Aturan |
| --- | --- |
| `type` | Harus salah satu dari `about`, `project`, `skill`, `link`, `agenda` |
| `title` | Wajib, maksimal 120 karakter |
| `content` | Maksimal 2000 karakter |
| `url` | Wajib untuk blok Link, harus diawali `http://` atau `https://` |
| `event_at` | Wajib untuk blok Agenda, harus tanggal dan jam yang valid |
| `image_path` | Harus path hasil `POST /api/media` (format `uploads/block_<16 hex>.jpg/png/webp`) |
| `image_alt` | Wajib jika ada foto, maksimal 160 karakter |
| `doc_path` | Opsional, harus PDF hasil `POST /api/media` (format `uploads/doc_<16 hex>.pdf`) |
| `visibility` | `public` atau `draft` |
| PATCH | Hanya menerima `position` (bilangan bulat ≥ 0) dan `visibility` |
 
Input yang tidak valid ditolak dengan 422 beserta pesan per kolom, yang ditampilkan di bawah kolom terkait di form.
 
**Validasi upload (`media.php`)**
 
- Hanya menerima `multipart/form-data` (selain itu 415).
- Ukuran maksimal 2 MB untuk foto profil dan 100 MB untuk lampiran blok (413).
- Jenis file dicek dari isi file sebenarnya. Gambar hanya JPG dan PNG, dokumen hanya PDF (415).
- Nama file dibuat acak (`profile_`,`block_`, atau `doc_` + 16 karakter hex), jadi tidak bisa ditebak dan tidak menimpa file lain.
- Folder `uploads/` diberi `.htaccess` yang menolak file `.php`, `.phtml`, dan `.phar`, sehingga file berbahaya yang lolos tetap tidak bisa dijalankan.
- Saat foto blok diganti atau blok dihapus, file foto lama ikut dihapus dari server.
- Foto profil dan foto proyek wajib punya teks alternatif, supaya tetap bisa dipahami pengguna pembaca layar.

