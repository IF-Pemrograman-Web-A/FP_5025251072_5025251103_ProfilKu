// pages/Tersimpan.jsx - kartu tersimpan dari IndexedDB (bisa dibuka offline)
import { useEffect, useState } from 'react';
import { Search, Trash2, WifiOff } from 'lucide-react';
import { idbAll, idbDelete } from '../lib/idb.js';
import ProfileCard from '../components/ProfileCard.jsx';

export default function Tersimpan() {
  const [cards, setCards] = useState(null);             // null = belum selesai dibaca dari IndexedDB
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('terbaru');
  const [online, setOnline] = useState(navigator.onLine);
  const [status, setStatus] = useState('');

  useEffect(() => { idbAll('cards').then(setCards); }, []);

  useEffect(() => {                                     // pantau koneksi internet
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  async function hapus(c) {
    await idbDelete('cards', c.username);
    setCards(prev => prev.filter(x => x.username !== c.username));
    setStatus(`${c.display_name} dihapus dari Tersimpan.`);
  }

  // Pencarian + urutan dikerjakan di browser, karena datanya ada di perangkat ini
  const kata = q.trim().toLowerCase();
  const tampil = (cards || [])
    .filter(c => [c.display_name, c.username, c.headline].some(v => (v || '').toLowerCase().includes(kata)))
    .sort((a, b) => {
      if (sort === 'terbaru') return b.savedAt - a.savedAt;
      const banding = (a.display_name || '').localeCompare(b.display_name || '', 'id');
      return sort === 'nama_za' ? -banding : banding;
    });

  return (
    <div className="container-v2 browse-page">
      <div>
        <p className="eyebrow">Di perangkat ini</p>
        <h1 className="t-h1">Profil Tersimpan</h1>
      </div>

      {!online && (
        <div className="alert-v2 info" role="status">
          <WifiOff size={20} strokeWidth={2} aria-hidden="true" />
          <span>Kamu sedang offline. Profil yang sudah disimpan tetap bisa dibuka.</span>
        </div>
      )}

      <form role="search" className="browse-controls" onSubmit={(e) => e.preventDefault()}>
        <div className="browse-search">
          <label className="form-label" htmlFor="q">Cari profil</label>
          <div className="input-icon">
            <Search size={20} strokeWidth={2} aria-hidden="true" />
            <input id="q" className="form-control" type="search" placeholder="Cari nama, username, atau peran"
              value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div className="browse-sort">
          <label className="form-label" htmlFor="sort">Urutkan</label>
          <select id="sort" className="form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="nama">Nama (A–Z)</option>
            <option value="nama_za">Nama (Z–A)</option>
            <option value="terbaru">Terbaru</option>
          </select>
        </div>
      </form>

      <p className="visually-hidden" aria-live="polite">{status || `${tampil.length} profil tersimpan`}</p>

      {cards === null ? null : cards.length === 0 ? (
        <p className="browse-empty t-body c-muted">
          Belum ada profil tersimpan. Buka profil lalu klik <strong>Simpan profil</strong>.
        </p>
      ) : tampil.length === 0 ? (
        <p className="browse-empty t-body c-muted">Tidak ada profil yang cocok dengan &lsquo;{q}&rsquo;.</p>
      ) : (
        <div className="card-grid">
          {tampil.map(c => (
            <ProfileCard key={c.username} profile={c} to={`/u/${c.username}`}>
              <button className="icon-btn hapus" type="button" title="Hapus dari Tersimpan" onClick={() => hapus(c)}>
                <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
                <span className="visually-hidden">Hapus {c.display_name} dari Tersimpan</span>
              </button>
            </ProfileCard>
          ))}
        </div>
      )}
    </div>
  );
}