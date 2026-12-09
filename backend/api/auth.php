<?php
// api/auth.php - registrasi, login, logout dengan Bearer token (#4)

// Buat token baru untuk user: token asli dikirim ke browser, database hanya menyimpan hash-nya
function issue_token(mysqli $conn, int $userId): array {
  $token   = bin2hex(random_bytes(32));                       // 64 karakter acak
  $hash    = hash('sha256', $token);
  $expires = date('Y-m-d H:i:s', strtotime('+' . TOKEN_DAYS . ' days'));

  $s = $conn->prepare("INSERT INTO tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)");
  $s->bind_param("iss", $userId, $hash, $expires);
  $s->execute();

  // Bersihkan token milik user ini yang sudah kedaluwarsa
  $s = $conn->prepare("DELETE FROM tokens WHERE user_id = ? AND expires_at <= NOW()");
  $s->bind_param("i", $userId);
  $s->execute();

  return ['token' => $token, 'expires_at' => iso($expires)];
}

// POST /api/auth/register  {email, username, password, display_name}
function handle_register(mysqli $conn, ?array $user): void {
  $in  = read_json();
  $err = [];

  $email = trim((string)($in['email'] ?? ''));
  if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $err['email'] = 'format email tidak valid';

  $username = strtolower(trim((string)($in['username'] ?? '')));
  if (!preg_match('/^[a-z0-9_]{3,30}$/', $username)) {
    $err['username'] = '3-30 karakter: huruf kecil, angka, atau _';
  }

  $password = (string)($in['password'] ?? '');
  if (strlen($password) < 8) $err['password'] = 'minimal 8 karakter';

  $name = clean_text($in['display_name'] ?? null, 80, 'display_name', $err);
  if (!$name && !isset($err['display_name'])) $err['display_name'] = 'wajib diisi';

  if ($err) api_error(422, 'Data tidak valid', $err);

  // Username/email sudah dipakai -> 409 Conflict
  $s = $conn->prepare("SELECT username, email FROM users WHERE username = ? OR email = ?");
  $s->bind_param("ss", $username, $email);
  $s->execute();
  if ($row = $s->get_result()->fetch_assoc()) {
    $field = $row['username'] === $username ? 'username' : 'email';
    api_error(409, ucfirst($field) . ' sudah dipakai', [$field => 'sudah dipakai']);
  }

  $hash = password_hash($password, PASSWORD_DEFAULT);
  $s = $conn->prepare("INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)");
  $s->bind_param("sss", $email, $username, $hash);
  $s->execute();
  $id = $conn->insert_id;

  $s = $conn->prepare("INSERT INTO profiles (user_id, display_name) VALUES (?, ?)");
  $s->bind_param("is", $id, $name);
  $s->execute();

  api_json(201, ['data' => ['username' => $username] + issue_token($conn, $id)]);
}

// POST /api/auth/login  {username, password}
function handle_login(mysqli $conn, ?array $user): void {
  $in = read_json();
  $username = strtolower(trim((string)($in['username'] ?? '')));
  $password = (string)($in['password'] ?? '');
  if ($username === '' || $password === '') {
    api_error(422, 'Username dan password wajib diisi');
  }

  $s = $conn->prepare("SELECT id, password_hash FROM users WHERE username = ?");
  $s->bind_param("s", $username);
  $s->execute();
  $row = $s->get_result()->fetch_assoc();

  // Pesan sama untuk username salah & password salah (tidak membocorkan mana yang salah)
  if (!$row || !password_verify($password, $row['password_hash'])) {
    api_error(401, 'Username atau password salah');
  }

  api_json(200, ['data' => ['username' => $username] + issue_token($conn, (int)$row['id'])]);
}

// POST /api/auth/logout  -> hanya token yang sedang dipakai yang dihapus
function handle_logout(mysqli $conn, array $user): void {
  $s = $conn->prepare("DELETE FROM tokens WHERE id = ?");
  $s->bind_param("i", $user['token_id']);
  $s->execute();
  api_json(204);
}