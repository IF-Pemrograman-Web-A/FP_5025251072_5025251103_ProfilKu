// components/editor/StatsCard.jsx - statistik 7 hari (#21), ditampilkan di Editor
import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function StatsCard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/me/stats').then(res => setStats(res.data)).catch(() => setError('Statistik belum bisa dimuat.'));
  }, []);

  if (error) return <section className="card-v2"><p className="t-small c-muted mb-0">{error}</p></section>;
  if (!stats) return <section className="card-v2"><p className="t-small c-muted mb-0">Memuat statistik...</p></section>;

  const max = Math.max(1, ...stats.days.map(d => d.views));
  const label = 'Kunjungan per hari: ' + stats.days.map(d => `${d.date} ${d.views}`).join(', ');
  return (
    <section className="card-v2 stats-card" aria-labelledby="h-stats">
      <h2 id="h-stats" className="t-h2">Statistik kunjungan</h2>
      <p className="t-small c-muted mb-0">7 hari terakhir · {stats.views} kunjungan · {stats.clicks} klik link</p>
      <div className="stats-chart" role="img" aria-label={label}>
        {stats.days.map(d => (
          <div className="stats-col" key={d.date}>
            <span className="t-label-s c-muted">{d.views}</span>
            <div className="stats-bar" style={{ height: `${(d.views / max) * 130}px` }} />
            <span className="t-small c-muted">{HARI[new Date(d.date + 'T00:00:00').getDay()]}</span>
          </div>
        ))}
      </div>
    </section>
  );
}