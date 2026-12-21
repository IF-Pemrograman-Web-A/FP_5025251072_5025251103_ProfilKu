// components/editor/BlockDialog.jsx - dialog tambah/edit blok (#10, #12)
// Blok Tentang, Proyek, dan Kegiatan boleh punya foto (JPG/PNG) DAN lampiran PDF sekaligus.
import { useEffect, useRef, useState } from 'react';
import Field from '../Field.jsx';
import { CircleAlert, FileText } from 'lucide-react';
import { mediaUrl, uploadFile, uploadMedia } from '../../lib/api.js';
import PdfDialog from '../PdfDialog.jsx';

const EMPTY = { type: 'about', title: '', content: '', url: '', event_at: '', image_path: null, image_alt: '',
  doc_path: null, doc_name: '', doc_size: null, visibility: 'public' };
const WITH_ATTACH = ['about', 'project', 'agenda'];      // Skill dan Link tidak memakai lampiran
const IMAGE_TYPES = ['image/jpeg', 'image/png'];          // JPG/JPEG dan PNG (WebP tidak)
const MAX_FILE = 100 * 1024 * 1024;                        // batas lampiran blok 100 MB
const ALT_HINT = 'Ceritakan isi gambar ini untuk pengguna yang tidak bisa melihatnya.';

