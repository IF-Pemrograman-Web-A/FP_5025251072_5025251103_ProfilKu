// lib/format.js - format angka & tanggal untuk tampilan
export function formatSize(bytes) {
  if (!bytes) return 'PDF';
  const mb = bytes / 1024 / 1024;
  if (mb >= 1) return `${mb.toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatTanggal(iso) {
  const d = new Date(iso);
  const opsi = { timeZone: 'Asia/Jakarta' };
  const tgl = d.toLocaleDateString('id-ID', { ...opsi, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const jam = d.toLocaleTimeString('id-ID', { ...opsi, hour: '2-digit', minute: '2-digit' });
  return `${tgl} · ${jam} WIB`;
}