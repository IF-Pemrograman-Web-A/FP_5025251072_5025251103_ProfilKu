<?php
// api/blocks.php - CRUD blok konten (Deborah, #10 #11 #12)
const BLOCK_TYPES  = ['about', 'project', 'skill', 'link', 'agenda'];
const VISIBILITIES = ['public', 'draft'];

// Periksa input blok. Hasil: [data_bersih, error_per_field]
function validate_block(array $in): array {
  $out = [];
  $err = [];

  $type = $in['type'] ?? null;
  if (!in_array($type, BLOCK_TYPES, true)) $err['type'] = 'pilih: ' . implode(', ', BLOCK_TYPES);
  $out['type'] = $type;

  $out['title'] = clean_text($in['title'] ?? null, 120, 'title', $err);
  if (!$out['title'] && !isset($err['title'])) $err['title'] = 'wajib diisi';

  $out['content'] = clean_text($in['content'] ?? null, 2000, 'content', $err);

  $url = clean_text($in['url'] ?? null, 255, 'url', $err);
  if ($url && !preg_match('#^https?://#i', $url)) $err['url'] = 'harus diawali http:// atau https://';
  if ($type === 'link' && !$url) $err['url'] = 'blok link wajib punya URL';
  $out['url'] = $url;

  $out['event_at'] = null;
  if ($type === 'agenda') {
    $ts = is_string($in['event_at'] ?? null) ? strtotime($in['event_at']) : false;
    if ($ts === false) $err['event_at'] = 'tanggal & jam agenda wajib (contoh 2026-12-20T09:00)';
    else $out['event_at'] = date('Y-m-d H:i:s', $ts);
  }

  $img = $in['image_path'] ?? null;
  if ($img !== null && !preg_match('#^uploads/block_[a-f0-9]{16}\.(jpg|png|webp)$#', (string)$img)) {
    $err['image_path'] = 'unggah foto lewat POST /api/media dulu';
  }
  $out['image_path'] = $img;
  $out['image_alt']  = clean_text($in['image_alt'] ?? null, 160, 'image_alt', $err);
  if ($img && !$out['image_alt']) $err['image_alt'] = 'teks alternatif foto wajib diisi';

  // Dokumen pendukung (PDF) yang sudah diunggah lewat POST /api/media (purpose=doc)
  $doc = $in['doc_path'] ?? null;
  if ($doc !== null && !preg_match('#^uploads/doc_[a-f0-9]{16}\.pdf$#', (string)$doc)) {
    $err['doc_path'] = 'unggah dokumen lewat POST /api/media dulu';
  }
  $out['doc_path'] = $doc;
  $out['doc_name'] = clean_text($in['doc_name'] ?? null, 160, 'doc_name', $err);
  if ($doc && !$out['doc_name']) $out['doc_name'] = 'Dokumen pendukung';
  if (!$doc) $out['doc_name'] = null;
  
  // Ukuran PDF (byte) dari jawaban POST /api/media, hanya dipakai untuk ditampilkan
  $size = $in['doc_size'] ?? null;
  if ($size !== null && (!is_int($size) || $size < 0)) $err['doc_size'] = 'ukuran dokumen tidak valid';
  $out['doc_size'] = $doc ? $size : null;

  $vis = $in['visibility'] ?? 'public';
  if (!in_array($vis, VISIBILITIES, true)) $err['visibility'] = 'pilih: public atau draft';
  $out['visibility'] = $vis;

  return [$out, $err];
}

// 404 kalau blok tidak ada, 403 kalau bukan milik user ini
function load_block(mysqli $conn, array $user, int $id): array {
  $s = $conn->prepare("SELECT * FROM blocks WHERE id = ?");
  $s->bind_param("i", $id);
  $s->execute();
  $b = $s->get_result()->fetch_assoc();
  if (!$b) api_error(404, "Blok dengan id $id tidak ditemukan");
  if ((int)$b['user_id'] !== (int)$user['id']) api_error(403, 'Kamu hanya boleh mengubah blok milikmu sendiri');
  return $b;
}

// GET /api/me/blocks
function handle_my_blocks(mysqli $conn, array $user): void {
  $s = $conn->prepare("SELECT * FROM blocks WHERE user_id = ? ORDER BY position, id");
  $s->bind_param("i", $user['id']);
  $s->execute();
  $rows = $s->get_result()->fetch_all(MYSQLI_ASSOC);
  api_json(200, ['data' => array_map('block_json', $rows), 'count' => count($rows)]);
}

