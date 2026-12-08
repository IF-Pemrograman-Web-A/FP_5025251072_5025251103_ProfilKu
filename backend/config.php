<?php
// config.php - dibaca semua endpoint API: .env, koneksi database
date_default_timezone_set('Asia/Jakarta');

// Baca file .env (format KEY=VALUE) menjadi array.
// Dicari di folder repo (XAMPP) atau di atas web root, lalu di folder ini (hosting).
function load_env(): array {
  foreach ([__DIR__ . '/../.env', __DIR__ . '/.env'] as $file) {
    if (!is_readable($file)) continue;
    $env = [];
    foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
      $line = trim($line);
      if ($line === '' || $line[0] === '#' || !str_contains($line, '=')) continue;
      [$k, $v] = explode('=', $line, 2);
      $env[trim($k)] = trim(trim($v), "\"'");
    }
    return $env;
  }
  return [];
}
$ENV = load_env();
function env(string $key, ?string $default = null): ?string {
  global $ENV;
  if (array_key_exists($key, $ENV)) return $ENV[$key];
  $v = getenv($key);
  return $v !== false ? $v : $default;
}

define('APP_DEBUG', env('APP_DEBUG', 'false') === 'true');
define('TOKEN_DAYS', max(1, (int)env('TOKEN_DAYS', '7')));
ini_set('display_errors', APP_DEBUG ? '1' : '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
try {
  $conn = new mysqli(
    env('DB_HOST', 'localhost'), env('DB_USER', 'root'), env('DB_PASS', ''),
    env('DB_NAME', 'rupa'), (int)env('DB_PORT', '3306')
  );
  $conn->set_charset('utf8mb4');
  $conn->query("SET time_zone = '+07:00'");
} catch (mysqli_sql_exception $ex) {
  error_log('DB connect failed: ' . $ex->getMessage());
  http_response_code(500);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode(['error' => ['status' => 500, 'message' => 'Koneksi database gagal']]);
  exit;
}
