// lib/idb.js - pembungkus kecil IndexedDB (dipakai editor, profil publik, Tersimpan)
// Store: drafts (draft editor), cards (kartu tersimpan), queue (antrean offline), reminders (pengingat agenda)
const DB_NAME = 'ProfilKu';
const DB_VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {           // dijalankan sekali saat database dibuat / versinya naik
      const db = req.result;
      db.createObjectStore('drafts', { keyPath: 'key' });
      db.createObjectStore('cards', { keyPath: 'username' });
      db.createObjectStore('queue', { keyPath: 'id', autoIncrement: true });
      db.createObjectStore('reminders', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Jalankan satu operasi pada store, hasilnya dibungkus Promise
async function idb(store, mode, action) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = action(tx.objectStore(store));
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error);
  });
}

export const idbGet    = (store, key) => idb(store, 'readonly',  s => s.get(key));
export const idbAll    = (store)      => idb(store, 'readonly',  s => s.getAll());
export const idbPut    = (store, val) => idb(store, 'readwrite', s => s.put(val));
export const idbDelete = (store, key) => idb(store, 'readwrite', s => s.delete(key));