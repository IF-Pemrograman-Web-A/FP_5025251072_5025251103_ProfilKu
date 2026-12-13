import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext.jsx'

function temaAwal() {
  try {
    return localStorage.getItem('tema') === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export default function Navbar() {
  const [tema, setTema] = useState(temaAwal)
  const [installEvt, setInstallEvt] = useState(null)   // #24 event beforeinstallprompt
  const { username, logout } = useAuth()
  const navigate = useNavigate()

  // Setiap state "tema" berubah: pasang ke <html> dan simpan ke localStorage.
  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', tema)
    try {
      localStorage.setItem('tema', tema)
    } catch {
      // localStorage bisa diblokir (mis. mode privat); tema tetap jalan tanpa disimpan.
    }
  }, [tema])

  // #24 Tangkap tawaran install dari browser, simpan untuk dipakai tombol Install App.
  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setInstallEvt(e) }
    const onInstalled = () => setInstallEvt(null)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const gelap = tema === 'dark'

  async function install() {   // #24
    installEvt.prompt()
    await installEvt.userChoice
    setInstallEvt(null)
  }

  async function keluar() {
    await logout()          // hapus token di server + Local Storage
    navigate('/login')
  }

  return (
    <header>
      <a className="skip-link" href="#konten">Langsung ke konten</a>
      <nav className="navbar navbar-expand bg-body-tertiary border-bottom" aria-label="Navigasi utama">
        <div className="container flex-wrap gap-2">
          <Link className="navbar-brand fw-bold" to="/">ProfilKu</Link>

          <ul className="navbar-nav me-auto">
            <li className="nav-item"><NavLink className="nav-link" to="/jelajahi">Jelajahi</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/tersimpan">Tersimpan</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/editor">Editor</NavLink></li>
          </ul>

          {installEvt && (
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={install}>
              Install App
            </button>
          )}
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            aria-pressed={gelap}
            onClick={() => setTema(gelap ? 'light' : 'dark')}
          >
            {gelap ? 'Mode terang' : 'Mode gelap'}
          </button>
          {username ? (
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={keluar}>
              Keluar ({username})
            </button>
          ) : (
            <NavLink className="btn btn-outline-primary btn-sm" to="/login">Login</NavLink>
          )}
        </div>
      </nav>
    </header>
  )
}