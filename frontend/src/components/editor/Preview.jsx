// components/editor/Preview.jsx - pratinjau langsung (#13)
// Blok digambar dengan komponen Block.jsx yang SAMA dengan halaman publik, jadi pratinjau = hasil akhir.
import Block from '../Block.jsx';
import { mediaUrl } from '../../lib/api.js';
import { initials } from '../../lib/initials.js';

export default function Preview({ profile: p, blocks }) {
  const publik = blocks.filter(b => b.visibility === 'public');   // hanya blok Publik yang tampil
  return (
    <section className={`card-v2 preview-card theme-${p.theme}`} aria-labelledby="h-preview">
      <h2 id="h-preview" className="t-h2 preview-title">Pratinjau langsung</h2>

      {/* Hero mini: warna mengikuti tema yang sedang dipilih di form */}
      <div className="preview-hero">
        {p.photo_path
          ? <img className="preview-photo" src={mediaUrl(p.photo_path)} alt="" />
          : <div className="preview-photo preview-initials" aria-hidden="true">{initials(p.display_name)}</div>}
        <p className="t-h3 mb-0">{p.display_name || 'Nama kamu'}</p>
        <p className="t-small preview-username mb-0">u/{p.username || 'username'}</p>
        {p.headline && <p className="t-body-s c-muted mb-0">{p.headline}</p>}
        {p.bio && <p className="t-body-s pre-line mb-0">{p.bio}</p>}
      </div>

      <div className="preview-list">
        {publik.length
          ? publik.map(b => <Block key={b.id} block={b} owner={p} preview />)
          : <p className="t-small c-muted py-3 mb-0">Belum ada blok publik.</p>}
      </div>
    </section>
  );
}