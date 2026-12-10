<?php
// api/me.php - profil milik user yang sedang login (#7)
const THEMES = ['indigo', 'hutan', 'senja', 'grafit'];

function fetch_profile(mysqli $conn, int $userId): ?array {
  $s = $conn->prepare("SELECT u.username, p.* FROM users u JOIN profiles p ON p.user_id = u.id WHERE u.id = ?");
  $s->bind_param("i", $userId);
  $s->execute();
  return $s->get_result()->fetch_assoc() ?: null;
}

// GET /api/me
function handle_me(mysqli $conn, array $user): void {
  api_json(200, ['data' => profile_json(fetch_profile($conn, (int)$user['id']))]);
}

// PUT /api/me/profile  {display_name, username, headline, bio, theme, photo_path, photo_alt}
function handle_update_profile(mysqli $conn, array $user): void {
  $in  = read_json();
  $err = [];
  $uid = (int)$user['id'];
  $old = fetch_profile($conn, $uid);

  $name = clean_text($in['display_name'] ?? null, 80, 'display_name', $err);
  if (!$name && !isset($err['display_name'])) $err['display_name'] = 'wajib diisi';

  $username = strtolower(trim((string)($in['username'] ?? $old['username'])));
  if (!preg_match('/^[a-z0-9_]{3,30}$/', $username)) {
    $err['username'] = '3-30 karakter: huruf kecil, angka, atau _';
  }

  $headline = clean_text($in['headline'] ?? null, 80, 'headline', $err);
  $bio      = clean_text($in['bio'] ?? null, 500, 'bio', $err);

  $theme = $in['theme'] ?? 'indigo';
  if (!in_array($theme, THEMES, true)) $err['theme'] = 'pilih: ' . implode(', ', THEMES);

  $photo = $in['photo_path'] ?? null;
  if ($photo !== null && !preg_match('#^uploads/profile_[a-f0-9]{16}\.(jpg|png|webp)$#', (string)$photo)) {
    $err['photo_path'] = 'unggah foto lewat POST /api/media dulu';
  }
  $alt = clean_text($in['photo_alt'] ?? null, 160, 'photo_alt', $err);
  if ($photo && !$alt) $err['photo_alt'] = 'teks alternatif foto wajib diisi';

  if ($err) api_error(422, 'Data tidak valid', $err);

  // Username baru tidak boleh dipakai orang lain -> 409
  if ($username !== $old['username']) {
    $s = $conn->prepare("SELECT id FROM users WHERE username = ? AND id <> ?");
    $s->bind_param("si", $username, $uid);
    $s->execute();
    if ($s->get_result()->fetch_assoc()) {
      api_error(409, 'Username sudah dipakai', ['username' => 'sudah dipakai']);
    }
    $s = $conn->prepare("UPDATE users SET username = ? WHERE id = ?");
    $s->bind_param("si", $username, $uid);
    $s->execute();
  }

  $s = $conn->prepare("UPDATE profiles SET display_name = ?, headline = ?, bio = ?, theme = ?,
                       photo_path = ?, photo_alt = ? WHERE user_id = ?");
  $s->bind_param("ssssssi", $name, $headline, $bio, $theme, $photo, $alt, $uid);
  $s->execute();

  if ($old['photo_path'] && $old['photo_path'] !== $photo) delete_upload($old['photo_path']);

  api_json(200, ['data' => profile_json(fetch_profile($conn, $uid))]);
}