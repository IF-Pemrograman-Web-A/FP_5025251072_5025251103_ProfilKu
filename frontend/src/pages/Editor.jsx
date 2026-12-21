// pages/Editor.jsx - editor milik pemilik profil (Deborah, #7-#15)
// Semua data editor disimpan di sini (satu sumber kebenaran), lalu dibagikan ke anak lewat props.
import { useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, Clock, Info, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError, uploadFile } from '../lib/api.js';
import { idbAll, idbDelete, idbGet, idbPut } from '../lib/idb.js';
import { useAuth } from '../lib/AuthContext.jsx';
import ProfileForm from '../components/editor/ProfileForm.jsx';
import BlockList from '../components/editor/BlockList.jsx';
import BlockDialog from '../components/editor/BlockDialog.jsx';
import Preview from '../components/editor/Preview.jsx';
import StatsCard from '../components/editor/StatsCard.jsx';
import ConfirmDialog from '../components/editor/ConfirmDialog.jsx';

export default function Editor() {
  const { username, rename, forget } = useAuth();
  const draftKey = `profile-${username}`;         // draft disimpan per akun, mis. "profile-nadia"
  const navigate = useNavigate();
  const [form, setForm] = useState(null);              // #7 isi form identitas
  const [errors, setErrors] = useState({});            // #7 error per field dari server (422/409)
  const [blocks, setBlocks] = useState([]);            // #10 daftar blok
  const [editing, setEditing] = useState(undefined); 
  const [deleting, setDeleting] = useState(null);      // blok yang akan dihapus (dialog konfirmasi terbuka)  // undefined = dialog tutup, null = tambah, object = edit
  const [msg, setMsg] = useState(null);                // pesan untuk aria-live
  const [draftStatus, setDraftStatus] = useState('');  // #14
  const draftTimer = useRef(null);

  // Kalau token sudah tidak berlaku (401), hapus dan arahkan ke login
  function handle401(err) {
    if (err instanceof ApiError && err.status === 401) { forget(); navigate('/login'); return true; }
    return false;
  }

  // ---------- Muat data + pulihkan draft (#7, #14) ----------
  useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const [me, bl] = await Promise.all([api('/me'), api('/me/blocks')]);
        const draft = await idbGet('drafts', draftKey);
        if (batal) return;
        setBlocks(bl.data);
        setForm(draft ? { ...me.data, ...draft.data } : me.data);
        if (draft) setMsg({ type: 'info', text: 'Draft yang belum disimpan dipulihkan. Klik Simpan untuk mempublikasikan.' });
      } catch (err) {
        if (!batal && !handle401(err)) setMsg({ type: 'warning', text: 'Tidak bisa memuat profil dari server.' });
      }
    })();
    return () => { batal = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Antrean offline: kirim ulang saat online (#14) ----------
  useEffect(() => {
    async function flush() {
      for (const item of await idbAll('queue')) {
        try {
          await api(item.path, { method: item.method, body: item.body });
          await idbDelete('queue', item.id);
          setMsg({ type: 'success', text: 'Perubahan saat offline sudah terkirim.' });
        } catch (err) {
          if (!(err instanceof ApiError)) return;          // masih offline, coba lagi nanti
          await idbDelete('queue', item.id);              // ditolak server: buang, beri tahu alasannya
          setMsg({ type: 'danger', text: 'Perubahan offline ditolak: ' + err.message });
        }
      }
    }
    flush();
    window.addEventListener('online', flush);
    return () => window.removeEventListener('online', flush);
  }, []);

  // ---------- Ubah satu field + simpan draft dengan debounce (#13, #14) ----------
  function update(name, value) {
    const next = { ...form, [name]: value };
    setForm(next);                                       // Preview ikut berubah otomatis (#13)
    clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(async () => {
      await idbPut('drafts', { key: draftKey, data: next, savedAt: Date.now() });
      const jam = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      setDraftStatus(`Draft tersimpan di perangkat · ${jam}`);
    }, 400);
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
      clearTimeout(draftTimer.current);
      await idbDelete('drafts', draftKey);
      setDraftStatus('');
      setMsg({ type: 'success', text: 'Profil tersimpan dan sudah tampil di halaman publik.' });
    } catch (err) {
      if (handle401(err)) return;
      if (err instanceof ApiError) {                     // 409 / 422 dari server
        setErrors(err.fields);
        setMsg({ type: 'danger', text: err.message });
      } else {                                           // jaringan putus -> antrean
        await idbPut('queue', { method: 'PUT', path: '/me/profile', body });
        setMsg({ type: 'warning', text: 'Kamu sedang offline. Perubahan disimpan di perangkat dan dikirim otomatis saat online.' });
      }
    }
  }

  // ---------- Upload foto profil (#8, #9) ----------
  async function uploadPhoto(file) {
    try {
      update('photo_path', await uploadFile(file, 'profile'));
      setMsg({ type: 'info', text: 'Foto terunggah. Isi deskripsi foto, lalu klik Simpan.' });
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
  // Klik ikon hapus -> buka dialog konfirmasi dulu
  function removeBlock(b) {
    setDeleting(b);
  }

  // Klik "Hapus" di dialog -> baru benar-benar dihapus di server
  async function confirmDelete() {
    try {
      await api(`/blocks/${deleting.id}`, { method: 'DELETE' });
      setBlocks(prev => prev.filter(x => x.id !== deleting.id));
      setMsg({ type: 'success', text: 'Blok dihapus.' });
    } catch (err) {
      setMsg({ type: 'danger', text: err.message || 'Gagal, cek koneksi.' });
    }
    setDeleting(null);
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

  if (!form) return <div className="container-v2 editor-page"><p role="status">{msg ? msg.text : 'Memuat editor...'}</p></div>;
  return (
    <div className="container-v2 editor-page">
      {/* Judul halaman + status draft */}
      <div className="page-head">
        <div>
          <p className="eyebrow">Menu personal</p>
          <h1 className="t-h1">Editor Profil</h1>
        </div>
        <p className="draft-status t-small c-muted" aria-live="polite">
          {draftStatus && <><Clock size={18} strokeWidth={2} aria-hidden="true" /> {draftStatus}</>}
        </p>
      </div>

      <div aria-live="polite">{msg && <Pesan msg={msg} />}</div>

      {/* Dua kolom: kiri formulir (640 px), kanan pratinjau + statistik */}
      <div className="editor-cols">
        <div className="editor-main">
          <ProfileForm form={form} errors={errors} onChange={update} onSubmit={saveProfile} onUpload={uploadPhoto} />

          <section className="card-v2 card-stack" aria-labelledby="h-blocks">
            <div className="card-head">
              <div>
                <h2 id="h-blocks" className="t-h2">Blok konten</h2>
                <p className="t-body-s c-muted mt-2 mb-0">Seret untuk mengatur urutan, atau pakai tombol Naik/Turun.</p>
              </div>
              <button className="btn btn-primary" type="button" onClick={() => setEditing(null)}>
                <Plus size={18} strokeWidth={2} aria-hidden="true" /> Tambah blok
              </button>
            </div>
            <BlockList blocks={blocks} onReorder={reorder} onEdit={setEditing} onDelete={removeBlock} onToggle={toggleVisibility} />
          </section>
        </div>

        <aside className="editor-side" aria-label="Pratinjau dan statistik">
          <Preview profile={form} blocks={blocks} />
          <StatsCard />
        </aside>
      </div>

      {editing !== undefined && <BlockDialog block={editing} onSave={saveBlock} onClose={() => setEditing(undefined)} />}
      {deleting && (
        <ConfirmDialog title="Hapus blok" confirmLabel="Hapus" onConfirm={confirmDelete} onClose={() => setDeleting(null)}>
          Hapus blok &ldquo;{deleting.title}&rdquo;? Tindakan ini tidak bisa dibatalkan.
        </ConfirmDialog>
      )}
    </div>
  );
}

// Alert sesuai spesifikasi: sukses (hijau), info (biru), error (merah), masing-masing dengan ikon
const JENIS_ALERT = {
  success: { kelas: 'sukses', Icon: CircleCheck },
  info:    { kelas: 'info',   Icon: Info },
  warning: { kelas: 'info',   Icon: Info },          // offline / antrean: pakai gaya info
  danger:  { kelas: 'error',  Icon: CircleAlert },
};

function Pesan({ msg }) {
  const { kelas, Icon } = JENIS_ALERT[msg.type] || JENIS_ALERT.info;
  return (
    <div className={`alert-v2 ${kelas}`}>
      <Icon size={20} strokeWidth={2} aria-hidden="true" />
      <span>{msg.text}</span>
    </div>
  );
}
