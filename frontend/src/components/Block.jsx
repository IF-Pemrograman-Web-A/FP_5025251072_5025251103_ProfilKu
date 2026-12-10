// components/Block.jsx - satu blok di halaman publik (#16). Tombol Ingatkan ditambah di #20.
import { mediaUrl } from '../lib/api.js';

export default function Block({ block: b, onLinkClick }) {
  if (b.type === 'link') {
    return <a className="btn btn-accent" href={b.url} target="_blank" rel="noopener" onClick={onLinkClick}>{b.title}</a>;
  }

  return (
    <section className="card card-body">
      <h2 className="h6">{b.title}</h2>
      {b.type === 'skill' && (
        <ul className="list-unstyled d-flex flex-wrap gap-1 mb-0">
          {(b.content || '').split(',').map(s => s.trim()).filter(Boolean).map(s => <li key={s} className="skill-chip">{s}</li>)}
        </ul>
      )}
      {b.type === 'project' && b.image_path && (
        <img className="img-fluid rounded mb-2" src={mediaUrl(b.image_path)} alt={b.image_alt || ''} loading="lazy" />
      )}
      {b.type !== 'skill' && b.content && <p className="mb-2" style={{ whiteSpace: 'pre-line' }}>{b.content}</p>}
      {b.type === 'agenda' && b.event_at && (
        <time dateTime={b.event_at} className="small fw-semibold">
          {new Date(b.event_at).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })}
        </time>
      )}
    </section>
  );
}