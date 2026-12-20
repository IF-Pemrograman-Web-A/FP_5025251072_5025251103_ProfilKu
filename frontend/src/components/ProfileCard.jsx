// components/ProfileCard.jsx - kartu profil (dipakai Jelajahi dan Tersimpan)
import { Link } from 'react-router-dom';
import { mediaUrl } from '../lib/api.js';
import { initials } from '../lib/initials.js';

export default function ProfileCard({ profile, to, mine = false, children }) {
  return (
    <article className={`profile-card theme-${profile.theme || 'indigo'}`}>
      <div className="profile-card-band" aria-hidden="true" />
      {profile.photo_path
        ? <img className="profile-card-photo" src={mediaUrl(profile.photo_path)} alt="" />
        : <div className="profile-card-photo profile-card-initials" aria-hidden="true">{initials(profile.display_name)}</div>}

      <div className="profile-card-body">
        <h2 className="t-h3 mb-0">
          <Link className="card-link" to={to}>{profile.display_name}</Link>
        </h2>
        <p className="t-small profile-card-username mb-0">u/{profile.username}</p>
        {profile.headline && <p className="t-body c-muted mb-0">{profile.headline}</p>}
        {mine && <span className="chip align-self-start mt-2">Profil kamu</span>}
      </div>

      {children && <div className="profile-card-actions">{children}</div>}
    </article>
  );
}