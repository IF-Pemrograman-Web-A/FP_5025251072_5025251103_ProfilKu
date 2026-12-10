// lib/AuthContext.jsx - status login dibagikan ke semua komponen lewat Context
import { createContext, useContext, useState } from 'react';
import { api, getToken, setToken, clearToken } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Username hanya dianggap login kalau token juga ada
  const [username, setUsername] = useState(() => (getToken() ? localStorage.getItem('rupa_user') : null));

  async function login(path, body) {              // path: '/auth/login' atau '/auth/register'
    const res = await api(path, { method: 'POST', body });
    setToken(res.data.token);
    localStorage.setItem('rupa_user', res.data.username);
    setUsername(res.data.username);
  }

  async function logout() {
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* token sudah tidak berlaku */ }
    clearToken();
    setUsername(null);
  }

  function forget() {                             // dipanggil saat server menjawab 401
    clearToken();
    setUsername(null);
  }

  function rename(newName) {                      // username bisa diganti di editor
    localStorage.setItem('rupa_user', newName);
    setUsername(newName);
  }

  return (
    <AuthContext.Provider value={{ username, login, logout, forget, rename }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);