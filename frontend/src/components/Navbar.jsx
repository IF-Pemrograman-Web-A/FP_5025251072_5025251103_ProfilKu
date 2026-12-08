import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

function temaAwal() {
  try {
    return localStorage.getItem('tema') === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export default function Navbar() {
  const [tema, setTema] = useState(temaAwal)

  // Setiap state "tema" berubah: pasang ke <html> dan simpan ke localStorage.
  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', tema)
    try {
      localStorage.setItem('tema', tema)
    } catch {
      // localStorage bisa diblokir (mis. mode privat); tema tetap jalan tanpa disimpan.
    }
  }, [tema])

  const gelap = tema === 'dark'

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

          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            aria-pressed={gelap}
            onClick={() => setTema(gelap ? 'light' : 'dark')}
          >
            {gelap ? 'Mode terang' : 'Mode gelap'}
          </button>
          <NavLink className="btn btn-outline-primary btn-sm" to="/login">Login</NavLink>
        </div>
      </nav>
    </header>
  )
}
