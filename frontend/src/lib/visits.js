// lib/visits.js - catat kunjungan halaman (blockId null) atau klik link (blockId terisi) (#21)
export function recordVisit(username, blockId = null) {
  fetch('/api/visits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, block_id: blockId }),
    keepalive: true,                     // tetap terkirim walau halaman sudah berpindah
  }).catch(() => {});                    // offline: abaikan
}