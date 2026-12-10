// pages/Login.jsx - form Masuk & Daftar (controlled component)
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext.jsx';
import Field from '../components/Field.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [masuk, setMasuk] = useState({ username: '', password: '' });
  const [daftar, setDaftar] = useState({ display_name: '', username: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');

  async function submit(e, path, body) {
    e.preventDefault();
    try {
      await login(path, body);
      navigate('/editor');
    } catch (err) {
      setErrors(err.fields || {});
      setMsg(err.message);
    }
  }
  const ubah = (setter) => (e) => setter(prev => ({ ...prev, [e.target.name]: e.target.value }));

  return (
    <>
      <h1 className="h3 fw-bold mb-4">Masuk ke ProfilKu</h1>
      {msg && <div className="alert alert-danger py-2" role="alert">{msg}</div>}
      <div className="row g-4">
        <form className="col-md-6 card card-body gap-3" noValidate onSubmit={(e) => submit(e, '/auth/login', masuk)}>
          <h2 className="h5 mb-0">Sudah punya akun</h2>
          <Field label="Username" name="username" value={masuk.username} onChange={ubah(setMasuk)} autoComplete="username" />
          <Field label="Password" name="password" type="password" value={masuk.password} onChange={ubah(setMasuk)} autoComplete="current-password" />
          <button className="btn btn-primary" type="submit">Masuk</button>
        </form>
        <form className="col-md-6 card card-body gap-3" noValidate onSubmit={(e) => submit(e, '/auth/register', daftar)}>
          <h2 className="h5 mb-0">Buat akun baru</h2>
          <Field label="Nama tampilan" name="display_name" value={daftar.display_name} onChange={ubah(setDaftar)} error={errors.display_name} />
          <Field label="Username" name="username" value={daftar.username} onChange={ubah(setDaftar)} error={errors.username} />
          <Field label="Email" name="email" type="email" value={daftar.email} onChange={ubah(setDaftar)} error={errors.email} />
          <Field label="Password (minimal 8 karakter)" name="password" type="password" value={daftar.password} onChange={ubah(setDaftar)} error={errors.password} autoComplete="new-password" />
          <button className="btn btn-outline-primary" type="submit">Daftar</button>
        </form>
      </div>
    </>
  );
}
