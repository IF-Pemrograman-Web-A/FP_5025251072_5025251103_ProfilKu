<?php
// api/visits.php - catat kunjungan & klik link, statistik 7 hari (#21)

// POST /api/visits  {username, block_id?}
function handle_visit(mysqli $conn, ?array $user): void {
  $in = read_json();
  $username = (string)($in['username'] ?? '');

  $s = $conn->prepare("SELECT id FROM users WHERE username = ?");
  $s->bind_param("s", $username);
  $s->execute();
  $owner = $s->get_result()->fetch_assoc();
  if (!$owner) api_error(404, 'Profil tidak ditemukan');

  $blockId = $in['block_id'] ?? null;
  if ($blockId !== null) {
    if (!is_int($blockId)) api_error(422, 'Data tidak valid', ['block_id' => 'harus angka']);
    $s = $conn->prepare("SELECT id FROM blocks WHERE id = ? AND user_id = ? AND visibility = 'public'");
    $s->bind_param("ii", $blockId, $owner['id']);
    $s->execute();
    if (!$s->get_result()->fetch_assoc()) api_error(422, 'Data tidak valid', ['block_id' => 'bukan blok publik profil ini']);
  }

  $s = $conn->prepare("INSERT INTO visits (profile_user_id, block_id) VALUES (?, ?)");
  $s->bind_param("ii", $owner['id'], $blockId);
  $s->execute();
  api_json(201, ['data' => ['recorded' => true]]);
}

// GET /api/me/stats -> kunjungan & klik per hari, 7 hari terakhir (wajib login)
function handle_my_stats(mysqli $conn, array $user): void {
  $s = $conn->prepare("
    SELECT DATE(visited_at) AS day,
           SUM(block_id IS NULL)     AS views,
           SUM(block_id IS NOT NULL) AS clicks
    FROM visits
    WHERE profile_user_id = ? AND visited_at >= CURDATE() - INTERVAL 6 DAY
    GROUP BY DATE(visited_at)");
  $s->bind_param("i", $user['id']);
  $s->execute();
  $byDay = [];
  foreach ($s->get_result()->fetch_all(MYSQLI_ASSOC) as $r) $byDay[$r['day']] = $r;

  // Isi 7 hari lengkap, hari tanpa kunjungan = 0
  $days = [];
  for ($i = 6; $i >= 0; $i--) {
    $d = date('Y-m-d', strtotime("-$i day"));
    $days[] = ['date' => $d, 'views' => (int)($byDay[$d]['views'] ?? 0), 'clicks' => (int)($byDay[$d]['clicks'] ?? 0)];
  }
  api_json(200, ['data' => [
    'days'   => $days,
    'views'  => array_sum(array_column($days, 'views')),
    'clicks' => array_sum(array_column($days, 'clicks')),
  ]]);
}