// pages/Login.jsx - form Masuk & Daftar (controlled component)
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CircleAlert } from 'lucide-react';
import { useAuth } from '../lib/AuthContext.jsx';
import Field from '../components/Field.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
    const modeDaftar = useLocation().pathname === '/daftar';   // tab aktif ditentukan dari alamat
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
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="t-h2 mb-0">{modeDaftar ? 'Daftar akun ProfilKu' : 'Masuk ke ProfilKu'}</h1>

        <nav className="auth-tabs" aria-label="Masuk atau daftar">
          <Link className={`auth-tab ${modeDaftar ? '' : 'is-active'}`} to="/login"
            aria-current={modeDaftar ? undefined : 'page'}>Masuk</Link>
          <Link className={`auth-tab ${modeDaftar ? 'is-active' : ''}`} to="/daftar"
            aria-current={modeDaftar ? 'page' : undefined}>Daftar</Link>
        </nav>

        {msg && (
          <div className="alert-v2 error" role="alert">
            <CircleAlert size={20} strokeWidth={2} aria-hidden="true" /><span>{msg}</span>
          </div>
        )}

        {modeDaftar ? (
          <form className="auth-form" noValidate onSubmit={(e) => submit(e, '/auth/register', daftar)}>
            <Field label="Nama tampilan" name="display_name" value={daftar.display_name} onChange={ubah(setDaftar)}
              error={errors.display_name} placeholder="Masukkan nama lengkap" autoComplete="name" />
            <Field label="Username" name="username" value={daftar.username} onChange={ubah(setDaftar)}
              error={errors.username} placeholder="Masukkan username" autoComplete="username" />
            <Field label="Email" name="email" type="email" value={daftar.email} onChange={ubah(setDaftar)}
              error={errors.email} placeholder="nama@email.com" autoComplete="email" />
            <Field label="Kata sandi" name="password" type="password" value={daftar.password} onChange={ubah(setDaftar)}
              error={errors.password} hint="Minimal 8 karakter." placeholder="Masukkan kata sandi" autoComplete="new-password" />
            <button className="btn btn-primary w-100" type="submit">Daftar</button>
          </form>
        ) : (
          <form className="auth-form" noValidate onSubmit={(e) => submit(e, '/auth/login', masuk)}>
            <Field label="Username" name="username" value={masuk.username} onChange={ubah(setMasuk)}
              placeholder="Masukkan username" autoComplete="username" />
            <Field label="Kata sandi" name="password" type="password" value={masuk.password} onChange={ubah(setMasuk)}
              placeholder="Masukkan kata sandi" autoComplete="current-password" />
            <button className="btn btn-primary w-100" type="submit">Masuk</button>
          </form>
        )}
      </div>
    </div>
  );
}
