// components/NotFound.jsx - halaman 404 (alamat salah / username tidak ada)
export default function NotFound({
  title = 'Profil tidak ditemukan',
  text = 'Periksa kembali username pada alamat profil.',
}) {
  return (
    <div className="notfound-page">
      <p className="notfound-code">404</p>
      <h1 className="t-h2 mb-0">{title}</h1>
      <p className="t-body c-muted mb-0">{text}</p>
    </div>
  );
}