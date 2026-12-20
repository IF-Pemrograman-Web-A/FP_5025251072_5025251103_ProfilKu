import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Bookmark, Compass, Download, Moon, Sun, User } from 'lucide-react'
import { useAuth } from '../lib/AuthContext.jsx'

// Menu utama: di desktop hanya teks, di HP tampil dengan ikon di baris kedua
const MENU = [
  { to: '/editor', label: 'Profil Saya', Icon: User },
  { to: '/jelajahi', label: 'Jelajahi', Icon: Compass },
  { to: '/tersimpan', label: 'Tersimpan', Icon: Bookmark },
]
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
  const [online, setOnline] = useState(() => navigator.onLine)   // status koneksi untuk pil Online/Offline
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
    <header className="site-header">
      <a className="skip-link" href="#konten">Lewati ke konten utama</a>
      <nav className="nav-row container-v2" aria-label="Navigasi utama">
        <Link className="brand" to="/">
          <img className="brand-logo" src="/icon-192.png" alt="" width="30" height="30" />
          ProfilKu
        </Link>

        <ul className="nav-menu">
          {MENU.map(({ to, label, Icon }) => (
            <li key={to}>
              <NavLink className="nav-menu-link" to={to}>
                <Icon className="nav-menu-icon" size={16} strokeWidth={2} aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="nav-right">
          {installEvt && (
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={install}>
              <Download size={16} strokeWidth={2} aria-hidden="true" /> Install App
            </button>
          )}
          <span className={`status-pill ${online ? 'online' : 'offline'}`} role="status">
            {online ? 'Online' : 'Offline'}
          </span>
          <button type="button" className="nav-mode" aria-pressed={gelap}
            onClick={() => setTema(gelap ? 'light' : 'dark')}>
            {gelap ? <Sun size={20} strokeWidth={2} aria-hidden="true" /> : <Moon size={20} strokeWidth={2} aria-hidden="true" />}
            <span className="nav-mode-text">{gelap ? 'Mode terang' : 'Mode gelap'}</span>
          </button>
          {username ? (
            <button type="button" className="btn btn-outline-primary" onClick={keluar} title={`Keluar dari akun ${username}`}>
              Keluar
            </button>
          ) : (
            <NavLink className="btn btn-outline-primary" to="/login">Masuk</NavLink>
          )}
        </div>
      </nav>
    </header>
  )
}