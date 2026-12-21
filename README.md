# ProfilKu
ProfilKu adalah aplikasi halaman profil (link-in-bio) untuk membantu pengguna menampilkan identitas, proyek, skill, tautan, galeri, dan agenda dalam satu halaman publik yang mudah dibagikan lewat link atau QR code. Pengunjung dapat menjelajahi profil, menyimpan kartu profil untuk dibuka offline, dan memasang pengingat agenda.

## Anggota
| Nama | NRP |
|---|---|
| Deborah Amalia Sheraviningrum | 5025251072 |
| Rafifah Nabil Rahmadian | 5025251103 |

## Teknologi
- Frontend: React (Vite), React Router, Bootstrap 5.3, Lucide (ikon), react-easy-crop
- Backend: PHP 8 (REST API)
- Database: MySQL
- Autentikasi: Token Bearer
- Lokal: XAMPP · Hosting: InfinityFree (HTTPS)

## Struktur Folder
```
FP_5025251072_5025251103_ProfilKu/
├── backend/
│   ├── api/
│   │   ├── .htaccess
│   │   ├── auth.php
│   │   ├── blocks.php
│   │   ├── index.php
│   │   ├── lib.php
│   │   ├── me.php
│   │   ├── media.php
│   │   ├── profiles.php
│   │   └── visits.php
│   ├── uploads/
│   │   └── .htaccess
│   ├── .htaccess
│   └── config.php
├── db/
│   ├── 001_schema.sql
│   ├── 002_seed.sql
│   ├── 003_dokumen_pendukung.sql
│   └── 004_ukuran_dokumen.sql
├── docs/
│   ├── images/
│   │   ├── 404.png
│   │   ├── daftar.png
│   │   ├── editor.png
│   │   ├── jelajahi.png
│   │   ├── login.png
│   │   ├── publik.png
│   │   └── tersimpan.png
│   ├── 01_requirements.md
│   ├── 02_usecases.md
│   ├── 03_design.md 
│   └── 04_testing.md
├── frontend/
│   ├── public/
│   │   ├── .htaccess
│   │   ├── favicon.svg
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   ├── manifest.webmanifest
│   │   └── sw.js
│   ├── src/
│   │   ├── components/
│   │   │   ├── editor/
│   │   │   │   ├── BlockDialog.jsx
│   │   │   │   ├── BlockList.jsx
│   │   │   │   ├── CameraDialog.jsx
│   │   │   │   ├── ConfirmDialog.jsx
│   │   │   │   ├── PhotoDialog.jsx
│   │   │   │   ├── Preview.jsx
│   │   │   │   ├── ProfileForm.jsx
│   │   │   │   └── StatsCard.jsx
│   │   │   ├── Block.jsx
│   │   │   ├── Field.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── NotFound.jsx
│   │   │   ├── PdfDialog.jsx
│   │   │   ├── ProfileCard.jsx
│   │   │   └── RequireLogin.jsx
│   │   ├── lib/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── api.js
│   │   │   ├── format.js
│   │   │   ├── idb.js
│   │   │   ├── image.js
│   │   │   ├── initials.js
│   │   │   ├── reminders.js
│   │   │   └── visits.js
│   │   ├── pages/
│   │   │   ├── Editor.jsx
│   │   │   ├── Jelajahi.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Profil.jsx
│   │   │   └── Tersimpan.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
├── .htaccess
└── README.md
```

## Kriteria 
- [ ] R1 CRUD lewat REST API + MySQL
- [ ] R2 Modular, .env tidak di-commit
- [ ] R3 Responsive (HP, tablet, desktop)
- [ ] R4 Upload gambar dengan validasi
- [ ] R5 React + Bootstrap, backend PHP
- [ ] R6 Tanpa reload; loading, pesan, konfirmasi
- [ ] R7 Online di URL HTTPS + data contoh
- [ ] A1 PWA: manifest, service worker, offline + sinkron IndexedDB
- [ ] A2 Aksesibilitas: keyboard, label, alt, Lighthouse ≥ 90
- [ ] A3 Koleksi Postman, ≥ 10 automated test, cara test

## URL Production
https://profilku.infinityfree.io/ 

## Video Demo
https://youtu.be/GnY0z929AtQ

## Penggunaan AI
https://claude.ai/artifact/QkY5F79Ax1YrpR7hjyZigN

