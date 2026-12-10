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

export default function App() {
  useEffect(() => { scheduleAll() }, [])   // #20 jadwalkan ulang pengingat setiap ProfilKu dibuka

  return (
    <>
      <Navbar />
      <main id="konten" className="container py-4" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Navigate to="/jelajahi" replace />} />
          <Route path="/jelajahi" element={<Jelajahi />} />
          <Route path="/u/:username" element={<Profil />} />
          <Route path="/tersimpan" element={<Tersimpan />} />
          <Route path="/editor" element={<RequireLogin><Editor /></RequireLogin>} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<h1>Halaman tidak ditemukan</h1>} />
        </Routes>
      </main>
    </>
  )
}