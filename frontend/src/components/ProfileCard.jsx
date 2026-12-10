// components/ProfileCard.jsx - kartu profil (dipakai Jelajahi dan Tersimpan)
import { mediaUrl } from '../lib/api.js';
import { initials } from '../lib/initials.js';

export default function ProfileCard({ profile, mine = false, children }) {
  const skills = (profile.skills || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 4);
  return (
    <article className={`card h-100 overflow-hidden theme-${profile.theme}`}>
      <div className="cover" style={{ height: 60 }} role="presentation" />
      <div className="card-body d-flex flex-column gap-2">
        {profile.photo_path
          ? <img className="avatar avatar-sm" src={mediaUrl(profile.photo_path)} alt={profile.photo_alt || ''} />
          : <div className="avatar avatar-sm" aria-hidden="true">{initials(profile.display_name)}</div>}
        <h2 className="h6 mb-0">{profile.display_name} {mine && <span className="badge text-bg-info">Profil kamu</span>}</h2>
        <p className="small text-body-secondary mb-0">u/{profile.username}{profile.headline ? ` · ${profile.headline}` : ''}</p>
        {skills.length > 0 && (
          <ul className="list-unstyled d-flex flex-wrap gap-1 mb-0">
            {skills.map(s => <li key={s} className="skill-chip">{s}</li>)}
          </ul>
        )}
        <div className="mt-auto d-flex gap-2">{children}</div>
      </div>
    </article>
  );
}