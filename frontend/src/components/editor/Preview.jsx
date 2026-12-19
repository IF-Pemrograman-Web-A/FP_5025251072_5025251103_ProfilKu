// components/editor/Preview.jsx - pratinjau langsung (#13)
// Blok digambar dengan komponen Block.jsx yang SAMA dengan halaman publik, jadi pratinjau = hasil akhir.
import Block from '../Block.jsx';
import { mediaUrl } from '../../lib/api.js';
import { initials } from '../../lib/initials.js';

export default function Preview({ profile: p, blocks }) {
  return (
    <section className="card card-body" aria-labelledby="h-preview">
      <h2 id="h-preview" className="h6">Pratinjau langsung</h2>
      <div className={`preview-frame border rounded-3 overflow-hidden theme-${p.theme}`}>
        <div className="cover" />
        <div className="p-3 d-flex flex-column gap-2">
          {p.photo_path
            ? <img className="avatar" src={mediaUrl(p.photo_path)} alt="" />
            : <div className="avatar" aria-hidden="true">{initials(p.display_name)}</div>}
          <p className="h5 fw-bold mb-0">{p.display_name || 'Nama kamu'}</p>
          <p className="small text-body-secondary mb-0">u/{p.username || 'username'}</p>
          {p.headline && <p className="fw-semibold mb-0">{p.headline}</p>}
          {p.bio && <p className="mb-0" style={{ whiteSpace: 'pre-line' }}>{p.bio}</p>}
          {blocks.filter(b => b.visibility === 'public').map(b => (
            <Block key={b.id} block={b} owner={p} preview />
          ))}
        </div>
      </div>
    </section>
  );
}