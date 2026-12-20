// components/PdfDialog.jsx - dialog "Pratinjau PDF" (Spesifikasi V2)
import { useEffect, useRef } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import { mediaUrl } from '../lib/api.js';
import { formatSize } from '../lib/format.js';

export default function PdfDialog({ path, name, size, onClose }) {
  const ref = useRef(null);
  const src = mediaUrl(path);
  useEffect(() => { ref.current.showModal(); }, []);   // buka sebagai modal saat komponen muncul

  return (
    <dialog ref={ref} className="dialog-v2 dialog-pdf" onClose={onClose} aria-labelledby="pdf-title">
      <h2 id="pdf-title" className="t-h2">Pratinjau PDF</h2>
      <p className="t-small c-muted d-flex align-items-center gap-2 mb-0">
        <FileText size={16} strokeWidth={2} aria-hidden="true" />
        {name || 'Dokumen'}.pdf · {formatSize(size)}
      </p>
      <iframe className="pdf-frame" src={`${src}#view=FitH`} title={`Isi dokumen ${name || ''}`} />
      <div className="dialog-actions">
        <a className="btn btn-outline-primary" href={src} target="_blank" rel="noopener">
          <ExternalLink size={16} strokeWidth={2} aria-hidden="true" /> Buka di tab baru
        </a>
        <button className="btn btn-primary" type="button" onClick={() => ref.current.close()}>Tutup</button>
      </div>
    </dialog>
  );
}