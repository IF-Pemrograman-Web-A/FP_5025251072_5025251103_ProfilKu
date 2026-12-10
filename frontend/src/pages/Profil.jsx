// pages/Profil.jsx - halaman publik /u/:username (#16, #19). QR & Bagikan ditambah di #22, kunjungan di #21.
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, ApiError, mediaUrl } from '../lib/api.js';
import { idbGet, idbPut, idbDelete } from '../lib/idb.js';
import { initials } from '../lib/initials.js';
import Block from '../components/Block.jsx';

// key={username}: pindah ke profil lain = komponen baru dengan state kosong
export default function ProfilRoute() {
  const { username } = useParams();
  return <Profil key={username} username={username} />;
}

function Profil({ username }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);          // #19 kartu ini sudah tersimpan?
  const [msg, setMsg] = useState('');                 // pesan untuk aria-live

  useEffect(() => {
    let batal = false;
    api(`/profiles/${username}`)
      .then(res => { if (!batal) setData(res.data); })
      .catch(err => {
        if (batal) return;
        if (err instanceof ApiError && err.status === 404) setError('Profil tidak ditemukan.');
        else setError('Kamu sedang offline dan profil ini belum pernah dibuka. Coba menu Tersimpan.');
      });
    idbGet('cards', username).then(c => { if (!batal) setSaved(!!c); });   // #19
    return () => { batal = true; };
  }, [username]);

  useEffect(() => {                                    // warna tema profil dipasang di <body>
    if (!data) return;
    document.body.classList.add(`theme-${data.theme}`);
    document.title = `${data.display_name} · ProfilKu`;
    return () => { document.body.classList.remove(`theme-${data.theme}`); document.title = 'ProfilKu'; };
  }, [data]);

  async function toggleSave() {                        // #19 simpan <-> hapus
    if (saved) {
      await idbDelete('cards', username);
      setMsg('Kartu dihapus dari daftar tersimpan.');
    } else {
      await idbPut('cards', { ...data, savedAt: Date.now() });
      setMsg('Kartu tersimpan. Bisa dibuka di menu Tersimpan, juga saat offline.');
    }
    setSaved(!saved);
  }

  if (error) return <h1 className="h4">{error}</h1>;
  if (!data) return <p role="status">Memuat profil...</p>;

  return (
    <article className="mx-auto" style={{ maxWidth: 720 }}>
      <div className="cover rounded-top-4" role="presentation" />
      <div className="px-3 d-flex flex-column gap-2">
        {data.photo_path
          ? <img className="avatar" src={mediaUrl(data.photo_path)} alt={data.photo_alt || ''} />
          : <div className="avatar" aria-hidden="true">{initials(data.display_name)}</div>}
        <h1 className="h3 fw-bold mb-0">{data.display_name}</h1>
        <p className="text-body-secondary mb-0">u/{data.username}{data.headline ? ` · ${data.headline}` : ''}</p>
        {data.bio && <p style={{ whiteSpace: 'pre-line' }}>{data.bio}</p>}
        <div className="d-flex flex-wrap gap-2">
          <button className={`btn btn-sm ${saved ? 'btn-accent' : 'btn-outline-accent'}`} type="button"
            aria-pressed={saved} onClick={toggleSave}>
            {saved ? 'Tersimpan' : 'Simpan'}
          </button>
        </div>
        <p className="small mb-2" aria-live="polite">{msg}</p>
        {data.blocks.map(b => <Block key={b.id} block={b} />)}
      </div>
    </article>
  );
}