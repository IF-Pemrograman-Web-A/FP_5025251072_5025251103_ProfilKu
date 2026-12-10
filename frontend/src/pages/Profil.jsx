// pages/Profil.jsx - halaman publik /u/:username (#16). Simpan, QR, Bagikan, kunjungan ditambah di #19, #21, #22.
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, ApiError, mediaUrl } from '../lib/api.js';
import { initials } from '../lib/initials.js';
import Block from '../components/Block.jsx';

// key={username}: pindah ke profil lain = komponen baru dengan state kosong
export default function ProfilRoute() {
  const { username } = useParams();                    // ambil :username dari alamat
  return <Profil key={username} username={username} />;
}

function Profil({ username }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let batal = false;                                 // cegah mengisi state dari respons yang telat
    api(`/profiles/${username}`)
      .then(res => { if (!batal) setData(res.data); })
      .catch(err => {
        if (batal) return;
        if (err instanceof ApiError && err.status === 404) setError('Profil tidak ditemukan.');
        else setError('Profil gagal dimuat. Periksa koneksi lalu coba lagi.');
      });
    return () => { batal = true; };
  }, [username]);

  useEffect(() => {                                    // warna tema profil dipasang di <body>
    if (!data) return;
    document.body.classList.add(`theme-${data.theme}`);
    document.title = `${data.display_name} · ProfilKu`;
    return () => { document.body.classList.remove(`theme-${data.theme}`); document.title = 'ProfilKu'; };
  }, [data]);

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
        {data.blocks.map(b => <Block key={b.id} block={b} />)}
      </div>
    </article>
  );
}