export default function BlockDialog({ block, onSave, onClose }) {
  const ref = useRef(null);                            // akses langsung ke elemen <dialog>
  const [form, setForm] = useState(() =>
    block ? { ...EMPTY, ...block, event_at: block.event_at?.slice(0, 16) || '' } : EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null);              // null | 'image' | 'doc' = sedang mengunggah apa
  const [pdfOpen, setPdfOpen] = useState(false);       // dialog pratinjau PDF terbuka atau tidak
    // Ada error dari server / isian? (error upload file tidak dihitung, karena sudah tampil di bawah kolomnya)
  const adaErrorForm = errors._form || Object.entries(errors).some(([k, v]) => v && k !== 'image_path' && k !== 'doc_path');

  useEffect(() => { ref.current.showModal(); }, []);  // buka sebagai modal saat komponen muncul
  const set = (name) => (e) => setForm(f => ({ ...f, [name]: e.target.value }));
  const canAttach = WITH_ATTACH.includes(form.type);
  const fileError = (field, msg) => setErrors(er => ({ ...er, [field]: msg }));   // error per kolom file

  // Foto: JPG/PNG, langsung diunggah apa adanya (tanpa crop)
  async function pickImage(e) {
    const file = e.target.files[0];
    e.target.value = '';                               // kosongkan lagi, supaya nama file lama tidak tertinggal
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return fileError('image_path', 'Foto harus JPG atau PNG.');
    if (file.size > MAX_FILE) return fileError('image_path', 'Foto terlalu besar (maksimal 100 MB). Kecilkan dulu ukurannya, lalu coba lagi.');
    fileError('image_path', undefined);
    setBusy('image');
    try {
      const path = await uploadFile(file, 'block');
      setForm(f => ({ ...f, image_path: path }));
    } catch (err) {
      fileError('image_path', err.message);
    } finally {
      setBusy(null);
    }
  }

  // Lampiran PDF: langsung diunggah, nama & ukuran file ikut disimpan
  async function pickDoc(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf') return fileError('doc_path', 'Lampiran harus berformat PDF.');
    if (file.size > MAX_FILE) return fileError('doc_path', 'PDF terlalu besar (maksimal 100 MB). Kecilkan dulu ukurannya, lalu coba lagi.');
    fileError('doc_path', undefined);
    setBusy('doc');
    try {
      const { path, size } = await uploadMedia(file, 'doc');
      const name = file.name.replace(/\.pdf$/i, '').slice(0, 160);
      setForm(f => ({ ...f, doc_path: path, doc_name: name, doc_size: size }));
    } catch (err) {
      fileError('doc_path', err.message);
    } finally {
      setBusy(null);
    }
  }

  const removeImage = () => setForm(f => ({ ...f, image_path: null, image_alt: '' }));
  const removeDoc = () => setForm(f => ({ ...f, doc_path: null, doc_name: '', doc_size: null }));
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
      doc_size: a ? form.doc_size : null,
    };
    setErrors(await onSave(body));                     // {} kalau berhasil
  }

  return (
    <dialog ref={ref} className="dialog-v2" aria-labelledby="bd-title"
      onClose={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="dialog-form" noValidate onSubmit={submit}>
        <h2 id="bd-title" className="t-h2">{block ? 'Edit blok' : 'Tambah blok'}</h2>
        {adaErrorForm && (
          <div className="alert-v2 error" role="alert">
            <CircleAlert size={20} strokeWidth={2} aria-hidden="true" />
            <span>{errors._form || 'Blok belum tersimpan. Periksa kolom yang ditandai.'}</span>
          </div>
        )}
        <div>
          <label className="form-label" htmlFor="bd-type">Jenis blok</label>
          <select id="bd-type" className="form-select" value={form.type} onChange={set('type')}>
            <option value="about">Tentang</option>
            <option value="project">Proyek</option>
            <option value="skill">Skill (pisahkan dengan koma)</option>
            <option value="link">Link</option>
            <option value="agenda">Kegiatan mendatang</option>
          </select>
        </div>
        <Field label="Judul" value={form.title} error={errors.title} onChange={set('title')} />
        <Field label="Isi" as="textarea" rows={3} value={form.content || ''} error={errors.content} onChange={set('content')} />
        {form.type === 'link' && <Field label="URL" type="url" placeholder="https://" value={form.url || ''} error={errors.url} onChange={set('url')} />}
        {form.type === 'agenda' && <Field label="Tanggal & jam kegiatan" type="datetime-local" value={form.event_at} error={errors.event_at} onChange={set('event_at')} />}

        {canAttach && (
          <div>
            <span className="form-label d-block" id="bd-image-label">{form.type === 'project' ? 'Foto proyek' : 'Foto'} (JPG atau PNG)</span>
            <div className="file-row">
              <label className={`file-pick${busy ? ' is-disabled' : ''}`} htmlFor="bd-image">
                {busy === 'image' ? 'Mengunggah…' : 'Pilih file'}
              </label>
              {form.image_path
                ? <><img className="file-row-thumb" src={mediaUrl(form.image_path)} alt="" /><span className="file-row-name">Foto terpasang</span></>
                : <span className="file-row-name">Belum ada file</span>}
              {form.image_path && <button className="btn btn-link btn-sm text-danger" type="button" onClick={removeImage}>Hapus</button>}
            </div>
            <input id="bd-image" className="visually-hidden" type="file" aria-labelledby="bd-image-label"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png" disabled={busy !== null} onChange={pickImage} />
            {errors.image_path && <div className="text-danger small mt-1" role="alert">{errors.image_path}</div>}
          </div>
        )}
        {canAttach && form.image_path && (
          <Field label="Deskripsi foto" hint={ALT_HINT} value={form.image_alt || ''} error={errors.image_alt}
            onChange={set('image_alt')} placeholder="mis. Ilustrasi buku terbuka dengan judul Ruang Baca" />
        )}
        {canAttach && (
          <div>
            <span className="form-label d-block" id="bd-doc-label">Lampiran PDF</span>
            <div className="file-row">
              {form.doc_path ? (
                <>
                  <FileText className="file-row-icon" size={18} strokeWidth={2} aria-hidden="true" />
                  <span className="file-row-name text-body">{form.doc_name || 'Dokumen'}.pdf</span>
                  <button className="btn btn-outline-primary btn-sm" type="button" onClick={() => setPdfOpen(true)}>Pratinjau</button>
                  <button className="btn btn-link btn-sm text-danger" type="button" onClick={removeDoc}>Hapus</button>
                </>
              ) : (
                <>
                  <label className={`btn btn-light border btn-sm mb-0${busy ? ' disabled' : ''}`} htmlFor="bd-doc">
                    {busy === 'doc' ? 'Mengunggah…' : 'Pilih file'}
                  </label>
                  <span className="file-row-name">Belum ada file</span>
                </>
              )}
            </div>
            <input id="bd-doc" className="visually-hidden" type="file" aria-labelledby="bd-doc-label"
              accept=".pdf,application/pdf" disabled={busy !== null} onChange={pickDoc} />
            <p className="form-text mb-0">Maksimal 100 MB per file.</p>
            {errors.doc_path && <div className="text-danger small mt-1" role="alert">{errors.doc_path}</div>}
          </div>
        )}
        <div>
          <label className="form-label" htmlFor="bd-vis">Visibilitas</label>
          <select id="bd-vis" className="form-select" value={form.visibility} onChange={set('visibility')}>
            <option value="public">Publik</option>
            <option value="draft">Draft (privat)</option>
          </select>
        </div>
        <div className="dialog-actions">
          <button className="btn btn-outline-primary" type="button" onClick={() => ref.current.close()}>Batal</button>
          <button className="btn btn-primary" type="submit">Simpan blok</button>
        </div>
      </form>
      {pdfOpen && <PdfDialog path={form.doc_path} name={form.doc_name} size={form.doc_size} onClose={() => setPdfOpen(false)} />}
    </dialog>
  );
}