-- 002_seed.sql : data contoh. Password semua akun: rahasia123
SET NAMES utf8mb4;

INSERT INTO users (id, email, username, password_hash) VALUES
(1, 'nadia@contoh.id', 'nadia', '$2y$10$pHE0oHeLvl1s/WBp/.Ji4ephL585nhiUQbrbNt.H.1fV42MBsPmda'),
(2, 'rizky@contoh.id', 'rizky', '$2y$10$pHE0oHeLvl1s/WBp/.Ji4ephL585nhiUQbrbNt.H.1fV42MBsPmda'),
(3, 'salma@contoh.id', 'salma', '$2y$10$pHE0oHeLvl1s/WBp/.Ji4ephL585nhiUQbrbNt.H.1fV42MBsPmda');

INSERT INTO profiles (user_id, display_name, headline, bio, theme) VALUES
(1, 'Nadia Prameswari', 'Web developer', 'Mahasiswa Informatika. Suka membangun web yang rapi dan mudah diakses.', 'indigo'),
(2, 'Rizky Aditya', 'UI/UX designer', 'Mendesain aplikasi yang mudah dipakai semua orang.', 'hutan'),
(3, 'Salma Wulandari', 'Data analyst', 'Mengubah data jadi cerita yang bisa dipahami.', 'senja');

INSERT INTO blocks (user_id, type, title, content, url, event_at, position, visibility) VALUES
(1, 'about',   'Tentang saya', 'Aktif di himpunan dan suka ikut lomba pengembangan web.', NULL, NULL, 1, 'public'),
(1, 'link',    'Portofolio GitHub', NULL, 'https://github.com', NULL, 2, 'public'),
(1, 'project', 'Todo App PWA', 'Aplikasi todo dengan PHP, MySQL, REST API, dan mode offline.', NULL, NULL, 3, 'public'),
(1, 'agenda',  'Presentasi final lomba', 'Aula Informatika', NULL, '2026-12-20 09:00:00', 4, 'public'),
(1, 'skill',   'Skill', 'PHP, MySQL, JavaScript, PWA', NULL, NULL, 5, 'draft'),
(2, 'about',   'Tentang saya', 'Desainer yang senang riset pengguna.', NULL, NULL, 1, 'public'),
(2, 'skill',   'Skill', 'Figma, Riset, Prototipe', NULL, NULL, 2, 'public'),
(3, 'about',   'Tentang saya', 'Analis data yang suka visualisasi.', NULL, NULL, 1, 'public'),
(3, 'skill',   'Skill', 'Python, SQL, Power BI', NULL, NULL, 2, 'public');
