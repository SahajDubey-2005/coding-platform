import React, { useEffect, useState } from 'react';
import { getProblems } from '../services/api';

export default function Practice() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function fetchProblems() {
      setLoading(true);
      setError(null);
      try {
        const res = await getProblems({
          search: search || undefined,
          difficulty: difficulty || undefined,
        });
        const items = Array.isArray(res) ? res : res.data || [];
        if (!cancelled) setProblems(items);
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'Failed to load problems');
          setProblems([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchProblems();
    return () => {
      cancelled = true;
    };
  }, [search, difficulty]);

  const total = problems.length;

  return (
    <div className="content" style={{ animation: 'fadeUp 0.7s ease both' }}>
      <div className="page-title">
        <span className="page-title-icon">&lt;&gt;</span>
        <h1>Practice Problems</h1>
      </div>
      <p className="page-subtitle">
        Browse and solve coding problems to improve your skills
      </p>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{total || '0'}</div>
          <div className="stat-label">Total problems</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">123</div>
          <div className="stat-label">Solved</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">169</div>
          <div className="stat-label">Attempted</div>
        </div>
      </div>

      <div className="filters-row">
        <div className="search-box">
          <svg viewBox="0 0 24 24">
            <path
              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="text"
            placeholder="Search Problem"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="filter-btn"
        >
          All Categories
          <svg viewBox="0 0 24 24">
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </button>
        <button
          type="button"
          className="filter-btn"
          onClick={() =>
            setDifficulty((prev) =>
              prev === '' ? 'EASY' : prev === 'EASY' ? 'MEDIUM' : prev === 'MEDIUM' ? 'HARD' : ''
            )
          }
        >
          {difficulty ? difficulty.charAt(0) + difficulty.slice(1).toLowerCase() : 'All Difficulties'}
          <svg viewBox="0 0 24 24">
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </button>
      </div>

      {loading && <p style={{ marginTop: 20, color: 'rgba(255,255,255,0.7)' }}>Loading...</p>}
      {error && <p style={{ marginTop: 12, color: '#fecaca' }}>{error}</p>}

      {!loading &&
        problems.map((p, index) => (
          <div key={p.id ?? index} className="problem-row">
            <div className="problem-left">
              <div
                className="problem-check"
                style={
                  p.solved
                    ? undefined
                    : { borderColor: 'rgba(255,255,255,0.2)', background: 'transparent' }
                }
              >
                {p.solved && (
                  <svg viewBox="0 0 24 24">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                  </svg>
                )}
              </div>
              <span className="problem-number">#{index + 1}</span>
              <span className="problem-name">{p.title}</span>
            </div>
            <span
              className={`badge ${
                (p.difficulty || '').toUpperCase() === 'EASY'
                  ? 'badge-easy'
                  : (p.difficulty || '').toUpperCase() === 'HARD'
                  ? 'badge-hard'
                  : 'badge-medium'
              }`}
            >
              {p.difficulty || 'Medium'}
            </span>
          </div>
        ))}
    </div>
  );
}

