// pages/Profil.jsx - halaman publik /u/:username (#16, #19, #21, #22)
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import qrcode from 'qrcode-generator';
import { Bookmark, BookmarkCheck, ExternalLink, Share2, WifiOff } from 'lucide-react';
import { api, ApiError, mediaUrl } from '../lib/api.js';
import { idbGet, idbPut, idbDelete } from '../lib/idb.js';
import { initials } from '../lib/initials.js';
import { recordVisit } from '../lib/visits.js';
import Block from '../components/Block.jsx';
import NotFound from '../components/NotFound.jsx';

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
  const url = new URL('/u/' + username, location.origin).href;

  useEffect(() => {
    let batal = false;
    api(`/profiles/${username}`)
      .then(res => { if (!batal) setData(res.data); })
      .catch(err => {
        if (batal) return;
        if (err instanceof ApiError && err.status === 404) setError('404');
        else setError('Kamu sedang offline dan profil ini belum pernah dibuka. Coba menu Tersimpan.');
      });
    idbGet('cards', username).then(c => { if (!batal) setSaved(!!c); });
    recordVisit(username);                             // #21 catat satu kunjungan
    return () => { batal = true; };
  }, [username]);

  useEffect(() => {
    if (!data) return;
    document.body.classList.add(`theme-${data.theme}`);
    document.title = `${data.display_name} · ProfilKu`;
    return () => { document.body.classList.remove(`theme-${data.theme}`); document.title = 'ProfilKu'; };
  }, [data]);

  const qrSvg = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    return qr.createSvgTag(4, 0);       // margin 0: jarak sudah diberi oleh kotak QR putih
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

  async function share() {
    if (navigator.share) {
      try { await navigator.share({ title: `${data.display_name} di ProfilKu`, url }); } catch { /* dibatalkan */ }
    } else {
      await navigator.clipboard.writeText(url);
      setMsg('Link profil disalin ke clipboard.');
    }
  }

  if (error === '404') return <NotFound />;
  if (error) return (
    <div className="container-v2 browse-page">
      <h1 className="t-h2 mb-0">Profil belum bisa dibuka</h1>
      <div className="alert-v2 info" role="status">
        <WifiOff size={20} strokeWidth={2} aria-hidden="true" /><span>{error}</span>
      </div>
    </div>
  );
  if (!data) return <div className="container-v2 py-5"><p role="status">Memuat profil...</p></div>;

  const bagian = susunBagian(data.blocks);

  return (
    <article className="profile">
      {/* 1. HERO */}
      <section className="profile-hero" aria-label="Identitas">
        <div className="container-v2 hero-inner">
          {data.photo_path
            ? <img className="hero-photo" src={mediaUrl(data.photo_path)} alt={data.photo_alt || ''} />
            : <div className="hero-photo hero-initials" aria-hidden="true">{initials(data.display_name)}</div>}

          <div className="hero-id">
            <p className="t-label hero-username">u/{data.username}</p>
            <h1 className="t-display">{data.display_name}</h1>
            {data.headline && <p className="t-role c-muted">{data.headline}</p>}
            {data.bio && <p className="t-body-l hero-bio">{data.bio}</p>}
            <div className="hero-actions">
              <button className="btn btn-accent" type="button" onClick={share}>
                <Share2 size={18} strokeWidth={2} aria-hidden="true" /> Bagikan
              </button>
              <button className="btn btn-outline-accent" type="button" aria-pressed={saved} onClick={toggleSave}>
                {saved
                  ? <BookmarkCheck size={18} strokeWidth={2} aria-hidden="true" />
                  : <Bookmark size={18} strokeWidth={2} aria-hidden="true" />}
                {saved ? 'Tersimpan' : 'Simpan profil'}
              </button>
            </div>
            <p className="t-small hero-msg" aria-live="polite">{msg}</p>
          </div>

          <figure className="qr-box">
            {/* SVG buatan library dari URL kita sendiri (bukan data pengguna), jadi aman disisipkan */}
            <div className="qr-img" role="img" aria-label={`Kode QR menuju ${url}`}
              dangerouslySetInnerHTML={{ __html: qrSvg }} />
            <figcaption className="t-label-s">Kode QR profil</figcaption>
          </figure>
        </div>
      </section>

      {/* 2-7. BAGIAN BLOK: latar selang-seling putih / abu */}
      {bagian.map((s, i) => (
        <section key={s.key} className={`profile-section ${i % 2 === 0 ? 'is-surface' : 'is-page'}`}>
          <div className="container-v2">
            {s.kind === 'links'
              ? <Tautan links={s.items} onLinkClick={(id) => recordVisit(username, id)} />
              : <Block block={s.block} owner={data} url={url} onMessage={setMsg} />}
          </div>
        </section>
      ))}

      {/* 8. FOOTER */}
      <footer className="profile-footer">
        <p className="t-small c-muted mb-0">© 2026 ProfilKu</p>
      </footer>
    </article>
  );
}

// Susun bagian halaman: blok tampil sesuai urutan pemilik,
// tapi semua blok Link digabung jadi SATU bagian "Tautan" di posisi Link pertama.
function susunBagian(blocks) {
  const hasil = [];
  let tautan = null;
  for (const b of blocks) {
    if (b.type === 'link') {
      if (!tautan) {
        tautan = { kind: 'links', key: 'tautan', items: [] };
        hasil.push(tautan);
      }
      tautan.items.push(b);
    } else {
      hasil.push({ kind: 'block', key: b.id, block: b });
    }
  }
  return hasil;
}

// Bagian "Tautan": judul tanpa eyebrow + deretan tombol outline (#21: klik link tetap dicatat)
function Tautan({ links, onLinkClick }) {
  return (
    <>
      <h2 className="t-h2 section-title">Tautan</h2>
      <ul className="link-row">
        {links.map(b => (
          <li key={b.id}>
            <a className="btn btn-outline-accent" href={b.url} target="_blank" rel="noopener"
              onClick={() => onLinkClick(b.id)}>
              {b.title}
              <ExternalLink size={16} strokeWidth={2} aria-hidden="true" />
              <span className="visually-hidden"> (membuka tab baru)</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}