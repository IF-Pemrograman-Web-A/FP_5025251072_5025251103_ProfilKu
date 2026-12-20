// components/editor/PhotoDialog.jsx - atur foto sebelum diunggah: geser, zoom, crop, lalu konfirmasi
// Dipakai untuk foto profil (bulat 1:1) dan foto blok (persegi panjang 4:3), dari file maupun kamera.
import { useEffect, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import { CircleAlert, Minus, Plus } from 'lucide-react';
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
    <dialog ref={ref} className="dialog-v2" onClose={onClose} aria-labelledby="pd-title" aria-describedby="pd-desc">
      <div className="dialog-form">
        <h2 id="pd-title" className="t-h2">Atur foto</h2>
        <p id="pd-desc" className="t-body-s c-muted mb-0">
          {round ? 'Geser foto agar wajah berada di dalam lingkaran.' : 'Geser foto untuk mengatur posisinya.'}
        </p>
        <div className="crop-area">
          <Cropper image={src} crop={crop} zoom={zoom} aspect={aspect}
            cropShape={round ? 'round' : 'rect'} showGrid={!round}
            cropSize={round ? { width: 240, height: 240 } : undefined}
            onCropChange={setCrop} onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)} />
        </div>
        <div className="zoom-row">
          <Minus size={16} strokeWidth={2} aria-hidden="true" />
          <input className="zoom-range" type="range" min="1" max="3" step="0.05" aria-label="Perbesar foto"
            value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
        </div>
        {error && (
          <div className="alert-v2 error" role="alert">
            <CircleAlert size={20} strokeWidth={2} aria-hidden="true" /><span>{error}</span>
          </div>
        )}
        <div className="dialog-actions">
          <button className="btn btn-outline-primary" type="button" onClick={() => ref.current.close()}>Batal</button>
          {onRetake && <button className="btn btn-outline-primary" type="button" onClick={retake}>{retakeLabel}</button>}
          <button className="btn btn-primary" type="button" disabled={busy || !area} onClick={confirm}>
            {busy ? 'Mengunggah…' : 'Simpan foto'}
          </button>
        </div>
      </div>
    </dialog>
  );
}