// components/editor/ProfileForm.jsx - form identitas (controlled component, #7 #8 #9)
// Nilai form datang dari Editor lewat props. Foto: pilih/ambil -> atur (crop) -> konfirmasi -> unggah.
import { useRef, useState } from 'react';
import Field from '../Field.jsx';
import CameraDialog from './CameraDialog.jsx';
import PhotoDialog from './PhotoDialog.jsx';
import { mediaUrl } from '../../lib/api.js';
import { initials } from '../../lib/initials.js';

const THEMES = { indigo: 'Indigo', hutan: 'Hutan', senja: 'Senja', grafit: 'Grafit' };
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
    <form className="card card-body gap-3" noValidate onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
      <h2 className="h5 mb-0">Identitas</h2>
      <div className="d-flex flex-wrap align-items-center gap-3">
        {form.photo_path
          ? <img className="avatar" style={{ marginTop: 0 }} src={mediaUrl(form.photo_path)} alt="" />
          : <div className="avatar" style={{ marginTop: 0 }} aria-hidden="true">{initials(form.display_name)}</div>}
        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-primary btn-sm" type="button" onClick={() => setCamera(true)}>Ambil dari kamera</button>
          <label className="btn btn-outline-secondary btn-sm mb-0" htmlFor="photo-file">Unggah file</label>
          <input ref={fileRef} id="photo-file" className="visually-hidden" type="file"
            accept="image/jpeg,image/png,image/webp" onChange={pickFile} />
        </div>
      </div>
      {fileError && <div className="text-danger small" role="alert">{fileError}</div>}

      {form.photo_path && (
        <Field ref={altRef} label="Deskripsi foto" hint={ALT_HINT} value={form.photo_alt || ''}
          error={errors.photo_alt} onChange={set('photo_alt')} placeholder="mis. Nadia tersenyum di depan rak buku" />
      )}

      <div className="row g-3">
        <div className="col-md-6"><Field label="Nama tampilan" value={form.display_name || ''} error={errors.display_name} onChange={set('display_name')} /></div>
        <div className="col-md-6"><Field label="Username" value={form.username || ''} error={errors.username} onChange={set('username')} /></div>
      </div>
      <Field label="Peran singkat" value={form.headline || ''} error={errors.headline} onChange={set('headline')} placeholder="mis. Web developer" />
      <Field label="Bio singkat" as="textarea" rows={3} value={form.bio || ''} error={errors.bio} onChange={set('bio')} />
      <fieldset>
        <legend className="form-label fs-6">Tema halaman publik</legend>
        <div className="d-flex flex-wrap gap-3">
          {Object.entries(THEMES).map(([v, l]) => (
            <div className="form-check" key={v}>
              <input className="form-check-input" type="radio" id={`theme-${v}`} name="theme" value={v}
                checked={form.theme === v} onChange={() => onChange('theme', v)} />
              <label className="form-check-label" htmlFor={`theme-${v}`}>{l}</label>
            </div>
          ))}
        </div>
      </fieldset>
      <div className="d-flex flex-wrap gap-2">
        <button className="btn btn-primary" type="submit">Simpan &amp; publikasikan</button>
        <a className="btn btn-outline-secondary" href={`/u/${form.username}`} target="_blank" rel="noopener">Lihat halaman publik</a>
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