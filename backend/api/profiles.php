<?php
// api/profiles.php - profil publik & Jelajahi (#16 #18)

// GET /api/profiles?q=kata&sort=nama|terbaru
function handle_list_profiles(mysqli $conn, ?array $user): void {
  $sort = $_GET['sort'] ?? 'nama';
  $orders = ['nama' => 'p.display_name ASC', 'terbaru' => 'p.updated_at DESC'];
  if (!isset($orders[$sort])) api_error(400, "Parameter sort harus 'nama' atau 'terbaru'");

  $q = trim((string)($_GET['q'] ?? ''));
  if (mb_strlen($q) > 50) api_error(400, 'Parameter q maksimal 50 karakter');
  $like = '%' . $q . '%';

  // Cari di nama, username, headline, dan isi blok skill yang publik
  $s = $conn->prepare("
    SELECT u.username, p.*,
           (SELECT b.content FROM blocks b
             WHERE b.user_id = u.id AND b.type = 'skill' AND b.visibility = 'public'
             ORDER BY b.position LIMIT 1) AS skills
    FROM users u JOIN profiles p ON p.user_id = u.id
    WHERE ? = '' OR p.display_name LIKE ? OR u.username LIKE ? OR p.headline LIKE ?
       OR EXISTS (SELECT 1 FROM blocks b WHERE b.user_id = u.id AND b.type = 'skill'
                  AND b.visibility = 'public' AND b.content LIKE ?)
    ORDER BY {$orders[$sort]}
    LIMIT 50");
  $s->bind_param("sssss", $q, $like, $like, $like, $like);
  $s->execute();
  $rows = $s->get_result()->fetch_all(MYSQLI_ASSOC);

  $data = array_map(fn($r) => profile_json($r) + ['skills' => $r['skills']], $rows);
  api_json(200, ['data' => $data, 'count' => count($data)]);
}

// Profil + blok publik (hanya blok visibility public)
function public_profile(mysqli $conn, string $username): ?array {
  $s = $conn->prepare("SELECT u.id AS uid, u.username, p.* FROM users u JOIN profiles p ON p.user_id = u.id WHERE u.username = ?");
  $s->bind_param("s", $username);
  $s->execute();
  $p = $s->get_result()->fetch_assoc();
  if (!$p) return null;

  $s = $conn->prepare("SELECT * FROM blocks WHERE user_id = ? AND visibility = 'public' ORDER BY position, id");
  $s->bind_param("i", $p['uid']);
  $s->execute();
  $p['blocks'] = $s->get_result()->fetch_all(MYSQLI_ASSOC);
  return $p;
}

// GET /api/profiles/{username}
function handle_show_profile(mysqli $conn, ?array $user, string $username): void {
  $p = public_profile($conn, $username);
  if (!$p) api_error(404, "Profil @$username tidak ditemukan");
  api_json(200, ['data' => profile_json($p) + ['blocks' => array_map('block_json', $p['blocks'])]]);
}