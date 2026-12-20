<?php
// api/media.php - upload foto profil / gambar blok / dokumen PDF (Deborah, #8)
const MAX_PROFILE = 2 * 1024 * 1024;    // foto profil sudah di-crop di browser
const MAX_FILE    = 100 * 1024 * 1024;   // lampiran blok (gambar / PDF), batas hosting 100 MB
const IMAGE_TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png'];      // JPG/JPEG dan PNG saja
const DOC_TYPES   = ['application/pdf' => 'pdf'];

// POST /api/media  (multipart/form-data: file, purpose=profile|block|doc)
function handle_upload(mysqli $conn, array $user): void {
  $type = $_SERVER['CONTENT_TYPE'] ?? '';
  if (stripos($type, 'multipart/form-data') !== 0) {
    api_error(415, 'Kirim sebagai multipart/form-data dengan field "file"');
  }
  // File lebih besar dari post_max_size membuat $_FILES dan $_POST kosong
  if (empty($_FILES) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    api_error(413, 'File terlalu besar');
  }

  $purpose = $_POST['purpose'] ?? 'block';
  if (!in_array($purpose, ['profile', 'block', 'doc'], true)) $purpose = 'block';
  $isDoc   = $purpose === 'doc';
  $max     = $purpose === 'profile' ? MAX_PROFILE : MAX_FILE;
  $allowed = $isDoc ? DOC_TYPES : IMAGE_TYPES;
  $maxText = $purpose === 'profile' ? '2 MB' : '100 MB';

  $f = $_FILES['file'] ?? null;
  if (!$f || $f['error'] === UPLOAD_ERR_NO_FILE) api_error(422, 'Data tidak valid', ['file' => 'wajib diisi']);
  // Ditolak oleh batas PHP/hosting (php.ini), yang bisa lebih kecil dari batas kode kita
  if (in_array($f['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
    api_error(413, 'File terlalu besar untuk server ini (maksimal ' . ini_get('upload_max_filesize') . ')');
  }
  if ($f['size'] > $max) api_error(413, "File terlalu besar (maksimal $maxText)");
  if ($f['error'] !== UPLOAD_ERR_OK) api_error(400, 'Upload gagal, coba lagi');

  // Cek isi file yang sebenarnya, bukan nama/ekstensinya
  $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
  if (!isset($allowed[$mime])) {
    api_error(415, $isDoc ? 'Dokumen harus berformat PDF' : 'File harus gambar JPG atau PNG');
  }

  $dir = __DIR__ . '/../uploads';
  if (!is_dir($dir)) mkdir($dir, 0775, true);

  $path = 'uploads/' . $purpose . '_' . bin2hex(random_bytes(8)) . '.' . $allowed[$mime];
  if (!move_uploaded_file($f['tmp_name'], __DIR__ . '/../' . $path)) {
    api_error(500, 'Gagal menyimpan file');
  }
  api_json(201, ['data' => ['path' => $path, 'size' => (int)$f['size']]]);   // size dalam byte
}