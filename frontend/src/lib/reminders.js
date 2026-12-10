// lib/reminders.js - pengingat agenda 15 menit sebelum acara (#20)
import { idbAll, idbDelete, idbGet, idbPut } from './idb.js';

const BEFORE = 15 * 60 * 1000;               // 15 menit dalam milidetik
const timers = new Map();                    // id pengingat -> timer, supaya tidak dobel

async function show(r) {
  const title = `${r.owner}: ${r.title}`;
  const options = { body: 'Dimulai 15 menit lagi', icon: '/icon-192.png', tag: r.id, data: { url: r.url } };
  const reg = await navigator.serviceWorker?.getRegistration();
  if (reg) reg.showNotification(title, options);   // lewat Service Worker (wajib di Android)
  else new Notification(title, options);           // cadangan saat npm run dev (SW belum aktif)
  await idbDelete('reminders', r.id);
}

// Jadwalkan ulang semua pengingat yang tersimpan. Hanya berjalan selama ProfilKu terbuka.
export async function scheduleAll() {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  for (const r of await idbAll('reminders')) {
    const at = new Date(r.at).getTime();
    const wait = at - BEFORE - Date.now();
    clearTimeout(timers.get(r.id));
    if (at < Date.now()) await idbDelete('reminders', r.id);           // acara sudah lewat
    else if (wait <= 0) show(r);                                       // sudah masuk 15 menit terakhir
    else if (wait < 24 * 60 * 60 * 1000) timers.set(r.id, setTimeout(() => show(r), wait));
  }
}

export const isReminded = async (id) => !!(await idbGet('reminders', id));

// Dipanggil saat tombol Ingatkan ditekan: minta izin, simpan, jadwalkan
export async function addReminder(r) {
  if (!('Notification' in window)) throw new Error('Browser ini tidak mendukung notifikasi.');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Izin notifikasi ditolak. Aktifkan di pengaturan browser.');
  await idbPut('reminders', r);
  await scheduleAll();
}