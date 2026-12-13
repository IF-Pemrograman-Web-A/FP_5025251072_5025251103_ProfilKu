// components/editor/BlockDialog.jsx - dialog tambah/edit blok (#10, #12)
import { useEffect, useRef, useState } from 'react';
import Field from '../Field.jsx';
import { uploadFile } from '../../lib/api.js';

const EMPTY = { type: 'about', title: '', content: '', url: '', event_at: '', image_path: null, image_alt: '', visibility: 'public' };

export default function BlockDialog({ block, onSave, onClose }) {
  const ref = useRef(null);                            // akses langsung ke elemen <dialog>
  const [form, setForm] = useState(() =>
    block ? { ...EMPTY, ...block, event_at: block.event_at?.slice(0, 16) || '' } : EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => { ref.current.showModal(); }, []);  // buka sebagai modal saat komponen muncul
  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  async function uploadImage(file) {                   // foto proyek
    try { setForm({ ...form, image_path: await uploadFile(file, 'block') }); }
    catch (err) { setErrors({ _form: err.message }); }
  }

  async function submit(e) {
    e.preventDefault();
    const t = form.type;
    const body = {                                     // field yang tidak relevan dikirim null
      type: t, title: form.title, content: form.content, visibility: form.visibility,
      url: t === 'link' ? form.url : null,
      event_at: t === 'agenda' ? form.event_at : null,
      image_path: t === 'project' ? form.image_path : null,
      image_alt: t === 'project' ? form.image_alt : null,
    };
    setErrors(await onSave(body));                     // {} kalau berhasil
  }

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="bd-title">
      <form className="p-4 d-flex flex-column gap-3" noValidate onSubmit={submit}>
        <h2 id="bd-title" className="h5 mb-0">{block ? 'Edit blok' : 'Tambah blok'}</h2>
        <div>
          <label className="form-label" htmlFor="bd-type">Jenis blok</label>
          <select id="bd-type" className="form-select" value={form.type} onChange={set('type')}>
            <option value="about">Tentang</option>
            <option value="project">Proyek</option>
            <option value="skill">Skill (pisahkan dengan koma)</option>
            <option value="link">Link</option>
            <option value="agenda">Agenda</option>
          </select>
        </div>
        <Field label="Judul" value={form.title} error={errors.title} onChange={set('title')} />
        <Field label="Isi" as="textarea" rows={3} value={form.content || ''} error={errors.content} onChange={set('content')} />
        {form.type === 'link' && <Field label="URL" type="url" placeholder="https://" value={form.url || ''} error={errors.url} onChange={set('url')} />}
        {form.type === 'agenda' && <Field label="Tanggal & jam agenda" type="datetime-local" value={form.event_at} error={errors.event_at} onChange={set('event_at')} />}
        {form.type === 'project' && (
          <>
            <div>
              <label className="form-label" htmlFor="bd-image">Foto proyek</label>
              <input id="bd-image" className="form-control" type="file" accept="image/jpeg,image/png,image/webp"
                onChange={(e) => e.target.files[0] && uploadImage(e.target.files[0])} />
              {form.image_path && <p className="small text-success mb-0">Foto terunggah.</p>}
            </div>
            <Field label="Teks alternatif foto" value={form.image_alt || ''} error={errors.image_alt} onChange={set('image_alt')} />
          </>
        )}
        <div>
          <label className="form-label" htmlFor="bd-vis">Visibilitas</label>
          <select id="bd-vis" className="form-select" value={form.visibility} onChange={set('visibility')}>
            <option value="public">Publik</option>
            <option value="draft">Draft (privat)</option>
          </select>
        </div>
        {errors._form && <div className="alert alert-danger py-2" role="alert">{errors._form}</div>}
        <div className="d-flex justify-content-end gap-2">
          <button className="btn btn-outline-secondary" type="button" onClick={() => ref.current.close()}>Batal</button>
          <button className="btn btn-primary" type="submit">Simpan blok</button>
        </div>
      </form>
    </dialog>
  );
}
