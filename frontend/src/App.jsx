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

// Pembungkus sementara: isi halaman di tengah (maks. 1040 px).
// Dipakai halaman yang belum didesain ulang; dihapus satu per satu saat halamannya selesai.
function Wrap({ children }) {
  return <div className="container-v2 py-4">{children}</div>
}

export default function App() {
  useEffect(() => { scheduleAll() }, [])   // #20 jadwalkan ulang pengingat setiap ProfilKu dibuka

  return (
    <>
      <Navbar />
      <main id="konten" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Navigate to="/jelajahi" replace />} />
          <Route path="/jelajahi" element={<Wrap><Jelajahi /></Wrap>} />
          <Route path="/u/:username" element={<Profil />} />
          <Route path="/tersimpan" element={<Wrap><Tersimpan /></Wrap>} />
          <Route path="/editor" element={<RequireLogin><Wrap><Editor /></Wrap></RequireLogin>} />
          <Route path="/login" element={<Wrap><Login /></Wrap>} />
          <Route path="*" element={<Wrap><h1>Halaman tidak ditemukan</h1></Wrap>} />
        </Routes>
      </main>
    </>
  )
}