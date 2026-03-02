import React from 'react';

export default function Profile() {
  return (
    <div className="content" style={{ animation: 'fadeUp 0.7s ease both' }}>
      <div className="profile-card">
        <div className="avatar-circle">HS</div>
        <div className="profile-info">
          <div className="profile-name">Harsh Singh</div>
          <div className="profile-meta">
            <div className="meta-item rank">
              <svg viewBox="0 0 24 24" fill="#9B5CFF" width="16" height="16">
                <path d="M19 5h-1V3H6v2H5C3.9 5 3 5.9 3 7v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V18H9v2h6v-2h-2v-2.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2z" />
              </svg>
              Rank #128
            </div>
            <div className="meta-item joined">
              <svg
                viewBox="0 0 24 24"
                fill="rgba(255,255,255,0.6)"
                width="16"
                height="16"
              >
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
              </svg>
              Joined Jan 2026
            </div>
            <div className="meta-item streak">
              <svg viewBox="0 0 24 24" fill="#ff6b35" width="16" height="16">
                <path d="M13.5 0.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z" />
              </svg>
              18 Day Streak
            </div>
          </div>
          <div className="profile-stats">
            <button type="button" className="btn-edit">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="#fff">
                <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58z" />
              </svg>
              Edit Profile
            </button>
            <div className="stat-box">
              <div className="stat-num">156</div>
              <div className="stat-lbl">Problem Solved</div>
            </div>
            <div className="stat-box">
              <div className="stat-num orange">5</div>
              <div className="stat-lbl">Badges Earned</div>
            </div>
          </div>
        </div>
      </div>

      <div className="details-grid">
        <div className="detail-card">
          <div className="detail-card-title">
            <svg viewBox="0 0 24 24">
              <path d="M13 2.05v2.02c3.95.49 7 3.85 7 7.93 0 3.21-1.81 6-4.72 7.72L13 17v5h5l-1.22-1.22C19.91 19.07 22 15.76 22 12c0-5.18-3.95-9.45-9-9.95zM11 2.05C5.95 2.55 2 6.82 2 12c0 3.76 2.09 7.07 5.22 8.78L6 22h5V2.05zm-1 13.2l-3-3 1.41-1.41L10 12.43l4.59-4.58L16 9.26l-6 6z" />
            </svg>
            Recent Activity
          </div>
          <div className="activity-list">
            <div className="activity-item">
              <span className="activity-dot easy" />
              <span className="activity-name">Two Sum</span>
              <span className="activity-badge easy-badge">Easy</span>
              <span className="activity-time">2h ago</span>
            </div>
            <div className="activity-item">
              <span className="activity-dot medium" />
              <span className="activity-name">Longest Substring</span>
              <span className="activity-badge medium-badge">Medium</span>
              <span className="activity-time">1d ago</span>
            </div>
            <div className="activity-item">
              <span className="activity-dot hard" />
              <span className="activity-name">Median of Arrays</span>
              <span className="activity-badge hard-badge">Hard</span>
              <span className="activity-time">2d ago</span>
            </div>
            <div className="activity-item">
              <span className="activity-dot easy" />
              <span className="activity-name">Valid Parentheses</span>
              <span className="activity-badge easy-badge">Easy</span>
              <span className="activity-time">3d ago</span>
            </div>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-card-title">
            <svg viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z" />
            </svg>
            Problem Breakdown
          </div>
          <div className="breakdown-list">
            <div className="breakdown-item">
              <span className="breakdown-label easy-text">Easy</span>
              <div className="breakdown-bar-wrap">
                <div className="breakdown-bar" style={{ width: '72%', background: '#55EB35' }} />
              </div>
              <span className="breakdown-count">89</span>
            </div>
            <div className="breakdown-item">
              <span className="breakdown-label medium-text">Medium</span>
              <div className="breakdown-bar-wrap">
                <div className="breakdown-bar" style={{ width: '48%', background: '#FFB52C' }} />
              </div>
              <span className="breakdown-count">52</span>
            </div>
            <div className="breakdown-item">
              <span className="breakdown-label hard-text">Hard</span>
              <div className="breakdown-bar-wrap">
                <div className="breakdown-bar" style={{ width: '20%', background: '#FF2020' }} />
              </div>
              <span className="breakdown-count">15</span>
            </div>
          </div>

          <div className="detail-card-title" style={{ marginTop: 24 }}>
            <svg viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            Badges
          </div>
          <div className="badges-row">
            <div className="badge-item" title="First Solve">
              🏅
            </div>
            <div className="badge-item" title="10 Day Streak">
              🔥
            </div>
            <div className="badge-item" title="Speed Coder">
              ⚡
            </div>
            <div className="badge-item" title="Hard Crusher">
              💎
            </div>
            <div className="badge-item" title="Top 200">
              🏆
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

