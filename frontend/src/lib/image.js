// lib/image.js - potong (crop) + kecilkan foto di canvas sebelum diunggah
// Hasilnya selalu JPEG kecil (sisi terpanjang maks. 1024 px), jadi foto 8 MB tetap lolos batas server 2 MB.

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Foto tidak bisa dibaca. Coba format JPG atau PNG.'));
    img.src = src;
  });
}

// area = { x, y, width, height } dalam piksel foto asli (diberikan oleh react-easy-crop)
export async function cropToFile(src, area, maxSide = 1024) {
  const img = await loadImage(src);
  const scale = Math.min(1, maxSide / Math.max(area.width, area.height));   // hanya mengecilkan, tidak membesarkan
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';                                   // PNG transparan jadi putih, bukan hitam
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  return new File([blob], 'foto.jpg', { type: 'image/jpeg' });
}