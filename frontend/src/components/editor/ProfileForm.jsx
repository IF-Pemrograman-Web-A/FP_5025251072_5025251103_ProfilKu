// components/editor/ProfileForm.jsx - form identitas (controlled component, #7 #8 #9)
// Nilai form datang dari Editor lewat props. Foto: pilih/ambil -> atur (crop) -> konfirmasi -> unggah.
import { useRef, useState } from 'react';
import { Camera, CircleCheck, Crop, ExternalLink, Save, Upload } from 'lucide-react';
import Field from '../Field.jsx';
import CameraDialog from './CameraDialog.jsx';
import PhotoDialog from './PhotoDialog.jsx';
import { mediaUrl } from '../../lib/api.js';
import { initials } from '../../lib/initials.js';

// Pilihan tema: nama + warna titik (= --accent tema itu)
const THEMES = {
  indigo: { label: 'Indigo', color: '#3236C8' },
  hutan:  { label: 'Hutan',  color: '#1F7A55' },
  senja:  { label: 'Senja',  color: '#A8481A' },
  grafit: { label: 'Grafit', color: '#2E3240' },
};
const MAX_PILIH = 10 * 1024 * 1024;          // 100 MB; setelah di-crop ukurannya jauh lebih kecil
const ALT_HINT = 'Ceritakan isi foto ini untuk pengguna yang tidak bisa melihatnya.';

export default function ProfileForm({ form, errors, onChange, onSubmit, onUpload }) {
  const [camera, setCamera] = useState(false);           // dialog kamera terbuka?
  const [photo, setPhoto] = useState(null);              // foto yang sedang diatur: { src, from }
  const [fileError, setFileError] = useState('');
  const fileRef = useRef(null);
  const altRef = useRef(null);
  const uploaded = useRef(false);                        // true kalau foto baru saja berhasil diunggah

  const set = (name) => (e) => onChange(name, e.target.value);

  function pickFile(e) {
    const file = e.target.files[0];
    e.target.value = '';                                 // kosongkan lagi, supaya nama file lama tidak tertinggal
    if (!file) return;
    if (!file.type.startsWith('image/')) return setFileError('File harus gambar JPG, PNG, atau WebP.');
    if (file.size > MAX_PILIH) return setFileError('Foto terlalu besar (maksimal 10 MB).');
    setFileError('');
    setPhoto({ src: URL.createObjectURL(file), from: 'file' });
  }

  async function usePhoto(file) {
    uploaded.current = await onUpload(file);             // onUpload dari Editor: true kalau berhasil
  }

  function retake() {
    if (photo.from === 'camera') setCamera(true);
    else fileRef.current.click();
  }

  function closePhoto() {
    URL.revokeObjectURL(photo.src);                      // bebaskan memori foto sementara
    setPhoto(null);
    if (uploaded.current) {                              // #15 fokus pindah ke kolom deskripsi foto
      uploaded.current = false;
      setTimeout(() => altRef.current?.focus(), 0);
    }
  }

  return (
    <form className="card-v2 card-stack" noValidate onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
      <h2 className="t-h2">Identitas</h2>

      {/* Baris foto: foto 84 px + tombol kamera / unggah + "Atur foto" */}
      <div className="photo-row">
        {form.photo_path
          ? <img className="editor-avatar" src={mediaUrl(form.photo_path)} alt="" />
          : <div className="editor-avatar editor-avatar-initials" aria-hidden="true">{initials(form.display_name)}</div>}
        <div className="photo-controls">
          <div className="photo-buttons">
            <button className="btn btn-primary" type="button" onClick={() => setCamera(true)}>
              <Camera size={18} strokeWidth={2} aria-hidden="true" /> Ambil dari kamera
            </button>
            <label className="btn btn-outline-primary mb-0" htmlFor="photo-file">
              <Upload size={18} strokeWidth={2} aria-hidden="true" /> Unggah file
            </label>
            <input ref={fileRef} id="photo-file" className="visually-hidden" type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={pickFile} />
          </div>
          <div className="photo-hint">
            <span className="t-small c-muted">JPG atau PNG</span>
            {form.photo_path && (
              <button className="link-btn" type="button"
                onClick={() => setPhoto({ src: mediaUrl(form.photo_path), from: 'existing' })}>
                <Crop size={18} strokeWidth={2} aria-hidden="true" /> Atur foto
              </button>
            )}
          </div>
        </div>
      </div>
      {fileError && <div className="invalid-feedback d-block mt-0" role="alert">{fileError}</div>}

      {form.photo_path && (
        <Field ref={altRef} label="Deskripsi foto" hint={ALT_HINT} value={form.photo_alt || ''}
          error={errors.photo_alt} onChange={set('photo_alt')} placeholder="mis. Nadia tersenyum di halaman kampus" />
      )}

      <div className="field-row-2">
        <Field label="Nama tampilan" value={form.display_name || ''} error={errors.display_name} onChange={set('display_name')} />
        <Field label="Username" value={form.username || ''} error={errors.username} onChange={set('username')} />
      </div>
      <Field label="Peran singkat" value={form.headline || ''} error={errors.headline} onChange={set('headline')} placeholder="mis. Desainer UI/UX" />
      <Field label="Bio singkat" as="textarea" rows={3} value={form.bio || ''} error={errors.bio} onChange={set('bio')} />

      {/* Pilihan tema: radio asli disembunyikan, label-nya yang tampil sebagai tombol */}
      <fieldset className="theme-picker">
        <legend className="form-label">Tema halaman publik</legend>
        <div className="theme-options">
          {Object.entries(THEMES).map(([v, t]) => (
            <label key={v} className={`theme-option${form.theme === v ? ' is-selected' : ''}`} style={{ '--opt': t.color }}>
              <input className="visually-hidden" type="radio" name="theme" value={v}
                checked={form.theme === v} onChange={() => onChange('theme', v)} />
              {form.theme === v
                ? <CircleCheck className="theme-check" size={20} strokeWidth={2} color="#fff" fill="#3236C8" aria-hidden="true" />
                : <span className="theme-dot" aria-hidden="true" />}
              <span>{t.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="form-actions">
        <button className="btn btn-primary" type="submit">
          <Save size={18} strokeWidth={2} aria-hidden="true" /> Simpan &amp; publikasikan
        </button>
        <a className="btn btn-outline-primary" href={`/u/${form.username}`} target="_blank" rel="noopener">
          <ExternalLink size={18} strokeWidth={2} aria-hidden="true" /> Lihat halaman publik
        </a>
      </div>

      {camera && (
        <CameraDialog onClose={() => setCamera(false)}
          onCapture={(file) => setPhoto({ src: URL.createObjectURL(file), from: 'camera' })} />
      )}
      {photo && (
        <PhotoDialog src={photo.src} round aspect={1}
          retakeLabel={photo.from === 'camera' ? 'Ulangi' : 'Pilih foto lain'}
          onRetake={retake} onConfirm={usePhoto} onClose={closePhoto} />
      )}
    </form>
  );
}