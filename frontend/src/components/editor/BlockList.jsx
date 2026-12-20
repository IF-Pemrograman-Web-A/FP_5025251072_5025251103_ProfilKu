// components/editor/BlockList.jsx - daftar blok + tombol aksi (props dari Editor)
import { useEffect, useRef, useState } from 'react';

const LABEL = { about: 'Tentang', project: 'Proyek', skill: 'Skill', link: 'Link', agenda: 'Agenda' };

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

  if (blocks.length === 0) return <p className="text-body-secondary small">Belum ada blok. Klik Tambah blok.</p>;
  return (
    <ul ref={listRef} className="list-unstyled mb-0 d-flex flex-column gap-2">
      {blocks.map((b, i) => (
        <li key={b.id} data-id={b.id} draggable
          className={`block-item border rounded-3 p-2 d-flex flex-wrap align-items-center gap-2 ${dragFrom === i ? 'dragging' : ''} ${over === i ? 'drag-over' : ''}`}
          onDragStart={(e) => { setDragFrom(i); e.dataTransfer.setData('text/plain', String(b.id)); }}
          onDragOver={(e) => { e.preventDefault(); setOver(i); }}
          onDragLeave={() => setOver(null)}
          onDrop={(e) => { e.preventDefault(); onReorder(dragFrom, i); setDragFrom(null); setOver(null); }}
          onDragEnd={() => { setDragFrom(null); setOver(null); }}>
          <span className="text-body-secondary" aria-hidden="true">&#8801;</span>
          <div className="flex-grow-1">
            <strong>{b.title}</strong>
            <div className="small text-body-secondary">
              {LABEL[b.type]}{b.event_at ? ' · ' + new Date(b.event_at).toLocaleString('id-ID') : ''}
            </div>
          </div>
          <button className={`btn btn-sm ${b.visibility === 'public' ? 'btn-success' : 'btn-outline-secondary'}`} type="button"
            aria-pressed={b.visibility === 'public'} aria-label={`Visibilitas ${b.title}: ${b.visibility === 'public' ? 'publik' : 'draft'}`}
            onClick={() => onToggle(b)}>
            {b.visibility === 'public' ? 'Publik' : 'Draft'}
          </button>
          <button className="btn btn-sm btn-outline-secondary" type="button" data-dir="up" disabled={i === 0} onClick={() => move(i, 'up')} aria-label={`Naikkan ${b.title}`}>Naik</button>
          <button className="btn btn-sm btn-outline-secondary" type="button" data-dir="down" disabled={i === blocks.length - 1} onClick={() => move(i, 'down')} aria-label={`Turunkan ${b.title}`}>Turun</button>
          <button className="btn btn-sm btn-outline-primary" type="button" onClick={() => onEdit(b)} aria-label={`Edit ${b.title}`}>Edit</button>
          <button className="btn btn-sm btn-outline-danger" type="button" onClick={() => onDelete(b)} aria-label={`Hapus ${b.title}`}>Hapus</button>
        </li>
      ))}
    </ul>
  );
}
