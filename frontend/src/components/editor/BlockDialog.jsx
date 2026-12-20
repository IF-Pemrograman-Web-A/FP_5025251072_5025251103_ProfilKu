// components/editor/BlockDialog.jsx - dialog tambah/edit blok (#10, #12)
// Blok Tentang, Proyek, dan Agenda boleh punya SATU dokumen pendukung: gambar (JPG/PNG) atau PDF.
import { useEffect, useRef, useState } from 'react';
import Field from '../Field.jsx';
import { mediaUrl, uploadFile } from '../../lib/api.js';

const EMPTY = { type: 'about', title: '', content: '', url: '', event_at: '', image_path: null, image_alt: '',
  doc_path: null, doc_name: '', visibility: 'public' };
const WITH_ATTACH = ['about', 'project', 'agenda'];      // Skill dan Link tidak memakai lampiran
const IMAGE_TYPES = ['image/jpeg', 'image/png'];          // JPG/JPEG dan PNG (WebP tidak)
const MAX_FILE = 100 * 1024 * 1024;                         // batas hosting InfinityFree 100 MB                        // batas hosting InfinityFree 10 MB
const ALT_HINT = 'Ceritakan isi gambar ini untuk pengguna yang tidak bisa melihatnya.';

export default function BlockDialog({ block, onSave, onClose }) {
  const ref = useRef(null);                            // akses langsung ke elemen <dialog>
  const fileRef = useRef(null);
  const [form, setForm] = useState(() =>
    block ? { ...EMPTY, ...block, event_at: block.event_at?.slice(0, 16) || '' } : EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);             // PDF sedang diunggah

  useEffect(() => { ref.current.showModal(); }, []);  // buka sebagai modal saat komponen muncul
  const set = (name) => (e) => setForm(f => ({ ...f, [name]: e.target.value }));
  const canAttach = WITH_ATTACH.includes(form.type);
  const hasAttach = form.image_path || form.doc_path;
  const attachError = (msg) => setErrors(er => ({ ...er, attachment: msg }));

  // Satu pintu untuk lampiran: gambar -> crop dulu, PDF -> langsung unggah
   // Satu pintu untuk lampiran: gambar dan PDF langsung diunggah apa adanya (tanpa crop)
  async function pickFile(e) {
    const file = e.target.files[0];
    e.target.value = '';                               // kosongkan lagi, supaya nama file lama tidak tertinggal
    if (!file) return;
    attachError(undefined);

    const isImage = IMAGE_TYPES.includes(file.type);
    const isPdf = file.type === 'application/pdf';
    if (!isImage && !isPdf) return attachError('Format harus JPG, PNG, atau PDF.');
    if (file.size > MAX_FILE) return attachError('File terlalu besar (maksimal 100 MB). Kecilkan dulu ukurannya, lalu coba lagi.');

    setBusy(true);
    try {
      if (isImage) {
        const path = await uploadFile(file, 'block');
        setForm(f => ({ ...f, image_path: path, doc_path: null, doc_name: '' }));                 // PDF lama diganti
      } else {
        const path = await uploadFile(file, 'doc');
        const name = file.name.replace(/\.pdf$/i, '').slice(0, 160);
        setForm(f => ({ ...f, doc_path: path, doc_name: name, image_path: null, image_alt: '' })); // gambar lama diganti
      }
    } catch (err) {
      attachError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function removeAttach() {
    setForm(f => ({ ...f, image_path: null, image_alt: '', doc_path: null, doc_name: '' }));
  }

  async function submit(e) {
    e.preventDefault();
    const t = form.type;
    const a = WITH_ATTACH.includes(t);
    const body = {                                     // field yang tidak relevan dikirim null
      type: t, title: form.title, content: form.content, visibility: form.visibility,
      url: t === 'link' ? form.url : null,
      event_at: t === 'agenda' ? form.event_at : null,
      image_path: a ? form.image_path : null,
      image_alt: a ? form.image_alt : null,
      doc_path: a ? form.doc_path : null,
      doc_name: a ? form.doc_name : null,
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

        {canAttach && (
          <div>
            <span className="form-label d-block">Dokumen pendukung (opsional)</span>
            {form.image_path && <img className="block-thumb d-block mb-2" src={mediaUrl(form.image_path)} alt="" />}
            {form.doc_path && (
              <p className="small mb-2">📄 <a href={mediaUrl(form.doc_path)} target="_blank" rel="noopener">{form.doc_name || 'Dokumen'}</a></p>
            )}
            <div className="d-flex flex-wrap gap-2">
              <label className={`btn btn-outline-secondary btn-sm mb-0${busy ? ' disabled' : ''}`} htmlFor="bd-file">
                {busy ? 'Mengunggah…' : hasAttach ? 'Ganti dokumen' : 'Pilih dokumen'}
              </label>
              <input ref={fileRef} id="bd-file" className="visually-hidden" type="file" disabled={busy}
                accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={pickFile} />
              {hasAttach && <button className="btn btn-outline-danger btn-sm" type="button" onClick={removeAttach}>Hapus dokumen</button>}
            </div>
            <p className="form-text mb-0">JPG, PNG, atau PDF. Maksimal 100 MB.</p>
            {(errors.attachment || errors.doc_path || errors.image_path) && (
              <div className="text-danger small mt-1" role="alert">{errors.attachment || errors.doc_path || errors.image_path}</div>
            )}
          </div>
        )}
        {canAttach && form.image_path && (
          <Field label="Deskripsi gambar" hint={ALT_HINT} value={form.image_alt || ''} error={errors.image_alt}
            onChange={set('image_alt')} placeholder="mis. Tampilan aplikasi Todo di layar laptop" />
        )}
        {canAttach && form.doc_path && (
          <Field label="Nama dokumen" hint="Nama yang tampil di halaman publik." value={form.doc_name || ''}
            error={errors.doc_name} onChange={set('doc_name')} />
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