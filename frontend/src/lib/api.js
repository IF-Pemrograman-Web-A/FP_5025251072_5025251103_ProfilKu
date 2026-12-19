// lib/api.js - satu pintu untuk semua panggilan REST API
const TOKEN = 'rupa_token';
export const getToken = () => localStorage.getItem(TOKEN);
export const setToken = (t) => localStorage.setItem(TOKEN, t);
export const clearToken = () => { localStorage.removeItem(TOKEN); localStorage.removeItem('rupa_user'); };
               // batas dalam MB: dokumen 10, gambar (sudah dikompres) 2

// Error dari API membawa status (401, 422, ...) dan error per field
export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

// Contoh: await api('/blocks', { method: 'POST', body: { type: 'about', title: 'Halo' } })
export async function api(path, { method = 'GET', body = null, form = null } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;   // token login (#4)

  let payload = null;
  if (form) payload = form;                                 // FormData untuk upload file
  else if (body !== null) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch('/api' + path, { method, headers, body: payload });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = data.error || {};
    throw new ApiError(res.status, err.message || 'Terjadi kesalahan', err.fields || {});
  }
  return data;
}

// Path foto dari API berbentuk "uploads/..." (relatif). Di alamat seperti /u/nadia
// browser akan mencarinya di /u/uploads/..., jadi selalu jadikan absolut.
export const mediaUrl = (path) => (path ? '/' + path : null);

// Upload foto (#8): cek ukuran di browser dulu, lalu kirim sebagai multipart/form-data
// Upload file (#8): cek ukuran di browser dulu, lalu kirim sebagai multipart/form-data.
// Hasil: { path, size } -> path untuk disimpan ke database, size (byte) untuk ditampilkan (mis. "1,2 MB").
export async function uploadMedia(file, purpose) {
  const max = purpose === 'profile' ? 2 : 100;              // MB: foto profil (sudah di-crop) 2, lampiran blok 100
  if (file.size > max * 1024 * 1024) throw new ApiError(413, `File terlalu besar (maksimal ${max} MB)`);
  const fd = new FormData();
  fd.append('file', file);
  fd.append('purpose', purpose);                            // 'profile', 'block', atau 'doc'
  const res = await api('/media', { method: 'POST', form: fd });
  return res.data;                                          // { path: 'uploads/doc_....pdf', size: 1258291 }
}

// Versi singkat untuk yang hanya butuh path-nya (foto profil, gambar blok)
export async function uploadFile(file, purpose) {
  const { path } = await uploadMedia(file, purpose);
  return path;
}