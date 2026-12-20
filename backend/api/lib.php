<?php
// api/lib.php - fungsi bantu yang dipakai semua endpoint

// Kirim respons JSON lalu hentikan script
function api_json(int $status, $payload = null): void {
  http_response_code($status);
  if ($payload !== null) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  }
  exit;
}

// Kirim error dengan format seragam: {"error": {"status", "message", "fields"?}}
function api_error(int $status, string $message, array $fields = []): void {
  $err = ['status' => $status, 'message' => $message];
  if ($fields) $err['fields'] = $fields;
  api_json($status, ['error' => $err]);
}

// Baca body JSON. 415 kalau Content-Type salah, 400 kalau kosong/rusak
function read_json(): array {
  $type = $_SERVER['CONTENT_TYPE'] ?? '';
  if (stripos($type, 'application/json') !== 0) {
    api_error(415, 'Content-Type harus application/json');
  }
  $raw = file_get_contents('php://input');
  if (trim($raw) === '') api_error(400, 'Body request kosong');
  $data = json_decode($raw, true);
  if (json_last_error() !== JSON_ERROR_NONE || !is_array($data) || ($data !== [] && array_is_list($data))) {
    api_error(400, 'Body bukan JSON object yang valid');
  }
  return $data;
}

// Ambil token dari header "Authorization: Bearer <token>"
function bearer_token(): ?string {
  $h = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
  if (preg_match('/^Bearer\s+([a-f0-9]{64})$/i', trim($h), $m)) return strtolower($m[1]);
  return null;
}

// Cek token login. 401 kalau tidak ada, salah, atau sudah kedaluwarsa
function authenticate(mysqli $conn): array {
  $token = bearer_token();
  if (!$token) api_error(401, 'Harus login: kirim header Authorization: Bearer <token>');
  $hash = hash('sha256', $token);
  $s = $conn->prepare("SELECT u.id, u.username, u.email, t.id AS token_id
                       FROM tokens t JOIN users u ON u.id = t.user_id
                       WHERE t.token_hash = ? AND t.expires_at > NOW()");
  $s->bind_param("s", $hash);
  $s->execute();
  $user = $s->get_result()->fetch_assoc();
  if (!$user) api_error(401, 'Token tidak valid atau sudah kedaluwarsa, silakan login ulang');
  return $user;
}

// Tanggal MySQL -> ISO 8601 (contoh 2026-12-20T09:00:00+07:00)
function iso(?string $dt): ?string {
  return $dt ? date('c', strtotime($dt)) : null;
}

// Teks opsional: trim, string kosong jadi null
function clean_text($v, int $max, string $field, array &$err): ?string {
  if ($v === null) return null;
  if (!is_string($v)) { $err[$field] = 'harus berupa teks'; return null; }
  $v = trim($v);
  if (mb_strlen($v) > $max) { $err[$field] = "maksimal $max karakter"; return null; }
  return $v === '' ? null : $v;
}

// Hapus file di folder uploads (hanya nama file buatan kita sendiri)
function delete_upload(?string $path): void {
  if ($path && preg_match('#^uploads/[a-z]+_[a-f0-9]{16}\.(jpg|png|webp)$#', $path)) {
    $full = __DIR__ . '/../' . $path;
    if (is_file($full)) unlink($full);
  }
}

// Bentuk JSON profil & blok (dipakai me.php, blocks.php, profiles.php)
function profile_json(array $r): array {
  return [
    'username'     => $r['username'],
    'display_name' => $r['display_name'],
    'headline'     => $r['headline'],
    'bio'          => $r['bio'],
    'photo_path'   => $r['photo_path'],
    'photo_alt'    => $r['photo_alt'],
    'theme'        => $r['theme'],
    'updated_at'   => iso($r['updated_at']),
  ];
}
function block_json(array $r): array {
  return [
    'id'         => (int)$r['id'],
    'type'       => $r['type'],
    'title'      => $r['title'],
    'content'    => $r['content'],
    'url'        => $r['url'],
    'image_path' => $r['image_path'],
    'image_alt'  => $r['image_alt'],
    'doc_path'   => $r['doc_path'] ?? null,
    'doc_name'   => $r['doc_name'] ?? null,
    'doc_size'   => isset($r['doc_size']) ? (int)$r['doc_size'] : null,
    'event_at'   => iso($r['event_at']),
    'position'   => (int)$r['position'],
    'visibility' => $r['visibility'],
  ];
}