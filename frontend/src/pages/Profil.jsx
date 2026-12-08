import { useParams } from 'react-router-dom'

// Diisi di tugas #16: halaman publik /u/:username.
export default function Profil() {
  const { username } = useParams()
  return <h1>Profil @{username}</h1>
}
