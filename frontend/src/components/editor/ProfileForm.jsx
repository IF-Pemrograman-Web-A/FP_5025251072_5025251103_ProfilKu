// components/editor/ProfileForm.jsx - form identitas (controlled component, #7)
// Form ini tidak menyimpan state sendiri: nilai dan perubahan datang dari Editor lewat props.
// Upload foto (#8) dan kamera (#9) ditambahkan nanti.
import Field from '../Field.jsx';
import { initials } from '../../lib/initials.js';

const THEMES = { indigo: 'Indigo', hutan: 'Hutan', senja: 'Senja', grafit: 'Grafit' };

export default function ProfileForm({ form, errors, onChange, onSubmit }) {
  const set = (name) => (e) => onChange(name, e.target.value);

  return (
    <form className="card card-body gap-3" noValidate onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
      <h2 className="h5 mb-0">Identitas</h2>
      <div className="avatar" style={{ marginTop: 0 }} aria-hidden="true">{initials(form.display_name)}</div>

      <div className="row g-3">
        <div className="col-md-6">
          <Field label="Nama tampilan" value={form.display_name || ''} error={errors.display_name} onChange={set('display_name')} />
        </div>
        <div className="col-md-6">
          <Field label="Username" value={form.username || ''} error={errors.username} onChange={set('username')} />
        </div>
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
    </form>
  );
}