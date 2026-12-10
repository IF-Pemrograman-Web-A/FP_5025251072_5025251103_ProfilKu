// pages/Tersimpan.jsx - kartu tersimpan dari IndexedDB (bisa dibuka offline)
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { idbAll, idbDelete } from '../lib/idb.js';
import ProfileCard from '../components/ProfileCard.jsx';

export default function Tersimpan() {
  const [cards, setCards] = useState([]);
  useEffect(() => { idbAll('cards').then(all => setCards(all.sort((a, b) => b.savedAt - a.savedAt))); }, []);

  async function hapus(username) {
    await idbDelete('cards', username);
    setCards(cards.filter(c => c.username !== username));
  }

  return (
    <>
      <h1 className="h3 fw-bold">Tersimpan</h1>
      <p className="small text-body-secondary" aria-live="polite">{cards.length} kartu tersimpan di perangkat ini</p>
      <div className="row g-3">
        {cards.map(c => (
          <div className="col-md-6 col-lg-4" key={c.username}>
            <ProfileCard profile={{ ...c, skills: (c.blocks || []).find(b => b.type === 'skill')?.content }}>
              <Link className="btn btn-sm btn-primary" to={`/u/${c.username}`}>Buka</Link>
              <button className="btn btn-sm btn-outline-danger" type="button" onClick={() => hapus(c.username)}>
                Hapus <span className="visually-hidden">{c.display_name}</span>
              </button>
            </ProfileCard>
          </div>
        ))}
      </div>
    </>
  );
}