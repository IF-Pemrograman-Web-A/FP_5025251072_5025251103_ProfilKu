// pages/Profil.jsx - halaman publik /u/:username (#16, #19, #22). Kunjungan ditambah di #21.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import qrcode from 'qrcode-generator';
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
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState('');
  const qrRef = useRef(null);                                    // #22 elemen <dialog> QR
  const url = new URL('/u/' + username, location.origin).href;   // #22 alamat lengkap untuk QR & Bagikan

  useEffect(() => {
    let batal = false;
    api(`/profiles/${username}`)
      .then(res => { if (!batal) setData(res.data); })
      .catch(err => {
        if (batal) return;
        if (err instanceof ApiError && err.status === 404) setError('Profil tidak ditemukan.');
        else setError('Kamu sedang offline dan profil ini belum pernah dibuka. Coba menu Tersimpan.');
      });
    idbGet('cards', username).then(c => { if (!batal) setSaved(!!c); });
    return () => { batal = true; };
  }, [username]);

  useEffect(() => {
    if (!data) return;
    document.body.classList.add(`theme-${data.theme}`);
    document.title = `${data.display_name} · ProfilKu`;
    return () => { document.body.classList.remove(`theme-${data.theme}`); document.title = 'ProfilKu'; };
  }, [data]);

  // #22 SVG QR hanya dihitung ulang kalau url berubah
  const qrSvg = useMemo(() => {
    const qr = qrcode(0, 'M');                         // 0 = ukuran otomatis, M = koreksi error ~15%
    qr.addData(url);
    qr.make();
    return qr.createSvgTag(6, 8);                      // kotak 6 px, margin putih 8 px
  }, [url]);

  async function toggleSave() {
    if (saved) {
      await idbDelete('cards', username);
      setMsg('Kartu dihapus dari daftar tersimpan.');
    } else {
      await idbPut('cards', { ...data, savedAt: Date.now() });
      setMsg('Kartu tersimpan. Bisa dibuka di menu Tersimpan, juga saat offline.');
    }
    setSaved(!saved);
  }

  async function share() {                             // #22 progressive enhancement
    if (navigator.share) {
      try { await navigator.share({ title: `${data.display_name} di ProfilKu`, url }); } catch { /* dibatalkan */ }
    } else {
      await navigator.clipboard.writeText(url);
      setMsg('Link profil disalin ke clipboard.');
    }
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
          <button className="btn btn-sm btn-outline-secondary" type="button" onClick={() => qrRef.current.showModal()}>QR</button>
          <button className="btn btn-sm btn-outline-secondary" type="button" onClick={share}>Bagikan</button>
        </div>
        <p className="small mb-2" aria-live="polite">{msg}</p>
        {data.blocks.map(b => <Block key={b.id} block={b} />)}
      </div>

      <dialog ref={qrRef} aria-labelledby="qr-title">
        <div className="p-4 text-center d-flex flex-column gap-3">
          <h2 id="qr-title" className="h5 mb-0">Pindai untuk membuka profil</h2>
          {/* SVG buatan library dari URL kita sendiri (bukan data pengguna), jadi aman disisipkan */}
          <div className="bg-white p-2 rounded mx-auto" role="img" aria-label="Kode QR menuju profil ini"
            dangerouslySetInnerHTML={{ __html: qrSvg }} />
          <p className="small text-break mb-0">{url}</p>
          <button className="btn btn-outline-secondary" type="button" onClick={() => qrRef.current.close()}>Tutup</button>
        </div>
      </dialog>
    </article>
  );
}