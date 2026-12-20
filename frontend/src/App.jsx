import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Jelajahi from './pages/Jelajahi'
import Profil from './pages/Profil'
import Tersimpan from './pages/Tersimpan'
import Editor from './pages/Editor'
import Login from './pages/Login'
import RequireLogin from './components/RequireLogin'
import { scheduleAll } from './lib/reminders.js'
import NotFound from './components/NotFound.jsx';

// Pembungkus sementara: isi halaman di tengah (maks. 1040 px).
// Dipakai halaman yang belum didesain ulang; dihapus satu per satu saat halamannya selesai.

export default function App() {
  useEffect(() => { scheduleAll() }, [])   // #20 jadwalkan ulang pengingat setiap ProfilKu dibuka

  return (
    <>
      <Navbar />
      <main id="konten" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Navigate to="/jelajahi" replace />} />
          <Route path="/jelajahi" element={<Jelajahi />} />
          <Route path="/u/:username" element={<Profil />} />
          <Route path="/tersimpan" element={<Tersimpan />} />
          <Route path="/editor" element={<RequireLogin><Editor /></RequireLogin>} />
          <Route path="/login" element={<Login key="masuk" />} />
          <Route path="/daftar" element={<Login key="daftar" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}