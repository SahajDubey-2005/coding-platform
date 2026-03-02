import React, { useEffect, useState } from 'react';
import { getLeaderboard } from '../services/api';

export default function Leaderboard() {
  const [tab, setTab] = useState('Global');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchLeaderboard() {
      setLoading(true);
      setError(null);
      try {
        const res = await getLeaderboard();
        const data = Array.isArray(res) ? res : res.data || [];
        if (!cancelled) setRows(data);
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'Failed to load leaderboard');
          setRows([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchLeaderboard();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="lb-content">
      <div className="lb-header">
        <div className="trophy-wrap">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="rgba(155,92,255,0.9)"
          >
            <path d="M19 5h-1V3H6v2H5C3.9 5 3 5.9 3 7v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V18H9v2h6v-2h-2v-2.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h1v3.82C4.86 10.4 4 9.29 4 8h1zm15 0c0 1.29-.86 2.4-2 2.82V7h1v1z" />
          </svg>
        </div>
        <h1 className="lb-title">Leaderboard</h1>
        <p className="lb-subtitle">Compete with the best coder around the world</p>
      </div>

      <div className="user-card">
        <div className="user-avatar">HS</div>
        <div className="user-info">
          <div className="user-name">Harsh Singh</div>
          <div className="user-meta">
            <span>Global Rank: #128</span>
            <span className="dot" />
            <span>Country Rank: #15</span>
          </div>
        </div>
        <div className="streak-badge">
          <div className="streak-num">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#F2540C">
              <path d="M13.5 0.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z" />
            </svg>
            18
          </div>
          <div className="streak-label">Streak</div>
        </div>
      </div>

      <div className="tabs">
        {['Global', 'Country', 'Friends'].map((name) => (
          <button
            key={name}
            type="button"
            className={`tab${tab === name ? ' active' : ''}`}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="lb-table">
        <div className="table-header">
          <span>Rank</span>
          <span>User</span>
          <span>Solved</span>
          <span>Rating</span>
        </div>
        {rows.map((row) => (
          <div key={row.userId} className="table-row">
            <div className="rank">#{row.rank}</div>
            <div className="user-cell">
              <div className="row-avatar">
                {(row.displayName || row.username || '?')
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="row-username">{row.username}</div>
            </div>
            <div className="solved">{row.problemsSolved ?? 0}</div>
            <div className="streak-cell">
              <span className="streak-pill">{row.rating ?? 0}</span>
            </div>
          </div>
        ))}
      </div>

      {loading && (
        <p style={{ marginTop: 16, color: 'rgba(255,255,255,0.7)' }}>Loading leaderboard...</p>
      )}
      {error && <p style={{ marginTop: 12, color: '#fecaca' }}>{error}</p>}
    </div>
  );
}

