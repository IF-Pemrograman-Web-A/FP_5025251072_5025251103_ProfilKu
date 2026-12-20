// components/editor/ProfileForm.jsx - form identitas (controlled component, #7 #8 #9)
// Form ini tidak menyimpan state sendiri: nilai dan perubahan datang dari Editor lewat props.
import { useRef, useState } from 'react';
import Field from '../Field.jsx';
import CameraDialog from './CameraDialog.jsx';
import { mediaUrl } from '../../lib/api.js';
import { initials } from '../../lib/initials.js';

const THEMES = { indigo: 'Indigo', hutan: 'Hutan', senja: 'Senja', grafit: 'Grafit' };

export default function ProfileForm({ form, errors, onChange, onSubmit, onUpload }) {
  const [camera, setCamera] = useState(false);           // #9 dialog kamera terbuka?
  const altRef = useRef(null);

  async function upload(file) {
    if (await onUpload(file)) altRef.current?.focus();   // #15 fokus pindah ke kolom alt text
  }

  const set = (name) => (e) => onChange(name, e.target.value);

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
          <input id="photo-file" className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp"
            onChange={(e) => e.target.files[0] && upload(e.target.files[0])} />
        </div>
      </div>
      <Field ref={altRef} label="Teks alternatif foto (wajib jika ada foto)" value={form.photo_alt || ''}
        error={errors.photo_alt} onChange={set('photo_alt')} placeholder="mis. Foto Nadia tersenyum di depan rak buku" />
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
      {camera && <CameraDialog onCapture={upload} onClose={() => setCamera(false)} />}
    </form>
  );
}
