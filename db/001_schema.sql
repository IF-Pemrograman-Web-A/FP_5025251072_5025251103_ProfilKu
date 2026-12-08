-- 001_schema.sql : struktur tabel rupa
-- Jalankan di phpMyAdmin: buat database `rupa`, pilih, lalu tab Import.
SET NAMES utf8mb4;

CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(120) NOT NULL UNIQUE,
  username      VARCHAR(30)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Token login: satu baris = satu sesi login di satu perangkat
CREATE TABLE tokens (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  token_hash  CHAR(64) NOT NULL UNIQUE,      -- SHA-256 dari token, token asli tidak disimpan
  expires_at  DATETIME NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE profiles (
  user_id      INT PRIMARY KEY,
  display_name VARCHAR(80)  NOT NULL,
  headline     VARCHAR(80)  NULL,
  bio          TEXT         NULL,
  photo_path   VARCHAR(255) NULL,
  photo_alt    VARCHAR(160) NULL,
  theme        ENUM('indigo','hutan','senja','grafit') NOT NULL DEFAULT 'indigo',
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE blocks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  type        ENUM('about','project','skill','link','agenda') NOT NULL,
  title       VARCHAR(120) NOT NULL,
  content     TEXT         NULL,
  url         VARCHAR(255) NULL,
  image_path  VARCHAR(255) NULL,
  image_alt   VARCHAR(160) NULL,
  event_at    DATETIME     NULL,
  position    INT          NOT NULL DEFAULT 0,
  visibility  ENUM('public','draft') NOT NULL DEFAULT 'public',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX (user_id, position)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE visits (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  profile_user_id INT NOT NULL,
  block_id        INT NULL,
  visited_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (profile_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (block_id) REFERENCES blocks(id) ON DELETE SET NULL,
  INDEX (profile_user_id, visited_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;