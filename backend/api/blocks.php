<?php
// api/blocks.php - blok konten milik user yang login
// #7: daftar blok milik sendiri. Tambah/edit/hapus blok ditambahkan di #10.

// GET /api/me/blocks -> semua blok milik user (publik & draft), urut posisi
function handle_my_blocks(mysqli $conn, array $user): void {
  $s = $conn->prepare("SELECT * FROM blocks WHERE user_id = ? ORDER BY position, id");
  $s->bind_param("i", $user['id']);
  $s->execute();
  $rows = $s->get_result()->fetch_all(MYSQLI_ASSOC);
  api_json(200, ['data' => array_map('block_json', $rows), 'count' => count($rows)]);
}