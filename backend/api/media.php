<?php
// api/media.php - upload foto profil / foto blok (Deborah, #8)
const MAX_UPLOAD = 2 * 1024 * 1024;     // 2 MB
const IMAGE_TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

// POST /api/media  (multipart/form-data: file, purpose=profile|block)
function handle_upload(mysqli $conn, array $user): void {
  $type = $_SERVER['CONTENT_TYPE'] ?? '';
  if (stripos($type, 'multipart/form-data') !== 0) {
    api_error(415, 'Kirim sebagai multipart/form-data dengan field "file"');
  }
  // File lebih besar dari post_max_size membuat $_FILES kosong
  if (empty($_FILES) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    api_error(413, 'File terlalu besar (maksimal 2 MB)');
  }
  $f = $_FILES['file'] ?? null;
  if (!$f || $f['error'] === UPLOAD_ERR_NO_FILE) api_error(422, 'Data tidak valid', ['file' => 'wajib diisi']);
  if (in_array($f['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $f['size'] > MAX_UPLOAD) {
    api_error(413, 'File terlalu besar (maksimal 2 MB)');
  }
  if ($f['error'] !== UPLOAD_ERR_OK) api_error(400, 'Upload gagal, coba lagi');

  // Cek isi file yang sebenarnya, bukan nama/ekstensinya
  $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
  if (!isset(IMAGE_TYPES[$mime])) api_error(415, 'File harus gambar JPG, PNG, atau WebP');

  $purpose = ($_POST['purpose'] ?? 'block') === 'profile' ? 'profile' : 'block';
  $dir = __DIR__ . '/../uploads';
  if (!is_dir($dir)) mkdir($dir, 0775, true);

  $path = 'uploads/' . $purpose . '_' . bin2hex(random_bytes(8)) . '.' . IMAGE_TYPES[$mime];
  if (!move_uploaded_file($f['tmp_name'], __DIR__ . '/../' . $path)) {
    api_error(500, 'Gagal menyimpan file');
  }
  api_json(201, ['data' => ['path' => $path]]);
}
