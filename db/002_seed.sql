-- Password semua akun: rahasia123. Boleh dijalankan ulang.
SET NAMES utf8mb4;

-- 0. Bersihkan akun contoh ini kalau sudah pernah dibuat
5  DELETE FROM blocks   WHERE user_id IN (SELECT id FROM users WHERE username IN ('nadia','rizky','salma','aurel','bima','citra','dimas','eka','fajar','gita','zaki'));
6  DELETE FROM profiles WHERE user_id IN (SELECT id FROM users WHERE username IN ('nadia','rizky','salma','aurel','bima','citra','dimas','eka','fajar','gita','zaki'));
7  DELETE FROM users    WHERE username IN ('nadia','rizky','salma','aurel','bima','citra','dimas','eka','fajar','gita','zaki');

-- 1. aurel (Grafit): nama panjang, banyak tautan, 2 proyek, agenda, blok draft
INSERT INTO users (email, username, password_hash) VALUES
('aurel@contoh.id', 'aurel', '$2y$10$pHE0oHeLvl1s/WBp/.Ji4ephL585nhiUQbrbNt.H.1fV42MBsPmda');
SET @u = LAST_INSERT_ID();
INSERT INTO profiles (user_id, display_name, headline, bio, theme) VALUES
(@u, 'Aurelia Kusumawardhani Putri', 'Full-stack developer & mentor bootcamp',
 'Membangun aplikasi web dari ide sampai deploy.\nSekarang aktif mengajar React dan PHP untuk pemula.', 'grafit');
INSERT INTO blocks (user_id, type, title, content, url, event_at, position, visibility) VALUES
(@u, 'about',   'Tentang saya', 'Lulusan bootcamp yang sekarang balik jadi mentor. Senang membantu orang menulis kode pertamanya.', NULL, NULL, 1, 'public'),
(@u, 'project', 'ProfilKu', 'Aplikasi halaman profil dengan React, PHP native, dan MySQL. Bisa dibuka offline sebagai PWA.', NULL, NULL, 2, 'public'),
(@u, 'link',    'GitHub', NULL, 'https://github.com', NULL, 3, 'public'),
(@u, 'link',    'LinkedIn', NULL, 'https://www.linkedin.com', NULL, 4, 'public'),
(@u, 'project', 'Kasir Warung', 'Aplikasi kasir sederhana untuk UMKM: stok barang, transaksi harian, dan laporan bulanan.', NULL, NULL, 5, 'public'),
(@u, 'link',    'Portofolio', NULL, 'https://example.com', NULL, 6, 'public'),
(@u, 'skill',   'Skill', 'React, PHP, MySQL, REST API, Git, Figma', NULL, NULL, 7, 'public'),
(@u, 'agenda',  'Kelas React untuk pemula', 'Online lewat Zoom', NULL, '2027-01-16 10:00:00', 8, 'public'),
(@u, 'about',   'Catatan pribadi', 'Blok ini draft, jadi tidak boleh muncul di halaman publik.', NULL, NULL, 9, 'draft');

-- 2. bima (Hutan): profil lengkap biasa
INSERT INTO users (email, username, password_hash) VALUES
('bima@contoh.id', 'bima', '$2y$10$pHE0oHeLvl1s/WBp/.Ji4ephL585nhiUQbrbNt.H.1fV42MBsPmda');
SET @u = LAST_INSERT_ID();
INSERT INTO profiles (user_id, display_name, headline, bio, theme) VALUES
(@u, 'Bima Sakti', 'Mobile developer (Flutter)', 'Membuat aplikasi Android dan iOS dari satu kode.', 'hutan');
INSERT INTO blocks (user_id, type, title, content, url, event_at, position, visibility) VALUES
(@u, 'about',   'Tentang saya', 'Suka aplikasi yang ringan dan cepat, bahkan di HP murah.', NULL, NULL, 1, 'public'),
(@u, 'project', 'Jadwal Kuliah', 'Aplikasi pengingat jadwal kuliah dengan notifikasi 15 menit sebelum kelas.', NULL, NULL, 2, 'public'),
(@u, 'skill',   'Skill', 'Flutter, Dart, Firebase', NULL, NULL, 3, 'public'),
(@u, 'link',    'Play Store', NULL, 'https://play.google.com', NULL, 4, 'public');

-- 3. citra (Senja): TANPA peran, bio, dan blok -> uji kartu & profil kosong
INSERT INTO users (email, username, password_hash) VALUES
('citra@contoh.id', 'citra', '$2y$10$pHE0oHeLvl1s/WBp/.Ji4ephL585nhiUQbrbNt.H.1fV42MBsPmda');
SET @u = LAST_INSERT_ID();
INSERT INTO profiles (user_id, display_name, headline, bio, theme) VALUES
(@u, 'Citra Lestari', '', '', 'senja');

-- 4. dimas (Indigo): dua kegiatan mendatang
INSERT INTO users (email, username, password_hash) VALUES
('dimas@contoh.id', 'dimas', '$2y$10$pHE0oHeLvl1s/WBp/.Ji4ephL585nhiUQbrbNt.H.1fV42MBsPmda');
SET @u = LAST_INSERT_ID();
INSERT INTO profiles (user_id, display_name, headline, bio, theme) VALUES
(@u, 'Dimas Pratama', 'Mahasiswa Teknik Biomedik', 'Tertarik pada alat kesehatan yang terjangkau.', 'indigo');
INSERT INTO blocks (user_id, type, title, content, url, event_at, position, visibility) VALUES
(@u, 'about',  'Tentang saya', 'Sedang mengembangkan sensor detak jantung berbasis mikrokontroler.', NULL, NULL, 1, 'public'),
(@u, 'agenda', 'Seminar alat kesehatan', 'Gedung Riset Lantai 3', NULL, '2027-01-09 13:00:00', 2, 'public'),
(@u, 'agenda', 'Pameran inovasi mahasiswa', 'Hall Utama Kampus', NULL, '2027-02-03 09:30:00', 3, 'public');