// POST /api/blocks
function handle_create_block(mysqli $conn, array $user): void {
  [$d, $err] = validate_block(read_json());
  if ($err) api_error(422, 'Data tidak valid', $err);

  $uid = (int)$user['id'];
  $s = $conn->prepare("SELECT COALESCE(MAX(position), 0) + 1 AS next FROM blocks WHERE user_id = ?");
  $s->bind_param("i", $uid);
  $s->execute();
  $pos = (int)$s->get_result()->fetch_assoc()['next'];      // blok baru di urutan paling bawah

  $s = $conn->prepare("INSERT INTO blocks (user_id, type, title, content, url, image_path, image_alt, doc_path, doc_name, doc_size, event_at, position, visibility)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  $s->bind_param("issssssssisis", $uid, $d['type'], $d['title'], $d['content'], $d['url'],
                 $d['image_path'], $d['image_alt'], $d['doc_path'], $d['doc_name'], $d['doc_size'], $d['event_at'], $pos, $d['visibility']);
  $s->execute();

  $id = $conn->insert_id;
  header('Location: /api/blocks/' . $id);
  api_json(201, ['data' => block_json(load_block($conn, $user, $id))]);
}

// PUT /api/blocks/{id} -> ganti seluruh isi blok
function handle_put_block(mysqli $conn, array $user, string $id): void {
  $old = load_block($conn, $user, (int)$id);              // 404 / 403 dicek di sini
  [$d, $err] = validate_block(read_json());
  if ($err) api_error(422, 'Data tidak valid', $err);

  $s = $conn->prepare("UPDATE blocks SET type = ?, title = ?, content = ?, url = ?, image_path = ?,
                       image_alt = ?, doc_path = ?, doc_name = ?, doc_size = ?, event_at = ?, visibility = ? WHERE id = ?");
  $s->bind_param("ssssssssissi", $d['type'], $d['title'], $d['content'], $d['url'], $d['image_path'],
                 $d['image_alt'], $d['doc_path'], $d['doc_name'], $d['doc_size'], $d['event_at'], $d['visibility'], $old['id']);
  $s->execute();

  // File lama dihapus dari folder uploads kalau diganti / dihapus
  if ($old['image_path'] && $old['image_path'] !== $d['image_path']) delete_upload($old['image_path']);
  if ($old['doc_path'] && $old['doc_path'] !== $d['doc_path']) delete_upload($old['doc_path']);
  api_json(200, ['data' => block_json(load_block($conn, $user, (int)$id))]);
}
// PATCH /api/blocks/{id} -> hanya position dan/atau visibility
function handle_patch_block(mysqli $conn, array $user, string $id): void {
  $b  = load_block($conn, $user, (int)$id);
  $in = read_json();
  $err = [];

  $extra = array_diff(array_keys($in), ['position', 'visibility']);
  if ($extra) $err['_'] = 'PATCH hanya menerima position dan visibility';
  if (!$in)   $err['_'] = 'kirim minimal position atau visibility';

  $pos = $b['position'];
  if (array_key_exists('position', $in)) {
    if (!is_int($in['position']) || $in['position'] < 0) $err['position'] = 'harus bilangan bulat >= 0';
    else $pos = $in['position'];
  }
  $vis = $b['visibility'];
  if (array_key_exists('visibility', $in)) {
    if (!in_array($in['visibility'], VISIBILITIES, true)) $err['visibility'] = 'pilih: public atau draft';
    else $vis = $in['visibility'];
  }
  if ($err) api_error(422, 'Data tidak valid', $err);

  $s = $conn->prepare("UPDATE blocks SET position = ?, visibility = ? WHERE id = ?");
  $s->bind_param("isi", $pos, $vis, $b['id']);
  $s->execute();
  api_json(200, ['data' => block_json(load_block($conn, $user, (int)$id))]);
}

// DELETE /api/blocks/{id}
function handle_delete_block(mysqli $conn, array $user, string $id): void {
  $b = load_block($conn, $user, (int)$id);
  $s = $conn->prepare("DELETE FROM blocks WHERE id = ?");
  $s->bind_param("i", $b['id']);
  $s->execute();
  delete_upload($b['image_path']);      // foto dan PDF ikut dihapus dari folder uploads
  delete_upload($b['doc_path']);        // foto ikut dihapus dari folder uploads
  api_json(204);
}
