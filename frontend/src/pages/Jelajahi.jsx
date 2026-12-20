// pages/Jelajahi.jsx - daftar profil publik + pencarian (menu Shared)
import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { api, ApiError } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import ProfileCard from '../components/ProfileCard.jsx';

export default function Jelajahi() {
  const { username } = useAuth();
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('nama');
  const [profiles, setProfiles] = useState([]);
  const [status, setStatus] = useState('Memuat...');

  useEffect(() => {                                     // jalan ulang setiap q atau sort berubah
    const timer = setTimeout(async () => {              // debounce 300 ms
      try {
        // Z–A tidak ada di server: minta A–Z, lalu urutannya dibalik di browser
        const sortServer = sort === 'nama_za' ? 'nama' : sort;
        const res = await api(`/profiles?q=${encodeURIComponent(q)}&sort=${sortServer}`);
        setProfiles(sort === 'nama_za' ? [...res.data].reverse() : res.data);
        setStatus(`${res.data.length} profil ditemukan`);
      } catch (err) {
        setStatus(err instanceof ApiError ? err.message : 'Kamu sedang offline. Buka menu Tersimpan.');
      }
    }, 300);
    return () => clearTimeout(timer);                   // cleanup: batalkan timer lama
  }, [q, sort]);

  return (
    <div className="container-v2 browse-page">
      <div>
        <p className="eyebrow">Direktori mahasiswa</p>
        <h1 className="t-h1">Jelajahi Profil</h1>
      </div>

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

      {/* Jumlah hasil hanya untuk screen reader; yang terlihat cukup kartunya */}
      <p className="visually-hidden" aria-live="polite">{status}</p>

      {profiles.length === 0 && status !== 'Memuat...' ? (
        <p className="browse-empty t-body c-muted">
          {q ? <>Tidak ada profil yang cocok dengan &lsquo;{q}&rsquo;.</> : status}
        </p>
      ) : (
        <div className="card-grid">
          {profiles.map(p => (
            <ProfileCard key={p.username} profile={p} mine={p.username === username}
              to={p.username === username ? '/editor' : `/u/${p.username}`} />
          ))}
        </div>
      )}
    </div>
  );
}