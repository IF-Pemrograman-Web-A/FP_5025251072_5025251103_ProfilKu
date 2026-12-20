// components/editor/CameraDialog.jsx - ambil foto dari kamera (#9), hasilnya dikirim ke onCapture(file)
// Foto BELUM diunggah di sini: ProfileForm membuka PhotoDialog dulu untuk crop + konfirmasi.
import { useEffect, useRef } from 'react';
import { Camera } from 'lucide-react';

export default function CameraDialog({ onCapture, onClose }) {
  const dialogRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    let stream = null;
    dialogRef.current.showModal();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then(s => { stream = s; videoRef.current.srcObject = s; })
      .catch(() => { alert('Kamera tidak bisa dibuka. Izinkan akses kamera atau pakai Unggah file.'); dialogRef.current?.close(); });
    return () => stream?.getTracks().forEach(t => t.stop());   // cleanup: matikan kamera
  }, []);

  function capture() {
    const video = videoRef.current, canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);            // hasil tidak dicerminkan (seperti foto biasa)
    canvas.toBlob(blob => {
      onCapture(new File([blob], 'kamera.jpg', { type: 'image/jpeg' }));
      dialogRef.current.close();
    }, 'image/jpeg', 0.92);
  }

  return (
    <dialog ref={dialogRef} className="dialog-v2" onClose={onClose} aria-labelledby="cam-title">
      <div className="dialog-form">
        <h2 id="cam-title" className="t-h2">Ambil foto profil</h2>
        <div className="camera-frame">
          <video ref={videoRef} className="camera-video" autoPlay playsInline muted />
          <div className="camera-guide" aria-hidden="true" />
        </div>
        <canvas ref={canvasRef} hidden />
        <p className="t-body-s c-muted mb-0">Posisikan wajah di dalam lingkaran. Setelah memotret, kamu bisa mengatur atau mengulang foto.</p>
        <div className="dialog-actions">
          <button className="btn btn-outline-primary" type="button" onClick={() => dialogRef.current.close()}>Tutup</button>
          <button className="btn btn-primary" type="button" onClick={capture}>
            <Camera size={18} strokeWidth={2} aria-hidden="true" /> Ambil foto
          </button>
        </div>
      </div>
    </dialog>
  );
}