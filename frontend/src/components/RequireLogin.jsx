// components/RequireLogin.jsx - halaman yang wajib login; kalau belum, arahkan ke /login
import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext.jsx'

export default function RequireLogin({ children }) {
  const { username } = useAuth()
  return username ? children : <Navigate to="/login" replace />
}