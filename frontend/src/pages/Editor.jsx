// pages/Editor.jsx - editor milik pemilik profil (Deborah, #7 #8 #9)
// Semua data editor disimpan di sini (satu sumber kebenaran), lalu dibagikan ke anak lewat props.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError, uploadFile } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import ProfileForm from '../components/editor/ProfileForm.jsx';
import StatsCard from '../components/editor/StatsCard.jsx';

export default function Editor() {
  const { rename, forget } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);              // #7 isi form identitas
  const [errors, setErrors] = useState({});            // #7 error per field dari server (422/409)
  const [blocks, setBlocks] = useState([]);            // daftar blok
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

  if (!form) return <p role="status">{msg ? msg.text : 'Memuat editor...'}</p>;

  return (
    <>
      <h1 className="h3 mb-3">Editor profil</h1>
      <div aria-live="polite">
        {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
      </div>
      <ProfileForm form={form} errors={errors} onChange={update} onSubmit={saveProfile} onUpload={uploadPhoto} />
      <p className="small text-body-secondary mt-3">Kamu punya {blocks.length} blok konten.</p>
      <StatsCard />
    </>
  );
}
