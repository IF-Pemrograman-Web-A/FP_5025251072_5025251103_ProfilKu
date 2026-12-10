// pages/Jelajahi.jsx - daftar profil publik + pencarian (menu Shared)
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
        const res = await api(`/profiles?q=${encodeURIComponent(q)}&sort=${sort}`);
        setProfiles(res.data);
        setStatus(`${res.data.length} profil ditemukan`);
      } catch (err) {
        setStatus(err instanceof ApiError ? err.message : 'Kamu sedang offline. Buka menu Tersimpan.');
      }
    }, 300);
    return () => clearTimeout(timer);                   // cleanup: batalkan timer lama
  }, [q, sort]);

  return (
    <>
      <h1 className="h3 fw-bold">Jelajahi profil</h1>
      <form role="search" className="row g-2 my-3" onSubmit={(e) => e.preventDefault()}>
        <div className="col-md-8">
          <label className="visually-hidden" htmlFor="q">Cari nama, peran, atau skill</label>
          <input id="q" className="form-control" placeholder="Cari nama, peran, atau skill" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="col-md-4">
          <label className="visually-hidden" htmlFor="sort">Urutkan</label>
          <select id="sort" className="form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="nama">Nama A-Z</option>
            <option value="terbaru">Terbaru diperbarui</option>
          </select>
        </div>
      </form>
      <p className="small text-body-secondary" aria-live="polite">{status}</p>
      <div className="row g-3">
        {profiles.map(p => (
          <div className="col-md-6 col-lg-4" key={p.username}>
            <ProfileCard profile={p} mine={p.username === username}>
              {p.username === username
                ? <Link className="btn btn-sm btn-outline-primary" to="/editor">Edit</Link>
                : <Link className="btn btn-sm btn-primary" to={`/u/${p.username}`}>Lihat profil</Link>}
            </ProfileCard>
          </div>
        ))}
      </div>
    </>
  );
}