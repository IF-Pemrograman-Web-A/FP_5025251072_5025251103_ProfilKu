// pages/Editor.jsx - editor milik pemilik profil (Deborah, #7-#13)
// Semua data editor disimpan di sini (satu sumber kebenaran), lalu dibagikan ke anak lewat props.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError, uploadFile } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import ProfileForm from '../components/editor/ProfileForm.jsx';
import BlockList from '../components/editor/BlockList.jsx';
import BlockDialog from '../components/editor/BlockDialog.jsx';
import Preview from '../components/editor/Preview.jsx';
import StatsCard from '../components/editor/StatsCard.jsx';

export default function Editor() {
  const { rename, forget } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);              // #7 isi form identitas
  const [errors, setErrors] = useState({});            // #7 error per field dari server (422/409)
  const [blocks, setBlocks] = useState([]);            // daftar blok
  const [editing, setEditing] = useState(undefined);   // #10 undefined = dialog tutup, null = tambah, object = edit
  const [msg, setMsg] = useState(null);                // pesan untuk aria-live

  // Kalau token sudah tidak berlaku (401), hapus dan arahkan ke login
  function handle401(err) {
    if (err instanceof ApiError && err.status === 401) { forget(); navigate('/login'); return true; }
    return false;
  }

  // ---------- Muat profil + blok saat halaman dibuka (#7) ----------
  useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const [me, bl] = await Promise.all([api('/me'), api('/me/blocks')]);
        if (batal) return;
        setForm(me.data);
        setBlocks(bl.data);
      } catch (err) {
        if (!batal && !handle401(err)) setMsg({ type: 'warning', text: 'Tidak bisa memuat profil dari server.' });
      }
    })();
    return () => { batal = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Ubah satu field ----------
  function update(name, value) {
    setForm(prev => ({ ...prev, [name]: value }));
  }

  // ---------- Simpan profil: PUT /api/me/profile (#7) ----------
  async function saveProfile() {
    const body = {
      display_name: form.display_name, username: form.username, headline: form.headline,
      bio: form.bio, theme: form.theme, photo_path: form.photo_path, photo_alt: form.photo_alt,
    };
    try {
      const res = await api('/me/profile', { method: 'PUT', body });
      setForm(res.data);
      setErrors({});
      rename(res.data.username);
      setMsg({ type: 'success', text: 'Profil tersimpan dan sudah tampil di halaman publik.' });
    } catch (err) {
      if (handle401(err)) return;
      if (err instanceof ApiError) {                     // 409 / 422 dari server
        setErrors(err.fields);
        setMsg({ type: 'danger', text: err.message });
      } else {
        setMsg({ type: 'danger', text: 'Gagal menyimpan, cek koneksi.' });
      }
    }
  }

  // ---------- Upload foto profil (#8, #9) ----------
  async function uploadPhoto(file) {
    try {
      update('photo_path', await uploadFile(file, 'profile'));
      setMsg({ type: 'info', text: 'Foto terunggah. Isi teks alternatif, lalu klik Simpan.' });
      return true;
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
      return false;
    }
  }

  // ---------- Blok: PATCH, urutan, hapus, simpan (#10, #11) ----------
  async function patchBlock(id, body) {
    const res = await api(`/blocks/${id}`, { method: 'PATCH', body });
    setBlocks(prev => prev.map(b => (b.id === id ? res.data : b)));
  }

  async function reorder(from, to) {                     // dipakai drag & drop dan Naik/Turun
    if (from === to || from === null) return;
    const next = [...blocks];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setBlocks(next);
    try {
      for (const [i, b] of next.entries()) {            // PATCH hanya blok yang posisinya berubah
        if (b.position !== i + 1) await patchBlock(b.id, { position: i + 1 });
      }
    } catch (err) {
      setMsg({ type: 'danger', text: err.message || 'Gagal menyimpan urutan, cek koneksi.' });
    }
  }

  async function toggleVisibility(b) {
    try { await patchBlock(b.id, { visibility: b.visibility === 'public' ? 'draft' : 'public' }); }
    catch (err) { setMsg({ type: 'danger', text: err.message || 'Gagal, cek koneksi.' }); }
  }

  async function removeBlock(b) {
    if (!confirm(`Hapus blok "${b.title}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await api(`/blocks/${b.id}`, { method: 'DELETE' });
      setBlocks(prev => prev.filter(x => x.id !== b.id));
      setMsg({ type: 'success', text: 'Blok dihapus.' });
    } catch (err) {
      setMsg({ type: 'danger', text: err.message || 'Gagal, cek koneksi.' });
    }
  }

  async function saveBlock(body) {                       // POST (tambah) atau PUT (edit)
    try {
      const res = editing
        ? await api(`/blocks/${editing.id}`, { method: 'PUT', body })
        : await api('/blocks', { method: 'POST', body });
      setBlocks(prev => (editing ? prev.map(b => (b.id === res.data.id ? res.data : b)) : [...prev, res.data]));
      setEditing(undefined);
      setMsg({ type: 'success', text: 'Blok tersimpan.' });
      return {};
    } catch (err) {
      return err.fields && Object.keys(err.fields).length ? err.fields : { _form: err.message || 'Gagal, cek koneksi.' };
    }
  }

  if (!form) return <p role="status">{msg ? msg.text : 'Memuat editor...'}</p>;

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <p className="section-label mb-1">Menu Personal</p>
          <h1 className="h3 fw-bold mb-0">Editor Profil</h1>
        </div>
      </div>
      <div aria-live="polite">
        {msg && <div className={`alert alert-${msg.type} py-2`}>{msg.text}</div>}
      </div>
      <div className="row g-4">
        <div className="col-lg-7 d-flex flex-column gap-4">
          <ProfileForm form={form} errors={errors} onChange={update} onSubmit={saveProfile} onUpload={uploadPhoto} />
          <section className="card card-body gap-2" aria-labelledby="h-blocks">
            <div className="d-flex justify-content-between align-items-center">
              <h2 id="h-blocks" className="h5 mb-0">Blok konten</h2>
              <button className="btn btn-outline-primary btn-sm" type="button" onClick={() => setEditing(null)}>Tambah blok</button>
            </div>
            <p className="small text-body-secondary mb-1">Seret untuk mengatur urutan, atau pakai tombol Naik/Turun.</p>
            <BlockList blocks={blocks} onReorder={reorder} onEdit={setEditing} onDelete={removeBlock} onToggle={toggleVisibility} />
          </section>
        </div>
        <aside className="col-lg-5 d-flex flex-column gap-4" aria-label="Pratinjau dan statistik">
          <Preview profile={form} blocks={blocks} />
          <StatsCard />
        </aside>
      </div>
      {editing !== undefined && <BlockDialog block={editing} onSave={saveBlock} onClose={() => setEditing(undefined)} />}
    </>
  );
}