-- 5. eka (Grafit): skill sangat banyak -> chip turun baris
INSERT INTO users (email, username, password_hash) VALUES
('eka@contoh.id', 'eka', '$2y$10$pHE0oHeLvl1s/WBp/.Ji4ephL585nhiUQbrbNt.H.1fV42MBsPmda');
SET @u = LAST_INSERT_ID();
INSERT INTO profiles (user_id, display_name, headline, bio, theme) VALUES
(@u, 'Eka Putri Ramadhani', 'Machine learning engineer', 'Melatih model, lalu membuatnya benar-benar dipakai orang.', 'grafit');
INSERT INTO blocks (user_id, type, title, content, url, event_at, position, visibility) VALUES
(@u, 'skill',   'Skill', 'Python, PyTorch, TensorFlow, scikit-learn, Pandas, NumPy, SQL, Docker, FastAPI, Git, Linux, OpenCV, Power BI, Statistika, Komunikasi', NULL, NULL, 1, 'public'),
(@u, 'project', 'Deteksi Kantuk Pengemudi', 'Model computer vision yang memberi peringatan sebelum pengemudi tertidur.', NULL, NULL, 2, 'public');

-- 6. fajar (Hutan): teks panjang beberapa paragraf
INSERT INTO users (email, username, password_hash) VALUES
('fajar@contoh.id', 'fajar', '$2y$10$pHE0oHeLvl1s/WBp/.Ji4ephL585nhiUQbrbNt.H.1fV42MBsPmda');
SET @u = LAST_INSERT_ID();
INSERT INTO profiles (user_id, display_name, headline, bio, theme) VALUES
(@u, 'Fajar Nugroho', 'Ketua Himpunan Mahasiswa Informatika', 'Organisasi, acara, dan sedikit ngoding.', 'hutan');
INSERT INTO blocks (user_id, type, title, content, url, event_at, position, visibility) VALUES
(@u, 'about', 'Tentang saya',
 'Saya mulai aktif di himpunan sejak semester dua. Awalnya hanya jadi panitia konsumsi, lalu pelan-pelan belajar mengelola acara besar.\n\nSekarang saya fokus membuat program kerja yang benar-benar membantu mahasiswa baru: kelas dasar pemrograman, mentoring tugas besar, dan forum berbagi pengalaman magang.\n\nDi luar organisasi, saya suka membuat bot kecil untuk mengotomatiskan pekerjaan yang berulang.',
 NULL, NULL, 1, 'public'),
(@u, 'skill', 'Skill', 'Manajemen acara, Public speaking, Python', NULL, NULL, 2, 'public');

-- 7. gita (Senja): banyak tautan -> tombol turun baris
INSERT INTO users (email, username, password_hash) VALUES
('gita@contoh.id', 'gita', '$2y$10$pHE0oHeLvl1s/WBp/.Ji4ephL585nhiUQbrbNt.H.1fV42MBsPmda');
SET @u = LAST_INSERT_ID();
INSERT INTO profiles (user_id, display_name, headline, bio, theme) VALUES
(@u, 'Gita Maharani', 'Content writer & copywriter', 'Menulis kata-kata yang membuat orang berhenti menggulir.', 'senja');
INSERT INTO blocks (user_id, type, title, content, url, event_at, position, visibility) VALUES
(@u, 'about', 'Tentang saya', 'Menulis untuk brand lokal, blog teknologi, dan media sosial kampus.', NULL, NULL, 1, 'public'),
(@u, 'link',  'Blog pribadi', NULL, 'https://example.com', NULL, 2, 'public'),
(@u, 'link',  'Medium', NULL, 'https://medium.com', NULL, 3, 'public'),
(@u, 'link',  'Instagram', NULL, 'https://www.instagram.com', NULL, 4, 'public'),
(@u, 'link',  'LinkedIn', NULL, 'https://www.linkedin.com', NULL, 5, 'public');

-- 8. zaki (Indigo): huruf Z untuk uji urutan A-Z / Z-A
INSERT INTO users (email, username, password_hash) VALUES
('zaki@contoh.id', 'zaki', '$2y$10$pHE0oHeLvl1s/WBp/.Ji4ephL585nhiUQbrbNt.H.1fV42MBsPmda');
SET @u = LAST_INSERT_ID();
INSERT INTO profiles (user_id, display_name, headline, bio, theme) VALUES
(@u, 'Zaki Ramadhan', 'Game developer', 'Membuat game puzzle kecil yang bisa dimainkan di browser.', 'indigo');
INSERT INTO blocks (user_id, type, title, content, url, event_at, position, visibility) VALUES
(@u, 'project', 'Lorong Cahaya', 'Game puzzle memantulkan sinar laser lewat cermin untuk membuka pintu.', NULL, NULL, 1, 'public'),
(@u, 'skill',   'Skill', 'JavaScript, Canvas API, Godot', NULL, NULL, 2, 'public');