// components/Block.jsx - satu blok di halaman publik (#16), tombol Ingatkan untuk agenda (#20)
import { useEffect, useState } from 'react';
import { mediaUrl } from '../lib/api.js';
import { addReminder, isReminded } from '../lib/reminders.js';

export default function Block({ block: b, owner, url, onMessage, onLinkClick, preview = false }) {
  const reminderId = `${owner.username}-${b.id}`;
  const [reminded, setReminded] = useState(false);
  const [upcoming] = useState(() => !!b.event_at && new Date(b.event_at).getTime() > Date.now());

  useEffect(() => {
    if (b.type === 'agenda') isReminded(reminderId).then(setReminded);
  }, [b.type, reminderId]);

  async function remind() {
    try {
      await addReminder({ id: reminderId, title: b.title, at: b.event_at, owner: owner.display_name, url });
      setReminded(true);
      onMessage(`Kamu akan diingatkan 15 menit sebelum "${b.title}" (selama ProfilKu terbuka di browser).`);
    } catch (err) {
      onMessage(err.message);
    }
  }

  if (b.type === 'link') {
    return <a className="btn btn-accent" href={b.url} target="_blank" rel="noopener" onClick={preview ? (e) => e.preventDefault() : onLinkClick}>{b.title}</a>;
  }

  return (
    <section className="card card-body">
      <h2 className="h6">{b.title}</h2>
      {b.type === 'skill' && (
        <ul className="list-unstyled d-flex flex-wrap gap-1 mb-0">
          {(b.content || '').split(',').map(s => s.trim()).filter(Boolean).map(s => <li key={s} className="skill-chip">{s}</li>)}
        </ul>
      )}
      {b.image_path && (
        <img className="img-fluid rounded mb-2" src={mediaUrl(b.image_path)} alt={b.image_alt || ''} loading="lazy" />
      )}
      {b.type !== 'skill' && b.content && <p className="mb-2" style={{ whiteSpace: 'pre-line' }}>{b.content}</p>}
            {b.doc_path && (
        <div className="d-flex flex-column gap-2 mb-2">
          {!preview && (
            <iframe className="doc-frame d-none d-md-block" src={mediaUrl(b.doc_path) + '#view=FitH'}
              title={`Pratinjau dokumen ${b.doc_name || ''}`} loading="lazy" />
          )}
          <a className="btn btn-outline-accent btn-sm align-self-start" href={mediaUrl(b.doc_path)} target="_blank" rel="noopener"
            onClick={preview ? (e) => e.preventDefault() : undefined}>
            📄 {b.doc_name || 'Dokumen pendukung'} (PDF)
          </a>
        </div>
      )}
      {b.type === 'agenda' && b.event_at && (
        <div className="d-flex flex-wrap align-items-center gap-2">
          <time dateTime={b.event_at} className="small fw-semibold">
            {new Date(b.event_at).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })}
          </time>
          {upcoming && !preview && (
            <button className="btn btn-sm btn-outline-accent" type="button" onClick={remind} disabled={reminded}
              aria-label={reminded ? `Pengingat aktif untuk ${b.title}` : `Ingatkan saya tentang ${b.title}`}>
              {reminded ? 'Aktif' : 'Ingatkan'}
            </button>
          )}
        </div>
      )}
    </section>
  );
}