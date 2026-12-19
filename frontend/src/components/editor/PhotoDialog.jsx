// components/editor/PhotoDialog.jsx - atur foto sebelum diunggah: geser, zoom, crop, lalu konfirmasi
// Dipakai untuk foto profil (bulat 1:1) dan foto blok (persegi panjang 4:3), dari file maupun kamera.
import { useEffect, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import { cropToFile } from '../../lib/image.js';

export default function PhotoDialog({ src, round = false, aspect = 1, retakeLabel, onRetake, onConfirm, onClose }) {
  const ref = useRef(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });   // posisi geser
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState(null);             // bagian foto yang dipilih (piksel asli)
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { ref.current.showModal(); }, []);

  async function confirm() {
    setBusy(true);
    try {
      const file = await cropToFile(src, area);       // potong + kecilkan di canvas
      await onConfirm(file);                         // baru di sini foto diunggah
      ref.current.close();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  function retake() {
    ref.current.close();
    onRetake();
  }

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="pd-title">
      <div className="p-4 d-flex flex-column gap-3">
        <h2 id="pd-title" className="h5 mb-0">Atur foto</h2>
        <div className="crop-area">
          <Cropper image={src} crop={crop} zoom={zoom} aspect={aspect}
            cropShape={round ? 'round' : 'rect'} showGrid={!round}
            onCropChange={setCrop} onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)} />
        </div>
        <div>
          <label className="form-label" htmlFor="pd-zoom">Perbesar</label>
          <input id="pd-zoom" className="form-range" type="range" min="1" max="3" step="0.05"
            value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
          <p className="form-text mb-0">Geser foto untuk mengatur posisinya.</p>
        </div>
        {error && <div className="alert alert-danger py-2 mb-0" role="alert">{error}</div>}
        <div className="d-flex flex-wrap justify-content-end gap-2">
          <button className="btn btn-outline-secondary" type="button" onClick={() => ref.current.close()}>Batal</button>
          {onRetake && <button className="btn btn-outline-secondary" type="button" onClick={retake}>{retakeLabel}</button>}
          <button className="btn btn-primary" type="button" disabled={busy || !area} onClick={confirm}>
            {busy ? 'Mengunggah…' : 'Pakai foto ini'}
          </button>
        </div>
      </div>
    </dialog>
  );
}