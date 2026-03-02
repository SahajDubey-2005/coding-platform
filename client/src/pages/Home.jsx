import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="hero-content">
      <h1 className="hero-title">
        Practice. Compete.
        <br />
        Dominate.
      </h1>
      <p className="hero-subtitle">
        Sharpen your coding skills with real problems, instant judging, and live rankings
      </p>
      <div className="hero-cta">
        <button className="btn-start" onClick={() => navigate('/practice')}>
          <span className="btn-start-text">&lt;&gt;&nbsp; Start Coding</span>
        </button>
        <div className="btn-challenges-wrap" onClick={() => navigate('/daily')}>
          <button className="btn-challenges" type="button">
            <svg className="trophy-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 5h-1V3H6v2H5C3.9 5 3 5.9 3 7v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V18H9v2h6v-2h-2v-2.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h1v3.82C4.86 10.4 4 9.29 4 8h1zm15 0c0 1.29-.86 2.4-2 2.82V7h1v1z" />
            </svg>
            Daily Challenges
          </button>
        </div>
      </div>
    </div>
  );
}
