-- 004_ukuran_dokumen.sql : simpan ukuran PDF (byte) untuk ditampilkan, mis. "1,2 MB"
-- Jalankan sekali di database yang sudah ada, setelah 001, 002, dan 003.
ALTER TABLE blocks
  ADD COLUMN doc_size INT UNSIGNED NULL AFTER doc_name;