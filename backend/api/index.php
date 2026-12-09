<?php
// api/index.php - front controller: semua request /api/... masuk lewat sini
define('API_MODE', true);

require __DIR__ . '/../config.php';
require __DIR__ . '/lib.php';
require __DIR__ . '/auth.php';
require __DIR__ . '/me.php';
require __DIR__ . '/blocks.php';
require __DIR__ . '/media.php';
require __DIR__ . '/profiles.php';
require __DIR__ . '/visits.php';

// Ambil bagian setelah "/api", misalnya /api/blocks/5 -> /blocks/5
$uri  = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$pos  = strpos($uri, '/api');
$path = rtrim(substr($uri, $pos + 4), '/') ?: '/';

// [metode, pola URL, fungsi handler, wajib login?]
$routes = [
  ['POST',   '#^/auth/register$#',        'handle_register',      false],
  ['POST',   '#^/auth/login$#',           'handle_login',         false],
  ['POST',   '#^/auth/logout$#',          'handle_logout',        true],
  ['GET',    '#^/me$#',                   'handle_me',            true],
  ['PUT',    '#^/me/profile$#',           'handle_update_profile', true],
  ['GET',    '#^/me/blocks$#',            'handle_my_blocks',     true],
  ['GET',    '#^/me/stats$#',             'handle_my_stats',      true],
  ['POST',   '#^/blocks$#',               'handle_create_block',  true],
  ['PUT',    '#^/blocks/(\d+)$#',         'handle_put_block',     true],
  ['PATCH',  '#^/blocks/(\d+)$#',         'handle_patch_block',   true],
  ['DELETE', '#^/blocks/(\d+)$#',         'handle_delete_block',  true],
  ['POST',   '#^/media$#',                'handle_upload',        true],
  ['GET',    '#^/profiles$#',             'handle_list_profiles', false],
  ['GET',    '#^/profiles/([a-z0-9_]+)$#','handle_show_profile',  false],
  ['POST',   '#^/visits$#',               'handle_visit',         false],
];

try {
  $method  = $_SERVER['REQUEST_METHOD'];
  $allowed = [];
  foreach ($routes as [$m, $pattern, $handler, $needAuth]) {
    if (!preg_match($pattern, $path, $match)) continue;
    if ($m !== $method) { $allowed[] = $m; continue; }
    $user = $needAuth ? authenticate($conn) : null;     // 401 kalau token salah/kedaluwarsa
    $args = array_slice($match, 1);                      // isi (\d+) atau username
    $handler($conn, $user, ...$args);
  }
  if ($allowed) {
    header('Allow: ' . implode(', ', $allowed));
    api_error(405, "Metode $method tidak didukung untuk endpoint ini");
  }
  api_error(404, 'Endpoint tidak ditemukan');
} catch (Throwable $ex) {
  error_log($ex);
  api_error(500, 'Terjadi kesalahan pada server');
}