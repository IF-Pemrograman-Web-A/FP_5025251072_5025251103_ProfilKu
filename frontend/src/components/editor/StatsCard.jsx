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

  if (error) return <p className="small text-body-secondary">{error}</p>;
  if (!stats) return <p className="small text-body-secondary">Memuat...</p>;

  const max = Math.max(1, ...stats.days.map(d => d.views));
  const label = 'Kunjungan per hari: ' + stats.days.map(d => `${d.date} ${d.views}`).join(', ');
  return (
    <section className="card card-body" aria-labelledby="h-stats">
      <h2 id="h-stats" className="h6">Statistik 7 hari</h2>
      <p className="mb-2">{stats.views} kunjungan · {stats.clicks} klik link</p>
      <div className="bars" role="img" aria-label={label}>
        {stats.days.map(d => (
          <div className="bar-col" key={d.date}>
            <div className="bar" style={{ height: `${(d.views / max) * 80}%` }} />
            <span className="small">{HARI[new Date(d.date + 'T00:00:00').getDay()]}</span>
          </div>
        ))}
      </div>
    </section>
  );
}