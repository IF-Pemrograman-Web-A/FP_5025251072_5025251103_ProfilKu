import { useEffect, useState } from 'react';
import { Bell, Calendar, ExternalLink, FileText } from 'lucide-react';
import { mediaUrl } from '../lib/api.js';
import { addReminder, isReminded } from '../lib/reminders.js';
import { formatSize, formatTanggal } from '../lib/format.js';
import PdfDialog from './PdfDialog.jsx';

// Label kecil (eyebrow) di atas judul tiap jenis blok
const LABEL = { about: 'Tentang', project: 'Proyek', skill: 'Skill', link: 'Tautan', agenda: 'Kegiatan mendatang' };

export default function Block({ block: b, owner, url, onMessage, onLinkClick, preview = false }) {
  const [pdfOpen, setPdfOpen] = useState(false);       // dialog Pratinjau PDF terbuka?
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

  const docInfo = b.doc_path ? `${b.doc_name || 'Dokumen'} · ${formatSize(b.doc_size)}` : '';

  // ---------- Versi mini: Pratinjau langsung di Editor (tidak bisa diklik) ----------
  if (preview) {
    return (
      <div className="mini-item">
        <p className="eyebrow mb-0">{LABEL[b.type]}</p>
        {b.type === 'link'
          ? <span className="btn btn-outline-accent btn-sm align-self-start pe-none">{b.title} <ExternalLink size={16} strokeWidth={2} aria-hidden="true" /></span>
          : <p className="t-h4 mb-0">{b.title}</p>}
        {b.doc_path && (
          <span className="btn btn-outline-accent btn-sm align-self-start pe-none">
            <FileText size={18} strokeWidth={2} aria-hidden="true" /> Lihat PDF
          </span>
        )}
      </div>
    );
  }

  // Cadangan: di halaman publik, Link sudah digabung ke bagian "Tautan" oleh Profil.jsx
  if (b.type === 'link') {
    return <a className="btn btn-outline-accent" href={b.url} target="_blank" rel="noopener" onClick={onLinkClick}>{b.title}</a>;
  }

  // ---------- Versi bagian halaman publik ----------
  const judul = (
    <div className="section-title">
      <p className="eyebrow">{LABEL[b.type]}</p>
      <h2 className="t-h2">{b.title}</h2>
    </div>
  );

  const lampiran = b.doc_path && (
    <div className="project-attach">
      <button className="btn btn-outline-accent" type="button" onClick={() => setPdfOpen(true)}>
        <FileText size={18} strokeWidth={2} aria-hidden="true" /> Lihat PDF
      </button>
      <span className="t-small c-muted">{docInfo}</span>
    </div>
  );

  let isi;
  if (b.type === 'project') {
    isi = (
      <>
        {judul}
        <div className="project-card">
          <div className="project-panel">
            {b.image_path
              ? <img src={mediaUrl(b.image_path)} alt={b.image_alt || ''} loading="lazy" />
              : <span className="project-panel-title" aria-hidden="true">{b.title}.</span>}
          </div>
          <div className="project-body">
            {b.content && <p className="t-body-l c-muted pre-line mb-0">{b.content}</p>}
            {lampiran}
          </div>
        </div>
      </>
    );
  } else if (b.type === 'skill') {
    const skills = (b.content || '').split(',').map(s => s.trim()).filter(Boolean);
    isi = (
      <>
        {judul}
        <ul className="chip-list">
          {skills.map(s => <li key={s} className="chip">{s}</li>)}
        </ul>
      </>
    );
  } else if (b.type === 'agenda') {
    isi = (
      <div className="event-row">
        <div className="event-info">
          {judul}
          {b.event_at && (
            <p className="meta-line">
              <Calendar size={20} strokeWidth={2} aria-hidden="true" />
              <time dateTime={b.event_at}>{formatTanggal(b.event_at)}</time>
            </p>
          )}
          {b.image_path && <img className="section-image" src={mediaUrl(b.image_path)} alt={b.image_alt || ''} loading="lazy" />}
          {b.content && <p className="t-body c-muted pre-line mb-0">{b.content}</p>}
          {lampiran && <div className="mt-3">{lampiran}</div>}
        </div>
        {upcoming && (
          <button className="btn btn-outline-accent" type="button" onClick={remind} disabled={reminded}
            aria-label={reminded ? `Pengingat aktif untuk ${b.title}` : `Ingatkan saya tentang ${b.title}`}>
            <Bell size={18} strokeWidth={2} aria-hidden="true" /> {reminded ? 'Pengingat aktif' : 'Ingatkan saya'}
          </button>
        )}
      </div>
    );
  } else {
    // Tentang
    isi = (
      <>
        {judul}
        {b.image_path && <img className="section-image" src={mediaUrl(b.image_path)} alt={b.image_alt || ''} loading="lazy" />}
        {b.content && <p className="t-body-l c-muted pre-line section-text mb-0">{b.content}</p>}
        {lampiran && <div className="mt-3">{lampiran}</div>}
      </>
    );
  }

  return (
    <>
      {isi}
      {pdfOpen && <PdfDialog path={b.doc_path} name={b.doc_name} size={b.doc_size} onClose={() => setPdfOpen(false)} />}
    </>
  );
}