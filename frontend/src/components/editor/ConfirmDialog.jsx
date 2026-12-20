// components/editor/ConfirmDialog.jsx - dialog konfirmasi (pengganti confirm() bawaan browser)
import { useEffect, useRef } from 'react';

export default function ConfirmDialog({ title, children, confirmLabel = 'Hapus', onConfirm, onClose }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);   // buka sebagai modal saat komponen muncul

  async function konfirmasi() {
    await onConfirm();          // jalankan aksinya dulu (mis. DELETE ke server)
    ref.current?.close();       // lalu tutup (kalau dialog belum dilepas oleh induknya)
  }

  return (
    <dialog ref={ref} className="dialog-v2 dialog-sm" onClose={onClose}
      aria-labelledby="cd-title" aria-describedby="cd-desc">
      <h2 id="cd-title" className="t-h2">{title}</h2>
      <p id="cd-desc" className="t-body mb-0">{children}</p>
      <div className="dialog-actions">
        <button className="btn btn-outline-primary" type="button" autoFocus onClick={() => ref.current.close()}>Batal</button>
        <button className="btn btn-bahaya" type="button" onClick={konfirmasi}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}