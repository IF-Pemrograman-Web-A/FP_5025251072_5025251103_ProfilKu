// components/editor/BlockList.jsx - daftar blok + tombol aksi (props dari Editor)
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Menu, Pencil, Trash2 } from 'lucide-react';

const LABEL = { about: 'Tentang', project: 'Proyek', skill: 'Skill', link: 'Link', agenda: 'Kegiatan mendatang' };

// Keterangan di bawah judul, mis. "Proyek · Foto · PDF" atau "Kegiatan mendatang · 16 Jan 2027"
function keterangan(b) {
  const bagian = [LABEL[b.type]];
  if (b.image_path) bagian.push('Foto');
  if (b.doc_path) bagian.push('PDF');
  if (b.event_at) {
    bagian.push(new Date(b.event_at).toLocaleDateString('id-ID',
      { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' }));
  }
  return bagian.join(' · ');
}
export default function BlockList({ blocks, onReorder, onEdit, onDelete, onToggle }) {
  const [dragFrom, setDragFrom] = useState(null);    // indeks blok yang sedang diseret
  const [over, setOver] = useState(null);            // indeks blok yang sedang dilewati
  const focusAfter = useRef(null);                   // #15 tombol yang difokuskan setelah Naik/Turun
  const listRef = useRef(null);

  // Setelah urutan berubah, kembalikan fokus ke tombol yang sama supaya pengguna keyboard tidak tersesat
  useEffect(() => {
    const f = focusAfter.current;
    if (!f) return;
    const li = listRef.current?.querySelector(`li[data-id="${f.id}"]`);
    const btn = li?.querySelector(`[data-dir="${f.dir}"]:not(:disabled)`) || li?.querySelector('[data-dir]:not(:disabled)');
    btn?.focus();
    focusAfter.current = null;
  }, [blocks]);

  function move(i, dir) {
    focusAfter.current = { id: blocks[i].id, dir };
    onReorder(i, dir === 'up' ? i - 1 : i + 1);
  }

  if (blocks.length === 0) return <p className="block-empty t-body-s c-muted">Belum ada blok. Klik Tambah blok untuk mulai.</p>;
  return (
    <ul ref={listRef} className="block-list">
      {blocks.map((b, i) => (
        <li key={b.id} data-id={b.id} draggable
          className={`block-row ${dragFrom === i ? 'dragging' : ''} ${over === i ? 'drag-over' : ''}`}
          onDragStart={(e) => { setDragFrom(i); e.dataTransfer.setData('text/plain', String(b.id)); }}
          onDragOver={(e) => { e.preventDefault(); setOver(i); }}
          onDragLeave={() => setOver(null)}
          onDrop={(e) => { e.preventDefault(); onReorder(dragFrom, i); setDragFrom(null); setOver(null); }}
          onDragEnd={() => { setDragFrom(null); setOver(null); }}>

          <Menu className="block-grip" size={20} strokeWidth={2} aria-hidden="true" />

          <div className="block-text">
            <p className="t-h4 mb-0">{b.title}</p>
            <p className="t-body-s c-muted mt-1 mb-0">{keterangan(b)}</p>
          </div>

          <button type="button" className={`badge-status badge-btn ${b.visibility === 'public' ? 'publik' : 'draft'}`}
            aria-pressed={b.visibility === 'public'}
            aria-label={`Visibilitas ${b.title}: ${b.visibility === 'public' ? 'publik' : 'draft'}. Klik untuk mengubah.`}
            title="Klik untuk mengubah Publik / Draft"
            onClick={() => onToggle(b)}>
            {b.visibility === 'public' ? 'Publik' : 'Draft'}
          </button>

          <div className="icon-actions">
            <button className="icon-btn" type="button" data-dir="up" disabled={i === 0}
              onClick={() => move(i, 'up')} aria-label={`Naikkan ${b.title}`}>
              <ArrowUp size={20} strokeWidth={2} aria-hidden="true" />
            </button>
            <button className="icon-btn" type="button" data-dir="down" disabled={i === blocks.length - 1}
              onClick={() => move(i, 'down')} aria-label={`Turunkan ${b.title}`}>
              <ArrowDown size={20} strokeWidth={2} aria-hidden="true" />
            </button>
            <button className="icon-btn" type="button" onClick={() => onEdit(b)} aria-label={`Edit ${b.title}`}>
              <Pencil size={20} strokeWidth={2} aria-hidden="true" />
            </button>
            <button className="icon-btn hapus" type="button" onClick={() => onDelete(b)} aria-label={`Hapus ${b.title}`}>
              <Trash2 size={20} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
